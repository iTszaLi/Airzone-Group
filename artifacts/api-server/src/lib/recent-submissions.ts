import { createHash } from "node:crypto";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_ENTRIES = 500;

/**
 * Runs `work` once for identical submissions made within ten minutes, so a double click or a retry after a
 * slow connection gives the same reference instead of a second record and email. Only a hash is kept, never
 * the submitted values. Held in memory: it covers one running server instance. Failed work can be retried.
 */
export function createOncePerSubmission<T>() {
  const recent = new Map<string, { at: number; result: Promise<T | null> }>();
  return (submission: unknown, work: () => Promise<T | null>): Promise<T | null> => {
    const now = Date.now();
    for (const [key, entry] of recent) if (now - entry.at > WINDOW_MS || recent.size > MAX_ENTRIES) recent.delete(key);
    const key = createHash("sha256").update(JSON.stringify(submission)).digest("hex");
    const known = recent.get(key);
    if (known) return known.result;
    const forget = () => { recent.delete(key); };
    const result = work();
    recent.set(key, { at: now, result });
    result.then((value) => { if (value === null) forget(); }, forget);
    return result;
  };
}
