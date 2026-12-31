# NAE import quality report

- Source file: cnrc-2026.csv
- SHA-256: d443511fa8b798acf4240de4eca3868fd7cb67879afa4397fa985a0106001ed5
- Dataset revision published by UpGrowth: 2026-10-01
- Official Sidjilcom page displayed a last-update date of 2026-10-20 when reviewed
- Publisher: UpGrowth (derived from the CNRC/Sidjilcom nomenclature)
- Reuse licence: CC BY 4.0
- Attribution: UpGrowth (2026), Nomenclature CNRC 2026, CC BY 4.0
- Encoding: UTF-8 (BOM accepted)
- Delimiter: semicolon
- Imported records: 2136
- Fatal validation issues: 0
- Warnings: 7

## Records by sector

| Sector code | Records |
|---:|---:|
| 1 | 452 |
| 2 | 81 |
| 3 | 185 |
| 4 | 278 |
| 5 | 365 |
| 6 | 754 |
| 7 | 21 |

## Field coverage

| Source field | Non-empty records |
|---|---:|
| code | 2136 |
| label_fr | 2136 |
| label_en | 2136 |
| label_ar | 2136 |
| status | 2136 |
| sector_code | 2136 |
| group_code | 2136 |
| subgroup_code | 2136 |
| tutelle_fr | 379 |
| type_autorisation_fr | 379 |
| contenue_fr | 2136 |
| accessoires_fr | 905 |
| references_texte_fr | 379 |

## Status values and documented mapping

The upstream dataset documentation describes these CNRC catalogue statuses as follows:

| Raw CSV value | Meaning | Count |
|---|---|---:|
| normal | Free (حر) | 1,641 |
| green | Regulated (نشاط منظم) | 350 |
| red | Blocked (محظور) | 145 |

This mapping is attributed to the UpGrowth dataset documentation. A catalogue status does not, by itself, prove that no other sector-specific permit or legal requirement applies.

## Source-label warnings

- 308006 — label_fr: #NOM? (kept as source value; not guessed)
- 308006 — label_en: #NOM? (kept as source value; not guessed)
- 310012 — label_fr: #NOM? (kept as source value; not guessed)
- 310012 — label_en: #NOM? (kept as source value; not guessed)
- 431103 — label_fr: #NOM? (kept as source value; not guessed)
- 443102 — label_ar: #NOM? (kept as source value; not guessed)
- 607042 — label_ar: #NOM? (kept as source value; not guessed)

## Second-language translation audit (2026-11-09)

The 2,136-record source CSV has 2,134 usable Arabic labels and 2,133 usable French labels; two Arabic label cells and three French label cells remain `#NOM?` and are not guessed.

| Overlay field | Arabic coverage |
|---|---:|
| `tutelle_fr` | 379 / 379 |
| `type_autorisation_fr` | 379 / 379 |
| `accessoires_fr` | 598 / 905 |
| `contenue_fr` | 18 / 2,136 |
| French-only references with preserved Arabic source | 1 / 379 |

**Important correction:** an audit of the former 105-entry content translation map found source-code mismatches. It has been quarantined as `contenue-unverified-drafts.json` and is no longer loaded. Only 18 content translations tied to exact French source strings are active. Untranslated source descriptions remain available in French in the collapsed source disclosure on Arabic pages; they are not presented as Arabic translations.

The audit command is `bun run nae:audit-translations`. It fails if a reviewed translation has no matching activity or if its stored French source differs from the current catalogue source.

## Interpretation safeguards

- Empty regulatory fields mean only that this CSV export contains no value for that field.
- The status mapping is documented by the publisher of this dataset; preserve the original raw values and display the attribution.
- A status such as “free” is not a blanket legal guarantee and does not replace checking sector-specific rules.
- The dataset snapshot (2026-10-01) predates the official Sidjilcom page update date (2026-10-20) observed during this review; treat it as a dated snapshot, not a live registry.
- Group and subgroup names are not present in the CSV and are not generated from numeric codes.
- The source revision and acquisition dates are unknown; no official revision date is asserted.

## Dated source reconciliation

### Published UpGrowth dataset snapshot

- Dataset page: https://www.upgrowth.dz/datasets/cnrc-2026
- Published revision: 2026-10-01
- Published records: 2,136; aggregate count delta versus repository CSV: 0.
- Sector and status metadata totals match the repository snapshot.
- Scope: metadata totals only; not a byte-for-byte re-download or independent row-by-row audit.

### Latest UpGrowth portal monitoring observation

- Observation date: 2026-12-18
- Codes reported active at CNRC by UpGrowth: 2,132
- Pages published by UpGrowth: 2,136
- Other withdrawn-code pages retained as archives: 4
- Codes reported restored on 2026-12-18: 301205 and 501308 (both source status red / Blocked).

The 2026-11-02 observation of 2,134 entries is historical and superseded. On 2026-12-14, UpGrowth reported 2,130 active codes and six archived pages; on 2026-12-18 it reported two restorations and four other archived pages.

The active listing breakdown is 452, 81, 185, 274, 365, 754 and 21 by sector, with 1,641 free, 350 regulated and 141 blocked. Compared with the dated snapshot, the four archived pages account for four fewer sector-4 rows and four fewer blocked rows; no archived code identities are inferred.

The repository preserves the 2,136-row CSV snapshot published with revision date 2026-10-01. Portal counts are UpGrowth observations, not an independently performed direct CNRC/Sidjilcom query or download.
