/** Statuses the API accepts for each type of enquiry (artifacts/api-server/src/routes/admin.ts). qa/site.spec.mjs checks they match. */
export const adminStatuses = {
  logistics: ['New', 'Contacted', 'Quotation Sent', 'In Progress', 'Won', 'Lost', 'Closed'],
  travel: ['New', 'Contacted', 'Itinerary Prepared', 'Quote Sent', 'Confirmed', 'Cancelled', 'Closed'],
  contact: ['New', 'Contacted', 'Closed'],
  callback: ['New', 'Contacted', 'Complete', 'Closed', 'Cancelled'],
} as const;

export type AdminKind = keyof typeof adminStatuses;
