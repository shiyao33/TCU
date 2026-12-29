// 岩层、浅滩与芦苇在同一条极坐标岸线上取样。一个单位约 4.7 米。
const shoreline=(()=>{
 let state=117;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos,abs,sign,pow,max,min}=Math, tau=2*pi;
 const clocks={lTime:{value:0},lWeather:{value:new V()},lNoise:{value:grain}};
 const stoneColors=[0x736b5b,0x80796c,0x999387,0x776a5a,0x807b70,0x625f56,0x9d937f,0x78736d];
 const templates=[0,1,2,3].map(j=>new T.IcosahedronGeometry(1,j).attributes.position.array);
 let verts=[],tints=[],ind=[],weights=[];
 function push(x,y,z,c,k,w=0){
   verts.push(x,y,z);tints.push(c.r*k,c.g*k,c.b*k);weights.push(w)
 }
 const meshes=[];
 function emit(mat,breeze=false){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   g.setAttribute('color',new T.Float32BufferAttribute(tints,3));
   if(breeze)g.setAttribute('bend',new T.Float32BufferAttribute(weights,1));
   if(ind.length)g.setIndex(ind);
   g.computeVertexNormals();
   const mesh=new T.Mesh(g,mat);mesh.receiveShadow=true;mesh.castShadow=!breeze;
   scene.add(mesh);meshes.push(mesh);
   verts=[];tints=[];ind=[];weights=[];
 }
 const shore=lakePlan.radius
 function place(a,b){
   const r=shore(a)+b,x=60+r*cos(a),z=62.2+r*sin(a);
   const y=b<.25?-.51+.30*(b-.25)/.43:b<.79?-.51+.351*(b-.25)/.54:
         b<1.18?-.159+.119*(b-.79)/.39:b<1.35?-.04+.014*(b-1.18)/.17:-.01;
   return [x,y,z]
 }
 function rock(x,y,z,w,h,d,a,quality){
   const v=templates[quality],c=new T.Color(stoneColors[Math.floor(random()*8)]);
   const p=2+random()*5,f=.63+random()*.26,q=random()*.5-.25,u=cos(a),l=sin(a);
   const warp=n=>sign(n)*pow(abs(n),f);
   // 半埋的花岗岩。压平节理面、侵蚀边角，沿矿层方向产生细小开裂。
   const idx=new Map();
   for(let j=0;j<v.length;j+=3){
     const ax=v[j],ay=v[j+1],az=v[j+2],key=Math.round(10*ax)+Math.round(10*ay)*31+Math.round(10*az)*1024;
     if(idx.has(key)){ind.push(idx.get(key));continue}
     idx.set(key,verts.length/3);ind.push(verts.length/3);
     const rad=1+.083*sin(4*ax+p)*cos(5*ay+az)+.075*cos(7*az+2*p)*cos(6*ax+p)+.036*sin(14*ay+9*az+p);
     const vx=warp(ax)*rad*w,vz=warp(az)*rad*d,
       vy=(min(warp(ay)*rad,.83+q*ax+.043*sin(az*6+p))+.095*az)*h;
     push(x+vx*u+vz*l,y+vy,z+vz*u-vx*l,c,.79+.35*ay+.13*sin(az*3+p))
   }
 }
 for(let [x,y,z,w,h,d,col,a] of bankStones){
   if(z<57.21&&abs(x-60)<2.62)continue;if(h<.266){  // 仅水边碎石贴合径向坡度，平台下的挡土岩保持原始高程
     const sep=Math.hypot(x-60,z-62.2)-shore(Math.atan2(z-62.2,x-60));
     y=-.708+sep*.64+h*(.025+.29*random());
     if(random()<.16){d*=1.48;h*=1.26}
   }
   rock(x,y,z,w,h,d,a,w>.195?3:2)
 }
 for(let i=0;i<1540;i++){
   const a=tau*random(),b=random()*.66-.178,[x,y,z]=place(a,b);
   if(z<57.15&&abs(x-60)<2.49)continue;
   const k=.019+random()**2*.088;
   rock(x,y+.17*k,z,1.16*k,.76*k,k,tau*random(),k>.063?1:0)
 }
 const granite=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.023});
 granite.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,clocks);
   shader.vertexShader='varying vec3 lPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlPos=position;');
   shader.fragmentShader=`
   uniform sampler2D lNoise;uniform vec3 lWeather;varying vec3 lPos;
   vec3 freckle(vec3 v){
    return texture2D(lNoise,v.xy+v.z*vec2(.58,-.341)).rgb*.5+texture2D(lNoise,v.yz+v.x*vec2(.48,.712)).rgb*.5-.5;
   }
   `+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 a=freckle(lPos*.026),b=freckle(lPos*.141),c=freckle(lPos*.56),f=freckle(lPos*1.3);
    float dy=lPos.y+.751;
    float wetRock=max(1.-smoothstep(.016,.121,dy+.077*a.z+.033*b.y),lWeather.y*.72);
    float fold=dot(lPos,vec3(.72,1.76,.43))+.021*a.y+.018*b.r;
    float quartz=sin(fold*57.+.79*a.r+.57*b.g);
    float fissure=smoothstep(.962,1.,quartz)*(1.-smoothstep(-.16,.09,a.x));
    float pore=b.x*.7+c.x+f.z*.75;
    float moss=smoothstep(.18,.41,a.z+b.z*.63+c.z*.36+.1*weatherN.y);
    vec3 base=diffuseColor.rgb*(.92+.56*a.x+pore*.57+.52*f.x-.49*fissure);
    base+=vec3(.048,.043,.033)*smoothstep(.85,.99,-quartz)*max(0.,.36+a.y);
    base+=vec3(.22)*smoothstep(.29,.41,c.g)*smoothstep(-.3,.19,b.x);
    diffuseColor.rgb=mix(base,vec3(.074,.092,.022)*(.91+pore),moss*.89)*(1.-.57*wetRock);
    diffuseColor.rgb*=.56+.44*smoothstep(0.,.17,dy);
   `)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.87-.56*wetRock+.21*c.z,.18,1.);')
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      normal=normalize(normal+a*.122+b*.187+c*.23+f*.126);`)
 };
 emit(granite);
 // 两色叶面和渐尖叶梢，不使用始终面向镜头的贴片。
 function blade(x,y,z,a,len,r,w,c,k,curved){
   const u=cos(a),v=sin(a),dx=u*r,dz=v*r,wx=w*v,wz=-w*u,i=verts.length/3;
   push(x,y,z,c,k*.29);
   push(x+dx*.4+wx,y+len*.57+curved,z+dz*.4+wz,c,k*.72,len*.22);
   push(x+dx*.46-wx,y+len*.56+curved*.9,z+dz*.46-wz,c,k*.94,len*.22);
   push(x+dx,y+len,z+dz,c,k*1.32,len);
   ind.push(i,i+1,i+2,i+2,i+1,i+3)
 }
 const palette=[0x78923c,0x5e772e,0xa1a947,0x687930,0x536d2a,0xb9af63,0x657435,0x819235].map(k=>new T.Color(k));
 const rust=new T.Color(0x8a5832),gold=new T.Color(0xd9b667),twig=new T.Color(0x736138);
 function cattail(x,y,z,len){
   const a=random()*tau,dx=.029*sin(a),dz=.029*cos(a),s=.72+random()*.49;
   const start=verts.length/3;
   let ring=0;
   for(const [height,radius,c,k] of [
     [0,.0032,twig,.49],[len,.0023,twig,.79],[len+.005*s,.008,rust,.63],
     [len+.061*s,.007,rust,1.13],[len+.067*s,.0028,gold,.82],[len+.089*s,.0004,gold,.99]]){
     for(let j=0;j<6;j++){
       const spin=j*tau/6,t=height/len;
       push(x+dx*t*t+cos(spin)*radius,y+height,z+dz*t*t+sin(spin)*radius,c,k*(.77+.32*random()),height);
       if(!ring)continue;
       const u=start+ring*6+j,v=start+ring*6+(j+1)%6;
       ind.push(u-6,u,v,v,v-6,u-6)
     }
     ring++
   }
 }
 for(let i=0;i<2480;i++){
   const a=random()*tau,b=.327+random()*.974;
   const [x,y,z]=place(a,b);if(z<57.15&&abs(x-60)<2.49)continue;
   const k=.38+random()*.69+.26*cos(17*a),size=.042+random()**2*.079;
   const color=palette[i%8];
   for(let j=0;j<10;j++){
     let len=size*k*(.46+random());
     blade(x+random()*.06-.03,y-.025,z+random()*.06-.03,tau*random(),len,.011+random()*len,.003+random()*.0065,color,k,.007)
   }
 }
 for(let patch=0;patch<26;patch++){
   const angle=tau*random(),size=.44+random()*.7;
   for(let i=0;i<31;i++){
     const a=angle+.163*(random()-.5),b=random()*.4-.139;
     const [x,y,z]=place(a,b);if(z<57.15&&abs(x-60)<2.49)continue;
     for(let j=0;j<6;j++){
       const len=(.119+random()*.258)*size;
       blade(x,y-.018,z,random()*tau,len,.014+random()*.18,.003+random()*.009,palette[(patch+j)%8],.79+.44*random(),.041)
     }
     if(i%4===0)cattail(x,y-.019,z,(.28+random()*.29)*size)
   }
 }
 // Elliptic leaves with a raised midrib and a drooping tip.
 function leaflet(x,y,z,a,h,r,w,c,k){
   const dx=cos(a),dz=sin(a),i=verts.length/3;
   function node(u,v,f){
     push(x+r*u*dx+w*v*dz,y+h*u+.012*sin(pi*u)-.007*abs(v),z+r*u*dz-w*v*dx,c,k*f,u*.041)
   }
   node(0,0,.36);node(.31,-.78,.75);node(.31,.78,.65);node(.49,0,1.27);
   node(.68,-.91,.91);node(.68,.91,.7);node(1,0,.97);
   ind.push(i,i+1,i+3,i+3,i+2,i,i+1,i+4,i+3,i+3,i+5,i+2,i+4,i+6,i+3,i+3,i+6,i+5)
 }
 const shrubs=[0x47592d,0x637b36,0x648039,0x899842,0x738139].map(k=>new T.Color(k));
 for(let [x,y,z,w,h,d] of bankPlants){
   const size=.49+random()*.79,c=shrubs[Math.floor(random()*5)];
   if(z<57.15&&abs(x-60)<2.49)continue;if(h===.164)y-=.069;
   for(let j=0;j<38;j++){
     let a=j*2.4,L=.44+random()*.61;
     let dx=w*size*L*cos(a),dz=d*size*L*sin(a),dy=h*size*(.93-.5*L+.64*random());
     for(let k=0;k<6;k++){
       const step=(k+1)/6;
       leaflet(x+dx*step,y-.024+dy*step,z+dz*step,a+2.41*k,.004+.032*random(),.037+.029*random(),.011+.01*random(),c,.47+.49*step+.3*random())
     }
   }
 }
 const meadow=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
 meadow.onBeforeCompile=sh=>{
   Object.assign(sh.uniforms,clocks);
   sh.vertexShader='uniform float lTime; uniform vec3 lWeather; attribute float bend;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     float breeze=sin(position.x*4.+position.z*.75+lTime*2.31)+.45*sin(15.*position.z+lTime*3.);
     transformed.x+=bend*breeze*(.046+.076*lWeather.y);`);
   sh.fragmentShader='uniform vec3 lWeather;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight+=diffuseColor.rgb*vec3(.29,.33,.16)*(.64-.5*lWeather.y);
    outgoingLight=mix(outgoingLight,vec3(.65,.74,.82)*(.34+diffuseColor.g*2.38),lWeather.z*.9);
    #include <opaque_fragment>`)
 };
 emit(meadow,true);
 return {rocks:meshes[0],plants:meshes[1],update(t,wx){
   clocks.lTime.value=t;clocks.lWeather.value.copy(wx);
   const d=Math.hypot(cam.position.x-60,cam.position.y,cam.position.z-62.2);
   meshes[1].visible=d<28;
   meshes[0].visible=d<65;
 }}
})();
