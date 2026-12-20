import {useEffect, useRef, useState} from 'react';
import {motion, useReducedMotion} from 'framer-motion';
import {santaSvg} from './santa.js';
import {initFx, burst, trail} from './fx.js';
import './styles.css';

function Snow() {
  const ref = useRef();
  useEffect(() => {
    const c = ref.current, x = c.getContext('2d');
    let w, h, id, t = 0;
    const m = matchMedia('(max-width:700px)').matches;
    const L = [{ n: m ? 40 : 90, r: 1.2, v: .5, z: .4 }, { n: m ? 25 : 50, r: 2.2, v: 1, z: .7 }, { n: m ? 10 : 22, r: 4, v: 1.8, z: 1 }];
    const f = L.flatMap(l => Array.from({ length: l.n }, () => ({ ...l, x: Math.random(), y: Math.random(), d: Math.random() * 6 })));
    const rs = () => { w = c.width = innerWidth; h = c.height = innerHeight };
    rs();
    addEventListener('resize', rs);
    const tick = () => {
      t += .01;
      const wind = Math.sin(t * .6) * .8 + Math.sin(t * .23) * .5;
      x.clearRect(0, 0, w, h);
      for (const p of f) {
        p.y += p.v * .0016 * (h / 700);
        p.x += wind * p.z * .0006 + Math.sin(p.d + t * 2) * .0004 * p.z;
        p.d += .01;
        if (p.y > 1.02) { p.y = -.02; p.x = Math.random() }
        if (p.x > 1.02) p.x = -.02;
        if (p.x < -.02) p.x = 1.02;
        x.globalAlpha = .35 + p.z * .6;
        x.fillStyle = '#fff';
        x.beginPath();
        x.arc(p.x * w, p.y * h, p.r, 0, 7);
        x.fill()
      }
      id = requestAnimationFrame(tick)
    };
    tick();
    return () => { cancelAnimationFrame(id); removeEventListener('resize', rs) }
  }, []);
  return <canvas ref={ref} className="snow" />
}

function Scene() {
  const rm = useReducedMotion();
  return (
    <>
      <div className="aurora" />
      <div className="moon" />
      <i className="ss" />
      <i className="ss s2" />
      <i className="ss s3" />
      <Snow />
      {!rm && <motion.div className="sleigh" initial={{ x: '-45vw' }} animate={{ x: '110vw', y: [0, -30, 10, -24, 0], rotate: [-2, 2, -1, 2, -2] }} transition={{ x: { duration: 20, repeat: Infinity, ease: 'linear' }, y: { duration: 10, repeat: Infinity, ease: 'easeInOut' }, rotate: { duration: 10, repeat: Infinity, ease: 'easeInOut' } }} dangerouslySetInnerHTML={{ __html: santaSvg() }} />}
      <div className="village" />
      <div className="trees">🎄🏠🎄🏠🎄</div>
    </>
  )
}

function Music() {
  const a = useRef();
  const [on, set] = useState(sessionStorage.m === '1');
  const t = () => { const n = !on; set(n); sessionStorage.m = n ? '1' : '0'; n ? a.current.play().catch(() => {}) : a.current.pause() };
  return <><audio ref={a} src="/music.mp3" loop preload="none" /><button className="music ghost" onClick={t}>{on ? '🔊 MUSIC ON' : '🔇 MUSIC OFF'}</button></>
}

const Card = ({ children }) => <motion.div className="card" initial={{ opacity: 0, y: 40, scale: .94 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ type: "spring", stiffness: 110, damping: 14 }}>{children}</motion.div>;

function Gift({ open }) {
  return (
    <svg width="170" height="150" viewBox="0 0 130 120" style={{ overflow: 'visible' }}>
      <motion.circle cx="65" cy="60" r="26" fill="#ffd86b" initial={{ scale: 0, opacity: 0 }} animate={open ? { scale: [0, 4, 5], opacity: [.9, .4, 0] } : {}} transition={{ duration: 1.4 }} style={{ transformBox: 'fill-box', transformOrigin: 'center' }} />
      {open && <g className="rays">{[0, 45, 90, 135].map(a => <rect key={a} x="62" y="-90" width="6" height="300" fill="#ffd86b33" transform={`rotate(${a} 65 60)`} />)}</g>}
      <rect x="20" y="48" width="90" height="64" rx="4" fill="#c62835" /><rect x="58" y="48" width="14" height="64" fill="#ffd86b" />
      <motion.g animate={open ? { y: -70, x: 18, rotate: -28, opacity: 0 } : { y: [0, -3, 0] }} transition={open ? { type: 'spring', stiffness: 90, damping: 9 } : { repeat: Infinity, duration: 1.6 }} style={{ transformBox: 'fill-box', originX: 0, originY: 1 }}>
        <rect x="14" y="36" width="102" height="18" rx="4" fill="#e04452" /><rect x="58" y="36" width="14" height="18" fill="#ffd86b" /><ellipse cx="47" cy="28" rx="20" ry="11" fill="#ffd86b" /><ellipse cx="83" cy="28" rx="20" ry="11" fill="#ffd86b" />
      </motion.g>
    </svg>
  )
}

function Reveal() {
  const [ph, setPh] = useState(0), ref = useRef();
  const go = () => {
    if (ph) return;
    setPh(1);
    setTimeout(() => {
      setPh(2);
      const b = ref.current.getBoundingClientRect();
      burst(b.left + b.width / 2, b.top + b.height / 2);
      setTimeout(() => burst(innerWidth * .25, innerHeight * .6), 500);
      setTimeout(() => burst(innerWidth * .75, innerHeight * .6), 800)
    }, 900)
  };
  return (
    <Card>
      <div ref={ref} className={ph === 1 ? 'gift shake' : 'gift'} style={{ display: 'inline-block' }} onClick={go}><Gift open={ph === 2} /></div>
      {ph < 2 ? <div><button disabled={ph === 1} onClick={go}>REVEAL MY SECRET SANTA</button></div> : <>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: .6 }}>WELCOME TO THE SECRET SANTA REVEAL</motion.p>
      </>}
    </Card>
  )
}

export default function App() {
  const fx = useRef();
  useEffect(() => {
    initFx(fx.current);
    const mv = e => trail(e.clientX, e.clientY);
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches) addEventListener('pointermove', mv);
    return () => removeEventListener('pointermove', mv)
  }, []);
  return (
    <>
      <canvas ref={fx} style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 9 }} />
      <Scene />
      <Music />
      <div className="wrap">
        <Reveal />
      </div>
    </>
  )
}
