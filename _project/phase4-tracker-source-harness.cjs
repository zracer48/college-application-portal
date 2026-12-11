const vm=require('node:vm'),fixture=require('./Phase4-Build72-Tracker-Oracle.json');
const noop=()=>{},norm=x=>String(x??'').trim().replace(/\s+/g,' ').toLowerCase();
function tracker(profile={B2:'Student',B3:'Test',B5:'FLORIDA',B8:'s@example.com',B23:'p@example.com',F23:'q@example.com'}){
 const values={...fixture.labels,B1:'Alpha'},state={student:[],parent:[],addam:[],elena:[]},sent=[];
 const range=(r,c,n=1,m=1)=>{if(typeof r==='string'){const match=/([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?/.exec(r);c=match[1].charCodeAt(0)-64;r=+match[2];}const k=String.fromCharCode(64+c)+r;const obj={getValue:()=>values[k]||'',getDisplayValue:()=>String(values[k]||''),getValues:()=>Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>values[String.fromCharCode(64+c+j)+(r+i)]||'')),setValue:v=>{values[k]=v;return obj},clearContent:()=>{values[k]='';return obj},setNumberFormat:()=>obj,setBackground:()=>obj,setFontColor:()=>obj};return obj};
 const sheet={getName:()=> 'PRE AND POST SUBMISSION - Alpha',getSheetId:()=>1,getRange:range};const ps={getName:()=> 'Student Profile',getRange:k=>({getValue:()=>profile[k]||'',getDisplayValue:()=>profile[k]||''})};
 const ss={getSheets:()=>[ps,sheet],getUrl:()=> 'https://example.test/workbook',getSpreadsheetTimeZone:()=> 'America/New_York'};
 const sandbox={MailApp:{sendEmail:(to,subject,body)=>sent.push({to,subject,body,simulated:true})},SpreadsheetApp:{flush:noop,openByUrl:()=>({})},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:noop})},Session:{getScriptTimeZone:()=> 'America/New_York'},Utilities:{formatDate:(d,tz,f)=>f==='MMMM d, yyyy'?'December 10, 2026':'1:00 PM EST'}};
 for(const name of fixture.stubFunctions)sandbox[name]=noop;
 const center=tab=>tab.toLowerCase().split(/[ -]/)[0];
 const remove=(c,college,label)=>state[c]=state[c].filter(t=>!(norm(t.college)===norm(college)&&(!label||norm(t.assignment)===norm(label))));
 const add=(c,t)=>{const old=state[c].find(x=>norm(x.college)===norm(t.college)&&norm(x.assignment)===norm(t.assignment));if(old){old.refLabel=t.refLabel;}else state[c].push({...t,status:'❌'})};
 sandbox.CTP_addLocalTask_=(ss,tab,t)=>add(center(tab),t);sandbox.CTP_addExternalTask_=(tab,t)=>add(center(tab),t);
 sandbox.CTP_removeLocalTask_=(ss,tab,college,label)=>remove(center(tab),college,label);sandbox.CTP_removeExternalTask_=(tab,student,college,label)=>remove(center(tab),college,label);
 sandbox.CTP_removeTasksByLabels_=(ss,student,college,labels)=>{for(const c of Object.keys(state))for(const label of labels)remove(c,college,label)};
 sandbox.CTP_removeExternalTasksBatch_=(student,college,labels)=>{for(const c of ['addam','elena'])for(const label of labels)remove(c,college,label)};
 sandbox.CTP_getCellReferenceUrl_=(ss,sheet,cell)=>'https://example.test/reference#'+cell;
 vm.createContext(sandbox);vm.runInContext("const CTP_MASTER_TASK_SHEET_URL='https://example.test/master',CTP_EMAIL_ELENA='elena@aplusskills.net',CTP_EMAIL_ADDAM='addam@aplusskills.net',CTP_EMAIL_COLLEGE_APPS='collegeapps@aplusskills.net',CTP_PORTAL_CARRYOVER_STATUSES=['RECEIVED BY COLLEGE','LINKED BY A+','COMPLETED'];\n"+Object.values(fixture.functions).join('\n'),sandbox);
 return {state,sent,values,label:k=>sandbox.CTP_getAssignmentLabel_(sheet,+k.slice(1),k.charCodeAt(0)-64),cycles:k=>sandbox.CTP_getAllPortalCycleLabels_(sheet,+k.slice(1)),edit(k,status){values[k]=status;const r=+k.slice(1),c=k.charCodeAt(0)-64;sandbox.onCollegeTemplateEdit({source:ss,range:{getSheet:()=>sheet,getRow:()=>r,getLastRow:()=>r,getColumn:()=>c,getLastColumn:()=>c}})}};
}
module.exports={tracker};
