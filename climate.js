// A single sun vector drives the sky, glass, lake glitter and wet pavements.
const climate=(()=>{
 const mix=T.MathUtils.lerp,skyColor=new T.Color(),clear=new T.Color(),dir=new V();
 const u={uSkySun:{value:dir},uWx:{value:new V()},uNight:{value:0},uClock:{value:0},uNoise:{value:grain},uHaze:{value:skyColor},uDensity:{value:0}};
 const sky=new T.Mesh(new T.SphereGeometry(500,40,24),new T.ShaderMaterial({
  uniforms:u,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 vRay;void main(){vRay=position;vec4 c=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position=c.xyww;}`,
  fragmentShader:`
   varying vec3 vRay;
   uniform vec3 uSkySun,uWx,uHaze;
   uniform sampler2D uNoise;
   uniform float uClock,uNight;
   float noise2(vec2 p){
    vec2 i=floor(p),v=fract(p);
    return texture2D(uNoise,(i+.5+v*v*(3.-2.*v))/512.,-10.).r;
   }
   float clouds(vec2 p){
    float f=0.; float a=.48;
    for(int i=0;i<7;i++){
     f+=a*noise2(p);p=mat2(1.79,-1.17,1.17,1.79)*p+17.4;a*=.53;
    }
    return f;
   }
   void main(){
    vec3 d=normalize(vRay);
    float h=max(.0,d.y+.025),s=uWx.x,r=uWx.y,w=uWx.z,wet=r+w;
    float sunD=length(d-uSkySun),shine=exp(-2.6*sunD);
    vec3 horizon=mix(vec3(.83,.956,1.12),vec3(1.23,.358,.194),s);
    horizon=mix(horizon,mix(vec3(.31,.397,.51),vec3(.64,.76,.91),w),wet);
    vec3 zenith=mix(vec3(.027,.18,.455),vec3(.033,.057,.192),s);
    zenith=mix(zenith,mix(vec3(.055,.082,.14),vec3(.258,.343,.46),w),wet);
    vec3 sky=mix(horizon,zenith,1.-exp(-h*(3.75+1.1*s)));
    vec3 sunCol=mix(vec3(1.,.84,.57),vec3(1.,.42,.095),s);
    sky+=sunCol*(.45+1.34*s)*shine*(1.-wet);
    vec2 p=d.xz/(.088+h)*vec2(1.79,2.07)+vec2(uClock*.012,4.5);
    float a=clouds(p),b=clouds(p*vec2(.82,3.8)+43.+.003*uClock);
    float f=a*.78+b*.22;
    float mask=smoothstep(.492-.19*wet,.644-.15*wet,f)*smoothstep(.02,.18,h);
    vec3 cloud=mix(vec3(1.26,1.29,1.33),vec3(.41,.51,.65),smoothstep(.5,.79,a));
    cloud=mix(cloud,mix(vec3(1.89,.585,.27),vec3(.242,.148,.292),smoothstep(.37,.72,a+h*.19)),s);
    cloud=mix(cloud,(.83+.55*w)*mix(vec3(.44,.53,.61),vec3(.085,.13,.205),smoothstep(.32,.69,a)),wet);
    cloud+=sunCol*shine*(1.-wet)*(.5+1.35*s);
    sky=mix(sky,cloud,mask);
    sky+=mix(vec3(.078,.09,.135),vec3(.69,.191,.112),s)*smoothstep(.45,.72,b)*(1.-mask)*(1.-wet);
    sky+=(1.-wet)*sunCol*(1.-mask*.59)*(.010/(.0026+sunD*sunD)+19.*(1.-smoothstep(.018,.021,sunD)));
    sky+=vec3(.52,.16,.044)*s*exp(-5.*sunD)*smoothstep(.465,.55,f);
    vec2 star=d.xz/(.5+max(0.,d.y))*460.;
    float stars=step(.993,texture2D(uNoise,(floor(star)+.5)/512.,-9.).r)*(1.-smoothstep(.03,.36,length(fract(star)-.5)));
    vec3 nightSky=mix(vec3(.089,.108,.166),vec3(.004,.009,.033),smoothstep(.0,.49,h));
    nightSky+=.035*mask+stars*.55*smoothstep(.14,.29,h)*(1.-mask);
    sky=mix(sky,nightSky,uNight);
    sky=mix(uHaze,sky,smoothstep(-.018,.068,d.y));
    gl_FragColor=vec4(sky,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }));
 sky.renderOrder=50;sky.frustumCulled=false;scene.add(sky);
 // Independent mirror planes so a raised path and the recessed lake can both reflect.
 const temp=new V(),facing=new V(),shadowDirection=new V();
 function makeSurface(){
  const target=new T.WebGLRenderTarget(mobile?256:832,mobile?156:468,{type:!mobile&&r.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
  return {target,params:{...u,mirrorTex:{value:null},mvp:{value:new T.Matrix4()},strength:{value:0}},key:'',last:-99}
 }
 const lake=makeSurface(),wet=makeSurface();
 lake.params.frostMap={value:frostAtlas()};
 const waterMat=new T.ShaderMaterial({uniforms:lake.params,side:T.DoubleSide,
  vertexShader:`varying vec3 pos;void main(){vec4 p=modelMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
  fragmentShader:`uniform float uClock,strength,uNight;uniform vec3 uWx,uSkySun,uHaze;uniform mat4 mvp;uniform sampler2D mirrorTex,uNoise;varying vec3 pos;
   ${iceGLSL}
   // Refractive slopes of raindrop rings beyond the near-field impact particles.
   vec2 ripples(vec2 q,float t){
     vec2 id=floor(q),cell=fract(q)-.5;
     vec3 seed=texture2D(uNoise,(id+.5)/512.,-7.).rgb;
     vec2 rad=cell-.36*(seed.xy-.5);
     float dist=length(rad),age=fract(t*.94+seed.z);
     float delta=dist-age*.385;
     return rad/(dist+.003)*sin(delta*115.)*exp(-157.*delta*delta)
        *(1.-smoothstep(.23,.32,dist))*(1.-age)*smoothstep(0.,.04,age);
   }
   void main(){
    float t=uClock;vec2 p=pos.xz;float s=uWx.x,rain=uWx.y;
    vec2 flow=vec2(.0026,.0039)*t;
    vec2 uv=mat2(.85,-.53,.53,.85)*p;
    vec2 n=texture2D(uNoise,uv*vec2(.014,.059)+flow).rg-.5;
    n+=.65*(texture2D(uNoise,uv*vec2(.009,.023)-flow*.76).gb-.5);
    n+=.35*(texture2D(uNoise,uv*.118+flow*1.8).br-.5);
    vec2 wave=vec2(sin(p.y*13.-t*1.5+sin(p.x*7.+t)),cos(p.x*8.+t+sin(p.y*6.-t)));
    vec2 detail=texture2D(uNoise,uv*vec2(.051,.189)+flow*1.52).rb-.5;
    float dist=length(cameraPosition-pos);
    n+=detail*.28;
    if(rain>.001)n+=rain*(ripples(p*3.7,t)+ripples(p.yx*4.6+16.,t*1.27).yx)*.92;
    vec3 norm=normalize(vec3(n.x*(.099+.066*rain)+wave.x*.011,1.,n.y*(.145+.11*rain)+wave.y*.013));
    vec3 eye=normalize(cameraPosition-pos);float fres=pow(max(0.,1.-dot(eye,norm)),3.);
    float bank=smoothstep(3.4,6.4,length(p-vec2(60.,62.2))+n.y*.3);
    vec3 deep=mix(vec3(.035,.073,.068),vec3(.09,.099,.057),bank)*(1.-.54*s-.42*rain);
    vec4 coord=mvp*vec4(pos,1.);vec2 st=coord.xy*.5/max(.001,coord.w)+.5;
    vec2 offset=(n*vec2(.013,.025)+wave*.0018)*(1.+rain*.69)*smoothstep(.1,1.6,dist);
    vec2 projected=clamp(st+offset,vec2(.004),vec2(.996));
    vec2 spread=vec2(.0007,.0014)*(1.+rain);
    vec3 mir=texture2D(mirrorTex,projected).rgb*.54;
    mir+=.23*(texture2D(mirrorTex,projected+spread).rgb+texture2D(mirrorTex,projected-spread).rgb);
    mir=mix(vec3(dot(vec3(.23,.61,.16),mir)),mir,.67+.24*s);
    mir=mix(uHaze*vec3(.31,.48,.56),mir*vec3(.64,.69,.672),strength);
    float spec=pow(max(0.,dot(normalize(uSkySun+eye),norm)),870.);
    float dy=abs(dot(normalize(uSkySun.xz),normalize(eye.xz)) + 1.);
    vec3 glint=mix(vec3(1.22,.99,.72),vec3(1.,.36,.085),s)*(spec*4.8+exp(-dy*36.)*(.043+max(0.,n.y)*.38))*(1.-rain-uWx.z);
    vec3 col=mix(deep,mir,.204+.622*min(1.,fres))+glint;
    vec3 result=mix(col*(.978+.085*n.x+.046*n.y),mir*.83+vec3(.005,.011,.02),uNight);
    if(uWx.z>.001)result=mix(result,winter(p,st,eye),smoothstep(.002,.97,uWx.z));
    gl_FragColor=vec4(result,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 waters.forEach(w=>w.material=waterMat);
 const common=`
 uniform mat4 mvp;
 uniform float strength,uClock,uNight;
 uniform sampler2D mirrorTex,uNoise;
 uniform vec3 uSkySun,uWx,uHaze;
 vec3 weathered(vec3 color,vec3 p,vec3 normalW,float pavement){
   float s=uWx.x, rain=uWx.y, snow=uWx.z;
   float up=smoothstep(.61,.985,normalW.y);
   if(up>.001&&(rain+snow)>.001){
     vec2 q=p.xz;
     vec3 noise=texture2D(uNoise,q*.009).rgb-.5;
     vec3 bump=texture2D(uNoise,q*.17).rgb-.5;
     float pools=texture2D(uNoise,q*.00165).r+noise.r*.23+bump.g*.064;
     if(snow>.0){
       float dust=smoothstep(.035,.4,pools+.24-pavement*.29)*snow*up;
       vec3 layer=vec3(.74,.858,.965)*(.9+noise.b*.066+bump.g*.176+.12*pools);
       color=mix(color,layer*(.55+.58*sqrt(max(color.g,.035))),dust*.945);
     }
     if(rain>.0&&p.y<.65){
       color*=1.-.38*rain;
       if(pavement>.01&&strength>.001){
         vec4 coord=mvp*vec4(p,1.);vec2 uv=coord.xy*.5/max(.001,coord.w)+.5;
         float fres=pow(1.-clamp(dot(normalW,normalize(cameraPosition-p)),0.,1.),3.);
         float puddle=smoothstep(.471,.579,pools+.055*noise.g);
         float edge=mix(.037,.0018,puddle);
         vec2 drops=texture2D(uNoise,q*.039+uClock*vec2(.019,-.014)).rg-.5;
         vec3 reflected=texture2D(mirrorTex,clamp(uv+edge*(noise.rg+bump.gb)+.004*drops,vec2(.006),vec2(.994))).rgb;
         // Angle and puddle coverage matter. Rough, merely damp asphalt scatters the sky.
         float coat=.026+.21*fres+.27*puddle+.37*puddle*fres;
         color=mix(color,reflected,rain*up*strength*pavement*coat);
       }
     }
   }
   return color;
 }`;
 const patch=surf.onBeforeCompile;
 surf.onBeforeCompile=sh=>{
  patch(sh);Object.assign(sh.uniforms,wet.params);
  sh.fragmentShader=common+sh.fragmentShader.replace('outgoingLight*=cc;',`
  if(kind==5){
    float lightCell=hash(floor(coord*vec2(2.,1.6)));
    outgoingLight=outgoingLight*(1.-uWx.x*.53-uWx.y*.46)
       +vec3(1.,.54,.196)*smoothstep(.71,.9,lightCell)*(uWx.x*.96+.19*uWx.y);
  }
  if(kind==5)outgoingLight+=uNight*vec3(1.25,.69,.26)*smoothstep(.48,.76,hash(floor(coord*vec2(1.51,1.36))));
  outgoingLight=weathered(outgoingLight,wp,wn,kind==4?0.:kind==3||kind==2||kind==9?1.:.68);
  outgoingLight*=cc;`)
 };
 // Include the original map's non-instanced shore, stone stairs and textured roads.
 const applied=new Set();
 scene.traverse(m=>{
  const a=m.material;
  if(!a||a===surf||m.isInstancedMesh||m.isSkinnedMesh||applied.has(a)||!(a.isMeshLambertMaterial||a.isMeshStandardMaterial))return;
  applied.add(a);
  const old=a.onBeforeCompile,key=a.customProgramCacheKey();
  a.customProgramCacheKey=()=>key+'|wx1';
  a.onBeforeCompile=function(sh,renderer){
   old.call(this,sh,renderer);Object.assign(sh.uniforms,wet.params);
   sh.vertexShader='varying vec3 worldCoord,weatherN;\n'+sh.vertexShader.replace('#include <project_vertex>',`worldCoord=(modelMatrix*vec4(transformed,1.)).xyz;weatherN=mat3(modelMatrix)*normal;
   #include <project_vertex>`);
   sh.fragmentShader=common+'varying vec3 worldCoord,weatherN;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight=weathered(outgoingLight,worldCoord,normalize(weatherN),diffuseColor.g>diffuseColor.r*1.17?.14:.89);
    #include <opaque_fragment>`)
  }
 });
 const lm=leaves.material;Object.assign(lm.uniforms,u);
 lm.vertexShader='uniform float uClock,uNight;uniform vec3 uWx,uSkySun;\n'+lm.vertexShader.replace('luv=uv;',`center.x+=sin(instanceMatrix[3].x*4.+instanceMatrix[3].z+uClock*1.4)*uv.y*(.013+.028*uWx.y);luv=uv;`).replace('-.73,.55,.45','uSkySun');
 lm.fragmentShader='uniform vec3 uWx,uHaze;uniform float uDensity,uNight;\n'+lm.fragmentShader.replace(/gl_FragColor=vec4\(mix\(diffuse[^\n]+/,`
   diffuse*=mix(vec3(.87,1.,.94),vec3(.81,.46,.42),uWx.x)*(1.-uWx.y*.66);
   diffuse*=1.-.8*uNight;diffuse=mix(diffuse,vec3(.58,.69,.77)*(.68+.45*f.r),uWx.z*smoothstep(-.69,.7,p.y+f.r*.62));
   gl_FragColor=vec4(mix(diffuse,uHaze,1.-exp(-pow(distanceToEye*uDensity,2.))),1.);`);
 const mirror=new T.PerspectiveCamera(),clip=new T.Plane(new V(0,1,0),0);
 function drawMirror(o,height,time,key,fall){
   if(o.key===key&&time-o.last<(o===wet?.12:1.0))return;
   o.key=key;o.last=time;
   mirror.fov=cam.fov;mirror.zoom=cam.zoom;mirror.aspect=cam.aspect;mirror.near=cam.near;mirror.far=cam.far;mirror.updateProjectionMatrix();
   mirror.position.copy(cam.position);mirror.position.y=2*height-cam.position.y;
   cam.getWorldDirection(facing);facing.y*=-1;mirror.up.set(0,-1,0);
   mirror.lookAt(temp.copy(mirror.position).add(facing));mirror.updateMatrixWorld();
   o.params.mvp.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
   clip.constant=-height-.004;
  const v=fall.group.visible,grassVisible=shoreline.plants.visible;
  const actors=window.CJNoMirror||[],actorVis=actors.map(a=>a.visible);
  if(o===wet)shoreline.plants.visible=false;
  fall.group.visible=cam.visible=false;
  actors.forEach(a=>a.visible=false);
  waters.forEach(w=>w.visible=false);
  wet.params.mirrorTex.value=null;
  r.setRenderTarget(o.target);r.clippingPlanes=[clip];
  r.render(scene,mirror);r.clippingPlanes=[];r.setRenderTarget(null);
  cam.visible=true;fall.group.visible=v;waters.forEach(w=>w.visible=true);
  actors.forEach((a,i)=>a.visible=actorVis[i]);
  shoreline.plants.visible=grassVisible;
   wet.params.mirrorTex.value=wet.target.texture;lake.params.mirrorTex.value=lake.target.texture;
 }
 const colors=(a,b,c,d,s,y,w)=>clear.setHex(a).lerp(skyColor.setHex(b),s).lerp(skyColor.setHex(c),y).lerp(skyColor.setHex(d),w);
 let last=-1,wide=false;
 const waterBounds=new T.Box3().setFromObject(waters[0]).expandByScalar(.15);
 const frustum=new T.Frustum(),vp=new T.Matrix4();
 function update(t,s,y,w,bird,fall,night=0){
   u.uNight.value=night;
   u.uClock.value=t;u.uWx.value.set(s,y,w);
   dir.set(-.938,.39-s*.229,.357).normalize();
   r.toneMappingExposure=.88+.042*y+.035*s;
   sun.color.copy(colors(0xffebcf,0xff9862,0xd1def4,0xfff9ef,s,y,w));
   sun.intensity=3.04-1.12*s-2.87*y-2.13*w;
   skyFill.color.copy(colors(0xd9ecff,0xc5bcdc,0xbad0e4,0xe4eeff,s,y,w));
   skyFill.groundColor.copy(colors(0xcdbda3,0xffb48f,0x909da9,0xd3dceb,s,y,w));
   skyFill.intensity=1.41-.54*s+.08*y+.58*w;
   rim.intensity=.42-.25*s-.27*y;
   scene.fog.color.copy(colors(0xd4e4ee,0xf8ae90,0x8195a8,0xd7dee7,s,y,w));
   scene.fog.color.lerp(new T.Color(.061,.081,.14),night);
   sun.intensity*=1.-night*.91;sun.color.lerp(new T.Color(.52,.66,1),night);
   skyFill.intensity*=1.-.63*night;skyFill.color.lerp(new T.Color(.22,.36,.73),night);
   skyFill.groundColor.lerp(new T.Color(.127,.13,.205),night);
   rim.intensity*=1.-.84*night;
   skyColor.copy(scene.fog.color);
   u.uDensity.value=scene.fog.density=(.00512+.0003*s+.0032*y+.0029*w)*(bird?.345:1);
   // Reserve the shadow map for the local area at eye level. Cache it between moves.
   if(last!==(s>.5)||bird!==wide||(!bird&&Math.hypot(cam.position.x-sun.target.position.x,cam.position.z-sun.target.position.z)>12)){
    last=s>.5;wide=bird;shadowDirection.set(-.938,last?.182:.39,.357).normalize();
    const span=bird?124:34;
    Object.assign(sun.shadow.camera,{left:-span,right:span,bottom:-span,top:span});
    sun.shadow.camera.updateProjectionMatrix();
    sun.shadow.normalBias=bird?.023:.0065;sun.shadow.bias=bird?-.000046:-.000017;
    sun.target.position.set(bird?41:cam.position.x,0,bird?83:cam.position.z);
    sun.target.updateMatrixWorld();
    sun.position.copy(sun.target.position).addScaledVector(shadowDirection,157);r.shadowMap.needsUpdate=true
   }
   city117.update(t,s,y,w);
   cam.updateMatrixWorld();
   let d=waters[0].position.distanceTo(cam.position);
   const key=cam.matrixWorld.elements.map(a=>Math.round(a*10000)).join(',')+cam.aspect+' '+cam.zoom+' '+Math.round((s*4+y*2+w)*20);
   const lakeInView=d<49&&frustum.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)).intersectsBox(waterBounds);
  lake.params.strength.value=lakeInView?Math.min(1,(49-d)/12)*(1-w*.5):0;
  wet.params.strength.value=(!bird&&y>.01&&w<.35)?1:0;
  if(lakeInView)drawMirror(lake,waters[0].position.y,t,key,fall);
  // Reproject the previous pavement image between captures when also drawing the lake.
  if(wet.params.strength.value&&(!lakeInView||t-wet.last>.12))
    drawMirror(wet,Math.max(-.643,Math.min(.185,cam.position.y-.369)),t,key,fall);
 }
 return {update};
})();
