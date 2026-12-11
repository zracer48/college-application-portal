const assert=require('node:assert/strict'),{create,normalize}=require('./family-workflow'),{create:staffCreate}=require('./staff-workflow');
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++},clone=x=>JSON.parse(JSON.stringify(x));
for(const center of ['student','parent'])for(let slot=0;slot<44;slot++){
 const f=create(),staff=staffCreate(),who=center==='student'?'Student':'Parent',student='Example Student',college='College '+slot,assignment='Assignment '+slot,date='2026-12-10';
 const a={student:[],parent:[]};for(const c of ['student','parent'])a[c]=Array.from({length:44},(_,i)=>['College '+i,'Category','','Assignment '+i,'Note','tracker','']);
 normalize(a.student);normalize(a.parent);eq(a[center][slot][6],'❌');const b=clone(a);b[center][slot][6]='✅';f.update(a,b,student,date);let snap=f.snapshot();eq(snap.tasks.length,2);eq(snap.outbox.length,3);
 for(const t of snap.tasks){eq(t.student,student);eq(t.college,college);eq(t.assignment,assignment);eq(t.category,'Category');eq(t.date,date);eq(t.reference,'tracker');eq(t.status,'❌');eq(t.notes,who+' marked this as completed from their task center (Note)');}
 for(let i=0;i<3;i++){const m=snap.outbox[i];eq(m.to,['collegeapps','elena','addam'][i]+'@aplusskills.net');eq(m.subject,student+(center==='parent'?' (Parent)':'')+' - '+college+' - '+assignment+' - Marked Complete (✅)');eq(m.body,`${center==='parent'?'The parent of ':''}${student} has marked the assignment "${assignment}" (Category: Category) for ${college} as completed (✅) on their ${who} Central Task Center.`);eq(m.simulated,true);}
 staff.reconcile({family:snap.tasks});eq(staff.snapshot().active.length,2);f.update(b,b,student,date);eq(f.snapshot(),snap);
 const other=center==='student'?'parent':'student',c=clone(b);c[other][slot][6]='✅';f.update(b,c,student,date);eq(f.snapshot().tasks.length,2);eq(Object.keys(f.snapshot().tasks[0].contributions).length,2);
 const d=clone(c);d[center][slot][6]='❌';f.update(c,d,student,date);eq(f.snapshot().tasks.length,2);eq(Object.keys(f.snapshot().tasks[0].contributions),[other]);eq(f.snapshot().outbox.length,6);staff.reconcile({family:f.snapshot().tasks});eq(staff.snapshot().active.length,2);
 f.update(d,a,student,date);eq(f.snapshot().tasks.length,0);eq(f.snapshot().outbox.length,6);staff.reconcile({family:f.snapshot().tasks});eq(staff.snapshot().active.length,0);
 const blank=clone(a);blank[center][slot][6]='';normalize(blank[center]);eq(blank[center][slot][6],'❌');blank[center][slot]=['','','','','','','❌'];normalize(blank[center]);eq(blank[center][slot][6],'');
}
console.log(`${n} assertions passed across 88 family task positions`);
