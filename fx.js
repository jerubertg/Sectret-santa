let cv,x,ps=[],run=false;
export const initFx=c=>{cv=c;x=c.getContext('2d');const rs=()=>{cv.width=innerWidth;cv.height=innerHeight};rs();addEventListener('resize',rs)};
const loop=()=>{x.clearRect(0,0,cv.width,cv.height);ps=ps.filter(p=>p.l>0);
 for(const p of ps){p.vy+=p.g;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=p.vr;p.l-=1;x.save();x.globalAlpha=Math.min(1,p.l/30);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;
  if(p.s){x.beginPath();x.arc(0,0,p.w,0,7);x.fill()}else x.fillRect(-p.w/2,-p.h/2,p.w,p.h);x.restore()}
 if(ps.length)requestAnimationFrame(loop);else run=false};
const add=a=>{ps.push(...a);if(!run){run=true;requestAnimationFrame(loop)}};
const C=['#ffd86b','#e04452','#5dcaa5','#85b7eb','#ffffff'];
export const burst=(px,py)=>add(Array.from({length:120},()=>{const a=Math.random()*6.283,v=Math.random()*11+4;return{x:px,y:py,vx:Math.cos(a)*v,vy:Math.sin(a)*v-7,g:.28,r:0,vr:(Math.random()-.5)*.4,l:110+Math.random()*60,w:Math.random()*6+4,h:Math.random()*9+5,c:C[Math.random()*5|0]}}));
export const trail=(px,py)=>add([{x:px,y:py,vx:(Math.random()-.5)*1.2,vy:Math.random()*1.2,g:.03,r:0,vr:0,l:32,w:Math.random()*2.2+1,s:1,c:'#ffe9a0'}]);
