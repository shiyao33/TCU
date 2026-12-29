// 本地合成环境音。只有主动点击按钮才会连接音频设备。
const ambience=(()=>{
 let ctx,master,noise,wind,rain,shore,high,on=false,chirp=0,nextTap=0;
 const rnd=Math.random;
 function layer(type,freq,Q,dest=master){
   const src=ctx.createBufferSource(),band=ctx.createBiquadFilter(),level=ctx.createGain();
   src.buffer=noise;src.loop=true;band.type=type;band.frequency.value=freq;band.Q.value=Q;level.gain.value=0;
   src.connect(band).connect(level).connect(dest);src.start(0,rnd()*6);
   return level.gain
 }
 function setup(){
   ctx=new AudioContext();master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate*8,ctx.sampleRate);
   const samples=noise.getChannelData(0);
   for(let i=0;i<samples.length;i++)samples[i]=rnd()*2-1;
   wind=layer('lowpass',370,0.2);rain=layer('bandpass',2010,.6);
   high=layer('highpass',5800,0.1);shore=layer('bandpass',680,1.6)
 }
 function transient(from,to,dur,level,delay=0,sine=false){
   const t=ctx.currentTime+delay,a=ctx.createGain(),src=sine?ctx.createOscillator():ctx.createBufferSource();
   let voice=src;
   if(!sine){
     src.buffer=noise;voice=ctx.createBiquadFilter();voice.type='bandpass';voice.Q.value=1.5;
     src.connect(voice)
   }
   voice.frequency.setValueAtTime(from,t);voice.frequency.exponentialRampToValueAtTime(to,t+dur);
   a.gain.setValueAtTime(.00001,t);a.gain.exponentialRampToValueAtTime(level,t+dur*.09);
   a.gain.exponentialRampToValueAtTime(.00001,t+dur);
   voice.connect(a).connect(master);
   if(sine)src.start(t);else src.start(t,rnd()*6);src.stop(t+dur+.01)
 }
 function toggle(){
   if(!ctx)setup();on=!on;
   if(on)ctx.resume();
   master.gain.setTargetAtTime(on?.57:0,ctx.currentTime,.07);return on
 }
 function step(r,s,run){
   if(!on)return;
   transient(245+rnd()*70,90,.27,run?.49:.36);
   transient(1450+2200*rnd(),365,.18,s?.14:.059,.045);
   if(r>.08)transient(2200,700,.23,.14*r,.066)
 }
 function update(t,r,s,bird){
   if(!on)return;
   const k=ctx.currentTime,d=cam.position,dist=Math.hypot(d.x-60,d.z-62);
   const w=(1+.27*Math.sin(t*.57)+.11*Math.cos(t*1.91))*(bird?.37:1);
   wind.setTargetAtTime((.09+.044*s+.17*r)*w,k,.22);
   rain.setTargetAtTime(.124*r*w,k,.1);high.setTargetAtTime(.039*r*w,k,.13);
   shore.setTargetAtTime(.056*Math.exp(-Math.abs(dist-6)*.45)*w**2,k,.26);
   if(r>.3&&!bird&&k>nextTap){
     for(let i=0;i<4;i++)transient(870+1290*rnd(),400+610*rnd(),.025+.053*rnd(),(.045+.105*rnd())*r,rnd()*.088);
     nextTap=k+.068+rnd()*.07
   }
   if(!bird&&r+s<.25&&k>chirp){
     const note=1970+rnd()*1200;
     for(let i=0;i<3;i++)transient(note*(1+rnd()*.39),note*(.69+rnd()*.37),.105+rnd()*.083,.009+.013*rnd(),.17*i,true);
     chirp=k+6+9*rnd()
   }
 }
 document.addEventListener('visibilitychange',()=>{if(ctx&&on)document.hidden?ctx.suspend():ctx.resume()});
 return {toggle,step,update}
})();
