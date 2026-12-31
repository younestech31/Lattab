/**
 * Read and JSON-parse a request body with a hard byte limit based on the
 * actual streamed body received — without first buffering an unbounded
 * body via request.text().
 */
export type ReadJsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; error: string };

const INVALID_BODY: ReadJsonBodyResult = {
  ok: false,
  status: 400,
  error: 'Invalid JSON body',
};

export async function readJsonBody(
  request: Request,
  maxBytes = 16_384,
): Promise<ReadJsonBodyResult> {
  const body = request.body;
  if (!body) return INVALID_BODY;

  const reader = body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        // Stop consuming immediately; do not buffer the rest of an oversized
        // request before returning 413.
        try {
          await reader.cancel();
        } catch {
          // The stream may already have errored; the size limit still holds.
        }
        return { ok: false, status: 413, error: 'Request body too large' };
      }

      chunks.push(value);
    }
  } catch {
    return INVALID_BODY;
  } finally {
    try {
      reader.releaseLock();
    } catch {
      // A cancelled or errored stream may already have released its lock.
    }
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  let text: string;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return INVALID_BODY;
  }

  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return INVALID_BODY;
  }
}
