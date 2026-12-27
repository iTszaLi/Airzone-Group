import { clerkClient, getAuth } from "@clerk/express";
import { and, desc, eq, inArray, sql } from "drizzle-orm";
import { Router, type IRouter } from "express";
import { ListMyEnquiriesResponseItem } from "@workspace/api-zod";
import { db, enquiriesTable } from "@workspace/db";
import { safeError } from "../lib/errors";
import { signInConfigured } from "../middlewares/adminAuth";

const router: IRouter = Router();

router.get("/portal/enquiries", async (req, res): Promise<void> => {
  if (!signInConfigured) {
    res.status(503).json({ error: "Sign-in is not set up" });
    return;
  }
  const { userId } = getAuth(req);
  if (!userId) {
    res.status(401).json({ error: "Sign in to view your enquiries" });
    return;
  }
  try {
    const user = await clerkClient.users.getUser(userId);
    const primary = user.emailAddresses.find(
      (email) => email.id === user.primaryEmailAddressId,
    );
    if (!primary || primary.verification?.status !== "verified") {
      res.status(403).json({ error: "A verified email is required to use the customer portal" });
      return;
    }
    const records = await db
      .select({
        id: enquiriesTable.id,
        reference: enquiriesTable.reference,
        kind: enquiriesTable.kind,
        status: enquiriesTable.status,
        priority: enquiriesTable.priority,
        createdAt: enquiriesTable.createdAt,
        department: enquiriesTable.department,
      })
      .from(enquiriesTable)
      .where(
        and(
          // Forms keep the address as typed, so capitals must not hide a customer's own enquiries.
          eq(sql`lower(${enquiriesTable.email})`, primary.emailAddress.toLowerCase()),
          inArray(enquiriesTable.kind, ["logistics", "travel", "contact"]),
        ),
      )
      .orderBy(desc(enquiriesTable.createdAt))
      .limit(100);
    res.json(
      records.map((record) =>
        ListMyEnquiriesResponseItem.parse({
          ...record,
          createdAt: record.createdAt.toISOString(),
        }),
      ),
    );
  } catch (error) {
    req.log.error({ error: safeError(error) }, "Unable to load customer enquiries");
    res.status(503).json({ error: "Customer records are temporarily unavailable" });
  }
});

export default router;
