import {auth,db,onAuthStateChanged,signInWithEmailAndPassword,signOut,doc,getDoc,principal} from './firebase-session.js?v=82';
const $=id=>document.getElementById(id);let loadVersion=0;
// The two login forms set the requested mode explicitly. A restored session uses its account role.
$('loginType').value='student';
const entryURL=new URL(location.href);
if(entryURL.searchParams.get('login')==='staff'){
 entryURL.searchParams.delete('login');
 history.replaceState(history.state,'',entryURL.href);
}
function showSection(id){['loadingSection','loginSection','dashboardSection'].forEach(x=>$(x).classList.toggle('hidden',x!==id));}
function setLink(linkId,unavailableId,url){const link=$(linkId),fallback=$(unavailableId);link.classList.add('hidden');fallback.classList.add('hidden');link.removeAttribute('href');try{const parsed=new URL(url);if(parsed.protocol!=='https:')throw Error();link.href=parsed.href;link.classList.remove('hidden');}catch{fallback.classList.remove('hidden');}}
// Rebuild from the untouched template so links and student details never carry over.
const dashboard=$('dashboardSection');
const fullTemplate=dashboard.cloneNode(true);
const heading=document.querySelector('.header-title').firstChild;
const footer=document.querySelector('footer');
const original={heading:heading.data,footer:footer.textContent,title:document.title};
function resetDashboard(){
 dashboard.classList.add('hidden');
 dashboard.replaceChildren();
 heading.data=original.heading;
 footer.textContent=original.footer;
 document.title=original.title;
}
function renderDashboard(student){
 const prep=String(student.programType??'').trim().toLowerCase()==='testprep';
 const view=fullTemplate.cloneNode(true);
 const welcome=view.querySelector('.welcome');
 welcome.querySelector('#welcomeName').textContent='Welcome, '+(student.name||'Student')+'!';
 if(prep){
  const testing=view.querySelector('#step-one');
  testing.querySelector('.step-label').remove();
  testing.querySelector('h2').textContent='Your test prep resources';
  welcome.querySelector('.muted').textContent='Access your SAT/ACT materials and continue your Desmos training.';
  dashboard.replaceChildren(welcome,testing);
  heading.data='SAT/ACT Test Prep ';
  footer.textContent='© A+ Skills Tutoring | SAT/ACT Test Prep';
  document.title='A+ Skills | SAT/ACT Test Prep';
 }else{
  dashboard.replaceChildren(...view.childNodes);
  $('applicationLink').href='application/index.html';
  $('applicationLink').classList.remove('hidden');
  $('applicationUnavailable').classList.add('hidden');
  setLink('documentsLink','documentsUnavailable',student.documentsFolderUrl);
 }
 showSection('dashboardSection');
}
function bindLogin(prefix,mode){
 const id=name=>prefix?prefix+name[0].toUpperCase()+name.slice(1):name;
 $(id('loginForm')).addEventListener('submit',async e=>{
  e.preventDefault();$('loginType').value=mode;$(id('loginError')).classList.add('hidden');
  ['loginButton','staffLoginButton'].forEach(x=>$(x).disabled=true);$(id('loginButton')).textContent='Signing In…';
  try{const credential=await signInWithEmailAndPassword(auth,$(id('email')).value.trim(),$(id('password')).value);$(id('password')).value='';const signedInUser=credential?.user||auth.currentUser;if(signedInUser)await routeUser(signedInUser);}
  catch{$(id('loginError')).textContent='Unable to sign in. Check your email and password, or contact A+ Skills.';$(id('loginError')).classList.remove('hidden');}
  finally{['loginButton','staffLoginButton'].forEach(x=>$(x).disabled=false);$(id('loginButton')).textContent='Sign In';}
 });
}
bindLogin('','student');bindLogin('staff','staff');
$('logoutButton').onclick=async()=>{try{await signOut(auth);}catch{alert('Unable to log out. Please try again.');}};
async function routeUser(user){const version=++loadVersion;resetDashboard();const valid=()=>version===loadVersion&&auth.currentUser?.uid===user?.uid;if(!user){$('dashboardSection').classList.add('hidden');$('logoutButton').classList.add('hidden');showSection('loginSection');return;}$('logoutButton').classList.remove('hidden');$('loadingSection').textContent='Loading your portal…';showSection('loadingSection');try{
 let access;try{access=await principal(user);}catch{access=null;}if(!valid())return;
 if(['staff','admin'].includes(access?.role)){location.replace('staff.html');return;}
 if($('loginType').value==='staff')throw Error('This account does not have staff access. Use Student / Family login, or ask an administrator to configure your staff account.');
 const snap=await getDoc(doc(db,'students',user.uid));if(!valid())return;if(!snap.exists())throw Error('Student profile not found. Please contact A+ Skills to verify your account setup.');
 renderDashboard(snap.data());
 }catch(err){if(!valid())return;$('loadingSection').textContent=err.message;showSection('loadingSection');const back=document.createElement('button');back.textContent='Return to login';back.onclick=()=>signOut(auth);$('loadingSection').append(document.createElement('br'),back);}}
onAuthStateChanged(auth,routeUser);
