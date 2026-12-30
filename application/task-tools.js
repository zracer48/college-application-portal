'use strict';
window.TaskTools=(()=>{
 const norm=x=>String(x??'').trim().toLowerCase();
 const centers=['student','parent'];
 function manual(row){
  if(String(row[5]).startsWith('manual/'))return true;
  // Earlier Add task rows used a generic profile link. Protect both generated profile tasks.
  return row[5]==='profile'&&!/^(Florida Residency - Registered Voter Confirmation|Submit Florida Bright Futures Application)/i.test(row[3])&&
   !(norm(row[0])==='florida residency'&&norm(row[1])==='residency verification')&&
   !(norm(row[0])==='florida bright futures'&&norm(row[1])==='scholarship application');
 }
 const matches=(t,r)=>t.reference===r[5]&&norm(t.college)===norm(r[0])&&norm(t.assignment)===norm(r[3]);
 function archive(history,center,row,source={},now=new Date()){
  history[center].push({row:row.slice(0,6),completedAt:now.toISOString(),refLabel:source.refLabel,trackerId:source.trackerId});
 }
 // Deletion never calls the completion or archive routines.
 function removeManual(data,family,task,center,row){
  const same=(t,r)=>String(r[5]).startsWith('manual/')?t.reference===r[5]:matches(t,r);
  const removed=[];
  if(row){
   if(!centers.includes(center)||!manual(row)||!data[center].includes(row))return false;
   removed.push([center,row]);
  }else{
   if(!task||!manual([task.college,task.category,task.date,task.assignment,task.notes,task.reference]))return false;
   for(const c of centers){
    if(!task.contributions?.[c])continue;
    const candidates=data[c].filter(r=>manual(r)&&same(task,r));
    if(candidates.length>1)return false;
    if(candidates.length)removed.push([c,candidates[0]]);
   }
  }
  for(const [c,r] of removed)data[c].splice(data[c].indexOf(r),1);
  let changed=removed.length>0;
  family.tasks=family.tasks.filter(t=>{
   if(!t.contributions)return true;
   for(const c of centers){
    if(!t.contributions[c])continue;
    const linked=removed.some(([who,r])=>who===c&&same(t,r));
    const orphan=task&&task.contributions?.[c]&&t.reference===task.reference&&norm(t.college)===norm(task.college)&&norm(t.assignment)===norm(task.assignment);
    if(!(linked||orphan)||data[c].some(r=>r[6]==='✅'&&same(t,r)))continue;
    delete t.contributions[c];changed=true;
   }
   return Object.keys(t.contributions).length>0;
  });
  return changed;
 }
 function finishManual(data,history,staff,center,row){
  const i=data[center].indexOf(row);
  if(i<0||!manual(row))return false;
  const linked=staff.snapshot().active.find(t=>matches(t,row)&&t.contributions?.[center]);
  if(linked)staff.complete(linked.id);
  if(row[0]||row[3])archive(history,center,row);
  data[center].splice(i,1);
  return true;
 }
 function complete(data,history,staff,t){
  if(!staff.complete(t.id))return false;
  for(const center of centers){
   if(!t.contributions?.[center])continue;
   const rows=data[center].filter(r=>r[6]==='✅'&&manual(r)&&matches(t,r));
   if(rows.length===1)finishManual(data,history,staff,center,rows[0]);
  }
  return true;
 }
 function reconcile(state){
  const {data:d,runtime:r}=state,staff=StaffWorkflow.create(),family=FamilyWorkflow.create();
  staff.hydrate(r.staff);family.hydrate(r.family);
  const name=[d.profile.B3,d.profile.B2].filter(Boolean).join(' ')||'Example Student';
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date());
  if(r.familyBaseline)family.update(r.familyBaseline,d,name,today);
  r.family=family.snapshot();
  if(r.notifications?.cursors)r.notifications.cursors.family=r.family.outbox.length;
  const sources={extra:r.extraTasks||{},profile:r.profileStaff||{}};
  for(const k of ['exam','college','common','uc','tracker','family'])sources[k]=r[k]?.tasks||{};
  staff.reconcile(sources,AuditWorkflow.completedColleges(d.trackers));
  return staff;
 }
 return {manual,matches,archive,removeManual,finishManual,complete,reconcile,centers};
})();
