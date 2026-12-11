import {auth,onAuthStateChanged,signOut,principal,planningCall} from './firebase-session.js';
const $=id=>document.getElementById(id);let students=[],version=0;
$('logoutButton').onclick=async()=>{try{await signOut(auth);}catch{$('status').textContent='Unable to log out. Please try again.';}};
function render(){const query=$('studentSearch').value.trim().toLowerCase();const found=students.filter(s=>(s.name+' '+(s.graduationClass||'')).toLowerCase().includes(query));$('students').replaceChildren();for(const student of found){const row=document.createElement('p'),link=document.createElement('a');link.className='action-link';link.textContent=student.name+(student.graduationClass?' · '+student.graduationClass:'');link.href='application/index.html?student='+encodeURIComponent(student.id);row.append(link);$('students').append(row);}$('status').textContent=students.length?found.length+' students shown.':'No application students have been configured yet.';}
$('studentSearch').oninput=render;
onAuthStateChanged(auth,async user=>{const v=++version;resetMaster();students=[];$('students').replaceChildren();$('studentSearch').disabled=true;if(!user){location.replace('index.html?login=staff');return;}try{const access=await principal(user);if(v!==version)return;if(!['staff','admin'].includes(access?.role))throw Error('Staff access is required. Your account has not been assigned a staff role.');const result=await planningCall('portalStudents');if(v!==version)return;students=result.students;$('master').hidden=false;$('studentSearch').disabled=false;render();}catch(err){if(v===version)$('status').textContent=err.message+' If this is the first setup, complete the Firebase configuration first.';}});

let taskRows=[],loadId=0,missed=[],writing=false;
function resetMaster(){
 loadId++;taskRows=[];missed=[];$('master').hidden=true;$('masterBody').hidden=true;
 $('masterTable').replaceChildren();$('masterStatus').textContent='';$('taskSearch').value='';
 $('openMaster').textContent='View tasks';$('openMaster').setAttribute('aria-expanded','false');
}
function make(tag,text){const e=document.createElement(tag);e.textContent=text;return e}
function summary(student,result){
 if(!result.state)return [];
 const {data}=result.state,workflow=TaskTools.reconcile(result.state);
 // Group inside one student's record using the same identity as StaffWorkflow.complete.
 const groups=new Map();
 for(const task of workflow.snapshot().active){
  const key=JSON.stringify([task.student,task.college,task.assignment].map(x=>String(x??'').trim().toLowerCase()));
  if(!groups.has(key))groups.set(key,{student,revision:result.revision,t:{...task},owners:[],notes:[]});
  const group=groups.get(key);
  group.owners.push(task.center);
  if(task.notes)group.notes.push([task.center==='addam'?'Addam':'Elena',task.notes]);
  if(task.contributions&&!group.t.contributions)group.t={...task};
 }
 const rows=[...groups.values()];
 for(const group of rows){
  const notes=[...new Set(group.notes.map(n=>n[1]))];
  group.t.notes=notes.length>1?group.notes.map(([name,n])=>name+' — '+n).join(' | '):notes[0]||'';
 }
 for(const center of TaskTools.centers)data[center].forEach((r,index)=>{
  if(!TaskTools.manual(r)||(!r[0]&&!r[3]))return;
  rows.push({student,revision:result.revision,index,t:{center,college:r[0],category:r[1],date:r[2],assignment:r[3],notes:r[4],reference:r[5],status:r[6]}});
 });
 return rows;
}
async function refreshMaster(){
 const id=++loadId;
 taskRows=[];missed=[];$('masterTable').replaceChildren();$('reloadMaster').disabled=true;
 $('masterStatus').textContent='Loading task centers…';
 for(const student of students){
  try{
   const result=await planningCall('portalLoad',{studentId:student.id});
   if(id!==loadId)return;
   taskRows.push(...summary(student,result));
  }catch{if(id!==loadId)return;missed.push(student.name)}
 }
 if(id===loadId){$('reloadMaster').disabled=false;drawMaster()}
}
function drawMaster(){
 const query=$('taskSearch').value.toLowerCase().trim(),mode=$('whichCenter').value;
 const rows=taskRows.filter(({student,t,index,owners})=>(mode==='manual'?index!=null:index==null&&(!mode||owners.includes(mode)||(mode==='shared'&&owners.length===2)))&&[student.name,t.college,t.category,t.assignment,t.notes].join(' ').toLowerCase().includes(query));
 $('masterStatus').textContent=rows.length+' active task'+(rows.length===1?'':'s')+' shown.'+(missed.length?' Could not load '+missed.join(', ')+'. Refresh to retry.':'');
 const panel=$('masterTable');panel.replaceChildren();if(!rows.length)return;
 const table=document.createElement('table'),head=table.createTHead().insertRow(),body=table.createTBody();
 for(const title of ['Task center','Student','College','Category','Date','Assignment','Administrative notes','Reference','Task status'])head.append(make('th',title));
 for(const entry of rows){
  const {student,t,index}=entry,tr=body.insertRow();
  const owner=entry.owners?.length===2?'Addam & Elena':t.center[0].toUpperCase()+t.center.slice(1);
  for(const label of [owner,student.name,t.college,t.category,t.date,t.assignment,t.notes])tr.insertCell().textContent=label||'—';
  const manual=TaskTools.manual([t.college,t.category,t.date,t.assignment,t.notes,t.reference]);
  const button=make('button',manual?'Confirm & clear':'Open reference');
  button.onclick=()=>{
   if(manual)return finish(entry);
   const token=crypto.randomUUID();
   sessionStorage.setItem('master-ref-'+token,t.id);
   location.assign('application/index.html?student='+encodeURIComponent(student.id)+'&task='+token);
  };
  tr.insertCell().append(button);
  const status=tr.insertCell();
  if(index!=null)status.textContent=t.status==='✅'?'Awaiting review':'Open';
  else{
   const select=document.createElement('select');select.setAttribute('aria-label',student.name+' '+t.assignment+' status');
   select.append(new Option('❌ Active',''),new Option('✅ Completed','done'));
   select.onchange=()=>{select.value='';finish(entry)};status.append(select);
  }
 }
 panel.append(table);
}
async function finish(entry){
 if(writing||$('reloadMaster').disabled||!taskRows.includes(entry))return;
 const {student,t,index,revision}=entry;
 if(!confirm('Complete “'+t.assignment+'” for '+student.name+'?'+(index==null?(entry.owners.length===2?' This moves the task to both Addam’s and Elena’s completed tabs.':' This moves the task to the assigned staff member’s completed tab.'):' This will clear the manual task.')))return;
 const v=version;writing=true;$('masterBody').inert=true;$('masterStatus').textContent='Saving…';
 try{
  const result=await planningCall('portalLoad',{studentId:student.id});
  if(v!==version)return;
  if(!result.state||result.revision!==revision)throw Error('This application changed. Refresh the task center before completing it.');
  const state=result.state,{data:d,runtime:r}=state,staff=TaskTools.reconcile(state);
  const history=d.completedFamily??={student:[],parent:[]};
  let done=false;
  if(index!=null){
   const row=d[t.center][index];
   if(row&&TaskTools.matches(t,row))done=TaskTools.finishManual(d,history,staff,t.center,row);
  }else{
   const live=staff.snapshot().active.find(x=>x.id===t.id);
   if(live)done=TaskTools.complete(d,history,staff,live);
  }
  if(!done)throw Error('This task changed. Refresh before continuing.');
  r.staff=staff.exportState();r.familyBaseline={student:d.student,parent:d.parent};
  await planningCall('portalSave',{studentId:student.id,revision,state,requestId:crypto.randomUUID()});
  if(v!==version)return;
  const updated=await planningCall('portalLoad',{studentId:student.id});
  if(v!==version)return;
  taskRows=taskRows.filter(x=>x.student.id!==student.id).concat(summary(student,updated));
  drawMaster();$('masterStatus').textContent='Saved for '+student.name+'. '+$('masterStatus').textContent;
 }catch(e){if(v===version)$('masterStatus').textContent=e.message+' Refresh to confirm the latest status.'}
 finally{writing=false;$('masterBody').inert=false}
}
$('openMaster').onclick=()=>{
 const open=$('masterBody').hidden;$('masterBody').hidden=!open;$('openMaster').textContent=open?'Hide tasks':'View tasks';
 $('openMaster').setAttribute('aria-expanded',String(open));if(open&&!writing)refreshMaster();
};
$('reloadMaster').onclick=refreshMaster;
$('taskSearch').oninput=drawMaster;$('whichCenter').onchange=drawMaster;
window.addEventListener('pageshow',e=>{if(e.persisted&&!$('masterBody').hidden&&!writing)refreshMaster()});

