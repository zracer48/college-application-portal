import {auth,db} from './firebase-session.js?v=82';
import {getDocsFromServer,collection,doc,serverTimestamp,setDoc,deleteDoc} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';
export async function assigned(uid){
 const data=await getDocsFromServer(collection(db,'studyLists',uid,'items'));
 return new Set(data.docs.map(x=>x.id))
}
export function tag(b,uid,key,set,canAssign=true){
 if(!uid){if(set.has(key))b.append(node('small','Assigned homework','hwMark'));return}
 const box=node('div','','assignBox');b.replaceWith(box);box.append(b);
 if(!canAssign&&!set.has(key))return;
 const action=node('button','','assignAction');box.append(action);
 const sync=()=>{action.textContent=set.has(key)?'Remove homework assignment':'Assign as homework';action.setAttribute('aria-pressed',String(set.has(key)))};
 sync();action.onclick=async()=>{
  action.disabled=true;
  try{
   const path=doc(db,'studyLists',uid,'items',key);
   if(set.has(key)){await deleteDoc(path);set.delete(key)}else{await setDoc(path,{at:serverTimestamp(),editor:auth.currentUser.uid});set.add(key)}
   sync();if(!canAssign)action.remove()
  }catch(e){alert('Could not change assignment. '+e.message)}finally{action.disabled=false}
 }
}
function node(type,text,cls=''){const e=document.createElement(type);e.className=cls;e.textContent=text;return e}
export function used(d){return (d.spent||0)+Math.floor(d.changed.toMillis())-Math.floor(d.started.toMillis())}
export function duration(ms){const s=Math.round(ms/1000);return Math.floor(s/60)+'m '+s%60+'s'}
export function tools(str,n,legacy=''){
 const data=Array.from({length:n},(_,i)=>{
  const v=String(str||'').slice(2*i,2*i+2);
  return /^[TK0][0-9a-f]$/.test(v)?v:legacy[i]==='1'?'K0':'00'
 });
 return {
 pack:()=>data.join(''),
 count:()=>data.filter(v=>v[0]!=='0').length,
 nav(b,i,mark){
  const f=data[i][0],flag=f!=='0';
  const key=mark?(flag||mark==='blank'?'blank':mark):flag?f:'';
  if(key)b.dataset.result=key;
  if(flag){b.textContent+=f==='T'?' ⚑T':' ⚑?';b.title=f==='T'?'Ran out of time':'Don’t know how';b.setAttribute('aria-label',(b.getAttribute('aria-label')||b.textContent)+' · '+b.title)}
 },
 flags(root,i,change){
  const row=node('div','','flagBar');root.append(row);
  for(const [key,label] of [['T','⚑ Ran out of time'],['K','⚑ Don’t know how']]){
   const on=data[i][0]===key;
   if(!change&&!on)continue;
   const b=node(change?'button':'span',label);b.dataset.flag=key;b.setAttribute('aria-pressed',String(on));
   if(change)b.onclick=()=>{data[i]=(on?'0':key)+data[i][1];change()};
   row.append(b)
  }
 },
 strike(b,i,j,change){
  const mask=parseInt(data[i][1],16),out=!!(mask&(1<<j));
  b.classList.toggle('eliminated',out);
  if(!change)return;
  const row=node('div','','choiceWrap');b.replaceWith(row);row.append(b);
  const x=node('button',out?'Undo':'Strike','strike');
  x.title=(out?'Restore':'Cross out')+' choice '+(j+1);x.setAttribute('aria-label',x.title);x.setAttribute('aria-pressed',String(out));
  x.onclick=()=>{data[i]=data[i][0]+(mask^(1<<j)).toString(16);change()};row.append(x)
 }
 }
}
