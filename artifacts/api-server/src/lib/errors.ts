/**
 * What may be logged about a failed query. Database errors can repeat the submitted values
 * (names, phone numbers, messages), so only the type and code are kept.
 */
export function safeError(error: unknown): { name: string; code?: string } {
  const e = error as { name?: string; code?: string; cause?: { name?: string; code?: string } } | null;
  const code = e?.code ?? e?.cause?.code;
  return { name: e?.cause?.name ?? e?.name ?? "Error", ...(code ? { code: String(code) } : {}) };
}
