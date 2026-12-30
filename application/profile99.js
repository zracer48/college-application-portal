'use strict';
const Profile99=(()=>{
 const chart={"sat": [[null, null, null], ["PSAT 8/9", "PSAT 10 / PSAT", "SAT"], ["240–1440", "320–1520", "400–1600"], ["240–310", "—", "—"], ["320–390", "320–390", "—"], ["400–590", "400–590", "400–590"], ["600–790", "600–790", "600–790"], ["800–990", "800–990", "800–990"], ["1000–1190", "1000–1190", "1000–1190"], ["1200–1390", "1200–1390", "1200–1390"], ["1400–1440", "1400–1440", "1400–1440"], ["—", "1450–1520", "1450–1520"], ["—", "—", "1530–1600"], ["120–720", "160–760", "200–800"], ["120–150", "—", "—"], ["160–190", "160–190", "—"], ["200–390", "200–390", "200–390"], ["400–590", "400–590", "400–590"], ["600–720", "600–720", "600–720"], ["—", "730–760", "730–760"], ["—", "—", "770–800"], ["120–720", "160–760", "200–800"], ["120–150", "—", "—"], ["160–190", "160–190", "—"], ["200–390", "200–390", "200–390"], ["400–590", "400–590", "400–590"], ["600–720", "600–720", "600–720"], ["—", "730–760", "730–760"], ["—", "—", "770–800"]], "act": [[1, "1–3", "2–8", "1–4", "3–9", "4–9", null, "1–4", "2–7", "1–4", "2–8", "3–8"], [2, "1–4", "3–9", "1–5", "4–10", "4–10", null, "2–5", "3–8", "2–5", "3–9", "4–9"], [3, "1–5", "4–10", "2–6", "4–11", "5–11", null, "3–6", "4–9", "3–6", "4–10", "5–10"], [4, "2–6", "5–11", "3–7", "5–11", "6–11", null, "4–7", "5–10", "4–7", "5–10", "6–11"], [5, "4–8", "6–12", "4–8", "6–12", "7–12", null, "5–8", "6–11", "4–8", "6–11", "6–11"], [6, "5–9", "7–13", "5–10", "7–13", "8–13", null, "6–9", "7–12", "5–9", "6–12", "7–12"], [7, "6–10", "8–14", "6–11", "8–14", "9–14", null, "7–10", "7–13", "6–10", "7–13", "8–13"], [8, "7–11", "9–15", "7–12", "8–15", "9–15", null, "8–11", "8–13", "7–11", "8–14", "9–14"], [9, "8–12", "10–16", "8–13", "9–15", "10–16", null, "9–12", "9–14", "8–12", "9–14", "10–15"], [10, "9–13", "11–17", "9–14", "10–16", "11–16", null, "10–13", "10–15", "9–13", "10–15", "11–16"], [11, "10–14", "12–18", "10–15", "11–17", "12–17", null, "11–14", "11–16", "10–14", "10–16", "11–16"], [12, "11–15", "13–18", "11–16", "12–18", "13–18", null, "12–15", "12–17", "11–15", "11–17", "12–17"], [13, "12–16", "14–19", "12–17", "12–19", "14–19", null, "13–16", "13–18", "12–16", "12–18", "13–18"], [14, "14–18", "15–20", "13–18", "13–19", "14–20", null, "14–17", "14–19", "13–17", "13–18", "14–19"], [15, "15–19", "16–21", "14–19", "14–20", "15–21", null, "15–18", "15–20", "14–18", "13–19", "15–20"], [16, "16–20", "16–22", "15–20", "15–21", "16–21", null, "16–19", "16–21", "15–19", "14–20", "15–20"], [17, "17–21", "17–23", "16–21", "16–22", "17–22", null, "17–20", "17–22", "16–20", "15–21", "16–21"], [18, "18–22", "18–24", "17–22", "16–23", "18–23", null, "18–21", "18–23", "17–21", "16–22", "17–22"], [19, "19–23", "19–25", "18–23", "17–23", "19–24", null, "19–22", "19–24", "18–22", "17–22", "18–23"], [20, "20–24", "20–26", "19–24", "18–24", "20–25", null, "20–23", "20–25", "19–23", "17–23", "19–24"], [21, "21–25", "21–27", "20–25", "19–25", "20–26", null, "21–24", "20–25", "20–24", "18–24", "19–24"], [22, "22–26", "22–28", "21–26", "20–26", "21–27", null, "22–25", "21–26", "21–25", "19–25", "20–25"], [23, "23–27", "23–29", "22–27", "20–27", "22–27", null, "23–26", "22–27", "22–26", "20–25", "21–26"], [24, "25–29", "24–30", "23–28", "21–27", "23–28", null, "24–27", "23–28", "23–27", "21–26", "22–27"], [25, "26–30", "25–31", "24–29", "22–28", "24–29", null, "25–28", "24–29", "24–28", "21–27", "23–28"], [26, "27–31", "26–32", "25–30", "23–29", "25–30", null, "26–29", "25–30", "25–29", "22–28", "23–28"], [27, "28–32", "27–33", "26–31", "24–30", "25–31", null, "27–30", "26–31", "26–30", "23–29", "24–29"], [28, "29–33", "28–34", "28–32", "24–31", "26–32", null, "28–31", "27–32", "27–31", "24–29", "25–30"], [29, "30–34", "29–35", "29–33", "25–31", "27–32", null, "29–32", "28–33", "28–32", "25–30", "26–31"], [30, "31–35", "30–36", "30–34", "26–32", "28–33", null, "30–33", "29–34", "29–33", "25–31", "27–32"], [31, "—", "—", "—", "—", "—", null, "31–34", "30–35", "30–34", "26–32", "27–32"], [32, "—", "—", "—", "—", "—", null, "32–35", "31–36", "31–35", "27–33", "28–33"], [33, "—", "—", "—", "—", "—", null, "33–36", "32–36", "32–36", "28–33", "29–34"], [34, "—", "—", "—", "—", "—", null, "34–36", "32–36", "33–36", "29–34", "30–35"], [35, "—", "—", "—", "—", "—", null, "35–36", "33–36", "34–36", "29–35", "31–36"]], "notes": ["PSAT 8/9 Exam Note: Not all students take the PSAT 8/9. If no score is available, this section will remain blank. This will not negatively impact the test preparation or college admissions process.\n\nScoring Note: The PSAT and SAT use vertically aligned scoring scales. These equivalencies represent estimated current performance, not predicted future SAT scores. The maximum PSAT 8/9 score is 1440, while the maximum SAT score is 1600. The ranges are organizational groupings, not officially published conversion bands.", "PSAT and PSAT 10 Exams Note: The PSAT 10 and PSAT/NMSQT are separate assessments that use the same scoring scale and question banks for sophomore and junior students. Both represent a true PSAT score.\n\nScoring Note: The PSAT and SAT use vertically aligned scoring scales. These equivalencies represent estimated current performance, not predicted future SAT scores. The maximum PSAT/NMSQT and PSAT 10 score is 1520, while the maximum SAT score is 1600. The ranges are organizational groupings, not officially published conversion bands.", "PreACT 8/9 Exam Note: Not all students take the PreACT 8/9. If no score is available, this section will remain blank. This will not negatively impact the test preparation or college admissions process.\n\nScoring Note: The PreACT equivalencies represent estimated current performance, not predicted future ACT scores. The maximum PreACT 8/9 score is 30, while the maximum ACT score is 36. The ranges are organizational groupings, not officially published conversion bands.", "PreACT 10 Exam Note: The PreACT 10 more accurately reflects true score comparisons to the official ACT Exam for college admissions purposes.\n\nScoring Note: The PreACT 10 and ACT use vertically aligned scoring scales. These equivalencies represent estimated current performance, not predicted future ACT scores. The maximum PreACT 10  score is 35, while the maximum ACT score is 36. The ranges are organizational groupings, not officially published conversion bands.", "DSAT Diagnostic Exam Note: This is an unofficial, non-reported practice exam administered before SAT preparation begins. Students are encouraged to complete a diagnostic exam, even if they have previously taken the PSAT, unless they have PSAT scores from October of their junior year. The “D” in DSAT stands for “Digital,” as the standard SAT is now administered digitally.\n\nScoring Note: All A+ Skills DSAT Diagnostic Exams are designed to mirror the format, content, and scoring scale of the official College Board SAT, with a maximum possible score of 1600. Diagnostic scores reflect a student's current performance and do not guarantee future official exam scores. Results are used by the A+ Skills College Team to identify strengths and areas for improvement and develop a customized test preparation curriculum tailored to each student's individual needs."]};
 const internal={};
 const names={student:'Student',parent:'Parent',addam:'Addam',elena:'Elena'};
 const waiver='profile/W3';
 const family=['student','parent'];
 const extra=()=>profileValues.diagnostics||{};
 const student=()=>[profileValues.B3,profileValues.B2].filter(Boolean).join(' ')||window.PortalConnection?.studentName||'Student';
 const nonFL=()=>!!String(profileValues.B5||'').trim()&&!['FLORIDA','FL'].includes(profileValues.B5.trim().toUpperCase());
 function mail(id,who,t){
  const targets=who==='family'?[profileValues.B8,profileValues.B23,profileValues.F23]:[who+'@aplusskills.net'];
  const subject=(student()+' – '+t.assignment+' – Assigned').replace(/[\r\n]+/g,' ').slice(0,480);
  const details=[['College',t.college],['Category',t.category],['Date',t.date],['Notes',t.notes]].filter(([,v])=>v).map(([k,v])=>k+': '+v).join('\n');
  const destination=id.startsWith('waiver:')&&who==='family'?'Student and Parent Central Task Centers':names[t.center]+' Central Task Center';
  const body='A new assignment for '+student()+' was added to the '+destination+'.\n\n'+t.assignment+'\n'+details+'\n\nPlease open the A+ Skills portal to review this task. Please contact Elena or Addam if there are any questions.\n\nA+ Skills College Team\ncollegeapps@aplusskills.net';
  for(const to of targets)notificationWorkflow.taskMail(id,to,subject,body,'assignment')
 }
 function manual(main,center){
  const form=el('form',undefined,'new99'),toggle=el('button','Add task');
  toggle.type='button';form.hidden=true;main.append(toggle,form);
  const fields=['College','Category','Date','Assignment','Notes'].map((name,i)=>{
   const l=el('label',name),v=el(i===4?'textarea':'input');
   if(i===2){v.type='date';v.value=examToday()}
   v.required=i===3;v.maxLength=i===4?2500:300;
   l.append(v);form.append(l);return v
  });
  const cancel=el('button','Cancel'),send=el('button','Add task & notify');
  cancel.type='button';send.type='submit';
  toggle.onclick=()=>{toggle.hidden=true;form.hidden=false;fields[0].focus()};
  cancel.onclick=()=>{form.reset();form.hidden=true;toggle.hidden=false};
  form.append(el('p',family.includes(center)?'Notifies the student and both parent email addresses on file.':'Only '+names[center]+' will receive this assignment.'),send,cancel);
  form.onsubmit=e=>{
   e.preventDefault();if(role!=='staff'||send.disabled)return;
   const [college,category,date,assignment,notes]=fields.map(v=>v.value.trim());
   if(!assignment){fields[3].focus();return}
   if(family.includes(center)){
    const p=profileValues,missing=[p.B8,p.B23,p.F23].filter(v=>v&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()));
    if(missing.length||![p.B8,p.B23,p.F23].some(v=>v?.trim())){
     if(!confirm('Some or all family email addresses are missing or invalid. Add the task and notify only valid addresses?'))return
    }
   }
   send.disabled=true;
   const id=crypto.randomUUID(),reference=(family.includes(center)?'manual/':'staffManual/')+id;
   const t={center,college,category,date,assignment,notes,student:student(),reference};
   if(family.includes(center))demo[center].push([college,category,date,assignment,notes,reference,'❌']);
   else internal[reference]=t;
   mail('manual:'+id,family.includes(center)?'family':center,t);render()
  }
 }
 function check(){
  const p=profileValues,needed=nonFL()&&['YES','UNSURE'].includes(p.W1)&&p.W2==='YES'&&p.W3==='UNSURE';
  if(!needed){
   if(!internal.waiver&&!family.some(c=>demo[c].some(r=>r[5]===waiver)))return;
   delete internal.waiver;
   for(const c of family)for(let i=demo[c].length-1;i>=0;i--)if(demo[c][i][5]===waiver)demo[c].splice(i,1);
   const saved=familyWorkflow.snapshot();saved.tasks=saved.tasks.filter(t=>t.reference!==waiver);familyWorkflow.hydrate(saved);return
  }
  if(internal.waiver)return;
  const id=crypto.randomUUID(),t=internal.waiver={center:'addam',student:student(),college:'Florida public institutions',category:'Residency verification',assignment:'Confirm grandparent Florida residency for the tuition waiver',notes:'Confirm 12 consecutive months before August 1 of the college entry year. Update Question 3 in Student Profile.',date:examToday(),reference:waiver,event:id};
  for(const center of family)demo[center].push([t.college,t.category,t.date,t.assignment,t.notes,waiver,'❌']);
  mail('waiver:'+id,'family',{...t,center:'student'});mail('waiver:'+id,'addam',t)
 }
 function show(main){
  if(!nonFL())return;
  const box=el('section',undefined,'waiver99 panel');main.append(box);
  box.append(el('h2','NON-FLORIDA RESIDENTS: GRANDPARENT IN-STATE TUITION WAIVER FOR FLORIDA PUBLIC COLLEGES & UNIVERSITIES','band'));
  const p=profileValues;
  function ask(n,label){
   const k='W'+n,row=el('div',undefined,'q99'),l=el('label',n+'. '+label),v=p[k]||'';
   row.id='profile-'+k;l.htmlFor='field-'+k;
   const control=el(role==='staff'?'select':'strong',role==='staff'?undefined:v||'—');
   control.id=l.htmlFor;control.className='ans99 '+v;
   if(role==='staff'){
    for(const x of n===2?['','YES','NO']:['','YES','NO','UNSURE'])control.append(new Option(x||'— Select —',x));
    control.value=v;control.onchange=()=>{
     p[k]=control.value;
     if(n===1&&!['YES','UNSURE'].includes(p.W1))p.W2='';
     if(p.W2!=='YES')p.W3='';
     render()
    }
   }
   row.append(l,control);box.append(row);return v
  }
  let v=ask(1,'Do you plan on applying to one or more public colleges or universities in the State of Florida?');
  if(!v)return;
  if(v!=='NO'){
   v=ask(2,'Do you have a grandparent or a married pair of grandparents who permanently reside in Florida?');
   if(!v)return;
   if(v==='YES')v=ask(3,'Has your grandparent (or have your grandparents) maintained permanent residency in Florida for at least 12 consecutive months prior to August 1 of the year you begin college?')
  }
  if(!['YES','NO'].includes(v))return;
  const row=el('div',undefined,'q99');row.append(el('strong','Florida Grandparent In-State Tuition Waiver Eligibility (Public Florida State Colleges and Universities Only)'),el('strong',v==='YES'?'ELIGIBLE':'INELIGIBLE','ans99 '+v));box.append(row);
  box.append(el('p','Preliminary residency screening only. Confirm that your institution participates and check all admission, testing and waiver requirements with the university. Only the institution can approve a waiver.'));
  if(v==='YES'){
   const text=el('p',"To officially verify your eligibility, please upload the following proof of Florida residency documents for your qualifying grandparent (only one grandparent’s documentation is needed if your grandparents are married) to the ");
   text.append(el('strong','Document Upload Center')," located on your A+ Skills Portal’s main dashboard:");
   const ul=el('ul');for(const s of ['Florida Driver License','Florida Vehicle Registration','Florida Voter Registration (if registered to vote)'])ul.append(el('li',s));box.append(text,ul)
  }
 }
 const specs=[['PSAT 8/9',120,720],['PSAT / PSAT 10',160,760],['PreACT 8/9',1,30],['PreACT 10',1,35],['A+ DSAT Diagnostic',200,800],['A+ EACT Diagnostic',1,36]];
 function equivalent(i,j,v){
  if(v==null)return '';
  if(i>=4)return String(v);
  if(i>=2)return chart.act[v-1][(i===2?1:7)+j];
  const [start,end]=[[3,13],[14,21],[22,29]][j];
  return chart.sat.slice(start,end).find(r=>{const [lo,hi]=r[i].split('–').map(Number);return lo<=v&&v<=hi})?.[2]||'—'
 }
 function diagnostics(main){
  const panel=el('section',undefined,'diag99');main.append(panel);
  panel.append(el('p','Equivalencies are estimates from the A+ Skills charts. A dash means no equivalent is listed. Scores here do not affect official superscores or Bright Futures.','muted'));
  if(role==='staff')panel.append(el('p','Annual review • Confirm the maximum scores and equivalency tables for all six exams each year before entering new results.','review99'));
  let grid;
  specs.forEach(([name,min,max],i)=>{
   if(i%2===0){
    grid=el('div',undefined,'grid99');panel.append(el('h2',['PSAT EXAM SCORES','PRE-ACT EXAM SCORES','A+ SKILLS DIAGNOSTIC EXAM SCORES [PRE-TEST PREP]'][i/2],'band99 c'+i),grid)
   }
   const card=el('article'),table=el('table'),sat=max>36;
   grid.append(card);card.append(el('h3',name+' Exam Scores'),table);
   const row=(a,b,c,cls='')=>{
    const tr=table.insertRow();tr.className=cls;
    for(const x of [a,b,c]){const td=tr.insertCell();td.append(String(x)===x||typeof x==='number'?String(x):x)}
    return tr
   };
   row('Score',name,sat?'DSAT equivalency':'EACT equivalency','labels99');
   row('Maximum Possible Score',sat?2*max:max,sat?1600:36,'max99');
   const composite=row('Student Composite Score','','','total99');
   const labels=sat?['Reading','Math']:['English','Math','Reading','Science'];
   const vals=labels.map((s,j)=>{
    const k='d'+i+'s'+j,v=extra()[k]??null;
    let field=v==null?'':String(v);
    if(role==='staff'){
     field=el('input');field.type='number';field.id=k;field.min=min;field.max=max;field.step=sat?10:1;field.value=v??'';field.setAttribute('aria-label',name+' '+s);
     field.onchange=()=>{
      if(!field.validity.valid){alert('Enter '+min+' to '+max+(sat?' in steps of 10':' in whole points')+'.');field.value=v??'';return}
      const d=profileValues.diagnostics??={};if(!field.value)delete d[k];else d[k]=Number(field.value);render()
     }
    }
    row(s+' Score',field,equivalent(i,j+1,v),s==='Science'?'science99':'');return v
   });
   const core=vals.slice(0,sat?2:3);
   if(core.every(x=>x!=null)){
    const sum=core.reduce((a,b)=>a+b,0),v=sat?sum:Math.round(sum/3);
    composite.cells[1].textContent=v;composite.cells[2].textContent=equivalent(i,0,v)
   }
   card.append(el('p',chart.notes[i]||'A+ EACT Diagnostic Exam Note: This unofficial diagnostic estimates current performance. English, Math and Reading determine the rounded composite. Science is optional and is recorded separately.','examNote99'));
   const k='notes'+i,l=el('label','Pre-tutoring notes');
   if(role==='staff'){
    const area=el('textarea');area.id=k;area.value=extra()[k]||'';area.maxLength=3500;area.onchange=()=>{(profileValues.diagnostics??={})[k]=area.value;syncPreview()};l.append(area)
   }else l.append(el('p',extra()[k]||'—'));
   card.append(l)
  })
 }
 return {internal,check,show,manual,diagnostics,equivalent}
})();
