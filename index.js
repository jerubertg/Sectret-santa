const {onCall,HttpsError}=require('firebase-functions/v2/https');
const {defineSecret}=require('firebase-functions/params');
const admin=require('firebase-admin');const crypto=require('crypto');const nodemailer=require('nodemailer');
admin.initializeApp();const db=admin.firestore();
const SMTP_URL=defineSecret('SMTP_URL'),PEPPER=defineSecret('OTP_PEPPER');
const o={secrets:[SMTP_URL,PEPPER],region:'us-central1'};
const h=v=>crypto.createHmac('sha256',PEPPER.value()).update(String(v)).digest('hex');
const eq=(a,b)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&crypto.timingSafeEqual(x,y)};
const bad=(m='Invalid or expired code')=>new HttpsError('invalid-argument',m);
const str=(v,n=120)=>{if(typeof v!=='string'||!v||v.length>n)throw bad('Invalid input');return v.trim()};
const needAdmin=r=>{if(!r.auth?.token.admin)throw new HttpsError('permission-denied','Admin only')};

async function sendOtp(id,email){
  const ref=db.doc('otps/'+id),now=Date.now(),s=await ref.get(),d=s.data()||{};
  if(d.last&&now-d.last<60000)throw new HttpsError('resource-exhausted','Wait 60s before resending');
  const win=d.winStart&&now-d.winStart<3600000?d.winStart:now,sends=win===d.winStart?(d.sends||0):0;
  if(sends>=5)throw new HttpsError('resource-exhausted','Too many codes. Try later.');
  const otp=String(crypto.randomInt(0,1000000)).padStart(6,'0');
  await ref.set({hash:h(id+otp),exp:now+300000,attempts:0,last:now,winStart:win,sends:sends+1});
  await nodemailer.createTransport(SMTP_URL.value()).sendMail({to:email,from:process.env.MAIL_FROM||undefined,
    subject:'Your Secret Santa code',text:`Your 6-digit code is ${otp}. It expires in 5 minutes.`});
}
async function useOtp(id,otp){
  if(!/^\d{6}$/.test(otp))throw bad();
  const ok=await db.runTransaction(async t=>{const r=db.doc('otps/'+id),s=await t.get(r);if(!s.exists)return false;const d=s.data();
    if(d.exp<Date.now()||d.attempts>=5){t.delete(r);return false}
    if(!eq(d.hash,h(id+otp))){t.update(r,{attempts:d.attempts+1});return false}
    t.delete(r);return true});
  if(!ok)throw bad();
}
const pw=p=>{if(typeof p!=='string'||p.length<8||p.length>100)throw bad('Password must be 8+ characters');return p};
const email=e=>{e=str(e,200).toLowerCase();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))throw bad('Invalid email');return e};

exports.listInvites=onCall(o,async()=>{const s=await db.collection('participants').where('registered','==',false).get();
  return s.docs.map(d=>({id:d.id,name:d.data().name}))});

exports.requestOtp=onCall(o,async r=>{
  const kind=r.data.kind,em=email(r.data.email);
  if(kind==='register'){
    const pid=str(r.data.pid),code=str(r.data.code),p=await db.doc('participants/'+pid).get();
    if(!p.exists||p.data().registered||!p.data().codeHash||!eq(p.data().codeHash,h('code'+code)))throw bad('Name or registration code is incorrect');
    if(!(await db.collection('participants').where('email','==',em).limit(1).get()).empty)throw bad('Email already used');
    await sendOtp('register_'+pid,em);
  }else if(kind==='reset'){
    const q=await db.collection('participants').where('email','==',em).limit(1).get();
    if(!q.empty)await sendOtp('reset_'+q.docs[0].id,em); // same response either way
  }else throw bad();
  return{ok:true};
});

exports.verifyRegistration=onCall(o,async r=>{
  const pid=str(r.data.pid),em=email(r.data.email),pass=pw(r.data.password);
  await useOtp('register_'+pid,str(r.data.otp,6));
  const ref=db.doc('participants/'+pid);
  const p=await ref.get();if(!p.exists||p.data().registered)throw bad('Already registered');
  let u;try{u=await admin.auth().createUser({email:em,password:pass,emailVerified:true,displayName:p.data().name})}
  catch(e){throw bad('Email already used')}
  await ref.update({registered:true,uid:u.uid,email:em,registeredAt:Date.now()});
  return{ok:true};
});

exports.confirmReset=onCall(o,async r=>{
  const em=email(r.data.email),pass=pw(r.data.password);
  const q=await db.collection('participants').where('email','==',em).limit(1).get();
  if(q.empty)throw bad();
  await useOtp('reset_'+q.docs[0].id,str(r.data.otp,6));
  await admin.auth().updateUser(q.docs[0].data().uid,{password:pass});return{ok:true};
});

exports.adminState=onCall(o,async r=>{needAdmin(r);
  const [p,m]=await Promise.all([db.collection('participants').get(),db.doc('meta/draw').get()]);
  return{drawn:!!m.data()?.done,people:p.docs.map(d=>({id:d.id,name:d.data().name,registered:d.data().registered,hasCode:!!d.data().codeHash})).sort((a,b)=>a.id.localeCompare(b.id))}});

exports.adminSeed=onCall(o,async r=>{needAdmin(r);
  if(!(await db.collection('participants').limit(1).get()).empty)throw bad('Already seeded');
  const n=['SHEEJA','MAHESH','RAJU','SHOBIKA','RAJESH','SARANYA','RESHMA','RENSU','ABIN','SRUBI'],b=db.batch();
  n.forEach((x,i)=>b.set(db.doc('participants/p'+String(i+1).padStart(2,'0')),{name:x,registered:false}));await b.commit();return{ok:true}});

exports.adminRename=onCall(o,async r=>{needAdmin(r);const ref=db.doc('participants/'+str(r.data.pid)),s=await ref.get();
  if(!s.exists||s.data().registered)throw bad('Cannot rename');await ref.update({name:str(r.data.name,40)});return{ok:true}});

exports.adminCode=onCall(o,async r=>{needAdmin(r);const ref=db.doc('participants/'+str(r.data.pid)),s=await ref.get();
  if(!s.exists||s.data().registered)throw bad('Cannot issue code');
  const code=crypto.randomBytes(4).toString('hex').toUpperCase();
  await ref.update({codeHash:h('code'+code)});return{code}}); // shown once; reissue to replace

exports.runDraw=onCall(o,async r=>{needAdmin(r);
  await db.runTransaction(async t=>{
    const mref=db.doc('meta/draw'),m=await t.get(mref);if(m.exists&&m.data().done)throw bad('Draw already done');
    const ps=await t.get(db.collection('participants'));
    if(ps.size!==10||ps.docs.some(d=>!d.data().registered))throw bad('All 10 must register first');
    const a=ps.docs.map(d=>({uid:d.data().uid,name:d.data().name}));
    for(let i=a.length-1;i>0;i--){const j=crypto.randomInt(0,i);[a[i],a[j]]=[a[j],a[i]]} // Sattolo: one cycle, no self-assignment
    a.forEach((x,i)=>t.set(db.doc('assignments/'+x.uid),{toName:a[(i+1)%a.length].name}));
    t.set(mref,{done:true,at:Date.now()});
  });return{ok:true}});

exports.getMyAssignment=onCall(o,async r=>{
  if(!r.auth)throw new HttpsError('unauthenticated','Sign in');
  const s=await db.doc('assignments/'+r.auth.uid).get();
  return s.exists?{toName:s.data().toName}:{pending:true}});
