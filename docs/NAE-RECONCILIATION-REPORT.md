# NAE / CNRC source reconciliation and integrity report
# تقرير مطابقة مصادر بيانات المدونة الوطنية للأنشطة الاقتصادية

**Audit updated / تاريخ التحديث:** 31 December 2026 / 31 ديسمبر 2026  
**Repository snapshot / نسخة المستودع:** UpGrowth CSV revision 1 October 2026 / نسخة CSV بتاريخ 1 أكتوبر 2026

## 1. Scope and source boundaries / نطاق التقرير ومصادره

This report distinguishes the repository's dated CSV snapshot from the publisher's dataset metadata and from UpGrowth's later monitoring observations. These are different observations and must not be presented as one live count.

يعرض هذا التقرير ملف CSV المؤرخ في المستودع، وبيانات وصف مجموعة البيانات المنشورة لدى UpGrowth، ثم الملاحظات اللاحقة التي نشرتها UpGrowth حول صفحات المدونة. هذه ملاحظات منفصلة، ولا يجوز دمجها في رقم واحد أو وصفها بأنها استعلام مباشر آني من CNRC.

Sources:
- Published dataset snapshot: https://www.upgrowth.dz/datasets/cnrc-2026
- UpGrowth portal change log: https://www.upgrowth.dz/en/nomenclature/changes
- Official CNRC portal: https://sidjilcom.cnrc.dz/ar/web/sidjilcom/نشاطات

The repository CSV hash is `d443511fa8b798acf4240de4eca3868fd7cb67879afa4397fa985a0106001ed5`. The original CSV is not committed. No independent live query or download from CNRC/Sidjilcom was performed for this report.

## 2. Repository snapshot / نسخة المستودع

The repository retains 2,136 records from the 2026-10-01 CSV snapshot.

| Measure | Records |
|---|---:|
| Total | 2,136 |
| Sector 1 | 452 |
| Sector 2 | 81 |
| Sector 3 | 185 |
| Sector 4 | 278 |
| Sector 5 | 365 |
| Sector 6 | 754 |
| Sector 7 | 21 |
| `normal` | 1,641 |
| `green` | 350 |
| `red` | 145 |

Records `301205` and `501308` remain preserved with source status `red` (UpGrowth's catalogue label “Blocked”). This is source-data description, not a separate legal conclusion.

يحتفظ المستودع بالسجلين `301205` و`501308` كما وردا في ملف المصدر، مع قيمة الحالة الأصلية `red` التي تقابل تسمية «محظور» في فهرس الناشر. هذا وصف لبيانات المصدر وليس استنتاجًا قانونيًا مستقلًا.

## 3. Published dataset metadata / البيانات الوصفية المنشورة

The public UpGrowth dataset page advertises 2,136 records for the 2026-10-01 snapshot. Its displayed sector and status aggregate totals match the corresponding repository manifest metadata.

This is an aggregate metadata comparison only. It does not establish a byte-for-byte match with a fresh source download or an independent line-by-line comparison.

## 4. Latest portal observation / آخر ملاحظة منشورة عن البوابة

UpGrowth's monitoring page identifies 2026-12-18 as its latest observation and reports:

| Publisher-reported measure | Count |
|---|---:|
| Codes reported present at CNRC | 2,132 |
| Pages published by UpGrowth | 2,136 |
| Other withdrawn-code pages retained as archives | 4 |

The page also reports that `301205` and `501308` were restored on 2026-12-18 after a withdrawal observed on 2026-12-14. Both remain labelled “Blocked” (`red`). The four archived pages are other withdrawn-code pages.

صفحة المتابعة لدى UpGrowth تذكر أن آخر رصد بتاريخ 18 ديسمبر 2026 سجّل 2,132 رمزًا حاضرًا لدى CNRC، مع بقاء 2,136 صفحة منشورة لدى UpGrowth، منها أربع صفحات أخرى لرموز مسحوبة محفوظة في الأرشيف. كما تذكر إعادة إدراج الرمزين `301205` و`501308` في رصد 18 ديسمبر بعد سحبهما في رصد 14 ديسمبر.

The active listing's published breakdown is 452, 81, 185, 274, 365, 754 and 21 by sector, and 1,641 free, 350 regulated and 141 blocked. Compared with the dated 2,136-row snapshot, the four-page archive delta is confined to sector 4 and the blocked status total. This is a reconciliation of published aggregate counts; the four archived code identities are not inferred here.

These are UpGrowth's secondary monitoring statements, not a direct CNRC/Sidjilcom response independently retrieved by LATTAB.

## 5. Historical observations / الملاحظات السابقة

- 2026-11-02: an UpGrowth table observation displayed 2,134 entries. This is historical and superseded.
- 2026-12-14: UpGrowth reported 2,130 active codes and six withdrawn-code pages retained in its archive.
- 2026-12-18: UpGrowth reported the restoration of `301205` and `501308`, 2,132 active codes and four other archived pages.

The historic 2,134 figure must not be used as the current active-code count.

## 6. Data-quality safeguards / ضمانات سلامة البيانات

- The dated 2026-10-01 CSV snapshot is preserved; portal observations do not rewrite it.
- Seven source-label cells containing `#NOM?` remain unchanged and unusable: two Arabic, three French and two English.
- Usable-field coverage excludes empty strings and `#NOM?`.
- Group and subgroup names are not inferred because the CSV does not supply them.
- Translation overlays are informational, bound to source text and never rewrite source cells.
- Catalogue statuses are source metadata only; this report is not a legal opinion on whether an activity may be registered or exercised.

## 7. Reproducibility / إعادة التحقق

```bash
bun run nae:import -- --input ./data-source/cnrc-2026.csv --output ./data/nae
bun run nae:audit-translations
bun run test:nae
```

The importer retains a reconciliation only when the imported CSV SHA-256 is unchanged. A new source hash clears the earlier reconciliation pending a dated review. The audit recomputes record counts, sector/status totals, usable field coverage, invalid labels and translation coverage, then regenerates `data/nae/quality-report.md`.
