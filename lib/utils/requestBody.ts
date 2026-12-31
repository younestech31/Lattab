/**
 * Read and JSON-parse a request body with a hard byte limit based on the
 * *actual* body received — unlike checking the `Content-Length` header,
 * which clients can simply omit (chunked encoding) to bypass.
 */
export type ReadJsonBodyResult =
  | { ok: true; data: unknown }
  | { ok: false; status: 400 | 413; error: string };

export async function readJsonBody(
  request: Request,
  maxBytes = 16_384,
): Promise<ReadJsonBodyResult> {
  let text: string;
  try {
    text = await request.text();
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON body' };
  }

  if (Buffer.byteLength(text, 'utf8') > maxBytes) {
    return { ok: false, status: 413, error: 'Request body too large' };
  }

  try {
    return { ok: true, data: JSON.parse(text) as unknown };
  } catch {
    return { ok: false, status: 400, error: 'Invalid JSON body' };
  }
}
