// 北向上。用同一批岸线坐标生成水面、岸坡、步道、雨滴判定和小地图。
const lakePlan=(()=>{
 const cx=60,cz=62.2,tau=2*pi,depth=-.751
 function loop(points,n){
   return new T.CatmullRomCurve3(points.map(([x,z])=>new V(x,0,z)),true)
     .getPoints(n).slice(0,-1).map(p=>[p.x,p.z])
 }
 const line=loop([[60,56.32],[56.34,54.81],[54.25,54.83],[52.95,55.98],[52.83,58.6],
   [53.48,60.85],[54.56,63.37],[54.75,67.42],[56.15,69.13],[59.77,70.14],
   [64.35,69.44],[66.74,68.11],[67.34,66.03],[66.42,61.75],[67.32,57.89],
   [66.99,55.9],[65.32,54.66],[63.73,54.77]],360)
 const island=loop([[54.84,58.54],[55.45,57.87],[57.42,57.91],[58.18,58.61],[57.48,60.94],
   [57.09,62.54],[56.37,62.46],[55.95,60.77]],96)
 function polygon(points){
   return points.map(([x,z])=>new T.Vector2(x-cx,cz-z))
 }
 const water=new T.Shape(polygon(line))
 water.holes.push(new T.Path(polygon(island)))
 const surface=solid(new T.ShapeGeometry(water),0x277a89,cx,depth,cz)
 surface.rotation.x=-pi/2;surface.castShadow=false;waters.push(surface)
 const points=line.map(([x,z])=>[(Math.atan2(z-cz,x-cx)+tau)%tau,Math.hypot(x-cx,z-cz)]).sort((a,b)=>a[0]-b[0])
 const last=points[points.length-1]
 points.push([points[0][0]+tau,points[0][1]])
 points.unshift([last[0]-tau,last[1]])
 function radius(t){
   const a=(t+tau)%tau
   let l=0,r=points.length-1
   while(r>l+1){const m=(r+l)>>1;if(points[m][0]>a)r=m;else l=m}
   const [b,u]=points[l],[c,v]=points[r]
   return Math.sin(c-b)/(Math.sin(c-a)/u+Math.sin(a-b)/v)
 }
 const half=2.2,front=x=>56.7-.086*(x-cx)**2
 const onDeck=(x,z)=>z>=53&&Math.abs(x-cx)<=half&&z<=front(x)
 const onIsland=(x,z)=>{
   if(x<54||x>59||z<57||z>63)return false
   let inside=false
   for(let i=0,j=island.length-1;i<island.length;j=i++){
     const [a,b]=island[i],[u,v]=island[j]
     if(b>z!==v>z&&x<(u-a)*(z-b)/(v-b)+a)inside=!inside
   }
   return inside
 }
 // 岸坡在平台的两道直边处逐三角形裁断，切口藏在实心石墙内。
 const vertices=[],colors=[],indices=[]
 function triangle(a,b,c){
   function add(poly){
     const k=vertices.length/3
     for(const [x,y,z,r,g,b] of poly){vertices.push(x,y,z);colors.push(r,g,b)}
     for(let i=2;i<poly.length;i++)indices.push(k,k+i-1,k+i)
   }
   if(Math.min(a[2],b[2],c[2])>57||Math.max(a[0],b[0],c[0])<=57.8||Math.min(a[0],b[0],c[0])>=62.2)return add([a,b,c])
   for(const sign of [-1,1]){
     const edge=cx+sign*half,out=[]
     let p=c
     for(const q of [a,b,c]){
       const start=(p[0]-edge)*sign>=0,end=(q[0]-edge)*sign>=0
       if(start!==end){
         const t=(edge-p[0])/(q[0]-p[0])
         out.push(p.map((f,j)=>f+t*(q[j]-f)))
       }
       if(end)out.push(q)
       p=q
     }
     if(out.length>2)add(out)
   }
 }
 function ring(rows){
   for(let i=0;i<rows.length;i++){
     const a=rows[i],b=rows[(i+1)%rows.length]
     for(let k=1;k<a.length;k++){
       triangle(a[k-1],b[k-1],b[k]);triangle(a[k-1],b[k],a[k])
     }
   }
 }
 const point=(x,y,z,c)=>[x,y,z,...new T.Color(c).toArray()]
 const angles=points.slice(1,-1).map(p=>p[0])
 for(const dx of [-9,9])for(const dz of [-9.2,9.8])angles.push((Math.atan2(dz,dx)+tau)%tau)
 ring(angles.sort((a,b)=>a-b).map((a,i)=>{
   const X=Math.cos(a),Z=Math.sin(a),r=radius(a)
   const end=Math.min(9/Math.abs(X),(Z<0?9.2:9.8)/Math.abs(Z))
   if(i%3===0){
     const x=cx+r*X,z=cz+r*Z
     if(z>57.21||Math.abs(x-cx)>2.5){
       for(let j=0;j<4;j++){
         const delta=rand()*.43-.036,w=.09+.146*rand()
         bankStones.push([x+X*delta+Z*j*.079,-.592,z+Z*delta-X*j*.079,w,.078+rand()*.171,w*1.12,0x867866,rand()*pi])
       }
       if(i%9===0)bankPlants.push([x+.94*X,-.061,z+.94*Z,.249,.164,.237])
       if(i%15===0&&end-r>1.96&&z>56.6)plant(x+1.91*X,z+1.91*Z,1.53+rand()*.94,.34,.042)
     }
   }
   return [[-.18,-.81,0x63594a],[0,depth,0x756859],[.25,-.51,0x827663],[.79,-.159,0x879044],
     [1.1,-.045,0x809440],[1.16,-.025,0xd5c6ad],[1.66,-.015,0xd5c6ad],[1.73,-.008,0x839742],[end-r,0,grass]]
    .map(([b,y,c])=>point(cx+(r+b)*X,y,cz+(r+b)*Z,c))
 }))
 // 岛的边坡向水下延伸，岛心覆土，留出向南的细长岛尾。
 const center=[56.61,59.63]
 ring(island.slice().reverse().map(([x,z],i)=>{
   if(i%2===0)bankStones.push([x,-.622,z,.152,.284,.14,0x867866,i])
   if(i%4===0)bankPlants.push([center[0]+.71*(x-center[0]),-.145,center[1]+.71*(z-center[1]),.242,.251,.244])
   return [[1.07,-.844,0x715d50],[1,depth,0x87796a],[.892,-.394,0x818451],[.71,-.122,0x739448],[.5,.02,grass],[0,.04,0x8caa50]]
     .map(([s,y,c])=>point(center[0]+s*(x-center[0]),y,center[1]+s*(z-center[1]),c))
 }))
 for(const [x,z,h,u] of [[55.94,58.82,1.39,.4],[57.22,58.93,1.74,.27],[56.68,60.7,1.17,.64]])plant(x,z,h,u,.041)
 const bank=new T.BufferGeometry()
 bank.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 bank.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 bank.setIndex(indices);bank.computeVertexNormals()
 const bankMesh=solid(bank,white,0,0,0,true)
 bankMesh.castShadow=false;bankMesh.material.vertexColors=true
 bankMesh.material.onBeforeCompile=sh=>{
   sh.uniforms.lawnNoise={value:grain};sh.uniforms.lawnAO={value:groundAO}
   sh.vertexShader='varying vec3 shore;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n shore=position;')
   sh.fragmentShader='varying vec3 shore; uniform sampler2D lawnNoise,lawnAO;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 pBank=shore.xz;
    float fineGrass=texture2D(lawnNoise,pBank*.088).r-.5;
    float broadGrass=texture2D(lawnNoise,pBank*.017).g-.5;
    float grassMix=1.-smoothstep(.25,.75,diffuseColor.b);
    diffuseColor.rgb*=mix(vec3(.97+.18*broadGrass+.17*fineGrass),vec3(.78,.9,.82)*(.94+.6*fineGrass+.48*broadGrass),grassMix);
    diffuseColor.rgb*=.32+.68*texture2D(lawnAO,pBank/vec2(100.,160.)).r;
   `)
 }
 const deck=new T.Shape()
 deck.moveTo(-half,0);deck.lineTo(half,0)
 const rim=[[57.8,53],[57.8,53.81],[57.8,54.63],[57.8,55.44]]
 for(let i=0;i<=24;i++){
   const d=half-i*half/12
   deck.lineTo(d,53-front(cx+d))
   rim.push([cx-d,front(cx-d)])
 }
 rim.push([62.2,55.44],[62.2,54.63],[62.2,53.81],[62.2,53])
 const base=solid(new T.ExtrudeGeometry(deck,{depth:.4,bevelEnabled:false}),0xd5cdbf,60,-.88,53,true)
 base.rotation.x=-pi/2
 // 石材表面保留细颗粒，消除长三角面在水边的亮暗色差。
 base.material.roughness=.93
 base.material.onBeforeCompile=sh=>{
   sh.uniforms.pierGrain={value:grain}
   sh.fragmentShader='uniform sampler2D pierGrain;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     vec2 slabUV=worldCoord.xz;
     diffuseColor.rgb*=.94+.16*(texture2D(pierGrain,slabUV*.17).r-.5)+.23*(texture2D(pierGrain,slabUV*.74).g-.5);
   `)
 }
 for(const s of [-1,1]){
   const x=cx+s*half
   box(x+s*.051,-.408,53.902,.144,.882,1.82,0xb4a99a)
   box(x+s*.051,.044,53.902,.156,.049,1.82,0xe1d5be)
   for(let i=0;i<4;i++){
     const h=.028-.125*(i+1)
     box(x+s*.051,(h-.83)/2,54.912+i*.2,.144,.83+h,.2,0xb4a99a)
   }
 }
 for(let i=0;i<rim.length;i++){
   const [x,z]=rim[i]
   if(i>=3&&i<=29&&(i<5||i>27||i%3===1))rod([x,-.48,z],[x,-.225,z],.02,0x48534f)
   if(i<4||i>29)continue
   const [u,v]=rim[i-1]
   beam(u,v,x,z,-.515,.113,.105,0xc1b69e)
   for(const h of [-.225,-.312,-.39]){
     const r=h===-.225?.016:.01
     if(i===4)rod([u,h,54.74],[u,h,v],r,0x59645f)
     if(i===29)rod([x,h,z],[x,h,54.74],r,0x59645f)
     rod([u,h,v],[x,h,z],r,0x59645f)
   }
 }
 for(let j=-4;j<=4;j++){
   const x=cx+j*.44,d=front(x)-53
   box(x,-.478,53+d*.5,.009,.005,d,0xb2a693)
 }
 for(let j=0;j<9;j++){
   const z=53+j*.44,w=2*Math.min(half,Math.sqrt((56.7-z)/.086))
   box(cx,-.478,z,w,.005,.009,j===0?0x957b5b:0xb2a693)
 }
 return {line,island,radius,onDeck,onIsland}
})()
