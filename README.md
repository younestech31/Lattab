# Notaire Lattab Mohamed — Office Notarial

Office notarial de Maître Lattab Mohamed, Notaire à Oran, Algérie.

Bilingual (Arabic/French) Next.js 15 site: notary services, official-form
fillers (GN8/GN17/GN31/GN51) that generate filled PDFs in the browser, a
real-estate price-reference calculator (58 wilayas), a searchable NAE
activity-code catalogue (2,136 activities), and a Markdown blog.

## Quickstart

Requirements: [Bun](https://bun.sh) ≥ 1.1 (see `packageManager` in
`package.json`) and Node ≥ 20 (used by CI tooling).

```bash
bun install --frozen-lockfile
cp .env.example .env.local   # fill in the values you need
bun run dev                  # http://localhost:3000
```

Arabic is served at `/`, French under `/fr` (strictly URL-based — there
are no language cookies).

## Scripts

| Script | What it does |
| --- | --- |
| `bun run dev` | Dev server on port 3000 |
| `bun run build` | SEO indexability test, then `next build` |
| `bun run typecheck` | `tsc --noEmit` (must stay green) |
| `bun run lint` | ESLint (must stay at 0 errors/warnings) |
| `bun run test` | Full test suite (`tests/*.test.ts` except the standalone PDF QA runner, via `tsx --test`) |
| `bun run test:nae` / `test:seo` / `test:pdf` | Individual suites (`test:pdf` runs the standalone `tests/pdf_coordinates.test.ts` QA runner directly) |
| `bun run check:useful-links` | Health-checks every URL in `lib/data/usefulLinks.ts` |
| `bun run nae:import` | Rebuilds the NAE JSON dataset from source CSVs |
| `bun run nae:audit-translations` | Audits NAE translation overlays in `data/nae/gap-translations/` |
| `bun run audit:pdf` | Audits official-form PDF field coordinates (`tools/audit-pdf-coordinates.ts`) |
| `bun run indexnow` | Pings IndexNow locally (needs a running server + `CRON_SECRET`) |

CI (`.github/workflows/ci.yml`) runs typecheck → lint → all tests → build
on every pull request and push to `main`. The older path-filtered
workflows (SEO, NAE, PDF, useful-links) still run on their schedules/
paths as extra coverage.

## Environment variables

See `.env.example` — every variable listed there is read by the code:
`NEXT_PUBLIC_SITE_URL`, `INDEXNOW_KEY`, `CRON_SECRET`,
`DEPLOY_HOOK_SECRET`, and the optional `NOTIFY_WEBHOOK_URL`.

Notes:

- The bearer-authenticated routes (`/api/deploy-hook`, `/api/index-now`,
  `PUT /api/google-indexing`) **fail closed**: with no `CRON_SECRET` set
  outside development they answer HTTP 503 rather than trusting requests.
- Contact/appointment inquiries are validated server-side. When
  `NOTIFY_WEBHOOK_URL` is set, the inquiry is POSTed there as JSON
  (`{ name, phone, service, message, company, submittedAt }`) and the
  submission only succeeds if the webhook accepts it — otherwise the
  visitor sees an explicit error (never a silent drop). Without a
  webhook, the form hands off to WhatsApp with the composed message.
  Rate limiting is in-memory per instance (bounded sliding window) —
  adequate for a single-instance deployment, not a distributed quota.
  The same limiter guards the public APIs (`/api/calculator-data`,
  `/api/nae/*`); swap `RateLimiter` for a shared store (e.g. Upstash
  Redis) behind the same `peek`/`record` interface for a hard quota.

## Architecture

- **Routing/i18n** — AR at the root, FR mirrored under `app/fr/`.
  `middleware.ts` enforces canonical lowercase, slash-free URLs (301),
  sets `X-Robots-Tag` (fail-closed: unknown/query URLs are `noindex`
  unless the route is registered in `lib/data/localeMap.ts`), and mints
  a per-request CSP nonce. `tests/route-registries.test.ts` guarantees
  every `app/**/page.tsx` route is registered, so new pages cannot
  silently become `noindex`.
- **Blog** — Markdown in `content/blog/*.md` (AR) and
  `content/blog/fr/*.md` (FR), rendered through a sanitized pipeline
  (`lib/utils/parseMarkdown.ts`) and shared views
  (`components/blog/BlogPostView.tsx`, `lib/seo/blogMetadata.ts`).
- **NAE** — dataset in `data/nae/*.json` (2,136 activities).
  Public APIs (`/api/nae/{search,browse,analyze}`) enforce real
  byte-limit body parsing (`lib/utils/requestBody.ts`). Activity pages
  (`/nae/[code]`, `/fr/nae/[code]`) pre-render all indexable codes via
  `generateStaticParams` and ISR-revalidate weekly.
- **Price calculator** — `/api/calculator-data` loads one wilaya dataset
  at a time (dynamic import), validates with Zod, and returns a strong
  SHA-256 ETag + the resolved `regionId`.
- **Official forms** — GN8/GN17/GN31/GN51 fillers draw on the official
  PDF templates in `public/forms/`. Browser drafts are kept in
  `localStorage` for at most 7 days and deleted after a successful PDF
  download (`lib/forms/draftStorage.ts`).
- **Security** — nonce-based CSP, JSON-LD escaped against `</script>`
  breakout (`components/schema/JsonLdScript.tsx`), constant-time bearer
  comparison (`lib/utils/auth.ts`), sanitized Markdown (no raw HTML,
  script/event-handler stripping, protocol allowlists).

## Writing a blog article

Read `docs/BLOG-EDITORIAL-GUIDE.md` first: it documents the storage and
rendering pipeline, the frontmatter/SEO limits, the Arabic/French parity
rules, the editorial structure and the recurring legal pitfalls.

One file per language: `content/blog/<slug>.md` (Arabic) and
`content/blog/fr/<slug>.md` (French). Frontmatter contract (enforced by
`tests/blog-content.test.ts` and the loader in `lib/data/blog.ts`, which
fails the build with a file-named error on violations):

```yaml
---
title: "..."                  # required, <=47 chars (AR) / <=45 (FR) so the site suffix fits in 60
description: "..."            # required, 115-160 chars (enforced)
dateISO: "2026-05-20"         # required, valid date (YYYY-MM-DD)
dateModified: "2026-11-03"    # required, valid date, >= dateISO
lastLegalReview: "2026-11-03" # required, valid date, >= dateModified and not in the future
category: "..."               # required: AR 3aqari/sharikat/qanuni, FR Immobilier/Sociétés/Juridique
language: "ar"                # required, "ar" or "fr", must match the folder
readTime: "6"                 # required, numeric string
icon: "Building"              # required, lucide icon name
tags: ["..."]                 # required, non-empty
arSlug: "<arabic-slug>"       # FR files only: slug of the AR counterpart
---
```

Body contract: no `#` H1 (the title comes from frontmatter), required H2
sections in order — AR `مقدمة` → content → `خدمات وروابط ذات صلة` →
`خلاصة وتنبيه إرشادي` → `المراجع والمصادر الرسمية`; FR `Introduction` →
content → `Liens utiles` → `Avertissement légal` →
`Références et sources officielles`. The official-reference section must
be last and contain at least one official HTTPS link (both languages).

Rules: future-dated posts are hidden (with a dev-mode warning); FR
`arSlug` must point at an existing AR file and the pair maps in
`lib/data/localeMap.ts` must stay inverse-consistent (tested); register
the slug in `lib/data/clusters.ts`. Raw HTML and scripts in article
bodies are stripped by the sanitizer — write plain Markdown.

## Extending the site

- **New wilaya (price calculator):** add `lib/data/<code>-price-reference-{transactions,locations}.ts`
  exporting a `PriceRefCommune[]`, add the code to `WILAYAS` in
  `lib/data/wilayas.ts` (`isSupported: true`). The API validates the
  dataset at request time (`lib/types/price-reference-schema.ts`).
- **New NAE sector/activity:** rebuild the dataset with
  `bun run nae:import` (see `tools/nae/README.md`); sector metadata lives
  in `lib/nae/sectors.ts` and indexability in `lib/nae/seo.ts`.
- **New official form:** add a registry entry in `lib/forms/registry.ts`,
  a `lib/forms/<slug>/{schema,fields,compute}.ts` trio, a filler under
  `components/forms/<slug>/`, pages under `app/(ar)/formulaires/<slug>/`
  and `app/(fr)/fr/formulaires/<slug>/`, and a `STATIC_LOCALE_MAP` entry
  in `lib/data/localeMap.ts` (enforced by `tests/route-registries.test.ts`).

## Configuration & Deployment

### IndexNow Deploy Hook Setup

After deploying the application to Vercel, configure a Deploy Hook to automatically queue and submit all blog pages and static URLs to IndexNow (Bing, Yandex, etc.) immediately on successful builds:

1. **Get / Create your Hook Secret**:
   Generate a secure, random string to use as your `DEPLOY_HOOK_SECRET` env variable and set it in Vercel.

2. **Add Deploy Hook in Vercel**:
   - Go to your Project on Vercel.
   - Click on **Settings** → **Git**.
   - Under **Deploy Hooks**, click **Create Hook**.
   - Give it a descriptive name (e.g., `IndexNow Ping on Deploy`).
   - Use your branch (e.g., `main`).
   - Copy the hook URL generated by Vercel.

3. **Configure Webhook Trigger**:
   Set up your CI or deploy trigger to call `https://your-domain.com/api/deploy-hook` using POST, passing the header:
   `Authorization: Bearer DEPLOY_HOOK_SECRET`

The Google Indexing API is not used: it only accepts JobPosting and
BroadcastEvent content, so ordinary pages go through IndexNow
(`/api/index-now`, or `PUT /api/google-indexing` with an explicit
`{"urls": [...]}` body).

## Known limitations

- Contact-form rate limiting and CSP `style-src 'unsafe-inline'`:
  the limiter is per-instance in-memory; `style-src` keeps
  `'unsafe-inline'` because components still use React style attributes
  and motion injects a runtime `<style>` element (see `middleware.ts`).
- `artifacts/` and `calibration/` hold locally generated PDF test
  evidence and calibration crops; both are git-ignored and regenerated
  on demand by the tests/tools that need them.
