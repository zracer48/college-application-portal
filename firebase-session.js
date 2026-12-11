import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-auth.js';
import {getFirestore,doc,getDoc,collection,getDocs,getDocFromServer,getDocsFromServer,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/12.4.0/firebase-firestore.js';
import {firebaseConfig} from './firebase-config.js';
import {createSparkStore} from './spark-store.js';
const app=initializeApp(firebaseConfig),auth=getAuth(app),db=getFirestore(app);
export {auth,db,onAuthStateChanged,signInWithEmailAndPassword,signOut,doc,getDoc,collection,getDocs};
export async function principal(user){const snap=await getDocFromServer(doc(db,'planningUsers',user.uid));return snap.exists()?snap.data():null;}
export const planningCall=createSparkStore({db,auth,sdk:{doc,getDoc,collection,getDocs,getDocFromServer,getDocsFromServer,runTransaction,serverTimestamp}});
