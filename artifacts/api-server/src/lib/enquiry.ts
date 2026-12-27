import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { databaseConfigured, db, enquiriesTable, type Enquiry } from "@workspace/db";

type EnquiryKind = "logistics" | "travel" | "contact" | "callback";

const PREFIX: Record<EnquiryKind, string> = { logistics: "AZL", travel: "AZT", callback: "AZB", contact: "AZC" };

export function newReference(kind: EnquiryKind): string {
  return `${PREFIX[kind]}-${new Date().getUTCFullYear()}-${randomUUID().slice(0, 8).toUpperCase()}`;
}

export type EnquiryRecord = {
  kind: EnquiryKind;
  name: string;
  email?: string | null;
  phone?: string | null;
  company?: string | null;
  department?: string | null;
  priority?: "Low" | "Normal" | "High" | "Urgent";
  leadSource?: string | null;
  utmSource?: string | null;
  utmMedium?: string | null;
  utmCampaign?: string | null;
  landingPage?: string | null;
  referrer?: string | null;
  details: Record<string, unknown>;
};

export async function saveEnquiry(input: EnquiryRecord, reference: string): Promise<Enquiry> {
  if (!databaseConfigured) throw new Error("DATABASE_URL is not set");
  const [enquiry] = await db
    .insert(enquiriesTable)
    .values({
      reference,
      kind: input.kind,
      name: input.name,
      email: input.email ?? null,
      phone: input.phone ?? null,
      company: input.company ?? null,
      department: input.department ?? null,
      status: "New",
      priority: input.priority ?? "Normal",
      leadSource: input.leadSource ?? null,
      utmSource: input.utmSource ?? null,
      utmMedium: input.utmMedium ?? null,
      utmCampaign: input.utmCampaign ?? null,
      landingPage: input.landingPage ?? null,
      referrer: input.referrer ?? null,
      details: input.details,
    })
    .returning();

  if (!enquiry) throw new Error("Database did not return the saved enquiry");
  return enquiry;
}

/** Merge extra fields into a stored enquiry's details (for example the email notification outcome). */
export async function addEnquiryDetails(enquiry: Enquiry, extra: Record<string, unknown>): Promise<void> {
  await db
    .update(enquiriesTable)
    .set({ details: { ...enquiry.details, ...extra } })
    .where(eq(enquiriesTable.id, enquiry.id));
}
