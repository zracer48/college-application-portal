const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const A=require('./audit-workflow'),R=require('./audit-reconstruction'),C=require('./common-workflow'),U=require('./uc-workflow'),T=require('./tracker-workflow');
const fields=require('./Phase4-Build71-Audit-Fixture.json').fields;
const commonRows=vm.runInNewContext(fs.readFileSync(__dirname+'/common.js','utf8')+'\ncommonRows'),ucRows=vm.runInNewContext(fs.readFileSync(__dirname+'/uc.js','utf8')+'\nucRows');
const cfg=vm.runInNewContext(fs.readFileSync(__dirname+'/tracker.js','utf8')+'\n({labels:trackerLabels,options:trackerOptions})');
const text=fs.readFileSync(__dirname+'/phase4-build71-audit-source.txt','utf8');
const terminal=Array.from(text.slice(text.indexOf('switch (statusVal)'),text.indexOf("case 'ASSIGNED TO STUDENT'")).matchAll(/case '([^']+)'/g),m=>m[1]);
let assertions=0;const eq=(x,y)=>{a.deepEqual(x,y);assertions++};
for(const status of ['',...terminal]){
 const demo={student:[],parent:[]},w={common:C.create(commonRows),uc:U.create(ucRows),tracker:T.create(cfg.labels,cfg.options)},state={common:{},uc:{},trackers:[{id:1,values:{B1:'Audit College'}}]};
 for(const [source,rows] of Object.entries(fields))for(const f of rows){const values=source==='tracker'?state.trackers[0].values:state[source];values[f.cell]=status;for(const center of ['student','parent','addam','elena'])w[source].restore(source==='tracker'?`1:${f.cell}:${center}`:center+f.cell.slice(1),{center,student:'Test Student',college:source==='tracker'?'Audit College':source==='common'?'Main Common App':'Main UC App',assignment:f.label,reference:source,trackerId:1},demo);}
 const expected=R.reconstruct({commonRows,ucRows,...state,profile:{B5:'FLORIDA'},student:'Test Student',today:'2026-12-10',Common:C,UC:U});
 const t=T.create(cfg.labels,cfg.options);t.update(JSON.parse(JSON.stringify(state.trackers)),[],{B5:'FLORIDA'},'Test Student',new Date('2026-12-10T12:00:00Z'),{student:[],parent:[]});expected.tracker=t.snapshot().tasks;
 const opts={student:'Test Student',applicationState:state};
 A.cleanup(expected,w,demo,opts);A.correct(expected,w,demo);
 for(const workflow of Object.values(w)){eq(workflow.snapshot().tasks,{});eq(workflow.snapshot().outbox,[]);}
 eq(demo,{student:[],parent:[]});eq(A.cleanup(expected,w,demo,opts).removed,[]);eq(A.correct(expected,w,demo).inserted,0);
}
// Unknown fields, absent tracker state, other students, passive statuses and unknown IDs are protected.
for(const source of ['common','uc','tracker'])for(const mode of ['missing','passive','other student','unknown ID']){
 const w=source==='common'?C.create(commonRows):source==='uc'?U.create(ucRows):T.create(cfg.labels,cfg.options),demo={student:[],parent:[]};
 const id=mode==='unknown ID'?'legacy-opaque':source==='tracker'?'1:B13:student':'student6';const t={center:'student',student:mode==='other student'?'Another Student':'Test Student',college:'Keep',assignment:'Keep',reference:source,trackerId:1};w.restore(id,t,demo);demo.student[0][6]='✅';const before=w.snapshot();
 const vals=mode==='missing'?{}:{[source==='tracker'?'B13':'B6']:mode==='passive'?'IN PROGRESS (IP)':'COMPLETED'};
 eq(A.cleanup({}, {[source]:w},demo,{student:'Test Student',applicationState:source==='tracker'?{trackers:[{id:1,values:vals}]}:{[source]:vals}}).removed,[]);eq(w.snapshot(),before);eq(demo.student[0][6],'✅');
}
fs.writeFileSync(__dirname+'/Phase4-Build71-Integration-Results.json',JSON.stringify({passed:true,terminalBatches:24,guardCases:12,assertions,scope:'Node composed workflows; no browser or backend verification'},null,2));console.log(`${assertions} assertions; 24 corrective-audit batches and 12 preservation guards passed`);
