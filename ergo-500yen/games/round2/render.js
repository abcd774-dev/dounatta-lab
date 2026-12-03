'use strict';
/* ずんだ餅あつめ Premium - 描画 / 画面 / メインループ */
function drawMochi(m,alpha,scale){
  const appear=m.spawn?easeOut(m.age/m.spawn):1,left=m.life-m.age;
  const fade=left<1.6?clamp(left/1.6,0,1):1,blink=left<2.5?.55+.45*Math.abs(Math.sin(m.age*9)):1;
  const s=(scale||1)*appear*(1+Math.sin(t*3.4+m.phase)*.045);
  ctx.save();ctx.translate(m.x,m.y);ctx.scale(s,s);ctx.globalAlpha=(alpha===undefined?1:alpha)*fade*blink;
  shadowEllipse(0,m.r*.72,m.r*.92,m.r*.3,.18);
  if(m.gold){const gl=ctx.createRadialGradient(0,0,m.r*.3,0,0,m.r*2.1);gl.addColorStop(0,'rgba(254,215,100,.5)');gl.addColorStop(1,'rgba(254,215,100,0)');ctx.fillStyle=gl;ctx.beginPath();ctx.arc(0,0,m.r*2.1,0,TAU);ctx.fill();}
  const g=ctx.createRadialGradient(-m.r*.35,-m.r*.42,m.r*.08,0,0,m.r*1.15);
  if(m.gold){g.addColorStop(0,'#fff0b3');g.addColorStop(.45,'#f6c453');g.addColorStop(1,'#d58f22');}
  else{g.addColorStop(0,'#d8ee93');g.addColorStop(.45,'#a6cf4a');g.addColorStop(1,'#77a332');}
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,m.r,0,TAU);ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle=m.gold?'#c3851d':'#6b952b';ctx.stroke();
  ctx.fillStyle=m.gold?'rgba(160,100,10,.22)':'rgba(74,110,25,.22)';
  for(let i=0;i<5;i++){const a=m.phase+i*2.4,r2=m.r*(.35+.1*(i%3));ctx.beginPath();ctx.arc(Math.cos(a)*r2,Math.sin(a*1.3)*r2*.6,m.r*.09,0,TAU);ctx.fill();}
  ctx.fillStyle='rgba(255,255,255,.6)';ctx.beginPath();ctx.ellipse(-m.r*.34,-m.r*.4,m.r*.24,m.r*.15,-.7,0,TAU);ctx.fill();
  ctx.save();ctx.rotate(Math.sin(m.phase)*.3);ctx.fillStyle=m.gold?'#a56f12':'#527a24';
  ctx.beginPath();ctx.ellipse(0,2,m.r*.16,m.r*.3,.5,0,TAU);ctx.fill();
  ctx.beginPath();ctx.ellipse(m.r*.18,0,m.r*.13,m.r*.26,-.6,0,TAU);ctx.fill();ctx.restore();
  if(m.gold){ctx.fillStyle='#fff7d6';for(let i=0;i<3;i++){const a=t*2+i*2.1;ctx.save();ctx.rotate(a);ctx.fillRect(m.r*1.25,-1,5,2);ctx.restore();}}
  ctx.restore();
}
function drawWasabi(w){
  const fade=w.life<1?clamp(w.life,0,1):1;
  ctx.save();ctx.translate(w.x,w.y);ctx.globalAlpha=fade;
  shadowEllipse(0,w.r*.62,w.r*(w.active?1:.7),w.r*.28,.2);
  if(!w.active){
    const p=1-w.warn/.9,pulse=1+Math.sin(t*16)*.12;
    ctx.strokeStyle='rgba(192,57,43,'+(.5+.4*Math.sin(t*14))+')';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(0,0,w.r*1.25*pulse,0,TAU);ctx.stroke();
    ctx.strokeStyle='#c0392b';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,w.r*1.55,-Math.PI/2,-Math.PI/2+TAU*p);ctx.stroke();
    txt('!',0,-2,26,'#c0392b');ctx.restore();return;
  }
  ctx.rotate(Math.sin(t*3+w.phase)*.1);const sc=1+Math.sin(t*6+w.phase)*.05;ctx.scale(sc,2-sc);
  const g=ctx.createRadialGradient(-7,-9,2,0,0,w.r*1.2);g.addColorStop(0,'#79b457');g.addColorStop(.5,'#3f7d3a');g.addColorStop(1,'#285527');
  ctx.beginPath();const spikes=11;for(let i=0;i<spikes*2;i++){const r=i%2===0?w.r:w.r*.6;const a=Math.PI*i/spikes-Math.PI/2;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();
  ctx.fillStyle=g;ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle='#20491f';ctx.stroke();
  ctx.strokeStyle='#1c3418';ctx.lineWidth=3;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-11,-5);ctx.lineTo(-3,-2);ctx.moveTo(11,-5);ctx.lineTo(3,-2);ctx.stroke();
  ctx.fillStyle='#10240f';ctx.beginPath();ctx.arc(-5,0,2.4,0,TAU);ctx.arc(5,0,2.4,0,TAU);ctx.fill();
  ctx.strokeStyle='#d8ecc9';ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(0,7,5,Math.PI*1.1,Math.PI*1.9);ctx.stroke();ctx.restore();
}
function drawPlayerShape(x,y,s,o){
  o=o||{};const p=player,sq=o.squash!==undefined?o.squash:p.squash;
  const moving=o.moving!==undefined?o.moving:Math.hypot(p.vx,p.vy)>30;
  const bounce=moving?Math.abs(Math.sin(o.step!==undefined?o.step:p.step))*-4:Math.sin(t*2.4)*1.5;
  ctx.save();ctx.translate(x,y+bounce);ctx.globalAlpha*=o.alpha===undefined?1:o.alpha;
  shadowEllipse(0,-bounce+18*s,22*s,7*s,.2);
  if(!o.ghost&&fever>0&&state!=='title'){
    const au=ctx.createRadialGradient(0,0,8,0,0,46*s);au.addColorStop(0,'rgba(244,211,94,.4)');au.addColorStop(1,'rgba(244,211,94,0)');
    ctx.fillStyle=au;ctx.beginPath();ctx.arc(0,0,46*s,0,TAU);ctx.fill();
  }
  ctx.scale(s*(1+sq*.45),s*(1-sq*.4));
  if(o.ghost){ctx.fillStyle='rgba(230,245,215,.5)';ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.fill();ctx.restore();return;}
  const dx=o.dirX!==undefined?o.dirX:p.dirX,dy=o.dirY!==undefined?o.dirY:p.dirY;
  ctx.rotate(clamp((o.vx!==undefined?o.vx:p.vx)/4000,-.14,.14));
  const g=ctx.createRadialGradient(-7,-9,2,0,0,25);g.addColorStop(0,'#ffffff');g.addColorStop(.7,'#f2f5ec');g.addColorStop(1,'#cdd8c2');
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,22,0,TAU);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle=o.stun>0?'#c98a6b':'#91a584';ctx.stroke();
  ctx.strokeStyle='#5f8a34';ctx.lineWidth=3;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,-20);ctx.quadraticCurveTo(2,-29,7,-32);ctx.stroke();
  ctx.save();ctx.translate(8,-32);ctx.rotate(-.5+Math.sin(t*4)*.12);ctx.fillStyle='#79ad3e';ctx.beginPath();ctx.ellipse(0,0,5,9,.4,0,TAU);ctx.fill();ctx.restore();
  ctx.save();ctx.translate(2,-30);ctx.rotate(.7-Math.sin(t*4)*.12);ctx.fillStyle='#a6cf4a';ctx.beginPath();ctx.ellipse(0,0,4.5,8,-.4,0,TAU);ctx.fill();ctx.restore();
  const stunned=o.stun>0,blink=!stunned&&Math.sin(t*.7+1.3)>.985,ex=dx*2.4,ey=dy*2;
  ctx.strokeStyle='#26331f';ctx.fillStyle='#26331f';ctx.lineWidth=2;ctx.lineCap='round';
  if(stunned){for(const sx of [-6,6]){ctx.beginPath();ctx.moveTo(sx-3,-4);ctx.lineTo(sx+3,2);ctx.moveTo(sx+3,-4);ctx.lineTo(sx-3,2);ctx.stroke();}}
  else if(blink){ctx.beginPath();ctx.moveTo(-8,-1);ctx.lineTo(-3,-1);ctx.moveTo(3,-1);ctx.lineTo(8,-1);ctx.stroke();}
  else{ctx.beginPath();ctx.ellipse(-6+ex,-1+ey,2.3,3.1,0,0,TAU);ctx.ellipse(6+ex,-1+ey,2.3,3.1,0,0,TAU);ctx.fill();}
  ctx.strokeStyle='#7c5a45';ctx.lineWidth=1.8;ctx.beginPath();
  if(stunned)ctx.arc(0,8,3.4,0,TAU);else ctx.arc(ex,5+ey,4,.15*Math.PI,.85*Math.PI);ctx.stroke();
  ctx.fillStyle='rgba(238,150,140,.35)';ctx.beginPath();ctx.ellipse(-11,5,3.5,2,0,0,TAU);ctx.ellipse(11,5,3.5,2,0,0,TAU);ctx.fill();
  ctx.restore();
}
function drawPlayer(){
  const p=player;if(p.inv>0&&p.dashT<=0&&Math.floor(p.inv*12)%2===0)ctx.globalAlpha=.35;
  drawPlayerShape(p.x,p.y,1,{squash:p.squash,stun:p.stun,vx:p.vx,step:p.step,moving:Math.hypot(p.vx,p.vy)>30});ctx.globalAlpha=1;
}
function drawFX(){
  for(const r of rings){ctx.save();ctx.globalAlpha=clamp(r.life/r.max,0,1);ctx.strokeStyle=r.color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(r.x,r.y,r.r,0,TAU);ctx.stroke();ctx.restore();}
  for(const a of afters){ctx.save();ctx.globalAlpha=(a.life/a.max)*.4;drawPlayerShape(a.x,a.y,1,{ghost:true,dirX:a.dirX,dirY:a.dirY});ctx.restore();}
  for(const p of particles){ctx.save();ctx.globalAlpha=clamp(p.life/p.max,0,1);ctx.translate(p.x,p.y);ctx.rotate(p.rot);ctx.fillStyle=p.color;
    if(p.type==='confetti')ctx.fillRect(-p.r,-p.r*.55,p.r*2,p.r*1.1);
    else if(p.type==='leaf'){ctx.beginPath();ctx.ellipse(0,0,p.r,p.r*1.9,.4,0,TAU);ctx.fill();}
    else{ctx.beginPath();ctx.arc(0,0,p.r,0,TAU);ctx.fill();}ctx.restore();}
  for(const f of floaters){const a=clamp(f.life*1.8,0,1),sc=1+Math.sin((1-f.life)*Math.PI)*.25;ctx.save();ctx.globalAlpha=a;ctx.translate(f.x,f.y);ctx.scale(sc,sc);
    ctx.font='bold '+f.size+'px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=4;ctx.strokeStyle='rgba(255,253,240,.8)';ctx.strokeText(f.text,0,0);ctx.fillStyle=f.color;ctx.fillText(f.text,0,0);ctx.restore();}
}
function drawPlayScene(withHUD){
  ctx.drawImage(bgPlay,0,0);
  if(fever>0){ctx.fillStyle='rgba(244,200,80,'+(.06+.03*Math.sin(t*6))+')';ctx.fillRect(0,TOP,W,H-TOP);}
  drawLeaves(false);
  if(fever>0){ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle='#d8a72c';ctx.lineWidth=2;for(let i=0;i<10;i++){const a=t*.5+i*TAU/10;ctx.beginPath();ctx.moveTo(player.x,player.y);ctx.lineTo(player.x+Math.cos(a)*300,player.y+Math.sin(a)*300);ctx.stroke();}ctx.restore();}
  const list=[];for(const m of mochis)list.push({y:m.y,f:()=>drawMochi(m)});for(const w of wasabis)list.push({y:w.y,f:()=>drawWasabi(w)});
  list.push({y:player.y,f:drawPlayer});list.sort((a,b)=>a.y-b.y);for(const e of list)e.f();
  drawFX();ctx.drawImage(bgVignette,0,0);if(withHUD)drawHUD();
}
function drawHUD(){
  ctx.save();rr(ctx,12,10,W-24,64,16);ctx.fillStyle='rgba(255,253,244,.9)';ctx.fill();ctx.strokeStyle='rgba(110,130,80,.2)';ctx.lineWidth=1.5;ctx.stroke();
  ctx.fillStyle='#a6cf4a';ctx.beginPath();ctx.arc(42,42,15,0,TAU);ctx.fill();ctx.strokeStyle='#7aa52e';ctx.lineWidth=2;ctx.stroke();
  ctx.fillStyle='#527a24';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('ず',42,43);
  txt('スコア',66,26,12,'#8a977f','left');txt(String(Math.round(dispScore)),64,50,30,'#33402f','left');
  txt('BEST '+save.best,196,50,13,'#9aa892','left');
  const ratio=clamp(timeLeft/GAME_TIME,0,1),danger=timeLeft<=10;
  txt('のこり',W/2,22,12,danger?'#c0392b':'#8a977f');
  const ts=1+countPulse*.22;ctx.save();ctx.translate(W/2,47);ctx.scale(ts,ts);txt(Math.ceil(timeLeft)+'',0,0,32,danger?'#c0392b':'#33402f');ctx.restore();
  rr(ctx,W/2-140,67,280,6,3);ctx.fillStyle='rgba(80,100,60,.14)';ctx.fill();
  if(ratio>0){rr(ctx,W/2-140,67,280*ratio,6,3);ctx.fillStyle=danger?'#d95440':'#8fbf3f';ctx.fill();}
  if(fever>0){txt('ずんだフィーバー ×2',W-36,30,18,'#c98a12','right');txt(fever.toFixed(1)+' 秒',W-36,53,13,'#c98a12','right');}
  else if(combo>=2){txt(combo+' れんぞく!',W-36,30,19,'#527a24','right');rr(ctx,W-156,48,120,5,2.5);ctx.fillStyle='rgba(80,100,60,.15)';ctx.fill();rr(ctx,W-156,48,120*clamp(comboTimer/2.5,0,1),5,2.5);ctx.fillStyle='#8fbf3f';ctx.fill();}
  else txt('ずんだ餅 +1 / 金 +5 / わさび -3',W-36,40,13,'#9aa892','right');
  txt(save.muted?'M: 音OFF':'M: 音ON',W-20,H-14,11,'#9aa892','right');
  const cd=clamp(1-player.dashCD/1.05,0,1);
  rr(ctx,18,H-40,168,26,10);ctx.fillStyle='rgba(32,48,28,.55)';ctx.fill();
  rr(ctx,26,H-22,100,5,2.5);ctx.fillStyle='rgba(255,255,255,.2)';ctx.fill();
  if(cd>0){rr(ctx,26,H-22,100*cd,5,2.5);ctx.fillStyle=cd>=1?'#d8e6bd':'#a6cf4a';ctx.fill();}
  txt(cd>=1?'SPACE ダッシュ':'ダッシュ準備中',134,H-27,11,'#eef4e4');
  ctx.globalAlpha=.32;ctx.fillStyle='#2c4225';ctx.beginPath();ctx.arc(W-82,H-70,46,0,TAU);ctx.fill();
  ctx.globalAlpha=.7;ctx.strokeStyle='#d8e6bd';ctx.lineWidth=2;ctx.stroke();txt('ダッシュ',W-82,H-70,13,'#f2f7e8');ctx.globalAlpha=1;
  if(GAME_TIME-timeLeft<6&&ready<=0)txt('Space / Shift でダッシュ(無敵時間あり)',W/2,H-26,14,'#6b7a52');
  ctx.restore();
}
function drawBanner(){
  if(ready>0&&state==='play'){
    const n=Math.ceil(ready/.9);if(n>0){const f=ready/.9-Math.floor(ready/.9),sc=1+(1-f)*.5;
      ctx.save();ctx.globalAlpha=clamp(f*2,0,1);ctx.translate(W/2,H*.42);ctx.scale(sc,sc);txt(n+'',0,0,96,'#527a24');ctx.restore();txt('ようい…',W/2,H*.42+84,18,'#7c8a6a');}
  }
  if(!banner)return;const b=banner;if(b.t>b.dur){banner=null;return;}
  const a=b.t<.15?b.t/.15:b.t>b.dur-.4?(b.dur-b.t)/.4:1,sc=.7+.3*easeOut(b.t/.3);
  ctx.save();ctx.globalAlpha=clamp(a,0,1);ctx.translate(W/2,H*.3);ctx.scale(sc,sc);
  ctx.font='bold 46px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineWidth=9;ctx.strokeStyle='rgba(255,253,240,.85)';ctx.strokeText(b.main,0,0);ctx.fillStyle=b.color;ctx.fillText(b.main,0,0);
  if(b.sub)txt(b.sub,0,46,17,'#5c6b52');ctx.restore();
}
function drawTitle(){
  ctx.drawImage(bgTitle,0,0);
  const gl=ctx.createRadialGradient(W/2,250,20,W/2,250,340);gl.addColorStop(0,'rgba(170,215,110,.16)');gl.addColorStop(1,'rgba(170,215,110,0)');ctx.fillStyle=gl;ctx.fillRect(0,0,W,H);
  drawLeaves(true);
  txt('P R E M I U M',W/2,34,15,'#d8c77e');
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 62px "Hiragino Kaku Gothic ProN","Yu Gothic",Meiryo,sans-serif';
  ctx.lineWidth=10;ctx.strokeStyle='rgba(0,0,0,.35)';ctx.strokeText('ずんだ餅あつめ',W/2,106);ctx.fillStyle='#e9e2bd';ctx.fillText('ずんだ餅あつめ',W/2,102);ctx.restore();
  ctx.fillStyle='#a6cf4a';rr(ctx,W/2-160,140,320,4,2);ctx.fill();txt('Z U N D A   M O C H I   A T S U M E',W/2,166,14,'#9fb58a');
  const bob=Math.sin(t*2.2)*7;
  drawMochi({x:W/2-150,y:258+bob,r:42,gold:false,age:1,life:99,phase:1,spawn:0});
  drawMochi({x:W/2+152,y:254-bob*.6,r:36,gold:true,age:1,life:99,phase:2,spawn:0});
  drawMochi({x:W/2+86,y:282+bob*.5,r:20,gold:false,age:1,life:99,phase:4,spawn:0});
  drawPlayerShape(W/2-14,262,1.85,{dirX:0,dirY:-1,step:t*3,moving:true,squash:0,stun:0});
  const chips=[['ずんだ餅  +1','#a6cf4a'],['金ずんだ  +5','#f6c453'],['わさび  -3','#6fae5d']];
  for(let i=0;i<3;i++){const x=W/2-250+i*250;rr(ctx,x-104,338,208,46,14);ctx.fillStyle='rgba(255,255,255,.07)';ctx.fill();ctx.strokeStyle='rgba(216,199,126,.25)';ctx.lineWidth=1.5;ctx.stroke();ctx.fillStyle=chips[i][1];ctx.beginPath();ctx.arc(x-74,361,9,0,TAU);ctx.fill();txt(chips[i][0],x+14,361,17,'#e8e6cf');}
  txt('60秒で、ずんだ餅をあつめよう! 10コンボでフィーバー(得点2倍)',W/2,418,18,'#c9d4b4');
  if(Math.floor(t*2)%2===0){ctx.save();ctx.shadowColor='#a6cf4a';ctx.shadowBlur=22;txt('Enter / Space でスタート',W/2,474,27,'#f2e8b8');ctx.restore();}
  rr(ctx,W/2-310,510,620,62,14);ctx.fillStyle='rgba(0,0,0,.24)';ctx.fill();
  txt('移動  矢印キー / WASD / ドラッグ　　ダッシュ  Space / Shift',W/2,531,15,'#b9c5a8');
  txt('ポーズ  P / Esc　　音 ON/OFF  M　　ダッシュ中は無敵',W/2,554,13,'#8fa08a');
  txt('BEST '+save.best+' 点  ['+rankFor(save.best)[0]+' '+rankFor(save.best)[1]+']　通算 '+save.total+' 個',W/2,594,15,'#d8c77e');
  txt('制作予算 約500円(ずんだ餅代) / 外部素材なし・音も自動生成',W/2,620,11,'#6f8268');
}
function drawOver(){
  drawPlayScene(true);ctx.fillStyle='rgba(10,18,12,.62)';ctx.fillRect(0,0,W,H);
  const r=rankFor(score),ap=easeOut(overT/.5);
  ctx.save();ctx.globalAlpha=ap;const py=lerp(30,0,ap);ctx.translate(0,py);
  rr(ctx,170,48,620,544,24);ctx.fillStyle='#fffdf4';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#d8c77e';ctx.stroke();
  txt('結 果 発 表',W/2,88,20,'#8a977f');
  const ra=clamp((overT-.3)/.45,0,1),rs=1+(1-easeOut(ra))*1.8;
  ctx.save();ctx.globalAlpha=ra;ctx.translate(W/2,172);ctx.scale(rs,rs);ctx.rotate(-.12*(1-ra));
  ctx.fillStyle=r[0]==='S'?'#f6c453':r[0]==='A'?'#a6cf4a':'#e7e2c8';ctx.beginPath();ctx.arc(0,0,54,0,TAU);ctx.fill();ctx.lineWidth=4;ctx.strokeStyle=r[0]==='S'?'#c98a12':'#9aa87a';ctx.stroke();
  txt(r[0],0,-2,62,r[0]==='S'?'#8a5c00':'#4a5a3a');ctx.restore();
  ctx.globalAlpha=ra;txt(r[1],W/2,244,21,'#527a24');ctx.globalAlpha=1;
  const shown=Math.round(score*easeOut((overT-.15)/.9));txt(shown+' 点',W/2,298,48,'#33402f');
  if(newRecord&&overT>.8){const p=1+Math.sin(t*6)*.08;ctx.save();ctx.translate(W/2+128,288);ctx.scale(p,p);txt('新記録!',0,0,18,'#d95440');ctx.restore();}
  const rows=[['ずんだ餅',normalCount+' 個'],['金ずんだ',goldCount+' 個'],['最大コンボ',maxCombo],['わさびに被弾',wasabiHits+' 回']];
  for(let i=0;i<4;i++){const x=i%2?W/2+58:W/2-238,y=348+Math.floor(i/2)*36;txt(rows[i][0],x,y,14,'#9aa892','left');txt(String(rows[i][1]),x+182,y,18,'#3c4a33','right');}
  const value=(normalCount+goldCount)*50;ctx.fillStyle='#8a6a1f';txt('集めた分は 約 '+value+' 円相当(1個50円)',W/2,430,16,'#8a6a1f');
  txt(value>=500?'制作予算500円を回収!':('予算500円まで あと '+(500-value)+' 円ぶん'),W/2,456,14,'#7a6a3a');
  txt('ベストスコア '+save.best+'　/　通算 '+save.total+' 個　/　'+save.plays+' 回プレイ',W/2,492,14,'#6b7a63');
  if(overT>.7&&Math.floor(t*2)%2===0)txt('Enter / Space もう一度',W/2,542,22,'#527a24');
  txt('Esc でタイトルへ',W/2,578,13,'#9aa892');ctx.restore();
}
function drawPause(){
  ctx.fillStyle='rgba(10,18,12,.6)';ctx.fillRect(0,0,W,H);
  rr(ctx,W/2-210,H/2-140,420,280,22);ctx.fillStyle='rgba(255,253,244,.97)';ctx.fill();ctx.strokeStyle='#a6cf4a';ctx.lineWidth=3;ctx.stroke();
  txt('ポーズ',W/2,H/2-88,38,'#33402f');txt('ひとやすみ',W/2,H/2-52,14,'#9aa892');
  txt('P / Esc　続ける',W/2,H/2-8,20,'#527a24');txt('R　もう一度',W/2,H/2+34,17,'#6b7a63');txt('T　タイトルへ',W/2,H/2+68,17,'#6b7a63');
  txt(save.muted?'M: 音OFF':'M: 音ON',W/2,H/2+108,12,'#9aa892');
}
function draw(){
  ctx.clearRect(0,0,W,H);
  if(state==='title'){drawTitle();}
  else if(state==='over'){drawOver();}
  else{
    ctx.save();if(shake>0)ctx.translate(rand(-1,1)*shake*14,rand(-1,1)*shake*14);drawPlayScene(true);ctx.restore();
    drawBanner();if(paused)drawPause();
  }
  if(flash>0){ctx.fillStyle='rgba(220,70,50,'+flash*.5+')';ctx.fillRect(0,0,W,H);}
  if(transition>0){ctx.fillStyle='rgba(12,22,15,'+clamp(transition,0,1)+')';ctx.fillRect(0,0,W,H);}
}
let last=performance.now(),confettiDone=false;
function loop(now){
  requestAnimationFrame(loop);const dt=Math.min(.033,(now-last)/1000||0);last=now;t=now/1000;
  if(transition>0)transition=Math.max(0,transition-dt*1.5);updateLeaves(dt);
  if(state==='play'&&!paused){if(banner)banner.t+=dt;updatePlay(dt);}
  else if(state==='finish'){if(banner)banner.t+=dt;updateFinish(dt);}
  else if(state==='over'){
    overT+=dt;updateFX(dt);if(banner)banner.t+=dt;
    if(!rankPlayed&&overT>.48){rankPlayed=true;sfxResult(rankFor(score)[0]);shake=.2;}
    if(!confettiDone&&overT>.6){confettiDone=true;const L=rankFor(score)[0];if(L==='S'||L==='A')spawnConfetti();}
  }else if(state==='title'){updateFX(dt);confettiDone=false;}
  draw();
}
requestAnimationFrame(loop);