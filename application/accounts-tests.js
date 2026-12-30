'use strict';
const accountDefaultLinks=["https://apply.commonapp.org/login?tref=3003&_gl=1*w6olaj*_gcl_au*MTczNzg5Njk2My4xNzkzNTcwMzc0*_ga*MTYwNzgyNDYxMy4xNzg1Njg2Njg1*_ga_X3Q2122TWT*czE3OTUyNDYzNzckbzM3MCRnMCR0MTc5NTI0NjM3NyRqNjAkbDAkaDA.", "https://prod.idp.collegeboard.org/oauth2/aus3koy55cz6p83gt5d7/v1/authorize?client_id=0oa3koxakyZGbffcq5d7&response_type=code&scope=openid%20email%20profile&redirect_uri=https://account.collegeboard.org/login/exchangeToken&state=cbAppDurl&nonce=MOLDI2QobvQ4yWS3E8IMlQ", "https://my.act.org/account/signin?location=https://my.act.org", "https://ssar.selfreportedtranscript.com/Login.aspx?pt_ceeb=27EA7DA73A50285E", "https://apply.universityofcalifornia.edu/my-application/login"];
const testInnovatorsURL='https://testinnovators.com/login/';
function applyAccountDefaults(){
 accounts.slice(0,5).forEach((a,i)=>{if(!String(a.link||'').trim())a.link=accountDefaultLinks[i]});
 // Append in storage to keep every existing custom row at its original index.
 let ti=accounts.find(a=>a.preset==='test-innovators');
 if(!ti){
  ti={preset:'test-innovators',username:'',password:''};
  accounts.push(ti);
 }
 ti.name='TEST INNOVATORS';
 if(!String(ti.link||'').trim())ti.link=testInnovatorsURL;
}
const accounts=Array.from({length:10},(_,i)=>({name:['COMMON APP','COLLEGE BOARD (SAT)','ACT','STARS','UC APP'][i]||'[---]',link:accountDefaultLinks[i]||'',username:'',password:''}));
applyAccountDefaults();
const exams={SAT:{sections:['Reading','Math'],history:Array.from({length:6},()=>({date:'',scores:['','']})),future:Array(5).fill('')},ACT:{sections:['English','Math','Reading','Science'],history:Array.from({length:6},()=>({date:'',scores:['','','','']})),future:Array(5).fill('')}};
function sourceField(parent,label,value,change,type='text'){const row=el('label',undefined,'source-field'+(change?'':' calculated'));row.append(el('span',label));if(role==='staff'&&change){const input=el('input');input.type=type;input.value=value;input.autocomplete='off';input.onchange=()=>{change(input.value);render()};row.append(input)}else{row.append(el('output',value===''?'—':String(value)))}parent.append(row);return row}
function sourcePanel(title){const p=el('section',undefined,'panel');p.append(el('div',title,'band'));return p}
function renderAccounts(main){main.append(el('p','Account details are visible to this student’s authorized family and staff.','muted'));let grid=el('div',undefined,'account-grid');main.append(grid);const ti=accounts.find(a=>a.preset==='test-innovators');
const other=accounts.filter(a=>a!==ti);
[...other.slice(0,5),ti,...other.slice(5)].forEach((a,i)=>{if(i===6){main.append(el('h2','ADDITIONAL LOGINS [SCHOLARSHIPS, FAFSA, AP CLASSROOM, ETC.]'));grid=el('div',undefined,'account-grid');main.append(grid)}const p=sourcePanel(a.name+' LOGIN');if(a===ti){p.id='test-innovators';p.tabIndex=-1;p.setAttribute('aria-label','Test Innovators login')}
if(i>=6&&role==='staff')sourceField(p,'Account name',a.name,v=>a.name=v);sourceField(p,'Portal Account / Access Link',a.link,v=>a.link=v,'url');if(/^https?:\/\//i.test(a.link)){const link=el('a','Open portal');link.href=a.link;link.target='_blank';link.rel='noopener noreferrer';p.append(link)}credentialField(p,'Username',a.username,v=>a.username=v);credentialField(p,'Password',a.password,v=>a.password=v,'password');grid.append(p)})}
function examSummary(exam){const e=exams[exam];const max=e.sections.map((_,j)=>{const valid=e.history.filter(r=>r.scores[j]!==''&&Number.isFinite(Number(r.scores[j])));return valid.length?Math.max(...valid.map(r=>Number(r.scores[j]))):null});const dates=max.map((m,j)=>m===null?'':e.history.find(r=>r.scores[j]!==''&&Number(r.scores[j])===m)?.date||'');const required=max.slice(0,exam==='SAT'?2:3);const composite=required.includes(null)?'':exam==='SAT'?required.reduce((a,b)=>a+b,0):Math.round(required.reduce((a,b)=>a+b,0)/3);return {max,dates,composite}}
function renderTests(main){for(const exam of ['SAT','ACT']){const e=exams[exam],summary=examSummary(exam),grid=el('div',undefined,'exam-grid'),history=sourcePanel(exam+' EXAM: SCORE HISTORY'),sup=sourcePanel(exam+' EXAM: SUPERSCORE'),future=sourcePanel(exam+' EXAM: FUTURE TEST DATES');main.append(grid);grid.append(history,sup,future);e.history.forEach((r,i)=>{const block=el('div',undefined,'exam-record');sourceField(block,`Test ${i+1} Date`,r.date,v=>r.date=v,'date');const sum=r.scores.slice(0,exam==='SAT'?2:3).reduce((a,b)=>a+(Number(b)||0),0);sourceField(block,`Test ${i+1} Composite`,exam==='SAT'?sum:Math.round(sum/3));e.sections.forEach((s,j)=>sourceField(block,`Test ${i+1} ${s}`,r.scores[j],v=>r.scores[j]=v,'number'));history.append(block)});e.sections.forEach((s,j)=>sourceField(sup,`Superscore ${s} Date`,summary.dates[j]));sourceField(sup,exam==='SAT'?'Superscore Composite':'Superscore Composite (E/R/M)',summary.composite);e.sections.forEach((s,j)=>sourceField(sup,`Superscore ${s}`,summary.max[j]??''));e.future.forEach((v,i)=>{const field=sourceField(future,`Test ${i+1} Date`,v,x=>e.future[i]=x,'date');field.id='exam-J'+(i+(exam==='SAT'?2:36));field.tabIndex=-1})}}

// Stored portal credentials are edited explicitly, never saved on browser autofill/change.
function credentialField(parent,label,value,change,type='text'){
 const row=el('div',undefined,'source-field credential-field'),title=el('span',label),area=el('div',undefined,'credential-controls');
 row.append(title,area);parent.append(row);value=String(value??'');
 const output=el('output',value?(type==='password'?'••••••••':value):'—');area.append(output);
 if(type==='password'&&value){const show=el('button','Show','credential-action');show.type='button';show.setAttribute('aria-label','Show '+label.toLowerCase());show.onclick=()=>{const revealed=show.textContent==='Show';output.textContent=revealed?value:'••••••••';show.textContent=revealed?'Hide':'Show';show.setAttribute('aria-label',show.textContent+' '+label.toLowerCase())};area.append(show)}
 if(role==='staff'){
  const edit=el('button','Edit','credential-action');edit.type='button';edit.setAttribute('aria-label','Edit '+label.toLowerCase());area.append(edit);
  edit.onclick=()=>{
   area.replaceChildren();const input=el('input');input.type=type;input.value=value;input.autocomplete='new-password';input.setAttribute('aria-label',label);input.setAttribute('data-lpignore','true');input.setAttribute('data-1p-ignore','true');input.spellcheck=false;
   const save=el('button','Save','credential-action'),cancel=el('button','Cancel','credential-action');save.type=cancel.type='button';
   save.onclick=()=>{change(input.value);render()};cancel.onclick=()=>render();
   area.append(input,save,cancel);input.focus();
  };
 }
 return row;
}
