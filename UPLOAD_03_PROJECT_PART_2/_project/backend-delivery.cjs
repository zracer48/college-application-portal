// Server-only prototype; provider and durable storage adapters are injected.
const crypto=require('node:crypto');
function createDelivery({sender,provider,store=new Map()}){
 if(!sender||typeof provider?.isVerified!=='function'||typeof provider?.send!=='function')throw Error('Invalid delivery configuration');
 let running=false;
 function enqueue(scope,messages){const pending=new Map();for(const m of messages){const to=String(m.to??'').trim().toLowerCase();if(!m.id||!scope||!/^([^\s@]+)@([^\s@]+)\.([^\s@]+)$/.test(to)||typeof m.subject!=='string'||typeof m.body!=='string')throw Error('Invalid message');const id=JSON.stringify([scope,m.id,to]);const old=pending.get(id)||store.get(id);if(old){if(old.subject!==m.subject||old.body!==m.body)throw Error('Conflicting message');continue;}pending.set(id,{id,to,subject:m.subject,body:m.body,status:'pending',attempts:0});}for(const [id,r] of pending)store.set(id,r);}

 async function drain(){if(running)return false;running=true;try{if(!await provider.isVerified(sender))throw Error('Unverified sender');for(const r of store.values()){if(r.status==='sent')continue;r.attempts++;try{await provider.send({from:sender,to:r.to,subject:r.subject,body:r.body,idempotencyKey:r.id});r.status='sent';}catch{r.status='failed';}}return true;}finally{running=false;}}
 return {enqueue,drain,snapshot:()=>structuredClone([...store.values()])};
}
function createVault(key){if(!Buffer.isBuffer(key)||key.length!==32)throw Error('32-byte key required');key=Buffer.from(key);return {seal(value,scope){const iv=crypto.randomBytes(12),c=crypto.createCipheriv('aes-256-gcm',key,iv);c.setAAD(Buffer.from(scope));const data=Buffer.concat([c.update(value,'utf8'),c.final()]);return {iv:iv.toString('base64'),data:data.toString('base64'),tag:c.getAuthTag().toString('base64')};},open(record,scope){const d=crypto.createDecipheriv('aes-256-gcm',key,Buffer.from(record.iv,'base64'));d.setAAD(Buffer.from(scope));d.setAuthTag(Buffer.from(record.tag,'base64'));return Buffer.concat([d.update(Buffer.from(record.data,'base64')),d.final()]).toString('utf8');}};}
function easternDate(now){return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);}
async function scheduledRun({now=new Date(),students,delivery,sweep}){const date=easternDate(now);for(const [id,student] of Object.entries(students))delivery.enqueue(id,await sweep(student,date));await delivery.drain();return date;}
module.exports={createDelivery,createVault,easternDate,scheduledRun};
