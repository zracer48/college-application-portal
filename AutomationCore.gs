/* Pure automation core shared by the Apps Script runner and local verification. */
(function(root){'use strict';
function create({store,mail,account,now=()=>new Date(),hash,portalUrl,sendEnabled=false}){
 const sender='collegeapps@aplusskills.net';
 const stamp=()=>now().toISOString();
 const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'}).format(now());
 function guard(){if(String(account()).trim().toLowerCase()!==sender)throw Error('Run this script while signed into '+sender+'. No email was sent.');}
 function valid(m){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.to||'')&&typeof m.subject==='string'&&typeof m.body==='string';}
 function queue(sid,event,messages,extraWrites=[]){const writes=extraWrites.slice(),seen=new Set();for(const [i,m] of messages.entries()){
 const to=String(m.to||'').trim().toLowerCase(),message={...m,to};if(!valid(message))continue;const key=hash(JSON.stringify([sid,event,to]));if(seen.has(key))continue;seen.add(key);const path='planningMail/'+key;if(store.get(path).exists)continue;writes.push({path,create:true,data:{studentId:sid,to,subject:m.subject,body:m.body,source:event,status:'pending',createdAt:stamp()}});
 }if(writes.length)store.commit(writes);return writes.length-extraWrites.length;}
 function processEvents(){let handled=0;for(const event of store.pending('planningStatusEvents',30)){
 const d=event.data,messages=[];if(d.task.status==='✅'){
 const student=store.get('planningStudents/'+d.studentId).data||{},name=student.name||d.studentId,r=d.task.row,center=d.task.center,who=center==='parent'?'Parent':'Student';
 for(const to of ['collegeapps@aplusskills.net','elena@aplusskills.net','addam@aplusskills.net'])messages.push({to,subject:name+(center==='parent'?' (Parent)':'')+' - '+r[0]+' - '+r[3]+' - Marked Complete (✅)',body:(center==='parent'?'The parent of '+name:name)+' has marked the assignment "'+r[3]+'" (Category: '+r[1]+') for '+r[0]+' as completed (✅) on their '+who+' Central Task Center.'});
 }
 try{queue(d.studentId,'family:'+event.id,messages,[{path:event.path,version:event.version,data:{...d,status:'processed',processedAt:stamp()}}]);handled++;}catch(e){if(!e.conflict)throw e;}
 }return handled;}
 function schedule(students){let queued=0;const day=today();for(const student of students){
 const saved=store.get('planningStudents/'+student.id+'/application/main');if(!saved.exists)continue;const data=JSON.parse(saved.data.json),p=data.profile||{};
 const markerPath='planningAutomation/'+student.id,marker=store.get(markerPath),fingerprint=hash(JSON.stringify([day,p,data.exams]));if(marker.data?.fingerprint===fingerprint)continue;
 const notification=root.NotificationWorkflow.create();notification.sweep(p,day);
 for(const m of notification.snapshot())queued+=queue(student.id,'scheduled:'+m.id,[m]);
 const exams=data.exams;if(exams?.SAT?.future&&exams?.ACT?.future){
 const e=root.ExamWorkflow.create({referenceUrl:ref=>portalUrl+'?student='+encodeURIComponent(student.id)+'#tests/'+ref});e.update(exams,{SAT:{future:Array(5).fill('')},ACT:{future:Array(5).fill('')}},student.data.name||student.id,day);e.sweep(day,student.data.name||student.id);
 const state=e.snapshot();for(const m of state.outbox)queued+=queue(student.id,'exam:'+m.reference+':'+state.reminders[m.reference].testDateISO,[m]);
 }
 store.commit([{path:markerPath,...(marker.exists?{version:marker.version}:{create:true}),data:{fingerprint,checkedAt:stamp()}}]);
 }return queued;}
 function deliver(){guard();if(!sendEnabled)return {sent:0,mode:'preview',remaining:mail.quota()};let sent=0;const quota=Math.max(0,mail.quota());
 for(const job of store.pending('planningMail',Math.min(25,quota))){if(sent>=quota)break;const d=job.data;
 if(/^exam:|^scheduled:bf:/.test(d.source||'')){
 const current=store.get('planningStudents/'+d.studentId+'/application/main');let applicable=current.exists;
 if(applicable){const state=JSON.parse(current.data.json),exam=/^exam:(J[0-9]+):(\d{4}-\d{2}-\d{2})$/.exec(d.source),bf=/^scheduled:bf:(PRIMARY|SECONDARY|FINAL):(\d{4}-\d{2}-\d{2})/.exec(d.source);
 if(exam){const n=Number(exam[1].slice(1)),type=n<10?'SAT':'ACT',index=n-(type==='SAT'?2:36);applicable=state.exams?.[type]?.future[index]===exam[2];}
 if(bf){const p=state.profile||{},field={PRIMARY:'F62',SECONDARY:'F63',FINAL:'F64'}[bf[1]];applicable=String(p.B5).toUpperCase()==='FLORIDA'&&p.B62==='ACTIVE'&&p.B63!=='BF APP SUBMITTED'&&p[field]===bf[2];}}
 if(!applicable){store.commit([{path:job.path,version:job.version,data:{...d,status:'cancelled',cancelReason:'The application no longer requires this reminder.'}}]);continue;}
 }
 if(!valid(d)){store.commit([{path:job.path,version:job.version,data:{...d,status:'invalid',lastError:'Invalid recipient or message'}}]);continue;}
 try{store.commit([{path:job.path,version:job.version,data:{...d,status:'sending',attemptedAt:stamp()}}]);}catch(e){if(e.conflict)continue;throw e;}
 // MailApp provides no idempotency key. Once sending begins, an uncertain outcome is never automatically retried.
 try{mail.send({to:d.to,subject:d.subject,body:d.body,name:'A+ Skills College Planning',replyTo:sender});sent++;const claimed=store.get(job.path);store.commit([{path:job.path,version:claimed.version,data:{...claimed.data,status:'sent',sentAt:stamp()}}]);}
 catch(e){try{const claimed=store.get(job.path);store.commit([{path:job.path,version:claimed.version,data:{...claimed.data,status:'needsReview',lastError:String(e.message||e).slice(0,400),reviewReason:'Sending may have succeeded. Check Sent mail before retrying.'}}]);}catch(_){/* A retained sending record also blocks automatic resend. */}}
 }
 return {sent,mode:'enabled',remaining:mail.quota()};
 }
 function recoverUncertain(){let count=0;for(const job of store.pending('planningMail',25,'sending')){if(now()-new Date(job.data.attemptedAt)<10*60*1000)continue;try{store.commit([{path:job.path,version:job.version,data:{...job.data,status:'needsReview',reviewReason:'Interrupted send. Check Sent mail before retrying.'}}]);count++;}catch(e){if(!e.conflict)throw e;}}return count;}
 return {guard,queue,processEvents,schedule,deliver,recoverUncertain};
}
root.APlusAutomation={create};if(typeof module!=='undefined')module.exports=root.APlusAutomation;
})(globalThis);
