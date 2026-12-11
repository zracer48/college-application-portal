// Isolated server-side contract prototype. Not connected to Firebase or HTTP.
const {create}=require('./engine');
function createBackend({students,principals,settings={}}){
 const records=new Map(Object.entries(students).map(([id,data])=>[id,create(data)]));
 const users=new Map(Object.entries(principals).map(([id,p])=>[id,structuredClone(p)]));
 let globalSettings=structuredClone(settings);
 function principal(uid){const p=users.get(uid);if(!p)throw Error('Unauthenticated');return p}
 function access(uid,id){const p=principal(uid);if(p.role==='family'?p.student!==id:!['staff','admin'].includes(p.role))throw Error('Forbidden');const e=records.get(id);if(!e)throw Error('Unknown student');return e}
 function read(uid,id){return access(uid,id).snapshot()}
 function updateTask(uid,id,section,index,status){const e=access(uid,id);if(!['student','parent'].includes(section)||!Number.isSafeInteger(index)||index<0||!['❌','✅'].includes(status))throw Error('Invalid task update');const n=e.snapshot();if(!n[section]?.[index])throw Error('Unknown task');n[section][index][6]=status;return e.commit(n,'family')}
 function replace(uid,id,next){const e=access(uid,id);if(principal(uid).role==='family')throw Error('Forbidden');return e.commit(next,'staff')}
 function setSettings(uid,next){if(principal(uid).role!=='admin')throw Error('Forbidden');globalSettings=structuredClone(next)}
 return {read,updateTask,replace,setSettings,readSettings(uid){principal(uid);return structuredClone(globalSettings)}}
}
module.exports={createBackend};
