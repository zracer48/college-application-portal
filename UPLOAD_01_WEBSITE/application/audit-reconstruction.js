(function(root){'use strict';

// Audit routes are deliberately distinct from edit-event routes. Imported legacy
// statuses must be repaired even where the current dropdown does not offer them.
const auditRoutes={
 'ASSIGNED TO STUDENT':['student'],'ASSIGNED TO PARENT':['parent'],
 'REQUESTED':['student','parent'],'REQUIRED':['student','parent'],
 'REQUESTED FROM COUNSELOR':['student','parent'],'MISSING FROM STUDENT':['student','parent'],
 'A+ COMPLETED: CHECK IN 1-3 DAYS':['student','parent'],
 'RECEIVED':['addam','elena'],'YES':['elena'],'NO: CHANGES REQUIRED':['elena'],
 'READY FOR REVIEW':['addam'],'READY TO REVIEW':['addam'],
 'CHANGES MADE: READY FOR RE-REVIEW':['addam'],'CHANGES MADE: STUDENT RE-CHECK':['addam'],
 'IN DEVELOPMENT BY A+ TEAM':['addam'],'INTENTIONALLY WAITING':['addam']
};
for(const status of ['SCORES NOT SENT','SCORES WAITING TO BE SENT','COLLEGE MISSING','MISSING FROM COLLEGE','ISSUE IN PROGRESS','IN PROGRESS BY A+','APPLICATION NOT SUBMITTED','COMPLETE: MISSING INFORMATION','COMPLETE - MISSING INFORMATION'])auditRoutes[status]=['student','parent','addam','elena'];
const upper=x=>String(x??'').trim().toUpperCase();
function applicationAudit(module,w,rows,values,profile,student,today){
 const tasks=w.snapshot().tasks;
 // Original audit includes two UC banner rows absent from the editable row model.
 if(module==='uc')rows=[...rows,...[{row:96,label:'SECONDARY CHECKLIST: PRIOR TO SUBMISSION (A+ MANAGEMENT ONLY)'},{row:97,label:'PRE-SUBMISSION OF APPS'}].filter(x=>!rows.some(r=>r.row===x.row))];
 const groups=module==='common'?{53:[54,61],62:[63,70],72:[73,76],90:[91,97],99:[100,108]}:{65:[66,73],74:[75,82],83:[84,91],104:[105,109],120:[121,123]};
 for(const row of rows){const r=row.row,status=upper(values['B'+r]);
  if(!String(row.label||'').trim()||(module==='common'?[106]:[105,118,121,123,125]).includes(r))continue;
  if(module==='uc'&&[116,117].includes(r)&&upper(values.B117)==='YES'){for(const center of ['student','parent','addam','elena'])delete tasks[center+r];continue;} // Submitted UC application supersedes approval/review routes.
  if(module==='common'&&r>=99&&upper(profile.B5)&&upper(profile.B5)!=='FLORIDA')continue;
  if(Object.entries(groups).some(([h,[lo,hi]])=>r>=lo&&r<=hi&&['NOT APPLICABLE','NOT REQUIRED','OPTIONAL - NOT APPLICABLE'].includes(upper(values['B'+h]))))continue;
  if(!auditRoutes[status])continue;
  for(const center of ['student','parent','addam','elena'])delete tasks[center+r];
  for(const center of auditRoutes[status])tasks[center+r]={center,student,college:module==='common'?'Main Common App':'Main UC App',category:module==='common'?'Common Application':'UC Application',date:today,assignment:(w.label(r)||row.label)+' ['+status+']',notes:String(values[(module==='common'?row.noteCol:r<=95?'C':'E')+r]||'').trim(),reference:module,refLabel:(module==='common'?'Common App':'UC App')+' - '+(['student','parent'].includes(center)?'A':'B')+r,status:'❌'};
 }
 return tasks;
}
function trackerAudit(w,records,options,labels,profile,student,today){
 const tasks=w.snapshot().tasks,groups={12:[13,16],17:[18,25],26:[27,28],30:[31,33],34:[35,37],38:[39,42],43:[44,44]};
 for(const rec of records){const v=rec.values;if(['F11','F12','F23','F34'].some(k=>upper(v[k])==='COMPLETE: ALL RECEIVED'))continue;
  for(const k of Object.keys(labels).filter(k=>(k[0]==='A'&&+k.slice(1)>=10&&+k.slice(1)<=54&&![40,42,46,49,51,53].includes(+k.slice(1)))||(k[0]==='E'&&+k.slice(1)>=10&&+k.slice(1)<=44)).map(k=>(k[0]==='A'?'B':'F')+k.slice(1))){const r=+k.slice(1),status=upper(v[k]);if(!auditRoutes[status])continue;
   if(k[0]==='B'&&(Object.entries(groups).some(([h,[lo,hi]])=>r>=lo&&r<=hi&&['NOT APPLYING','NOT APPLICABLE'].includes(upper(v['B'+h])))||(r>=26&&r<=28&&upper(profile.B5)&&upper(profile.B5)!=='FLORIDA')))continue;
   for(const center of ['student','parent','addam','elena'])delete tasks[rec.id+':'+k+':'+center];
   for(const center of auditRoutes[status])tasks[rec.id+':'+k+':'+center]={center,student,college:v.B1||'[COLLEGE NAME]',category:'Submission Checklist',date:today,assignment:w.label(k),notes:'',reference:'tracker',trackerId:rec.id,refLabel:(v.B1||'[COLLEGE NAME]')+' - '+(['student','parent'].includes(center)?(k[0]==='B'?'A':'E')+r:k),status:'❌'};
  }
 }
 return tasks;
}

// Dry-run reconstruction uses isolated workflow instances, never their outboxes.
function reconstruct({commonRows,ucRows,common,uc,profile,student,today,Common,UC}){const demo={student:[],parent:[]};const c=Common.create(commonRows),u=UC.create(ucRows);c.update(common,{},profile,student,today,demo);u.update(uc,{},profile,student,today,demo);return {common:applicationAudit('common',c,commonRows,common,profile,student,today),uc:applicationAudit('uc',u,ucRows,uc,profile,student,today)};}
// Isolate mutable tracker records; never replay timestamps into live state.
function extend(expected,{College,Exam,Tracker,colleges,exams,trackers,trackerLabels,trackerOptions,profile,student,today}){const demo={student:[],parent:[]},c=College.create(),e=Exam.create(),t=Tracker.create(trackerLabels,trackerOptions);const copy=x=>JSON.parse(JSON.stringify(x));c.update(copy(colleges),[],copy(trackers),student,today,demo);e.update(copy(exams),{SAT:{future:Array(5).fill('')},ACT:{future:Array(5).fill('')}},student,today);const isolated=copy(trackers);for(const rec of isolated){if(/^(ED|ED1|ED2|REA):/.test(String(rec.values.B2||'').trim().toUpperCase())){if(!String(rec.values.B38||'').trim())rec.values.B38='INCOMPLETE';if(!String(rec.values.B39||'').trim())rec.values.B39='REQUESTED';}}const prior=isolated.map(rec=>({id:rec.id,values:{B2:rec.values.B2}}));t.update(isolated,prior,copy(profile),student,new Date(today+'T12:00:00Z'),demo);return {...expected,college:c.snapshot().tasks,exam:e.snapshot().tasks,tracker:trackerAudit(t,isolated,trackerOptions,trackerLabels,profile,student,today)};}
// Profile audit follows source defaults on a copy, requiring confirmed Florida residency for assignments.
function profileExpected(profile,student,today){const p={...profile},out={},norm=x=>String(x??'').trim().toUpperCase(),state=norm(p.B5),visible=state==='FLORIDA';function add(id,center,college,category,assignment,notes=''){out[id]={center,student,college,category,assignment,notes,date:today,reference:'profile'};}
for(const [k,title] of [['B30','Parent 1: Mother'],['B31','Parent 2: Father']]){const v=norm(p[k]),a=`Florida Residency - Registered Voter Confirmation (${title})`;if(state==='FLORIDA'&&v==='YES')add(k,'elena','Florida Residency','Residency Verification',a);if(state==='FLORIDA'&&v==='NO')for(const c of ['student','parent'])add(k+':'+c,c,'Florida Residency','Residency Verification',a);}
const setting=norm(p.B62),status=setting==='DISABLED: APP SUBMITTED'?'BF APP SUBMITTED':norm(p.B63).replace('–','-');const primary=String(p.F62||'');if(visible&&setting==='ACTIVE'&&(status==='NOT STARTED - CLIENT NOTIFIED'||(status==='BF APP NOT SUBMITTED'&&/^\d{4}-\d{2}-\d{2}$/.test(primary)&&today>=primary))){const year=Number(today.slice(0,4))+(Number(today.slice(5,7))>=9?1:0);for(const c of ['student','parent'])add('B63:'+c,c,'Florida Bright Futures','Scholarship Application','Submit Florida Bright Futures Application (FFAA)',`Complete and submit the Florida Financial Aid Application (FFAA) through OSFA. Deadline is August 31, ${year}.`);}return out;}
function profileActual(staff,demo){const out={...staff};for(const c of ['student','parent'])for(const r of demo[c]){const k=r[0]==='Florida Bright Futures'&&r[3]==='Submit Florida Bright Futures Application (FFAA)'?'B63':r[0]==='Florida Residency'&&r[3]==='Florida Residency - Registered Voter Confirmation (Parent 1: Mother)'?'B30':r[0]==='Florida Residency'&&r[3]==='Florida Residency - Registered Voter Confirmation (Parent 2: Father)'?'B31':null;if(k)out[k+':'+c]={center:c,assignment:r[3]};}return out;}
function compare(expected,actual){const missing=[],unexpected=[];for(const source of Object.keys(expected)){const a=actual[source]||{},e=expected[source];for(const id of Object.keys(e))if(!a[id])missing.push({source,id,assignment:e[id].assignment,center:e[id].center});for(const id of Object.keys(a))if(!e[id])unexpected.push({source,id,assignment:a[id].assignment,center:a[id].center});}return {missing,unexpected};}
root.AuditReconstruction={reconstruct,extend,compare,profileExpected,profileActual};if(typeof module!=='undefined')module.exports=root.AuditReconstruction;})(globalThis);
