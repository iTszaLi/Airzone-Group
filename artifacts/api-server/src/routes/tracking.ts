import { Router, type IRouter } from "express";
import rateLimit from "express-rate-limit";
import { desc, eq, inArray } from "drizzle-orm";
import { databaseConfigured, db, shipmentsTable, shipmentEventsTable } from "@workspace/db";
import {
  GetShipmentTrackingParams,
  GetShipmentTrackingResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

// Slows down anyone trying numbers one after another.
const lookupLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: { error: "Too many tracking lookups. Please try again later." },
});

router.get("/shipments/:trackingNumber", lookupLimit, async (req, res): Promise<void> => {
  const params = GetShipmentTrackingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  if (!databaseConfigured) {
    res.status(503).json({ error: "Tracking is unavailable" });
    return;
  }
  const typed = params.data.trackingNumber.trim();
  const [shipment] = await db
    .select()
    .from(shipmentsTable)
    .where(inArray(shipmentsTable.trackingNumber, [...new Set([typed, typed.toUpperCase()])]))
    .limit(1);
  if (!shipment) {
    res.status(404).json({ error: "Shipment not found" });
    return;
  }
  const events = await db
    .select()
    .from(shipmentEventsTable)
    .where(eq(shipmentEventsTable.shipmentId, shipment.id))
    .orderBy(desc(shipmentEventsTable.occurredAt), desc(shipmentEventsTable.id));

  res.json(
    GetShipmentTrackingResponse.parse({
      trackingNumber: shipment.trackingNumber,
      status: shipment.status,
      origin: shipment.origin,
      destination: shipment.destination,
      shipmentType: shipment.shipmentType,
      currentLocation: shipment.currentLocation,
      estimatedDelivery: shipment.estimatedDelivery,
      events: events.map((event) => ({
        status: event.status,
        location: event.location,
        note: event.note,
        occurredAt: event.occurredAt.toISOString(),
      })),
    }),
  );
});

export default router;
