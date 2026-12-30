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
return {hydrate(saved={}){records.splice(0,records.length,...(saved.records||[]));seen.clear();for(const k of saved.seen||[])seen.add(k);for(const k of Object.keys(cursors))delete cursors[k];Object.assign(cursors,saved.cursors||{});},exportState:()=>JSON.parse(JSON.stringify({records,seen:[...seen],cursors})),taskMail:add,collect,profile,sweep,snapshot:()=>JSON.parse(JSON.stringify(records))};}
function cycle(today){return +today.slice(0,4)+(+today.slice(5,7)>=9?1:0)}
root.NotificationWorkflow={create,cycle};if(typeof module!=='undefined')module.exports=root.NotificationWorkflow;})(globalThis);
