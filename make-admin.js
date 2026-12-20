// usage: GOOGLE_APPLICATION_CREDENTIALS=key.json node scripts/make-admin.js you@mail.com
const a=require('../functions/node_modules/firebase-admin');a.initializeApp();
a.auth().getUserByEmail(process.argv[2]).then(u=>a.auth().setCustomUserClaims(u.uid,{admin:true})).then(()=>console.log('admin set'));
