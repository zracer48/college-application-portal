// Execute recovered edit handlers with in-memory Sheets and MailApp adapters.
// Task I/O and locking are stubs; original routing, labels and mail helpers run unmodified.
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const oracle=require('./Phase4-Build71-Mail-Oracle.json');let assertions=0;const failures=[],cases=[],covered=new Set();
const eq=(actual,expected,context)=>{assertions++;try{a.deepEqual(actual,expected)}catch(e){failures.push({context,actual,expected});}};
const sort=x=>JSON.parse(JSON.stringify(x)).sort((a,b)=>a.to.localeCompare(b.to)||a.subject.localeCompare(b.subject));
for(const [module,o] of Object.entries(oracle)){
 const rows=vm.runInNewContext(fs.readFileSync(__dirname+'/'+module+'.js','utf8')+'\n'+(module==='common'?'commonRows':'ucRows'));
 const M=require('./'+module+'-workflow'),pre=o.prefix,college=module==='common'?'Main Common App':'Main UC App';
 const profiles=[{name:'distinct',B8:'s@example.com',B23:'p@example.com',F23:'q@example.com'}, {name:'trimmed',B8:' s@example.com ',B23:' p@example.com ',F23:' q@example.com '},{name:'duplicate parents',B8:'s@example.com',B23:'parent@example.com',F23:'PARENT@example.com'},{name:'missing invalid',B8:'',B23:'invalid',F23:'q@example.com'}];
 for(const row of rows){if(!row.options.length||module==='common'&&row.row===106||module==='uc'&&[105,118,121,123,125].includes(row.row))continue;
 const statuses=[...row.options,...(module==='common'?['REQUIRED','CHANGES MADE: STUDENT RE-CHECK']:[])];
 for(const status of statuses)for(const profile of profiles){
  const p={...profile,B5:'FLORIDA',B2:'Student',B3:'Test'},values=Array.from({length:126},(_,i)=>[o.labels[i+1]||'','','','','']);values[1][0]=college;values[row.row-1][1]=status;
  const sent=[],coverage=new Set();const noop=()=>{};
  const sheet={getName:()=>module==='common'?'CommonApp-General Progress Tracker':'UC General Progress Tracker',getSheetId:()=>1,hideRows:noop,showRows:noop,unhideRow:noop,getRange:(r,c,n=1,m=1)=>({getValue:()=>values[r-1]?.[c-1]||'',getValues:()=>values.slice(r-1,r-1+n).map(x=>x.slice(c-1,c-1+m)),setValue:noop})};
  const ps={getName:()=> 'Student Profile',getRange:key=>({getValue:()=>p[key]||''})};const ss={getSheets:()=>[ps,sheet],getUrl:()=> 'https://example.test/workbook'};
  const sandbox={coverage,MailApp:{sendEmail:(to,subject,body)=>sent.push({to,subject,body,simulated:true})},SpreadsheetApp:{flush:noop,openByUrl:()=>({})},LockService:{getScriptLock:()=>({tryLock:()=>true,releaseLock:noop})}};
  for(const name of o.stubFunctions)sandbox[name]=noop;
  sandbox[pre+'_loadAllTaskCenters_']=()=>({student:{},parent:{},addam:{},elena:{}});
  sandbox[pre+'_getCellReferenceUrl_']=()=> 'https://example.test/reference';
  vm.createContext(sandbox);vm.runInContext(`const ${pre}_MASTER_TASK_SHEET_URL='https://example.test/master';const ${pre}_EMAIL_ELENA='elena@aplusskills.net',${pre}_EMAIL_ADDAM='addam@aplusskills.net',${pre}_EMAIL_COLLEGE_APPS='collegeapps@aplusskills.net';\n`+Object.values(o.sourceFunctions).join('\n'),sandbox);
  const event=col=>({source:ss,range:{getSheet:()=>sheet,getRow:()=>row.row,getLastRow:()=>row.row,getColumn:()=>col,getLastColumn:()=>col}});
  sandbox[o.edit](event(2));for(const id of coverage)covered.add(id);
  const w=M.create(rows),demo={student:[],parent:[]},v={['B'+row.row]:status};w.update(v,{},p,'Test Student','2026-12-10',demo);
  const context={module,row:row.row,status,profile:profile.name};eq(sort(w.snapshot().outbox),sort(sent),context);
  // Notes and unchanged updates must not repeat notifications (intentional reliability rule).
  const count=w.snapshot().outbox.length;w.update(v,v,p,'Test Student','2026-12-10',demo);eq(w.snapshot().outbox.length,count,{...context,action:'repeat'});
  const note=(module==='common'?row.noteCol:row.row<=95?'C':'E')+row.row;
  w.update({...v,[note]:'Revised note'},v,p,'Test Student','2026-12-10',demo);eq(w.snapshot().outbox.length,count,{...context,action:'notes'});
  // Original notes-only events outside header rows also suppress mail.
  if(!(module==='common'?[53,62,72,90,99]:[65,74,83,104,120]).includes(row.row)){
   sent.length=0;sandbox[o.edit](event(note[0]==='C'?3:5));eq(sent,[],{...context,action:'source notes'});
  }
  cases.push({...context,mailIDs:[...coverage]});
 }
 }
}
const result={scope:'Mock MailApp parity against original edit handlers and workbook labels; no browser, persistence or provider claim',cases:cases.length,assertions,failedAssertions:failures.length,covered:[...covered].sort(),failures:failures.slice(0,60),coverage:cases};
fs.writeFileSync(__dirname+'/Phase4-Build71-Mail-Results.json',JSON.stringify(result,null,2));console.log(JSON.stringify({cases:cases.length,assertions,failedAssertions:failures.length,covered:[...covered].sort()}));process.exitCode=failures.length?1:0;
