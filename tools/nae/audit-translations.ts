import fs from "node:fs";
import path from "node:path";
import type { NAEActivity } from "../../lib/nae/schema";
import { NAE_SOURCE_HEADERS } from "../../lib/nae/schema";
import { resolveActivityBilingual } from "../../lib/nae/gap-resolver";
import reviewedContent from "../../data/nae/gap-translations/contenue-reviewed.json";
type Counts=Record<string,number>;
const root=process.cwd(),dir=path.join(root,"data/nae");
const manifest=JSON.parse(fs.readFileSync(path.join(dir,"manifest.json"),"utf8"));
const activities:NAEActivity[]=[1,2,3,4,5,6,7].flatMap(s=>JSON.parse(fs.readFileSync(path.join(dir,"sector-"+s+".json"),"utf8")) as NAEActivity[]);
const usable=(v:unknown):v is string=>typeof v==="string"&&v.trim().length>0&&v.trim()!=="#NOM?";
const same=(a:Counts,b:Counts|undefined)=>!!b&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
const sorted=(x:Array<[string,number]>):Counts=>Object.fromEntries(x.sort(([a],[b])=>a.localeCompare(b)));
const errors:string[]=[],warnings:string[]=[],codes=activities.map(a=>a.code),byCode=new Map(activities.map(a=>[a.code,a]));
const duplicates=codes.filter((c,i)=>codes.indexOf(c)!==i);
if(activities.length!==manifest.record_count||duplicates.length||byCode.size!==activities.length)errors.push("Record count or unique-code check failed.");
if(activities.some(a=>!/^[0-9]{6}$/.test(a.code)||a.sector_code!==a.code.slice(0,1)||a.group_code!==a.code.slice(0,3)||a.subgroup_code!==a.code.slice(0,4)))errors.push("Activity code hierarchy is inconsistent.");
const sectors=sorted([1,2,3,4,5,6,7].map(s=>[String(s),activities.filter(a=>a.sector_code===String(s)).length]));
const statuses=sorted([...new Set(activities.map(a=>a.status))].map(s=>[s,activities.filter(a=>a.status===s).length]));
const coverage=Object.fromEntries(NAE_SOURCE_HEADERS.map(f=>[f,activities.filter(a=>usable(a[f])).length]));
if(!same(sectors,manifest.sector_counts)||!same(statuses,manifest.raw_status_counts)||!same(coverage,manifest.field_coverage))errors.push("Manifest sector, status or usable field coverage is stale.");
const invalid=activities.flatMap(a=>(["label_ar","label_fr","label_en"] as const).filter(f=>a[f].trim()==="#NOM?").map(f=>({code:a.code,field:f})));
if(JSON.stringify(invalid)!==JSON.stringify(manifest.invalid_source_labels))errors.push("Manifest invalid source labels differ from dataset.");
const translations=reviewedContent as Record<string,{source_fr:string;translation_ar:string}>,norm=(s:string)=>s.trim().replace(/\s+/gu," ");
for(const [code,t] of Object.entries(translations)){const a=byCode.get(code);if(!a||!usable(a.contenue_fr)||norm(a.contenue_fr)!==norm(t.source_fr)||!usable(t.translation_ar))errors.push("Invalid source-bound translation: "+code);}
const resolved=activities.map(resolveActivityBilingual),count=(f:(a:NAEActivity)=>boolean)=>activities.filter(f).length;
const source={content:count(a=>usable(a.contenue_fr)),accessories:count(a=>usable(a.accessoires_fr)),tutelle:count(a=>usable(a.tutelle_fr)),authorization:count(a=>usable(a.type_autorisation_fr)),references:count(a=>usable(a.references_texte_fr))};
const translated={content:resolved.filter(a=>usable(a.contenue_ar)).length,accessories:resolved.filter(a=>usable(a.accessoires_ar)).length,tutelle:resolved.filter(a=>usable(a.tutelle_ar)).length,authorization:resolved.filter(a=>usable(a.type_autorisation_ar)).length,references:resolved.filter(a=>usable(a.references_texte_ar)).length};
if(translated.content!==Object.keys(translations).length)errors.push("Reviewed content map count differs from resolved translations.");
const labels={ar:count(a=>usable(a.label_ar)),fr:count(a=>usable(a.label_fr)),en:count(a=>usable(a.label_en)),both:count(a=>usable(a.label_ar)&&usable(a.label_fr))};
const rec=manifest.source_reconciliation,pub=rec?.publisher_snapshot,obs=rec?.latest_portal_observation;
if(rec?.comparison_status!=="published_metadata_counts_match_with_archive_adjustment"||!rec.checked_at||!rec.verification_scope)errors.push("Archive-aware source reconciliation is missing or outdated.");
if(pub?.record_count!==activities.length||pub.record_count_delta!==0||!same(sectors,pub.sector_counts)||!same(statuses,pub.status_counts))errors.push("Published aggregate metadata differs from repository snapshot.");
if(obs?.observed_at!=="2026-12-18"||obs.reported_cnrc_active_code_count!==2132||obs.upgrowth_published_pages_count!==2136||obs.archived_withdrawn_pages_count!==4||obs.reported_cnrc_active_code_count+obs.archived_withdrawn_pages_count!==obs.upgrowth_published_pages_count)errors.push("Latest portal/archive counts are inconsistent.");
const activeSectors:Counts={"1":452,"2":81,"3":185,"4":274,"5":365,"6":754,"7":21};
const activeStatuses:Counts={normal:1641,green:350,red:141};
const archivedSectors:Counts={"4":4};
const archivedStatuses:Counts={red:4};
if(!same(obs?.active_sector_counts,activeSectors)||!same(obs?.active_status_counts,activeStatuses))errors.push("Latest portal sector/status counts differ from the published active-code reading.");
if(!same(obs?.archived_sector_counts,archivedSectors)||!same(obs?.archived_status_counts,archivedStatuses))errors.push("Archived-page count does not reconcile to the four sector-4 blocked rows excluded from the active reading.");
for(const sector of Object.keys(sectors)){
  if((obs?.active_sector_counts?.[sector]??0)+(obs?.archived_sector_counts?.[sector]??0)!==sectors[sector])errors.push("Active plus archived sector rows do not reconcile for sector "+sector+".");
}
for(const status of Object.keys(statuses)){
  if((obs?.active_status_counts?.[status]??0)+(obs?.archived_status_counts?.[status]??0)!==statuses[status])errors.push("Active plus archived statuses do not reconcile for status "+status+".");
}
for(const code of ["301205","501308"])if(byCode.get(code)?.status!=="red"||!obs?.restored_codes?.some((x: { code: string; status: string })=>x.code===code&&x.status==="red"))errors.push("Restored blocked code missing: "+code);
if(rec?.historical_observations?.["2026-11-02"]?.status!=="superseded")errors.push("Historical Nov 2 observation is not marked superseded.");
const drafts=JSON.parse(fs.readFileSync(path.join(dir,"gap-translations/contenue-unverified-drafts.json"),"utf8")) as Record<string,string>,unknown=Object.keys(drafts).filter(k=>!byCode.has(k));
if(unknown.length)warnings.push(unknown.length+" quarantined legacy translations refer to codes outside this dataset; they are not loaded at runtime.");
const badRecords=new Set(invalid.map(x=>x.code)).size;
const report=[
"# NAE data and translation quality report","",
"- Snapshot revision: "+manifest.source_revision_date,
"- Imported at: "+manifest.imported_at,
"- Source SHA-256: "+manifest.source_sha256,
"- Snapshot records: "+activities.length,
"- Duplicate codes: "+duplicates.length,
"- Fatal data-integrity issues: "+errors.length,
"- Invalid source-label cells: "+invalid.length+" across "+badRecords+" records","",
"## Records by sector","","| Sector | Records |","|---|---:|",...Object.entries(sectors).map(([k,v])=>"| "+k+" | "+v+" |"),"",
"## Source-field coverage","","Counts exclude empty values and #NOM?.","","| Field | Usable records |","|---|---:|",...Object.entries(coverage).map(([k,v])=>"| "+k+" | "+v+" |"),"",
"## Valid source labels","","- Arabic: "+labels.ar+" / "+activities.length,"- French: "+labels.fr+" / "+activities.length,"- English: "+labels.en+" / "+activities.length,"- Arabic and French together: "+labels.both+" / "+activities.length,"",
"## Arabic translation coverage","","| Field | Source records | Active Arabic translations |","|---|---:|---:|","| Content | "+source.content+" | "+translated.content+" |","| Accessories | "+source.accessories+" | "+translated.accessories+" |","| Tutelle | "+source.tutelle+" | "+translated.tutelle+" |","| Authorization | "+source.authorization+" | "+translated.authorization+" |","| Legal references | "+source.references+" | "+translated.references+" |","",
"## Dated source reconciliation","","- UpGrowth published dataset snapshot (revision 2026-10-01): 2,136 records; published sector/status aggregates match repository metadata.",
"- Latest UpGrowth monitoring observation (2026-12-18): 2,132 codes reported active at CNRC; 2,136 pages published by UpGrowth; four other withdrawn-code pages retained as archives.",
"- UpGrowth reports 301205 and 501308 were restored on 2026-12-18; both remain source status red / Blocked.",
"- The 2026-11-02 observation of 2,134 entries is historical and superseded.",
"- The repository preserves the dated 2,136-row CSV snapshot. The portal figures are UpGrowth observations, not an independent direct CNRC/Sidjilcom query or download.","",
"## Interpretation safeguards","","- A catalogue status is source metadata, not a standalone legal opinion.","- Group and subgroup names are not inferred where the CSV supplies no names.","- Missing Arabic translations remain unavailable rather than displaying French as Arabic.","",
...(warnings.length?["## Warnings","",...warnings.map(x=>"- "+x),""]:[])
].join("\n")+"\n";
fs.writeFileSync(path.join(dir,"quality-report.md"),report,"utf8");
console.log(JSON.stringify({rows:activities.length,errors,warnings,coverage,labels,source,translated},null,2));
if(errors.length)throw new Error("NAE audit failed with "+errors.length+" issue(s).");
