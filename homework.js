import * as Study from './study.js?v=97';
let assignedItems=new Set(),jump=new URLSearchParams(location.search).get('item');
import {auth,db,onAuthStateChanged,principal,signOut} from './firebase-session.js?v=82';
import {getDocFromServer,getDocsFromServer,doc,collection,query,where,serverTimestamp,setDoc,onSnapshot} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';
const $=id=>document.getElementById(id),view=$('view'),rail=$('rail'),params=new URLSearchParams(location.search);
const sid=params.get('student'),staff=!!sid||params.has('staff'),subject=params.get('subject')==='M'?'M':'R';
const sessions=Array.from({length:7},(_,i)=>i+1),ids=sessions.flatMap(n=>['R'+n,'M'+n]);
const label=id=>id[0]==='R'?'English & Reading':'Math',title=id=>label(id)+' · Session '+id[1];
const due=n=>Number(n)===7?'Test week':'Before Session '+(Number(n)+1);
const ref=(name,id)=>doc(db,name,id),read=async(name,id)=>(await getDocFromServer(ref(name,id))).data();
let uid,userName='',rows={},watch,serial=0,active,cache={},sets={};
document.body.classList.add('hw');
function add(root,tag,text='',cls=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;root.append(e);return e
}
function note(msg=''){$('notice').textContent=msg}
function fail(e){note('Unable to finish. '+e.message+' Please reload or contact your tutor.')}
function button(parent,text,fn,cls=''){
 const b=add(parent,'button',text,cls);
 b.onclick=async()=>{try{await fn(b)}catch(e){fail(e)}};
 return b
}
function reset(){
 watch?.();watch=null;active=null;serial++;
 view.replaceChildren();rail.replaceChildren();rail.hidden=true;note();window.scrollTo(0,0);
}
const card=()=>add(view,'div','','card');
function pct(a,n){return Math.round(100*a/n)+'%'}
function state(d){return !d?'Start session':d.status==='draft'?'Resume':d.status==='sent'?'Awaiting score':d.correct+'/'+d.marks.length+' · '+pct(d.correct,d.marks.length)}
async function getSet(id){
 if(sets[id])return sets[id];
 const d=await read('homeworkSets',id);
 if(!d||d.version!==1)throw Error('Homework is not installed for this session.');
 return sets[id]={title:d.title,items:JSON.parse(d.json)}
}
async function home(){
 reset();const gen=serial;note('Loading homework…');if(sid||!staff)assignedItems=await Study.assigned(sid||uid);
 if(sid){
  const [student,...data]=await Promise.all([read('planningStudents',sid),...ids.map(id=>read('homeworkRuns',sid+'_'+id))]);
  if(gen!==serial)return;
  userName=student?.name||sid;rows=Object.fromEntries(ids.map((id,i)=>[id,data[i]]))
 }else if(!staff){
  const list=await getDocsFromServer(query(collection(db,'homeworkRuns'),where('uid','==',uid)));
  if(gen!==serial)return;
  rows=Object.fromEntries(list.docs.map(s=>[s.data().setId,s.data()]));
 }
 note();
 const head=card();
 if(staff){
  add(head,'h1',sid?userName+' · SAT homework':'SAT Homework Content');
  add(head,'p',sid?'Open a completed session to review responses, topic scores and explanations.':'Untimed staff preview · choose a session to browse questions and reveal answers.');
  for(const n of sessions){
   const c=card();add(c,'h2','Session '+n+' · '+due(n));const pair=add(c,'div','','pair');
   for(const id of ['R'+n,'M'+n]){
    const d=rows[id],b=button(pair,'SAT '+label(id),()=>openSet(id));
    if(sid){Study.tag(b,sid,'homework-'+id,assignedItems,d?.status!=='done');b.disabled=d?.status!=='done';add(b,'small',!d?'Not started':d.status==='draft'?'In progress':state(d)+(d.completed?' · '+new Date(d.completed).toLocaleDateString():''))}
    else add(b,'small','Preview questions →');
   }
  }
  return
 }
 add(head,'h1','SAT '+label(subject)+' Homework');
 add(head,'p','Untimed · return to a draft anytime. Submit each session once. Review your score and explanations after grading.');
 const other=subject==='M'?'R':'M';add(head,'a','Go to '+label(other)+' Homework').href='homework.html?subject='+other;
 rail.hidden=false;add(rail,'h2','Sessions');
 let done=0;
 for(const n of sessions){
  const id=subject+n,d=rows[id];if(d?.status==='done')done++;
  const b=button(rail,'Session '+n,()=>openSet(id));add(b,'small',d?state(d):due(n));
 }
 const p=card();add(p,'h2',done+' of 7 sessions complete');const meter=add(p,'progress','','meter');meter.max=7;meter.value=done;
 for(const n of sessions){
  const id=subject+n,d=rows[id];const line=add(p,'div','','row');add(line,'strong','Session '+n+' · '+due(n));
  Study.tag(button(line,d?.status==='done'?'Review · '+state(d):state(d),()=>openSet(id)),null,'homework-'+id,assignedItems);if(jump===id){jump=null;return openSet(id)}
 }
}
async function openSet(id){
 reset();const gen=serial;note('Opening '+title(id)+'…');
 const d=rows[id];if(d?.status==='sent')return waiting(id);
 const set=await getSet(id);
 let guide=null;
 if(staff&&!sid){if(!cache[id])cache[id]=JSON.parse((await read('homeworkGuides',id)).json);guide=cache[id]}
 if(gen!==serial)return;
 if(sid&&d?.status!=='done')return home();
 note();if(d?.status==='done')return summary(id,set,d);
 if(staff)return questions(id,set,null,guide);
 const c=card();button(c,'← All sessions',home);add(c,'h1',title(id));add(c,'h2',set.title);
 add(c,'p',due(id[1])+' · '+set.items.length+' questions · No time limit');
 const list=add(c,'ul');for(const t of new Set(set.items.map(q=>q.topic)))add(list,'li',t);
 add(c,'p','Your draft saves online. Wait for “Saved” before leaving. All topics are submitted together. A submitted session cannot be retaken.');
 button(c,d?'Resume homework':'Begin homework',()=>questions(id,set,d,null),'primary')
}
function waiting(id){
 reset();const gen=serial,c=card();add(c,'h1',title(id));add(c,'p','Submitted. Grading usually takes a minute or two. You can leave and return later.');
 button(c,'← All sessions',home);
 watch=onSnapshot(ref('homeworkRuns',uid+'_'+id),s=>{
  if(gen!==serial||s.metadata.hasPendingWrites||s.metadata.fromCache)return;
  const d=s.data();if(d?.status==='done'){rows[id]=d;openSet(id).catch(fail)}
 },fail)
}
function summary(id,set,d){
 reset();const c=card();button(c,sid?'← Student homework':'← All sessions',home);
 add(c,'h1',(sid?userName+' · ':'')+title(id));
 add(c,'h2',d.correct+' / '+d.marks.length+' correct · '+pct(d.correct,d.marks.length));
 add(c,'p',d.marks.filter(x=>x==='wrong').length+' incorrect · '+d.marks.filter(x=>x==='blank').length+' blank · '+new Date(d.completed).toLocaleDateString());
 if(d.elapsed!=null)add(c,'p','Time spent · '+Study.duration(d.elapsed));const review=i=>questions(id,set,d,JSON.parse(d.guide),i);
 for(const t of new Set(set.items.map(q=>q.topic))){
  const indices=set.items.map((q,i)=>q.topic===t?i:-1).filter(i=>i>=0),a=indices.filter(i=>d.marks[i]==='correct').length;
  const line=add(c,'div','','row');add(line,'strong',t);
  button(line,a+'/'+indices.length+' · '+pct(a,indices.length)+(a/indices.length<.7?' · Review with tutor':' · Review'),()=>review(indices[0]));
 }
 button(c,'Review all questions',()=>review(0),'primary')
}
function passage(parent,source){
 const p=add(parent,'div','','passage');
 for(const chunk of source.split(/(\[[^\]]+\]|\{plot:[^}]+\}|\*\*[^*]+\*\*)/)){
  if(chunk.startsWith('[')){
   const table=add(p,'table');chunk.slice(1,-1).split('/').forEach((line,i)=>{const row=add(table,'tr');line.split(';').forEach(t=>add(row,i?'td':'th',t))});
  }else if(chunk.startsWith('{plot:')){
   const points=chunk.slice(6,-1).split(';').map(pt=>pt.split(',').map(Number));
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 325 290');svg.setAttribute('role','img');svg.setAttribute('aria-label','Scatterplot of points '+JSON.stringify(points));p.append(svg);
   function shape(type,attrs,text=''){const e=document.createElementNS(svg.namespaceURI,type);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);e.textContent=text;svg.append(e)}
   for(let i=0;i<=10;i++){
    const x=34+i*25,y=260-i*24;shape('line',{x1:34,x2:284,y1:y,y2:y,stroke:i?'#d5e1eb':'#193d5c'});shape('line',{x1:x,x2:x,y1:20,y2:260,stroke:i?'#d5e1eb':'#193d5c'});
    shape('text',{x:x-4,y:279,'font-size':13},i);if(i)shape('text',{x:10,y:y+4,'font-size':13},i)
   }
   shape('text',{x:299,y:264},'x');shape('text',{x:30,y:14},'y');
   for(const [x,y] of points)shape('circle',{cx:34+x*25,cy:260-y*24,r:5,fill:'#0a6380'})
  }else if(chunk.startsWith('**'))add(p,'mark',chunk.slice(2,-2));
  else p.append(document.createTextNode(chunk))
 }
}
function sketch(root,q){
 const figure=q.text.startsWith('A right triangle has legs 9')?['Right triangle with legs 12 and 9. Angle A is opposite the 9-unit side.','<path d="M42 176 H242 V26 Z M225 176 V159 H242 M78 176 A36 36 0 0 0 71 154"/><text x="133" y="198">12</text><text x="251" y="107">9</text><text x="21" y="180">A</text>']:
 q.text.startsWith('A square is inscribed')?['Square inscribed in a circle with radius 6','<circle cx="150" cy="103" r="90"/><path d="M60 103 L150 13 240 103 150 193 Z"/><path d="M150 103 H240" stroke-dasharray="5 4"/><circle cx="150" cy="103" r="2"/><text x="180" y="94">6</text>']:
 q.text.startsWith('A rectangle has diagonal')?['Rectangle with a diagonal of 25','<path d="M52 31 H248 V178 H52 Z"/><path d="M52 178 L248 31" stroke-dasharray="5 4"/><text x="120" y="97">25</text>']:
 q.text.startsWith('A sector of a circle')?['Shaded sector of 135 degrees with radius 8','<circle cx="150" cy="105" r="89"/><path d="M150 105 H239 A89 89 0 0 0 87.07 42.07 Z" fill="#cbe9fb"/><text x="146" y="72">135°</text><text x="189" y="127">8</text>']:null;
 if(!figure)return;
 const box=add(root,'div','','diagram');
 box.innerHTML='<svg role="img" viewBox="0 0 300 210" aria-label="'+figure[0]+'"><g stroke="#1d5277" stroke-width="2" fill="none">'+figure[1]+'</g></svg>';
}

function questions(id,set,d,guide,initial=0){
 reset();const gen=serial,items=set.items,review=!!guide;
 const ans=d?JSON.parse(d.answers):items.map(()=>''),marks=d?.marks;
 const marks97=Study.tools(d?.tools,items.length);
 let elapsed=d?.elapsed||0,last=performance.now();
 function spent(){const now=performance.now();if(!document.hidden)elapsed+=now-last;last=now;return Math.round(elapsed)}
 const visible=()=>{if(gen===serial){if(document.hidden)elapsed+=performance.now()-last;last=performance.now()}};
 if(!review){document.addEventListener('visibilitychange',visible);watch=()=>document.removeEventListener('visibilitychange',visible)}
 let i=review?initial:Math.min(items.length-1,d?.pos||0),reveal=false,rev=d?.rev??0,job=Promise.resolve(),timer,dirty=false,locked=false;
 const c=card(),bar=add(c,'div','','bar row');
 button(bar,marks?'← Results':staff?'← Content':'← Save & exit',async()=>{
  if(review)return marks?summary(id,set,d):home();
  if(locked)return;
  dirty=true;freeze(true);await save(false);if(gen!==serial)return;
  if(!dirty)return home();freeze(false)
 });
 add(bar,'strong',title(id));
 const status=add(bar,'small','','muted');status.setAttribute('role','status');
 if(review){
  button(bar,'Show correct answer',b=>{reveal=!reveal;b.textContent=reveal?'Hide correct answer':'Show correct answer';draw()});
  if(marks?.some(m=>m!=='correct'))button(bar,'Next incorrect or blank',()=>{for(let j=1;j<=items.length;j++){const k=(i+j)%items.length;if(marks[k]!=='correct'){move(k);break}}});
 }
 const work=add(c,'div'),topics=add(work,'select');topics.setAttribute('aria-label','Go to topic');
 for(const t of new Set(items.map(q=>q.topic)))add(topics,'option',t).value=t;
 topics.onchange=()=>move(items.findIndex(q=>q.topic===topics.value));
 const nav=add(work,'div','','nav'),body=add(work,'div'),foot=add(work,'div','','row');
 const prev=button(foot,'← Previous',()=>move(i-1)),next=button(foot,'Next →',()=>move(i+1),'primary');
 if(!review){
  active={dirty:()=>dirty||locked,save:()=>save(false)};
  button(foot,'Submit session',async()=>{
   if(locked||!confirm('Submit all '+items.length+' questions with '+ans.filter(v=>!v).length+' blank? You cannot edit or retake this session.'))return;
   freeze(true);await save(true);if(gen===serial)freeze(false)
  },'primary');
 }
 function freeze(flag){locked=flag;work.inert=flag}
 function save(send){
  clearTimeout(timer);
  job=job.then(async()=>{
   if(gen!==serial||(!dirty&&!send))return;
   const answers=JSON.stringify(ans),tools=marks97.pack(),v=rev+1;
   status.textContent=send?'Submitting…':'Saving…';
   try{
    await setDoc(ref('homeworkRuns',uid+'_'+id),{uid,setId:id,answers,tools,pos:i,elapsed:spent(),status:send?'sent':'draft',rev:v,changed:serverTimestamp(),version:1});
    if(gen!==serial)return;rev=v;dirty=answers!==JSON.stringify(ans)||tools!==marks97.pack();
    status.textContent=dirty?'Saving…':'Saved';note();if(send)waiting(id)
   }catch(e){
    if(gen!==serial)return;dirty=true;status.textContent='Unsaved';
    note('Could not save. Keep this tab open. Check your connection and avoid editing on two devices. ');
    button($('notice'),'Retry save',()=>save(false))
   }
  });return job
 }
 function edit(v,delay=0){
  if(review||locked)return;ans[i]=v;dirty=true;status.textContent='Saving…';clearTimeout(timer);
  if(delay)timer=setTimeout(()=>save(false),delay);else save(false);
  navigation()
 }
 function move(k){if(locked||k<0||k>=items.length)return;if(dirty)save(false);i=k;draw();c.scrollIntoView({block:'start'})}
 function navigation(){
  nav.replaceChildren();topics.value=items[i].topic;
  items.forEach((q,k)=>{
   const m=marks?.[k],b=button(nav,String(k+1)+(m?({correct:' ✓',wrong:' ×',blank:' –'})[m]:''),()=>move(k),(k===i?'selected ':'')+(m||(ans[k]?'answered':'')));
   b.setAttribute('aria-label','Question '+(k+1)+' · '+(m||(ans[k]?'answered':'blank')));marks97.nav(b,k,m);if(i===k)b.setAttribute('aria-current','step')
  })
 }
 function draw(){
  const q=items[i];navigation();prev.disabled=i===0;next.disabled=i===items.length-1;body.replaceChildren();
  add(body,'p',q.topic+' · Question '+(i+1)+' of '+items.length,'topic');
  if(!review||marks)marks97.flags(body,i,review?null:()=>{edit(ans[i]);draw()});
  if(marks)add(body,'p','Response: '+(ans[i]||'Blank')+' · '+marks[i],marks[i]==='correct'?'good':'warn');
  const split=add(body,'div','','split');const left=add(split,'div');sketch(left,q);passage(left,q.text);const right=add(split,'div');
  if(q.stem)add(right,'p',q.stem,'question');
  if(q.choices.length)q.choices.forEach((v,j)=>{
   const letter='ABCD'[j],b=button(right,'',()=>{edit(ans[i]===letter?'':letter);draw()},'option'+(ans[i]===letter?' selected':'')+(reveal&&guide[i][0]===letter?' solution':''));
   b.disabled=review;b.setAttribute('aria-pressed',String(ans[i]===letter));add(b,'span',letter);add(b,'div',v);if(!review||marks)marks97.strike(b,i,j,review?null:()=>{edit(ans[i]);draw()})
  });
  else if(review)add(right,'p','Student-produced response','muted');
  else{
   const field=add(add(right,'label','Enter a number or exact fraction'),'input');field.value=ans[i];field.maxLength=20;field.autocomplete='off';
   field.oninput=()=>{field.value=field.value.replace(/−/g,'-').replace(/[^0-9+./-]/g,'');edit(field.value,300)};
   field.onblur=()=>{if(dirty&&!locked)save(false)}
  }
  if(!review)button(right,'Clear answer',()=>{edit('');draw()});
  if(reveal){const box=add(right,'div','','tip');add(box,'strong','Correct answer: '+guide[i][0]);add(box,'div',guide[i][1])}
 }
 draw()
}
window.addEventListener('beforeunload',e=>{if(active?.dirty()){e.preventDefault();e.returnValue=''}});
document.addEventListener('visibilitychange',()=>{if(active?.dirty())active.save()});
$('logout').onclick=async()=>{if(active?.dirty())await active.save();if(!active?.dirty()||confirm('Some answers may not be saved. Log out?'))await signOut(auth)};
onAuthStateChanged(auth,async user=>{
 reset();if(!user)return location.replace('index.html');
 if(uid&&uid!==user.uid)return location.reload();
 uid=user.uid;
 try{
  if(staff){
   const access=await principal(user);
   if(!['staff','admin'].includes(access?.role))throw Error('Staff access required.');
   $('back').href='staff.html';$('back').textContent='Staff dashboard';
   if(sid){
    const link=document.createElement('a');
    const target=new URL('application/index.html',location.href);
    target.searchParams.set('student',sid);
    if(params.get('section'))target.searchParams.set('section',params.get('section'));
    link.href=target.href;link.textContent='Back to student';link.id='studentBack';
    $('back').before(link);
   }
  }else if(!await read('students',uid))throw Error('Student access required.');
  await home()
 }catch(e){fail(e)}
});
