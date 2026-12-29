// 市区相对位置按北向上参考图绘制。西为 -x，南为 +z。
const city117 = (() => {
  const x = -17, z = 140, TAU = 2 * Math.PI;
  let state = 7117021;
  const rand = () => ((state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296);
  const climate = new T.Vector4();
  const weather = {value:climate};
  const fogged = (vert,frag) => new T.ShaderMaterial({
    fog:true, side:T.DoubleSide,
    uniforms: {...T.UniformsUtils.clone(T.UniformsLib.fog),weather},
    vertexShader:`
      #include <fog_pars_vertex>
      #include <clipping_planes_pars_vertex>
      varying vec3 wp;
      ` + vert + `
        vec4 mvPosition = viewMatrix * vec4(wp,1.);
        gl_Position = projectionMatrix * mvPosition;
        #include <clipping_planes_vertex>
        #include <fog_vertex>
      }`,
    fragmentShader:`
      #include <fog_pars_fragment>
      #include <clipping_planes_pars_fragment>
      varying vec3 wp;
      uniform vec4 weather;
      float rand2(vec2 uv) {
        vec3 p=fract(uv.xyx*vec3(.1031,.1030,.0973));
        p+=dot(p,p.yzx+33.33);
        return fract((p.x+p.y)*p.z);
      }
      float stripe(float u,float halfWidth) {
        float aa=clamp(fwidth(u)*.50,.0004,.48);
        float s=abs(fract(u+.5)-.5);
        return mix(1.-smoothstep(halfWidth-aa,halfWidth+aa,s),halfWidth*2.,smoothstep(.23,.48,aa));
      }
      vec3 skyColor(vec3 rd) {
        float alt=smoothstep(-.16,.4,rd.y);
        vec3 bright=mix(vec3(.47,.60,.68),vec3(.092,.26,.45),alt);
        vec3 dusk=mix(vec3(.74,.34,.19),vec3(.076,.123,.24),alt);
        return mix(mix(bright,dusk,weather.y),mix(vec3(.44,.51,.57),vec3(.12,.16,.21),alt),weather.z*.85+weather.w*.73);
      }
    ` + frag + `
        #include <clipping_planes_fragment>
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        #include <fog_fragment>
      }`
  });

  // 117 的八边外轮廓由四大面和四条削角构成，随高度变窄。
  const H=68,rot=.216,co=Math.cos(rot),si=Math.sin(rot);
  const P=(a,y,b)=>[x+a*co+b*si,y,z-a*si+b*co];
  const verts=[], normals=[], uv=[];
  function ring(y,r,c) {
    return [[-r+c,-r],[r-c,-r],[r,-r+c],[r,r-c],[r-c,r],[-r+c,r],[-r,r-c],[-r,-r+c]].map(([a,b])=>P(a,y,b));
  }
  function section(lo,hi,kind) {
    for (let i=0;i<8;i++) {
      const j=(i+1)%8,vs=[lo[i],hi[i],hi[j],lo[j]];
      const n=new T.Vector3(...vs[1]).sub(new T.Vector3(...vs[0]))
       .cross(new T.Vector3(...vs[3]).sub(new T.Vector3(...vs[0]))).normalize();
      for (const k of [0,1,2,2,3,0]) {
        verts.push(...vs[k]);normals.push(n.x,n.y,n.z);
        uv.push(k>1?1:0,kind+(i%2));
      }
    }
  }
  const r0=ring(.035,4.04,.59),r1=ring(H-1.10,2.88,.4),r2=ring(H-.92,3.00,.42),r3=ring(H-.28,3.02,.44),r4=ring(H,2.84,.41);
  section(r0,r1,0);section(r1,r2,2);section(r2,r3,4);section(r3,r4,2);
  const tg=new T.BufferGeometry();
  tg.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  tg.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  tg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const panel=fogged(`
    varying vec3 norm; varying vec2 glz;
    void main(){
      wp=position; norm=normal; glz=uv;
  `,`
    varying vec3 norm; varying vec2 glz;
    void main(){
      float y=wp.y/68.,u=glz.x,edge=abs(u-.5)*2.;
      float night=weather.y;
      vec3 eye=normalize(cameraPosition-wp);
      vec3 n=normalize(norm);
      float face=dot(n,vec3(.83,0.,.54))*.5+.5;
      float fins=mod(glz.y,2.)>.1 ? 4. : 26.;
      float col=u*fins;
      float level=y*117.;
      float seam=stripe(col,.053);
      float row=stripe(level,.064);
      float unit=rand2(vec2(floor(col),floor(level)));
      float run=rand2(vec2(floor(col),floor(level/16.)));
      float braces=1.-.17*seam-.18*row;
      vec3 reflected=reflect(-eye,n);
      float fres=pow(1.-abs(dot(n,eye)),3.);
      reflected.y+=.02*(run-.5)+.01*sin(43.*y+col*.04);
      float sweep=(.66+.32*sin(col*.63+1.2)+.13*cos(col*2.27));
      // 幕墙的反射方向随观察者高度变化。天空下缘加远处楼群和窗格的反色。
      float horizon=atan(reflected.z,reflected.x)*10.+(run-.5)*.023;
      float silhouette=.021+.149*rand2(vec2(floor(horizon),7.));
      vec3 sky=skyColor(reflected);
      float farGlass=smoothstep(-.003,.005,reflected.y-silhouette);
      vec3 shadowCity=vec3(.044,.087,.121)*(.66+.69*rand2(floor(vec2(horizon*9.,reflected.y*90.))));
      sky=mix(shadowCity,sky,.18+.82*farGlass);
      vec3 color=mix(vec3(.012,.065,.094),sky*vec3(.47,.77,.91),.10+.57*face+.33*fres);
      color*=mix(vec3(1.),vec3(.28,.38,.6),night);
      color*=braces*(.73+.38*sweep+.15*run)*(1.-.32*weather.z);
      color+=vec3(.032,.041,.045)*run*face;
      float levelLamp=rand2(vec2(37.,floor(level)));
      float room=step(.53,rand2(vec2(floor(col/4.),floor(level))));
      float group=(.05+.95*room)*step(.61,levelLamp);
      color+=night*mix(vec3(.48,.77,1.2),vec3(1.7,1.12,.54),run)*group*(.37+.5*unit)*(1.-row)*(1.-seam);
      // 设备层百叶与逐层错开的三角形幕墙顶部。
      float floorBand=abs(fract((level-2.)/17.+.5)-.5)*17.;
      float slant=abs(fract(col/4.)-.5)*2.;
      float yBand=floorBand-.67*slant;
      float shelf=1.-smoothstep(.57,.88,yBand);
      float duct=1.-smoothstep(.14,.27,floorBand);
      color=mix(color,vec3(.009,.025,.041)+vec3(.055,.069,.091)*duct,shelf*.89);
      color+=night*vec3(.07,.28,.45)*duct*run;
      if(y>.929){
        float tri=abs(.93+.0496*edge-y);
        color=mix(color,color*.20+vec3(.019,.036,.061),smoothstep(.002,.006,y-.93-.05*edge));
        color+=vec3(.097,.14,.14)*(1.-smoothstep(.0008,.0023,tri));
      }
      if(edge>.969||glz.y==1.){
        color=mix(color,sky*vec3(.162,.296,.396)*(.68+.42*face),.83)*(1.-.28*seam);
      }
      if(glz.y>=1.9)color=glz.y<3.9?vec3(.081,.107,.135):vec3(.017,.031,.045)*(.83+.53*seam);
      if(glz.y>=3.9)color+=vec3(.17,.43,.59)*step(.6,unit)*night;
      // 立柱向阳侧、分格缝与两组横向遮板。近看时能分辨明暗两面。
      float rib=stripe(col-.043,.024);
      color+=vec3(.23,.26,.28)*rib*face*(1.-.77*night)*(.42+.48*run);
      color*=1.-.31*stripe(col+.061,.035);
      color*=1.-.13*stripe(level-.155,.055);
      vec3 ray=normalize(vec3(-.938,.39-night*.276,.357));
      float spec=pow(max(0.,dot(ray,normalize(reflected))),71.);
      color+=spec*(1.-weather.z-weather.w)*mix(vec3(.54,.49,.38),vec3(1.34,.67,.3),night)*(.53+.61*run);
      color*=.67+.33*smoothstep(0.,.28,y);
    `);
  const tower=new T.Mesh(tg,panel);tower.castShadow=true;scene.add(tower);
  box(x,2,z,7.84,4,7.84,0x385766,rot);
  box(x,H-.07,z,5.29,.14,5.29,0x596573,rot);
  box(x,H+.18,z,3.54,.36,3.28,0x303843,rot);
  box(x,1.19,z,11.1,2.4,10.8,0x395562,rot);
  box(x,2.43,z,11.31,.102,10.94,0x718188,rot);
  box(x,.063,z,18.8,.13,18.5,0xc7c2b9);
  for(let i=-4;i<=4;i++)for(let s of [-1,1]){
    box(...P(i*1.19,1.2,s*5.432),.109,2.4,.162,0xa2b0b5,rot);
    box(...P(s*5.555,1.2,i*1.21),.146,2.4,.109,0x98a5a6,rot);
  }
  for(const side of [-1,1]){
    for(let floor=1;floor<=3;floor++){
      box(...P(0,.58*floor,side*5.419),11.18,.029,.05,0x82909a,rot);
      box(...P(side*5.57,.58*floor,0),.05,.029,10.84,0x82909a,rot);
    }
    // 东、西两处雨棚和通高门厅，步道朝向沿街的渠边辅路。
    for(let i=-3;i<=3;i++)box(...P(side*5.646,.487,i*.302),.042,.713,.022,0xc7c3b9,rot);
    box(...P(side*5.65,.822,0),.062,.045,2.12,0xa3a9a8,rot);
    box(...P(side*6.23,1.02,0),1.42,.11,3.46,0x344b57,rot);
    box(...P(side*6.23,1.086,0),1.43,.035,3.49,0xabb3b9,rot);
    for(const j of [-1,1]){
      rod(P(side*6.67,.123,j*1.37),P(side*6.67,1.018,j*1.37),.052,0x788791);
      rod(P(side*6.78,1.108,j*1.12),P(side*5.58,1.73,j*1.12),.013,0xa3a9a8);
      box(...P(side*6.88,.218,j*1.818),.45,.18,.45,0x867e77,rot);
      box(...P(side*6.88,.357,j*1.818),.228,.112,.224,0x506232,rot,1);
    }
    plaque('117',...P(side*6.948,1.015,0),.436,.088,rot+side*Math.PI*.5,'#fff0c6');
  }
  // 施工冠部与三架动臂塔吊。为塔尖保留一个呼吸式航标。
  const metal=0x47535b;
  for(let k=0;k<8;k++) {
    rod(r4[k],r4[(k+1)%8],.049,metal);
    rod(r4[k],P(0,H+.91,0),.032,metal);
  }
  const beacons=[];
  function jib(a,b,theta,h) {
    const p=(d,y,off=0)=>P(a+Math.cos(theta)*d-Math.sin(theta)*off,H+y,b+Math.sin(theta)*d+Math.cos(theta)*off);
    const v=p(0,.9);
    box(...v,.47,1.8,.47,0x343b42,rot);
    box(...p(-.44,1.9),1.36,.33,.45,0x707b7c,rot-theta);
    rod(p(0,1.94),p(-.26,3.01),.046,metal);
    rod(p(-.26,3.01),p(-.83,2.05),.046,metal);
    const seg=(t,side)=>p(.13+t*h*.418,1.91+t*h,side*(.134-.096*t));
    for(const s of [-1,1]){
      rod(seg(0,s),seg(1,s),.036,metal);
      for(let i=0;i<9;i++)rod(seg(i/9,s),seg((i+1)/9,-s),.016,metal);
    }
    rod(p(-.26,3.01),seg(1,0),.012,metal);
    rod(seg(1,0),p(.13+h*.418,1.31),.011,metal);
    beacons.push(seg(1,0));
  }
  jib(-1.56,-1.41,-1.54,3.83);
  jib(1.76,-.64,.49,4.63);
  jib(.69,1.76,1.91,3.14);
  beacons.push(P(2.16,H+.37,-2.12));
  const bg=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(beacons.flat(),3));
  const bm=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{weather},
    vertexShader:`uniform vec4 weather;varying float v;
      void main(){
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
        gl_PointSize=clamp(1130./gl_Position.w,4.,25.);
        v=(.07+.82*weather.y+.25*weather.z)*(.22+.78*pow(.5+.5*sin(3.65*weather.x+position.y),5.));
      }`,
    fragmentShader:`varying float v;void main(){
      float d=length(gl_PointCoord-.5);
      gl_FragColor=vec4(1.,.22,.06,v*(.64*exp(-d*d*27.)+1.-smoothstep(.01,.15,d)));
    }`
  });
  scene.add(new T.Points(bg,bm));

  // 校外建筑采用一批实例，共用按进深、层高、朝向和建筑种类生成的立面。
  const lots=[];
  function building(a,b,w,d,h,kind=0,near=true) {
    // 从中心湖东北岸向 117 的视线处保留低矮街廓。
    if(a>-12&&a<43&&b>76&&b<151&&Math.abs((a+17)*.99+b-z)<11)h=Math.min(h,5.25);
    lots.push([a,b,w,d,h,kind]);
    if(near) {
      box(a,Math.min(h,2)/2,b,w-.055,Math.min(h,2),d-.055,0x405866);
      box(a,h+.035,b,w+.09,.089,d+.09,0x5c6268);
      box(a+w*.16,h+.247,b+d*.121,w*.32,.385,d*.27,0xa6a59e);
      if(kind<2)box(a-w*.21,h+.183,b-d*.119,w*.171,.276,d*.15,0x7e8485);
      if(kind===0&&w>6.2)for(const side of [-1,1]){
        box(a+side*w*.27,.517,b+d/2+.25,1.34,1.021,.55,0x344d5a);
        box(a+side*w*.27,1.08,b+d/2+.29,1.66,.146,.87,0xc7c2b9);
      }
    }
  }
  // 津静公路北侧与金厦附近的办公园区。
  for(const t of [[-30.7,138,7.43,7.3,22],[-30.7,148,7.5,8,8],[-17,154,7.71,5.8,6.2],[-35.6,130,4.4,7.2,9],[-25,120,5.6,5.3,14],[-17.1,120,7.9,5.7,7],[-27.7,127.1,7,4.47,6],[-10.3,129,4.2,2.67,3.6]])building(...t,1);
  for(const t of [[7.6,97,7.5,3.44],[10.17,104.6,12.8,3.3],[9.1,113.83,10.6,3.2],[25.76,100.47,5.03,9.6],[31.82,99.73,4,8.6],[25.2,109.64,15.2,4.21],[32.34,118,10.45,3.45],[9.88,121.47,13.2,4.5],[18,128,10,4.5],[27,128,4,5],[8.17,136,8,4.7],[10.3,145,9.88,3.62],[12,151,13,4.7],[26.15,138.62,11.75,4.04],[24.85,143.64,8,2.61],[25,152,5,5]])building(...t,2.4+rand()*3.26,2);
  // 万科华府、博华苑与场馆北侧的住宅区
  for(let row=0;row<4;row++)for(let i=0;i<7;i++){
    const a=10+i*13.016+rand()*1.4,b=-5.86-row*9.48+rand()*.7;
    building(a,b,8.04+rand()*1.08,3.74,6.85+rand()*7.24,0);
  }
  for(let j=0;j<11;j++)for(const a of [-31,-18,-10]){
    if(a===-10&&j%2===1)continue;
    building(a,1.5+j*10.4,a===-10?5.5:9.12,3.92,3.68+rand()*10,0);
  }
  // 正门东侧津洲花园及商业街
  for(let j=0;j<16;j++){
    const b=7.85+j*9.53;
    building(103.54,b,7.22,4.4,j>3&&j<9?3.3:4.24+rand()*4.06,j>3&&j<9?2:0);
    if(Math.abs(b-129)>5.59)building(116.91,b,9.03,3.57,5.24+rand()*6.6,0);
    if(j%2)building(130.91,b,9.03,6.57,7.4+rand()*13.8,1);
  }
  for(let j=0;j<4;j++)for(let i=0;i<12;i++){
    const a=-29+i*14.17;
    building(a,176+j*11.15,8.8+rand()*1.41,4.26+rand()*1.5,3.312+rand()*(i%4===2?10:4.6),i%3?2:1);
  }
  // 街坊内的铺装、林带与临街人行道；低于路面，穿过时不挡住标线。
  lots.forEach(([a,b,w,d,h,kind],index)=>{
    const apron=kind===0?.42:kind===1?.81:.63;
    pad(a,b,w+2*apron,d+2*apron,[0xbcb6ac,0xc7c2b9,0xc7b9a2][index%3],-.056+(index%3)*.002,.08);
  });
  for(const [a,b,w,d] of [[-6.49,74,1.14,178],[99.1,81,1.42,153],[108.34,81,1.46,152],[-26,113,20,1.97],
    [-17,127.8,1.54,6.81],[-10,153,2.12,8.93],[3.14,123.75,1.18,60],[33.5,156,6.78,1.02],[48.4,-15,1.75,36],
    [74,171.57,140,1.51],[-27,171.56,43,1.51]])pad(a,b,w,d,0xc7c2b9,-.05,.08);
  // 远景用成片的街坊而非环形楼群。地面路网和楼位使用同一组街区坐标。
  const block=22, west=-40, north=-36, east=west+8*block, south=north+11*block;
  const district=(i,j)=>{
    const f=Math.sin(i*57.13+j*113.52+35)*49292.135;
    return f-Math.floor(f);
  };
  for(let i=-11;i<19;i++)for(let j=-11;j<22;j++){
    if(i>=0&&i<8&&j>=0&&j<11)continue;
    const a=west+i*block,b=north+j*block;
    const range=Math.hypot(a-38,b-68);
    if(range>321)continue;
    const seed=district(i,j),kind=seed>.81?1:seed>.45?0:2;
    const rows=range<195?2:1;
    const h=kind===1?10+15*rand():kind===2?2.8+4.9*rand():5.7+8.5*rand();
    for(let col=0;col<2;col++)for(let row=0;row<rows;row++){
      if(seed<.12&&row===1||rand()<.1)continue;
      const w=4.8+rand()*3.32, d=kind===0?3.8:4+rand()*2.84;
      const ax=a+6.65+col*8.76,bz=b+(rows===2?6.74+8.68*row:6+rand()*9);
      building(ax,bz,w,d,h*(.81+.35*rand()),kind,false);
    }
  }
  // 在单张循环纹理上铺砌支路、车道、中央分隔线、停车带和院落，控制远景开销。
  const grid=sheet(1536),unit=384;
  function rect(x,y,w,h,c){grid.fillStyle=c;grid.fillRect(x,y,w,h)}
  rect(0,0,1536,1536,'#727574');
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    grid.save();grid.translate(i*unit,j*unit);
    const wx=i===0?31:16,wy=j===2?26:16;
    const w=unit-wx-(i===3?31:16),d=unit-wy-(j===1?26:16);
    rect(wx,wy,w,d,'#d6d1c4');
    rect(wx+6,wy+6,w-12,d-12,'#99988b');
    rect(wx+17,wy+19,w-34,d-38,rand()>.5?'#85896b':'#b9b6a8');
    rect(wx+13,wy+14,w-26,7,'#ccc6b7');
    rect(wx+14,wy+d-23,w-28,7,'#ccc6b7');
    const park=rand()>.55;
    for(const side of [0,1]){
      const y=side?228:66;
      rect(40,y-12,302,107,park?'#706c63':'#929482');
      rect(40,y-12,302,7,'#d0cab9');
      rect(40,y+91,302,7,'#b4aea0');
    }
    for(let a=0;a<29;a++){
      rect(70+a*8.5,176,1,18,'#d6cfbe');
      if(rand()>.32)rect(72+a*8.5,178,5.5,14,['#d3d0c9','#3f4d53','#5a5555','#815045'][a%4]);
    }
    for(let k=0;k<67;k++){
      let x=rand()*286+50,y=rand()>.5?wy+13:wy+d-15;
      if(k%2){x=rand()>.5?wx+12:wx+w-12;y=rand()*292+49}
      const r=5+rand()*9;
      for(const [dx,dy,c] of [[5,-4,'#5c6154'],[0,0,rand()>.4?'#68774d':'#7d8655']]){
        grid.beginPath();grid.arc(x+dx,y+dy,r,0,TAU);grid.fillStyle=c;grid.fill();
      }
    }
    for(let n=42;n<355;n+=31){
      rect(n,0,15,1.6,'#e5d9b3');rect(0,n,1.6,15,'#e5d9b3');
      if(i===0)rect(15,n,1,16,'#c6c8c9');
      if(j===2)rect(n,13,15,1,'#c6c8c9');
    }
    grid.restore();
  }
  const streetMap=atlas(grid);streetMap.flipY=false;streetMap.colorSpace=T.SRGBColorSpace;
  const conurbation=new T.MeshLambertMaterial({map:streetMap,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  const apron=[],st=[];
  for(const [ax,az,bx,bz] of [[-440,-420,540,north],[-440,south,540,530],[-440,north,west,south],[east,north,540,south]]){
    for(const [px,pz] of [[ax,az],[ax,bz],[bx,bz],[bx,bz],[bx,az],[ax,az]]){
      apron.push(px,-.028,pz);st.push((px-west)/88,(pz-north)/88);
    }
  }
  const paving=new T.BufferGeometry();
  paving.setAttribute('position',new T.Float32BufferAttribute(apron,3));
  paving.setAttribute('uv',new T.Float32BufferAttribute(st,2));paving.computeVertexNormals();
  const suburb=new T.Mesh(paving,conurbation);suburb.receiveShadow=true;scene.add(suburb);
  const cityMaterial=fogged(`
    attribute vec4 bData;varying vec4 data;varying vec3 n;varying vec2 local;
    void main(){
      wp=(instanceMatrix*vec4(position,1.)).xyz;
      n=normal; data=bData; local=uv;
  `,`
    varying vec4 data;varying vec3 n;varying vec2 local;
    void main(){
      float width=abs(n.z)>.4?data.x:data.z;
      float h=data.y;
      float style=floor(data.w);
      float seed=fract(data.w);
      bool glass=style==1.;
      float floors=max(2.,floor(h/(glass?.692:.615)+.5));
      float cols=max(4.,floor(width/(glass?.479:.689)+.5));
      vec2 p=local*vec2(cols,floors);
      float k=rand2(floor(p)+floor(seed*106.));
      float k2=rand2(floor(p*vec2(.28,1.))+floor(seed*421.));
      float shadow=.26+.52*max(0.,dot(n,normalize(vec3(-.78,.63,.23))))+.29*abs(n.x);
      vec3 brick=mix(vec3(.57,.493,.429),vec3(.562,.596,.62),seed);
      if(style==2.)brick=mix(vec3(.37,.24,.163),vec3(.57,.59,.579),seed);
      vec3 mullion=mix(brick,vec3(.071,.12,.14),glass?.76:.05)*shadow;
      vec3 v=normalize(cameraPosition-wp);
      vec3 rd=reflect(-v,n);
      float fres=pow(max(0.,1.-abs(dot(v,n))),3.);
      float spec=pow(max(0.,dot(rd,normalize(vec3(-.784,.23,.577)))),18.);
      vec3 pane=skyColor(rd)*vec3(.35,.50,.66)*mix(.50,1.24,seed)*(.19+.39*k+.46*fres);
      pane+=spec*(.18+weather.y*.6)*vec3(.98,.63,.33);
      float crossbar=stripe(p.y-.055,glass?.072:.223);
      float vertical=stripe(p.x,glass?.057:.173);
      float glassAmount=(1.-crossbar)*(1.-vertical);
      float horizontalBand=stripe(p.y-.05,glass?.03:.055);
      vec3 color=mix(mullion*(1.-.116*horizontalBand),pane,glassAmount);
      float stairs=1.-smoothstep(.033,.16,abs(fract(p.x/6.)-.5));
      if(!glass)color*=1.-.36*stairs;
      float balcony=stripe(p.y-.295,.026);
      if(!glass)color+=balcony*vec3(.054,.046,.035);
      if(h>7.&&glass)color*=1.-.37*stripe(p.y/7.,.072);
      float ledge=1.-smoothstep(.01,.12,abs(p.y-floors+.067));
      if(n.y>.6){
        vec2 roof=abs(local-.5)*2.;
        float lip=smoothstep(.906,.952,max(roof.x,roof.y));
        vec2 plant=abs(local-vec2(.32+.26*seed,.46));
        float hvac=1.-smoothstep(1.,1.07,max(plant.x*5.,plant.y*8.));
        color=mix(vec3(.147,.162,.176),vec3(.329,.287,.231),seed)*(.78+.32*k2);
        color+=.115*lip+hvac*(.13+.079*stripe(local.x*17.,.19));
      }
      color*=1.-.32*weather.z;
      color=mix(color,vec3(.77,.84,.92),weather.w*clamp((n.y>.65?1.:balcony*.4),0.,1.));
      color*=mix(vec3(1.),vec3(.38,.36,.41),weather.y);
      color*=mix(.63,1.,smoothstep(0.,1.2,wp.y));
      color+=weather.y*(ledge*(glass?.78:.19)+step(.66,k2)*(.41+.79*k)*glassAmount)*mix(vec3(1.83,.884,.29),vec3(.72,1.03,1.25),k);
    `);
  const lotGeo=new T.BoxGeometry(1,1,1);
  const lotMesh=new T.InstancedMesh(lotGeo,cityMaterial,lots.length),params=new Float32Array(lots.length*4);
  const mat=new T.Matrix4();
  lots.forEach(([a,b,w,d,h,kind],i)=>{
    lotMesh.setMatrixAt(i,mat.makeScale(w,h+.04,d).setPosition(a,(h-.04)*.5,b));
    params.set([w,h,d,kind+rand()*.92+.04],i*4);
  });
  lotGeo.setAttribute('bData',new T.InstancedBufferAttribute(params,4));
  lotMesh.castShadow=true;scene.add(lotMesh);

  // 沿海泰南北大街和津静公路铺设两条相连的明渠，另有两片小水塘。
  const canals=[[-2.30,66.425,1.97,196.85],[48,166.70,194,3.70],[35,150,6,9.45],[115,129,6,6]];
  const water=fogged(`
    varying vec2 edge;
    void main(){
      wp=(instanceMatrix*vec4(position,1.)).xyz;
      edge=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz))*(.5-abs(uv-.5));
  `,`
    varying vec2 edge;
    void main(){
      vec2 p=wp.xz;
      float t=weather.x;
      vec2 flow=vec2(1.49*t,-.815*t);
      vec2 ripple=sin(p.xy*16.+flow+sin(p.yx*21.+flow*.65))+.5*sin(p.yx*24.+flow*2.27+sin(p.xy*17.+flow));
      vec2 q=fract(p*4.4)-.5;
      float k=fract(t*1.62+rand2(floor(p*4.4)));
      float d=length(q)-.49*k;
      ripple+=weather.z*q*exp(-134.*d*d)*cos(d*86.)*3.9*(1.-k);
      vec3 norm=normalize(vec3(ripple.x*.056,1.,ripple.y*.05));
      vec3 v=normalize(cameraPosition-wp);
      vec3 rd=reflect(-v,norm);
      float fres=pow(max(0.,1.-dot(v,norm)),3.);
      float spec=pow(max(0.,dot(normalize(vec3(-.938,.39-weather.y*.276,.357)),rd)),280.);
      vec3 color=mix(vec3(.024,.074,.077),skyColor(rd)*vec3(.72,.82,.91),.295+fres*.65);
      color+=spec*vec3(1.56,1.12,.72)*(1.-weather.z-weather.w);
      color*=.58+.42*smoothstep(.0,.29,min(edge.x,edge.y));
  `);
  const stretch=new T.InstancedMesh(new T.PlaneGeometry(1,1),water,canals.length);
  canals.forEach(([a,b,w,d],i)=>{
    stretch.setMatrixAt(i,mat.makeRotationX(-Math.PI/2).scale(new T.Vector3(w,d,1)).setPosition(a,-.016,b));
    if(i<2)return;
    for(const s of [-1,1]){
      pad(a+s*(w/2+.096),b,.2,d+.4,0xc7c2b9,.026,.124);
      pad(a,b+s*(d/2+.096),w,.2,0xc7c2b9,.026,.124);
    }
  });
  scene.add(stretch);
  const westLinks=[3.18,48,72,94,115,135,161.8];
  const southLinks=[.6,96.8];
  const spans=(list,lo,hi,width,fn)=>{
    let start=lo;
    for(const mid of list){
      const r=width(mid)*.5;
      if(mid-r>start)fn(start,mid-r);
      start=mid+r;
    }
    if(start<hi)fn(start,hi);
  };
  function canalRail(fixed,lo,hi,horizontal){
    const mount=(p,y,l,h,w,col)=>horizontal?box(p,y,fixed,l,h,w,col):box(fixed,y,p,w,h,l,col);
    const len=hi-lo,center=(lo+hi)/2;
    mount(center,.029,len,.132,.14,0xaba391);
    mount(center,.35,len,.033,.043,0x516171);
    mount(center,.21,len,.025,.026,0x576573);
    const count=Math.max(1,Math.ceil(len/1.59));
    for(let i=0;i<=count;i++)mount(lo+len*i/count,.20,.054,.31,.067,0x475866);
  }
  for(const side of [-1,1]){
    spans(westLinks,-32,164.85,n=>n===161.8?4.1:2.5,(a,b)=>canalRail(-2.3+side*1.035,a,b,false));
    spans(southLinks,-49,145,()=>2.6,(a,b)=>{
      if(side<0&&a< -3.3&&b> -1.2){
        canalRail(164.8,a,-3.3,true);canalRail(164.8,-1.27,b,true);
      }else canalRail(166.7+side*1.91,a,b,true);
    });
  }
  // 小区内部的辅路。先铺辅路，再铺车行道，留出人行道和跨河的位置。
  const lane=(cross,center,low,high,width,top,col=road)=>{
    const mid=(low+high)*.5;
    if(cross)pad(mid,center,high-low,width,col,top-.048,.096);
    else pad(center,mid,width,high-low,col,top-.048,.096);
  };
  for(const [a,lo,hi,w] of [[-4.99,-38,164.8,1.68],[-38,-25,161,1.94],[-24.32,-38,113.6,1.56],[-14.19,-38,114,1.25],[18.96,94,158,1.33],[38.56,94,157,1.49],[110.02,-32,162,1.63],[123.49,-45,161,1.8],[37.16,-40,3,1.71],[75.6,-41,2,1.66]])lane(false,a,lo,hi,w,-.003);
  for(const [b,lo,hi,w] of [[-1.12,1,97,1.44],[-10.03,1,96.8,1.25],[-20.25,1,96.8,1.45],[-29.86,1,96.8,1.53],[109.58,-38,-5,1.6],[125.64,-19.75,-5,1.35],[157.65,-37,39.39,1.58],[169.83,-49,145,1.67],[101.07,3,19,1.56],[110,3,19,1.41],[117.72,3,19,1.65],[132.91,2,38.45,1.31],[148.20,3,18.91,1.19],[142,96.9,134,1.53],[60.1,96.9,124,1.56]])lane(true,b,lo,hi,w,.003);
  for(let j=0;j<10;j++)lane(true,6.75+j*10.4,-38,-5,1.46,.004);
  for(let j=0;j<15;j++)lane(true,12.61+j*9.53,97,133,1.57,.006);
  for(const b of westLinks.slice(0,-1)){
    const end=b===48?4.36:b===94?39.41:b===135?-6.94:-5.84;
    lane(true,b,b===115?-40:Math.min(-5.84,end),b===94||b===48?end:1.35,2.5,.027);
  }
  lane(true,135,-7.83,-6.57,1.87,.028,stone);
  // 林荫街角与灯杆。树冠、投影和季节变化沿用校园植被。
  const tree=(a,b,h)=>trees.push([a,b,h,rand(),rand()]);
  const bulbs=[];
  function lamp(a,b,dx,dz){
    const h=1.87+rand()*.27;
    box(a,h*.5,b,.036,h,.036,0x697885);
    box(a,.16,b,.083,.34,.083,0x414d54);
    rod([a,h-.14,b],[a+dx*.46,h+.065,b+dz*.46],.017,0x89979b);
    const tip=[a+dx*.47,h+.042,b+dz*.47];
    box(...tip,dx?.203:.087,.054,dz?.203:.087,0x343d46);
    bulbs.push([tip[0],tip[1]-.035,tip[2]]);
  }
  function avenue(cross,center,lo,hi,width,joins,crossings,y){
    const at=(q,s)=>cross?[s,center+q]:[center+q,s];
    const slab=(q,s,w,l,c,level,h)=>{const [a,b]=at(q,s);pad(a,b,cross?l:w,cross?w:l,c,level-h*.5,h)};
    const paint=(q,s,w,l,c=0xe5e3d6)=>slab(q,s,w,l,c,y+.006,.008);
    lane(cross,center,lo,hi,width,y);
    spans(joins,lo,hi,n=>n===161.8?4.2:2.74,(u,v)=>{
      const len=v-u;if(len<.28)return;
      for(const side of [-1,1]){
        paint(side*.046,(v+u)/2,.032,len,0xe0b665);
        paint(side*(width*.5-.105),(v+u)/2,.034,len);
        slab(side*(width*.5+.237),(v+u)/2,.47,len,0xc7c2b9,y+.034,.098);
        for(let q=u+.95;q<v-.13;q+=1.91)paint(side*width*.257,q,.026,.74);
        for(let q=u+1.14;q<v-.95;q+=2.57){
          const [a,b]=at(side*(width*.5+.71+rand()*.15),q);
          const nearSouthGate=Math.abs(a-60)<9.8&&b>157&&b<161;
          if(!nearSouthGate&&a>-1.3&&b<164.85&&!(a>94&&a<98&&b>159&&b<164))tree(a,b,1.14+rand()*.88);
        }
        for(let q=u+2.12;q<v-.46;q+=9.43){
          const [a,b]=at(side*(width*.5+.203),q);
          lamp(a,b,cross?0:-side,cross?-side:0);
        }
      }
    });
    for(const n of crossings)for(let q=-width/2+.16;q<width/2-.08;q+=.203)paint(q,n,.113,.795);
  }
  avenue(false,.6,-34,205,2.6,[3.18,48,72,94,115,135,161.8,169.8],[48,94,135,159.04],.042);
  avenue(false,96.8,-34,205,2.6,[3.18,21,59,96,132,161.8,169.8],[59,96,159.04],.042);
  avenue(true,3.18,-1,139,2.53,[.6,32,75.6,96.8,110],[3,32,94.1],.051);
  avenue(true,161.8,-49,143,4.1,[-38,-17,-4.99,.6,18.96,38.56,60,96.8,110],[3.36,60,94.32],.058);
  for(const [a,b,w,d] of [[60,158.77,10.64,1.97],[32,5.21,2.65,1.58],[95.03,59,1.11,2.79],[2.95,48,2.13,2.6]])pad(a,b,w,d,stone,.035,.098);
  for(let i=0;i<38;i++){
    tree(-7.058,2.33+i*2.99,1.18+rand());
    tree(108.32,6.9+i*3.88,1.13+rand());
    tree(-31.5+i*3.25,171.72,1.53+rand()*.95);
  }
  for(const s of [-1,1]){
    for(let i=0;i<8;i++){
      tree(-17+s*8.66,132+i*2.24,1.83+rand()*.63);
      tree(-17-7.55+i*2.13,140+s*8.47,1.26+rand());
    }
    for(let i=0;i<4;i++)tree(35+s*3.45,146.19+i*2.65,1.36+rand());
  }
  const lit=new T.MeshBasicMaterial({color:0xffdb99});
  const streetLights=new T.InstancedMesh(new T.BoxGeometry(.09,.032,.087),lit,bulbs.length);
  bulbs.forEach(([a,h,b],i)=>streetLights.setMatrixAt(i,mat.makeTranslation(a,h,b)));
  scene.add(streetLights);
  // 主路站亭的檐、立柱、线路图和座椅都按行人的目高布置。
  function shelter(a,b,angle,roadName){
    const move=(u,v,q)=>[a+u*Math.cos(angle)+q*Math.sin(angle),v,b-u*Math.sin(angle)+q*Math.cos(angle)];
    const panel=(u,v,q,w,h,d,c)=>box(...move(u,v,q),w,h,d,c,angle);
    const steel=0x41505a,timber=0xa77852;
    panel(0,.042,0,2.55,.16,.67,0xbcb6ac);
    panel(0,.831,0,2.61,.052,.78,0xbcb6ac);
    panel(0,.785,.38,2.61,.093,.058,0x185e58);
    plaque('天津城建大学',...move(0,.78,.414),.73,.092,angle,'#fbfff0');
    for(const s of [-1,1]){
      panel(s*1.17,.463,-.244,.062,.72,.073,steel);
      panel(s*.346,.184,-.107,.058,.116,.12,steel);
    }
    for(let k=0;k<4;k++)panel(0,.24,-.17+k*.045,1.017,.032,.038,timber);
    panel(0,.521,-.245,2.3,.402,.036,0x344d5a);
    panel(-.802,.512,-.224,.54,.365,.044,0xe0e3d8);
    panel(-.805,.662,-.198,.506,.053,.01,0x276b71);
    for(let k=0;k<3;k++){
      const y=.597-k*.097;
      panel(-.802,y,-.195,.467,.011,.01,[0x1965a0,0xc77338,0x21835c][k]);
      for(let l=0;l<5;l++)panel(-1+l*.094,y,-.187,.015,.02,.009,0x485560);
    }
    panel(.575,.468,.294,.035,.7,.035,steel);
    panel(.575,.587,.301,.277,.292,.047,0x206b71);
    plaque(roadName,...move(.575,.603,.328),.25,.05,angle,'#fffefa');
  }
  shelter(66.44,159.342,0,'津静公路');
  shelter(2.325,55.34,-Math.PI*.5,'海泰南北大街');
  for(const [a,b,name,angle] of [[4.04,159.09,'津静公路',0],[93.6,164.38,'津静公路',Math.PI],
    [2.26,42.28,'海泰南北大街',0],[95.09,56.83,'津洲花园',Math.PI/2]]){
    box(a,.449,b,.039,.975,.039,0x506272);
    box(a,.852,b,.96,.217,.051,0xe2e9e9,angle);
    box(a,.853,b,.943,.196,.057,0x1f596f,angle);
    for(const f of [-1,1])plaque(name,a+Math.sin(angle)*f*.03,.848,b+Math.cos(angle)*f*.03,.831,.142,angle+(f<0?Math.PI:0),'#fffeef');
  }
  // 东侧小店的雨棚、窗格和招牌，留出沿街通行空间。
  ['津味小馆','鲜花店','便利店','面包房','咖啡'].forEach((name,i)=>{
    const p=7.85+(i+4)*9.53;
    box(99.767,.816,p,.41,.105,3.846,[0x9c4833,0xb77971,0x247063,0x98684c,0x42443a][i]);
    box(99.85,.661,p,.14,.217,3.817,0x304450);
    plaque(name,99.773,.686,p,1.168,.201,-Math.PI*.5,'#ffdb9e');
    for(let j=-4;j<=4;j++)box(99.912,.261,p+j*.443,.074,.532,.026,0x829397);
    for(let j=-3;j<=3;j++)box(99.929,.28,p+(j+.5)*.443,.045,.512,.433,0x385766);
  });
  // 车身截面与玻璃共用一个几何体，整个路网的车流只需一次绘制。
  const body=[],paints=[];
  function quad(a,b,c,d,color,paint=0) {
    const tint=new T.Color(color);
    for(const v of [a,b,c,c,d,a]){
      body.push(...v);paints.push(tint.r,tint.g,tint.b,paint);
    }
  }
  const profile=[
    [-.493,.182,.167],[-.444,.199,.198],[-.293,.207,.207],[-.148,.309,.153],
    [.082,.311,.152],[.251,.194,.203],[.446,.172,.197],[.495,.148,.165]
  ];
  const shell=profile.map(([d,h,w])=>[[-.84*w,.058,d],[-w,.108,d],[-w,h-.021,d],[-w*.92,h,d],[w*.92,h,d],[w,h-.021,d],[w,.108,d],[.84*w,.058,d]]);
  for(let j=1;j<shell.length;j++){
    const a=shell[j-1],b=shell[j];
    for(let k=0;k<8;k++){
      const m=(k+1)%8,windowFace=(j===3||j===5)&&k===3;
      quad(a[k],a[m],b[m],b[k],windowFace?0x365262:k===0||k>5?0x22272b:0xffffff,windowFace||k===0||k>5?0:1);
    }
  }
  for(const sign of [-1,1]){
    const end=sign<0?shell[0]:shell[7],d=sign<0?-.496:.498;
    quad(end[0],end[3],end[4],end[7],0xffffff,1);
    const plate=(x,y,w,h,col,isLight)=>quad([x-w,y-h,d],[x+w,y-h,d],[x+w,y+h,d],[x-w,y+h,d],col,isLight?2:0);
    plate(0,.097,.056,.019,0x153b71,false);
    plate(-.122,.132,.041,.015,sign>0?0xc9e5f4:0x9e1b13,true);
    plate(.122,.132,.041,.015,sign>0?0xc9e5f4:0x9e1b13,true);
    const edge=(y,z)=>[sign*(.216-(y-.208)*.53),y,z];
    quad(edge(.217,-.251),edge(.289,-.135),edge(.289,-.048),edge(.217,-.048),0x30414c);
    quad(edge(.217,-.027),edge(.289,-.027),edge(.289,.072),edge(.217,.187),0x334955);
    for(const hub of [-.309,.308]){
      const ring=(angle,w,r)=>[sign*w,.071+Math.cos(angle)*r,hub+Math.sin(angle)*r];
      for(let j=0;j<10;j++){
        const a=j*TAU/10,b=(j+1)*TAU/10;
        quad(ring(a,.147,.071),ring(a,.215,.071),ring(b,.215,.071),ring(b,.147,.071),0x212229);
        quad(ring(a,.215,.071),ring(a,.219,.042),ring(b,.219,.042),ring(b,.215,.071),0x14181b);
        quad(ring(a,.219,.042),ring(0,.217,0),ring(b,.219,.042),ring(a,.219,.042),j%2?0xa4adb1:0x777f84);
      }
    }
  }
  quad([-.184,.006,-.462],[.184,.006,-.462],[.184,.006,.444],[-.184,.006,.444],0x252629);
  const carGeo=new T.BufferGeometry();
  carGeo.setAttribute('position',new T.Float32BufferAttribute(body,3));
  carGeo.setAttribute('paint',new T.Float32BufferAttribute(paints,4));carGeo.computeVertexNormals();
  const carMaterial=fogged(
    'attribute vec4 paint;varying vec4 paintColor;varying vec3 worldNormal;void main(){'+
    'wp=(instanceMatrix*vec4(position,1.)).xyz;worldNormal=mat3(instanceMatrix)*normal;'+
    'paintColor=vec4(paint.a==1.?instanceColor:paint.rgb,paint.a);',
    'varying vec4 paintColor;varying vec3 worldNormal;void main(){'+
    'vec3 n=normalize(worldNormal);vec3 v=normalize(cameraPosition-wp);if(dot(n,v)<0.)n=-n;'+
    'vec3 color=paintColor.rgb*(.31+.56*max(0.,dot(n,vec3(-.774,.458,.37))));'+
    'if(paintColor.a<1.5){color+=skyColor(reflect(-v,n))*(.04+.22*pow(1.-max(0.,dot(v,n)),3.));'+
    'color=mix(color,vec3(.68,.74,.81),smoothstep(.75,1.,n.y)*weather.w);'+
    'color*=1.-.52*weather.y-.32*weather.z;}else color+=paintColor.rgb*(weather.y*2.7+weather.z*.97);'
  );
  // 右侧行车，沿四个圆角街口连接海泰南北大街和津静公路。
  function circuit(sign) {
    const ax=.6+sign*.91,az=3.18+sign*.89,bx=96.8-sign*.91,bz=161.8-sign*1.38;
    const radius=sign===1?.62:2.18,arc=Math.PI*radius*.5;
    const legs=[
      [ax+radius,az,1,0,bx-ax-2*radius,.051],
      [bx,az+radius,0,1,bz-az-2*radius,.042],
      [bx-radius,bz,-1,0,bx-ax-2*radius,.058],
      [ax,bz-radius,0,-1,bz-az-2*radius,.042]
    ];
    const length=legs.reduce((sum,s)=>sum+s[4]+arc,0);
    return {length,sign,place(matrix,dist){
      let u=(dist%length+length)%length;
      for(let k=0;k<4;k++){
        const [x,z,dx,dz,len,h]=legs[k];
        if(u>len+arc){u-=len+arc;continue}
        const a=Math.max(u-len,0)/radius;
        const flat=Math.min(u,len)+radius*Math.sin(a),bend=radius*(1-Math.cos(a));
        const y=(k===1||k===3)&&Math.max(u-len,-u)>-.77?Math.max(h,u>len*.5?legs[(k+1)%4][5]:legs[k-1][5]):h;
        return matrix.makeRotationY(Math.atan2(dx,dz)-a+(sign<0?Math.PI:0))
          .setPosition(x+dx*flat-dz*bend,y+.006,z+dz*flat+dx*bend);
      }
    }};
  }
  const routes=[circuit(1),circuit(-1)],perLane=19,slots=[];
  for(const [x,z,n] of [[-22.3,152.2,7],[-11.6,124,8],[7.44,141.12,10],[25,148,9],[43.23,158.1,9],[115.2,58.5,8]]){
    const padWidth=n*.623+.164;
    pad(x,z,padWidth,1.71,road,-.029,.08);
    for(let i=0;i<=n;i++)pad(x+(i-n*.5)*.623,z,.016,1.27,0xe5e3d6,.017,.008);
    for(let i=0;i<n;i++)if(rand()>.29)slots.push([x+(i+.5-n*.5)*.623,z,rand()>.4?0:Math.PI]);
  }
  const fleet=new T.InstancedMesh(carGeo,carMaterial,2*perLane+slots.length),offsets=[];
  const swatches=[0xc4c9ca,0x2e353b,0x416381,0x686e74,0x96514b,0xeeebe2,0xf5f6ef,0x274048,0x3d4552,0xe1e1dc];
  for(let i=0;i<fleet.count;i++){
    fleet.setColorAt(i,new T.Color(swatches[Math.floor(rand()*swatches.length)]));
    offsets.push(Math.floor(i/2)+rand()*.66);
    if(i>=2*perLane){
      const [x,z,a]=slots[i-2*perLane];fleet.setMatrixAt(i,mat.makeRotationY(a).setPosition(x,.02,z));
    }
  }
  fleet.instanceMatrix.setUsage(T.DynamicDrawUsage);fleet.frustumCulled=false;
  scene.add(fleet);
  return {x,z,update(t,sunset,rain,snow){
    for(let i=0;i<2*perLane;i++){
      const road=routes[i%2];
      fleet.setMatrixAt(i,road.place(mat,offsets[i]*road.length/perLane+road.sign*t*(i%2?2.134:2.381)));
    }
    fleet.instanceMatrix.needsUpdate=true;
    climate.set(t,sunset,rain,snow);
    lit.color.setRGB(.34+3.32*sunset+.34*rain,.36+1.47*sunset+.31*rain,.38+.35*sunset+.26*rain);
  }};
})();
