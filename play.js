(()=>{
 const icon={
 night:'<path d="M20 15A9 9 0 019 4a9 9 0 1011 11Z"/>',day:'<circle cx="12" cy="12" r="4"/><path d="M12 1v2.7M12 20.3V23M1 12h2.7M20.3 12H23M4.25 4.25l2 2M17.75 17.75l2 2M4.25 19.75l2-2M17.75 6.25l2-2"/>',
 sunset:'<path d="M2 17h20m-16 4h12m-12-7a6 6 0 0 1 12 0M2 13h1m18 0h1M4 5l2 2m12 0 2-2M12 2v3"/>',
 rain:'<path d="M6 15a4 4 0 1 1 .48-7.98A6.1 6.1 0 0 1 18 8a3.5 3.5 0 0 1 0 7M8 17l-1.5 4M13 15l-1.5 4M17 17l-1.5 4"/>',
 snow:'<path d="M12 1v22M3 6l18 12M3 18 21 6M9 3l3 3 3-3M9 21l3-3 3 3M3 10l4-1V5m10 14v-4l4-1M3 14l4 1v4M17 5v4l4 1"/>',
 map:'<path d="M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17"/>',
 walk:'<circle cx="14" cy="4" r="2"/><path d="M6 14l1-4 6-2-2 6 5 3 1 5m-6-8-2 5-4 2m8-13 3 5 4 1"/>',
 shot:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="M7 6 9 3h6l2 3"/><circle cx="12" cy="13.5" r="4"/>',
 mute:'<path d="M11 4 5 9H2v6h3l6 5ZM16 9l6 6m-6 0 6-6"/>',
 volume:'<path d="M11 4 5 9H2v6h3l6 5ZM15.5 8a6 6 0 0 1 0 8M18 5a10 10 0 0 1 0 14"/>',
 expand:'<path d="M9 3H3v6m12-6h6v6m0 6v6h-6m-6 0H3v-6"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9 9a3 3 0 1 1 4.7 2.5c-.9.65-1.7 1-1.7 2.5m0 3h.01"/>',
 close:'<path d="M5 5l14 14M5 19 19 5"/>'
 };
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+icon[k]+'</svg>';
 function button(holder,id,text,title,fn){
   const b=document.createElement('button');b.title=title;b.setAttribute('aria-label',title);b.innerHTML=text;b.id=id;
   b.onclick=()=>{b.blur();fn()};$(holder).appendChild(b);return b
 }
 const clamp=T.MathUtils.clamp,TAU=pi*2,rad=pi/180;
 const start=[60.79,55.36,3.625,.044];
 // Name, map marker, suggested landing and bearing, look pitch.
 const stops=[
 ['中心湖',60,62,0,...start],  ['117 大厦',-17,140,12,23.4,161.8,5.17,.55],
  ['建造体验屋',100,60,0,100,66.4,0,.02],
  ['南门',60,155,1,60,161.17,0,.23],['西门',3.1,48,2,2.11,50.38,1.57,.035],
 ['新操场',19.6,33,.5,23.1,40.9,5.44,.035],['第二食堂',quarter.hall,60,2,quarter.west-.79,60,1.571,.348],
 ['下沉广场',60,47,.1,60.5,52.32,6.23,.112],['图书馆',79,144,4.5,79,151.9,0,.215],
 ['熙园',67,94,2,66.8,99.43,0,.221],['行知楼',60,142,4.6,60,149.35,0,.273],
 ['现教中心',60,16,4.5,60,27.1,0,.185],['第一食堂',48.7,115,2,48.7,121,0,.204],
 ['林荫道',72.9,68,.5,72.94,65,0,.015],['宿舍区',22.8,76,2,quarter.branch,70,pi,.11],
 ['国际教育学院',82,80,4,73,80.5,1.52,.165],['西门宿舍步道',quarter.gateDoors[0],50.8,.4,9.36,49.45,1.91,-.062],
 ['驿站直路',quarter.west,77,.5,quarter.west,60,pi,.03],['快递驿站',quarter.west,90,1.7,quarter.west,85.1,pi,.133],
 ['学生浴室',50,105,2.6,53.78,105,4.713,.238],['热水房',46,105,1.6,46.1,109.48,0,.132],
 ['食堂北门',quarter.hall,52,.5,quarter.hall,49.39,pi,.18],['食堂开水处',quarter.hall-.985,67,.5,quarter.hall-.985,69.36,0,.142],['湖畔弯道',60,73,.5,50.02,lane(50.02),1.89,.04],
  ['食堂东路',quarter.east,74,.4,quarter.east,60,pi,.021],['操场侧门',7.22,45.26,1.3,5.49,45.26,pi/2,.185]
  ];
 const tags=stops.map(([name,x,z,h],i)=>{
  const b=button('#pins','spot'+i,name,'前往'+name,()=>jump(i));b.className='pin';
   button('#choices','jump'+i,name,'前往'+name,()=>jump(i));
  return {b,v:new V(x,h,z),i}
 });
 const here=document.createElement('div'),marker=new V();
 here.id='here';$('#pins').prepend(here);
 function showChoices(show){
   $('#choices').hidden=!show;$('#destinations').setAttribute('aria-expanded',String(show))
 }
 $('#destinations').onclick=()=>showChoices($('#choices').hidden);
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#travel'))showChoices(false)});
 const data=['晴天','晚霞','雨天','雪天','夜晚'],keys=new Set();
 const modes=data.map((n,i)=>button('#weather','weather'+i,svg(['day','sunset','rain','snow','night'][i])+n,n+'  '+(i+1),()=>choose(i)));
 const mapBtn=button('#actions','mode','◉ 俯视','切换俯视与步行  M',toggle);
 button('#actions','charbtn','👕 角色','选择角色',()=>openPanel('char'));
 button('#actions','carbtn','🚗 载具','车库与发射',()=>openPanel('car'));
 button('#actions','npcbtn','👥 同伴','离线校园同伴',()=>openPanel('npc'));
 const viewBtn=button('#actions','viewbtn','◎ 人称','第三人称 / 第一人称  T',()=>{setView(!thirdPerson)});
 const flyBtn=button('#actions','flybtn','✈ 飞行','人物飞行模式  Y',toggleFlyMode);
 button('#actions','camera','📷 拍照','保存照片  P',photo);
 const soundBtn=button('#actions','audio','🔇 环境音','环境音  B',toggleSound);
 button('#actions','screen','⛶ 全屏','全屏  F',fullscreen);
 button('#actions','guide','? 指南','漫游指南  ?',help);
 $('#actions').querySelectorAll('button').forEach(b=>b.className='glass');
 $('#mini').onclick=toggle;$('#close').innerHTML=svg('close');$('#close').onclick=help;
 let dark=0,lastDark=0;let weather=0,change=-1,from=new V(),wx=new V(),to=new V(),bird=false,snap=false,tipTimer;
 let player=terrain.spawn(...start),yaw=start[2],pitch=start[3],eye=player.y+.369,arrival=null;
 let focus=new V(41,0,83),radius=165,zoom=165,orbit=0,tilt=1.264;
 let elapsed=0,prev=0,frame=0,walk=0,speed=0,breath=0,locked=false,following=false,drag=null,hide=false,lastStep=0;
 let quality=1,slow=0,fast=0,avg=0,cooldown=0,lens=1;
 // A detached dolly: the walker stays on the ground until the operator returns.
 let flying=false,portrait=false,tracking=false,orbiting=false,rollTime=0,focusM=0;
 const rig=new V(),velocity=new V(),pivot=new V();
 let lookYaw=0,lookPitch=0,baseAngle=0,arcRadius=0;
 function free(on){
   if(bird)toggle();
   if(on&&!flying)rig.copy(cam.position);
   flying=on;tracking=orbiting=false;velocity.set(0,0,0);lookYaw=yaw;lookPitch=pitch;
   speed=0;keys.clear();hints();
   if(!on){focusM=0;fade()}
 }
 let recorder=null,clipCanvas=null;
 function recordClip(){
   if(recorder){if(recorder.state==='recording')recorder.stop();return}
   if(!window.MediaRecorder||!cv.captureStream){say('录制需要新版 Chrome 或 Edge');return}
   let stream,mark=document.createElement('span');
   function cleanup(){
     if(stream)stream.getTracks().forEach(t=>t.stop());
     clipCanvas=null;recorder=null;mark.remove();fit()
   }
   try{
     const surface=document.createElement('canvas');
     surface.width=cv.width;surface.height=cv.height;
     clipCanvas=surface.getContext('2d',{alpha:false});
     stream=surface.captureStream(30);
     const session=new MediaRecorder(stream,{mimeType:'video/webm',videoBitsPerSecond:12000000});
     const chunks=[];
     session.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
     session.onstop=()=>{
       cleanup();
       if(!chunks.length){say('未录到画面');return}
       const a=document.createElement('a');
       a.href=URL.createObjectURL(new Blob(chunks,{type:'video/webm'}));
       a.download='城建漫游-'+Date.now()+'.webm';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
     };
     session.onerror=()=>say('录制中断');
     session.start(1000);recorder=session;
     mark.style.cssText='position:fixed;top:8%;left:50%;transform:translateX(-50%);padding:6px 14px;border-radius:18px;background:#7a1525dd;color:white;z-index:200;pointer-events:none;font:14px sans-serif';
     mark.textContent='● REC　K 停止保存';document.body.appendChild(mark)
   }catch(err){cleanup();say('无法启动录制，请检查浏览器支持')}
 }
 function cameraKey(k){
   if(k==='KeyK'){recordClip();return}
   if(recorder&&k==='KeyV'){say('请先按 K 结束录制');return}
   if(k==='KeyG')exitVehicleOrCinema();
   if(k==='KeyC'){free(!flying);say(flying?'自由镜头 · Q 降 E 升 · O 环绕':'已回到步行位置')}
   if(k==='KeyV'){
     if(bird)toggle();portrait=!portrait;fit();say(portrait?'竖屏 · 9∶16':'横屏取景')
   }
   if(k==='KeyJ'&&!bird){
     focusM=focusM===0?1.8:focusM===1.8?7:0;
     say(focusM?'景深 · '+(focusM===1.8?'近景':'中景'):'景深 · 全清晰')
   }
   if(k==='KeyO'){
     if(orbiting){orbiting=false;say('已停在当前机位');return}
     free(true);orbiting=true;arcRadius=clamp(4+rig.y*.84,4,33);baseAngle=yaw;
     pivot.copy(rig).add(new V(Math.sin(yaw)*arcRadius,0,-Math.cos(yaw)*arcRadius));
     say('环绕 · O 停止 · Q / E 调高度')
   }
   if(k==='KeyL'){
     if(tracking){tracking=false;say('已停在当前机位');return}
     free(true);tracking=true;rollTime=0;cam.zoom=lens=1;cam.updateProjectionMatrix();focusM=0;
     say('中心湖 · 电影运镜 · L 暂停')
   }
 }
 function dolly(dt,side,front,run,horiz,vert){
   const up=key('KeyE','KeyQ');
   if((side||front||horiz||vert||up)&&tracking)tracking=false;
   if(side||front||horiz)orbiting=false;
   if(tracking){
     rollTime=Math.min(1,rollTime+dt/19);
     const u=rollTime*rollTime*(3-2*rollTime);
     rig.set(60.79+1.9*u,.29+.8*u+4.4*u*u,55.36+4.45*u);
     yaw=lookYaw=3.45+.135*u;pitch=lookPitch=.093-.225*u;
     if(rollTime===1)tracking=false;
   }else{
     lookPitch=clamp(lookPitch+vert*dt*.55/lens,-1.51,1.51);
     lookYaw+=horiz*dt*.64/lens;
     if(orbiting){baseAngle+=dt*.12;yaw=lookYaw=baseAngle}
     const ease=1-Math.exp(-dt*6),s=Math.sin(yaw),c=Math.cos(yaw);
     yaw+=(lookYaw-yaw)*ease;pitch+=(lookPitch-pitch)*ease;
     const rate=(run?5.6:.93)/Math.max(1,Math.hypot(side,front,up));
     velocity.lerp(new V(side*c+front*s,up,side*s-front*c).multiplyScalar(rate),ease);
     rig.addScaledVector(velocity,dt);
     if(orbiting){rig.x=pivot.x-s*arcRadius;rig.z=pivot.z+c*arcRadius}
     rig.y=clamp(rig.y,-.58,125);rig.x=clamp(rig.x,-38,127);rig.z=clamp(rig.z,-23,183)
   }
   cam.position.copy(rig);cam.rotation.set(pitch,-yaw,0,'YXZ');cam.updateMatrixWorld()
 }
 // When the depth lens is off there is no intermediate render target.
 let lensPass;
 function renderFrame(){
   if(!focusM||bird){r.render(scene,cam);return}
   if(!lensPass){
     const rt=new T.WebGLRenderTarget(cv.width,cv.height);
     rt.depthTexture=new T.DepthTexture(cv.width,cv.height);
     const pass=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
     const uniforms={source:{value:rt.texture},depthMap:{value:rt.depthTexture},range:{value:new T.Vector2(cam.near,cam.far)},size:{value:new T.Vector2()},focus:{value:1}};
     const mat=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
       vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
       fragmentShader:`uniform sampler2D source,depthMap;uniform vec2 range,size;uniform float focus;varying vec2 st;
       float zAt(vec2 t){return range.x*range.y/(range.y-texture2D(depthMap,t).x*(range.y-range.x));}
       void main(){
         float z=zAt(st),blur=smoothstep(.13,1.2,abs(1.-focus/z));
         vec3 sum=texture2D(source,st).rgb;float count=1.;
         if(blur>.02)for(int j=1;j<=24;j++){
           float t=float(j)*2.39996;
           vec2 uv=st+vec2(cos(t),sin(t))*sqrt(float(j)/24.)*blur*.007*size.y/size;
           float w=smoothstep(.15,.65,zAt(uv)/z);
           sum+=texture2D(source,uv).rgb*w;count+=w;
         }
         gl_FragColor=vec4(sum/count,1.);
         #include <tonemapping_fragment>
         #include <colorspace_fragment>
       }`});
     pass.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));lensPass={rt,pass,camera,uniforms};
   }
   const {rt,pass,camera,uniforms}=lensPass;
   rt.setSize(cv.width,cv.height);uniforms.size.value.set(cv.width,cv.height);uniforms.focus.value=focusM;
   r.setRenderTarget(rt);r.render(scene,cam);r.setRenderTarget(null);r.render(pass,camera)
 }
 // Alternating boot sole and heel imprints, rebuilt only on a walking step.
 const snowTrail=(()=>{
   const g=sheet(96,192),stamps=[];
   g.fillStyle='#ffffff';
   for(let i=0;i<10;i++){
     if(i===6)continue;
     g.beginPath();g.roundRect(i<6?12:18,9+i*17,i<6?72:60,14,7);g.fill()
   }
   g.globalCompositeOperation='destination-in';g.beginPath();g.roundRect(12,9,72,168,32);g.fill();
   const mat=new T.MeshBasicMaterial({map:atlas(g),color:0x496387,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
   const plane=new T.PlaneGeometry(.036,.071);plane.rotateX(-pi/2);
   let seq=0;
   return {stamp(){
     if(wx.z<.6||player.y<-.1)return;
     let m=stamps[seq%64];
     if(!m){m=new T.Mesh(plane,mat);scene.add(m);stamps.push(m)}
     const offset=seq++%2?.023:-.023;
     m.position.set(player.x+Math.cos(yaw)*offset,player.y+.002,player.z+Math.sin(yaw)*offset);m.rotation.y=-yaw-offset*4;
   },update(){
     mat.opacity=.49*wx.z;
     if(wx.z<.05&&stamps.length){scene.remove(...stamps);stamps.length=seq=0}
   }}
 })();

 function fit(){if(recorder)return;
   const aspect=portrait?9/16:innerWidth/innerHeight;
   document.body.classList.toggle('portrait',portrait);
   const pw=Math.min(innerWidth,innerHeight*9/16);
   cv.style.width=portrait?pw+'px':'100%';cv.style.height=portrait?pw*16/9+'px':'100%';
   cv.style.margin='auto';
   cam.aspect=aspect;cam.updateProjectionMatrix();
   const base=Math.min(mobile?.72:1.6,devicePixelRatio,Math.sqrt((mobile?560000:4200000)/(innerWidth*innerHeight)));
   r.setPixelRatio(Math.max(.52,base*quality));
   if(portrait){r.setPixelRatio(1);r.setSize(1080,1920,false)}
   else r.setSize(innerWidth,innerHeight,false);
   const b=$('#bearing');b.width=Math.round(b.clientWidth*2);b.height=138;
 }
 function choose(i){
   lastDark=dark;weather=i;change=performance.now()/1000;from.copy(wx);to.set(+(i===1||i===4),+(i===2),+(i===3));
   modes.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
 }
 function say(s,ms=2100){
   const el=$('#notice');el.textContent=s;el.classList.add('on');clearTimeout(tipTimer);tipTimer=setTimeout(()=>el.classList.remove('on'),ms)
 }
 function fade(){
   const f=$('#fade');f.getAnimations().forEach(a=>a.cancel());f.animate([{opacity:.76},{opacity:0}],{duration:380,easing:'ease-out'})
 }
 function help(){showChoices(false);releaseLook();$('#help').hidden=!$('#help').hidden}
 function fullscreen(){(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>say('可按 F11 切换全屏'))}
 function toggleSound(){
   const state=ambience.toggle();soundBtn.innerHTML=state?'🔊 环境音':'🔇 环境音';
   soundBtn.setAttribute('aria-pressed',String(state));say(state?'环境音已开启':'已静音')
 }
 function photo(){snap=true}
 function save(){
   snap=false;const a=document.createElement('a');
   a.download='城建漫游-'+$('#place strong').textContent+'-'+data[weather]+'-'+Date.now()+'.png';
   a.href=cv.toDataURL('image/png');a.click();say('已拍摄 · '+data[weather])
 }
 function hints(){
   const lookHint=['拖动','环视']
   cv.classList.toggle('map-mode',bird)
   cv.classList.toggle('following',following)
    const msg=flying?[['WASD','运镜'],['Q E','升降'],lookHint,['C','返回']]:bird?[['WASD','平移'],['滚轮','缩放'],['右键','旋转'],['双击','落地']]:
      vehicle?[['WASD','驾驶'],['Shift / ⚡','氮气'],['G','下车'],['E','互动']]:flyMode?[['WASD','飞行'],['空格 / Z','升降'],['Shift','氮气'],['Y','落地']]:
      [['WASD','移动'],['空格','跳跃'],['左键','射击'],['X','换弹'],['E','上车 / 开门'],['T','人称']];
   $('#tips').innerHTML=msg.map(([k,a])=>'<span><kbd>'+k+'</kbd>'+a+'</span>').join('');
   mapBtn.innerHTML=bird?'🚶 返回步行':'◉ 俯视';
   mapBtn.classList.toggle('active',bird);$('#pins').hidden=!bird;$('#travel').hidden=false;
   showChoices(false);
   mapBtn.setAttribute('aria-pressed',String(bird))
 }
 function toggle(){if(recorder&&portrait){say("请先结束录制");return}
   if(portrait){portrait=false;fit()}if(flying)free(false);focusM=0;
   releaseLook();
   bird=!bird;drag=null;keys.clear();speed=0;$('#help').hidden=true;
   lens=cam.zoom=1;cam.updateProjectionMatrix();
   if(bird){focus.set(41,0,83);zoom=radius=Math.max(163,133/cam.aspect);orbit=0;tilt=1.265;}
   fade();hints()
 }
 function jump(i){
   let [name,x,z,h,a,b,c,d]=stops[i];
   land(a,b,c,d);arrival={name:i===1?'117 大厦观景位':name,x:player.x,z:player.z};
   say(arrival.name,1250);drawHud()
 }
 function land(a,b,c=yaw,d=.03){
   if(flying)free(false);arrival=null;
   player=terrain.spawn(clamp(a,-35,121),clamp(b,-20,178));eye=player.y+.369;
   pitch=d;yaw=c;walk=breath=speed=lastStep=0;
   lens=cam.zoom=1;cam.updateProjectionMatrix();
   if(bird)toggle();else fade()
 }
 function mapHit(x,y){
   const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),cam);
   return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V())
 }
 function nav(e){
   if(!bird)return;
   const p=mapHit(e.clientX,e.clientY);if(!p)return;
   if(p.x< -35||p.x>121||p.z< -20||p.z>178)return say('已到漫游边界，请在校园或周边街区落地');
   land(p.x,p.z,orbit,0);
   if(Math.hypot(p.x-player.x,p.z-player.z)>.45)say('已落在附近可通行处')
 }
 function rotate(dx,dy){
   if(flying){orbiting=tracking=false;lookYaw+=dx*.00248/lens;lookPitch=clamp(lookPitch-dy*.00248/lens,-1.51,1.51);return}
   yaw+=dx*.00248/lens;pitch=clamp(pitch-dy*.00248/lens,-1.51,1.51)
 }
 function pan(dx,dz){
   focus.x=clamp(focus.x+Math.cos(orbit)*dx-Math.sin(orbit)*dz,-35,121);
   focus.z=clamp(focus.z+Math.sin(orbit)*dx+Math.cos(orbit)*dz,-20,178)
 }
 cv.oncontextmenu=e=>e.preventDefault();cv.ondblclick=nav;
 // 步行和自由镜头共用跟随状态。浏览器拒绝锁定时，仍可在画布内移动鼠标转头。
 function releaseLook(){
   const active=following
   following=false;drag=null
   if(document.pointerLockElement===cv)document.exitPointerLock()
   if(active)hints()
 }
 function limitedLook(){
   if(following&&!locked)say('在画面内移动鼠标转向 · Esc 释放',2100)
 }
 function startLook(){
   if(bird||locked)return
   following=true;hints()
   if(!cv.requestPointerLock){limitedLook();return}
   try{cv.requestPointerLock()?.catch(limitedLook)}catch{limitedLook()}
 }
  cv.onpointerdown=e=>{
    $('#help').hidden=true;cv.focus()
    if(buildMode&&!bird&&!flying){e.preventDefault();if(e.button===2)breakBlock();else placeBlock();return}
    if(!bird&&e.pointerType==='mouse'){
     if(e.button===0){firing=true;fire()}
     cv.setPointerCapture(e.pointerId);
     drag={x:e.clientX,y:e.clientY,button:e.button,id:e.pointerId};
     return
   }
   cv.setPointerCapture(e.pointerId)
   drag={x:e.clientX,y:e.clientY,button:e.button,id:e.pointerId}
 }
 cv.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag.x=e.clientX;drag.y=e.clientY
   if(!bird){rotate(dx*1.5,dy*1.5);return}
   if(drag.button===2){orbit+=dx*.005;tilt=clamp(tilt+dy*.004,.36,1.568)}
   else {const f=1.35*radius/innerHeight;pan(-dx*f,-dy*f/Math.sin(tilt))}
 }
 cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=()=>{drag=null;firing=false}
 addEventListener('mouseup',()=>{firing=false});
 document.addEventListener('mousemove',e=>{
   if(!following||bird||drag||(!locked&&e.target!==cv))return
   if(e.movementX||e.movementY)rotate(e.movementX,e.movementY)
   if(locked&&firing)fire()
 })
 cv.onwheel=e=>{
   e.preventDefault();
   if(bird)zoom=clamp(zoom*Math.exp(e.deltaY*.00115),7.4,Math.max(219,140/cam.aspect));
   else{
     lens=clamp(lens*Math.exp(-e.deltaY*.0011),1,3);
     say('取景  '+lens.toFixed(1)+' ×',750)
   }
 };
 document.addEventListener('pointerlockchange',()=>{
   const wasLocked=locked
   locked=document.pointerLockElement===cv
   if(locked&&(!following||bird)){document.exitPointerLock();return}
   if(wasLocked&&!locked)following=false
   drag=null;hints()
 })
 document.addEventListener('pointerlockerror',limitedLook)
 addEventListener('resize',fit);
 addEventListener('blur',()=>{releaseLook();keys.clear();drag=null;speed=0});
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.altKey||e.metaKey)return;
   if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();
   keys.add(e.code);if(e.repeat)return;
   cameraKey(e.code);
   if(e.code==='KeyM')toggle();
   if(e.code==='KeyP')photo();if(e.code==='KeyR')jump(0);
   if(e.code==='KeyH'){
    if(!hide)say('再按 H 显示界面');
    hide=!hide;document.body.classList.toggle('hidden',hide);if(!hide)$('#notice').classList.remove('on');
   }
    if(e.code==='KeyB')toggleSound();if(e.code==='KeyF')fullscreen();
    if(e.code==='Slash')help();if(e.code==='Escape'){releaseLook();showChoices(false);$('#help').hidden=true}
   if(e.code==='KeyT')setView(!thirdPerson);
   if(e.code==='KeyN')toggleBuild();
   if(e.code==='KeyX')reload();
   if(e.code==='KeyY')toggleFlyMode();
   if(e.code==='KeyZ'){crouch=!crouch;say(crouch?'蹲伏':'站起',700)}
   if(e.code==='KeyE'&&!flying&&!bird)interact();
   if(e.code==='KeyQ'&&buildMode)selectTool((toolIndex+1)%toolNames.length);
    if(e.code==='F8')say('坐标 '+player.x.toFixed(2)+', '+player.z.toFixed(2)+' · y '+player.y.toFixed(2),5000);
    const bm=/^(?:Digit|Numpad)([1-9])$/.exec(e.code);
    if(bm&&buildMode)selectBlock(+bm[1]-1);
    else {const m=/^(?:Digit|Numpad)([12345])$/.exec(e.code);if(m)choose(+m[1]-1)}
  });
 addEventListener('keyup',e=>keys.delete(e.code));
 const key=(p,n)=>+keys.has(p)-keys.has(n);
  function motion(dt){
    const side=clamp(key('KeyD','KeyA')+touchMove.x,-1,1),front=clamp(key('KeyW','KeyS')+touchMove.y,-1,1),go=Math.hypot(side,front),run=keys.has('ShiftLeft')||keys.has('ShiftRight')||nitro>0;
   const horiz=key('ArrowRight','ArrowLeft'),vert=key('ArrowUp','ArrowDown');
   if(bird){
    radius+=(zoom-radius)*(1-Math.exp(-dt*12));
    orbit+=dt*horiz;tilt=clamp(tilt-vert*dt*.8,.36,1.568);
    const rate=dt*radius*(run?1.28:.55);
    pan(side*rate,-front*rate);
    cam.position.set(-Math.sin(orbit)*Math.cos(tilt),Math.sin(tilt),Math.cos(orbit)*Math.cos(tilt)).multiplyScalar(radius).add(focus);
    cam.rotation.set(-tilt,-orbit,0,'YXZ')
   }else if(flying){dolly(dt,side,front,run,horiz,vert)}
   else if(vehicle||cinema){driveTick(dt,side,front,run,horiz,vert)}
   else{
    if(cam.zoom!==lens){
      cam.zoom=T.MathUtils.damp(cam.zoom,lens,16,dt);
      if(Math.abs(cam.zoom-lens)<.001)cam.zoom=lens;
      cam.updateProjectionMatrix()
    }
    yaw+=1.72*dt*horiz/lens;pitch=clamp(pitch+dt*1.34*vert/lens,-1.51,1.51);
    const sin=Math.sin(yaw),cos=Math.cos(yaw);
    if(flyMode){flyPlayerTick(dt,side,front,run,vert)}
    else{
     speed+=((go?(run?2.1:crouch?.28:.62):0)-speed)*(1-Math.exp(-dt*16));
     const old=player;
     if(go){
      const step=dt*speed/go;
      player=terrain.step({x:old.x,y:old.y+jumpY,z:old.z},step*(cos*side+sin*front),step*(sin*side-cos*front));
      player.y-=jumpY;
      player.x=clamp(player.x,-35,121);player.z=clamp(player.z,-20,178)
     }
     mcJump(dt);
     const delta=Math.hypot(player.x-old.x,player.z-old.z);
     walk+=delta*(run?12.3:18.2);
     if(walk-lastStep>pi){lastStep=walk;snowTrail.stamp();ambience.step(wx.y,wx.z,run)}
     breath+=((delta>.0002?.006:0)-breath)*(1-Math.exp(-dt*15));
     eye+=(player.y+(crouch?.95:1.55)+jumpY-eye)*(1-Math.exp(-dt*19))
    }
   }
   mcCamera(eye,breath,walk);
   cam.updateMatrixWorld()
 }
 // Mini-map drawn from the actual road and building footprints.
 const minimap=$('#mini canvas').getContext('2d'),chart=document.createElement('canvas');
 chart.width=1110;chart.height=1392;
 const ink=chart.getContext('2d');ink.scale(6,6);ink.translate(49,37);
 function rect(x,z,w,d,color){ink.fillStyle=color;ink.fillRect(x-w/2,z-d/2,w,d)}
 function oval(x,z,w,d,color){ink.beginPath();ink.ellipse(x,z,w,d,0,0,TAU);ink.fillStyle=color;ink.fill()}
 rect(42,80,190,235,'#334747');rect(49,49,90,86,'#577664');rect(67,124,54,64,'#577664');
 rect(.6,80,2.8,240,'#97a4a7');rect(44,161.8,193,3.3,'#97a4a7');rect(-2.3,76,1.97,196,'#5898ae');rect(44,166.7,194,3.7,'#5898ae');
 for(const [x,z,w,d] of walkways)rect(x,z,w+.25,d+.25,'#bcc1b2');
 for(const [x,z,w,d] of districtPaths)rect(x,z,w,d,'#c9c6b5');
 for(const [x,z,w,d] of areas)rect(x,z,w,d,'#dee0ce');
 for(const [x,y,z,w,h,d] of groups[0])if(h>.52&&w*d>2.1&&y>.15&&y<26)rect(x,z,w,d,'#d7d9cc');
 rect(60,39.5,12.4,27,'#c9c6b5')
 for(const s of [-1,1])rect(60+s*4.13,41.69,3.38,3.38,'#799662')
 for(const [loop,color] of [[lakePlan.line,'#5dabc5'],[lakePlan.island,'#759957']]){
    ink.beginPath();for(const [x,z] of loop)ink.lineTo(x,z)
    ink.closePath();ink.fillStyle=color;ink.fill()
 }
 rect(60,54.75,4.4,3.5,'#c9c6b5')
 ink.beginPath();for(let x=48.31;x<=72;x+=.22)ink.lineTo(x,lane(x))
 ink.lineWidth=1;ink.strokeStyle='#bcc1b2';ink.stroke()
 oval(83,102,6.5,12,'#c8866a');oval(83,102,4.75,10.25,'#5e915e');
 oval(19.6,33,8.6,12.6,'#c8866a');oval(19.6,33,6.5,10.6,'#5e915e');
 rect(60,155,6,.9,'#deb388');rect(-17,140,7,7,'#e5c67c');
 for(let [x,z,,w] of planted)oval(x,z,.45*w,.45*w,'#466657');
 const compass=$('#bearing').getContext('2d'),labels=['北','东北','东','东南','南','西南','西','西北'];
 const align=(y)=>Math.atan2(Math.sin(y),Math.cos(y));
 function drawHud(){
  if(hide)return;
  const angle=bird?orbit:yaw,a=angle/rad;
  let b=compass,w=b.canvas.width;
  b.clearRect(0,0,w,138);b.save();b.translate(w/2,0);b.textAlign='center';
  const spacing=w/110;
  for(let i=Math.floor(a/5)-11;i<=Math.floor(a/5)+11;i++){
   const x=(i*5-a)*spacing;b.globalAlpha=clamp((w/2-Math.abs(x))/(w*.22),0,1);b.fillStyle='white';
   if(i%9===0){b.font='bold 24px Microsoft YaHei';b.fillText(labels[((i/9)%8+8)%8],x,41)}
   b.fillRect(x-1,56,2,i%3?8:14);
  }
  b.globalAlpha=1;b.fillStyle='#5fe8ff';b.beginPath();b.moveTo(0,73);b.lineTo(-8,87);b.lineTo(8,87);b.fill();
  b.restore();
  $('#bearingdeg').textContent=Math.round(((360-a)%360+360)%360)+'°';
  const m=minimap;m.clearRect(0,0,360,360);m.save();m.translate(180,180);
  const ratio=bird?1.46:10.5,pt=bird?focus:flying?rig:player;
  m.globalAlpha=.84;m.scale(ratio,ratio);m.translate(-pt.x,-pt.z);m.drawImage(chart,-49,-37,185,232);m.restore();
  m.save();m.translate(180+((flying?rig:player).x-pt.x)*ratio,180+((flying?rig:player).z-pt.z)*ratio);m.rotate(yaw);
  let g=m.createRadialGradient(0,0,13,0,0,140);g.addColorStop(0,'#fff7cead');g.addColorStop(1,'#ffe1a000');
  m.beginPath();m.moveTo(0,0);m.arc(0,0,140,-2.34,-.8);m.fillStyle=g;m.fill();
  m.beginPath();m.moveTo(0,-24);m.lineTo(15,17);m.lineTo(0,11);m.lineTo(-15,17);m.closePath();m.strokeStyle='#172f3f';m.lineWidth=8;m.lineJoin='round';m.stroke();m.fillStyle='#ffdd94';m.fill();m.restore();
  m.beginPath();m.arc(180,180,166,0,TAU);m.strokeStyle='#ffffff53';m.lineWidth=2;m.stroke();
  m.textAlign='center';m.font='bold 30px Arial';m.fillStyle='white';m.shadowBlur=6;m.shadowColor='#102737';m.fillText('N',180,45);m.shadowBlur=0;
  let loc=stops[0],dist=999;
  for(let spot of stops){let d=Math.hypot(player.x-spot[1],player.z-spot[2]);if(d<dist){dist=d;loc=spot}}
  const campus=(player.x>=4&&player.x<=94&&player.z>=6&&player.z<=156&&(player.z<=92||player.x>=40));
  if(arrival&&Math.hypot(arrival.x-player.x,arrival.z-player.z)>2.4)arrival=null;
  $('#place strong').textContent=flying?(tracking?'湖畔运镜':orbiting?'环绕镜头':'自由镜头'):bird?'校园全景':arrival?arrival.name:dist<12?loc[0]:campus?'校园步道':player.z>157?'津静公路':Math.abs(player.x)<5?'海泰南北大街':'城建周边';
  $('#area').textContent=flying?'C 返回步行 · V 竖屏':bird?'俯视 · 点击地标前往':campus?'天津城建大学':'天津 · 西青区';
  const boosting=keys.has('ShiftLeft')||keys.has('ShiftRight')||nitro>0;
  const kmh=vehicle?Math.abs(vehicle.speed*3.6):flyMode?Math.abs(flySpeed*3.6):speed*3.6*7;
  $('#statusmode').textContent=cinema?(cinema.kind==='rocket'?'发射':'起飞跟拍'):vehicle?(vehicle.kind==='plane'?'飞行':'驾驶'):flyMode?'飞行':crouch?'蹲伏':boosting?'冲刺':'步行';
  $('#statusspd').textContent=Math.round(clamp(kmh,0,360));
  $('#statusalt').textContent='↑ '+Math.max(0,Math.round((vehicle?vehicle.mesh.position.y:player.y+jumpY+flyAlt)-terrain.groundAt(player.x,player.z)))+'m';
  $('#weaponammo').innerHTML=ammo+' <small>/ '+reserve+'</small>';
  if(bird){
    marker.set(player.x,player.y+.15,player.z).project(cam);
    here.hidden=Math.max(Math.abs(marker.x),Math.abs(marker.y),Math.abs(marker.z))>1;
    here.style.left=(1+marker.x)*50+'%';here.style.top=(1-marker.y)*50+'%';
    const used=[];
    for(const {b,v,i} of tags){
     const p=v.clone().project(cam);let x=(p.x+1)*innerWidth*.5,y=(1-p.y)*innerHeight*.5-10;
     const skip=p.z>1||p.z< -1||x<53||y<106||(x<193&&y<184)||x>innerWidth-53||y>innerHeight-77||used.some(([a,c])=>Math.abs(a-x)<101&&Math.abs(c-y)<40);
     b.hidden=skip;if(skip)continue;
     used.push([x,y]);b.style.left=x+'px';b.style.top=y+'px'
    }
  }
 }
 // Limit back-buffer load on slower graphics adapters without changing simulation distances.
 function budget(dt){
   if(recorder||portrait||dt>.25||document.hidden||frame<20)return;
   avg=avg?avg*.95+dt*.05:dt;
   if(elapsed<cooldown)return;
   slow=avg>.028?slow+1:0;fast=avg<.019?fast+1:0;
   if(slow>14&&quality>.56||fast>210&&quality<1){
    quality=clamp(quality+(slow>14?-.15:.08),.55,1);cooldown=elapsed+3;fast=slow=0;fit()
   }
 }
 function tick(ms){
   const now=ms*.001,dt=prev?Math.min(.105,Math.max(0,now-prev)):.016;
   budget(now-prev);prev=now;elapsed+=dt;frame++;
   const t=clamp((now-change)/.83,0,1);
   wx.lerpVectors(from,to,t*t*(3-2*t));
   dark=T.MathUtils.lerp(lastDark,+(weather===4),t*t*(3-2*t));westCourt(elapsed,wx.z);
    motion(dt);mcTick(dt);
    // Keep crossing paint and pavers distinct at the larger viewing distances of the map.
   const near=bird?.28:.014
   if(cam.near!==near){cam.near=near;cam.updateProjectionMatrix()}
   snowTrail.update();moveFlags(ms);
   for(let mesh of nearMeshes)mesh.visible=cam.position.y<95;
   shoreline.update(elapsed,wx);
   lakeWalk.update(wx);
   precipitation.update(elapsed,dt,wx.y,wx.z,wx.x,bird||flying);
   climate.update(elapsed,wx.x,wx.y,wx.z,bird,precipitation,dark);
   ambience.update(elapsed,wx.y,wx.z,bird||flying);
   renderFrame();if(clipCanvas)clipCanvas.drawImage(cv,0,0);if(snap)save();
   if(frame%2||bird)drawHud();
   if(frame===1)$('#boot').remove();
   requestAnimationFrame(tick)
 }
  // ===== 城建行动玩法层（含可选建造模式） =====
  const blockTypes=[
   ['草方块',0x6fa84b],['石砖',0x9aa4a6],['木板',0xb9864f],['红砖',0xa5563f],
   ['玻璃',0x8ec8d6],['混凝土',0xd8d5c8],['沙子',0xe2cf9a],['树叶',0x477f4a],['萤石',0xffe491]
  ];
  const toolNames=['徒手','木镐','石斧','铁锤'];
  let thirdPerson=true,jumpY=0,jumpVel=0,buildMode=false,selectedBlock=0,toolIndex=0;
  let doorOpen=false,doorAngle=0,buildSwing=0;
  let heroStyle=0,crouch=false,flyMode=false,flyAlt=0,flySpeed=0,nitro=0;
  let ammo=30,reserve=180,reloading=0,fireCooldown=0,gunKick=0,firing=false;
  let vehicle=null,cinema=null,showNpcs=true;
  const touchMove={x:0,y:0},placed=[],bullets=[],sparks=[],npcs=[];
  const lm=c=>new T.MeshLambertMaterial({color:c});
  const bulletMat=new T.MeshBasicMaterial({color:0x7ef2ff}),sparkMat=new T.MeshBasicMaterial({color:0xffd27a});
  const bulletGeo=new T.SphereGeometry(.075,8,6),sparkGeo=new T.BoxGeometry(.06,.06,.06);
  // Humanoid hero and first-person pulse rifle
  let hero=CJModels.human(0);scene.add(hero.group);window.CJNoMirror=[hero.group];
  const fpGun=CJModels.gun();fpGun.position.set(.28,-.24,-.6);fpGun.visible=false;cam.add(fpGun);
  function setHero(i){
   heroStyle=clamp(i,0,CJModels.HEROES.length-1);
   const old=hero.group;hero=CJModels.human(heroStyle);
   hero.group.position.copy(old.position);hero.group.rotation.copy(old.rotation);
   scene.remove(old);scene.add(hero.group);window.CJNoMirror[0]=hero.group;say('已装备 · '+hero.style.name,1200)
  }
  function setView(on){thirdPerson=on;say(thirdPerson?'第三人称视角':'第一人称视角',900);hints()}
  // Swinging cottage door with live collision
  const doorPivot=new T.Group();doorPivot.position.set(99.4,0,62.5);
  const doorMesh=new T.Mesh(new T.BoxGeometry(1.18,1.76,.1),lm(0xb07a48));doorMesh.position.set(.59,.93,0);doorMesh.castShadow=true;doorPivot.add(doorMesh);
  const handle=new T.Mesh(new T.BoxGeometry(.06,.06,.14),lm(0xe8c76a));handle.position.set(1.02,.9,0);doorPivot.add(handle);
  scene.add(doorPivot);
  const doorId=terrain.addBlock(100,.93,62.5,1.18,1.76,.1,0);
  function toggleDoor(){
   if(Math.hypot(player.x-100,player.z-62.5)>4.5)return say('附近没有门 · 用「快速前往 → 建造体验屋」可开关门');
   doorOpen=!doorOpen;terrain.setBlockEnabled(doorId,!doorOpen);say(doorOpen?'门已打开':'门已关闭',1000)
  }
  function mcJump(dt){
   if(keys.has('Space')&&jumpY<=.001&&!flying&&!bird&&!vehicle&&!flyMode)jumpVel=2.85;
   if(jumpY>0||jumpVel>0){jumpVel-=8.6*dt;jumpY=Math.max(0,jumpY+jumpVel*dt);if(jumpY===0)jumpVel=0}
  }
  function mcCamera(eye,breath,walk){
   const px=player.x,py=player.y+jumpY+flyAlt,pz=player.z;
   hero.group.position.set(px,py,pz);hero.group.rotation.y=-yaw;
   hero.group.visible=thirdPerson&&!bird&&!flying&&!vehicle&&!cinema;
   hero.group.scale.y=crouch?.8:1;
   const amp=clamp(speed/.62,0,1.5),sw=Math.sin(walk)*amp*.62,p=hero.parts;
   p.legL.rotation.x=sw;p.legR.rotation.x=-sw;
   p.armL.rotation.x=-sw+(jumpY>.01||flyAlt>.2?-.7:0);
   p.armR.rotation.x=buildSwing>0?-1.1:sw+(gunKick>0?-.35:0);
   fpGun.visible=!thirdPerson&&!bird&&!flying&&!vehicle&&!cinema&&!buildMode;
   if(fpGun.visible)fpGun.position.set(.28+Math.sin(walk)*.008*amp,-.24-gunKick*.35+Math.sin(walk)*.006*amp,-.6+gunKick);
   if(vehicle){
    const m=vehicle.mesh.position,sy=Math.sin(yaw),cy=Math.cos(yaw);
    if(!thirdPerson){cam.position.set(m.x-sy*.2,m.y+1.55,m.z-cy*.2);cam.rotation.set(pitch,-yaw,0,'YXZ')}
    else{const d=vehicle.kind==='plane'?9.5:5.6,h=vehicle.kind==='plane'?3.8:2.5;
     cam.position.set(m.x-sy*d,m.y+h,m.z-cy*d);cam.lookAt(m.x+sy*4,m.y+1.1,m.z+cy*4)}
    return
   }
   if(cinema)return;
   if(!thirdPerson){
    cam.position.set(px,eye+flyAlt+Math.sin(walk)*breath,pz);
    cam.rotation.set(pitch,-yaw,.18*breath*Math.cos(walk*.5),'YXZ');return
   }
   const sy=Math.sin(yaw),cy=Math.cos(yaw);let d=5.8;
   for(let t=5.8;t>=1.8;t-=.32){if(!terrain.blocked(px-sy*t,pz+cy*t,py,.1)){d=t;break}d=t}
   cam.position.set(px-sy*d,py+2.25+pitch*.7,pz+cy*d);
   cam.lookAt(px+sy*1.5,py+1.28+Math.sin(pitch)*.6,pz+cy*1.5)
  }
  function mcTick(dt){const target=doorOpen?-Math.PI/2:0;
   doorAngle+=(target-doorAngle)*(1-Math.exp(-dt*9));doorPivot.rotation.y=doorAngle;
   if(buildSwing>0)buildSwing=Math.max(0,buildSwing-dt);
   actionTick(dt)
  }
  // Building toolbar and block placement
  const buildRow=$('#buildrow'),toolRow=$('#toolrow');
  blockTypes.forEach(([n,c],i)=>{
   const b=document.createElement('button');b.title=n+'  '+(i+1);
   b.innerHTML='<span style="background:#'+c.toString(16).padStart(6,'0')+'"></span>'+(i+1);
   b.onclick=()=>selectBlock(i);buildRow.appendChild(b)
  });
  toolNames.forEach((n,i)=>{const b=document.createElement('button');b.textContent=n;b.onclick=()=>selectTool(i);toolRow.appendChild(b)});
  const blockMat=(name,c)=>{const m=lm(c);if(name==='玻璃'){m.transparent=true;m.opacity=.62}
   if(name==='萤石'){m.emissive=new T.Color(0xffe08a);m.emissiveIntensity=.5}return m};
  function selectBlock(i){selectedBlock=clamp(i,0,blockTypes.length-1);
   [...buildRow.children].forEach((b,k)=>b.classList.toggle('sel',k===selectedBlock));say('方块 · '+blockTypes[selectedBlock][0],850)}
  function selectTool(i){toolIndex=clamp(i,0,toolNames.length-1);
   [...toolRow.children].forEach((b,k)=>b.classList.toggle('sel',k===toolIndex));say('工具 · '+toolNames[toolIndex],850)}
  function toggleBuild(){
   if(!buildMode){if(bird)toggle();if(flying)free(false);releaseLook()}
   buildMode=!buildMode;$('#buildbar').hidden=!buildMode;document.body.classList.toggle('buildmode',buildMode);
   if(buildMode){selectBlock(selectedBlock);selectTool(toolIndex);say('建造模式 · 左键放方块 / 右键拆方块 · 1–9 选材质 · Q 换工具 · N 退出')}
   else say('已退出建造模式');hints()
  }
  const blockGeo=new T.BoxGeometry(.5,.5,.5);
  const saveBlocks=()=>{try{localStorage.setItem('chengjian_blocks',JSON.stringify(placed.map(b=>[b.px,b.py,b.pz,b.type])))}catch{}};
  function placeBlock(){
   if(placed.length>=260)return say('方块已达 260 块上限');
   const [name,c]=blockTypes[selectedBlock];
   const reach=Math.abs(pitch)>.55?1:1.45;
   const px=Math.round((player.x+Math.sin(yaw)*reach)*2)/2,pz=Math.round((player.z+Math.cos(yaw)*reach)*2)/2;
   let py=Math.round((terrain.groundAt(px,pz)+.25)*2)/2;
   for(const b of placed)if(Math.abs(b.px-px)<.3&&Math.abs(b.pz-pz)<.3&&b.py>=py-.1)py=Math.max(py,b.py+.5);
   if(py>8)return say('太高了，换个位置再放');
   const id=terrain.addBlock(px,py,pz,.5,.5,.5,0),m=new T.Mesh(blockGeo,blockMat(name,c));
   m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;scene.add(m);
   placed.push({px,py,pz,type:selectedBlock,id,mesh:m});saveBlocks();buildSwing=.28
  }
  function breakBlock(){
   const tx=player.x+Math.sin(yaw)*1.6,tz=player.z+Math.cos(yaw)*1.6;
   let best=-1,bd=1.5;
   placed.forEach((b,i)=>{const d=Math.hypot(b.px-tx,b.pz-tz)+Math.abs(b.py-(player.y+jumpY+.3))*.6;if(d<bd){bd=d;best=i}});
   if(best<0)return say('靠近自己放置的方块再拆除');
   const b=placed[best];terrain.removeBlock(b.id);scene.remove(b.mesh);placed.splice(best,1);
   saveBlocks();buildSwing=.28;say('已拆除 · '+blockTypes[b.type][0],750)
  }
  try{for(const [px,py,pz,t] of JSON.parse(localStorage.getItem('chengjian_blocks')||'[]')){
   const [name,c]=blockTypes[t]||blockTypes[0],id=terrain.addBlock(px,py,pz,.5,.5,.5,0);
   const m=new T.Mesh(blockGeo,blockMat(name,c));m.position.set(px,py,pz);m.castShadow=true;m.receiveShadow=true;scene.add(m);
   placed.push({px,py,pz,type:t,id,mesh:m})
  }}catch{}
  [...buildRow.children].forEach((b,k)=>b.classList.toggle('sel',k===0));
  [...toolRow.children].forEach((b,k)=>b.classList.toggle('sel',k===0));
  // ===== Action systems: vehicles, flight, shooting, cinema, companions =====
  const hex=c=>'#'+c.toString(16).padStart(6,'0');
  function toggleFlyMode(){
   if(bird||flying||vehicle||cinema)return say('请先退出载具或镜头模式');
   flyMode=!flyMode;flyAlt=flyMode?1.6:0;jumpY=0;jumpVel=0;
   flyBtn.classList.toggle('active',flyMode);
   say(flyMode?'飞行模式 · 空格上升 / Z 下降 · Y 落地':'已落地',1200);hints()
  }
  function flyPlayerTick(dt,side,front,boost){
   const sin=Math.sin(yaw),cos=Math.cos(yaw),rate=(boost?17:8.5)*dt;
   player.x=clamp(player.x+rate*(cos*side+sin*front),-35,121);
   player.z=clamp(player.z+rate*(sin*side-cos*front),-20,178);
   const lift=(keys.has('Space')||keys.has('ArrowUp')?1:0)-(keys.has('KeyZ')||keys.has('ArrowDown')||crouch?1:0);
   flyAlt=clamp(flyAlt+lift*dt*9,0,95);
   flySpeed=Math.hypot(side,front)*(boost?17:8.5);
   speed+=((Math.hypot(side,front)?(boost?2.2:1.1):0)-speed)*(1-Math.exp(-dt*10));
   walk+=Math.hypot(side,front)*dt*7
  }
  function interact(){
   if(vehicle)return exitVehicleOrCinema();
   if(cinema)return;
   let near=-1,bd=3.6;
   parked.forEach((p,i)=>{const d=Math.hypot(p.mesh.position.x-player.x,p.mesh.position.z-player.z);if(d<bd){bd=d;near=i}});
   if(near>=0){const p=parked[near];p.mesh.visible=false;vehicle={kind:p.kind,mesh:p.mesh,wheels:p.wheels,speed:0,alt:0,style:p.style};
    player.x=p.mesh.position.x;player.z=p.mesh.position.z;player.y=terrain.groundAt(player.x,player.z);
    flyMode=false;flyBtn.classList.remove('active');flyAlt=0;hints();say('已上车 · '+p.name+' · G 下车',1400);return}
   toggleDoor()
  }
  const parked=[];
  function enterVehicle(kind,style){
   if(bird)toggle();if(flying)free(false);releaseLook();
   flyMode=false;flyBtn.classList.remove('active');flyAlt=0;
   if(vehicle)exitVehicleOrCinema();
   let m,wheels,name;
   if(kind==='car'){const c=CJModels.car(style);m=c.group;wheels=c.wheels;name=c.style.name}
   else{const p=CJModels.plane();m=p.group;name='城建号 · 喷气客机'}
   const gx=clamp(player.x+Math.sin(yaw)*2.4,-35,121),gz=clamp(player.z+Math.cos(yaw)*2.4,-20,178);
   m.position.set(gx,terrain.groundAt(gx,gz),gz);m.rotation.y=-yaw;scene.add(m);
   vehicle={kind,mesh:m,wheels,speed:0,alt:0,style,name};
   player.x=gx;player.z=gz;player.y=m.position.y;hints();
   say('已驾驶 · '+name+' · '+(kind==='plane'?'空格起飞':'Shift 氮气加速')+' · G 下车',1800)
  }
  function exitVehicleOrCinema(){
   if(cinema){endCinema();return}
   if(!vehicle)return jump(15);
   const m=vehicle.mesh,v=vehicle;vehicle=null;
   player.x=clamp(m.position.x-2,-35,121);player.z=clamp(m.position.z,-20,178);
   player.y=terrain.groundAt(player.x,player.z);jumpY=0;flyAlt=0;
   m.position.y=terrain.groundAt(m.position.x,m.position.z);m.rotation.x=0;
   v.speed=0;v.alt=0;
   parked.push({kind:v.kind,mesh:m,wheels:v.wheels,name:v.name,style:v.style});
   hints();say('已下车 · 靠近载具按 E 可再次上车',1400)
  }
  function startCinema(kind){
   if(bird)toggle();if(flying)free(false);if(vehicle)exitVehicleOrCinema();releaseLook();
   let m,flame=null,label;
   if(kind==='rocket'){const r=CJModels.rocket();m=r.group;flame=r.flame;label='探索者号 · 火箭发射';
    const gx=60,gz=152;m.position.set(gx,terrain.groundAt(gx,gz),gz)}
   else{const p=CJModels.plane();m=p.group;label='城建号 · 飞机起飞';
    const gx=19.6,gz=33;m.position.set(gx,terrain.groundAt(gx,gz),gz);m.rotation.y=-.6}
   scene.add(m);cinema={kind,mesh:m,flame,time:15,total:15,label,ang:0};
   $('#cinema').hidden=false;$('#cinematime').textContent=label+' · 15s';
   say(label+' · 跟拍中',1600)
  }
  function endCinema(){
   if(!cinema)return;
   scene.remove(cinema.mesh);cinema=null;$('#cinema').hidden=true;
   say('跟拍结束',1100);hints()
  }
  function driveTick(dt,side,front,boost,horiz,vert){
   if(cinema){
    const c=cinema,m=c.mesh;
    c.time-=dt;
    if(c.kind==='rocket'){
     const lift=Math.min(95,Math.pow(c.total-c.time,2)*.52);
     m.position.y=terrain.groundAt(m.position.x,m.position.z)+lift;
     m.rotation.y+=dt*.08;if(c.flame)c.flame.scale.y=.75+Math.sin(elapsed*38)*.35;
    }else{
     const spd=clamp(18+(c.total-c.time)*3.2,18,62);
     m.position.x+=Math.sin(-m.rotation.y)*spd*dt;m.position.z+=Math.cos(-m.rotation.y)*spd*dt;
     m.position.y=terrain.groundAt(m.position.x,m.position.z)+Math.min(85,Math.pow(c.total-c.time,1.75)*1.6);
     m.rotation.x=-clamp((c.total-c.time)/40,0,.32)
    }
    player.x=m.position.x;player.z=m.position.z;player.y=terrain.groundAt(player.x,player.z);
    c.ang+=dt*.28;
    const d=c.kind==='rocket'?24:18,cd=Math.cos(c.ang),sd=Math.sin(c.ang);
    cam.position.set(m.position.x+cd*d,m.position.y+3.5,m.position.z+sd*d);
    cam.lookAt(m.position.x,m.position.y+4,m.position.z);
    $('#cinematime').textContent=c.label+' · '+Math.max(0,Math.ceil(c.time))+'s';
    if(c.time<=0)endCinema();
    return
   }
   if(!vehicle)return;
   const v=vehicle,m=v.mesh;
   if(v.kind==='car'){
    const accel=front*(boost?26:14)-v.speed*(front?.35:1.65);
    v.speed=clamp(v.speed+accel*dt,-12,boost?62:28);
    yaw+=side*dt*1.35*clamp(Math.abs(v.speed)/6,.18,1)*(v.speed<0?-1:1);
    const nx=m.position.x+Math.sin(yaw)*v.speed*dt,nz=m.position.z+Math.cos(yaw)*v.speed*dt;
    if(terrain.blocked(nx,nz,m.position.y+1,.9))v.speed*=-.18;
    else{m.position.x=clamp(nx,-35,121);m.position.z=clamp(nz,-20,178)}
    m.position.y=terrain.groundAt(m.position.x,m.position.z);m.rotation.y=-yaw;
    if(v.wheels)for(const w of v.wheels)w.rotation.x+=v.speed*dt*2.6
   }else{
    v.speed=clamp(v.speed+(front*(boost?24:12)-v.speed*.4)*dt,0,boost?78:40);
    yaw+=side*dt*.65*clamp(v.speed/12,.2,1);
    const lift=(keys.has('Space')||keys.has('ArrowUp')?1:0)-(keys.has('KeyZ')||keys.has('ArrowDown')||crouch?1:0);
    v.alt=clamp(v.alt+(lift*9+(v.speed>12?4.5:0))*dt,0,120);
    m.position.x=clamp(m.position.x+Math.sin(yaw)*v.speed*dt,-35,121);
    m.position.z=clamp(m.position.z+Math.cos(yaw)*v.speed*dt,-20,178);
    m.position.y=terrain.groundAt(m.position.x,m.position.z)+v.alt;
    m.rotation.y=-yaw;m.rotation.x=-clamp(v.speed/90,0,.22)
   }
   player.x=m.position.x;player.z=m.position.z;player.y=terrain.groundAt(player.x,player.z);
   jumpY=0;walk+=dt*Math.abs(v.speed)*1.4
  }
  function fire(){
   if(bird||flying||vehicle||cinema||buildMode||fireCooldown>0||reloading>0)return;
   if(ammo<=0){reload();return}
   ammo--;fireCooldown=.135;gunKick=.09;
   const dir=new V();cam.getWorldDirection(dir);
   const b=new T.Mesh(bulletGeo,bulletMat);
   b.position.copy(cam.position).addScaledVector(dir,.8);scene.add(b);
   bullets.push({mesh:b,dir:dir.clone(),life:2.4});
   $('#crosshair').style.transform='translate(-50%,-50%) scale(1.4)';
   if(ammo===0)reload()
  }
  function reload(){
   if(reloading>0||ammo>=30||reserve<=0)return;
   reloading=1.15;say('换弹中…',900)
  }
  function spawnSparks(){
   for(let i=0;i<4;i++){
    const s=new T.Mesh(sparkGeo,sparkMat);scene.add(s);
    sparks.push({mesh:s,life:.34,v:new V((Math.random()-.5)*4,Math.random()*3,(Math.random()-.5)*4)})
   }
  }
  function actionTick(dt){
   nitro=Math.max(0,nitro-dt*.6);fireCooldown=Math.max(0,fireCooldown-dt);gunKick=Math.max(0,gunKick-dt*.55);
   $('#crosshair').style.transform='translate(-50%,-50%) scale('+(1+gunKick*3.5).toFixed(2)+')';
   if(reloading>0){reloading-=dt;if(reloading<=0){const take=Math.min(30-ammo,reserve);ammo+=take;reserve-=take;reloading=0}}
   for(let i=bullets.length-1;i>=0;i--){
    const b=bullets[i].mesh,p=bullets[i];
    p.life-=dt;p.mesh.position.addScaledVector(p.dir,88*dt);
    const hit=p.life<=0||p.mesh.position.y<terrain.groundAt(p.mesh.position.x,p.mesh.position.z)||terrain.blocked(p.mesh.position.x,p.mesh.position.z,p.mesh.position.y,.05);
    if(hit){spawnSparks();scene.remove(b);bullets.splice(i,1)}
   }
   for(let i=sparks.length-1;i>=0;i--){
    const s=sparks[i];s.life-=dt;s.v.y-=9*dt;s.mesh.position.addScaledVector(s.v,dt);
    s.mesh.scale.setScalar(Math.max(.01,s.life/.34));
    if(s.life<=0){scene.remove(s.mesh);sparks.splice(i,1)}
   }
   for(const n of npcs){
    const near=showNpcs&&!bird&&Math.hypot(n.p.x-player.x,n.p.z-player.z)<55;
    n.group.visible=near;
    if(!near)continue;
    const [ax,az]=n.path[n.target],dx=ax-n.p.x,dz=az-n.p.z,d=Math.hypot(dx,dz);
    if(d<.8){n.target=(n.target+1)%n.path.length;continue}
    n.p=terrain.step({x:n.p.x,y:n.p.y,z:n.p.z},dx/d*dt*.85,dz/d*dt*.85);
    n.group.position.set(n.p.x,n.p.y,n.p.z);n.group.rotation.y=-Math.atan2(dx,dz);
    n.walk+=dt*5;const sw=Math.sin(n.walk)*.45;
    n.parts.legL.rotation.x=sw;n.parts.legR.rotation.x=-sw;
    n.parts.armL.rotation.x=-sw;n.parts.armR.rotation.x=sw
   }
  }
  function initNpcs(){
   const routes=[[[60,142],[60,120],[60,142]],[[79,144],[79,130],[79,144]],[[23.1,40.9],[19.6,33],[23.1,40.9]],[[50,105],[53.78,105],[50,105]]];
   routes.forEach((path,i)=>{
    const h=CJModels.human(i%3),p=terrain.spawn(path[0][0],path[0][1]);
    h.group.position.set(p.x,p.y,p.z);scene.add(h.group);window.CJNoMirror.push(h.group);
    npcs.push({group:h.group,parts:h.parts,p,target:1,path,walk:i})
   })
  }
  const panel=$('#panel'),panelTitle=$('#paneltitle'),panelSub=$('#panelsub'),panelBody=$('#panelbody');
  function closePanel(){panel.hidden=true}
  function openPanel(type){
   releaseLook();showChoices(false);panel.hidden=false;
   const card=(title,sub,swatch,fn,sel)=>{
    const b=document.createElement('button');b.className='card'+(sel?' sel':'');
    b.innerHTML='<div class="swatch" style="background:'+swatch+'">'+(sub||'')+'</div><b>'+title+'</b>';
    b.onclick=()=>{fn();closePanel()};panelBody.appendChild(b)
   };
   panelBody.innerHTML='';
   if(type==='char'){
    panelTitle.textContent='角色库';panelSub.textContent='选择角色 · 第三人称 / 第一人称均可使用';
    CJModels.HEROES.forEach((h,i)=>card(h.name,h.desc.slice(0,2),'linear-gradient(135deg,'+hex(h.coat)+','+hex(h.pants)+')',()=>setHero(i),i===heroStyle))
   }else if(type==='car'){
    panelTitle.textContent='载具与发射';panelSub.textContent='立即驾驶，或观看火箭发射 / 飞机起飞跟拍';
    CJModels.CARS.forEach((c,i)=>card(c.name,c.tag.slice(0,2),'linear-gradient(135deg,'+hex(c.body)+',#1b2c3a)',()=>enterVehicle('car',i)));
    card('城建号 · 飞机','喷气客机','linear-gradient(135deg,#eef5f8,#42b7d4)',()=>enterVehicle('plane',0));
    card('探索者号 · 火箭','发射跟拍','linear-gradient(135deg,#d93b3b,#f5f7f8)',()=>startCinema('rocket'));
    card('飞机起飞跟拍','电影镜头','linear-gradient(135deg,#42b7d4,#1b2c3a)',()=>startCinema('plane'))
   }else if(type==='npc'){
    panelTitle.textContent='同伴与联机说明';panelSub.textContent='当前为离线单机版 · 校园内有 4 位 NPC 同伴巡游';
    card(showNpcs?'关闭同伴':'显示同伴','离线','#1f4e66',()=>{showNpcs=!showNpcs;say(showNpcs?'已显示校园同伴':'已隐藏校园同伴')},showNpcs);
    card('说明','单机','#26405a',()=>say('真实多人联机需部署服务器，本版为离线单机',2500))
   }
  }
  $('#panelclose').onclick=closePanel;panel.onclick=e=>{if(e.target===panel)closePanel()};
  $('#cinemaexit').onclick=endCinema;$('#reloadbtn').onclick=reload;
  // Touch controls: virtual joystick + action buttons
  const stick=$('#stick'),knob=$('#stickknob');let stickId=null;
  const moveStick=e=>{const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2);
   const len=Math.max(1,Math.hypot(dx,dy)),k=Math.min(1,len/42);
   touchMove.x=dx/len*k;touchMove.y=-dy/len*k;
   knob.style.transform='translate('+(touchMove.x*36)+'px,'+(-touchMove.y*36)+'px)'};
  const endStick=e=>{if(e.pointerId===stickId){stickId=null;touchMove.x=touchMove.y=0;knob.style.transform=''}};
  stick.addEventListener('pointerdown',e=>{stick.setPointerCapture(e.pointerId);stickId=e.pointerId;moveStick(e)});
  stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});
  stick.addEventListener('pointerup',endStick);stick.addEventListener('pointercancel',endStick);
  const tap=(id,fn)=>{const b=$(id);if(!b)return;b.onclick=e=>{e.stopPropagation();b.blur();fn()}};
  const hold=(id,down,up)=>{const b=$(id);if(!b)return;
   b.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();down()});
   b.addEventListener('pointerup',e=>{e.stopPropagation();up()});b.addEventListener('pointercancel',up)};
  tap('#tb-jump',()=>{keys.add('Space');setTimeout(()=>keys.delete('Space'),280)});
  tap('#tb-crouch',()=>{crouch=!crouch;say(crouch?'蹲伏 / 下降':'站起',700)});
  tap('#tb-fly',toggleFlyMode);
  tap('#tb-car',()=>{if(vehicle||cinema)exitVehicleOrCinema();else interact()});
  tap('#tb-view',()=>setView(!thirdPerson));
  tap('#tb-build',toggleBuild);
  tap('#tb-place',()=>{if(!buildMode)toggleBuild();placeBlock()});
  tap('#tb-break',()=>{if(!buildMode)toggleBuild();breakBlock()});
  tap('#tb-map',toggle);
  hold('#nitrobtn',()=>{nitro=1},()=>{nitro=0});
  hold('#firebtn',()=>{firing=true;fire()},()=>{firing=false});
  if(location.hash==='#test')window.trip=land;
  initNpcs();fit();choose(0);hints();requestAnimationFrame(tick);
})();
