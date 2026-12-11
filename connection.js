import {auth,onAuthStateChanged,signOut,principal,planningCall} from '../firebase-session.js?v=82';
const status=document.getElementById('connectionStatus'),layout=document.getElementById('applicationLayout'),retry=document.getElementById('retrySave');
let generation=0,revision=0,studentId='',baseline='',saving=false,failed=false,scheduled=false,pending=null;
const connection=window.PortalConnection={ready:false,hydrating:true,studentName:'',changed(){if(!this.ready||this.hydrating||scheduled)return;scheduled=true;queueMicrotask(()=>{scheduled=false;save();});}};
function message(text,error=false){status.textContent=text;status.classList.toggle('error',error);}
function busy(value){saving=value;document.body.classList.toggle('saving',value);layout.inert=value;}
function serialize(){return JSON.stringify(window.PortalApplication.capture());}
async function save(){if(!connection.ready||saving||failed)return;const snapshot=serialize();if(snapshot===baseline)return;const g=generation;busy(true);message('Saving…');retry.hidden=true;
 try{if(!pending){const next=JSON.parse(snapshot),before=JSON.parse(baseline);let payload;
 if(connection.role==='family'){const edits=[];for(const center of ['student','parent'])next.data[center].forEach((row,index)=>{if(row[6]!==before.data[center][index]?.[6])edits.push({center,index,status:row[6]});});if(!edits.length){baseline=snapshot;return;}payload={action:'portalFamilyStatus',edits};}
 else payload={action:'portalSave',state:next};
 pending={snapshot,payload:{...payload,studentId,revision,requestId:crypto.randomUUID()}};}
 const {action,...fields}=pending.payload;const result=await planningCall(action,fields);if(g!==generation)return;revision=result.revision;baseline=pending.snapshot;pending=null;message('All changes saved.');
 }catch(err){if(g!==generation)return;failed=true;message((err.status===409?'Another session changed this application. Reload before editing further. Your unsaved changes remain on this page.':err.message+' Your changes are not confirmed saved. Retry before leaving this page.'),true);retry.hidden=err.status===409;}
 finally{if(g===generation){busy(false);if(failed){layout.inert=true;document.body.classList.add('saving');}else if(serialize()!==baseline)connection.changed();}}
}
document.addEventListener('change',()=>connection.changed());
retry.onclick=()=>{failed=false;layout.inert=false;document.body.classList.remove('saving');save();};
window.addEventListener('beforeunload',e=>{if(connection.ready&&(saving||pending||serialize()!==baseline)){e.preventDefault();e.returnValue='';}});
document.getElementById('portalLogout').onclick=async()=>{if(saving||pending||connection.ready&&serialize()!==baseline){message('Please save your changes before logging out.',true);return;}try{await signOut(auth);}catch{message('Unable to log out. Please try again.',true);}};
onAuthStateChanged(auth,async user=>{const g=++generation;connection.ready=false;connection.hydrating=true;layout.hidden=true;layout.inert=true;if(!user){document.getElementById('main').replaceChildren();document.getElementById('nav').replaceChildren();location.replace('../index.html');return;}try{const access=await principal(user);if(g!==generation)return;if(!access||!['family','staff','admin'].includes(access.role))throw Error('Your application access has not been configured yet. Your existing portal and resources remain available.');connection.role=access.role;const staff=['staff','admin'].includes(access.role);document.getElementById('portalBack').href=staff?'../staff.html':'../index.html';document.getElementById('portalBack').textContent=staff?'Back to student selector':'Back to student portal';studentId=staff?new URLSearchParams(location.search).get('student'):access.studentId;if(!studentId){if(staff){location.replace('../staff.html');return;}throw Error('No student application is assigned to this account.');}
 const result=await planningCall('portalLoad',{studentId});if(g!==generation)return;if(!result.state&&!staff)throw Error('Your application is being prepared by the A+ Skills team. Please check back after your team has initialized it.');revision=result.revision;Object.assign(window.APlusSettings,result.settings||{});window.PortalApplication.start(access,result.state,result.student.name||'Student');connection.hydrating=false;connection.ready=true;layout.hidden=false;layout.inert=false;baseline=serialize();message('Application loaded.');window.PortalApplication.openTestReference();
 // Persist the blank, non-demo initial application only after staff explicitly opens an assigned student.
 if(!result.state){baseline=JSON.stringify({data:{student:[],parent:[]}});connection.changed();}window.PortalApplication.render();if(staff)openMasterReference();
 }catch(err){if(g===generation)message(err.message+' Contact A+ Skills if you need assistance.',true);}});
