'use strict';
const sections=[['Task centers',[['student','Student Central Task Center'],['student-completed','Student Completed Tasks'],['parent','Parent Central Task Center'],['parent-completed','Parent Completed Tasks']]],['Student information',[['profile','Student Profile'],['logins','Account Logins'],['diagnostics','Official Practice and Diagnostic Exams Profile'],['tests','SAT/ACT Profile'],['colleges','My College List']]],['Application trackers',[['common','Common App – General Progress Tracker'],['uc','UC App – General Progress Tracker'],['tracker','Pre and Post Submission – College Trackers']]]];
let completedFamily={student:[],parent:[]};
const demo={student:[],parent:[]};
const staffSections=['addam','elena'].flatMap(n=>[[n+'-active',n[0].toUpperCase()+n.slice(1)+' Central Task Center'],[n+'-history',n[0].toUpperCase()+n.slice(1)+' Completed Task Center']]);
let current='student',role='family';const $=id=>document.getElementById(id);function el(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}function visibleSections(){return role==='staff'?[...sections,['Staff task centers',staffSections],['Administration',[['audit','Task reconciliation']]]]:sections}function navigate(id){if(!visibleSections().some(([,items])=>items.some(([key])=>key===id)))return;current=id;render()}
let rendering=false;function render(){if(rendering)return;rendering=true;try{renderInternal()}finally{rendering=false;window.PortalConnection?.changed()}}let restoredResultsSection=false;
function renderInternal(){
 if(role==='staff'&&!restoredResultsSection){
  restoredResultsSection=true;
  const params=new URLSearchParams(location.search);
  const selected=history.state?.resultsStudent===params.get('student')?history.state?.resultsSection:params.get('section');
  if(selected&&visibleSections().some(([,items])=>items.some(([id])=>id===selected)))current=selected;
 }
 syncPreview();const nav=$('nav');nav.replaceChildren();for(const [group,items] of visibleSections()){nav.append(el('h2',group));for(const [id,name] of items){const b=el('button',name,id===current?'active':'');b.onclick=()=>navigate(id);if(id===current)b.setAttribute('aria-current','page');nav.append(b)}}if(role==='staff'){const sid=new URLSearchParams(location.search).get('student');if(sid){for(const [exam,practice,homework] of [['SAT','sat','homework'],['ACT','act','act-hw'],['Master Question Bank','bank','bank']]){
   nav.append(el('h2',exam==='Master Question Bank'?exam:exam+' results'));
   for(const [label,file] of [['Practice Tests',practice],['Homework',homework]]){
    const button=el('button',file==='bank'?(label==='Homework'?'English & Reading':'Math'):exam+' '+label);
    button.onclick=()=>{
     const destination=new URL('../'+file+'.html',location.href);
     destination.searchParams.set('student',sid);if(file==='bank')destination.searchParams.set('subject',label==='Homework'?'R':'M');
     destination.searchParams.set('section',current);
     history.replaceState({...history.state,resultsSection:current,resultsStudent:sid},'',location.href);
     location.assign(destination.href);
    };
    nav.append(button);
   }
  }}}const main=$('main');main.replaceChildren();const name=visibleSections().flatMap(x=>x[1]).find(x=>x[0]===current)[1];main.append(el('h1',name),el('p',window.PortalConnection?.studentName||'Student application','muted'));if(current.endsWith('-completed'))return familyHistory(main,current.split('-')[0]);if(current==='audit'){renderAudit(main);return}if(current==='notifications'){renderNotifications(main);return}if(staffSections.some(x=>x[0]===current)){renderStaff(main);return}if(current==='tracker'){renderTracker(main);return}if(current==='uc'){renderUC(main);return}if(current==='common'){renderCommon(main);return}if(current==='colleges'){renderColleges(main);return}if(current==='logins'){renderAccounts(main);return}if(current==='diagnostics')return Profile99.diagnostics(main);if(current==='tests'){renderTests(main);return}if(current==='profile'){renderProfile(main);return}if(!demo[current]){main.append(el('div','This section is reserved for the next visual construction stage.','placeholder'));return}const rows=demo[current],bar=el('div',undefined,'toolbar');bar.append(el('strong',`${rows.filter(r=>r[6]==='❌').length} outstanding · ${rows.filter(r=>r[6]==='✅').length} completed`));if(role==='staff')Profile99.manual(main,current);main.append(bar);const panel=el('section',undefined,'panel '+current);panel.append(el('div',name.toUpperCase(),'band'));const scroll=el('div',undefined,'scroll'),table=el('table'),head=el('thead'),hr=el('tr');const labels=['COLLEGE','CATEGORY','DATE','ASSIGNMENT',current==='student'?'ADMINISTRATIVE NOTES':'DESCRIPTION','REFERENCE','TASK STATUS'];for(const l of labels)hr.append(el('th',l));head.append(hr);table.append(head);const body=el('tbody');rows.forEach((r,i)=>{const tr=el('tr');r.forEach((v,j)=>{const td=el('td');td.dataset.label=labels[j];if(j===6){const s=el('select');s.setAttribute('aria-label',`Task ${i+1} status`);for(const x of ['❌','✅']){const o=el('option',x);o.value=x;s.append(o)}s.value=v;if(!v){s.prepend(new Option('—',''));s.value='';s.disabled=true}s.onchange=()=>{if(!['❌','✅'].includes(s.value)){s.value=r[j]||'';return}r[j]=s.value;render()};td.append(s)}else if(j===5&&TaskTools.manual(r)){manualControl(td,r,current)}else if(j===5){const a=el('a','Open reference');a.href='#'+v;a.onclick=e=>{e.preventDefault();openTaskReference(r,current)};td.append(a)}else if(role==='staff'){const input=el(j===4?'textarea':'input');input.value=v;input.setAttribute('aria-label',`Task ${i+1} ${labels[j]}`);input.onchange=()=>{r[j]=input.value;syncPreview();if(TaskTools.manual(r)){const s=tr.querySelector('select');s.disabled=!r[6];s.value=r[6];const b=tr.querySelector('button');if(b)b.textContent='Remove task'}};td.append(input)}else td.textContent=v;tr.append(td)});body.append(tr)});table.append(body);scroll.append(table);panel.append(scroll);main.append(panel)}function capturePreview(){return {profile:profileValues,accounts,exams,colleges:collegeRows,common:commonValues,uc:ucValues,trackers:trackerRecords,student:demo.student,parent:demo.parent}}
const previewStore=PreviewEngine.create(capturePreview());
const profileEffectLog=[];
const collegeSuppression=AuditWorkflow.createSuppression();
const notificationWorkflow=NotificationWorkflow.create();
const staffWorkflow=StaffWorkflow.create(), profileStaff={};
const familyWorkflow=FamilyWorkflow.create();
const examWorkflow=ExamWorkflow.create({referenceUrl:ref=>new URL('#tests/'+ref,window.location.href).href});
const collegeWorkflow=CollegeWorkflow.create();
const ucWorkflow=UCWorkflow.create(ucRows);
const trackerWorkflow=TrackerWorkflow.create(trackerLabels,trackerOptions);
const commonWorkflow=CommonWorkflow.create(commonRows);
function examToday(){return new Intl.DateTimeFormat("sv-SE",{timeZone:"America/New_York"}).format(new Date())}
function examStudent(){return [profileValues.B3,profileValues.B2].filter(Boolean).join(" ")||"Example Student"}
function syncPreview(){if(role!=="staff"||window.PortalConnection?.hydrating)return updatePreview80();const before=previewStore.snapshot();const sources=[commonWorkflow,ucWorkflow,trackerWorkflow].flatMap(w=>Object.values(w.snapshot().tasks));updatePreview80();recordResolved(before,sources)}
function updatePreview80(){if(window.PortalConnection?.hydrating)return;if(window.PortalConnection?.ready&&role==='family'){previewStore.commit(capturePreview(),'family');return;}if(role==='staff'){const old=previewStore.snapshot().profile;profileCalc();Profile99.check();const effects=BrightFutures.workflow(profileValues,old,demo);profileEffectLog.push(...effects.tasks,...effects.notifications);for(const t of effects.tasks){if(t.action==='remove')delete profileStaff[t.reference];else profileStaff[t.reference]={...t,student:examStudent(),college:'Florida Residency',category:'Residency Verification',date:examToday(),notes:'',reference:'profile'};}}const previous=previewStore.snapshot();if(role==='staff')collegeWorkflow.update(collegeRows,previous.colleges,trackerRecords,examStudent(),examToday(),demo);if(role==='staff')commonWorkflow.update(commonValues,previous.common,profileValues,examStudent(),examToday(),demo);if(role==='staff')ucWorkflow.update(ucValues,previous.uc,profileValues,examStudent(),examToday(),demo);collegeSuppression.capture({student:examStudent(),completedColleges:AuditWorkflow.completedColleges(trackerRecords),demo,family:familyWorkflow});if(role==='staff')trackerWorkflow.update(trackerRecords,previous.trackers,profileValues,examStudent(),new Date(),demo);if(role==='staff'){FamilyWorkflow.normalize(demo.student);FamilyWorkflow.normalize(demo.parent)}previewStore.commit(capturePreview(),role);familyWorkflow.update(previous,previewStore.snapshot(),examStudent(),examToday());if(role==='staff')examWorkflow.update(exams,previous.exams,examStudent(),examToday());collegeSuppression.sync({workflows:{college:collegeWorkflow,exam:examWorkflow,common:commonWorkflow,uc:ucWorkflow,tracker:trackerWorkflow},demo,student:examStudent(),completedColleges:AuditWorkflow.completedColleges(trackerRecords),family:familyWorkflow,profileStaff,expected:auditExpected,history:staffWorkflow.snapshot().history});previewStore.commit(capturePreview(),'staff');staffWorkflow.reconcile({extra:Profile99.internal,profile:profileStaff,exam:examWorkflow.snapshot().tasks,college:collegeWorkflow.snapshot().tasks,common:commonWorkflow.snapshot().tasks,uc:ucWorkflow.snapshot().tasks,tracker:trackerWorkflow.snapshot().tasks,family:familyWorkflow.snapshot().tasks},AuditWorkflow.completedColleges(trackerRecords));collectNotifications();}
function renderStaff(main){const [owner,kind]=current.split('-');if(kind==='active')Profile99.manual(main,owner);const rows=staffWorkflow.snapshot()[kind==='history'?'history':'active'].filter(t=>t.center===owner);const panel=el('section',undefined,'panel'),scroll=el('div',undefined,'scroll'),table=el('table'),head=el('tr');for(const label of ['STUDENT','COLLEGE','CATEGORY','DATE','ASSIGNMENT','ADMINISTRATIVE NOTES','REFERENCE',kind==='history'?'COMPLETED DATE & TIME':'TASK STATUS'])head.append(el('th',label));table.append(head);for(const t of rows){const tr=el('tr');for(const k of ['student','college','category','date','assignment','notes'])tr.append(el('td',t[k]||''));const ref=el('td'),a=el('button','Open reference');a.onclick=()=>openTaskReference(t,t.center);if(t.reference?.startsWith('staffManual/')){if(kind==='history')ref.textContent='Manual task';else{a.textContent='Remove task';a.onclick=()=>{if(confirm('Remove this task without marking it complete?')){delete Profile99.internal[t.reference];render()}};ref.append(a)}}else if(TaskTools.manual([t.college,t.category,t.date,t.assignment,t.notes,t.reference])){if(kind==="history")ref.textContent="Confirmed";else{a.textContent="Remove task";a.onclick=()=>deleteManualTask(t);ref.append(a)}}else ref.append(a);tr.append(ref);const td=el('td');if(kind==='history')td.textContent=t.completedAt;else{const select=el('select');for(const v of ['❌','✅'])select.append(new Option(v,v));select.onchange=()=>{if(select.value==='✅'){if(TaskTools.complete(demo,completedFamily,staffWorkflow,t)&&t.reference?.startsWith('staffManual/'))delete Profile99.internal[t.reference];render()}else select.value='❌'};td.append(select)}tr.append(td);table.append(tr)}scroll.append(table);panel.append(scroll);main.append(el('p',rows.length+' tasks'),panel)}
function collectNotifications(){for(const [name,w] of Object.entries({exam:examWorkflow,college:collegeWorkflow,common:commonWorkflow,uc:ucWorkflow,tracker:trackerWorkflow,family:familyWorkflow}))notificationWorkflow.collect(name,w.snapshot().outbox);notificationWorkflow.profile(profileEffectLog,profileValues,examStudent(),examToday());}
function renderNotifications(main){const b=el('button','Run scheduled reminder check');b.onclick=()=>{examWorkflow.sweep(examToday(),examStudent());notificationWorkflow.sweep(profileValues,examToday());render()};main.append(el('p','Simulation only. No email is sent. Records reset on reload.'),b);const records=notificationWorkflow.snapshot();main.append(el('p',records.length+' simulated recipient messages'));for(const m of records.slice().reverse()){const panel=el('details',undefined,'panel');panel.append(el('summary',m.subject),el('p',m.to+' · '+m.source+' · '+m.status),el('pre',m.body));panel.lastChild.style.whiteSpace='pre-wrap';main.append(panel)}}
function auditExpected(){const expected=AuditReconstruction.reconstruct({commonRows,ucRows,common:commonValues,uc:ucValues,profile:profileValues,student:examStudent(),today:examToday(),Common:CommonWorkflow,UC:UCWorkflow});const extended=AuditReconstruction.extend(expected,{College:CollegeWorkflow,Exam:ExamWorkflow,Tracker:TrackerWorkflow,colleges:collegeRows,exams,trackers:trackerRecords,trackerLabels,trackerOptions,profile:profileValues,student:examStudent(),today:examToday()});extended.profile=AuditReconstruction.profileExpected(profileValues,examStudent(),examToday());return extended;}
function renderAudit(main){const b=el('button','Run safe corrective reconciliation'),result=el('p','No audit run yet.'),inspect=el('button','Compare six workflow sources'),detail=el('pre');detail.style.whiteSpace='pre-wrap';inspect.onclick=()=>{if(role!=='staff')return;detail.textContent=JSON.stringify(AuditReconstruction.compare(auditExpected(),{profile:AuditReconstruction.profileActual(profileStaff,demo),common:commonWorkflow.snapshot().tasks,uc:ucWorkflow.snapshot().tasks,college:collegeWorkflow.snapshot().tasks,exam:examWorkflow.snapshot().tasks,tracker:trackerWorkflow.snapshot().tasks}),null,2)};b.onclick=()=>{if(role!=='staff')return;syncPreview();const expected=auditExpected();const closed=AuditWorkflow.completedColleges(trackerRecords);for(const records of Object.values(expected))for(const [id,t] of Object.entries(records))if(closed.some(c=>c.trim().toLowerCase()===String(t.college).trim().toLowerCase()))delete records[id];const cleanup=AuditWorkflow.cleanup(expected,{college:collegeWorkflow,exam:examWorkflow,common:commonWorkflow,uc:ucWorkflow,tracker:trackerWorkflow},demo,{student:examStudent(),completedColleges:closed,family:familyWorkflow,profileStaff,applicationState:{common:commonValues,uc:ucValues,trackers:trackerRecords}});const report=AuditWorkflow.correct(expected,{college:collegeWorkflow,exam:examWorkflow,common:commonWorkflow,uc:ucWorkflow,tracker:trackerWorkflow},demo,staffWorkflow.snapshot().history);report.profile=AuditWorkflow.correctProfile(expected.profile,profileStaff,demo,staffWorkflow.snapshot().history);previewStore.commit(capturePreview(),'staff');syncPreview();result.textContent=JSON.stringify({...report,cleanup});};main.append(inspect,detail,el('p','Restores missing records across six workflow sources and refreshes application task wording/notes while preserving completion; Deterministic obsolete records and completed-college tasks are removed; Explicit terminal application records are removed; ambiguous discrepancies remain diagnostic.'),b,result)}
// Resolve simulated score-reminder links to the exact future-test slot.
function openTestReference(){
 if(window.location.hash==='#logins/test-innovators'){
  navigate('logins');
  // The initial application load renders a second time after routing.
  requestAnimationFrame(()=>{
   const panel=document.getElementById('test-innovators');
   if(!panel)return;
   panel.focus({preventScroll:true});
   panel.scrollIntoView({block:'center'});
  });
  return;
 }
const match=/^#tests\/(J[2-6]|J3[6-9]|J40)$/.exec(window.location.hash);if(!match)return;navigate('tests');document.getElementById('exam-'+match[1])?.focus();}
window.addEventListener('hashchange',openTestReference);if(window.PortalConnection?.ready)openTestReference();

// Resolve source coordinates from saved workflow metadata; legacy task arrays
// retain their existing shape and can also resolve by their full assignment label.
let referenceNavigationVersion=0;
function resolveTaskReference(task,center){
 const input=Array.isArray(task)?{college:task[0],assignment:task[3],reference:task[5],center}:task;
 const norm=x=>String(x??'').replace(/\s+/g,' ').trim().toLowerCase();
 const sources=[commonWorkflow,ucWorkflow,trackerWorkflow,collegeWorkflow,examWorkflow];
 const matches=sources.flatMap(w=>Object.values(w.snapshot().tasks)).filter(t=>t.reference===input.reference&&norm(t.college)===norm(input.college)&&norm(t.assignment)===norm(input.assignment));
 const source=matches.find(t=>t.center===(center||input.center)&&t.refLabel)||matches.find(t=>t.refLabel)||{};
 const t={...source,...input};if(!t.refLabel)t.refLabel=source.refLabel;if(t.trackerId==null)t.trackerId=source.trackerId;
 const tab=String(t.reference||'').split('/')[0];let key=String(t.refLabel||'').match(/(?:^|[ /-])([A-Z]+[0-9]+)$/)?.[1]||String(t.reference||'').split('/')[1]||'';
 const assignment=norm(t.assignment).replace(/\s*\[[^\]]*\]$/,'');let trackerId;
 if(['common','uc'].includes(tab)){
  if(key)key='B'+key.replace(/^[A-Z]+/,'');
  else{const rows=tab==='common'?commonRows:ucRows,w=tab==='common'?commonWorkflow:ucWorkflow;const candidates=rows.filter(r=>norm(w.label(r.row))===assignment);if(candidates.length===1)key='B'+candidates[0].row;}
 }else if(tab==='tracker'){
  const colleges=trackerRecords.filter(r=>t.trackerId!=null?String(r.id)===String(t.trackerId):norm(r.values.B1)===norm(t.college));
  if(colleges.length===1)trackerId=colleges[0].id;
  if(key.startsWith('A'))key='B'+key.slice(1);else if(key.startsWith('E'))key='F'+key.slice(1);
  if(!key){const candidates=Object.keys(trackerOptions).filter(k=>norm(trackerWorkflow.label(k))===assignment);if(candidates.length===1)key=candidates[0];else if(assignment.startsWith('application status'))key='I2';}
 }else if(tab==='colleges'){
  const candidates=collegeRows.map((r,i)=>({name:r[0],key:'L'+(i+3)})).filter(r=>norm(r.name)===norm(t.college));key=candidates.length===1?candidates[0].key:'';
 }else if(tab==='profile'){
  if(/parent 1|mother/.test(assignment))key='B30';else if(/parent 2|father/.test(assignment))key='B31';else if(/bright futures|ffaa/.test(assignment))key='B63';
 }else if(tab==='tests'&&!key){const slot=String(t.assignment||'').match(/(SAT|ACT).*Test (\d) Date/i);if(slot)key='J'+(Number(slot[2])-1+(slot[1].toUpperCase()==='SAT'?2:36));}
 return {tab,key,trackerId};
}
function openTaskReference(task,center){
 const destination=resolveTaskReference(task,center),version=++referenceNavigationVersion;
 if(!visibleSections().some(([,items])=>items.some(([key])=>key===destination.tab)))return;
 if(destination.tab==='tracker')trackerActive=destination.trackerId??0;
 navigate(destination.tab);
 // Resolve the node after rendering/layout, including any immediate persistence render.
 const afterLayout=window.requestAnimationFrame||((fn)=>setTimeout(fn,0));
 afterLayout(()=>{
  if(version!==referenceNavigationVersion||current!==destination.tab)return;
  let target=destination.tab==='profile'?document.getElementById('profile-'+destination.key):destination.tab==='tests'?document.getElementById('exam-'+destination.key):[...document.querySelectorAll('[data-reference]')].find(e=>e.dataset.reference===destination.tab+'/'+destination.key);
  if(destination.tab==='tracker'&&destination.trackerId==null)target=null;
  if(!target){
   const notice=el('p','This reference’s original item is no longer available or is hidden by the current application settings.','reference-notice');notice.setAttribute('role','status');$('main').insertBefore(notice,$('main').children[2]||null);target=notice;
  }
  document.querySelectorAll('.reference-target').forEach(e=>e.classList.remove('reference-target'));target.classList.add('reference-target');target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView?.({behavior:'smooth',block:'center',inline:'nearest'});
 });
}

// The persistent log contains finalized work. Live checkmarks remain reversible until review.
function familyHistory(main,center){
 const table=el('table'),panel=sourcePanel(center==='student'?'Student completed tasks':'Parent completed tasks'),wrap=el('div',undefined,'scroll');
 const titles=['College','Category','Date','Assignment',center==='student'?'Administrative notes':'Description','Reference','Completion'];
 const head=table.createTHead().insertRow();titles.forEach(x=>head.append(el('th',x)));
 const body=table.createTBody();
 const pending=demo[center].filter(r=>r[6]==='✅').map(row=>({row}));
 for(const entry of [...pending,...[...completedFamily[center]].reverse()]){
  const r=entry.row,tr=body.insertRow();
  function cell(){const c=tr.insertCell();c.dataset.label=titles[c.cellIndex];return c}
  for(const v of r.slice(0,5))cell().textContent=v;
  const ref=cell();
  if(TaskTools.manual(r))ref.textContent=entry.completedAt?'Confirmed':'Manual task';
  else{const a=el('button','Open reference');a.onclick=()=>openTaskReference({college:r[0],assignment:r[3],reference:r[5],refLabel:entry.refLabel,trackerId:entry.trackerId},center);ref.append(a)}
  cell().textContent=entry.completedAt?new Date(entry.completedAt).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}):'Marked complete · awaiting review';
 }
 if(!body.rows.length)panel.append(el('p','No completed tasks yet.','muted'));
 else{wrap.append(table);panel.append(wrap)}
 main.append(panel);
}
function manualControl(cell,row,center){
 if(role!=='staff'){cell.textContent='Manual task';return}
 const b=el('button','Remove task','manual-clear');
 b.onclick=()=>deleteManualTask(null,center,row);cell.append(b);
}
function deleteManualTask(task,center,row){
 if(role!=='staff')return;
 const name=task?.assignment||row?.[3]||row?.[0]||'blank task';
 if(!confirm('Remove “'+name+'” and its linked staff follow-ups? This will not add it to any completed task center.'))return;
 const family=familyWorkflow.snapshot();
 if(!TaskTools.removeManual(demo,family,task,center,row)){
  alert('Open the student or parent task center to remove the specific manual task.');return;
 }
 familyWorkflow.hydrate(family);
 render();
}
function recordResolved(before,sources){
 for(const center of TaskTools.centers)for(const row of before[center]){
  if(TaskTools.manual(row)||demo[center].some(r=>r[5]===row[5]&&r[0]===row[0]&&r[3]===row[3]))continue;
  const src=sources.find(t=>t.center===center&&TaskTools.matches(t,row))||{};
  const n=src.refLabel?.match(/(\d+)$/)?.[1];
  let status='';
  if(row[5]==='common'||row[5]==='uc')status=(row[5]==='common'?commonValues:ucValues)['B'+n];
  if(row[5]==='uc'&&n==='116'&&ucValues.B117==='YES')status='COMPLETED';
  if(row[5]==='tracker'){
   const rec=trackerRecords.find(t=>t.id===src.trackerId);
   if(!rec)continue;
   const field=src.refLabel?.match(/([AEIBF]\d+)$/)?.[1];
   status=rec.values[field?.replace(/^A/,'B').replace(/^E/,'F')];
   if(AuditWorkflow.completedColleges([rec]).length)status='COMPLETED';
   if(/^E(1[3-9]|2[0-9]|3[0-9]|4[0-4])$/.test(field||'')){
    const offset=(Number(n)-13)%11;
    for(const base of [13,24,35]){
     const k='F'+(base+offset),next=rec.values[k];
     if(offset<10&&next!==before.trackers.find(t=>t.id===rec.id)?.values[k]&&['RECEIVED BY COLLEGE','LINKED BY A+','COMPLETED','COMPLETED / SUBMITTED','APPLICATION SUBMITTED'].includes(next))status=next;
    }
   }
   if(field==='A44'&&rec.values.B45==='***SUBMITTED***')status='COMPLETED';
  }
  if(row[5]==='profile')status=/voter confirmation/i.test(row[3])?profileValues[/parent 2/i.test(row[3])?'B31':'B30']:profileValues.B63;
  if(row[5]==='colleges')status=collegeRows.find(r=>r[0]===row[0])?.[11];
  if(row[6]==='✅'||/^(COMPLETED|RECEIVED|RECEIVED BY COLLEGE|LINKED BY A\+|APPLICATION SUBMITTED|COMPLETED \/ SUBMITTED|SCORES SENT|COUNSELOR SUBMITTED|RECEIVED FROM COUNSELOR|BF APP SUBMITTED|YES|APPLYING|NOT APPLYING|\*\*\*SUBMITTED\*\*\*)$/.test(status||''))TaskTools.archive(completedFamily,center,row,src);
 }
}
function removeTracker(){
 const rec=trackerRecords.find(t=>t.id===trackerActive);
 if(role!=='staff'||!rec)return;
 const name=rec.values.B1||'Unnamed college';
 if(!confirm('Remove “'+name+'” (tracker #'+rec.id+') for this student? This permanently removes its pre/post submission data and active tracker tasks for staff and family. The college list and completed history will stay.'))return;
 const old=trackerWorkflow.snapshot(),prefix=rec.id+':';
 const removed=Object.entries(old.tasks).filter(([id])=>id.startsWith(prefix));
 for(const [id] of removed)delete old.tasks[id];
 old.hiddenFields=old.hiddenFields.filter(k=>!k.startsWith(prefix));
 const sameName=trackerRecords.some(t=>t!==rec&&t.values.B1===name);
 const obsolete=(r,c)=>r[5]==='tracker'&&!Object.values(old.tasks).some(t=>t.center===c&&TaskTools.matches(t,r))&&
  ((!sameName&&r[0]===name)||removed.some(([,t])=>t.center===c&&TaskTools.matches(t,r)));
 for(const c of TaskTools.centers)for(let i=demo[c].length-1;i>=0;i--)if(obsolete(demo[c][i],c))demo[c].splice(i,1);
 const family=familyWorkflow.snapshot();
 family.tasks=family.tasks.filter(t=>!TaskTools.centers.some(c=>obsolete([t.college,'','',t.assignment,'',t.reference],c)&&t.contributions[c]));
 familyWorkflow.hydrate(family);
 const cache=collegeSuppression.exportState();
 cache.saved=cache.saved.filter(([,s])=>!obsolete(s.row,s.center));
 cache.followups=cache.followups.map(([k,list])=>[k,list.filter(t=>!TaskTools.centers.some(c=>obsolete([t.college,'','',t.assignment,'',t.reference],c)))]);
 collegeSuppression.hydrate(cache);
 trackerWorkflow.hydrate(old,demo);
 const i=trackerRecords.indexOf(rec);trackerRecords.splice(i,1);
 trackerActive=(trackerRecords[i]||trackerRecords[i-1])?.id||0;
 render();
}
function openMasterReference(){
 const token=new URLSearchParams(location.search).get('task');
 if(role!=='staff'||!token)return;
 const id=sessionStorage.getItem('master-ref-'+token);
 sessionStorage.removeItem('master-ref-'+token);
 const task=staffWorkflow.snapshot().active.find(t=>t.id===id);
 if(task)openTaskReference(task,task.center);
 else $('main').prepend(el('p','This task is no longer active. Refresh the master task center.','reference-notice'));
}
