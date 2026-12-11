/* Direct Firestore persistence. No Cloud Functions or external API endpoint. */
export function createSparkStore({db,auth,sdk}){
 const {doc,collection,runTransaction,serverTimestamp}=sdk;
 const getDoc=sdk.getDocFromServer||sdk.getDoc,getDocs=sdk.getDocsFromServer||sdk.getDocs;
 const copy=x=>JSON.parse(JSON.stringify(x));
 const ref=(sid,kind)=>doc(db,'planningStudents',sid,kind,'main');
 const error=(text,status)=>Object.assign(Error(text),{status});
 const idOK=id=>{if(typeof id!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(id))throw error('Invalid student identifier.',400);};
 async function digest(value){const bytes=new TextEncoder().encode(value);return Array.from(new Uint8Array(await globalThis.crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');}
 async function pack(state){
 const data=copy(state.data),tasks={},order={student:[],parent:[]},seen={};
 for(const center of ['student','parent']){for(const row of data[center]){const identity=JSON.stringify([center,...[row[0],row[3],row[5]].map(v=>String(v).trim().toLowerCase())]);const count=seen[identity]||0;seen[identity]=count+1;const key=await digest(identity+':'+count);tasks[key]={center,row:row.slice(0,6),status:row[6]};order[center].push(key);}delete data[center];}
 if(Object.keys(tasks).length>400)throw error('This application exceeds the 400-task storage limit. Contact A+ Skills.',413);
 const json=JSON.stringify(data);if(new TextEncoder().encode(json).length>450000||new TextEncoder().encode(JSON.stringify({json,tasks,order})).length>700000||new TextEncoder().encode(JSON.stringify(state.runtime)).length>700000)throw error('This application is too large to save. Contact A+ Skills.',413);
 return {json,tasks,order};
 }
 function unpack(saved,runtime={}){const data=JSON.parse(saved.json);for(const center of ['student','parent'])data[center]=saved.order[center].map(id=>{const t=saved.tasks[id];if(!t)throw Error('Application task data is incomplete. Contact A+ Skills.');return [...t.row,t.status];});return {data,runtime};}
 async function call(action,b={}){
 const user=auth.currentUser;if(!user)throw error('Please sign in again.',401);const uid=user.uid;
 const ps=await getDoc(doc(db,'planningUsers',uid)),principal=ps.exists()?ps.data():null;
 if(!principal||!['family','staff','admin'].includes(principal.role))throw error('Application access has not been configured.',403);
 const staff=['staff','admin'].includes(principal.role);
 if(action==='portalStudents'){if(!staff)throw error('Staff access required.',403);const rows=await getDocs(collection(db,'planningStudents'));return {students:rows.docs.map(d=>({id:d.id,name:d.data().name||d.id,graduationClass:d.data().graduationClass||''})).sort((a,b)=>a.name.localeCompare(b.name))};}
 const sid=b.studentId;idOK(sid);if(!staff&&principal.studentId!==sid)throw error('This application is not assigned to your account.',403);
 const publicRef=ref(sid,'application'),privateRef=ref(sid,'workflow');
 if(action==='portalLoad'){
 const [student,settings]=await Promise.all([getDoc(doc(db,'planningStudents',sid)),getDoc(doc(db,'planningSettings','global'))]);if(!student.exists())throw error('Student application has not been configured.',404);
 for(let attempt=0;attempt<3;attempt++){
 const first=await getDoc(publicRef);if(!first.exists())return {student:student.data(),settings:settings.data()||{},state:null,revision:0};
 const internal=staff?await getDoc(privateRef):null;const last=await getDoc(publicRef);
 if(last.data()?.revision!==first.data().revision)continue;
 return {student:student.data(),settings:settings.data()||{},state:unpack(last.data(),internal?.exists()?JSON.parse(internal.data().json):{}),revision:last.data().revision};
 }throw error('This application is changing in another session. Please reload.',409);
 }
 if(!Number.isInteger(b.revision)||b.revision<0||typeof b.requestId!=='string'||!/^[A-Za-z0-9-]{16,80}$/.test(b.requestId))throw error('Invalid save version.',400);
 if(action==='portalSave'){
 if(!staff)throw error('Only staff may edit application details.',403);const next=await pack(b.state);
 return runTransaction(db,async tx=>{
 const [current,internal]=await Promise.all([tx.get(publicRef),tx.get(privateRef)]);const old=current.data();if(old?.requestId===b.requestId&&old.editor===uid)return {revision:old.revision};if((old?.revision||0)!==b.revision)throw error('Application changed in another session.',409);
 const previous=internal.exists()?JSON.parse(internal.data().json):{};const sent=new Set((previous.notifications?.records||[]).map(m=>m.id));const messages=(b.state.runtime.notifications?.records||[]).filter(m=>!sent.has(m.id));if(messages.length>300)throw error('Too many notifications in one update.',413);
 const revision=b.revision+1;tx.set(publicRef,{...next,revision,requestId:b.requestId,editor:uid,changedTask:'',updatedAt:serverTimestamp()});tx.set(privateRef,{json:JSON.stringify(b.state.runtime),revision});
 for(const m of messages){const to=String(m.to||'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to))throw error('Invalid notification recipient.',400);const key=await digest(JSON.stringify([sid,m.id,to]));tx.set(doc(db,'planningMail',key),{studentId:sid,to,subject:m.subject,body:m.body,status:'pending',source:'staff',createdAt:serverTimestamp()});}
 return {revision};
 });
 }
 if(action==='portalFamilyStatus'){
 if(!Array.isArray(b.edits)||b.edits.length!==1)throw error('Please change one task at a time.',400);const edit=b.edits[0];if(!['student','parent'].includes(edit.center)||!Number.isInteger(edit.index)||edit.index<0||!['❌','✅'].includes(edit.status))throw error('Invalid task status.',400);
 return runTransaction(db,async tx=>{
 const snap=await tx.get(publicRef),old=snap.data();if(!old)throw error('Application must be prepared by staff first.',409);if(old.requestId===b.requestId&&old.editor===uid)return {revision:old.revision};if(old.revision!==b.revision)throw error('Application changed in another session.',409);
 const taskId=old.order[edit.center][edit.index],task=old.tasks[taskId];if(!task||!['❌','✅'].includes(task.status))throw error('Task is not actionable.',400);if(task.status===edit.status)return {revision:old.revision};
 const updated={...task,status:edit.status},revision=old.revision+1;
 tx.update(publicRef,{tasks:{...old.tasks,[taskId]:updated},revision,requestId:b.requestId,editor:uid,changedTask:taskId,updatedAt:serverTimestamp()});
 tx.set(doc(db,'planningStatusEvents',b.requestId),{studentId:sid,taskId,task:updated,before:task.status,revision,editor:uid,status:'pending',createdAt:serverTimestamp()});return {revision};
 });
 }
 throw error('Unknown application operation.',400);
 }
 return async(action,b)=>{const uid=auth.currentUser?.uid;try{const result=await call(action,b);if(auth.currentUser?.uid!==uid)throw error('Your sign-in session changed. Please reload.',401);return result;}catch(e){if(['unavailable','deadline-exceeded'].includes(e.code))throw error('Firestore is temporarily unavailable. Check your connection and retry.',503);if(e.code==='permission-denied'&&['portalSave','portalFamilyStatus'].includes(action)&&b?.studentId&&auth.currentUser?.uid===uid){try{const latest=(await getDoc(ref(b.studentId,'application'))).data();if(latest?.requestId===b.requestId&&latest.editor===uid)return {revision:latest.revision};if(latest&&latest.revision!==b.revision)throw error('Application changed in another session.',409);}catch(conflict){if(conflict.status===409)throw conflict;}}if(e.code==='permission-denied')throw error('Access was denied. The Spark rules or your account permissions may still need setup.',403);throw e;}};
}
