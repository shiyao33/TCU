// ===== 城建行动：程序化角色 / 载具 / 武器模型 =====
window.CJModels=(()=>{
 const mat=(c,o)=>new T.MeshLambertMaterial(Object.assign({color:c},o||{}));
 const glow=c=>new T.MeshBasicMaterial({color:c});
 const mk=(geo,m,x,y,z,parent)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;if(parent)parent.add(o);return o};
 const bx=(w,h,d,m,x,y,z,p)=>mk(new T.BoxGeometry(w,h,d),m,x,y,z,p);
 const cy=(rt,rb,h,m,x,y,z,p,s)=>mk(new T.CylinderGeometry(rt,rb,h,s||10),m,x,y,z,p);
 const sp=(r,m,x,y,z,p)=>mk(new T.SphereGeometry(r,10,8),m,x,y,z,p);
 const HEROES=[
  {name:'城建学子',desc:'校服 · 双肩包',skin:0xeec29b,hair:0x2c211a,coat:0x2f6fb8,pants:0x26354c,shoe:0x1d242c,accent:0xffd089,pack:true},
  {name:'报到新生',desc:'卫衣 · 棒球帽',skin:0xf3caa6,hair:0x3b2b22,coat:0xf3f2ec,pants:0x3d5a86,shoe:0xffffff,accent:0xd84848,cap:true},
  {name:'实验室博士',desc:'白大褂 · 护目镜',skin:0xe6b98f,hair:0x4a3a30,coat:0xf1f5f7,pants:0x3a4b57,shoe:0x232c33,accent:0x59d8e6,lab:true},
  {name:'赤影先锋',desc:'行动装 · 面罩',skin:0xd64545,hair:0xd64545,coat:0xd64545,pants:0x1b1d24,shoe:0x16181f,accent:0x1b1d24,mask:true},
  {name:'机甲学员',desc:'装甲 · 能量核心',skin:0xd9b48f,hair:0x24303b,coat:0x26394e,pants:0x1e2a3a,shoe:0x141d27,accent:0x5be4ff,armor:true}
 ];
 const CARS=[
  {name:'青禾 GT',tag:'纯电轿跑 · 氮气极速 224 km/h',body:0x47d2cf,trim:0x1d2b36,spoiler:false},
  {name:'赤焰 Ultra',tag:'赛道版 · 氮气极速 256 km/h',body:0xf2bf2c,trim:0x17191d,spoiler:true},
  {name:'晨光轿跑',tag:'校园限定 · 氮气极速 208 km/h',body:0x2f7de0,trim:0x1b2736,spoiler:false}
 ];
 function human(style){
  const s=HEROES[style%HEROES.length],g=new T.Group();
  const skin=mat(s.skin),coat=mat(s.coat),pants=mat(s.pants),shoe=mat(s.shoe),hair=mat(s.hair),acc=mat(s.accent),dark=mat(0x1d2530);
  // Tapered torso with rounded shoulders, collar and belt
  bx(.40,.52,.21,coat,0,1.20,0,g);
  bx(.36,.20,.19,coat,0,.87,0,g);
  sp(.105,coat,-.21,1.40,0,g);sp(.105,coat,.21,1.40,0,g);
  bx(.42,.06,.22,dark,0,.80,0,g);
  bx(.16,.05,.03,mat(0xdbe4ea),0,1.44,.11,g);
  cy(.055,.055,.09,skin,0,1.50,0,g,8);
  // Head with face details
  sp(.155,skin,0,1.66,0,g);
  sp(.032,skin,-.155,1.65,0,g);sp(.032,skin,.155,1.65,0,g);
  if(s.mask){sp(.158,acc,0,1.67,.02,g);bx(.18,.048,.02,glow(0xffffff),-.068,1.69,.145,g);bx(.18,.048,.02,glow(0xffffff),.068,1.69,.145,g)}
  else{
   sp(.163,hair,0,1.71,-.025,g);bx(.26,.075,.15,hair,0,1.77,-.025,g);
   bx(.028,.022,.015,dark,-.055,1.67,.148,g);bx(.028,.022,.015,dark,.055,1.67,.148,g);
   bx(.045,.012,.012,mat(0x8a5b4b),0,1.58,.15,g)
  }
  if(s.cap){cy(.165,.165,.085,acc,0,1.80,0,g,12);bx(.25,.022,.13,acc,0,1.77,.14,g)}
  if(s.lab){bx(.43,.48,.025,mat(0xf7fafb),0,1.17,.115,g);bx(.28,.055,.035,glow(0x59d8e6),0,1.72,.15,g)}
  if(s.pack){bx(.29,.38,.14,mat(0x3b4a5e),0,1.22,-.18,g);bx(.08,.22,.025,acc,-.07,1.20,-.26,g)}
  if(s.armor){bx(.45,.10,.24,acc,0,1.36,0,g);sp(.04,glow(0x5be4ff),0,1.20,.12,g)}
  // Articulated limbs: thigh + shin, upper arm + forearm
  const limb=(w,h,d,m,x,y,p)=>{const q=new T.Group();q.position.set(x,y,0);bx(w,h,d,m,0,-h/2,0,q);g.add(q);return q};
  const legL=limb(.135,.42,.14,pants,-.10,.82),legR=limb(.135,.42,.14,pants,.10,.82);
  cy(.06,.055,.36,pants,0,-.60,0,legL,8);cy(.06,.055,.36,pants,0,-.60,0,legR,8);
  bx(.135,.08,.22,shoe,0,-.80,.035,legL);bx(.135,.08,.22,shoe,0,-.80,.035,legR);
  const armL=limb(.11,.30,.12,coat,-.25,1.40),armR=limb(.11,.30,.12,coat,.25,1.40);
  cy(.052,.048,.28,coat,0,-.44,0,armL,8);cy(.052,.048,.28,coat,0,-.44,0,armR,8);
  sp(.05,skin,0,-.59,0,armL);sp(.05,skin,0,-.59,0,armR);
  return {group:g,parts:{legL,legR,armL,armR},style:s};
 }
 function car(style){
  const s=CARS[style%CARS.length],g=new T.Group();
  const body=mat(s.body),trim=mat(s.trim),glass=mat(0x20384b,{transparent:true,opacity:.82});
  bx(1.84,.42,4.15,body,0,.62,0,g);
  bx(1.72,.3,2.25,body,0,.95,-.2,g);
  bx(1.56,.34,1.45,glass,0,1.12,-.15,g);
  bx(1.7,.08,1.9,trim,0,.41,0,g);
  bx(1.62,.1,.16,mat(0x22262c),0,.55,2.06,g);
  bx(.34,.1,.05,glow(0xf6fbff),-.58,.68,2.08,g);bx(.34,.1,.05,glow(0xf6fbff),.58,.68,2.08,g);
  bx(.42,.1,.05,glow(0xff3b3b),-.55,.72,-2.08,g);bx(.42,.1,.05,glow(0xff3b3b),.55,.72,-2.08,g);
  if(s.spoiler){bx(1.65,.07,.34,trim,0,1.12,-1.86,g);bx(.06,.24,.16,trim,-.62,.98,-1.86,g);bx(.06,.24,.16,trim,.62,.98,-1.86,g)}
  const wheels=[];
  const tyre=mat(0x181c20),rim=mat(0xd6dce0);
  for(const x of [-.92,.92])for(const z of [-1.32,1.32]){
   const w=cy(.36,.36,.24,tyre,x,.36,z,g,14);w.rotation.z=pi/2;
   const r=cy(.2,.2,.26,rim,x,.36,z,g,10);r.rotation.z=pi/2;
   wheels.push(w,r)
  }
  return {group:g,wheels,style:s};
 }
 function plane(){
  const g=new T.Group(),w=mat(0xf4f6f8),blue=mat(0x42b7d4),dark=mat(0x2c3d4d),glass=mat(0x24465e);
  const body=cy(.62,.62,10.4,w,0,1.25,0,g,14);body.rotation.x=pi/2;
  const nose=sp(.62,w,0,1.25,5.2,g);nose.scale.set(1,1,1.6);
  bx(13.6,.16,1.9,w,0,1.05,.3,g);
  bx(.16,2.1,1.8,blue,0,1.95,-4.4,g);
  bx(4.2,.14,1.1,blue,0,1.4,-4.4,g);
  bx(1.1,.7,2.4,dark,-1.9,.82,-.6,g);bx(1.1,.7,2.4,dark,1.9,.82,-.6,g);
  for(let z=-3.4;z<=3.4;z+=.68){bx(.1,.12,.26,glass,-.62,1.48,z,g);bx(.1,.12,.26,glass,.62,1.48,z,g)}
  return {group:g};
 }
 function rocket(){
  const g=new T.Group(),w=mat(0xf5f7f8),red=mat(0xd93b3b),dark=mat(0x2b3440);
  cy(.62,.62,8.4,w,0,4.2,0,g,16);
  const cone=mk(new T.ConeGeometry(.62,1.8,16),red,0,9.3,0,g);
  cy(.64,.64,.18,dark,0,5.6,0,g,16);cy(.64,.64,.18,dark,0,7.4,0,g,16);
  for(let i=0;i<4;i++){const f=bx(.12,1.5,.7,red,0,.75,0,g);f.position.set(Math.cos(i*pi/2)*.62,.75,Math.sin(i*pi/2)*.62);f.rotation.y=-i*pi/2}
  cy(.5,.42,.5,dark,0,.15,0,g,16);
  const flame=mk(new T.ConeGeometry(.44,2.4,10),glow(0xffa23a),0,-1.1,0,g);flame.rotation.x=pi;
  return {group:g,flame};
 }
 function gun(){
  const g=new T.Group(),w=mat(0xeef3f6),d=mat(0x1e2936),cyan=glow(0x5fe8ff);
  bx(.1,.13,.62,w,0,0,-.25,g);
  bx(.07,.07,.5,d,0,.02,-.7,g);
  bx(.06,.06,.44,cyan,0,.09,-.4,g);
  bx(.07,.14,.12,d,0,-.12,-.08,g);
  bx(.09,.07,.26,w,0,-.07,-.34,g);
  bx(.03,.04,.06,cyan,0,.02,-.96,g);
  return g;
 }
 return {HEROES,CARS,human,car,plane,rocket,gun};
})();
