const a=require('node:assert/strict'),A=require('./audit-workflow'),C=require('./common-workflow'),U=require('./uc-workflow'),T=require('./tracker-workflow');
let checks=0;const eq=(x,y)=>{a.deepEqual(x,y);checks++};
const shared=['INCOMPLETE','COMPLETED','NOT APPLICABLE','NOT REQUIRED','OPTIONAL - NOT APPLICABLE',''];
const trackerOnly=['NOT APPLYING','COUNSELOR SUBMITTED','SCORES SENT','RECEIVED BY COLLEGE','LINKED BY A+'];
for(const source of ['common','uc','tracker'])for(const status of [...shared,...(source==='tracker'?trackerOnly:[])])for(const center of ['student','parent','addam','elena']){
 const w=source==='common'?C.create([]):source==='uc'?U.create([]):T.create({},{});const id=source==='tracker'?`x:B13:${center}`:center+'5';const t={student:'S',college:'Alpha',center,assignment:'Item',reference:'ref',trackerId:'x'};const demo={student:[],parent:[]};w.restore(id,t,demo);w.restore('unrelated',{...t,college:'Beta'},demo);if(demo[center])demo[center].find(r=>r[0]==='Beta')[6]='✅';const state={common:{B5:status},uc:{B5:status},trackers:[{id:'x',values:{B13:status}}]};const opts={student:'S',applicationState:state};eq(A.cleanup({}, {[source]:w},demo,opts).removed,[{source,id}]);eq(Object.keys(w.snapshot().tasks),['unrelated']);eq(A.cleanup({}, {[source]:w},demo,opts).removed,[]);eq(w.snapshot().outbox.length,0);if(center==='student'||center==='parent')eq(demo[center],[['Beta',undefined,undefined,'Item','','ref','✅']]);
}
console.log(`${checks} audit terminal cleanup assertions passed`);
