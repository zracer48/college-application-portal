'use strict';
const crypto=require('node:crypto'),Family=require('./family-workflow.js');
const clone=x=>JSON.parse(JSON.stringify(x));
function fail(ok,status,message){if(!ok){const e=Error(message);e.status=status;throw e;}}
function id(value){fail(typeof value==='string'&&/^[A-Za-z0-9_-]{1,128}$/.test(value),400,'Invalid student identifier.');}
function object(v){return !!v&&typeof v==='object'&&!Array.isArray(v);}
function validateState(s){
 fail(object(s)&&object(s.data)&&object(s.runtime),400,'Invalid application state.');
 const d=s.data;fail(Object.keys(s).every(k=>['data','runtime'].includes(k)),400,'Unexpected application field.');
 fail(Object.keys(d).sort().join(',')==='accounts,colleges,common,exams,parent,profile,student,trackers,uc',400,'Invalid application sections.');
 for(const k of ['profile','common','uc','exams'])fail(object(d[k]),400,'Invalid '+k+' data.');
 for(const k of ['accounts','colleges','trackers','student','parent'])fail(Array.isArray(d[k])&&d[k].length<=2000,400,'Invalid '+k+' rows.');
 for(const c of ['student','parent'])for(const r of d[c])fail(Array.isArray(r)&&r.length===7&&r.every(v=>typeof v==='string')&&['','❌','✅'].includes(r[6]),400,'Invalid task row.');
 for(const type of ['SAT','ACT'])fail(object(d.exams[type])&&Array.isArray(d.exams[type].history)&&Array.isArray(d.exams[type].future)&&Array.isArray(d.exams[type].sections),400,'Invalid exam data.');
 const ids=new Set();for(const t of d.trackers){fail(object(t)&&Number.isInteger(t.id)&&t.id>0&&!ids.has(t.id)&&object(t.values),400,'Invalid college tracker.');ids.add(t.id);}
 const raw=JSON.stringify(s);fail(Buffer.byteLength(raw)<750000,413,'Application is too large to save. Contact A+ Skills.');return raw;
}
const hash=(...parts)=>crypto.createHash('sha256').update(JSON.stringify(parts)).digest('hex');
function api({db,auth,fallback}){return async(req,res)=>{
 if(!String(req.body?.action||'').startsWith('portal'))return fallback(req,res);
 res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
 try{
 fail(req.method==='POST',405,'POST required.');const bearer=/^Bearer (.+)$/.exec(req.headers.authorization||'');fail(bearer,401,'Sign in required.');let user;try{user=await auth.verifyIdToken(bearer[1]);}catch{fail(false,401,'Invalid sign-in token.');}
 const principal=(await db.collection('planningUsers').doc(user.uid).get()).data();fail(principal&&['family','staff','admin'].includes(principal.role),403,'Application access has not been configured.');const staff=['staff','admin'].includes(principal.role),b=req.body;
 const exact=keys=>fail(Object.keys(b).every(k=>keys.includes(k)),400,'Unexpected request field.');
 if(b.action==='portalStudents'){exact(['action']);fail(staff,403,'Staff access required.');const result=await db.collection('planningStudents').get();return res.status(200).json({students:result.docs.map(d=>({id:d.id,name:d.data().name||d.id,graduationClass:d.data().graduationClass||''})).sort((a,b)=>a.name.localeCompare(b.name))});}
 id(b.studentId);fail(staff||principal.studentId===b.studentId,403,'This application is not assigned to your account.');
 const base=db.collection('planningStudents').doc(b.studentId),ref=base.collection('portalState').doc('main');const student=await base.get();fail(student.exists,404,'Student application has not been configured.');
 if(b.action==='portalLoad'){exact(['action','studentId']);const snap=await ref.get(),saved=snap.data();let state=saved?JSON.parse(saved.json):null;if(state&&!staff)state={data:state.data,runtime:{}};return res.status(200).json({student:{name:student.data().name||b.studentId},settings:(await db.collection('planningSettings').doc('global').get()).data()||{},state,revision:saved?.revision||0});}
 fail(['portalSave','portalFamilyStatus'].includes(b.action),400,'Unknown application action.');
 exact(b.action==='portalSave'?['action','studentId','state','revision','requestId']:['action','studentId','edits','revision','requestId']);
 fail(Number.isInteger(b.revision)&&b.revision>=0&&typeof b.requestId==='string'&&/^[a-zA-Z0-9-]{16,80}$/.test(b.requestId),400,'Invalid save version.');
 if(b.action==='portalSave'){fail(staff,403,'Only staff can edit application details.');validateState(b.state);}
 else {fail(Array.isArray(b.edits)&&b.edits.length>0&&b.edits.length<=200,400,'Invalid task changes.');for(const e of b.edits)fail(object(e)&&Object.keys(e).sort().join(',')==='center,index,status'&&['student','parent'].includes(e.center)&&Number.isInteger(e.index)&&e.index>=0&&['❌','✅'].includes(e.status),400,'Only task status changes are allowed.');}
 const result=await db.runTransaction(async tx=>{
 const old=(await tx.get(ref)).data();if(old?.requestId===b.requestId&&old?.updatedBy===user.uid)return {revision:old.revision};
 fail((old?.revision||0)===b.revision,409,'Application changed in another session. Reload before saving.');
 let next,messages=[];const previous=old?JSON.parse(old.json):null;
 if(b.action==='portalSave'){
 next=clone(b.state);const beforeIds=new Set((previous?.runtime?.notifications?.records||[]).map(m=>m.id));messages=(next.runtime.notifications?.records||[]).filter(m=>!beforeIds.has(m.id));
 }else{
 fail(previous,409,'Application must be initialized by staff first.');next=clone(previous);
 for(const edit of b.edits){const row=next.data[edit.center][edit.index];fail(row&&['❌','✅'].includes(row[6]),400,'Task not found or not actionable.');row[6]=edit.status;}
 const family=Family.create();family.hydrate(previous.runtime.family||{});const count=family.snapshot().outbox.length;family.update(previous.data,next.data,[next.data.profile.B3,next.data.profile.B2].filter(Boolean).join(' ')||student.data().name||b.studentId,new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(new Date()));next.runtime.family=family.snapshot();messages=next.runtime.family.outbox.slice(count).map((m,i)=>({...m,id:'family:'+b.requestId+':'+i}));
 // The server has queued these family events; do not queue them again when staff next opens the application.
 next.runtime.notifications=next.runtime.notifications||{records:[],seen:[],cursors:{}};next.runtime.notifications.cursors.family=next.runtime.family.outbox.length;
 }
 const json=validateState(next),revision=(old?.revision||0)+1;
 tx.set(ref,{json,revision,requestId:b.requestId,updatedBy:user.uid,updatedAt:new Date().toISOString()});
 // Existing scheduled jobs consume these projections, while portalState remains the UI source of truth.
 if(staff){tx.set(base.collection('profile').doc('main'),next.data.profile);tx.set(base.collection('exams').doc('main'),{SAT:{history:next.data.exams.SAT.history,future:next.data.exams.SAT.future},ACT:{history:next.data.exams.ACT.history,future:next.data.exams.ACT.future}});}
 fail(messages.length<=300,413,'Too many notifications in one update. Contact A+ Skills.');
 for(const m of messages){const to=String(m.to||'').trim().toLowerCase();fail(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)&&typeof m.subject==='string'&&typeof m.body==='string',400,'Invalid notification.');const eventId='portal:'+m.id;tx.set(db.collection('planningOutbox').doc(hash(b.studentId,eventId,to)),{studentId:b.studentId,eventId,to,subject:m.subject,body:m.body,status:'pending',attempts:0,leaseUntil:0});}
 return {revision};
 });res.status(200).json(result);
 }catch(err){res.status(err.status||500).json({error:err.status?err.message:'Unable to save or load the application. Please retry or contact A+ Skills.'});}
};}
module.exports={api,validateState};
