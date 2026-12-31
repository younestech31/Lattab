# NAE reference data

This directory contains the dated, sector-partitioned Algerian Economic Activities Nomenclature (NAE) snapshot used by LATTAB.

- Publisher: UpGrowth.
- Dataset page: https://www.upgrowth.dz/datasets/cnrc-2026
- Snapshot revision: 2026-10-01.
- Source SHA-256: `d443511fa8b798acf4240de4eca3868fd7cb67879afa4397fa985a0106001ed5`
- Licence: CC BY 4.0. Attribution: UpGrowth (2026), *Nomenclature CNRC 2026 : 2 136 codes d'activité économique en Algérie*.
- Imported rows: 2,136 in seven sector JSON files plus `manifest.json`. The source CSV remains excluded by `.gitignore`.
- This is a dated snapshot, not a live connection to CNRC/Sidjilcom.
- Seven invalid source-label cells containing `#NOM?` remain unchanged across five records; unusable values are excluded from coverage and search indexing.
- Group and subgroup names are not supplied by the CSV and must not be inferred.

## Snapshot totals

| Measure | Records |
|---|---:|
| Total | 2,136 |
| Sectors 1–7 | 452, 81, 185, 278, 365, 754, 21 |
| `normal` / Free | 1,641 |
| `green` / Regulated | 350 |
| `red` / Blocked | 145 |

## Usable source-field coverage

Counts exclude empty strings and `#NOM?`.

| Field | Usable records |
|---|---:|
| French label | 2,133 |
| English label | 2,134 |
| Arabic label | 2,134 |
| Code, status, hierarchy codes | 2,136 each |
| Tutelle (French) | 379 |
| Authorization type (French) | 379 |
| Content (French) | 2,136 |
| Accessories (French) | 905 |
| Legal references (French) | 379 |

## Source status

UpGrowth documents `normal` as Free, `green` as Regulated and `red` as Blocked. These are catalogue labels, not an independent CNRC legal opinion.

## Dated source reconciliation

The published UpGrowth dataset metadata lists 2,136 records and sector/status totals matching the repository's 2026-10-01 CSV metadata. This compares aggregate metadata only, not a fresh byte-for-byte or row-by-row download.

UpGrowth's monitoring page reports that its latest observation, dated 2026-12-18, found 2,132 codes present at CNRC while 2,136 pages remained published by UpGrowth; four withdrawn-code pages remained online as archives. It also reports that `301205` and `501308` were restored on 2026-12-18 after a 2026-12-14 withdrawal. Both remain in this repository's dated snapshot with source status `red`.

The active listing's aggregate breakdown is 452, 81, 185, 274, 365, 754 and 21 by sector, with 1,641 free, 350 regulated and 141 blocked. Comparing these published active counts with the dated snapshot accounts for the four archived pages: four records in sector 4 and four blocked records. The four code identities are not inferred.

The older 2026-11-02 count of 2,134 entries is historical and superseded. These are UpGrowth observations, not an independently performed direct CNRC/Sidjilcom query or download.

See [reconciliation report](../../docs/NAE-RECONCILIATION-REPORT.md) and [quality report](./quality-report.md).

## Regeneration

```bash
bun run nae:import -- --input ./data-source/cnrc-2026.csv --output ./data/nae
bun run nae:audit-translations
bun run test:nae
```

The importer writes `import-report.md` separately from the generated `quality-report.md`. It excludes `#NOM?` from usable coverage, preserves reconciliation only when the imported CSV SHA-256 is unchanged, and clears it when the source hash changes. The audit validates data integrity, field coverage, translation coverage and the dated source comparison, then regenerates the quality report.
