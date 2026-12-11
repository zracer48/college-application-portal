'use strict';
const {initializeApp}=require('firebase-admin/app'),{getFirestore}=require('firebase-admin/firestore'),P=require('./firebase-planning.cjs');
async function main(){if(!process.env.PLANNING_PROVIDER_URL||!process.env.PLANNING_PROVIDER_TOKEN||!process.env.PLANNING_MAIL_FROM)throw Error('Provider configuration required');initializeApp();const sent=await P.deliver(getFirestore(),P.webhookProvider({url:process.env.PLANNING_PROVIDER_URL,token:process.env.PLANNING_PROVIDER_TOKEN}),process.env.PLANNING_MAIL_FROM);console.log(JSON.stringify({sent}));await getFirestore().terminate();}
if(require.main===module)main().catch(()=>{console.error('Delivery worker failed');process.exitCode=1});
