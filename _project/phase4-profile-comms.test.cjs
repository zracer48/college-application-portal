const a=require('node:assert/strict'), B=require('./bright-futures.js'), N=require('./notifications.js');
let count=0;const eq=(x,y)=>{a.deepEqual(x,y);count++};
const p={B5:'FLORIDA',B8:'student@example.com',B23:'STUDENT@example.com',F23:'parent@example.com',F62:'2027-07-01',F63:'2027-07-31',F64:'2027-08-15'},rows={student:[],parent:[]},q=N.create(),events=[];
function edit(changes,date){const old={...p};Object.assign(p,changes);const e=B.workflow(p,old,rows,new Date(date+'T16:00:00Z'));events.push(...e.notifications);q.profile(events,p,'Test Student',date);return e;}
function tasks(n){eq(rows.student.length,n);eq(rows.parent.length,n)}
edit({B62:'ACTIVE'},'2027-06-30');eq(p.B63,'BF APP NOT SUBMITTED');tasks(0);
edit({},'2027-07-01');tasks(1);eq(rows.student[0][4].includes('August 31, 2027'),true);
edit({B63:'NOT STARTED – CLIENT NOTIFIED'},'2027-07-01');tasks(1);eq(p.B64,'');eq(q.snapshot().length,3);eq(q.snapshot().every(x=>x.subject.includes('ACTION NEEDED')),true);
edit({},'2027-07-01');eq(q.snapshot().length,3);
edit({B62:'DISABLED BY REQUEST'},'2027-07-01');tasks(0);eq(p.B63,'NOT STARTED – CLIENT NOTIFIED');
edit({B62:'ACTIVE'},'2027-07-01');tasks(1);
edit({B62:'DISABLED: APP SUBMITTED'},'2027-07-02');eq(p.B63,'BF APP SUBMITTED');eq(p.B64,'2027-07-02');tasks(0);eq(q.snapshot().length,6);eq(q.snapshot().slice(3).every(x=>x.subject.includes('CONFIRMED')),true);
edit({},'2027-07-03');eq(p.B64,'2027-07-02');eq(q.snapshot().length,6);
edit({B62:'ACTIVE',B63:'BF APP NOT SUBMITTED'},'2027-07-03');eq(p.B64,'');tasks(1);
edit({B63:''},'2027-07-03');tasks(0);edit({B63:'BF APP NOT SUBMITTED'},'2027-07-03');tasks(1);edit({B62:''},'2027-07-03');tasks(0);
const r=N.create(),active={...p,B62:'ACTIVE'};r.sweep(active,'2027-06-30');eq(r.snapshot().length,0);
for(const [i,d] of ['2027-07-01','2027-07-31','2027-08-15'].entries()){r.sweep(active,d);eq(r.snapshot().length,3*(i+1));r.sweep(active,d);eq(r.snapshot().length,3*(i+1));}
eq([...new Set(r.snapshot().map(x=>x.to))].sort(),['collegeapps@aplusskills.net','parent@example.com','student@example.com']);eq(r.snapshot().every(x=>x.status==='SIMULATED'),true);
for(const changes of [{B5:'GEORGIA'},{B62:'DISABLED BY REQUEST'},{B62:'COMPLETED'},{B63:'BF APP SUBMITTED'},{F62:'COMPLETED'},{F62:'DISABLED BY REQUEST'}]){const z=N.create();z.sweep({...active,...changes},'2027-07-01');eq(z.snapshot().length,0)}
eq(N.cycle('2027-08-31'),2027);eq(N.cycle('2027-09-01'),2028);
console.log(count+' communication lifecycle assertions passed');
