/* Movements (poses + timing) and the workouts that use them. seq rows: [pose, seconds moving, seconds held, cue]. */
(() => {
const G=350, foot=(j,s='N')=>[j['a'+s][0]+5,360];
const S={hip:[200,208.4],t:0,fN:[204,G,0],fF:[196,G,0],aN:[4,10],aF:[-2,6]};
const SH=[30,172], sh={aN:SH,aF:[36,176]};
const squatDown={hip:[146,280],t:40,fN:[204,G,0],fF:[196,G,0]};
const footToHand=j=>[{pts:[foot(j,'F'),j.wF],z:'back'},{pts:[foot(j),j.wN]}];
const rack=[S,{...S}];
const lie={neck:[108,343],t:-90,head:-88,fN:[268,G,0],fF:[262,G,0],aN:[86,90],aF:[84,90]};
const bridgeUp={...lie,t:-119};
const mk=(n,f,sw)=>({hip:[200,210],t:3,lN:[n,n>60?-4:0,0],lF:[f,f>60?-4:0,0],aN:[-sw,-sw+80],aF:[sw,sw+80]});
const march=(hi,sw,d)=>({view:'side',ground:true,poses:[mk(hi,0,sw),mk(0,0,0),mk(0,hi,-sw)],seq:[[0,d,0,''],[1,d,0,''],[2,d,0,''],[1,d,0,'']]});
const F={hip:[200,208.3],t:0,fN:[178,G,0],fF:[222,G,0]};
const M={
 march:march(78,32,.36), knees:march(92,42,.24),
 walk:{view:'side',ground:true,poses:[
  {hip:[200,210],t:4,lN:[26,16,-12],lF:[-16,-34,28],aN:[-28,10],aF:[26,62]},{hip:[200,210],t:4,lN:[2,0,0],lF:[24,-44,18],aN:[2,36],aF:[0,34]},
  {hip:[200,210],t:4,lN:[-16,-34,28],lF:[26,16,-12],aN:[26,62],aF:[-28,10]},{hip:[200,210],t:4,lN:[24,-44,18],lF:[2,0,0],aN:[0,34],aF:[2,36]}],
  seq:[[1,.3,0,''],[2,.3,0,''],[3,.3,0,''],[0,.3,0,'']]},
 circles:{view:'front',straight:true,poses:[[86,121],[78,137],[86,153],[94,137]].map(([x,y])=>({...F,hN:[x,y],hF:[400-x,y]})),seq:[[1,.3,0,''],[2,.3,0,''],[3,.3,0,''],[0,.3,0,'']]},
 bodySquat:{view:'side',poses:[{...S,aN:[60,85],aF:[56,85]},{...squatDown,aN:[88,92],aF:[84,90]}],seq:[[1,2,.2,'Down'],[0,1.2,.2,'Up']]},
 bridge:{view:'side',mat:true,poses:[lie,bridgeUp],seq:[[1,1,1,'Lift and squeeze'],[0,1.6,.2,'Lower']]},
 pull:{view:'front',straight:true,handles:true,poses:[{...F,hN:[180,150],hF:[220,150]},{...F,hN:[82,140],hF:[318,140]}],seq:[[1,1.2,.5,'Pull apart'],[0,1.8,.2,'Slowly back']],band:j=>[{pts:[j.wN,j.wF]}]},
 squat:{view:'side',handles:true,poses:[{...S,...sh},{...squatDown,aN:[42,176],aF:[48,180]}],seq:[[1,2.6,.3,'Down slowly'],[0,1.2,.4,'Stand up']],band:footToHand},
 rdl:{view:'side',handles:true,poses:[{...S,aN:[10,14],aF:[6,10]},{hip:[164,222],t:76,head:58,fN:[204,G,0],fF:[196,G,0],aN:[-10,-6],aF:[-14,-10]}],seq:[[1,2.6,.3,'Hips back'],[0,1.2,.4,'Stand and squeeze']],band:footToHand},
 thrust:{view:'side',mat:true,poses:[lie,bridgeUp],seq:[[1,1,2,'Lift, hold, squeeze'],[0,1.8,.2,'Lower']],
  band:j=>{const t=[j.hip[0]+j.front[0]*17,j.hip[1]+j.front[1]*17]; return [{pts:[[j.wN[0]-22,358],[t[0]-6,t[1]],[t[0]+6,t[1]],[j.wN[0]+22,358]]}]}},
 lunge:{view:'side',handles:true,lift:true,poses:[{...S,hip:[221,208.4],fN:[226,G,0],fF:[216,G,0],...sh},{hip:[158,278],t:8,fN:[226,G,0],fF:[92,333,58],...sh}],seq:[[1,2.2,.3,'Step back and down'],[0,1.4,.4,'Push up']],band:j=>[{pts:[foot(j),j.wF],z:'back'},{pts:[foot(j),j.wN]}]},
 lungeFree:{view:'side',lift:true,poses:(()=>{const a={aN:[25,140],aF:[30,145]},up={...S,hip:[210,208.4],fN:[214,G,0],fF:[206,G,0],...a},dn={hip:[146,278],t:8,fN:[214,G,0],fF:[80,333,58],...a};return [up,dn,{...dn,fN:[80,333,58],fF:[214,G,0]}]})(),
  seq:[[1,1.4,.2,'Step back'],[0,1.1,.2,'Push up'],[2,1.4,.2,'Other leg back'],[0,1.1,.2,'Push up']]},
 kick:{view:'side',door:'right',anchor:[346,344],cuff:true,poses:[{hip:[205,213],t:22,fN:[232,336,-4],fF:[214,G,0],hN:[326,164],hF:[330,156]},{hip:[205,213],t:28,fN:[104,302,34],fF:[214,G,0],hN:[326,164],hF:[330,156]}],seq:[[1,1.2,.5,'Kick back'],[0,2,.2,'Slowly in']],band:j=>[{pts:[[346,344],j.aN]}]},
 abduct:{view:'front',door:'right',anchor:[346,344],cuff:true,poses:[{hip:[232,212],t:0,lN:[2,2,0],lF:[0,0,0],aN:[42,-38],hF:[338,166]},{hip:[232,212],t:3,lN:[34,34,0],lF:[0,0,0],aN:[42,-38],hF:[338,166]}],seq:[[1,1.2,.5,'Lift out'],[0,2,.2,'Slowly in']],band:j=>[{pts:[[346,344],j.aN]}]},
 row:{view:'side',door:'right',anchor:[346,140],handles:true,poses:[{hip:[136,217],t:4,fN:[152,G,0],fF:[134,G,0],aN:[84,88],aF:[82,86]},{hip:[136,217],t:0,fN:[152,G,0],fF:[134,G,0],aN:[-42,86],aF:[-36,84]}],seq:[[1,1.2,.5,'Pull to your ribs'],[0,2,.2,'Slowly out']],band:j=>[{pts:[[346,138],j.wF],z:'back'},{pts:[[346,142],j.wN]}]},
 press:{view:'side',door:'left',anchor:[54,148],handles:true,poses:[{hip:[190,216],t:5,fN:[222,G,0],fF:[162,G,0],aN:[-48,92],aF:[-42,92]},{hip:[190,216],t:7,fN:[222,G,0],fF:[162,G,0],aN:[84,88],aF:[80,86]}],seq:[[1,1.2,.3,'Press forward'],[0,2,.2,'Slowly back']],band:j=>[{pts:[[54,146],j.wF],z:'back'},{pts:[[54,150],j.wN]}]},
 ohp:{view:'front',handles:true,poses:[{...F,aN:[38,166],aF:[38,166]},{...F,aN:[164,180],aF:[164,180]}],seq:[[1,1.2,.3,'Press up'],[0,2.2,.2,'Lower slowly']],band:j=>[{pts:[[j.aN[0]-6,360],j.wN],z:'back'},{pts:[[j.aF[0]+6,360],j.wF],z:'back'}]},
 curl:{view:'side',handles:true,poses:[{...S,aN:[2,12],aF:[-2,10]},{...S,aN:[6,148],aF:[2,146]}],seq:[[1,1.2,.3,'Curl up'],[0,2.4,.2,'Lower slowly']],band:footToHand},
 pushdown:{view:'side',door:'right',anchor:[346,62],handles:true,poses:[{hip:[212,216],t:10,fN:[222,G,0],fF:[206,G,0],aN:[4,122],aF:[2,124]},{hip:[212,216],t:12,fN:[222,G,0],fF:[206,G,0],aN:[2,10],aF:[0,12]}],seq:[[1,1.1,.4,'Push down'],[0,2.2,.2,'Slowly up']],band:j=>[{pts:[[346,60],j.wF],z:'back'},{pts:[[346,62],j.wN]}]},
 ohext:{view:'side',handles:true,armsBack:true,poses:[{...S,aN:[174,318],aF:[170,316]},{...S,aN:[176,184],aF:[172,182]}],seq:[[1,1.2,.4,'Straighten up'],[0,2.4,.2,'Lower slowly']],band:j=>[{pts:[[j.aF[0]-8,360],[150,225],j.wN],z:'back'}]},
 pallof:{view:'side',door:'behind',anchor:[134,152],handles:false,poses:[{hip:[186,214],t:4,fN:[200,G,0],fF:[178,G,0],aN:[-16,112],aF:[-10,112]},{hip:[186,214],t:4,fN:[200,G,0],fF:[178,G,0],aN:[84,88],aF:[80,86]}],seq:[[1,1.4,1.2,'Press out and hold'],[0,1.6,.3,'Back to chest']],band:j=>[{pts:[[134,152],j.wF],z:'back'}]},
 bug:{view:'side',mat:true,poses:[{neck:[126,343],t:-90,head:-88,lN:[178,92,-88],lF:[174,90,-88],aN:[180,180],aF:[176,176]},
  {neck:[126,343],t:-90,head:-88,lN:[178,92,-88],lF:[102,94,-80],aN:[258,262],aF:[176,176]},{neck:[126,343],t:-90,head:-88,lN:[102,94,-80],lF:[174,90,-88],aN:[180,180],aF:[256,262]}],
  seq:[[1,1.8,.4,'Reach away'],[0,1.2,.1,'Back in'],[2,1.8,.4,'Other side'],[0,1.2,.1,'Back in']]},
 thruster:{view:'side',handles:true,armsBack:true,poses:[{...S,...sh},{...squatDown,aN:[42,176],aF:[48,180]},{...S,aN:[170,180],aF:[166,178]}],seq:[[1,1.4,.1,'Squat'],[0,.7,0,'Stand'],[2,.7,.2,'Press'],[0,.8,.1,'Lower']],band:footToHand},
 climber:{view:'side',poses:[{hip:[172,277],t:73,head:66,fN:[196,326,48],fF:[48,335,58],aN:[2,0],aF:[-2,0]},{hip:[172,277],t:73,head:66,fN:[48,335,58],fF:[196,326,48],aN:[2,0],aF:[-2,0]}],seq:[[0,.45,.12,''],[1,.45,.12,'']]},
};
const X={
 march:{n:'March in place',m:'march',cue:'Easy pace. Swing your arms and wake your legs up.'},
 circles:{n:'Arm circles',m:'circles',cue:'Arms out wide, small circles. Change direction halfway.'},
 bodySquat:{n:'Squats, no band',m:'bodySquat',cue:'Sit back as if onto a chair. Keep your heels down.'},
 bridge:{n:'Glute bridges, no band',m:'bridge',cue:'Feet flat, push through your heels, squeeze at the top.'},
 pull:{n:'Band pull-aparts',m:'pull',b:['yellow'],cue:'Arms straight in front of you. Pull the band wide.',set:'Hold the lightest band in both hands'},
 squat:{n:'Band squat',m:'squat',b:['green'],r:12,main:1,set:'Stand on the band, handles at your shoulders',cue:'Sit back and down with your chest up. Knees follow your toes.'},
 rdl:{n:'Romanian deadlift',m:'rdl',b:['green'],r:12,main:1,set:'Stand on the band, handles by your thighs',cue:'Flat back, soft knees. Feel it in the backs of your thighs.'},
 thrust:{n:'Hip thrust',m:'thrust',b:['blue'],r:15,main:1,set:'Lie down, band over your hips, hold both ends to the floor',cue:'Push through your heels. Keep your ribs down.'},
 lunge:{n:'Reverse lunge',m:'lunge',b:['blue'],r:10,sides:['Right leg in front','Left leg in front'],set:'Front foot on the band, handles at your shoulders',cue:'Back knee goes towards the floor. Keep your front heel down.'},
 kick:{n:'Glute kickback',m:'kick',b:['yellow'],r:12,sides:['Right leg','Left leg'],set:'Ankle strap on, anchor low in the door, face the door',cue:'Keep your lower back still and squeeze your glute.'},
 abduct:{n:'Standing hip abduction',m:'abduct',b:['yellow'],r:15,sides:['Right leg','Left leg'],set:'Ankle strap on the leg furthest from the door, anchor low',cue:'Stand tall and do not lean towards the door.'},
 row:{n:'Standing row',m:'row',b:['green'],r:12,main:1,set:'Anchor at chest height, face the door, step back',cue:'Squeeze your shoulder blades together. Keep your shoulders down.'},
 press:{n:'Chest press',m:'press',b:['blue'],r:12,set:'Anchor at chest height, face away from the door',cue:'Finish with straight arms. Do not let the band pull you back.'},
 ohp:{n:'Overhead press',m:'ohp',b:['yellow'],r:10,set:'Stand on the band, handles at your shoulders',cue:'Squeeze your glutes so your back does not arch.'},
 curl:{n:'Biceps curl',m:'curl',b:['blue'],r:12,set:'Stand on the band, arms down',cue:'Keep your elbows by your sides.'},
 pushdown:{n:'Triceps pushdown',m:'pushdown',b:['blue'],r:12,set:'Anchor at the top of the door, face the door',cue:'Elbows stay still by your sides. Finish with straight arms.'},
 ohext:{n:'Overhead triceps extension',m:'ohext',b:['yellow'],r:12,set:'Stand on the band, handles behind your head',cue:'Elbows point up and stay still.'},
 pallof:{n:'Pallof press',m:'pallof',b:['blue'],r:10,sides:['Door on your left','Door on your right'],set:'Anchor at chest height, stand side-on to the door',cue:'Do not let the band twist you.'},
 bug:{n:'Dead bug',m:'bug',b:[],r:10,set:'Lie on your back, no band',cue:'Opposite arm and leg. Keep your lower back pressed down.'},
 thruster:{n:'Squat to overhead press',m:'thruster',b:['blue'],cue:'Squat, stand, press in one smooth move.',set:'Stand on the band, handles at your shoulders'},
 rowC:{n:'Standing row',m:'row',b:['green'],cue:'Quick but controlled.',set:'Anchor at chest height, face the door'},
 lungeC:{n:'Alternating reverse lunge',m:'lungeFree',b:[],cue:'Swap legs each rep.',set:'No band',alt:1},
 climber:{n:'Mountain climbers',m:'climber',b:[],cue:'Shoulders over your hands. Go slower if you need to.',set:'No band, hands on the floor'},
 pushC:{n:'Triceps pushdown',m:'pushdown',b:['yellow'],cue:'Elbows still.',set:'Anchor at the top of the door'},
 knees:{n:'High-knee march',m:'knees',b:[],cue:'Knees to hip height. Stay light on your feet.',set:'No band'},
 easy:{n:'Easy walk',m:'walk',cue:'Slow down and catch your breath.'},
 brisk:{n:'Fast walk',m:'walk',speed:1.5,cue:'Fast enough that talking is hard.'},
};
const W={
 A:{n:'Lower body and glutes',short:'Lower body',warm:1,ex:['squat','rdl','thrust','lunge','kick','abduct']},
 B:{n:'Upper body and core',short:'Upper body',warm:1,ex:['row','press','ohp','curl','pushdown','ohext','pallof','bug']},
 C:{n:'Full-body burn',short:'Full body',warm:1,circuit:4,ex:['thruster','rowC','lungeC','climber','pushC','knees']},
 W:{n:'Walk intervals',short:'Walk',walk:7},
};
const WARM=['march','circles','bodySquat','bridge','pull'];
const DAYS=[null,'A','B','W','A','B','C']; // Sunday first
/* Plan week 1-3: 3 sets. 4-7: 4 sets on main lifts. 9+: 4 sets on all. Every 8th week is easier. */
const setsFor=(x,week)=>week%8===0?2:week>=9?4:week>=4&&x.main?4:3;
function steps(id,week,reps={}){
  const w=W[id], out=[], work=(k,o)=>out.push({type:'work',k,...o}), rest=(k,dur,o={})=>out.push({type:'rest',k,dur,...o});
  if(w.walk){ rest('easy',5,{first:1}); work('easy',{dur:180,label:'Warm up'}); for(let i=1;i<=w.walk;i++){ work('brisk',{dur:60,set:i,sets:w.walk,unit:'Round'}); work('easy',{dur:120,set:i,sets:w.walk,unit:'Round'}); } return out; }
  if(w.warm) WARM.forEach((k,i)=>{ rest(k,i?6:8,{first:!i,quick:1}); work(k,{dur:35,label:'Warm-up',warm:1}); });
  if(w.circuit){ const rounds=week%8===0?2:w.circuit;
    for(let r=1;r<=rounds;r++) w.ex.forEach((k,i)=>{ rest(k,i?20:r===1?40:60,{set:r,sets:rounds,unit:'Round'}); work(k,{dur:40,set:r,sets:rounds,unit:'Round'}); }); return out; }
  w.ex.forEach((k,i)=>{ const x=X[k], n=setsFor(x,week), rp=reps[k]||x.r, dur=rp*Coach.repTime(M[x.m]);
    for(let s=1;s<=n;s++){ rest(k,60,{set:s,sets:n,unit:'Set'});
      if(x.sides){ work(k,{dur,reps:rp,set:s,sets:n,unit:'Set',side:0}); rest(k,10,{set:s,sets:n,unit:'Set',swap:1,side:1}); work(k,{dur,reps:rp,set:s,sets:n,unit:'Set',side:1}); }
      else work(k,{dur,reps:rp,set:s,sets:n,unit:'Set'}); } });
  return out;
}
window.Plan={M,X,W,WARM,DAYS,setsFor,steps};
})();
