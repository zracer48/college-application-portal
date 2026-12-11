const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{application,clone}=require('./phase4-source-harness.cjs');
const fixtures=require('./Phase4-Build72-Application-Oracle.json');const records=[],failures=[];let assertions=0;
function eq(actual,expected,context){assertions++;try{a.deepEqual(actual,expected)}catch(e){failures.push({context,actual,expected})}}
function sorted(rows){return clone(rows).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)))}
function expected(h){return sorted(Object.entries(h.state).flatMap(([center,s])=>s.rows.map(t=>({center,college:t.college,assignment:t.assignment,notes:t.notes||'',category:t.category,status:t.status||'❌',refLabel:t.refRichText?.text||''}))))}
function actual(w){return sorted(Object.values(w.snapshot().tasks).map(t=>({center:t.center,college:t.college,assignment:t.assignment,notes:t.notes||'',category:t.category,status:t.status||'❌',refLabel:t.refLabel||''})))}
for(const module of ['common','uc']){
 const rows=vm.runInNewContext(fs.readFileSync(__dirname+'/'+module+'.js','utf8')+'\n'+(module==='common'?'commonRows':'ucRows')),M=require('./'+module+'-workflow');
 const statuses=[...new Set(Array.from(fixtures[module].sourceFunctions[fixtures[module].edit].matchAll(/case '([^']+)'/g),m=>m[1]))];
 for(const row of rows.filter(x=>x.options.length&&!(module==='common'?[106]:[105,118,121,123,125]).includes(x.row))){
  for(const status of ['',...statuses])for(const seed of [false,true]){
   const h=application(module,undefined,true),w=M.create(rows),demo={student:[],parent:[]};
   const group=h.group(row.row);const members=seed?rows.filter(x=>x.options.length&&group.includes(h.label(x.row))):[];
   for(const r of [...members,{row:999,label:'Unrelated'}])for(const center of ['student','parent','addam','elena']){
    const assignment=r.row===999?'Unrelated':h.label(r.row)+' [REQUESTED]';const t={center,student:'Test Student',studentName:'Test Student',college:h.college,category:module==='common'?'Common Application':'UC Application',assignment,notes:'Old note',date:'2026-12-10',refLabel:'old reference',reference:module,status:'❌'};
    w.restore(center+r.row,t,demo);h.state[center].rows.push({...t,_sourceRow:r.row,refRichText:{text:'old reference'}});
   }
   h.edit(row.row,status,2,'New note');const v={['B'+row.row]:status,[(module==='common'?row.noteCol:row.row<=95?'C':'E')+row.row]:'New note'};
   // DB72-01/02 identity corrections are applied only in the independent specification oracle.
   // Seed statuses are deliberately stale records; previous data has a distinct passive value.
   w.update(v,{['B'+row.row]:'__STALE__'},{B5:'FLORIDA',B8:'s@example.com',B23:'p@example.com',F23:'q@example.com'},'Test Student','2026-12-10',demo);
   const context={module,row:row.row,status,seed};eq(actual(w),expected(h),context);eq(sorted(w.snapshot().outbox),sorted(h.sent),{...context,aspect:'mail'});
   const before=w.snapshot();w.update(v,v,{B5:'FLORIDA'},'Test Student','2026-12-10',demo);eq(w.snapshot(),before,{...context,aspect:'idempotence'});
   records.push(context);
  }
 }
}
fs.writeFileSync(__dirname+'/Phase4-Build72-Applications-Specification-Results.json',JSON.stringify({scenarios:records.length,assertions,failedAssertions:failures.length,failureContexts:failures.map(f=>f.context),failures:failures.slice(0,100),coverage:records},null,2));console.log(JSON.stringify({scenarios:records.length,assertions,failedAssertions:failures.length}));process.exitCode=failures.length?1:0;
