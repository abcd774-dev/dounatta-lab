'use strict';
/* ずんだ餅あつめ Premium - ゲームコア */
const W=960,H=640,TOP=88,GAME_TIME=60,TAU=Math.PI*2;
const canvas=document.getElementById('game'),DPR=Math.min(2,window.devicePixelRatio||1);
canvas.width=W*DPR;canvas.height=H*DPR;
const ctx=canvas.getContext('2d');ctx.setTransform(DPR,0,0,DPR,0,0);
const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const lerp=(a,b,t)=>a+(b-a)*t;
const d2=(a,b)=>{const x=a.x-b.x,y=a.y-b.y;return x*x+y*y;};
const easeOut=x=>1-Math.pow(1-clamp(x,0,1),3);
function rr(c,x,y,w,h,r){r=Math.min(r,w/2,h/2);c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();}
function txt(s,x,y,size,color,align,weight,alpha){
  ctx.save();if(alpha!==undefined)ctx.globalAlpha=alpha;
  ctx.font=(weight||'bold')+' '+size+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
  ctx.textAlign=align||'center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y);ctx.restore();
}
function shadowEllipse(x,y,rx,ry,a){ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#16240f';ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,TAU);ctx.fill();ctx.restore();}

const SAVE_KEY='zundaMochiPremium_v1';
let save={best:0,total:0,plays:0,bestCombo:0,muted:false};
try{const s=JSON.parse(localStorage.getItem(SAVE_KEY));if(s)Object.assign(save,s);}catch(e){}
AudioSys.muted=!!save.muted;
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(save));}catch(e){}}

function makePlayBg(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#f9f4e3');gr.addColorStop(.55,'#f1efd9');gr.addColorStop(1,'#dfe9c4');
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  const gl=g.createRadialGradient(W*.5,H*.36,20,W*.5,H*.4,H*.75);
  gl.addColorStop(0,'rgba(255,255,255,.5)');gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);
  g.strokeStyle='rgba(94,116,64,.05)';g.lineWidth=1;
  for(let x=0;x<=W;x+=80){g.beginPath();g.moveTo(x,TOP);g.lineTo(x,H);g.stroke();}
  for(let y=TOP;y<=H;y+=80){g.beginPath();g.moveTo(0,y);g.lineTo(W,y);g.stroke();}
  for(let i=0;i<520;i++){const x=Math.random()*W,y=TOP+Math.random()*(H-TOP);
    g.fillStyle='rgba(112,138,67,'+rand(.03,.1).toFixed(3)+')';g.beginPath();g.arc(x,y,rand(.4,1.7),0,TAU);g.fill();}
  return c;
}
function makeTitleBg(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#0b1510');gr.addColorStop(.5,'#13271a');gr.addColorStop(1,'#1c3a22');
  g.fillStyle=gr;g.fillRect(0,0,W,H);g.strokeStyle='rgba(230,205,130,.055)';g.lineWidth=1.4;
  for(let row=0;row<8;row++){const y=row*92+40;
    for(let x=-80;x<W+80;x+=120){g.beginPath();g.arc(x+(row%2)*60,y,58,Math.PI,0);g.stroke();g.beginPath();g.arc(x+(row%2)*60,y,38,Math.PI,0);g.stroke();}}
  for(let i=0;i<400;i++){g.fillStyle='rgba(220,240,200,'+rand(.015,.05).toFixed(3)+')';g.fillRect(Math.random()*W,Math.random()*H,1,1);}
  return c;
}
function makeVignette(){
  const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  const v=g.createRadialGradient(W/2,H/2,H*.28,W/2,H/2,H*.82);
  v.addColorStop(0,'rgba(20,35,15,0)');v.addColorStop(1,'rgba(20,35,15,.22)');g.fillStyle=v;g.fillRect(0,0,W,H);return c;
}
const bgPlay=makePlayBg(),bgTitle=makeTitleBg(),bgVignette=makeVignette();

let state='title',paused=false,t=0;
let score=0,dispScore=0,timeLeft=GAME_TIME,normalCount=0,goldCount=0,wasabiHits=0;
let combo=0,maxCombo=0,comboTimer=0,fever=0;
let mochis=[],wasabis=[],particles=[],floaters=[],rings=[],afters=[];
let spawnTimer=0,wasabiTimer=0,shake=0,flash=0,hitstop=0,countPulse=0;
let ready=0,lastReady=4,lastSecond=GAME_TIME,tenAnnounced=false;
let finishTimer=0,overT=0,rankPlayed=false,newRecord=false,banner=null,transition=1;
const player={x:W/2,y:H/2,r:22,speed:305,vx:0,vy:0,stun:0,inv:0,dirX:0,dirY:-1,dashT:0,dashCD:0,dashDX:0,dashDY:-1,afterTimer:0,step:0,squash:0};
const keys={},stick={active:false,id:0,ox:0,oy:0,dx:0,dy:0};
const leaves=[];
for(let i=0;i<20;i++)leaves.push({x:rand(0,W),y:rand(0,H),z:rand(.35,1),rot:rand(0,TAU),vr:rand(-1.2,1.2),sw:rand(0,TAU)});
function updateLeaves(dt){for(const l of leaves){l.y+=(14+26*l.z)*dt;l.x+=Math.sin(t*.8+l.sw)*14*dt;l.rot+=l.vr*dt;if(l.y>H+24){l.y=-24;l.x=rand(0,W);}if(l.x<-30)l.x=W+30;if(l.x>W+30)l.x=-30;}}
function drawLeaves(dark){
  for(const l of leaves){ctx.save();ctx.translate(l.x,l.y);ctx.rotate(l.rot);ctx.scale(l.z,l.z);
    ctx.globalAlpha=(dark?.24:.16)*l.z+.04;ctx.fillStyle=dark?'#d8c77e':'#6f9a3c';
    ctx.beginPath();ctx.moveTo(0,-8);ctx.quadraticCurveTo(8,0,0,10);ctx.quadraticCurveTo(-8,0,0,-8);ctx.fill();
    ctx.strokeStyle=dark?'rgba(255,240,190,.5)':'rgba(70,100,35,.45)';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(0,-6);ctx.lineTo(0,8);ctx.stroke();ctx.restore();}
}
function rankFor(s){return s>=140?['S','ずんだの神']:s>=100?['A','ずんだ名人']:s>=65?['B','ずんだ好き']:s>=35?['C','ずんだ見習い']:['D','もちもち初心者'];}
function spawnMochi(){
  const gold=Math.random()<.1;let x=0,y=0;
  for(let i=0;i<12;i++){x=rand(54,W-54);y=rand(TOP+46,H-52);if(Math.hypot(x-player.x,y-player.y)>100)break;}
  mochis.push({x,y,r:gold?20:18,gold,age:0,life:gold?rand(5.6,7.4):rand(8,11.5),phase:rand(0,TAU),spawn:.24});
}
function spawnWasabi(){
  let x=0,y=0;
  for(let i=0;i<12;i++){x=rand(58,W-58);y=rand(TOP+56,H-56);if(Math.hypot(x-player.x,y-player.y)>150)break;}
  wasabis.push({x,y,r:25,age:0,life:rand(7,9.5),warn:.9,active:false,phase:rand(0,TAU)});
  rings.push({x,y,r:12,maxR:70,life:.5,max:.5,color:'#c0392b'});sfxWasabiBorn();
}
function burst(x,y,color,n,leaf){for(let i=0;i<n;i++){const a=rand(0,TAU),s=rand(40,230);particles.push({type:leaf?'leaf':'dot',x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s-40,life:rand(.35,.75),max:.75,color,r:rand(2,4.6),rot:rand(0,TAU),vr:rand(-8,8)});}}
function floatText(x,y,text,color,size){floaters.push({x,y,text,color,life:1,max:1,size:size||22});}
function ring(x,y,color,maxR,life){rings.push({x,y,r:10,maxR:maxR||80,life:life||.45,max:life||.45,color});}
function announce(main,sub,color){banner={main,sub:sub||'',color:color||'#f4d35e',t:0,dur:1.7};}
function resetGame(){
  score=0;dispScore=0;timeLeft=GAME_TIME;normalCount=0;goldCount=0;wasabiHits=0;combo=0;maxCombo=0;comboTimer=0;fever=0;
  mochis=[];wasabis=[];particles=[];floaters=[];rings=[];afters=[];
  spawnTimer=.4;wasabiTimer=6.5;shake=0;flash=0;hitstop=0;countPulse=0;ready=2.7;lastReady=4;lastSecond=GAME_TIME;tenAnnounced=false;banner=null;
  Object.assign(player,{x:W/2,y:H/2+60,vx:0,vy:0,stun:0,inv:0,dirX:0,dirY:-1,dashT:0,dashCD:0,afterTimer:0,step:0,squash:0});
  for(let i=0;i<6;i++)spawnMochi();
}
function startGame(){AudioSys.init();AudioSys.setScene('play');resetGame();state='play';paused=false;transition=1;sfxStart();}
function toTitle(){state='title';paused=false;transition=1;AudioSys.setScene('title');}
function startFinish(){state='finish';finishTimer=1.7;shake=.25;announce('終了!','おつかれさま!','#f4d35e');sfxFinish();}
function endGame(){
  state='over';overT=0;rankPlayed=false;transition=.7;newRecord=score>save.best;
  if(newRecord)save.best=score;save.total+=normalCount+goldCount;save.plays++;
  if(maxCombo>save.bestCombo)save.bestCombo=maxCombo;persist();AudioSys.setScene('over');
}
function tryDash(){
  if(state!=='play'||paused||ready>0)return;const p=player;
  if(p.dashCD>0||p.stun>0||p.dashT>0)return;
  let dx=0,dy=0;if(keys.ArrowLeft||keys.KeyA)dx-=1;if(keys.ArrowRight||keys.KeyD)dx+=1;
  if(keys.ArrowUp||keys.KeyW)dy-=1;if(keys.ArrowDown||keys.KeyS)dy+=1;
  if(stick.active){dx=stick.dx;dy=stick.dy;}if(Math.hypot(dx,dy)<.15){dx=p.dirX;dy=p.dirY;}
  const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;p.dashDX=dx;p.dashDY=dy;p.dirX=dx;p.dirY=dy;
  p.dashT=.17;p.dashCD=1.05;p.inv=Math.max(p.inv,.3);p.afterTimer=0;ring(p.x,p.y,'#b8d88a',56,.3);sfxDash();
  for(let i=0;i<8;i++)particles.push({type:'dot',x:p.x-dx*14,y:p.y-dy*14,vx:-dx*rand(40,140)+rand(-50,50),vy:-dy*rand(40,140)+rand(-50,50),life:.3,max:.3,color:'#d8e6bd',r:rand(2,4),rot:0,vr:0});
}
function collectMochi(m,idx){
  const base=m.gold?5:1,mult=fever>0?2:1,gain=base*mult;score+=gain;
  if(m.gold)goldCount++;else normalCount++;
  combo++;comboTimer=2.5;if(combo>maxCombo)maxCombo=combo;player.squash=.38;
  floatText(m.x,m.y-18,'+'+gain+(mult>1?' ×2':''),m.gold?'#c98a12':'#5d8a2b',m.gold?26:22);
  if(m.gold)floatText(m.x,m.y-44,'金ずんだ!','#c98a12',15);
  burst(m.x,m.y,m.gold?'#f6c453':'#a6cf4a',m.gold?20:11,true);ring(m.x,m.y,m.gold?'#f6c453':'#9ccb45',m.gold?100:66,m.gold?.55:.35);
  if(m.gold){sfxGold();shake=Math.max(shake,.2);hitstop=Math.max(hitstop,.03);}else{sfxPickup(combo);shake=Math.max(shake,.06);}
  if(combo%10===0){
    fever=6;announce('ずんだフィーバー!','6秒間 得点2倍 & ずんだ吸引!','#f4d35e');sfxFever();ring(player.x,player.y,'#f4d35e',160,.7);
    for(let i=0;i<26;i++)particles.push({type:'leaf',x:player.x,y:player.y,vx:rand(-220,220),vy:rand(-260,40),life:rand(.5,1),max:1,color:'#f4d35e',r:rand(2,5),rot:rand(0,TAU),vr:rand(-8,8)});
  }
  mochis.splice(idx,1);
}
function hitWasabi(w,idx){
  const loss=Math.min(3,score);score=Math.max(0,score-3);wasabiHits++;combo=0;comboTimer=0;fever=0;
  const p=player;p.stun=.62;p.inv=1.6;p.squash=-.3;const l=Math.hypot(p.x-w.x,p.y-w.y)||1;
  p.vx=(p.x-w.x)/l*430;p.vy=(p.y-w.y)/l*430;p.x=clamp(p.x+(p.x-w.x)/l*34,p.r+8,W-p.r-8);p.y=clamp(p.y+(p.y-w.y)/l*34,TOP+p.r+4,H-p.r-8);
  shake=.55;flash=.42;hitstop=.075;floatText(w.x,w.y-20,'-'+loss,'#b03a2e',28);
  burst(w.x,w.y,'#3f7d3a',18,true);ring(w.x,w.y,'#b03a2e',110,.5);sfxHit();wasabis.splice(idx,1);
}
function updateFX(dt){
  for(let i=particles.length-1;i>=0;i--){const p=particles[i];p.life-=dt;if(p.life<=0){particles.splice(i,1);continue;}
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(p.type==='confetti'){p.vy+=340*dt;p.vx*=Math.pow(.4,dt);}else{p.vx*=Math.pow(.08,dt);p.vy=p.vy*Math.pow(.12,dt)+150*dt;}p.rot+=p.vr*dt;}
  for(let i=floaters.length-1;i>=0;i--){const f=floaters[i];f.life-=dt;f.y-=38*dt;if(f.life<=0)floaters.splice(i,1);}
  for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.life-=dt;r.r=lerp(r.maxR,10,r.life/r.max);if(r.life<=0)rings.splice(i,1);}
  for(let i=afters.length-1;i>=0;i--){afters[i].life-=dt;if(afters[i].life<=0)afters.splice(i,1);}
}
function updatePlay(dt){
  if(hitstop>0){hitstop-=dt;updateFX(dt*.2);return;}
  if(ready>0){ready-=dt;const n=Math.ceil(ready/.9);
    if(n!==lastReady&&n>0){lastReady=n;AudioSys.tone(420+n*40,.11,'square',.1);}
    if(ready<=0){ready=0;announce('スタート!','60秒勝負!','#f4d35e');AudioSys.tone(920,.24,'triangle',.18,220);}updateFX(dt);return;}
  timeLeft-=dt;const sec=Math.ceil(timeLeft);
  if(sec!==lastSecond){lastSecond=sec;if(sec<=10&&sec>0){AudioSys.tone(sec<=3?980:700,.09,'square',.1);countPulse=1;}
    if(sec===10&&!tenAnnounced){tenAnnounced=true;announce('残り10秒!','ラストスパート!','#ef8354');}}
  if(timeLeft<=0){timeLeft=0;startFinish();updateFX(dt);return;}
  if(shake>0)shake-=dt;if(flash>0)flash-=dt;if(countPulse>0)countPulse=Math.max(0,countPulse-dt*2.4);
  dispScore+=(score-dispScore)*Math.min(1,dt*14);if(fever>0)fever=Math.max(0,fever-dt);
  if(combo>0){comboTimer-=dt;if(comboTimer<=0){combo=0;comboTimer=0;}}
  const p=player;if(p.stun>0)p.stun-=dt;if(p.inv>0)p.inv-=dt;if(p.dashCD>0)p.dashCD-=dt;
  if(p.squash!==0)p.squash=p.squash>0?Math.max(0,p.squash-dt*2.2):Math.min(0,p.squash+dt*1.4);
  let dx=0,dy=0;if(keys.ArrowLeft||keys.KeyA)dx-=1;if(keys.ArrowRight||keys.KeyD)dx+=1;if(keys.ArrowUp||keys.KeyW)dy-=1;if(keys.ArrowDown||keys.KeyS)dy+=1;
  if(stick.active&&(Math.abs(stick.dx)>.05||Math.abs(stick.dy)>.05)){dx=stick.dx;dy=stick.dy;}
  let mag=Math.hypot(dx,dy);if(mag>1){dx/=mag;dy/=mag;mag=1;}
  if(p.dashT>0){p.dashT-=dt;p.x+=p.dashDX*800*dt;p.y+=p.dashDY*800*dt;p.afterTimer-=dt;
    if(p.afterTimer<=0){afters.push({x:p.x,y:p.y,life:.24,max:.24,dirX:p.dirX,dirY:p.dirY});p.afterTimer=.028;}
  }else if(p.stun<=0){const k=1-Math.exp(-dt*13);p.vx+=(dx*p.speed-p.vx)*k;p.vy+=(dy*p.speed-p.vy)*k;p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(mag>.12){const l=Math.hypot(dx,dy)||1;p.dirX=dx/l;p.dirY=dy/l;}
  }else{p.vx*=Math.pow(.03,dt);p.vy*=Math.pow(.03,dt);p.x+=p.vx*dt;p.y+=p.vy*dt;}
  p.step+=Math.hypot(p.vx,p.vy)*dt*.055;
  const nx=clamp(p.x,p.r+8,W-p.r-8),ny=clamp(p.y,TOP+p.r+4,H-p.r-8);
  if(nx!==p.x)p.vx*=-.2;if(ny!==p.y)p.vy*=-.2;p.x=nx;p.y=ny;
  spawnTimer-=dt;const target=timeLeft<10?8:6;
  if(spawnTimer<=0&&mochis.length<target+2){spawnMochi();spawnTimer=mochis.length<4?rand(.22,.42):rand(.5,1);}
  wasabiTimer-=dt;const elapsed=GAME_TIME-timeLeft,maxW=elapsed>35?4:3;
  if(wasabiTimer<=0){if(elapsed>4&&wasabis.length<maxW)spawnWasabi();wasabiTimer=lerp(rand(6.4,9),rand(4.2,6.4),clamp(elapsed/60,0,1));}
  for(let i=mochis.length-1;i>=0;i--){const m=mochis[i];m.age+=dt;
    if(m.age>m.life){burst(m.x,m.y,m.gold?'#e8c36a':'#b9cf8a',5,true);mochis.splice(i,1);continue;}
    if(fever>0&&m.age>.3){const mx=p.x-m.x,my=p.y-m.y,dist=Math.hypot(mx,my)||1;if(dist<230){const pull=(1-dist/230)*640+70;m.x+=mx/dist*pull*dt;m.y+=my/dist*pull*dt;}}
    const r2=p.r+m.r-3;if(m.age>m.spawn&&d2(p,m)<r2*r2)collectMochi(m,i);}
  for(let i=wasabis.length-1;i>=0;i--){const w=wasabis[i];
    if(w.warn>0){w.warn-=dt;if(w.warn<=0){w.active=true;ring(w.x,w.y,'#7a3b2e',60,.3);}}
    else{w.age+=dt;w.life-=dt;if(w.life<=0){burst(w.x,w.y,'#6c8a4a',6,true);wasabis.splice(i,1);continue;}
      const r2=p.r+w.r-7;if(p.inv<=0&&d2(p,w)<r2*r2)hitWasabi(w,i);}}
  updateFX(dt);
}
function updateFinish(dt){finishTimer-=dt;if(shake>0)shake-=dt;updateFX(dt);dispScore+=(score-dispScore)*Math.min(1,dt*10);if(finishTimer<=0)endGame();}
function spawnConfetti(){const colors=['#f4d35e','#a6cf4a','#ef8354','#ffffff','#7ac74f'];for(let i=0;i<90;i++)particles.push({type:'confetti',x:rand(0,W),y:rand(-160,0),vx:rand(-60,60),vy:rand(40,180),life:rand(2.4,4.5),max:4.5,color:colors[i%colors.length],r:rand(3,6),rot:rand(0,TAU),vr:rand(-9,9)});}

const GAME_KEYS=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'];
window.addEventListener('keydown',e=>{
  if(GAME_KEYS.indexOf(e.code)>=0)e.preventDefault();keys[e.code]=true;if(e.repeat)return;AudioSys.init();
  if(e.code==='KeyM'){save.muted=!save.muted;AudioSys.setMuted(save.muted);persist();}
  if(state==='title'){if(e.code==='Enter'||e.code==='Space')startGame();}
  else if(state==='play'){
    if(paused){if(e.code==='KeyP'||e.code==='Escape')paused=false;else if(e.code==='KeyR')startGame();else if(e.code==='KeyT')toTitle();}
    else{if(e.code==='KeyP'||e.code==='Escape')paused=true;if(e.code==='Space'||e.code==='ShiftLeft'||e.code==='ShiftRight')tryDash();}
  }else if(state==='over'){if((e.code==='Enter'||e.code==='Space')&&overT>.7)startGame();else if(e.code==='Escape')toTitle();}
});
window.addEventListener('keyup',e=>{keys[e.code]=false;});
window.addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(state==='play'&&!paused&&ready<=0)paused=true;});
function pointerPos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};}
canvas.addEventListener('pointerdown',e=>{
  e.preventDefault();AudioSys.init();const p=pointerPos(e);
  if(state==='title'){startGame();return;}if(state==='over'){if(overT>.9)startGame();return;}
  if(state!=='play'||paused)return;
  if(Math.hypot(p.x-(W-82),p.y-(H-70))<58){tryDash();return;}
  stick.active=true;stick.id=e.pointerId;stick.ox=p.x;stick.oy=p.y;stick.dx=0;stick.dy=0;
  try{canvas.setPointerCapture(e.pointerId);}catch(err){}
});
canvas.addEventListener('pointermove',e=>{
  if(!stick.active||e.pointerId!==stick.id)return;const p=pointerPos(e);let dx=p.x-stick.ox,dy=p.y-stick.oy;
  const l=Math.hypot(dx,dy),max=62;if(l>max){dx=dx/l*max;dy=dy/l*max;}stick.dx=dx/max;stick.dy=dy/max;
});
function releaseStick(e){if(stick.active&&e.pointerId===stick.id){stick.active=false;stick.dx=0;stick.dy=0;}}
canvas.addEventListener('pointerup',releaseStick);canvas.addEventListener('pointercancel',releaseStick);
canvas.addEventListener('contextmenu',e=>e.preventDefault());