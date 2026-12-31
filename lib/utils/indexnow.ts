import { SITE_URL } from '../config';

/**
 * Single IndexNow submission path for every caller (cron route,
 * deploy hook, google-indexing alias route).
 *
 * The key is public by design — IndexNow requires serving it at
 * `/<key>.txt` (see `public/fa0c5260a1b1458b87b8ff3e7df53cf2.txt`) — so the
 * fallback below is not a leaked secret. To rotate: set `INDEXNOW_KEY`,
 * replace the public `.txt` file with one named after the new key, and
 * update the fallback (or remove it). Previously the cron route and this
 * helper used different keys/endpoints and could silently diverge.
 */
const FALLBACK_INDEXNOW_KEY = 'fa0c5260a1b1458b87b8ff3e7df53cf2';

export function getIndexNowKey(): string {
  return process.env.INDEXNOW_KEY?.trim() || FALLBACK_INDEXNOW_KEY;
}

export interface IndexNowResult {
  success: boolean;
  status?: number;
  error?: string;
}

export async function pingIndexNow(urls: string[]): Promise<IndexNowResult> {
  const key = getIndexNowKey();
  const host = new URL(SITE_URL).hostname;
  const payload = {
    host,
    key,
    keyLocation: `${SITE_URL}/${key}.txt`,
    urlList: urls,
  };

  try {
    const response = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`IndexNow ping failed for ${host}:`, errorText);
      return { success: false, status: response.status, error: errorText };
    }

    return { success: true, status: response.status };
  } catch (err) {
    console.error(`IndexNow ping error for ${host}:`, err);
    return { success: false, error: err instanceof Error ? err.message : String(err) };
  }
}
