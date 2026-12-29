// 1 unit ≈ 4.7 m. Distances, wind and droplet trajectories are in world space.
// The canopy is modelled in the player's frame with its own moving collider.
const precipitation=(()=>{
 const group=new T.Group(), hand=new T.Group(), umbrella=new T.Group()
 group.name='Local precipitation'; hand.name='Rain shelter'
 scene.add(group);cam.add(hand);hand.add(umbrella)
 group.visible=hand.visible=false
 const tau=Math.PI*2,g=9.81/4.7,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
 const smooth=x=>(x=clamp(x),x*x*(3-2*x))
 let seed=5121330
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 const clock={value:0},amount={value:0},dusk={value:0},height={value:900}
 const output='\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n'
 const lightU={uClock:clock,uOpen:amount,uDusk:dusk,uHeight:height}
 function material(vertexShader,fragmentShader,translucent=false){
   return new T.ShaderMaterial({uniforms:lightU,vertexShader,fragmentShader,
     transparent:translucent,depthWrite:!translucent,side:translucent?T.FrontSide:T.DoubleSide})
 }
 // Ten bowed, scalloped panels. Geometry and particle tests share the profile.
 const bays=10,step=tau/bays,R=.176,apex=.190,shift=.094
 const bay=f=>Math.sin(Math.PI*(f-Math.floor(f)))**2
 const radius=b=>R-.008*b
 const surface=(f,a,b)=>apex-.088*f*f+.012*f*f*Math.sin(a)-.004*b*f*(1-f)+.008*b*f**5
 function canopyPoint(u,f,dy=0){
   const a=u*step+shift,b=bay(u),r=f*radius(b)
   return [Math.sin(a)*r,surface(f,a,b)+dy,-Math.cos(a)*r]
 }
 const verts=[],uv=[],indices=[]
 for(let i=0;i<=bays*20;i++){
   const u=i/20
   for(let j=0;j<=18;j++){
     const f=j/18,k=verts.length/3
     verts.push(...canopyPoint(u,f));uv.push(u,f)
     if(i&&j)indices.push(k,k-1,k-19,k-1,k-20,k-19)
   }
 }
 const sail=new T.BufferGeometry()
 sail.setIndex(indices)
 sail.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 sail.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 const canvas=new T.Mesh(sail,material(
   `varying vec2 st;
   void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   `varying vec2 st;
    uniform float uClock,uDusk;
    float rnd(vec2 p){vec3 q=fract(p.xyx*vec3(.1031,.103,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    void main(){
     float k=fract(st.x),v=st.y;
     float fold=sin(k*3.141593);
     float fill=.41+.47*fold+.12*cos(floor(st.x)*2.5);
     float seam=min(k,1.-k);
     float aw=max(fwidth(k)*.65,.0007),aa=max(fwidth(v)*.62,.00045);
     float weave=.94+.11*rnd(floor(st*vec2(420.,625.)));
     float sheen=.06*pow(fold,5.)+.07*cos(st.x*19.+st.y*9.)+.04*cos(st.x*65.-v*2.);
     vec3 c=mix(vec3(.004,.011,.027),vec3(.024,.068,.14),clamp(fill*v*v+sheen,0.,1.));
     c*=weave*(1.-.37*smoothstep(.945,.966,v))*(.53+.47*smoothstep(.007,.09,seam));
     vec3 hem=vec3(.84,.488,.15);
     c=mix(c,vec3(.10,.20,.27),.55*(1.-smoothstep(.002,.002+aw,abs(seam-.023))));
     float stitch=(1.-smoothstep(.00065,.00065+aa,abs(v-.971)))*smoothstep(.22,.36,fract(st.x*87.));
     c=mix(c,hem*.68,stitch*.92);
     c=mix(c,hem*.73,smoothstep(.986-aa,.987+aa,v));
     c+=vec3(.47,.38,.18)*smoothstep(.993,.998,v);
     // Water beads visible through the backlit fabric, including their short trails.
     vec2 p=vec2(st.x*58.,v*51.);
     p.y-=uClock*(.75+1.8*rnd(vec2(floor(p.x),4.)));
     vec2 j=floor(p),q=fract(p)-.5;q.x+=.3*(rnd(j)-.5);
     q.y*=.72;
     float s=(1.-smoothstep(.05,.17,length(q)))*smoothstep(.71,.98,rnd(j+4.))*smoothstep(.44,.83,v);
     c+=vec3(.12,.235,.39)*s*(.7+.3*q.y);
     gl_FragColor=vec4(c,1.);
     `+output+'}')
 )
 umbrella.add(canvas)
 // Connected ferrules, struts and metallic shaft share one buffer.
 const bars=[],norms=[],metal=[]
 function tube(start,end,r1,r2,brass=0,sub=7){
   const a=new T.Vector3(...start),b=new T.Vector3(...end),v=b.clone().sub(a).normalize()
   const s=new T.Vector3().crossVectors(v,Math.abs(v.y)>.98?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize(),q=v.clone().cross(s)
   for(let i=0;i<sub;i++)for(const [o,j] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
     const angle=tau*(i+o)/sub
     const n=s.clone().multiplyScalar(Math.cos(angle)).addScaledVector(q,Math.sin(angle))
     bars.push(...(j?b:a).clone().addScaledVector(n,j?r2:r1).toArray());norms.push(...n.toArray());metal.push(brass)
   }
 }
 for(let k=0;k<bays;k++){
   for(let j=0;j<14;j++)tube(canopyPoint(k,j/14,-.001),canopyPoint(k,(j+1)/14,-.001),.00067,.00067)
   tube(canopyPoint(k,.96,-.001),canopyPoint(k,1.015,-.00065),.0012,.00165,1)
   tube([0,.089,0],canopyPoint(k,.55,-.002),.00065,.00067,.25)
 }
 tube([0,-.225,0],[0,apex,0],.00172,.00172,0,22)
 for(const [y,d,rad,b] of [[.082,.012,.0033,0],[.078,.004,.0035,1],[-.045,.0022,.002,1],[-.048,.003,.002,0],[-.17,.08,.0048,0],[-.09,.006,.00475,1]])
   tube([0,y,0],[0,y+d,0],rad,rad,b,14)
 const rods=new T.BufferGeometry()
 rods.setAttribute('position',new T.Float32BufferAttribute(bars,3))
 rods.setAttribute('normal',new T.Float32BufferAttribute(norms,3))
 rods.setAttribute('metallic',new T.Float32BufferAttribute(metal,1))
 umbrella.add(new T.Mesh(rods,material(
  `attribute float metallic;varying vec3 normalC,viewC; varying float gold;
   void main(){gold=metallic;normalC=normalMatrix*normal;vec4 pc=modelViewMatrix*vec4(position,1.);viewC=-pc.xyz;gl_Position=projectionMatrix*pc;}`,
  `varying vec3 normalC,viewC; varying float gold;
   void main(){
    vec3 n=normalize(normalC),d=normalize(viewC);float lit=.5+.5*dot(n,normalize(vec3(-1.,.3,.4)));
    vec3 ray=reflect(-d,n);
    float shine=pow(max(0.,1.-abs(ray.x+.64)),8.)+.33*pow(max(0.,1.-abs(ray.x-.7)),18.);
    vec3 c=mix(vec3(.024,.031,.044),vec3(.36,.16,.044),gold)*(.4+.6*lit);
    c+=mix(vec3(.225,.32,.4),vec3(.9,.63,.28),gold)*(shine+.28*pow(1.-abs(dot(n,d)),3.));
    gl_FragColor=vec4(c,1.);
   `+output+'}')))
 // All drops in a pass share one draw call. position.xy is a [-1,1] square.
 function layer(limit,vs,fs,order,parent=group){
   const geo=new T.InstancedBufferGeometry()
   geo.setIndex([0,1,2,0,2,3])
   geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3))
   const a=new Float32Array(limit*4),b=new Float32Array(limit*4)
   geo.setAttribute('iA',new T.InstancedBufferAttribute(a,4).setUsage(T.DynamicDrawUsage))
   geo.setAttribute('iB',new T.InstancedBufferAttribute(b,4).setUsage(T.DynamicDrawUsage))
   const mat=material('attribute vec4 iA; attribute vec4 iB;uniform float uHeight;varying vec2 st;'+vs,
    'varying vec2 st;'+fs+output+'}',true)
   const m=new T.Mesh(geo,mat);m.renderOrder=order;m.frustumCulled=false;parent.add(m)
   let n=0
   return {
     add(x,y,z,w,p,q,r,s){
       if(n>=a.length)return
       a[n]=x;a[n+1]=y;a[n+2]=z;a[n+3]=w;b[n]=p;b[n+1]=q;b[n+2]=r;b[n+3]=s;n+=4
     },
     end(){
       geo.instanceCount=n/4;m.visible=!!n
       if(n)geo.attributes.iA.needsUpdate=geo.attributes.iB.needsUpdate=true
       n=0
     }
   }
 }
 const N=mobile?1500:2600
 const flakes=layer(N,`
   varying vec3 params;
   void main(){
     vec4 point=modelViewMatrix*vec4(iA.xyz,1.);
     float depth=max(.001,-point.z),sz=depth/uHeight;
     bool snow=iB.w>.5;
     vec3 vel=mat3(viewMatrix)*iB.xyz;
     vec2 drift=vel.xy+point.xy*(vel.z/depth);
     vec2 up=normalize(drift+vec2(0.,-.00001));
     float width=max(sz*1.23,iA.w);
     float len=snow?width:width+.018*length(drift);
     point.xy+=vec2(-up.y,up.x)*(-position.x*width)+up*(position.y*len);
     st=position.xy;params=vec3(snow?1.:0.,abs(iB.w-(snow?1.:0.)),min(1.,iA.w/width));
     gl_Position=projectionMatrix*point;
   }`,`
   varying vec3 params;
   void main(){
     float a;vec3 c;
     if(params.x>.5){
       float r=length(st);
       a=1.-smoothstep(.28,1.,r);
       c=vec3(1.32,1.47,1.59);
     }else{
       float fringe=abs(st.x);
       a=(1.-smoothstep(.12,1.,fringe))*(1.-.95*st.y*st.y);
       c=mix(vec3(.08,.13,.18),vec3(1.18,1.49,1.67),1.-smoothstep(.24,.95,fringe));
     }
     gl_FragColor=vec4(c,a*params.y*(.55+.45*params.z));
   `,41)
 const rings=layer(850,`
   varying vec3 how;
   void main(){
     st=position.xy;
     vec3 p=iA.xyz+vec3(st.x,0.,-st.y)*iA.w;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
     how=iB.xyz;
   }`,`
   varying vec3 how;
   void main(){
     float f=length(st),t=how.x;
     float w=clamp(fwidth(f)*.65,.018,.18);
     float x=f-(.08+.83*(t*(1.55-.55*t)));
     float rim=1.-smoothstep(0.,w,abs(x));
     float dark=1.-smoothstep(0.,w,abs(x+w*1.2));
     float wake=(1.-smoothstep(0.,w,abs(x+.23)))*.35;
     float s=mix(.40,.78,how.y);
     float splash=(1.-smoothstep(.0,.19,f))*(1.-smoothstep(.0,.35,t));
     gl_FragColor=vec4(mix(vec3(.01,.028,.036),vec3(.76,.96,1.12),clamp(rim+wake+splash,0.,1.)),(1.-t)*s*how.z*min(1.,rim+dark*.6+wake+splash));
   `,32)
 const gems=layer(410,`
   varying vec2 attrs;
   void main(){
     vec4 mv=modelViewMatrix*vec4(iA.xyz,1.);
     float d=max(.0001,-mv.z);
     st=position.xy;attrs=iB.yz;
     float w=max(d*1.35/uHeight,iA.w);
     mv.xy+=st*vec2(w,w*iB.x);
     gl_Position=projectionMatrix*mv;
   }`,`
   varying vec2 attrs;
   void main(){
     float f=length(st);
     float inner=pow(max(0.,1.-length(st-vec2(.17,-.55))),3.);
     float spec=1.-smoothstep(.08,.32,length(st-vec2(-.29,.39)));
     vec3 water=mix(vec3(.037,.065,.09),vec3(.36,.61,.76),smoothstep(.33,.94,f));
     water+=vec3(.78,.93,1.06)*inner+vec3(2.8)*spec+vec3(.76)*attrs.y;
     gl_FragColor=vec4(water,attrs.x*(1.-smoothstep(.73,1.,f))*(.64+.27*f+.41*spec));
   `,50)
 const particles=Array.from({length:N},(_,i)=>({i,x:0,y:0,z:0,v:0,dx:0,dz:0,w:.5+random(),ice:random(),phase:random()*tau}))
 const beads=[],impacts=[],falling=[]
 const camP=new T.Vector3(),lastP=new T.Vector3(),velocity=new T.Vector3()
 const local=new T.Vector3(),world=new T.Vector3(),inverse=new T.Matrix4(),ahead=new T.Vector3()
 let wasActive=false,wasBird=false,scale=1,open=0,sheltered=false
 const topAt=(x,z)=>{let h=roofAt(x,z);return Number.isFinite(h)?h:0}
 function seedDrop(p,initial,snow){
   const catching=p.i>=N-58&&!wasBird&&!snow
   const range=catching?.205:(p.i>N-350?1.7:8.8)*scale
   const a=random()*tau,dist=Math.sqrt(random())*range
   p.r=range;p.catching=catching
   p.x=camP.x+Math.sin(a)*dist
   p.z=camP.z+Math.cos(a)*dist
   if(catching){
     p.x+=umbrella.matrixWorld.elements[12]-camP.x-.025
     p.z+=umbrella.matrixWorld.elements[14]-camP.z
   }
   p.y=camP.y+(catching?.52+random()*1.38:(.57+(initial?random()-1:random()*.18))*Math.min(6,p.r*1.6/scale)*scale)
   p.v=(snow?.115+.125*p.w:1.08+.38*p.w)*scale
   p.floor=topAt(p.x,p.z)
   p.wait=p.y<=p.floor
 }
 function hit(x,y,z,s){
   if(impacts.length>=840||Math.hypot(x-camP.x,z-camP.z)>6.1)return
   const lake=!!isLake(x,z)
   impacts.push({x,y:y+.002,z,age:0,lake,life:lake?.51+random()*.33:.2+random()*.21,
     rad:(lake?.09:.028)*(random()*.66+.74)*s,dir:random()*tau,s})
 }
 function pushBead(f,u){
   if(beads.length>=72)return
   beads.push({u,f,speed:.085+random()*.12,wait:.04+random()*.22,size:.00042+random()*.00053})
 }
 function intercept(p,oldY){
   if(!hand.visible||open<.3||Math.abs(p.x-camP.x)>.315||Math.abs(p.z-camP.z)>.315||p.y>camP.y+.36||oldY<camP.y-.3)return false
   local.set(p.x,p.y,p.z).applyMatrix4(inverse)
   const u=(Math.atan2(local.x,-local.z)-shift)/step,b=bay(u),f=Math.hypot(local.x,local.z)/radius(b)
   if(f>1)return false
   const y=surface(f,u*step+shift,b)
   if(local.y>y)return false
   if(local.y+(oldY-p.y)*Math.abs(inverse.elements[5])+.018>=y)pushBead(f,u)
   return true
 }
 function beadsAndDrips(dt,rain){
   for(let i=beads.length-1;i>=0;i--){
     const p=beads[i]
     if(p.f<1){
       // Accelerate down the wet fabric, losing speed to viscous drag.
       const slope=.176*p.f/R
       p.speed+=dt*(g*slope/Math.sqrt(1+slope*slope)-2.65*p.speed)
       p.f=Math.min(1,p.f+dt*p.speed/R)
       p.u-=Math.sin(tau*p.u)*dt*.061
     }else{
       p.wait-=dt
       p.u-=Math.sin(tau*p.u)*dt*.13
       p.size=Math.min(.00143,p.size+dt*.0018)
     }
     world.set(...canopyPoint(p.u,p.f,-p.size*.68)).applyMatrix4(umbrella.matrixWorld)
     if(p.wait<=0){
       if(falling.length<70){
         const a=p.u*step+shift
         local.set(.033*Math.sin(a),-.059,-.033*Math.cos(a)).applyQuaternion(hand.getWorldQuaternion(new T.Quaternion())).addScaledVector(velocity,.75)
         falling.push({x:world.x,y:world.y,z:world.z,vx:local.x,vy:local.y,vz:local.z,size:p.size})
       }
       beads.splice(i,1)
     }else gems.add(world.x,world.y,world.z,p.size*open,p.f>=1?1.35:1.54,rain*(p.f>=1?.94:.56),0,0)
   }
   for(let i=falling.length-1;i>=0;i--){
     const d=falling[i]
     d.vy-=g*dt;d.x+=dt*d.vx;d.z+=dt*d.vz;d.y+=dt*d.vy
     const floor=topAt(d.x,d.z)
     if(d.y<floor||d.y<camP.y-3){
       if(floor<camP.y)hit(d.x,floor,d.z,1.2)
       falling.splice(i,1)
     }else gems.add(d.x,d.y,d.z,d.size,1.22+Math.min(.81,-d.vy),.9*rain,0,0)
   }
 }
 let sample=0
 function update(t,dt,rain,snow,sunset,bird){
   dt=clamp(dt,.0001,.075)
   const total=rain+snow
   if(total<=.001){
     group.visible=hand.visible=wasActive=false;open=0
     return
   }
   group.visible=true;clock.value=t;dusk.value=sunset;height.value=cam.isPerspectiveCamera?Math.max(280,r.domElement.height):900
   cam.updateMatrixWorld(true);cam.getWorldPosition(camP);cam.getWorldDirection(ahead)
   const reset=!wasActive||!!bird!==wasBird||lastP.distanceTo(camP)>2
   wasBird=!!bird;wasActive=true
   velocity.subVectors(camP,lastP).divideScalar(dt).clampLength(0,1.42)
   if(reset){
     beads.length=impacts.length=falling.length=0
     velocity.set(0,0,0)
   }
   lastP.copy(camP)
   scale=bird?clamp(camP.y*.235,1,42):1
   sheltered=!bird&&topAt(camP.x,camP.z)>camP.y+.015
   const target=bird||sheltered?0:smooth(rain*4)
   open+=clamp(target-open,-dt*3.8,dt*2.85)
   hand.visible=open>.015&&!bird
   amount.value=open
   if(hand.visible){
     const lift=smooth(open)
     const gripZ=.068,gripX=clamp(gripZ*Math.tan(cam.fov*Math.PI/360)*cam.aspect*.808,.032,.089)
     const sway=Math.min(.0029,velocity.length()*.0022)
     hand.rotation.set(clamp(-Math.asin(clamp(ahead.y,-1,1))*.215,-.12,.35)+.29*(1-lift),.0027*Math.sin(t*1.8),-.043+.012*Math.sin(1.35*t),'YXZ')
     umbrella.position.set(gripX+.00098*Math.sin(2.43*t)+.079*(1-lift)+sway*Math.sin(10*t),.0016*Math.sin(1.85*t)+sway*Math.cos(t*11)+.034*(1-lift),-gripZ)
     umbrella.scale.set(lift,1,lift)
     hand.updateMatrixWorld(true)
     inverse.copy(umbrella.matrixWorld).invert()
     if(reset)for(let i=0;i<15;i++)pushBead(.22+.78*random(),random()*bays)
   }else beads.length=0
   const wind=(.148+.056*Math.sin(t*1.29)+.036*Math.sin(t*2.19))*scale,windZ=.036*scale*Math.cos(.76*t)
   const check=(sample++%15)
   for(let i=0;i<N;i++){
     const p=particles[i],ice=p.ice<snow/total
     if(reset||p.iceState!==ice)seedDrop(p,true,ice)
     p.iceState=ice
     const dx=p.x-camP.x,dz=p.z-camP.z,dy=p.y-camP.y
     if(dx*dx+dz*dz>p.r*p.r*1.39||dy<-Math.min(3,p.r*.85)||dy>5*scale){
       seedDrop(p,true,ice);continue
     }
     if(p.wait){if(random()<dt*2)seedDrop(p,false,ice);continue}
     if(ice){
       p.dx=(wind*.86+scale*.128*Math.cos(p.phase+t*1.97))
       p.dz=windZ+scale*.173*Math.sin(p.phase+t*1.16)
     }else{
       p.dx=wind;p.dz=windZ
       // Terminal speed from gravitational acceleration balanced by quadratic drag.
       const terminal=(1.1+.48*p.w)*scale
       p.v+=g*dt*scale*(1-(p.v/terminal)**2)
     }
     const old=p.y
     p.y-=dt*p.v;p.x+=dt*p.dx;p.z+=dt*p.dz
     if(!ice&&!bird&&intercept(p,old)){
       seedDrop(p,false,ice);continue
     }
     if(i%15===check||p.y<=p.floor)p.floor=topAt(p.x,p.z)
     if(p.y<=p.floor){
       if(!ice&&!bird&&old>=p.floor)hit(p.x,p.floor,p.z,p.w)
       seedDrop(p,false,ice);continue
     }
     if(p.catching||dx*ahead.x+dy*ahead.y+dz*ahead.z<.05*scale)continue
     const d2=(dx*dx+dz*dz+dy*dy)/(scale*scale)
     if(ice){
       if(d2<.006)continue
       flakes.add(p.x,p.y,p.z,(.0022+.0046*p.w)*scale,p.dx,-p.v,p.dz,1+total*(.48+.27*p.w)*clamp(.97-d2*.004)*(bird?.53:1))
     }else if(d2>.048){
       flakes.add(p.x,p.y,p.z,(.00094+.00044*p.w)*scale,p.dx,-p.v,p.dz,total*(.23+.135*p.w)*clamp(1-d2*.005)*(bird?.58:1))
     }
   }
   if(!bird)beadsAndDrips(dt,rain)
   for(let i=impacts.length-1;i>=0;i--){
     let p=impacts[i];p.age+=dt
     if(p.age>=p.life||rain<.02){impacts.splice(i,1);continue}
     rings.add(p.x,p.y,p.z,p.rad,p.age/p.life,p.lake?1:0,rain,0)
     if(p.age<.154){
       for(let j=0;j<2;j++){
         const t1=p.age,a=p.dir+j*2.52,d=(.14+.056*j)*t1,y=t1*(.163-.033*j-.5*g*t1)
         if(y>0)gems.add(p.x+d*Math.cos(a),p.y+y,p.z+d*Math.sin(a),.00178*p.s,1.58,.68*rain,.86,0)
       }
     }
   }
   flakes.end();rings.end();gems.end()
 }
 return {group,update}
})();
