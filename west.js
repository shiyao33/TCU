// West gate: keep the road at .140, raised forecourt at .185. One world unit ~4.5 m.
const westCourt=(()=>{
 const pavement=.185,bedZ=50.80,top=.467,bedWidth=1.19;
 const gapEnds=[[7.98,10.68],[11.96,18.16],[19.44,22.68],[23.93,27.01],[28.29,31.14]];
 let state=25719;
 const rnd=()=>((state=state*16807%2147483647)/2147483647);
 const decor=[],leafMat=new T.MeshStandardMaterial({side:T.DoubleSide,roughness:.85,vertexColors:true});
 const time={value:0},snow={value:0};
 leafMat.onBeforeCompile=sh=>{
   sh.uniforms.htime=time;sh.uniforms.hsnow=snow;
   sh.vertexShader='uniform float htime;varying float elevation;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   elevation=position.y;
   transformed.x+=.0024*smoothstep(.36,.47,position.y)*sin(22.*position.z+position.x*6.+htime*2.);
   `);
   sh.fragmentShader='uniform float hsnow;varying float elevation;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,vec3(.65,.74,.82),hsnow*smoothstep(.43,.48,elevation));
   #include <opaque_fragment>`);
 };
 const dark=0x304726;
 // Boxwood beds. Flat trimmed cores support a separate, close-range layer of leaves.
 function hedge(x,length,d){
   box(x,.224,bedZ,length+.044,.079,d+.045,0xaaa69c);
   box(x,.356,bedZ,length,.222,d,dark);
   const pos=[],norm=[],color=[],idx=[];
   function leaf(a,y,b,angle,light){
     const u=Math.cos(angle),v=Math.sin(angle),l=.011+.019*rnd(),w=l*(.24+.16*rnd()),dy=l*(rnd()-.26);
     const m=pos.length/3;
     const shade=light*(.42+rnd()*.98),c=new T.Color([0x587632,0x78933f,0x3d622b,0x96a949,0x425f21][Math.floor(rnd()*5)]).multiplyScalar(shade);
     for(const [k,j,h] of [[0,0,0],[.43,1,0],[.53,0,.25],[.43,-1,0],[1,0,.18]]){
       pos.push(a+u*l*k-v*j*w,y+dy*k+h*w,b+v*l*k+u*j*w);
       const n=new V(-u*dy/l-v*j*.46,1,-v*dy/l+u*j*.46).normalize();
       norm.push(n.x,n.y,n.z);color.push(c.r,c.g,c.b);
     }
     for(const v of [0,1,2,0,2,3,1,4,2,2,4,3])idx.push(m+v);
   }
   for(let i=0;i<length*d*1680;i++)leaf(x+(rnd()-.5)*length,top+rnd()*.01,bedZ+(rnd()-.5)*d,rnd()*pi*2,1);
   for(const sign of [-1,1])for(let i=0;i<995;i++){
      const t=rnd(),a=x+(rnd()-.5)*length,b=bedZ+(rnd()-.5)*d;
      leaf(a,.241+t*.225,bedZ+sign*(d*.5+rnd()*.012),sign*pi/2+rnd()*2-1,.23+.65*t);
      leaf(x+sign*(length*.5+rnd()*.012),.241+t*.225,b,(sign<0?pi:0)+rnd()*2-1,.23+.65*t);
   }
   const g=new T.BufferGeometry();
   for(const [k,v] of [['position',pos],['normal',norm],['color',color]])g.setAttribute(k,new T.Float32BufferAttribute(v,3));
   g.setIndex(idx);const m=new T.Mesh(g,leafMat);m.receiveShadow=true;scene.add(m);decor.push([m,x])
 }
 box(19.52,.123,50.823,23.7,.124,3.946,0xc7c2b9);
 for(let i=0;i<36;i++){
   let x=7.67+(i+.5)*.653;
   box(x,.163,48.864,.65,.047,.077,i%3?0xb3b1aa:0xc2bfb4);
   box(x,.187,48.892,.648,.002,.007,0x756e61);
 }
 for(const [l,h] of gapEnds){
   const size=(h-l-.08*3)/4;
   for(let j=0;j<4;j++)hedge(l+size*.5+j*(size+.08),size,bedWidth)
 }
 // Dormitory doors face the walk. Keep a straight, unobstructed approach at each break.
 for(const x of quarter.gateDoors){
   box(x,.498,52.752,1.16,.641,.147,0x4c5051);
   for(const s of [-1,1]){
     box(x+s*.495,.5,52.648,.173,.654,.156,0xd7d2c3);
     box(x+s*.2,.476,52.67,.376,.546,.04,glass);
     box(x+s*.046,.476,52.642,.014,.17,.021,0xcabf9e);
     box(x+s*.51,.573,52.562,.058,.155,.025,0xffedbe);
   }
   box(x,.839,52.553,1.431,.092,.553,0x535959);
   box(x,.819,52.268,1.405,.018,.016,0xdbcfb6);
   box(x,.71,52.64,.75,.012,.041,0xc5c7bf);
   box(x,.186,50.825,.91,.004,3.60,0xd9d4c8)
 }
 // Narrow drains immediately below the riser.
 for(let a=8.25;a<31.32;a+=3.24){
   box(a,.14,48.747,.263,.008,.119,0x393a37);
   for(let j=-7;j<=7;j++)box(a+.017*j,.145,48.747,.008,.004,.112,0x797974)
 }
 return (t,w)=>{time.value=t;snow.value=w;for(const [m,x] of decor)m.visible=Math.hypot(cam.position.x-x,cam.position.y,cam.position.z-bedZ)<9};
})();
