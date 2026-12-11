// Recover original edit-handler behavior without calling Google services.
const vm=require('node:vm'),fixtures=require('./Phase4-Build72-Application-Oracle.json');
const noop=()=>{},clone=x=>JSON.parse(JSON.stringify(x)),scripts={};
function application(module,profile={B2:'Student',B3:'Test',B5:'FLORIDA',B8:'s@example.com',B23:'p@example.com',F23:'q@example.com'},repairIdentity=false){
 const o=fixtures[module],pre=o.prefix,college=module==='common'?'Main Common App':'Main UC App';
 const values=Array.from({length:126},(_,i)=>[o.labels[i+1]||'','','','','']);values[1][0]=college;
 const state=Object.fromEntries(['student','parent','elena','addam'].map(c=>[c,{rows:[],dirty:false}])),sent=[],coverage=new Set();
 const sheet={getName:()=>module==='common'?'CommonApp-General Progress Tracker':'UC General Progress Tracker',getSheetId:()=>1,hideRows:noop,showRows:noop,unhideRow:noop,getRange:(r,c,n=1,m=1)=>({getValue:()=>values[r-1]?.[c-1]||'',getValues:()=>values.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+m)),setValue:noop})};
 const ps={getName:()=> 'Student Profile',getRange:key=>({getValue:()=>profile[key]||''})};const ss={getSheets:()=>[ps,sheet],getUrl:()=> 'https://example.test/workbook'};
 const sandbox={coverage,MailApp:{sendEmail:(to,subject,body)=>sent.push({to,subject,body,simulated:true})},SpreadsheetApp:{flush:noop,openByUrl:()=>({}),newRichTextValue:()=>{const r={};return {setText(t){r.text=t;return this},setLinkUrl(u){r.url=u;return this},build:()=>r}}},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:noop})}};
 for(const name of o.stubFunctions)sandbox[name]=noop;
 sandbox[pre+'_loadAllTaskCenters_']=()=>state;sandbox[pre+'_getCellReferenceUrl_']=(ss,sheet,cell)=>'https://example.test/reference#'+cell;
 vm.createContext(sandbox);if(!scripts[module])scripts[module]=new vm.Script(`const ${pre}_MASTER_TASK_SHEET_URL='https://example.test/master';const ${pre}_EMAIL_ELENA='elena@aplusskills.net',${pre}_EMAIL_ADDAM='addam@aplusskills.net',${pre}_EMAIL_COLLEGE_APPS='collegeapps@aplusskills.net';\n`+Object.values(o.sourceFunctions).join('\n'));scripts[module].runInContext(sandbox);
 let activeRow;
 // Optional specification oracle: retain native bracket qualifiers, and distinguish
 // repeated labels by their source row. Recovered function text remains unchanged.
 if(repairIdentity&&module==='common'){
  const statuses=new Set(Array.from(o.sourceFunctions[o.edit].matchAll(/case '([^']+)'/g),m=>m[1].toLowerCase()));
  sandbox[pre+'_stripStatusTag_']=value=>{const str=String(value||''),match=/\s*\[([^\]]+)\]\s*$/.exec(str);return sandbox[pre+'_normalizeText_'](match&&statuses.has(match[1].toLowerCase())?str.slice(0,match.index):str)};
 }
 if(repairIdentity&&module==='uc')for(const suffix of ['upsertLocalTaskInMemory_','upsertExternalTaskInMemory_','removeLocalTaskInMemory_','removeExternalTaskInMemory_']){
  const name=pre+'_'+suffix,original=sandbox[name];
  sandbox[name]=(store,...args)=>{
   const rowOf=t=>t._sourceRow??Number(/(\d+)$/.exec(t.refRichText?.text||'')?.[1]);
   const protectedRows=store.rows.filter(t=>/^review(?: \[.*\])?$/i.test(t.assignment)&&rowOf(t)!==activeRow);
   store.rows=store.rows.filter(t=>!protectedRows.includes(t));original(store,...args);store.rows.push(...protectedRows);
  };
 }
 return {state,sent,coverage,values,college,label:r=>sandbox[pre+'_buildAssignmentLabelFromCache_'](r=>o.labels[r]||'',r),group:r=>sandbox[pre+'_getSectionGroupBaseLabelsFromCache_'](r=>o.labels[r]||'',r),edit(r,status,col=2,note=''){
 activeRow=r;values[r-1][1]=status;values[r-1][module==='common'?(r<=76?2:4):(r<=95?2:4)]=note;
 sandbox[o.edit]({source:ss,range:{getSheet:()=>sheet,getRow:()=>r,getLastRow:()=>r,getColumn:()=>col,getLastColumn:()=>col}});
 }};
}
module.exports={application,clone};
