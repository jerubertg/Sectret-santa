import {useEffect,useRef,useState} from 'react';
import {motion,useReducedMotion} from 'framer-motion';
import {onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'firebase/auth';
import {auth,call} from './firebase';import {santaSvg} from './santa.js';import {initFx,burst,trail} from './fx.js';import './styles.css';

function Snow(){const ref=useRef();useEffect(()=>{const c=ref.current,x=c.getContext('2d');let w,h,id,t=0;
 const m=matchMedia('(max-width:700px)').matches;
 const L=[{n:m?40:90,r:1.2,v:.5,z:.4},{n:m?25:50,r:2.2,v:1,z:.7},{n:m?10:22,r:4,v:1.8,z:1}];
 const f=L.flatMap(l=>Array.from({length:l.n},()=>({...l,x:Math.random(),y:Math.random(),d:Math.random()*6})));
 const rs=()=>{w=c.width=innerWidth;h=c.height=innerHeight};rs();addEventListener('resize',rs);
 const tick=()=>{t+=.01;const wind=Math.sin(t*.6)*.8+Math.sin(t*.23)*.5;x.clearRect(0,0,w,h);
  for(const p of f){p.y+=p.v*.0016*(h/700);p.x+=wind*p.z*.0006+Math.sin(p.d+t*2)*.0004*p.z;p.d+=.01;if(p.y>1.02){p.y=-.02;p.x=Math.random()}if(p.x>1.02)p.x=-.02;if(p.x<-.02)p.x=1.02;
   x.globalAlpha=.35+p.z*.6;x.fillStyle='#fff';x.beginPath();x.arc(p.x*w,p.y*h,p.r,0,7);x.fill()}
  id=requestAnimationFrame(tick)};tick();
 return()=>{cancelAnimationFrame(id);removeEventListener('resize',rs)}},[]);return<canvas ref={ref} className="snow"/>}

function Scene(){const rm=useReducedMotion();return<>
  <div className="aurora"/><div className="moon"/><i className="ss"/><i className="ss s2"/><i className="ss s3"/><Snow/>
  {!rm&&<motion.div className="sleigh" initial={{x:'-45vw'}} animate={{x:'110vw',y:[0,-30,10,-24,0],rotate:[-2,2,-1,2,-2]}} transition={{x:{duration:20,repeat:Infinity,ease:'linear'},y:{duration:10,repeat:Infinity,ease:'easeInOut'},rotate:{duration:10,repeat:Infinity,ease:'easeInOut'}}} dangerouslySetInnerHTML={{__html:santaSvg()}}/>}
  <div className="village"/><div className="trees">🎄🏠🎄🏠🎄</div></>}

function Music(){const a=useRef();const [on,set]=useState(sessionStorage.m==='1');
  const t=()=>{const n=!on;set(n);sessionStorage.m=n?'1':'0';n?a.current.play().catch(()=>{}):a.current.pause()};
  return<><audio ref={a} src="/music.mp3" loop preload="none"/><button className="music ghost" onClick={t}>{on?'🔊 Music ON':'🔇 Music OFF'}</button></>}

const Card=({children})=><motion.div className="card" initial={{opacity:0,y:40,scale:.94}} animate={{opacity:1,y:0,scale:1}} transition={{type:"spring",stiffness:110,damping:14}}>{children}</motion.div>;

function Register({back}){const [inv,setInv]=useState([]),[s,setS]=useState(1),[f,setF]=useState({}),[m,setM]=useState('');
  useEffect(()=>{call('listInvites').then(setInv)},[]);const u=k=>e=>setF({...f,[k]:e.target.value});
  const go=fn=>async()=>{setM('');try{await fn()}catch(e){setM(e.message)}};
  return<Card><h2>Register</h2>
   {s===1?<><select value={f.pid||''} onChange={u('pid')}><option value="">Select your name</option>{inv.map(i=><option key={i.id} value={i.id}>{i.name}</option>)}</select>
    <input placeholder="Private registration code" value={f.code||''} onChange={u('code')}/><input type="email" placeholder="Your email" value={f.email||''} onChange={u('email')}/>
    <button onClick={go(async()=>{await call('requestOtp',{kind:'register',pid:f.pid,code:f.code,email:f.email});setS(2)})}>Send OTP</button></>
   :<><input inputMode="numeric" maxLength={6} placeholder="6-digit OTP" value={f.otp||''} onChange={u('otp')}/><input type="password" placeholder="Create password (8+)" value={f.password||''} onChange={u('password')}/>
    <button onClick={go(async()=>{await call('verifyRegistration',{pid:f.pid,email:f.email,otp:f.otp,password:f.password});await signInWithEmailAndPassword(auth,f.email,f.password)})}>Complete</button></>}
   <div className="msg">{m}</div><button className="ghost" onClick={back}>Back</button></Card>}

function Login({back,reset}){const [e,setE]=useState(''),[p,setP]=useState(''),[m,setM]=useState('');
  return<Card><h2>Login</h2><input type="email" placeholder="Email" value={e} onChange={x=>setE(x.target.value)}/><input type="password" placeholder="Password" value={p} onChange={x=>setP(x.target.value)}/>
   <button onClick={()=>signInWithEmailAndPassword(auth,e,p).catch(()=>setM('Incorrect email or password'))}>Login</button>
   <div className="msg">{m}</div><button className="ghost" onClick={reset}>Forgot password</button><button className="ghost" onClick={back}>Back</button></Card>}

function Reset({back}){const [s,setS]=useState(1),[f,setF]=useState({}),[m,setM]=useState('');const u=k=>e=>setF({...f,[k]:e.target.value});
  const go=fn=>async()=>{setM('');try{await fn()}catch(e){setM(e.message)}};
  return<Card><h2>Reset password</h2><input type="email" placeholder="Email" value={f.email||''} onChange={u('email')}/>
   {s===1?<button onClick={go(async()=>{await call('requestOtp',{kind:'reset',email:f.email});setS(2)})}>Send OTP</button>
   :<><input inputMode="numeric" maxLength={6} placeholder="6-digit OTP" onChange={u('otp')}/><input type="password" placeholder="New password" onChange={u('password')}/>
   <button onClick={go(async()=>{await call('confirmReset',f);setM('Done. Please log in.');setTimeout(back,1200)})}>Set password</button></>}
   <div className="msg">{m}</div><button className="ghost" onClick={back}>Back</button></Card>}

function Gift({open}){return<svg width="170" height="150" viewBox="0 0 130 120" style={{overflow:'visible'}}>
 <motion.circle cx="65" cy="60" r="26" fill="#ffd86b" initial={{scale:0,opacity:0}} animate={open?{scale:[0,4,5],opacity:[.9,.4,0]}:{}} transition={{duration:1.4}} style={{transformBox:'fill-box',transformOrigin:'center'}}/>
 {open&&<g className="rays">{[0,45,90,135].map(a=><rect key={a} x="62" y="-90" width="6" height="300" fill="#ffd86b33" transform={`rotate(${a} 65 60)`}/>)}</g>}
 <rect x="20" y="48" width="90" height="64" rx="4" fill="#c62835"/><rect x="58" y="48" width="14" height="64" fill="#ffd86b"/>
 <motion.g animate={open?{y:-70,x:18,rotate:-28,opacity:0}:{y:[0,-3,0]}} transition={open?{type:'spring',stiffness:90,damping:9}:{repeat:Infinity,duration:1.6}} style={{transformBox:'fill-box',originX:0,originY:1}}>
  <rect x="14" y="36" width="102" height="18" rx="4" fill="#e04452"/><rect x="58" y="36" width="14" height="18" fill="#ffd86b"/><ellipse cx="47" cy="28" rx="20" ry="11" fill="#ffd86b"/><ellipse cx="83" cy="28" rx="20" ry="11" fill="#ffd86b"/></motion.g></svg>}

function Reveal(){const [r,setR]=useState(null),[ph,setPh]=useState(0),ref=useRef();useEffect(()=>{call('getMyAssignment').then(setR)},[]);
  const go=()=>{if(ph)return;setPh(1);setTimeout(()=>{setPh(2);const b=ref.current.getBoundingClientRect();burst(b.left+b.width/2,b.top+b.height/2);
    setTimeout(()=>burst(innerWidth*.25,innerHeight*.6),500);setTimeout(()=>burst(innerWidth*.75,innerHeight*.6),800)},900)};
  if(!r)return<Card>Loading…</Card>;if(r.pending)return<Card><h2>🎁 Almost there</h2><p>The draw hasn't happened yet. Check back soon!</p></Card>;
  return<Card><div ref={ref} className={ph===1?'gift shake':'gift'} style={{display:'inline-block'}} onClick={go}><Gift open={ph===2}/></div>
   {ph<2?<div><button disabled={ph===1} onClick={go}>REVEAL MY SECRET SANTA</button></div>:<>
   <motion.p initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.6}}>YOUR SECRET SANTA PERSON IS…</motion.p>
   <div className="name">{[...r.toName].map((c,i)=><motion.span key={i} style={{display:'inline-block',whiteSpace:'pre'}} initial={{opacity:0,y:40,scale:.3,rotate:-20}} animate={{opacity:1,y:0,scale:1,rotate:0}} transition={{delay:1+i*.09,type:'spring',stiffness:200,damping:11}}>{c}</motion.span>)}</div></>}</Card>}

function Admin(){const [d,setD]=useState(null),[codes,setC]=useState({}),[m,setM]=useState('');
  const load=()=>call('adminState').then(setD).catch(e=>setM(e.message));useEffect(()=>{load()},[]);
  const run=fn=>async()=>{setM('');try{await fn();await load()}catch(e){setM(e.message)}};
  if(!d)return<Card>Loading…<div className="msg">{m}</div></Card>;
  const reg=d.people.filter(p=>p.registered).length;
  return<Card><h2>Admin</h2>{!d.people.length&&<button onClick={run(()=>call('adminSeed'))}>Create 10 participants</button>}
   {d.people.map(p=><div className="row" key={p.id}>{p.registered?<span>{p.name} ✅</span>:<input defaultValue={p.name} onBlur={e=>e.target.value!==p.name&&run(()=>call('adminRename',{pid:p.id,name:e.target.value}))()}/>}
    {!p.registered&&<button className="ghost" onClick={run(async()=>{const r=await call('adminCode',{pid:p.id});setC(c=>({...c,[p.id]:r.code}))})}>{codes[p.id]||(p.hasCode?'New code':'Get code')}</button>}</div>)}
   <p>{reg}/10 registered · Draw: {d.drawn?'DONE':'pending'}</p>
   <button disabled={reg<10||d.drawn} onClick={run(()=>call('runDraw'))}>Start the draw</button><div className="msg">{m}</div></Card>}

export default function App(){const [u,setU]=useState(undefined),[adm,setAdm]=useState(false),[v,setV]=useState('welcome'),[tab,setTab]=useState('reveal');
  const fx=useRef();useEffect(()=>{initFx(fx.current);const mv=e=>trail(e.clientX,e.clientY);if(!matchMedia('(prefers-reduced-motion:reduce)').matches)addEventListener('pointermove',mv);return()=>removeEventListener('pointermove',mv)},[]);
  useEffect(()=>onAuthStateChanged(auth,async x=>{setU(x);setAdm(x?!!(await x.getIdTokenResult(true)).claims.admin:false)}),[]);
  return<><canvas ref={fx} style={{position:'fixed',inset:0,pointerEvents:'none',zIndex:9}}/><Scene/><Music/><div className="wrap">{u===undefined?null:u?<div>
    {adm&&<div style={{textAlign:'center'}}><button className="ghost" onClick={()=>setTab('reveal')}>My Santa</button><button className="ghost" onClick={()=>setTab('admin')}>Admin</button></div>}
    {tab==='admin'&&adm?<Admin/>:<Reveal/>}<div style={{textAlign:'center'}}><button className="ghost" onClick={()=>signOut(auth)}>Logout</button></div></div>
   :v==='welcome'?<Card><h1>{[...'SECRET SANTA'].map((c,i)=><motion.span key={i} initial={{opacity:0,y:-30,filter:'blur(8px)'}} animate={{opacity:1,y:0,filter:'blur(0px)'}} transition={{delay:.3+i*.06,type:'spring',stiffness:120}} style={{display:'inline-block',whiteSpace:'pre'}}>{c}</motion.span>)}</h1><h2>THE MAGIC OF CHRISTMAS</h2><p><i>“One name. One surprise. A little Christmas magic.”</i></p>
     <button onClick={()=>setV('register')}>BEGIN THE JOURNEY</button><br/><button className="ghost" onClick={()=>setV('login')}>I already have an account</button></Card>
   :v==='register'?<Register back={()=>setV('welcome')}/>:v==='login'?<Login back={()=>setV('welcome')} reset={()=>setV('reset')}/>:<Reset back={()=>setV('login')}/>}</div></>}
