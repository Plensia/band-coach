/* The coach: a jointed figure drawn on canvas. Angles: 0 = down, 90 = forward (right), 180 = up. */
(() => {
const R = Math.PI/180, L = {th:72, sh:70, to:84, ua:50, fa:46};
const C = {skin:'#7b4a30', skinFar:'#5f3723', hair:'#1b1416', hairLine:'#4a3a3c', top:'#e8567c', topDk:'#c43f64',
  leg:'#23456b', legFar:'#182f4b', shoe:'#fbf7f2', shoeFar:'#d3cbd0', sole:'#e8567c', gold:'#e9b949',
  wall:'#ead9ea', wall2:'#e2cce3', floor:'#c79a78', skirt:'#f8f0f7', door:'#a8746a', doorDk:'#8a5b53', mat:'#6f3c86', strap:'#26222a'};
const BAND = {yellow:'#f2bd00', blue:'#2467dc', green:'#1da354', black:'#2b2b30', red:'#dc3232'};
const at = (p,a,l) => [p[0]+Math.sin(a*R)*l, p[1]+Math.cos(a*R)*l];

function ik(a, b, l1, l2, dir){
  const dx=b[0]-a[0], dy=b[1]-a[1];
  const d=Math.max(Math.abs(l1-l2)+.01, Math.min(Math.hypot(dx,dy), l1+l2-.01));
  const base=Math.atan2(dy,dx), k=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d));
  return [[a[0]+Math.cos(base+dir*k)*l1, a[1]+Math.sin(base+dir*k)*l1], [a[0]+Math.cos(base)*d, a[1]+Math.sin(base)*d]];
}
const lerp = (a,b,t) => typeof a==='number' ? a+(b-a)*t : Array.isArray(a) ? a.map((v,i)=>lerp(v,b[i],t)) : a;
function mix(p,q,t){ const o={}; for(const k in p) o[k]=k in q?lerp(p[k],q[k],t):p[k]; return o; }

const repTime = m => m.seq.reduce((s,x)=>s+x[1]+x[2],0);
function poseAt(m, time){
  let t=((time%repTime(m))+repTime(m))%repTime(m), prev=m.seq[m.seq.length-1][0];
  for(const [i,mv,hold,word] of m.seq){
    if(t<mv){
      const e=.5-.5*Math.cos(Math.PI*t/mv), p=mix(m.poses[prev],m.poses[i],e);
      if(m.lift) for(const f of ['fN','fF']) if(p[f] && Math.abs(m.poses[prev][f][0]-m.poses[i][f][0])>40) p[f][1]-=16*Math.sin(Math.PI*e);
      return {p,word};
    }
    t-=mv; if(t<hold) return {p:m.poses[i],word}; t-=hold; prev=i;
  }
  return {p:m.poses[prev],word:''};
}

function joints(m,p){
  const up=[Math.sin(p.t*R),-Math.cos(p.t*R)], front=[Math.cos(p.t*R),Math.sin(p.t*R)];
  const hip = p.neck ? [p.neck[0]-up[0]*L.to, p.neck[1]-up[1]*L.to] : [...p.hip];
  const j={up,front,view:m.view};
  const build=()=>{
    j.hip=hip; j.neck=[hip[0]+up[0]*L.to, hip[1]+up[1]*L.to];
    for(const s of ['N','F']){
      const sg = m.view==='front' ? (s==='N'?-1:1) : 0;           // front view: N = screen left
      const h=[hip[0]+sg*17,hip[1]], sh=m.view==='front'?[j.neck[0]+sg*27,j.neck[1]+9]:[j.neck[0]-up[0]*5,j.neck[1]-up[1]*5];
      let k,a,fa;
      if(p['l'+s]){ const [x,y,f]=p['l'+s]; const q=sg||1; k=at(h,x*q,L.th); a=at(k,y*q,L.sh); fa=f; }
      else { const f=p['f'+s]; [k,a]=ik(h,f,L.th,L.sh,m.view==='front'?-sg||-1:-1); fa=f[2]; }
      let e,w;
      if(p['a'+s]){ const [x,y]=p['a'+s], q=sg||1; e=at(sh,x*q,L.ua); w=at(e,y*q,L.fa); }
      else { const t=p['h'+s]; if(m.straight){ w=t; e=[(sh[0]+t[0])/2,(sh[1]+t[1])/2]; } else [e,w]=ik(sh,t,L.ua,L.fa,1); }
      j['h'+s]=h; j['s'+s]=sh; j['k'+s]=k; j['a'+s]=a; j['r'+s]=fa; j['e'+s]=e; j['w'+s]=w;
    }
  };
  build();
  if(m.ground){ hip[1]+=350-Math.max(j.aN[1],j.aF[1]); build(); }
  j.head = p.head ?? p.t*.7;
  j.hc=[j.neck[0]+Math.sin(j.head*R)*30, j.neck[1]-Math.cos(j.head*R)*30];
  return j;
}

function seg(c,a,b,r1,r2,col){
  const g=Math.atan2(b[1]-a[1],b[0]-a[0]);
  c.beginPath(); c.arc(a[0],a[1],r1,g+Math.PI/2,g-Math.PI/2); c.arc(b[0],b[1],r2,g-Math.PI/2,g+Math.PI/2); c.closePath(); c.fillStyle=col; c.fill();
}
const mid=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
function smooth(c,pts){
  c.beginPath(); const n=pts.length, m0=mid(pts[n-1],pts[0],.5); c.moveTo(...m0);
  for(let i=0;i<n;i++) c.quadraticCurveTo(...pts[i],...mid(pts[i],pts[(i+1)%n],.5));
  c.closePath();
}
function leg(c,j,s,front){
  const far=s==='F'&&!front, col=far?C.legFar:C.leg, h=j['h'+s],k=j['k'+s],a=j['a'+s];
  seg(c,mid(k,a,.7),a,6.5,5.5,far?C.skinFar:C.skin);
  seg(c,h,k,front?16.5:19,11.5,col); seg(c,k,mid(k,a,.34),11,11.5,col); seg(c,mid(k,a,.34),mid(k,a,.84),11.5,7,col);
  c.save(); c.translate(...a);
  if(front){ c.scale(s==='N'?-1:1,1); c.rotate(-j['r'+s]*R);
    c.fillStyle=C.shoe; c.beginPath(); c.moveTo(-7,-4); c.lineTo(7,-4); c.quadraticCurveTo(14,2,14,9); c.lineTo(-8,9); c.closePath(); c.fill();
    c.fillStyle=C.sole; c.fillRect(-8,7,22,3);
  } else { c.rotate(j['r'+s]*R);
    c.fillStyle=far?C.shoeFar:C.shoe; c.beginPath(); c.moveTo(-9,-6); c.lineTo(7,-6); c.quadraticCurveTo(13,0,22,1); c.quadraticCurveTo(28,3,27,9); c.lineTo(-11,9); c.quadraticCurveTo(-12,0,-9,-6); c.fill();
    c.fillStyle=far?C.topDk:C.sole; c.beginPath(); c.roundRect(-11,7,38,3.5,1.5); c.fill();
  }
  c.restore();
}
function cuff(c,k,a){ const m=mid(k,a,.86), g=Math.atan2(a[1]-k[1],a[0]-k[0]); c.save(); c.translate(...m); c.rotate(g); c.fillStyle=C.strap; c.beginPath(); c.roundRect(-7,-9.5,14,19,3); c.fill(); c.restore(); }
function arm(c,j,s,front,handle){
  const col=s==='F'&&!front?C.skinFar:C.skin, a=j['s'+s],e=j['e'+s],w=j['w'+s];
  seg(c,a,e,9.5,7,col); seg(c,e,w,7.2,4.8,col);
  c.beginPath(); c.arc(w[0],w[1],6.3,0,7); c.fillStyle=col; c.fill();
  if(handle){ c.save(); c.translate(...w); if(!front) c.rotate(Math.atan2(w[1]-e[1],w[0]-e[0])+Math.PI/2);
    c.fillStyle=C.strap; c.beginPath(); c.roundRect(-10,-3.5,20,7,3); c.fill(); c.fillStyle='#1da354'; c.fillRect(-5,-3.5,2,7); c.fillRect(3,-3.5,2,7); c.restore(); }
}
function torso(c,j,front,t){
  c.save(); c.translate(...j.hip); c.rotate(t*R);
  if(front){ const h=[[31,8],[32,-6],[21,-34],[24,-56],[31,-70],[27,-82],[9,-87]]; smooth(c,[...h,...h.map(([x,y])=>[-x,y]).reverse()]); }
  else smooth(c,[[14,12],[18,-4],[15,-26],[12,-38],[21,-58],[16,-74],[6,-85],[-7,-85],[-14,-72],[-14,-56],[-9,-35],[-16,-18],[-25,2],[-16,16]]);
  c.clip(); c.fillStyle=C.skin; c.fillRect(-60,-100,120,130);
  c.fillStyle=C.leg; c.fillRect(-60,-35,120,80); c.fillStyle=C.legFar; c.fillRect(-60,-35,120,5);
  c.fillStyle=C.top;
  if(front){ c.beginPath(); c.moveTo(-40,-46); c.lineTo(40,-46); c.lineTo(40,-64); c.lineTo(22,-66); c.lineTo(19,-90); c.lineTo(13,-90); c.quadraticCurveTo(12,-68,0,-68); c.quadraticCurveTo(-12,-68,-13,-90); c.lineTo(-19,-90); c.lineTo(-22,-66); c.lineTo(-40,-64); c.closePath(); c.fill(); }
  else { c.beginPath(); c.moveTo(-40,-46); c.lineTo(40,-46); c.lineTo(40,-68); c.quadraticCurveTo(8,-68,4,-90); c.lineTo(-4,-90); c.quadraticCurveTo(-6,-70,-40,-66); c.closePath(); c.fill(); }
  c.fillStyle=C.topDk; c.fillRect(-60,-49,120,4);
  c.restore();
}
function head(c,j,front){
  seg(c,[j.neck[0]-j.up[0]*4,j.neck[1]-j.up[1]*4],j.hc,8,7.5,C.skinFar);
  c.save(); c.translate(...j.hc); c.rotate(j.head*R); c.lineCap='round';
  const line=(col,w,f)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();f();c.stroke();};
  if(front){
    c.fillStyle=C.hair; c.beginPath(); c.arc(0,-27,11,0,7); c.fill(); c.beginPath(); c.ellipse(0,-4,18.5,20,0,0,7); c.fill();
    c.fillStyle=C.skin; c.beginPath(); c.moveTo(-15,-5); c.quadraticCurveTo(-10,-14,0,-14); c.quadraticCurveTo(10,-14,15,-5); c.bezierCurveTo(17,10,8,20,0,20); c.bezierCurveTo(-8,20,-17,10,-15,-5); c.fill();
    for(const x of [-10,-5,0,5,10]) line(C.hairLine,1,()=>{c.moveTo(x,-14+Math.abs(x)*.35);c.quadraticCurveTo(x*.7,-20,x*.3,-24);});
    for(const s of [-1,1]){ c.fillStyle='#fff'; c.beginPath(); c.ellipse(s*6.5,0,3.2,2.3,0,0,7); c.fill(); c.fillStyle=C.hair; c.beginPath(); c.arc(s*6.5,0,1.9,0,7); c.fill();
      line(C.hair,1.6,()=>{c.moveTo(s*3.5,-5);c.quadraticCurveTo(s*7,-7.5,s*11,-4.5);}); c.fillStyle=C.gold; c.beginPath(); c.arc(s*16,8,2,0,7); c.fill(); }
    line(C.skinFar,1.6,()=>{c.moveTo(-2,6);c.quadraticCurveTo(0,7.5,2,6);}); line('#a13d4b',2.2,()=>{c.moveTo(-4.5,11);c.quadraticCurveTo(0,14.5,4.5,11);});
  } else {
    c.fillStyle=C.hair; c.beginPath(); c.arc(-12,-23,10.5,0,7); c.fill();
    c.fillStyle=C.skin; c.beginPath(); c.moveTo(-6,-18); c.bezierCurveTo(6,-21,15,-16,14.5,-5); c.quadraticCurveTo(16,-1,19,3); c.quadraticCurveTo(18.5,5.5,15,5.5); c.quadraticCurveTo(18,8,15.5,10.5); c.quadraticCurveTo(16,17,9,18.5); c.quadraticCurveTo(-3,18,-9,8); c.closePath(); c.fill();
    c.fillStyle=C.hair; c.beginPath(); c.moveTo(13.5,-11); c.bezierCurveTo(12,-24,-8,-26,-15,-16); c.bezierCurveTo(-21,-6,-18,8,-10,12); c.quadraticCurveTo(-7,4,-3,1); c.quadraticCurveTo(1,-9,13.5,-11); c.fill();
    line(C.hairLine,1,()=>{c.moveTo(9,-13);c.quadraticCurveTo(0,-20,-9,-19);c.moveTo(1,-8);c.quadraticCurveTo(-6,-15,-12,-15);c.moveTo(-4,1);c.quadraticCurveTo(-12,-5,-14,-11);});
    c.fillStyle=C.skin; c.beginPath(); c.ellipse(-3,2,3,4.5,0,0,7); c.fill(); c.fillStyle=C.gold; c.beginPath(); c.arc(-3,8,2,0,7); c.fill();
    c.fillStyle='#fff'; c.beginPath(); c.ellipse(10.5,-2,2.6,2.2,0,0,7); c.fill(); c.fillStyle=C.hair; c.beginPath(); c.arc(11.5,-2,1.8,0,7); c.fill();
    line(C.hair,1.6,()=>{c.moveTo(7,-7);c.quadraticCurveTo(11,-9,14,-6.5);}); line('#a13d4b',1.8,()=>{c.moveTo(11,11);c.quadraticCurveTo(14,11.5,16,9.8);});
  }
  c.restore();
}
function bands(c,m,j,cols,z){
  if(!m.band||!cols.length) return;
  for(const b of m.band(j)) if((b.z||'front')===z) cols.forEach((n,i)=>{
    const o=(i-(cols.length-1)/2)*4; let len=0; for(let k=1;k<b.pts.length;k++) len+=Math.hypot(b.pts[k][0]-b.pts[k-1][0],b.pts[k][1]-b.pts[k-1][1]);
    c.strokeStyle=BAND[n]; c.lineWidth=Math.max(2.8,5.6-len/90); c.lineCap=c.lineJoin='round'; c.beginPath();
    const P=b.pts.map((p,k)=>k===0||k===b.pts.length-1?[p[0]+o*.35,p[1]]:[p[0]+o,p[1]-Math.abs(o)*.3]);
    c.moveTo(...P[0]);
    if(P.length===3) c.quadraticCurveTo(...P[1],...P[2]); else P.slice(1).forEach(p=>c.lineTo(...p));
    c.stroke();
  });
}
function scene(c,m,j){
  c.fillStyle=C.wall; c.fillRect(-400,-100,1200,440); c.fillStyle=C.wall2; c.beginPath(); c.arc(200,190,150,0,7); c.fill();
  c.fillStyle=C.skirt; c.fillRect(-400,330,1200,10); c.fillStyle=C.floor; c.fillRect(-400,340,1200,200);
  if(m.door==='behind'){ c.fillStyle=C.doorDk; c.fillRect(66,34,136,308); c.fillStyle=C.door; c.fillRect(72,40,124,302);
    c.strokeStyle=C.doorDk; c.lineWidth=2; c.strokeRect(86,56,96,110); c.strokeRect(86,190,96,130); c.fillStyle=C.gold; c.beginPath(); c.arc(82,200,5,0,7); c.fill(); }
  else if(m.door){ const x=m.door==='left'?38:346; c.fillStyle=C.doorDk; c.fillRect(x,30,16,332); c.fillStyle=C.door; c.fillRect(x+3,33,10,329);
    c.fillStyle=C.gold; c.beginPath(); c.arc(m.door==='left'?x+18:x-2,214,5,0,7); c.fill(); }
  if(m.anchor){ const [x,y]=m.anchor; c.fillStyle=C.strap; c.beginPath(); c.roundRect(x-9,y-6,18,12,3); c.fill(); }
  if(m.mat){ c.fillStyle=C.mat; c.beginPath(); c.roundRect(26,357,340,8,4); c.fill(); }
  else { c.fillStyle='rgba(60,25,40,.22)'; const xs=[j.aN[0],j.aF[0]], a=Math.min(...xs)-18, b=Math.max(...xs)+34; c.beginPath(); c.ellipse((a+b)/2,361,(b-a)/2+8,6,0,0,7); c.fill(); }
}
function draw(cv,m,time,cols=[],flip=false){
  const r=cv.getBoundingClientRect(); if(!r.width) return ''; const d=Math.min(window.devicePixelRatio||1,2.5), W=Math.round(r.width*d), H=Math.round(r.height*d);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;}
  const c=cv.getContext('2d'), k=Math.min(W/372,H/372); c.setTransform(1,0,0,1,0,0);
  c.translate(W/2,H); c.scale(flip?-k:k,k); c.translate(-200,-386);
  const {p,word}=poseAt(m,time), j=joints(m,p), f=m.view==='front';
  scene(c,m,j); bands(c,m,j,cols,'back');
  if(!f){ arm(c,j,'F',f,m.handles); leg(c,j,'F',f); } else { leg(c,j,'F',f); leg(c,j,'N',f); }
  if(m.cuff&&f) cuff(c,j.kN,j.aN);
  if(m.armsBack){ arm(c,j,'N',f,m.handles); if(f) arm(c,j,'F',f,m.handles); }
  torso(c,j,f,p.t); bands(c,m,j,cols,'mid'); if(!f){ leg(c,j,'N',f); if(m.cuff) cuff(c,j.kN,j.aN); }
  head(c,j,f);
  if(!m.armsBack){ if(f) arm(c,j,'F',f,m.handles); }
  bands(c,m,j,cols,'front');
  if(!m.armsBack) arm(c,j,'N',f,m.handles);
  return word;
}
window.Coach={draw,repTime,BAND};
})();
