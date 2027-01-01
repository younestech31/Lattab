/**
 * Browser checklist persistence helpers (shared by the component and tests).
 * Stored format: `{ v: 1, savedAt: ISO, state: Record<index, boolean> }`.
 * Legacy plain-map payloads are still accepted on read.
 */

/** Checklist drafts expire after 30 days so stale ticks never linger. */
export const CHECKLIST_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export interface StoredChecklist {
  v: 1;
  savedAt: string;
  state: Record<string, boolean>;
}

/**
 * Parse + validate a stored checklist without trusting browser data:
 * only boolean entries with numeric indices inside the current document
 * list survive; expired or malformed payloads return `null`.
 */
export function parseStoredChecklist(
  raw: string | null,
  total: number,
  now: number = Date.now(),
): Record<string, boolean> | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

    let state: unknown;
    const record = parsed as Record<string, unknown>;
    if (record.v === 1 && typeof record.savedAt === 'string' && 'state' in record) {
      const savedMs = Date.parse(record.savedAt);
      if (!Number.isFinite(savedMs) || now - savedMs > CHECKLIST_TTL_MS) return null;
      state = record.state;
    } else {
      // Legacy format: the payload itself was the boolean map.
      state = parsed;
    }
    if (!state || typeof state !== 'object' || Array.isArray(state)) return null;

    const clean: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(state as Record<string, unknown>)) {
      const index = Number(key);
      if (typeof value === 'boolean' && Number.isInteger(index) && index >= 0 && index < total) {
        clean[String(index)] = value;
      }
    }
    return clean;
  } catch {
    return null;
  }
}
