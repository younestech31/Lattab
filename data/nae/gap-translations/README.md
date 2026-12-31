# NAE second-language gap translations

This overlay adds reviewed translations without rewriting the source snapshot under `data/nae/sector-*.json`.

## Runtime rules

- Official activity designations remain visible in Arabic and French together.
- Other displayed fields follow the selected interface language.
- French source text is never silently used as the primary value on an Arabic page when its Arabic translation is missing.
- Activity-content translations are keyed by code and paired with the exact French source text. The resolver returns Arabic only when both match.
- Unreviewed drafts are not imported by application code.

## Current measured coverage

| Field | Source records | Active Arabic translations |
|---|---:|---:|
| Activity content | 2,136 | 709 |
| Accessories | 905 | 905 |
| Tutelle | 379 | 379 |
| Authorization type | 379 | 379 |
| Legal references | 379 | 379 |

Activity-content translations remain partial. Missing translations stay unavailable instead of silently showing French as Arabic.

## Invalid source labels

Five activity records contain seven invalid `#NOM?` cells in total: two Arabic, three French and two English. Source values are preserved and treated as unavailable.

## Provenance

The former 105-entry code-keyed content dictionary contained code/source mismatches and was moved to `contenue-unverified-drafts.json`. The active `contenue-reviewed.json` map stores both `source_fr` and `translation_ar`. A stale or mismatched source description causes the resolver to return `null`.

Run `bun run nae:audit-translations` to verify source binding, coverage and dataset integrity. It also regenerates `data/nae/quality-report.md`.
