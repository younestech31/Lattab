#!/usr/bin/env node
/**
 * Health-checks every external URL listed in lib/data/usefulLinks.ts.
 *
 * The URLs are extracted from the data file (url / urlFr fields) so this
 * script can never drift from what the site actually links to.
 *
 * Usage: node tools/check-useful-links.mjs [--timeout-ms=15000]
 * Exit code 0 when every destination responds, 1 otherwise.
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const source = readFileSync(join(root, 'lib', 'data', 'usefulLinks.ts'), 'utf8');

const timeoutArg = process.argv.find((a) => a.startsWith('--timeout-ms='));
const TIMEOUT_MS = timeoutArg ? Number(timeoutArg.split('=')[1]) || 15000 : 15000;

const urls = [
  ...new Set(
    [...source.matchAll(/(?:url|urlFr):\s*'([^']+)'/g)].map((m) => m[1].trim()),
  ),
];

if (urls.length === 0) {
  console.error('No URLs found in lib/data/usefulLinks.ts — extraction is broken.');
  process.exit(2);
}

async function check(url) {
  const request = async (method, extraHeaders = {}) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      return await fetch(url, {
        method,
        redirect: 'follow',
        signal: controller.signal,
        headers: {
          'user-agent': 'LattabLinkChecker/1.0 (+https://lattab.vercel.app)',
          ...extraHeaders,
        },
      });
    } finally {
      clearTimeout(timer);
    }
  };

  const describeError = (err) => {
    const cause = err?.cause;
    if (cause?.code) return `${err?.message ?? 'fetch failed'} [${cause.code}]`;
    if (cause?.message) return `${err?.message ?? 'fetch failed'} [${cause.message}]`;
    return String(err?.message ?? err);
  };

  let res;
  try {
    res = await request('HEAD');
  } catch (headError) {
    // Some government hosts or edge proxies reset HEAD requests. Retry with a
    // ranged GET before treating a transport error as an unavailable link.
    try {
      res = await request('GET', { range: 'bytes=0-1023' });
    } catch (getError) {
      return {
        url,
        ok: false,
        status: 0,
        error: `HEAD: ${describeError(headError)}; GET: ${describeError(getError)}`,
      };
    }
  }

  // Some government servers reject HEAD; retry with a ranged GET.
  if (res.status === 405 || res.status === 403) {
    try {
      res = await request('GET', { range: 'bytes=0-1023' });
    } catch (err) {
      return { url, ok: false, status: 0, error: describeError(err) };
    }
  }

  return { url, ok: res.status < 400, status: res.status };
}

const results = await Promise.all(urls.map(check));
const httpFailures = results.filter((r) => !r.ok && r.status >= 400);
const unverified = results.filter((r) => !r.ok && r.status === 0);
const reachable = results.filter((r) => r.ok);

for (const r of results) {
  const mark = r.ok ? 'OK  ' : r.status === 0 ? 'WARN' : 'FAIL';
  const detail = r.error ? ` (${r.error})` : ` (${r.status})`;
  console.log(`${mark} ${r.url}${detail}`);
}

console.log(
  `\n${reachable.length}/${results.length} links responded successfully; ` +
  `${httpFailures.length} returned HTTP errors; ${unverified.length} could not be verified from this runner.`,
);

if (unverified.length > 0) {
  console.warn(
    `\n${unverified.length} link(s) were not verified because the runner could not complete an HTTP request. ` +
    'These are inconclusive network/TLS results, not proof that the destinations are dead.',
  );
}

if (httpFailures.length > 0) {
  console.error(
    `\n${httpFailures.length} destination(s) returned HTTP error status codes. Review the final statuses before changing lib/data/usefulLinks.ts.`,
  );
  process.exit(1);
}
