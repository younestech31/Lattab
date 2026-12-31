import assert from "node:assert/strict";
import test from "node:test";
import type { NAEActivity } from "../lib/nae/schema";
import { NAE_SOURCE_HEADERS } from "../lib/nae/schema";
import s1 from "../data/nae/sector-1.json";
import s2 from "../data/nae/sector-2.json";
import s3 from "../data/nae/sector-3.json";
import s4 from "../data/nae/sector-4.json";
import s5 from "../data/nae/sector-5.json";
import s6 from "../data/nae/sector-6.json";
import s7 from "../data/nae/sector-7.json";
import manifest from "../data/nae/manifest.json";
import { resolveActivityBilingual } from "../lib/nae/gap-resolver";
const activities=[...s1,...s2,...s3,...s4,...s5,...s6,...s7] as NAEActivity[];
const usable=(v:unknown):v is string=>typeof v==="string"&&v.trim().length>0&&v.trim()!=="#NOM?";
test("NAE snapshot preserves unique six-digit codes and hierarchy",()=>{
 assert.equal(activities.length,2136);assert.equal(new Set(activities.map(a=>a.code)).size,2136);
 for(const a of activities){assert.match(a.code,/^[0-9]{6}$/);assert.equal(a.sector_code,a.code.slice(0,1));assert.equal(a.group_code,a.code.slice(0,3));assert.equal(a.subgroup_code,a.code.slice(0,4));}
});
test("manifest field coverage excludes #NOM? placeholders",()=>{
 const actual=Object.fromEntries(NAE_SOURCE_HEADERS.map(f=>[f,activities.filter(a=>usable(a[f])).length]));
 assert.deepEqual(manifest.field_coverage,actual);
 assert.equal(actual.label_fr,2133);assert.equal(actual.label_en,2134);assert.equal(actual.label_ar,2134);
});
test("sector and status totals match source rows",()=>{
 const sectors=Object.fromEntries(["1","2","3","4","5","6","7"].map(s=>[s,activities.filter(a=>a.sector_code===s).length]));
 const statuses=Object.fromEntries(["green","normal","red"].map(s=>[s,activities.filter(a=>a.status===s).length]));
 assert.deepEqual(manifest.sector_counts,sectors);assert.deepEqual(manifest.raw_status_counts,statuses);
});
test("all invalid source-label cells are recorded without modification",()=>{
 const invalid=activities.flatMap(a=>(["label_ar","label_fr","label_en"] as const).filter(f=>a[f].trim()==="#NOM?").map(field=>({code:a.code,field})));
 assert.equal(invalid.length,7);assert.equal(new Set(invalid.map(x=>x.code)).size,5);assert.deepEqual(manifest.invalid_source_labels,invalid);
});
test("dated snapshot and archive-aware monitoring remain separate",()=>{
 const rec=manifest.source_reconciliation;
 assert.equal(rec.comparison_status,"published_metadata_counts_match_with_archive_adjustment");
 assert.equal(rec.publisher_snapshot.record_count,2136);assert.equal(rec.publisher_snapshot.record_count_delta,0);
 assert.equal(rec.latest_portal_observation.observed_at,"2026-12-18");
 assert.equal(rec.latest_portal_observation.reported_cnrc_active_code_count,2132);
 assert.equal(rec.latest_portal_observation.upgrowth_published_pages_count,2136);
 assert.equal(rec.latest_portal_observation.archived_withdrawn_pages_count,4);
 assert.deepEqual(rec.latest_portal_observation.active_sector_counts,{"1":452,"2":81,"3":185,"4":274,"5":365,"6":754,"7":21});
 assert.deepEqual(rec.latest_portal_observation.active_status_counts,{normal:1641,green:350,red:141});
 assert.deepEqual(rec.latest_portal_observation.archived_sector_counts,{"4":4});
 assert.deepEqual(rec.latest_portal_observation.archived_status_counts,{red:4});
 for(const code of ["301205","501308"]){const row=activities.find(a=>a.code===code);assert.equal(row?.status,"red");assert.ok(rec.latest_portal_observation.restored_codes.some(x=>x.code===code&&x.status==="red"));}
 assert.equal(rec.historical_observations["2026-11-02"].status,"superseded");
 assert.match(rec.verification_scope,/not an independently performed direct CNRC\/Sidjilcom query/);
});
test("reviewed Arabic translation overlays resolve safely",()=>{
 const resolved=activities.map(resolveActivityBilingual);
 assert.equal(resolved.filter(a=>usable(a.contenue_ar)).length,709);
 assert.equal(resolved.filter(a=>usable(a.accessoires_ar)).length,905);
 assert.equal(resolved.filter(a=>usable(a.tutelle_ar)).length,379);
 assert.equal(resolved.filter(a=>usable(a.type_autorisation_ar)).length,379);
 assert.equal(resolved.filter(a=>usable(a.references_texte_ar)).length,379);
});
