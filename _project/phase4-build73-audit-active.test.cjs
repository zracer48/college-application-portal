// Independent recovered audit switch versus website reconstruction + corrective pipeline.
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),A=require('./audit-workflow'),R=require('./audit-reconstruction'),C=require('./common-workflow'),U=require('./uc-workflow'),T=require('./tracker-workflow'),College=require('./college-workflow'),Exam=require('./exam-workflow');
const {application}=require('./phase4-source-harness.cjs'),{tracker}=require('./phase4-tracker-source-harness.cjs');
const fixture=require('./Phase4-Build71-Audit-Fixture.json'),source=fs.readFileSync(__dirname+'/phase4-build71-audit-source.txt','utf8');
const commonRows=vm.runInNewContext(fs.readFileSync(__dirname+'/common.js','utf8')+'\ncommonRows'),ucRows=vm.runInNewContext(fs.readFileSync(__dirname+'/uc.js','utf8')+'\nucRows');
const {labels,options}=vm.runInNewContext(fs.readFileSync(__dirname+'/tracker.js','utf8')+'\n({labels:trackerLabels,options:trackerOptions})');
const active=[...source.slice(source.indexOf("case 'ASSIGNED TO STUDENT'")).matchAll(/case '([^']+)'/g)].map(m=>m[1]);
const oracle={AUD_getCellRefUrl_:(_,__,cell)=>cell,AUD_ensureLocal_:(rows,t)=>rows.push(t),AUD_ensureExternal_:(rows,t)=>rows.push(t),AUD_removeLocal_:(rows,college,label)=>{for(let i=rows.length-1;i>=0;i--)if(rows[i].college===college&&rows[i].assignment===label)rows.splice(i,1)},AUD_removeExternal_:()=>{}};vm.createContext(oracle);vm.runInContext(source,oracle);
const failures=[],coverage=[],exceptions=[];let assertions=0;
function eq(actual,expected,context){assertions++;try{a.deepEqual(actual,expected)}catch(e){failures.push({context,actual,expected})}}
const sort=x=>JSON.parse(JSON.stringify(x)).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const profile={B5:'FLORIDA'},student='Test Student',today='2026-12-10';
for(const module of ['common','uc','tracker']){const h=module==='tracker'?tracker():application(module);for(const field of fixture.fields[module])for(const status of active){
 const cell=field.cell,r=+cell.slice(1),values={[cell]:status,[(module==='common'?(commonRows.find(x=>x.row===r)?.noteCol||'E'):module==='uc'&&r>95?'E':'C')+r]:'Audit note'},college=module==='tracker'?'Alpha':module==='common'?'Main Common App':'Main UC App',category=module==='tracker'?'Submission Checklist':module==='common'?'Common Application':'UC Application';
 const demo={student:[],parent:[]},w=module==='common'?C.create(commonRows):module==='uc'?U.create(ucRows):T.create(labels,options),workflows={[module]:w};
 const opts={student,applicationState:module==='tracker'?{trackers:[{id:'alpha',values:{B1:'Alpha',...values}}]}:{[module]:values}};
 const state={student:[],parent:[],addam:[],elena:[]},label=module==='tracker'?h.label(cell):h.label(r),prefix=module==='tracker'?college:module==='common'?'Common App':'UC App';
 oracle.AUD_reconcileInMemory_({}, {},state,student,college,category,prefix,r,cell[0]==='F'?'E':'A',cell[0],status,[label],module==='tracker'?'':'Audit note',today);
 const expected=module==='tracker'?R.extend({}, {College,Exam,Tracker:T,colleges:[],exams:{SAT:{future:[]},ACT:{future:[]}},trackers:[{id:'alpha',values:{B1:'Alpha',...values}}],trackerLabels:labels,trackerOptions:options,profile,student,today}):R.reconstruct({Common:C,UC:U,commonRows,ucRows,common:module==='common'?values:{},uc:module==='uc'?values:{},profile,student,today});
 // UC submitted status is an explicit unresolved source audit/edit conflict.
 if(module==='uc'&&r===117&&status==='YES'){exceptions.push({module,cell,status,reason:'Original generic audit would recreate Elena review after UC submission; preserved terminal submission decision.'});continue;}
 const ctx={module,cell,status};
 const pick=t=>({center:t.center,college:t.college,category:t.category,assignment:t.assignment,notes:t.notes||'',refLabel:t.refLabel});
 const wanted=Object.entries(state).flatMap(([center,rows])=>rows.map(t=>pick({...t,center})));
 eq(sort(Object.values(expected[module]).map(pick)),sort(wanted),{...ctx,aspect:'source tasks'});
 // Family received cleanup must not retain obsolete contributions.
 if(status==='RECEIVED')for(const center of ['student','parent'])w.restore(module==='tracker'?`alpha:${cell}:${center}`:center+r,{center,student,college,assignment:label,reference:module,trackerId:'alpha'},demo);
 A.cleanup(expected,workflows,demo,opts);A.correct(expected,workflows,demo);
 eq(sort(Object.values(w.snapshot().tasks).map(pick)),sort(wanted),{...ctx,aspect:'correction'});
 for(const center of ['student','parent']){eq(demo[center].length,state[center].length,{...ctx,aspect:center+' count'});for(const row of demo[center])row[6]='✅';}
 const before=JSON.stringify(demo);eq(A.correct(expected,workflows,demo).inserted,0,{...ctx,aspect:'repeat'});eq(JSON.stringify(demo),before,{...ctx,aspect:'completion preservation'});eq(w.snapshot().outbox,[],{...ctx,aspect:'silent audit'});
 // Existing stale records: update source wording/notes without resetting completion/date.
 const stale=module==='common'?C.create(commonRows):module==='uc'?U.create(ucRows):T.create(labels,options),staleDemo={student:[],parent:[]};
 for(const [id,t] of Object.entries(expected[module]))stale.restore(id,{...t,assignment:label+' [OLD]',notes:'Stale note',date:'2020-01-01'},staleDemo);
 for(const center of ['student','parent'])for(const row of staleDemo[center])row[6]='✅';
 A.correct(expected,{[module]:stale},staleDemo);
 eq(sort(Object.values(stale.snapshot().tasks).map(pick)),sort(wanted),{...ctx,aspect:'stale content repair'});
 eq(Object.values(stale.snapshot().tasks).every(t=>t.date==='2020-01-01'),true,{...ctx,aspect:'original dates'});
 eq([...staleDemo.student,...staleDemo.parent].every(r=>r[6]==='✅'),true,{...ctx,aspect:'original completion'});
 eq(A.correct(expected,{[module]:stale},staleDemo).updated,0,{...ctx,aspect:'repeat update'});
 eq(stale.snapshot().outbox,[],{...ctx,aspect:'repair silent'});
 coverage.push(ctx);
}}
fs.writeFileSync(__dirname+'/Phase4-Build73-Audit-Active-Results.json',JSON.stringify({scenarios:coverage.length,assertions,failedAssertions:failures.length,exceptions,failures:failures.slice(0,60),failureContexts:failures.map(f=>f.context),coverage},null,2));console.log(JSON.stringify({scenarios:coverage.length,assertions,failedAssertions:failures.length,exceptions}));process.exitCode=failures.length?1:0;
