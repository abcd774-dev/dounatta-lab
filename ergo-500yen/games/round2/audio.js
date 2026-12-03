'use strict';
/* ずんだ餅あつめ Premium - プロシージャル音響 */
const AudioSys={
  ac:null,master:null,bgm:null,sfx:null,noiseBuf:null,timer:null,
  nextT:0,step:0,scene:'title',muted:false,
  init(){
    if(this.ac){if(this.ac.state==='suspended')this.ac.resume();return;}
    try{
      const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
      const ac=this.ac=new AC();
      const comp=ac.createDynamicsCompressor();
      comp.threshold.value=-20;comp.knee.value=18;comp.ratio.value=6;
      comp.attack.value=.003;comp.release.value=.24;
      const master=this.master=ac.createGain();
      master.gain.value=this.muted?0:.85;
      master.connect(comp);comp.connect(ac.destination);
      this.bgm=ac.createGain();this.bgm.gain.value=.52;this.bgm.connect(master);
      this.sfx=ac.createGain();this.sfx.gain.value=.9;this.sfx.connect(master);
      const len=ac.sampleRate,buf=ac.createBuffer(1,len,ac.sampleRate),d=buf.getChannelData(0);
      for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
      this.noiseBuf=buf;this.nextT=ac.currentTime+.08;this.step=0;
      this.timer=setInterval(()=>this.schedule(),45);
    }catch(e){}
  },
  setMuted(m){this.muted=m;if(this.master&&this.ac)this.master.gain.setTargetAtTime(m?0:.85,this.ac.currentTime,.02);},
  setScene(s){this.scene=s;},
  tone(f,d,type,v,slide,delay){
    const ac=this.ac;if(!ac)return;
    try{
      const t=ac.currentTime+(delay||0),o=ac.createOscillator(),g=ac.createGain();
      o.type=type||'sine';o.frequency.setValueAtTime(Math.max(40,f),t);
      if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(40,f+slide),t+d);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v||.15,t+.008);
      g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g);g.connect(this.sfx);o.start(t);o.stop(t+d+.03);
    }catch(e){}
  },
  noise(d,v,fc,type,delay,dest){
    const ac=this.ac;if(!ac||!this.noiseBuf)return;
    try{
      const t=ac.currentTime+(delay||0),src=ac.createBufferSource();
      src.buffer=this.noiseBuf;src.loop=true;
      const f=ac.createBiquadFilter();f.type=type||'highpass';f.frequency.setValueAtTime(fc||4000,t);
      const g=ac.createGain();g.gain.setValueAtTime(.0001,t);
      g.gain.exponentialRampToValueAtTime(v,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+d);
      src.connect(f);f.connect(g);g.connect(dest||this.sfx);src.start(t);src.stop(t+d+.03);
    }catch(e){}
  },
  pluck(freq,t,v,d,dest){
    const ac=this.ac;if(!ac)return;
    try{
      const o=ac.createOscillator(),g=ac.createGain();
      o.type='triangle';o.frequency.setValueAtTime(freq*1.035,t);
      o.frequency.exponentialRampToValueAtTime(freq,t+.035);
      g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+.006);
      g.gain.exponentialRampToValueAtTime(.0001,t+d);
      o.connect(g);g.connect(dest||this.bgm);
      const o2=ac.createOscillator(),g2=ac.createGain();
      o2.type='sine';o2.frequency.setValueAtTime(freq*2.005,t);
      g2.gain.setValueAtTime(v*.32,t);g2.gain.exponentialRampToValueAtTime(.0001,t+d*.45);
      o2.connect(g2);g2.connect(dest||this.bgm);
      o.start(t);o.stop(t+d+.03);o2.start(t);o2.stop(t+d*.5+.03);
    }catch(e){}
  },
  drum(t,v){
    const ac=this.ac;if(!ac)return;
    try{
      const o=ac.createOscillator(),g=ac.createGain();
      o.type='sine';o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(46,t+.22);
      g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+.26);
      o.connect(g);g.connect(this.bgm);o.start(t);o.stop(t+.3);
    }catch(e){}
  },
  schedule(){
    const ac=this.ac;if(!ac)return;
    if(this.nextT<ac.currentTime-.5)this.nextT=ac.currentTime+.06;
    while(this.nextT<ac.currentTime+.18){
      this.scheduleStep(this.step,this.nextT);
      const bpm=this.scene==='play'?(fever>0?120:108):this.scene==='title'?90:96;
      this.nextT+=60/bpm/4;this.step++;
    }
  },
  scheduleStep(st,t){
    const sb=st%16,bar=Math.floor(st/16)%4,scale=[0,2,3,7,8,12,14,15,19,20,24],base=293.66;
    const df=d=>base*Math.pow(2,((scale[d]||0)+(fever>0&&this.scene==='play'?12:0))/12);
    const roots=[0,0,5,7];
    if(this.scene==='play'){
      const d=melody[bar][sb];
      if(d>=0)this.pluck(df(d),t,.105,.42,this.bgm);
      if(sb===0||sb===8||(fever>0&&sb===14))this.pluck(base/2*Math.pow(2,roots[bar]/12),t,.12,.7,this.bgm);
      if(sb===0||sb===8)this.drum(t,.16);
      if(sb%2===0)this.noise(.028,.035,6500,'highpass',Math.max(0,t-this.ac.currentTime),this.bgm);
      if(sb===4||sb===12)this.tone(920,.045,'square',.028,0,Math.max(0,t-this.ac.currentTime));
    }else{
      if(sb%2===0){const d=melody[bar][sb];if(d>=0)this.pluck(df(d),t,this.scene==='title'?.06:.045,.9,this.bgm);}
      if(sb===0){
        this.pluck(base/2*Math.pow(2,roots[bar]/12),t,.05,1.8,this.bgm);
        this.pluck(base/2*Math.pow(2,(roots[bar]+7)/12),t,.028,1.8,this.bgm);
      }
    }
  }
};
const melody=[
  [0,-1,1,-1,2,-1,-1,-1,3,-1,2,-1,1,-1,-1,-1],
  [0,-1,1,2,-1,-1,3,-1,4,-1,3,2,-1,-1,1,-1],
  [4,-1,-1,3,-1,2,-1,-1,1,-1,2,-1,3,-1,2,-1],
  [2,-1,3,-1,4,-1,5,-1,4,-1,3,-1,2,-1,1,-1]
];
function sfxPickup(n){const f=500*Math.pow(2,(n%9)/12);AudioSys.tone(f,.11,'sine',.19,260);AudioSys.tone(f*2,.07,'triangle',.06,80,.015);}
function sfxGold(){[0,4,7,12].forEach((s,i)=>AudioSys.tone(660*Math.pow(2,s/12),.24,'triangle',.15,120,i*.055));AudioSys.noise(.25,.05,5000,'highpass',.02);}
function sfxHit(){AudioSys.noise(.3,.3,900,'lowpass',0);AudioSys.tone(190,.3,'sawtooth',.22,-130);AudioSys.tone(92,.24,'square',.12,-40,.02);}
function sfxDash(){AudioSys.noise(.16,.11,1800,'bandpass',0);AudioSys.tone(260,.13,'sine',.07,360);}
function sfxWasabiBorn(){AudioSys.tone(130,.16,'square',.07,30);}
function sfxFever(){[0,2,4,7,9,12].forEach((s,i)=>AudioSys.tone(523.25*Math.pow(2,s/12),.22,'triangle',.13,100,i*.05));}
function sfxStart(){[0,4,7].forEach((s,i)=>AudioSys.tone(523.25*Math.pow(2,s/12),.3,'triangle',.14,80,i*.07));}
function sfxFinish(){AudioSys.tone(784,.18,'triangle',.16,0);AudioSys.tone(659,.18,'triangle',.16,0,.16);AudioSys.tone(523,.42,'triangle',.17,0,.32);}
function sfxResult(L){const sets={S:[0,4,7,12,16],A:[0,4,7,12],B:[0,4,7],C:[0,3,7],D:[0,3,5]};(sets[L]||sets.B).forEach((s,i)=>AudioSys.tone(523.25*Math.pow(2,s/12),.34,'triangle',.15,60,.12+i*.1));}