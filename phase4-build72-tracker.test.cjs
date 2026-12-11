const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),{tracker}=require('./phase4-tracker-source-harness.cjs'),W=require('./tracker-workflow');
const {options,labels}=vm.runInNewContext(fs.readFileSync(__dirname+'/tracker.js','utf8')+'\n({options:trackerOptions,labels:trackerLabels})');
const clone=x=>JSON.parse(JSON.stringify(x)),sort=x=>clone(x).sort((a,b)=>JSON.stringify(a).localeCompare(JSON.stringify(b)));
const failures=[],cases=[];let assertions=0;function eq(actual,expected,context){assertions++;try{a.deepEqual(actual,expected)}catch(e){failures.push({context,actual,expected})}}
for(const [k,opts] of Object.entries(options))for(const status of [...opts,'',...(!['B2','I2'].includes(k)?['COMPLETE - MISSING INFORMATION']:[])])for(const seed of [false,true])for(const p of [{name:'distinct',B8:'s@example.com',B23:'p@example.com',F23:'q@example.com'},{name:'trimmed',B8:' s@example.com ',B23:' p@example.com ',F23:' q@example.com '}]){
 const profile={...p,B5:'FLORIDA',B2:'Student',B3:'Test'},h=tracker(profile),w=W.create(labels,options),demo={student:[],parent:[]};
 let members=seed?[k]:[];const groups={B12:[13,16],B17:[18,25],B26:[27,28],B34:[35,37],B38:[39,42]};if(seed&&groups[k])members=[k,...Object.keys(options).filter(x=>x[0]==='B'&&+x.slice(1)>=groups[k][0]&&+x.slice(1)<=groups[k][1])];if(seed&&k[0]==='F'&&[13,24,35].some(r=>+k.slice(1)>=r&&+k.slice(1)<r+10))members=[13,24,35].map(r=>'F'+(r+(+k.slice(1)-13)%11));
 for(const field of members)for(const c of ['student','parent','addam','elena']){
  const t={center:c,student:'Test Student',studentName:'Test Student',college:'Alpha',category:'Submission Checklist',assignment:h.label(field),notes:'Old note',refLabel:'old reference',reference:'tracker',trackerId:1,status:'❌'};h.state[c].push(clone(t));w.restore(`1:${field}:${c}`,t,demo);
 }
 // Second school records must never be touched by Alpha's transitions.
 for(const c of ['student','parent','addam','elena']){const t={center:c,student:'Test Student',college:'Beta',category:'Submission Checklist',assignment:'Unrelated',notes:'Keep',refLabel:'keep',reference:'tracker',trackerId:2,status:'❌'};h.state[c].push(clone(t));w.restore(`2:B10:${c}`,t,demo);}
 const rec=[{id:1,values:{B1:'Alpha',[k]:status}}];h.edit(k,status);w.update(rec,[{id:1,values:{B1:'Alpha',[k]:'__STALE__'}}],profile,'Test Student',new Date('2026-12-10T18:00:00Z'),demo);
 const ctx={cell:k,status,seed,profile:p.name};eq(sort(w.snapshot().outbox),sort(h.sent),{...ctx,aspect:'mail'});
 const pick=(t,c=t.center)=>({center:c,college:t.college,assignment:t.assignment,notes:t.notes||'',refLabel:t.refLabel||'',category:t.category});
 eq(sort(Object.values(w.snapshot().tasks).map(t=>pick(t))),sort(Object.entries(h.state).flatMap(([c,rs])=>rs.map(t=>pick(t,c)))),{...ctx,aspect:'tasks'});
 const deps=['I2','B38','B39','B40','B41','B42','B46','B49','B53','J13','J14','J24','J25','J35','J36',...Array.from({length:32},(_,i)=>'F'+(13+i))];
 eq(deps.map(key=>rec[0].values[key]||''),deps.map(key=>h.values[key]||''),{...ctx,aspect:'dependencies'});
 const before=w.snapshot();w.update(rec,clone(rec),profile,'Test Student',new Date('2026-12-10T18:00:00Z'),demo);eq(w.snapshot(),before,{...ctx,aspect:'idempotence'});cases.push(ctx);
}
const summary={};for(const f of failures){const k=f.context.aspect+':'+f.context.status;summary[k]=(summary[k]||0)+1;}
fs.writeFileSync(__dirname+'/Phase4-Build72-Tracker-Results.json',JSON.stringify({scenarios:cases.length,assertions,failedAssertions:failures.length,failureSummary:summary,failureContexts:failures.map(f=>f.context),failures:failures.slice(0,100),coverage:cases},null,2));console.log(JSON.stringify({scenarios:cases.length,assertions,failedAssertions:failures.length,summary}));process.exitCode=failures.length?1:0;
