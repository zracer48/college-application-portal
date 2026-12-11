// A+ Skills Build 76 — standalone project. Paste this file once into Code.gs.

// ----- Notifications.gs -----
(function(root){'use strict';
function STP_buildBrightFuturesReminderTemplate_(tierType, cycleYear) {
  const deadlineLabel = `August 31, ${cycleYear}`;

  if (tierType === 'PRIMARY') {
    return {
      subject: `FIRST REMINDER FROM A+ SKILLS: FL Bright Futures Application – ${deadlineLabel} Deadline`,
      body:
        `Dear Student and Parent(s),\n\n` +
        `You are receiving this automated notification as a FIRST REMINDER that the deadline to submit your Florida Bright Futures Application (Florida Financial Aid Application – FFAA) is ${deadlineLabel}, following your senior year graduation.\n\n` +
        `If you have not already done so, please complete and submit your Bright Futures Application as soon as possible to avoid missing the deadline. Please also note that there are no remaining eligible SAT/ACT testing dates to meet or improve your Bright Futures scholarship eligibility.\n\n` +
        `If you have not yet submitted your application:\n` +
        `(1) Please complete and submit your application through the Florida Office of Student Financial Assistance (OSFA).\n` +
        `(2) Contact our office as soon as possible if you require any assistance with finding, accessing, completing, and/or submitting your application.\n\n` +
        `If you have already submitted your application:\n` +
        `(1) Please notify your A+ Skills College Team so that we can update your application status to complete and discontinue future Bright Futures application reminders.\n\n` +
        `If you have any questions, need assistance completing your application, or would like to request that these notifications be disabled, please contact your A+ Skills College Team.\n\n` +
        `Best regards,\n` +
        `A+ Skills College Team\n` +
        `collegeapps@aplusskills.net\n` +
        `239-778-1529 (texts accepted)\n\n` +
        `This is an automated reminder based on your current application status in our records.`
    };
  }

  if (tierType === 'SECONDARY') {
    return {
      subject: `SECOND REMINDER FROM A+ SKILLS: FL Bright Futures Application – ${deadlineLabel} Deadline`,
      body:
        `Dear Student and Parent(s),\n\n` +
        `You are receiving this automated notification as your SECOND REMINDER that the deadline to submit your Florida Bright Futures Application (Florida Financial Aid Application – FFAA) is ${deadlineLabel}, following your senior year graduation. This deadline is only 31 days away.\n\n` +
        `If you have not already done so, please complete and submit your Bright Futures Application as soon as possible to avoid missing this critical deadline. Please also note that there are no remaining eligible SAT/ACT testing dates to meet or improve your Bright Futures scholarship eligibility.\n\n` +
        `If you have not yet submitted your application:\n` +
        `(1) Please complete and submit your application immediately through the Florida Office of Student Financial Assistance (OSFA).\n` +
        `(2) Contact our office as soon as possible if you require any assistance with finding, accessing, completing, and/or submitting your application.\n\n` +
        `If you have already submitted your application:\n` +
        `(1) Please notify your A+ Skills College Team so that we can update your application status to complete and discontinue future Bright Futures application reminders.\n\n` +
        `If you have any questions, need assistance completing your application, or would like to request that these notifications be disabled, please contact your A+ Skills College Team.\n\n` +
        `Best regards,\n` +
        `Your A+ Skills College Team\n` +
        `collegeapps@aplusskills.net\n` +
        `239-778-1529 (texts accepted)\n\n` +
        `This is an automated reminder based on your current application status in our records.`
    };
  }

  // FINAL (Third and Final Notification)
  return {
    subject: `THIRD & FINAL REMINDER FROM A+ SKILLS: FL Bright Futures Application – ${deadlineLabel} Deadline In 16 Days`,
    body:
      `Dear Student and Parent(s),\n\n` +
      `You are receiving this automated notification as your THIRD AND FINAL REMINDER that the deadline to submit your Florida Bright Futures Application (Florida Financial Aid Application – FFAA) is ${deadlineLabel}, following your senior year graduation. This deadline is only 16 days away.\n\n` +
      `If you have not already done so, please complete and submit your Bright Futures Application immediately to avoid missing this critical deadline. Please also note that there are no remaining eligible SAT/ACT testing dates to meet or improve your Bright Futures scholarship eligibility.\n\n` +
      `***IMPORTANT – CONSEQUENCES OF MISSING THE DEADLINE***\n` +
      `(1) Failure to submit your Bright Futures Application by the August 31 deadline will result in the forfeiture of your opportunity to receive the Florida Bright Futures Scholarship through the standard application process, regardless of whether you have met all academic, testing, and volunteer or paid work hour requirements.\n\n` +
      `(2) You cannot simply apply during a future academic year or after beginning college. Exceptions to the state's application deadline are extremely limited and should not be relied upon. Missing this deadline could permanently eliminate your opportunity to receive Bright Futures funding throughout your undergraduate education.\n\n` +
      `If you have not yet submitted your application:\n` +
      `(1) Please complete and submit your application immediately through the Florida Office of Student Financial Assistance (OSFA).\n` +
      `(2) Contact our office IMMEDIATELY if you require any assistance with finding, accessing, completing, and/or submitting your application.\n\n` +
      `If you have already submitted your application:\n` +
      `(1) Please notify your A+ Skills College Team so that we can update your application status to complete and discontinue future Bright Futures application reminders.\n\n` +
      `*****Again, please do not delay this action item any further. This is your third and final scheduled reminder from A+ Skills regarding the Bright Futures Application deadline.*****\n\n` +
      `A FINAL MESSAGE FROM YOUR A+ SKILLS COLLEGE TEAM\n` +
      `As many of you begin your first semester of college this week or within the next two weeks, we want to take a moment to wish you the very best of luck as you embark on this exciting new chapter of your lives!\n\n` +
      `It has been a privilege to be a part of your educational journey, and we are incredibly excited to see what the future holds for each of you. Please keep in touch and let us know how your college experience is going. We always love hearing from our former students, celebrating your accomplishments, and catching up with you both personally and professionally.\n\n` +
      `Remember, your relationship with A+ Skills does not have to end with your high school graduation or college acceptance. Our team is always here to support you throughout your undergraduate education and beyond, whether you need assistance with undergraduate coursework, academic planning, internship applications, résumé development, graduate or professional school admissions, career planning, or other academic and professional endeavors.\n\n` +
      `Even if you do not need our services, please never hesitate to reach out simply to say hello and share what you have been up to. Hearing about your experiences, accomplishments, and personal growth is one of the most rewarding aspects of what we do!\n\n` +
      `Best of luck as you begin your college journey! We are confident that you are going to love college, accomplish great things, and have an incredible experience. Make the most of every opportunity, enjoy the journey, and know that your A+ Skills Team will always be cheering you on!\n\n` +
      `Warmest wishes,\n` +
      `Your A+ Skills College Team\n` +
      `collegeapps@aplusskills.net\n` +
      `239-778-1529 (texts accepted)\n\n` +
      `This is an automated reminder based on your current application status in our records.`
  };
}

function statusTemplate(studentName,statusLabel,cycleYear){
  let subject = '';
  let body = '';

  if (statusLabel === 'BF APP SUBMITTED') {
    subject = `CONFIRMED FROM A+ SKILLS: ${studentName} – FL Bright Futures Application Submitted (${cycleYear} Cycle)`;
    body =
      `Dear Student and Parent(s),\n\n` +
      `This email confirms that ${studentName}'s Florida Bright Futures Application (Florida Financial Aid Application – FFAA) status has been updated to: BF APP SUBMITTED.\n\n` +
      `All future automated Bright Futures application reminder emails for the August 31, ${cycleYear} deadline have been discontinued.\n\n` +
      `If you have any questions regarding your Bright Futures eligibility or scholarship status, please contact your A+ Skills College Team.\n\n` +
      `Best regards,\n` +
      `A+ Skills College Team\n` +
      `collegeapps@aplusskills.net\n` +
      `239-778-1529 (texts accepted)`;
  } else {
    subject = `ACTION NEEDED FROM A+ SKILLS: ${studentName} – FL Bright Futures Application (August 31, ${cycleYear} Deadline)`;
    body =
      `Dear Student and Parent(s),\n\n` +
      `This is a notification from your A+ Skills College Team that ${studentName}'s Florida Bright Futures Application (Florida Financial Aid Application – FFAA) has not yet been started or submitted.\n\n` +
      `Deadline is August 31, ${cycleYear}. Failure to submit the Bright Futures application by this deadline will result in forfeiting your opportunity to receive the Florida Bright Futures Scholarship in the future.\n\n` +
      `Please complete and submit your application through the Florida Office of Student Financial Assistance (OSFA), or contact our office if you require assistance.\n\n` +
      `Best regards,\n` +
      `A+ Skills College Team\n` +
      `collegeapps@aplusskills.net\n` +
      `239-778-1529 (texts accepted)`;
  }

return {subject,body};}
const norm=v=>String(v??'').trim().toUpperCase();
const recipients=p=>[...new Set([p.B8,p.B23,p.F23,'collegeapps@aplusskills.net'].map(v=>String(v??'').trim().toLowerCase()).filter(v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)))];
function create(){const records=[],seen=new Set(),cursors={};
function add(key,to,subject,body,source){to=String(to??'').trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)||seen.has(key+'|'+to))return;seen.add(key+'|'+to);records.push({id:key+'|'+to,to,subject,body,source,status:'SIMULATED',createdAt:new Date().toISOString()});}
function collect(source,items){for(let i=cursors[source]||0;i<items.length;i++){const m=items[i];add(source+':'+i,m.to,m.subject,m.body,source);}cursors[source]=items.length;}
function profile(items,p,student,today){for(let i=cursors.profile||0;i<items.length;i++){const m=items[i];if(!m.kind)continue;let t;if(m.kind==='bright-futures-status')t=statusTemplate(student,m.status,cycle(today));else if(m.kind==='voter-confirmation'){const row=m.reference.slice(1),title=row==='30'?'Parent 1: Mother':'Parent 2: Father',assignment=`Florida Residency - Registered Voter Confirmation (${title})`;t=m.status==='YES'?{subject:`${student} - ${assignment} - YES`,body:`${student} confirmed "${title}" IS a registered Florida voter (Student Profile B${row}).`}:{subject:`${assignment} - NO`,body:`Action Needed: "${title}" is currently marked as NOT a registered Florida voter on Student Profile (B${row}). Please complete Florida voter registration or contact Elena/Addam with residency documentation.`};}if(t)for(const to of m.recipients)add('profile:'+i,to==='Elena'?'elena@aplusskills.net':to,t.subject,t.body,'profile');}cursors.profile=items.length;}
function sweep(p,today){if(!/^\d{4}-\d{2}-\d{2}$/.test(today)||norm(p.B5)!=='FLORIDA'||norm(p.B62)!=='ACTIVE'||norm(p.B63)==='BF APP SUBMITTED')return;for(const [field,tier] of [['F62','PRIMARY'],['F63','SECONDARY'],['F64','FINAL']])if(p[field]===today){const year=cycle(today),t=STP_buildBrightFuturesReminderTemplate_(tier,year),days=Math.round((Date.parse(year+'-08-31')-Date.parse(today))/86400000);t.subject=t.subject.replace('In 16 Days','In '+days+' Days');t.body=t.body.replace(/only (31|16) days away/g,'only '+days+' days away');for(const to of recipients(p))add('bf:'+tier+':'+today,to,t.subject,t.body,'bright-futures');}}
return {hydrate(saved={}){records.splice(0,records.length,...(saved.records||[]));seen.clear();for(const k of saved.seen||[])seen.add(k);for(const k of Object.keys(cursors))delete cursors[k];Object.assign(cursors,saved.cursors||{});},exportState:()=>JSON.parse(JSON.stringify({records,seen:[...seen],cursors})),collect,profile,sweep,snapshot:()=>JSON.parse(JSON.stringify(records))};}
function cycle(today){return +today.slice(0,4)+(+today.slice(5,7)>=9?1:0)}
root.NotificationWorkflow={create,cycle};if(typeof module!=='undefined')module.exports=root.NotificationWorkflow;})(globalThis);


// ----- ExamWorkflow.gs -----
(function(root){'use strict';
const valid=v=>{if(!/^\d{4}-\d{2}-\d{2}$/.test(v||''))return false;const d=new Date(v+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===v};
const plus=(v,n)=>{const d=new Date(v+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
const fmt=v=>v.slice(5,7)+'/'+v.slice(8,10)+'/'+v.slice(0,4);
function create({referenceUrl}={}){const reminders={},tasks={},outbox=[];function update(exams,previous,student,today){for(const type of ['SAT','ACT'])for(let i=0;i<5;i++){const ref='J'+(i+(type==='SAT'?2:36)),v=exams[type].future[i],old=previous[type].future[i],label='Test '+(i+1)+' Date';if(v!==old){delete reminders[ref];for(const center of ['addam','elena'])delete tasks[center+ref];if(valid(v)){for(const center of ['addam','elena'])tasks[center+ref]={center,student, college:type+' Testing',category:type+' Future Test Date',date:today,assignment:`${type} Date Added - ${label} (${fmt(v)})`,notes:`Test Date: ${fmt(v)} | 10-day score follow-up email scheduled for ${fmt(plus(v,10))}`,reference:'tests',refLabel:type+' - '+ref,status:'❌'};}}if(!valid(v)){delete reminders[ref];continue}if(!reminders[ref]||reminders[ref].testDateISO!==v)reminders[ref]={ref,examType:type,slotLabel:label,testDateISO:v,targetSendISO:plus(v,10),sent:false};}}
function sweep(today,student){if(!valid(today))throw Error('Invalid sweep date');for(const r of Object.values(reminders)){if(r.sent||today<r.targetSendISO)continue;const date=fmt(r.testDateISO);for(const to of ['collegeapps@aplusskills.net','elena@aplusskills.net'])outbox.push({to,subject:`${student} - ${r.examType} Score Follow-Up (10 Days Post-Test: ${date})`,body:`Hello,\n\nThis is an automated 10-day post-test follow-up reminder for ${student}.\n\n• Exam Type: ${r.examType}\n• Test Slot: ${r.slotLabel}\n• Entered Test Date: ${date}\n\nIt has been 10 days since ${student}'s scheduled ${r.examType} test date. Please check for score availability and update the SAT/ACT Profile tab accordingly.`+(referenceUrl?'\n\nWorkbook Link: '+referenceUrl(r.ref):''),reference:r.ref,simulated:true});r.sent=true;r.sentOnISO=today;}}
function restore(id,t){if(tasks[id])return false;tasks[id]=JSON.parse(JSON.stringify(t));return true;}
function discard(id){if(!tasks[id])return false;delete tasks[id];return true;}
return {hydrate(saved={},demo={}){for(const k of Object.keys(tasks))delete tasks[k];Object.assign(tasks,JSON.parse(JSON.stringify(saved.tasks||{})));outbox.splice(0,outbox.length,...(saved.outbox||[]));for(const k of Object.keys(reminders))delete reminders[k];Object.assign(reminders,JSON.parse(JSON.stringify(saved.reminders||{})));for(const t of Object.values(tasks)){if(t.local&&demo[t.center]){const row=demo[t.center].find(r=>JSON.stringify(r.slice(0,6))===JSON.stringify(t.local.slice(0,6)));if(row)t.local=row;}}},discard,restore,update,sweep,snapshot:()=>JSON.parse(JSON.stringify({reminders,tasks,outbox}))}}
root.ExamWorkflow={create,valid,plus};if(typeof module!=='undefined')module.exports=root.ExamWorkflow;
})(globalThis);


// ----- AutomationCore.gs -----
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


// ----- FirestoreStore.gs -----
/* Uses the authorized Workspace user's OAuth token; no service-account key or web app endpoint. */
function planningFirestoreStore_(){
 const project=PropertiesService.getScriptProperties().getProperty('FIREBASE_PROJECT_ID');if(!/^[a-z][a-z0-9-]+$/.test(project||''))throw Error('Set FIREBASE_PROJECT_ID in Script Properties.');
 const base='https://firestore.googleapis.com/v1/projects/'+project+'/databases/(default)/documents';
 function request(url,method,body){const r=UrlFetchApp.fetch(url,{method:method||'get',headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()},contentType:'application/json',...(body?{payload:JSON.stringify(body)}:{}),muteHttpExceptions:true});const status=r.getResponseCode();let data;try{data=JSON.parse(r.getContentText());}catch{throw Error('Unexpected Firestore response.');}if(status===404)return null;if(status<200||status>=300){const e=Error('Firestore '+status+': '+(data.error?.message||'Request failed'));e.conflict=[409,412].includes(status)||['ABORTED','FAILED_PRECONDITION','ALREADY_EXISTS'].includes(data.error?.status);throw e;}return data;}
 function decode(v){if('nullValue'in v)return null;if('stringValue'in v)return v.stringValue;if('booleanValue'in v)return v.booleanValue;if('integerValue'in v)return Number(v.integerValue);if('doubleValue'in v)return v.doubleValue;if('timestampValue'in v)return v.timestampValue;if('arrayValue'in v)return (v.arrayValue.values||[]).map(decode);if('mapValue'in v)return map(v.mapValue.fields||{});throw Error('Unsupported Firestore value.');}
 function map(fields){return Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,decode(v)]));}
 function encode(v){if(v===null)return {nullValue:null};if(typeof v==='string')return {stringValue:v};if(typeof v==='boolean')return {booleanValue:v};if(typeof v==='number')return Number.isInteger(v)?{integerValue:String(v)}:{doubleValue:v};if(Array.isArray(v))return {arrayValue:{values:v.map(encode)}};return {mapValue:{fields:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,encode(x)]))}};}
 function doc(d){const path=d.name.split('/documents/')[1];return {exists:true,path,id:path.split('/').pop(),version:d.updateTime,data:map(d.fields||{})};}
 function get(path){const d=request(base+'/'+path);return d?doc(d):{exists:false,path,data:null};}
 function commit(writes){if(!writes.length)return;return request(base+':commit','post',{writes:writes.map(w=>({update:{name:base.slice('https://firestore.googleapis.com/v1/'.length)+'/'+w.path,fields:Object.fromEntries(Object.entries(w.data).map(([k,v])=>[k,encode(v)]))},currentDocument:w.create?{exists:false}:{updateTime:w.version}}))});}
 function pending(name,limit,status='pending'){if(limit<=0)return [];return (request(base+':runQuery','post',{structuredQuery:{from:[{collectionId:name}],where:{fieldFilter:{field:{fieldPath:'status'},op:'EQUAL',value:{stringValue:status}}},limit}})||[]).filter(r=>r.document).map(r=>doc(r.document));}
 function students(token){const result=request(base+'/planningStudents?pageSize=25'+(token?'&pageToken='+encodeURIComponent(token):''));return {items:(result.documents||[]).map(doc),next:result.nextPageToken||''};}
 return {get,commit,pending,students};
}


// ----- Setup.gs -----
/* Standalone Apps Script project owned by collegeapps@aplusskills.net. No Google Sheet. */
function configurePlanningAutomation(){
 planningSenderGuard_();const p=PropertiesService.getScriptProperties();
 if(!p.getProperty('FIREBASE_PROJECT_ID'))p.setProperty('FIREBASE_PROJECT_ID','college-application-program');
 if(!p.getProperty('SEND_ENABLED'))p.setProperty('SEND_ENABLED','false');
 console.log('Configuration saved in preview mode. Set PORTAL_URL to the full /application/index.html URL in Script Properties.');
}
function planningSenderGuard_(){if(Session.getEffectiveUser().getEmail().toLowerCase()!=='collegeapps@aplusskills.net')throw Error('Sign in as collegeapps@aplusskills.net before authorizing or running this project.');}
function planningCore_(store){const p=PropertiesService.getScriptProperties(),url=p.getProperty('PORTAL_URL');if(!/^https:\/\/[^?#]+\/application\/index\.html$/.test(url||''))throw Error('Set PORTAL_URL to the full HTTPS application/index.html address, without a query or fragment.');return APlusAutomation.create({store,portalUrl:url,account:()=>Session.getEffectiveUser().getEmail(),sendEnabled:p.getProperty('SEND_ENABLED')==='true',hash:value=>Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,value,Utilities.Charset.UTF_8).map(b=>('0'+(b&255).toString(16)).slice(-2)).join(''),mail:{quota:()=>MailApp.getRemainingDailyQuota(),send:m=>MailApp.sendEmail(m)}});}
function verifyPlanningConnection(){planningSenderGuard_();const store=planningFirestoreStore_(),page=store.students('');planningCore_(store).guard();console.log(JSON.stringify({sender:Session.getEffectiveUser().getEmail(),firstPageStudents:page.items.length,remainingRecipients:MailApp.getRemainingDailyQuota(),sendingEnabled:PropertiesService.getScriptProperties().getProperty('SEND_ENABLED')==='true'}));}
function installPlanningTrigger(){planningSenderGuard_();verifyPlanningConnection();for(const t of ScriptApp.getProjectTriggers())if(t.getHandlerFunction()==='runPlanningAutomation')ScriptApp.deleteTrigger(t);ScriptApp.newTrigger('runPlanningAutomation').timeBased().everyMinutes(5).create();console.log('Installed one five-minute trigger. No spreadsheet is required.');}
function runPlanningAutomation(){planningSenderGuard_();const lock=LockService.getScriptLock();if(!lock.tryLock(1000))return;try{const store=planningFirestoreStore_(),core=planningCore_(store),p=PropertiesService.getScriptProperties();core.guard();const processed=core.processEvents();let page;try{page=store.students(p.getProperty('STUDENT_SCAN_CURSOR')||'');}catch(e){p.deleteProperty('STUDENT_SCAN_CURSOR');throw e;}const scheduled=core.schedule(page.items);p.setProperty('STUDENT_SCAN_CURSOR',page.next);const review=core.recoverUncertain(),delivery=core.deliver();console.log(JSON.stringify({processed,scheduled,review,...delivery}));}finally{lock.releaseLock();}}
function sendPlanningSetupTest(){planningSenderGuard_();if(PropertiesService.getScriptProperties().getProperty('SEND_ENABLED')!=='true')throw Error('Set SEND_ENABLED=true only when ready to send the setup test.');MailApp.sendEmail({to:'collegeapps@aplusskills.net',subject:'A+ Skills application email setup test',body:'This test was sent by your standalone application automation project. Verify the From address is collegeapps@aplusskills.net.',name:'A+ Skills College Planning',replyTo:'collegeapps@aplusskills.net'});}
