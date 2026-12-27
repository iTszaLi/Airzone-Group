import { Router, type IRouter } from "express";
import rateLimit from "express-rate-limit";
import {
  CreateContactEnquiryBody,
  CreateFleetQuoteBody,
  CreateFleetQuoteResponse,
  CreateContactEnquiryResponse,
  CreateCallbackRequestBody,
  CreateCallbackRequestResponse,
  CreateLogisticsEnquiryBody,
  CreateLogisticsEnquiryResponse,
  CreateTravelEnquiryBody,
  CreateTravelEnquiryResponse,
} from "@workspace/api-zod";
import type { Request } from "express";
import type { Enquiry } from "@workspace/db";
import { addEnquiryDetails, newReference, saveEnquiry, type EnquiryRecord } from "../lib/enquiry";
import { safeError } from "../lib/errors";
import { createOncePerSubmission } from "../lib/recent-submissions";
import { buildFleetEmail } from "../lib/fleet-email";
import { buildCallbackEmail, buildContactEmail, buildLogisticsEmail, buildTravelEmail } from "../lib/enquiry-emails";
import { sendMail } from "../lib/mailer";
import { businessForDepartment, businessName, recipientsFor } from "../lib/recipients";

type Received = { id: number; reference: string; emailed: boolean };
const oncePerSubmission = createOncePerSubmission<Received>();

type MailContent = { subject: string; html: string; text: string };

const NOT_STORED = "This enquiry was NOT saved in the website database. Keep this email: it is the only copy.";

/**
 * Take in one enquiry: store it and email the responsible team. Either one succeeding is enough, so a
 * missing or failing database does not lose enquiries. Returns null when neither worked, and the visitor
 * is then told that nothing was sent. Recipients come from server configuration only (lib/recipients.ts).
 * Logs never contain form contents. An identical submission within ten minutes gets the same reference.
 */
function receiveEnquiry(
  req: Request,
  record: EnquiryRecord,
  to: string[],
  buildMail: (reference: string, createdAt: Date) => MailContent,
  replyTo?: string | null,
): Promise<Received | null> {
  return oncePerSubmission([record.kind, to, record.details], () => storeAndEmail(req, record, to, buildMail, replyTo));
}

async function storeAndEmail(
  req: Request,
  record: EnquiryRecord,
  to: string[],
  buildMail: (reference: string, createdAt: Date) => MailContent,
  replyTo?: string | null,
): Promise<Received | null> {
  const reference = newReference(record.kind);
  let enquiry: Enquiry | null = null;
  try {
    enquiry = await saveEnquiry(record, reference);
  } catch (error) {
    req.log.error({ reference, database: safeError(error) }, "Enquiry could not be stored");
  }

  const mail = buildMail(reference, enquiry?.createdAt ?? new Date());
  const result = await sendMail({
    to,
    subject: mail.subject,
    html: enquiry ? mail.html : mail.html
          .replace(/<body[^>]*>/i, (body) => `${body}<p style="margin:16px;font-weight:bold">${NOT_STORED}</p>`)
          .replace(/ The request is also stored in the admin workspace under [^<]*?\.(?=<\/p>)/, ""),
    text: enquiry ? mail.text : `${NOT_STORED}\n\n${mail.text}`,
    replyTo: replyTo || undefined,
  });
  const emailed = result.status === "sent";
  if (emailed) req.log.info({ reference, stored: Boolean(enquiry) }, "Enquiry emailed to the team");
  else req.log.warn({ reference, stored: Boolean(enquiry), email: result.status, httpStatus: result.httpStatus }, "Enquiry not emailed");

  if (enquiry) {
    await addEnquiryDetails(enquiry, { emailNotification: result.status, emailId: result.id ?? null }).catch((error) =>
      req.log.error({ reference, database: safeError(error) }, "Could not record the email outcome"),
    );
  }
  // id 0 = emailed only, no database record.
  return enquiry || emailed ? { id: enquiry?.id ?? 0, reference, emailed } : null;
}

const router: IRouter = Router();
const submissionLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many submissions. Please try again later." },
});

router.post("/enquiries/logistics", submissionLimit, async (req, res): Promise<void> => {
  const parsed = CreateLogisticsEnquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const input = parsed.data;
  const received = await receiveEnquiry(req, {
    kind: "logistics",
    name: input.fullName,
    email: input.email,
    phone: input.mobile,
    company: input.company,
    department: "Logistics",
    leadSource: input.source ?? null,
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    landingPage: input.landingPage ?? null,
    referrer: input.referrer ?? req.get("referer") ?? null,
    details: input,
  }, recipientsFor.logistics(), (reference, createdAt) => buildLogisticsEmail(input, reference, createdAt), input.email);
  if (!received) {
    res.status(503).json({ error: "Unable to save your request right now." });
    return;
  }
  res.status(201).json(
    CreateLogisticsEnquiryResponse.parse({
      ...received,
      message: received.emailed ? "Your logistics request has been sent to our logistics team." : "Your logistics request has been received.",
    }),
  );
});

// Vehicle request from the homepage fleet showroom: stored like every enquiry, then emailed
// to the logistics team when an email provider is configured. `emailed` reports the outcome
// honestly so the website never claims an email was sent when it was not.
router.post("/enquiries/fleet", submissionLimit, async (req, res): Promise<void> => {
  const parsed = CreateFleetQuoteBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const { website, ...input } = parsed.data;
  if (website) {
    res.status(400).json({ error: "Your request could not be accepted." });
    return;
  }
  const received = await receiveEnquiry(req, {
    kind: "logistics",
    name: input.fullName,
    email: input.email,
    phone: input.phone,
    company: input.company ?? null,
    department: "Logistics",
    leadSource: input.source ?? "fleet-showroom",
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    landingPage: input.landingPage ?? null,
    referrer: input.referrer ?? req.get("referer") ?? null,
    details: { form: "fleet-vehicle", service: `Fleet vehicle: ${input.vehicle}`, ...input },
  }, recipientsFor.fleet(), (reference, createdAt) => buildFleetEmail(input, reference, createdAt), input.email);
  if (!received) {
    res.status(503).json({ error: "Unable to save your request right now." });
    return;
  }
  res.status(201).json(
    CreateFleetQuoteResponse.parse({
      ...received,
      message: received.emailed ? "Your vehicle request has been sent to our logistics team." : "Your vehicle request has been recorded.",
    }),
  );
});

router.post("/enquiries/travel", submissionLimit, async (req, res): Promise<void> => {
  const parsed = CreateTravelEnquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const input = parsed.data;
  const received = await receiveEnquiry(req, {
    kind: "travel",
    name: input.name,
    email: input.email || null,
    phone: input.mobile,
    company: input.company ?? null,
    department: input.tripType === "Corporate Travel" ? "Corporate Travel" : "Travel & Tourism",
    leadSource: input.source ?? null,
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    landingPage: input.landingPage ?? null,
    referrer: input.referrer ?? req.get("referer") ?? null,
    details: input,
  }, recipientsFor.travel(), (reference, createdAt) => buildTravelEmail(input, reference, createdAt), input.email);
  if (!received) {
    res.status(503).json({ error: "Unable to save your request right now." });
    return;
  }
  res.status(201).json(
    CreateTravelEnquiryResponse.parse({
      ...received,
      message: received.emailed ? "Your travel enquiry has been sent to our travel team." : "Your travel enquiry has been received.",
    }),
  );
});

router.post("/enquiries/contact", submissionLimit, async (req, res): Promise<void> => {
  const parsed = CreateContactEnquiryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const input = parsed.data;
  const business = businessForDepartment(input.department);
  const received = await receiveEnquiry(req, {
    kind: "contact",
    name: input.name,
    email: input.email,
    phone: input.phone,
    company: input.company,
    department: input.department,
    leadSource: input.source ?? null,
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    landingPage: input.landingPage ?? null,
    referrer: input.referrer ?? req.get("referer") ?? null,
    details: input,
  }, recipientsFor[business](), (reference, createdAt) => buildContactEmail(input, businessName[business], reference, createdAt), input.email);
  if (!received) {
    res.status(503).json({ error: "Unable to save your message right now." });
    return;
  }
  res.status(201).json(
    CreateContactEnquiryResponse.parse({
      ...received,
      message: received.emailed ? "Your message has been sent to our team." : "Your message has been received.",
    }),
  );
});

router.post("/enquiries/callback", submissionLimit, async (req, res): Promise<void> => {
  const parsed = CreateCallbackRequestBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const input = parsed.data;
  const business = businessForDepartment(input.department);
  const received = await receiveEnquiry(req, {
    kind: "callback",
    name: input.name,
    phone: input.mobile,
    department: input.department,
    priority: input.urgency === "Urgent" ? "Urgent" : "Normal",
    leadSource: input.source ?? null,
    utmSource: input.utmSource ?? null,
    utmMedium: input.utmMedium ?? null,
    utmCampaign: input.utmCampaign ?? null,
    landingPage: input.landingPage ?? null,
    referrer: input.referrer ?? req.get("referer") ?? null,
    details: input,
  }, recipientsFor[business](), (reference, createdAt) => buildCallbackEmail(input, businessName[business], reference, createdAt));
  if (!received) {
    res.status(503).json({ error: "Unable to save your callback request right now." });
    return;
  }
  res.status(201).json(
    CreateCallbackRequestResponse.parse({
      ...received,
      message: received.emailed ? "Your callback request has been sent to our team." : "Your callback request has been received.",
    }),
  );
});

export default router;
