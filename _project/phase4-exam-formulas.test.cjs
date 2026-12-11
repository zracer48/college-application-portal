const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const c=vm.createContext({});vm.runInContext(fs.readFileSync(__dirname+'/accounts-tests.js','utf8')+'\n globalThis.api={exams,examSummary};',c);const {exams,examSummary}=c.api;
const check=(id,a,b)=>{assert.deepEqual(JSON.parse(JSON.stringify(a)),b);console.log('PASS '+id)};
for(const type of ['SAT','ACT']){const e=exams[type];check(type+' blank',examSummary(type).composite,'');e.history.forEach((r,i)=>{r.date=`2026-01-0${i+1}`;r.scores=type==='SAT'?[String(600+i*10),String(700-i*10)]:[String(25+i),String(32-i),String(26+i),String(36-i)]});}
let s=examSummary('SAT');check('BASE-60',s.dates[0],'2026-01-06');check('BASE-62',s.dates[1],'2026-01-01');check('BASE-63',s.composite,1350);check('BASE-64',s.max[0],650);check('BASE-65',s.max[1],700);
let a=examSummary('ACT');for(const [i,id,date,max,mid] of [[0,71,'2026-01-06',30,77],[1,73,'2026-01-01',32,78],[2,74,'2026-01-06',31,80],[3,75,'2026-01-01',36,81]]){check('BASE-'+id,a.dates[i],date);check('BASE-'+mid,a.max[i],max)}check('BASE-76',a.composite,31);
exams.SAT.history[0].scores[0]='650';check('E2E-016',examSummary('SAT').dates[0],'2026-01-01');exams.SAT.history[0].date='';check('tie blank date',examSummary('SAT').dates[0],'');
