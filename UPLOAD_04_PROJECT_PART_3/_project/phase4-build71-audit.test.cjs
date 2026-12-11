// Source-oracle terminal audit matrix; all workbook audit rows, all four centers.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('./audit-workflow'),C=require('./common-workflow'),U=require('./uc-workflow'),T=require('./tracker-workflow');
const fixture=require('./Phase4-Build71-Audit-Fixture.json');
const source=fs.readFileSync(__dirname+'/phase4-build71-audit-source.txt','utf8');
const terminal=Array.from(source.slice(source.indexOf('switch (statusVal)'),source.indexOf("case 'ASSIGNED TO STUDENT'")).matchAll(/case '([^']+)'/g),m=>m[1]);
const results=[],failures=[];let assertions=0;
function check(actual,expected,context){assertions++;try{assert.deepEqual(actual,expected)}catch(e){failures.push({context,actual,expected});}}
for(const [module,fields] of Object.entries(fixture.fields))for(const field of fields)for(const status of ['',...terminal]) {
 const demo={student:[],parent:[]},w=module==='common'?C.create([]):module==='uc'?U.create([]):T.create({},{});
 const row=field.cell.slice(1),oracle={};
 for(const center of ['student','parent','addam','elena']) {
  const id=module==='tracker'?`alpha:${field.cell}:${center}`:center+row;
  const record={student:'Test Student',college:'Alpha',center,assignment:field.label,reference:module,trackerId:'alpha'};
  w.restore(id,record,demo);w.restore('unrelated:'+center,{...record,college:'Beta',trackerId:'beta',assignment:'Unrelated'},demo);
  if(demo[center])demo[center].find(r=>r[0]==='Beta')[6]='✅';
  oracle[center]=[{college:'Alpha',assignment:field.label},{college:'Beta',assignment:'Unrelated'}];
 }
 const sandbox={AUD_removeLocal_:(rows,college,label)=>{for(let i=rows.length-1;i>=0;i--)if(rows[i].college===college&&rows[i].assignment===label)rows.splice(i,1)},AUD_removeExternal_:(rows,student,college,label)=>sandbox.AUD_removeLocal_(rows,college,label)};
 vm.createContext(sandbox);vm.runInContext(source,sandbox);
 sandbox.AUD_reconcileInMemory_({}, {},oracle,'Test Student','Alpha',module==='tracker'?'Submission Checklist':module==='common'?'Common Application':'UC Application',module,+row,'A',field.cell[0],status,[field.label],'','2026-12-10');
 const values={[field.cell]:status};const opts={student:'Test Student',applicationState:module==='tracker'?{trackers:[{id:'alpha',values}]}:{[module]:values}};
 const context={module,cell:field.cell,status};
 const removed=A.cleanup({}, {[module]:w},demo,opts).removed;
 check(removed.length,4,context);
 for(const center of ['student','parent','addam','elena'])check(Object.values(w.snapshot().tasks).filter(t=>t.center===center).map(t=>({college:t.college,assignment:t.assignment})),oracle[center],context);
 check(A.cleanup({}, {[module]:w},demo,opts).removed,[],context);
 check(w.snapshot().outbox,[],context);
 for(const center of ['student','parent'])check(demo[center].map(r=>[r[0],r[3],r[6]]),[['Beta','Unrelated','✅']],context);
 results.push({...context,passed:removed.length===4});
}
const report={scope:'Local audit function parity; real authentication, persistence and delivery excluded',sourceSHA256:fixture.sourceSHA256,rows:Object.fromEntries(Object.entries(fixture.fields).map(([k,v])=>[k,v.length])),scenarios:results.length,assertions,failedAssertions:failures.length,failures:failures.slice(0,50),results};
fs.writeFileSync(__dirname+'/Phase4-Build71-Audit-Results.json',JSON.stringify(report,null,2));
console.log(JSON.stringify({scenarios:results.length,assertions,failedAssertions:failures.length}));process.exitCode=failures.length?1:0;
