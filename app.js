(() => {
const {M,X,W,WARM,DAYS,setsFor,steps}=Plan, $=s=>document.querySelector(s), app=$('#app'), sheet=$('#sheet');
const KEY='band-coach-v1', DAY=864e5, NAMES=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
let db={start:null,log:[],reps:{},bands:{},sound:true,resume:null};
try{ db={...db,...JSON.parse(localStorage.getItem(KEY)||'{}')}; }catch{}
const save=()=>{ try{ localStorage.setItem(KEY,JSON.stringify(db)); }catch{} };
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const parse=s=>{const [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d);};
const monday=d=>{const x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-(x.getDay()+6)%7);return x;};
const week=()=>db.start?Math.max(1,Math.round((monday(new Date())-monday(parse(db.start)))/(7*DAY))+1):1;
const mmss=s=>{s=Math.max(0,Math.ceil(s));return s>=60?`${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`:String(s);};
const colours=k=>db.bands[k]||X[k].b||[];
const dots=k=>colours(k).length?`<span class="dots">${colours(k).map(c=>`<span class="dot" style="background:var(--${c})"></span>`).join('')}</span> `:'';
const minutes=id=>Math.round(steps(id,week(),db.reps).reduce((s,x)=>s+x.dur,0)/60);

/* ---- previews ---- */
let previews=[], raf=0, t0=performance.now();
const still=matchMedia('(prefers-reduced-motion:reduce)');
function show(cv,k,flip){ previews.push({cv,k,flip}); }
function loop(now){ raf=requestAnimationFrame(loop);
  for(const p of previews) if(p.cv.isConnected) Coach.draw(p.cv,M[X[p.k].m],p.freeze??(now-t0)/1000,colours(p.k),p.flip);
  if(S) paint();
}

/* ---- sound ---- */
let ac=null;
const unlock=()=>{ try{ ac=ac||new (window.AudioContext||window.webkitAudioContext)(); ac.resume(); }catch{} };
function beep(f,d=.12,v=.25){ if(!db.sound||!ac) return; try{ const o=ac.createOscillator(),g=ac.createGain(); o.frequency.value=f; g.gain.setValueAtTime(v,ac.currentTime); g.gain.exponentialRampToValueAtTime(.001,ac.currentTime+d); o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime+d); }catch{} }
function say(t){ if(!('speechSynthesis' in window)) return; try{ speechSynthesis.cancel(); if(!db.sound||!t) return; const u=new SpeechSynthesisUtterance(t); u.lang='en-GB'; speechSynthesis.speak(u); }catch{} }
let lock=null; const awake=async on=>{ try{ if(on&&!lock){ lock=await navigator.wakeLock.request('screen'); lock.addEventListener('release',()=>lock=null); } else if(!on&&lock){ await lock.release(); lock=null; } }catch{} };

/* ---- player ---- */
let S=null;
function start(id,from){ unlock(); if(!db.start) db.start=iso(new Date());
  S={id,list:from?from.list:steps(id,week(),db.reps),i:from?from.i:0,el:0,paused:false,last:performance.now(),done:from?from.done:0,secs:from?from.secs:0,beeped:0,rep:0};
  navigator.storage?.persist?.().catch(()=>{}); go('play'); enter(); }
const cur=()=>S.list[S.i];
function enter(carry=0){ const s=cur(); if(!s) return finish(); S.el=carry; S.beeped=99; S.rep=0; S.last=performance.now(); remember();
  const x=X[s.k], side=s.side!=null?x.sides[s.side]:'';
  if(s.type==='rest') say(s.swap?`Switch sides. ${side}.`:`${s.first?'Get ready. First':s.quick?'Next':'Rest. Next'}: ${x.n}.${s.set&&s.sets>1?` ${s.unit} ${s.set} of ${s.sets}.`:''} ${!s.quick&&s.set===1&&x.set?x.set+'.':''}`);
  else { beep(880,.35,.35); try{navigator.vibrate?.(180);}catch{} if(W[S.id].walk) say(x.n); }
  playerDom(); }
function remember(){ db.resume=S?{id:S.id,list:S.list,i:S.i,done:S.done,secs:S.secs,d:iso(new Date())}:null; save(); }
function complete(){ const s=cur(); if(s.type==='work'&&!s.warm&&s.side!==0) S.done++; }
function next(carry=0){ S.i++; enter(carry); }
function skipTo(f){ let i=S.i; while(i<S.list.length&&f(S.list[i])) i++; S.i=i; enter(); }
function back(){ if(S.el>3||S.i===0) return enter(); S.i--; enter(); }
function pause(v){ S.paused=v; S.last=performance.now(); if(v) say(''); playerDom(); awake(!v); }
function tick(){ if(!S||S.paused) return; const now=performance.now(), dt=(now-S.last)/1000; S.last=now; S.el+=dt; S.secs+=dt;
  let guard=0; while(S&&cur()&&S.el>=cur().dur&&guard++<60){ const over=S.el-cur().dur; complete(); next(over); if(S) S.last=now; }
  if(!S) return; const left=Math.ceil(cur().dur-S.el); if(left<=3&&left>0&&left<S.beeped){ S.beeped=left; beep(560); } }
setInterval(tick,200);
function finish(){ const {id,done,secs}=S, all=done>0; S=null; db.resume=null; if(all) db.log.push({d:iso(new Date()),id,sets:done,min:Math.max(1,Math.round(secs/60))}); save(); awake(false);
  say(all?'Workout done. Well done!':''); last={id,done,min:Math.max(1,Math.round(secs/60))}; go('done'); }
let last=null;

function playerDom(){ if(!S||view!=='play') return; const s=cur(), x=X[s.k], work=s.type==='work', walk=W[S.id].walk;
  const where=s.sets?`${s.unit} ${s.set} of ${s.sets}`:s.warm||s.quick?'Warm-up':s.label||'';
  const head=work?'':s.swap?'Switch sides':s.first?'Get ready':s.quick?'Next up':'Rest';
  app.innerHTML=`<div class="play"><div class="bar"><div></div></div><div class="stage"><div class="top"><button class="pill" data-a="leave">Stop</button><button class="pill" data-a="sound" aria-pressed="${db.sound}">Sound ${db.sound?'on':'off'}</button></div><canvas id="stage" role="img" aria-label="Coach showing ${x.n}"></canvas></div>
  <section class="panel ${work?'work':''}"><div><h1>${work?x.n:`${head}<span class="muted"> · ${s.swap||s.quick&&!s.first?x.n:'next: '+x.n}</span>`}</h1></div>
  <div class="row"><div class="clock" id="clock" role="timer"></div><div class="side"><span id="reps"></span><small>${where}</small><small>${s.side!=null?x.sides[s.side]:work||s.swap||!x.sides?'':'Starts: '+x.sides[0].toLowerCase()}</small></div></div>
  <p class="cue" id="cue">${dots(s.k)}${work?x.cue:(x.set||x.cue)}</p>
  <div class="ctl"><button data-a="back">Back</button><button class="main" data-a="pause">${S.paused?'Resume':'Pause'}</button><button data-a="next">${work?(walk||s.warm?'Next':'Set done'):'Start now'}</button></div>
  ${s.warm||s.quick?'<button class="skip" data-a="skipwarm">Skip warm-up</button>':walk?'':'<button class="skip" data-a="skip">Skip exercise</button>'}</section></div>`;
  paint(); }
function paint(){ const cv=$('#stage'); if(!S||!cv) return; const s=cur(), x=X[s.k], m=M[x.m], work=s.type==='work';
  const word=Coach.draw(cv,m,S.el*(x.speed||1),colours(s.k),s.side===1);
  $('#clock').textContent=mmss(s.dur-S.el); $('.bar div').style.width=100*(S.i+Math.min(1,S.el/s.dur))/S.list.length+'%';
  if(work&&s.reps){ const r=Math.min(s.reps,Math.floor(S.el/Coach.repTime(m)+1e-6)+1); if(r!==S.rep){ if(S.rep) beep(330,.06,.12); S.rep=r; $('#reps').textContent=`Rep ${r} of ${s.reps}`; } else if(!$('#reps').textContent) $('#reps').textContent=`Rep ${r} of ${s.reps}`;
    if(word) $('#cue').dataset.w!==word&&($('#cue').dataset.w=word,$('#cue').innerHTML=`${dots(s.k)}<b>${word}.</b> ${x.cue}`); }
  else if(!work) $('#reps').textContent=''; }

/* ---- screens ---- */
let view='';
const go=h=>{ if(location.hash.slice(1)===h||(!h&&!location.hash)) render(); else location.hash=h; };
function render(){ let h=location.hash.slice(1); if(sheet.open) sheet.close(); previews=[];
  if(h==='play'&&!S) h=''; if(h!=='play'&&S){ remember(); S=null; say(''); awake(false); } if(h==='done'&&!last) h='';
  view=h; window.scrollTo(0,0);
  if(h==='play'){ awake(true); playerDom(); } else if(h==='done') doneView(); else if(h.startsWith('w-')&&W[h.slice(2)]) workoutView(h.slice(2)); else home(); }
const canSave='serviceWorker' in navigator&&!!document.querySelector('link[rel=manifest]'); let saved=false, failed=false;
const offText=()=>saved?'✓ Saved on this phone. Works without internet.':failed?'Not saved for offline use yet. Open it again with internet.':'Saving for offline use. Stay connected…';
const offShow=()=>{ const e=$('#off'); if(e) e.textContent=offText(); };
function home(){ const now=new Date(), mon=monday(now), di=(now.getDay()+6)%7, id=DAYS[now.getDay()], wk=week();
  const did=db.log.filter(l=>l.d>=iso(mon)), res=db.resume&&db.resume.d===iso(now)&&(db.resume.done>0||db.resume.i>0)?db.resume:null, doneToday=id&&did.some(l=>l.d===iso(now)&&l.id===id);
  const days=NAMES.map((n,i)=>{const d=new Date(mon);d.setDate(d.getDate()+i);const w=DAYS[(i+1)%7],ok=did.some(l=>l.d===iso(d));return `<div class="day ${i===di?'today':''} ${ok?'done':''}">${n}<i aria-label="${ok?'Done':w?W[w].n:'Rest'}">${ok?'✓':w?w:'–'}</i></div>`}).join('');
  const card=res?`<div><div><p class="muted small">Not finished yet</p><h1>${W[res.id].n}</h1></div><button class="btn" data-a="resume">Continue workout</button>${id&&id!==res.id?`<button class="btn alt" data-go="w-${id}">Do today's instead: ${W[id].short.toLowerCase()}</button>`:''}</div>`
   :id?`<div><div><p class="muted small">${doneToday?'Done for today':'Today'}</p><h1>${W[id].n}</h1><p class="muted">About ${minutes(id)} minutes</p></div><button class="btn ${doneToday?'alt':''}" data-start="${id}">${doneToday?'Do it again':'Start workout'}</button><button class="btn alt" data-go="w-${id}">See the exercises</button></div>`
   :`<div><div><p class="muted small">Today</p><h1>Rest day</h1></div><p>Stretch, sleep well, and start again tomorrow with ${W.A.n.toLowerCase()}.</p></div>`;
  app.innerHTML=`<div class="page"><header class="row"><div><h1>Band Coach</h1><p class="muted">Week ${wk}${wk%8===0?', an easier week':''} · ${did.length} ${did.length===1?'workout':'workouts'} this week</p>${canSave?`<p class="muted small" id="off" role="status">${offText()}</p>`:''}</div></header>
  <div class="week">${days}</div><section class="today-card"><canvas id="hero"></canvas>${card}</section>
  <section><h2>All workouts</h2><div class="list">${Object.entries(W).map(([k,w])=>`<button class="item" data-go="w-${k}"><span><b>${k==='W'?'':k+' · '}${w.n}</b><span class="muted small">About ${minutes(k)} minutes</span></span><span class="muted" aria-hidden="true">›</span></button>`).join('')}</div></section>
  ${db.log.length?`<section><h2>Recent</h2><div class="list">${db.log.slice(-6).reverse().map(l=>`<div class="item"><span><b>${W[l.id].n}</b><span class="muted small">${parse(l.d).toLocaleDateString(undefined,{weekday:'short',day:'numeric',month:'short'})}</span></span><span class="small">${l.sets} ${W[l.id].walk?'intervals':'sets'} · ${l.min} min</span></div>`).join('')}</div></section>`:''}
  ${prompt?'<button class="btn alt" data-a="install">Install on this phone</button>':''}</div>`;
  show($('#hero'),({A:'squat',B:'row',W:'brisk',C:'thruster'})[res?res.id:id]||'march'); }
function workoutView(id){ const w=W[id], wk=week();
  const keys=w.walk?['easy','brisk']:w.ex;
  const info=k=>w.walk?(k==='easy'?'3 min to warm up, then 2 min each round':'1 min each round, 7 rounds'):w.circuit?`40 seconds, ${wk%8===0?2:w.circuit} rounds`:`${setsFor(X[k],wk)} sets of ${db.reps[k]||X[k].r}${X[k].sides?' each side':''}`;
  const item=(k,t)=>`<button class="item" data-ex="${k}"><canvas data-c="${k}"></canvas><span class="grow"><b>${X[k].n}</b><span class="muted small">${dots(k)}${t}</span></span><span class="muted" aria-hidden="true">›</span></button>`;
  app.innerHTML=`<div class="page"><button class="back" data-go="">‹ Home</button><div><h1>${w.n}</h1><p class="muted">Week ${wk} · about ${minutes(id)} minutes</p></div><button class="btn" data-start="${id}">Start workout</button>
  <section><h2>Exercises</h2><p class="muted small">Tap one to watch it, or to change its bands and reps.</p><div class="list">${keys.map(k=>item(k,info(k))).join('')}</div></section>
  ${w.warm?`<section><h2>Warm-up</h2><div class="list">${WARM.map(k=>item(k,'35 seconds')).join('')}</div></section>`:''}</div>`;
  app.querySelectorAll('canvas[data-c]').forEach(cv=>{const m=M[X[cv.dataset.c].m];previews.push({cv,k:cv.dataset.c,freeze:m.seq[0][1]});}); }
function exSheet(k){ const x=X[k], editable=!!x.r;
  sheet.innerHTML=`<canvas id="big"></canvas><div class="in"><div><h1>${x.n}</h1>${x.set?`<p class="muted">${x.set}</p>`:''}</div><p>${x.cue}</p>
  ${editable?`<div class="row"><b>Reps</b><div class="step"><button data-rep="-1" aria-label="Fewer reps">−</button><b id="rp">${db.reps[k]||x.r}</b><button data-rep="1" aria-label="More reps">+</button></div></div>`:''}
  ${x.b&&x.b.length?`<div><b>Bands</b><p class="muted small">Pick more than one to stack them. Check the weight printed on yours, since colours differ between brands.</p></div><div class="chips">${['yellow','blue','green','black','red'].map(c=>`<button class="chip" data-band="${c}" aria-pressed="${colours(k).includes(c)}"><span class="dot" style="background:var(--${c})"></span>${c[0].toUpperCase()+c.slice(1)}</button>`).join('')}</div>`:''}
  <button class="btn" data-a="close">Done</button></div>`; sheet.dataset.k=k; sheet.showModal(); previews=previews.filter(p=>p.cv.id!=='big'); show($('#big'),k); }
function doneView(){ const n=db.log.filter(l=>l.d>=iso(monday(new Date()))).length, u=W[last.id].walk?'intervals':'sets';
  app.innerHTML=`<div class="page"><section class="today-card"><canvas id="hero"></canvas><div><div><h1>${last.done?'Well done!':'Nothing recorded'}</h1><p class="muted">${last.done?`${W[last.id].n}: ${last.done} ${u} in ${last.min} min. That is ${n} ${n===1?'workout':'workouts'} this week.`:'You skipped every set, so this one is not in your history.'}</p></div>
  ${last.done?'<p>If the last 2 reps of any exercise felt easy, open it in the workout list and add a band or a rep for next time.</p>':''}<button class="btn" data-go="">Back to home</button></div></section></div>`; show($('#hero'),last.done?'circles':'march'); }

/* ---- input ---- */
const acts={ leave(){ go(''); }, sound(){ db.sound=!db.sound; save(); if(!db.sound) say(''); else unlock(); playerDom(); }, back, pause(){ unlock(); pause(!S.paused); },
  next(){ S.paused=false; complete(); next(); }, skip(){ S.paused=false; const k=cur().k; skipTo(s=>s.k===k); }, skipwarm(){ S.paused=false; skipTo(s=>s.warm||s.quick); },
  resume(){ start(db.resume.id,db.resume); }, close(){ sheet.close(); }, async install(){ if(!prompt) return; prompt.prompt(); await prompt.userChoice; prompt=null; render(); } };
document.addEventListener('click',e=>{ if(e.target===sheet) return sheet.close(); const b=e.target.closest('button'); if(!b) return; const d=b.dataset;
  if(d.a) acts[d.a](); else if(d.start) start(d.start); else if('go' in d) go(d.go); else if(d.ex) exSheet(d.ex);
  else if(d.rep){ const k=sheet.dataset.k, v=Math.min(30,Math.max(5,(db.reps[k]||X[k].r)+ +d.rep)); db.reps[k]=v; $('#rp').textContent=v; save(); }
  else if(d.band){ const k=sheet.dataset.k, a=[...colours(k)], i=a.indexOf(d.band); if(i>=0){ if(a.length>1) a.splice(i,1); } else a.push(d.band); db.bands[k]=a; save(); sheet.querySelectorAll('[data-band]').forEach(c=>c.setAttribute('aria-pressed',a.includes(c.dataset.band))); } });
sheet.addEventListener('close',()=>{ previews=previews.filter(p=>p.cv.id!=='big'); if(view.startsWith('w-')){ const y=scrollY; previews=[]; workoutView(view.slice(2)); scrollTo(0,y); } });
addEventListener('hashchange',render);
document.addEventListener('visibilitychange',()=>{ if(!S) return; if(document.hidden){ if(!W[S.id].walk&&!S.paused) pause(true); } else if(!S.paused) awake(true); });
let prompt=null; addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); prompt=e; if(view==='') render(); }); addEventListener('appinstalled',()=>{ prompt=null; if(view==='') render(); });
if(canSave){ navigator.serviceWorker.ready.then(()=>{ saved=true; offShow(); });
  navigator.serviceWorker.register('sw.js').then(g=>g.installing?.addEventListener('statechange',e=>{ if(e.target.state==='redundant'&&!saved){ failed=true; offShow(); } })).catch(()=>{ if(!saved){ failed=true; offShow(); } }); }
render(); raf=requestAnimationFrame(loop);
})();
