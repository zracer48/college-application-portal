import {auth,db,onAuthStateChanged,principal,signOut} from './firebase-session.js?v=82';
import {getDocFromServer,getDocsFromServer,doc,collection,query,where,writeBatch,serverTimestamp,updateDoc,setDoc,onSnapshot} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';
import {checkBank,count,seconds,ids,testName,subject,labels,time,estimate} from './sat-core.js?v=88';
const $=id=>document.getElementById(id),view=$('view'),rail=$('rail'),params=new URLSearchParams(location.search);
const sid=params.get('student'),library=params.has('staff'),subjectId=params.get('subject')==='M'?'M':'R';
const mk=(tag,txt='',cls='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=txt;return el};
function add(root,tag,txt,cls){const el=mk(tag,txt,cls);root.append(el);return el}
function note(s=''){$('notice').textContent=s}
function fail(e){note('Could not complete this action. '+e.message+' Reload to reconnect.')}
function btn(root,title,fn,cls=''){
 const b=add(root,'button',title,cls);b.onclick=async()=>{try{await fn(b)}catch(e){fail(e)}};return b
}
const card=()=>add(view,'div','','card'),get=(...p)=>getDocFromServer(doc(db,...p)),list=async q=>(await getDocsFromServer(q)).docs.map(x=>x.data());
let uid,admin=false,clock=0,tests={},runs={},watch,interval,saveTimer,attempt,saving=Promise.resolve(),dirty=false,active=false,serial=0;
const runRef=id=>doc(db,'satRuns',uid+'_'+id);
const currentTime=()=>performance.now()+clock;
async function sync(){
 const ref=doc(db,'satClock',uid);
 await setDoc(ref,{at:serverTimestamp()});
 const before=performance.now(),snap=await getDocFromServer(ref);
 clock=snap.data().at.toMillis()-before;
}
async function catalog(){
 tests=Object.fromEntries((await list(collection(db,'satCatalog'))).map(d=>[d.id,d]));
}
function reset(){serial++;clearInterval(interval);clearTimeout(saveTimer);watch?.();watch=null;active=false;rail.hidden=true;rail.replaceChildren();view.replaceChildren();note()}
function title(id){return subject(id)+' · '+testName(id)}
async function sessions(user){return list(query(collection(db,'satRuns'),where('uid','==',user)))}
function score(d){return estimate(d.test,d.one.correct+d.two.correct)}
function report(rows,name){
 reset();const c=card();add(c,'h1',name);add(c,'p','SAT practice results · times shown in minutes and seconds. Estimates use the supplied conversion chart.','muted');
 if(!rows.length)return add(c,'p','No practice tests started yet.');
 const table=add(add(c,'div','','scroll'),'table'),tr=add(table,'tr');
 for(const x of ['Section','Test','Status','Module 1','Time','Module 2','Time','Blank','Estimate','Finished'])add(tr,'th',x);
 for(const d of rows.sort((a,b)=>a.test.localeCompare(b.test))){
  const row=add(table,'tr'),done=d.status==='done',n=count(d.test);
  const cells=[subject(d.test),testName(d.test),({live:'In progress',ready:'Awaiting module 2',sent:'Scoring',done:'Complete'})[d.status],done?d.one.correct+'/'+n:'—',d.firstSeconds!=null?time(d.firstSeconds):'—',done?d.two.correct+'/'+n+(d.part===2?' · Harder':' · Easier'):'—',done?time(d.secondSeconds):'—',done?d.one.blank+d.two.blank:'—',done?score(d):'—',done?new Date(d.completed).toLocaleDateString():'—'];
  cells.forEach(x=>add(row,'td',x))
 }
}
async function importBank(files){
 if(!admin||!files.length)return;
 if(!confirm('Import the selected section files into Firestore? Published sections will be skipped.'))return;
 let imported=0,position=0;
 for(const f of files){
  position++;
  const bank=JSON.parse(await f.text()),issues=checkBank(bank),{id,parts}=bank;
  if(tests[id]?.enabled)continue;
  if(parts.some(part=>part.some(q=>JSON.stringify(q).length>1000000)))throw Error('Oversized question in '+id);
  const current=await get('satCatalog',id);
  if(current.data()?.enabled)continue;
  await setDoc(doc(db,'satCatalog',id),{id,issues:Math.max(1,issues),enabled:false,importing:true});
  note('Importing '+position+' of '+files.length+' · '+title(id)+'…');
  for(let p=0;p<3;p++){
   const batch=writeBatch(db);
   parts[p].forEach(({key,...data},i)=>batch.set(doc(db,'satBank',id,'parts',String(p),'items',String(i)),{i,json:JSON.stringify(data)}));
   await batch.commit()
  }
  const batch=writeBatch(db),info={id,issues,enabled:false};
  batch.set(doc(db,'satKeys',id),{keys:JSON.stringify(parts.map(l=>l.map(q=>q.key)))});
  batch.set(doc(db,'satCatalog',id),info);await batch.commit();tests[id]=info;imported++
 }
 staffHome();note('Imported '+imported+' sections · '+(files.length-imported)+' skipped. Review the content before enabling timed practice.')
}
function staffHome(){
 reset();const c=card();add(c,'h1','SAT Practice Test Content');add(c,'p','Untimed staff preview · choose any module to review questions and reveal answers.');
 const actions=add(c,'div','','nav');
 btn(actions,'Student results',async()=>{
  const data=await list(collection(db,'satRuns'));
  const names=[...new Set(data.map(d=>d.uid))];reset();const box=card();add(box,'h2','Students with attempts');
  btn(box,'Back to content',staffHome);
  if(!names.length)add(box,'p','No attempts yet.');
  for(const id of names){
   const name=data.find(d=>d.uid===id&&d.studentName)?.studentName||id;
   btn(add(box,'p'),name,()=>{report(data.filter(d=>d.uid===id),name);btn(view,'Back to content',staffHome)})
  }
 });
 if(admin){
  const panel=add(c,'details');add(panel,'summary','Import private question files');
  add(panel,'p','Select the JSON files inside private-bank. Keep these off GitHub. Published sections are skipped.');
  const input=add(panel,'input');input.type='file';input.multiple=true;input.accept='.json';
  btn(panel,'Import files',async b=>{b.disabled=true;try{await importBank([...input.files])}finally{b.disabled=false}})
 }
 for(const n of ids){
  const box=card();add(box,'h2',testName('R'+n));
  for(const s of ['R','M']){
   const id=s+n,t=tests[id],line=add(box,'div','','nav');
   add(line,'strong',subject(id));
   labels.forEach((v,i)=>btn(line,v,()=>staffModule(id,i)).disabled=!t||!!t.importing);
   add(line,'small',!t?'Awaiting import':t.importing?'Import incomplete · retry import':t.issues?t.issues+' needing review':t.enabled?'Published':'Preview only');
   if(admin&&t&&!t.enabled&&!t.issues)btn(line,'Enable',async()=>{
    if(!confirm('Enable '+title(id)+' for all students? Verify the questions, answer keys, permissions and grading trigger first.'))return;
    await updateDoc(doc(db,'satCatalog',id),{enabled:true});t.enabled=true;staffHome()
   })
  }
 }
}
async function questions(id,p){
 const a=await list(collection(db,'satBank',id,'parts',String(p),'items'));
 if(a.length!==count(id))throw Error('Incomplete module.');
 return a.sort((a,b)=>a.i-b.i).map(d=>JSON.parse(d.json))
}
async function staffModule(id,p){
 reset();const gen=serial;note('Opening preview…');
 const [qs,k]=await Promise.all([questions(id,p),get('satKeys',id)]);
 if(gen!==serial)return;
 note();const keys=JSON.parse(k.data().keys)[p];
 btn(view,'← All tests',staffHome);renderQuestions(id,p,qs,[],{keys},true)
}
async function menu(){
 reset();const gen=serial;note('Loading your tests…');
 const data=await sessions(uid);if(gen!==serial)return;runs=Object.fromEntries(data.map(d=>[d.test,d]));
 note();rail.hidden=false;add(rail,'h2','Practice tests');
 const c=card();add(c,'h1',subject(subjectId));add(c,'p','Choose a test to begin, resume or review. Each section has two timed modules. Once submitted, your answers are final.');
 const other=subjectId==='M'?'R':'M';add(c,'a','Go to '+subject(other)).href='sat.html?subject='+other;
 for(const n of ids){
  const id=subjectId+n,d=runs[id],available=tests[id]?.enabled;
  const state=d?.status==='done'?'Review · '+score(d):d?.status==='sent'?'Scoring':d?.status==='live'?'Resume':d?.status==='ready'?'Start module 2':available?'Available':'Under review';
  const b=btn(rail,testName(id)+' · '+state,()=>openTest(id,d));b.disabled=!d&&!available
 }
 if(!data.some(d=>d.test[0]===subjectId)&&!ids.some(n=>tests[subjectId+n]?.enabled))add(c,'p','Your team is reviewing these tests. Timed attempts will become available once review is complete.','warn');
 for(const d of data.filter(d=>d.test[0]===subjectId)){
  const box=card();add(box,'h2',testName(d.test));btn(box,d.status==='done'?'Review results · '+score(d):'Continue',()=>openTest(d.test,d))
 }
}
async function openTest(id,d){
 reset();if(d?.status==='done')return results(d);
 if(d?.status==='live'){
  const current=await getDocFromServer(runRef(id));
  return current.data().status==='live'?live(current.data()):openTest(id,current.data())
 }
 if(d?.status==='sent')return waiting(id);
 const c=card();btn(c,'← All tests',menu);add(c,'h1',title(id));
 add(c,'h2','Ready to start module '+(d?2:1)+'?');
 add(c,'p',count(id)+' questions · '+seconds(id)/60+' minutes. The timer keeps running if you leave this page. At zero, the last answers saved online are submitted. You cannot repeat a submitted module.');
 add(c,'p','You may skip questions and return before submission. Results appear after both modules.','muted');
 btn(c,'Yes, start module '+(d?2:1),async b=>{
  b.disabled=true;rail.hidden=true;await sync();
  const fields={changed:serverTimestamp(),started:serverTimestamp(),status:'live',answers:'[]',rev:d?d.rev+1:0};
  if(d)await updateDoc(runRef(id),fields);
  else await setDoc(runRef(id),{...fields,test:id,uid,part:0});
  const snap=await getDocFromServer(runRef(id));await openTest(id,snap.data())
 },'primary')
}
function waiting(id){
 reset();const c=card();add(c,'h1',title(id));add(c,'p','Time is locked. Waiting for scoring. This can take a minute or two. You may return later.');btn(c,'Back to tests',menu);
 watch=onSnapshot(runRef(id),snap=>{if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;const d=snap.data();if(['ready','done'].includes(d?.status))openTest(id,d).catch(fail)},fail)
}
function results(d){
 reset();const c=card();btn(c,'← All tests',menu);add(c,'h1',title(d.test));
 add(c,'h2','Estimated range · '+score(d));add(c,'p','Practice estimate only. Your correct percentage was mapped to the supplied score table. This is not an official SAT score.','muted');
 for(const [res,p,secs,ans] of [[d.one,0,d.firstSeconds,d.first],[d.two,d.part,d.secondSeconds,d.second]]){
  add(c,'h3',labels[p]);add(c,'p',res.correct+' correct · '+(ans.length-res.correct-res.blank)+' wrong · '+res.blank+' blank · '+time(secs));
  btn(c,'Review module '+(p?2:1),async()=>{
   const qs=await questions(d.test,p);reset();btn(view,'← Results',()=>results(d));renderQuestions(d.test,p,qs,ans,res,false)
  })
 }
}
async function live(d){
 reset();const gen=serial;note('Loading module…');
 const deadline=d.started.toMillis()+1000*seconds(d.test),left=()=>Math.max(0,Math.ceil((deadline-currentTime())/1000));
 await sync();if(gen!==serial)return;
 if(!left())return waiting(d.test);
 let qs;
 try{qs=await questions(d.test,d.part)}catch(e){if(!left())return waiting(d.test);throw e}
 if(gen!==serial)return;
 const saved=JSON.parse(d.answers),answers=qs.map((_,i)=>saved[i]||'');
 active=true;dirty=false;saving=Promise.resolve();note();
 attempt={d,answers,left,gen,deadline};
 renderQuestions(d.test,d.part,qs,answers);
 function tick(){
  if(!active||gen!==serial)return;
  const t=left();if(!t){waiting(d.test);return}
  $('remaining').textContent=time(t);$('remaining').classList.toggle('urgent',t<=300)
 }
 interval=setInterval(tick,250);tick()
}
function persist(submit=false){
 const a=attempt;
 clearTimeout(saveTimer);
 saving=saving.then(async()=>{
  if(a.gen!==serial||!active||!a.left())return;
  if(!dirty&&!submit)return;
  const json=JSON.stringify(a.answers),rev=a.d.rev+1;
  $('save').textContent='Saving…';
  try{
   await updateDoc(runRef(a.d.test),{rev,answers:json,changed:serverTimestamp(),status:submit?'sent':'live'});
   a.d.rev=rev;
   if(a.gen!==serial)return;
   dirty=json!==JSON.stringify(a.answers);note();
   $('save').textContent=dirty?'Saving…':'Saved';
   if(submit)waiting(a.d.test)
  }catch(e){
   if(a.gen!==serial)return;
   dirty=true;$('save').textContent='Unsaved';
   note('Save failed. Stay online, use only one tab and retry. Only answers saved before the deadline count.');
   btn($('notice'),'Retry save',()=>persist());
   if(submit)$('submit').disabled=false;
  }
 });
 return saving
}
function edit(delay=0){
 if(!active||!attempt.left())return;
 dirty=true;$('save').textContent='Saving…';clearTimeout(saveTimer);
 if(delay)saveTimer=setTimeout(()=>persist(),delay);else persist()
}
function renderQuestions(id,p,qs,answers,review,staff=false){
 let index=0,reveal=false;
 const c=card(),bar=add(c,'div','','row bar');
 add(bar,'strong',title(id)+' · '+(review?labels[p]:'Module '+(p?2:1)));
 if(!review){
  add(bar,'span','Saved','muted').id='save';add(bar,'div',time(attempt.left()),'timer').id='remaining';
 }else btn(bar,'Show correct answer',b=>{reveal=!reveal;b.textContent=reveal?'Hide correct answer':'Show correct answer';draw()});
 const nav=add(c,'div','','nav'),body=add(c,'div'),foot=add(c,'div','','row');
 const move=i=>{if(!review&&dirty)persist();index=i;draw();c.scrollIntoView({block:'start'})};
 let enlarged=false;
 const zoom=btn(bar,'Enlarge question',b=>{
  enlarged=!enlarged;body.classList.toggle('enlarged',enlarged);
  b.textContent=enlarged?'Restore size':'Enlarge question';b.setAttribute('aria-pressed',String(enlarged))
 });
 zoom.setAttribute('aria-pressed','false');
 const jump=(name,predicate)=>{
  if(!qs.some(predicate))return;
  btn(bar,name,()=>{
   for(let step=1;step<=qs.length;step++){
    const i=(index+step)%qs.length;
    if(predicate(qs[i],i)){move(i);break}
   }
  })
 };
 if(staff)jump('Next flagged question',q=>q.flags.length);
 if(review?.marks)jump('Next incorrect or blank',(_,i)=>review.marks[i]!=='correct');
 const countLabel=!review?add(bar,'small','','muted'):null;
 const prev=btn(foot,'← Previous',()=>move(index-1)),next=btn(foot,'Next →',()=>move(index+1),'primary');
 if(!review)btn(foot,'Submit module',async b=>{
  const blanks=answers.filter(x=>!x).length;
  if(!confirm('Submit this module with '+blanks+' unanswered? You cannot change it afterward.'))return;
  if(!active||!attempt.left())return;
  b.disabled=true;body.inert=true;nav.inert=true;prev.disabled=next.disabled=true;
  await persist(true);
  if(active){body.inert=false;nav.inert=false;draw()}
 }).id='submit';
 function refreshNav(){
  nav.replaceChildren();
  if(countLabel)countLabel.textContent=answers.filter(Boolean).length+' of '+qs.length+' answered';
  qs.forEach((q,i)=>{
   const label=review?.marks?['correct','wrong','blank'].indexOf(review.marks[i]):null;
   const tag=staff&&q.flags.length?' ⚠':label!=null?[' ✓',' ×',' –'][label]:'';
   const b=btn(nav,(i+1)+tag,()=>move(i),(i===index?'selected ': '')+(answers[i]?'answered':''));
   b.title='Question '+(i+1)+' · '+(review?.marks?.[i]||(answers[i]?'Answered':'Unanswered'));
   if(i===index)b.setAttribute('aria-current','step')
  })
 }
 function img(box,url,alt){
  if(!url)return add(box,'small','Image pending');
  const im=add(box,'img','','prompt');im.alt=alt;im.onerror=()=>{im.alt=alt+' unavailable. Reload to retry.';note('An image could not be displayed. Please notify your tutor.')} ;im.src=url;return im
 }
 function draw(){
  const q=qs[index];body.replaceChildren();refreshNav();prev.disabled=index===0;next.disabled=index===qs.length-1;
  add(body,'h2','Question '+(index+1)+' of '+qs.length);
  if(staff&&q.flags.length)add(body,'p',q.flags.join(' · '),'warn');
  if(review?.marks)add(body,'p','Your response: '+(answers[index]||'Blank')+' · '+review.marks[index],review.marks[index]==='correct'?'good':'warn');
  if(reveal)add(body,'p','Correct answer: '+(review.keys[index]||'Awaiting confirmation'),'good');
  const split=add(body,'div','','split'),left=add(split,'div'),right=add(split,'div');
  img(left,q.p,id[0]==='R'?'Reading passage':'Math problem');
  if(q.s)img(right,q.s,'Question prompt');
  if(q.c.length)q.c.forEach((src,j)=>{
   const letter='ABCD'[j],b=btn(right,'',()=>{
    if(review||!active||!attempt.left())return;
    answers[index]=answers[index]===letter?'':letter;edit();draw()
   },'option'+(answers[index]===letter?' selected':'')+(reveal&&review.keys[index]===letter?' solution':''));
   b.disabled=!!review;b.setAttribute('aria-pressed',String(answers[index]===letter));add(b,'span',letter);
   const im=img(b,src,'Choice '+letter);im.className=''
  });
  else if(!review){
   const lab=add(right,'label','Enter a number or fraction');const field=add(lab,'input');field.value=answers[index];field.maxLength=40;field.autocomplete='off';
   field.oninput=()=>{
    if(!active||!attempt.left())return;
    field.value=field.value.replace(/−/g,'-').replace(/[^0-9+./-]/g,'');answers[index]=field.value;edit(180);refreshNav()
   };
   field.onblur=()=>{if(dirty)persist()};
   add(right,'p','Use a decimal or a fraction such as 3/4. Enter only one answer.','muted')
  }else add(right,'p','Student-produced response','muted');
  if(!review)btn(right,'Clear answer',()=>{if(active&&attempt.left()){answers[index]='';edit();draw()}});
 }
 draw()
}
window.addEventListener('beforeunload',e=>{if(active&&dirty){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(active&&dirty)persist()});
$('logout').onclick=async()=>{if(active&&dirty)await persist();if(!dirty||!active||confirm('Leave with unsaved answers?'))await signOut(auth)};
onAuthStateChanged(auth,async user=>{
 reset();
 if(!user)return location.replace('index.html');
 if(uid&&uid!==user.uid)return location.reload();
 uid=user.uid;
 try{
  if(sid||library){
   const access=await principal(user);
   if(!['staff','admin'].includes(access?.role))throw Error('Staff access required.');
   admin=access.role==='admin';$('back').href='staff.html';$('back').textContent='Staff dashboard';
   if(sid){
    const [student,rows]=await Promise.all([get('planningStudents',sid),sessions(sid)]);
    return report(rows,student.data()?.name||sid)
   }
   await catalog();staffHome()
  }else{
   if(!(await get('students',uid)).exists())throw Error('Student access required.');
   await catalog();await menu()
  }
 }catch(e){fail(e)}
});
