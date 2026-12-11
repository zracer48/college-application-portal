const a=require('node:assert/strict'), A=require('./audit-workflow'), T=require('./tracker-workflow');
const statuses=['NONE','NO','COLLEGE DOES NOT ACCEPT','N/A - NOT NEEDED','N/A - TEST OPTIONAL','N/A - FLORIDA RESIDENTS ONLY','N/A - COLLEGE USES OTHER SYSTEM','N/A - NOT APPLICABLE','NOT APPLYING / NOT APPLICABLE','RECEIVED FROM COUNSELOR','APPLICATION SUBMITTED','COMPLETED / SUBMITTED'];
let checks=0;const eq=(x,y)=>{a.deepEqual(x,y);checks++};
for(const status of statuses)for(const center of ['student','parent','addam','elena']){
 const w=T.create({},{}),demo={student:[],parent:[]},id='x:B13:'+center,t={student:'S',college:'Alpha',center,assignment:'Item',reference:'ref',trackerId:'x'};
 w.restore(id,t,demo);w.restore('y:B13:'+center,{...t,trackerId:'y',college:'Beta'},demo);
 const opts={student:'S',applicationState:{trackers:[{id:'x',values:{B13:status}},{id:'y',values:{B13:'REQUESTED'}}]}};
 eq(A.cleanup({}, {tracker:w},demo,opts).removed,[{source:'tracker',id}]);eq(Object.keys(w.snapshot().tasks),['y:B13:'+center]);eq(A.cleanup({}, {tracker:w},demo,opts).removed,[]);eq(w.snapshot().outbox.length,0);if(demo[center])eq(demo[center].map(r=>r[0]),['Beta']);
}
console.log(`${checks} assertions across ${statuses.length*4} legacy cleanup scenarios passed`);
