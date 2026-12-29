// 新操场与西门球台通道共用同一套围网。横杆参与碰撞，网眼只负责显示。
{
 const post = 0x174844, rail = 0x195b4e, low = .205, high = 1.422, top = 1.448
 const points = [], uv = [], indices = [], posts = new Set()
 function upright(x,z){
   const key = x.toFixed(3)+','+z.toFixed(3)
   if(posts.has(key))return
   posts.add(key)
   box(x,top/2,z,.046,top,.046,post)
   box(x,.092,z,.082,.184,.082,0x77817c)
   box(x,top-.01,z,.055,.02,.055,post)
 }
 function panel(x,z,X,Z,signs=false,leaf=false){
   const length = Math.hypot(X-x,Z-z), count = Math.ceil(length/1.52)
   const angle = Math.atan2(z-Z,X-x)
   for(let i=0;i<=count;i++){
     const a=x+(X-x)*i/count,b=z+(Z-z)*i/count
     if(leaf)box(a,(low+high)/2,b,.032,high-low+.03,.032,rail)
     else upright(a,b)
     if(signs && i%4===2)box(a,.72,b,1.09,.669,.053,0x268aab,angle)
   }
   // terrain.js 通过底杆的颜色和标高识别整面网的碰撞范围。
   for(const y of [low,.797,high])beam(x,z,X,Z,y,.029,.029,rail)
   // 风雨操场的草面比新操场低，实心基座衔接围网底杆，门洞处不砌石。
   if(x>70&&!leaf)beam(x,z,X,Z,.096,.083,.192,0x9c9b8c)
   const base = points.length/3, repeat = Math.round(length*12)
   points.push(x,low,z, X,low,Z, X,high,Z, x,high,z)
   uv.push(0,0, repeat,0, repeat,15, 0,15)
   indices.push(base,base+1,base+2, base,base+2,base+3)
 }
 panel(7.05,19.8,29.04,19.8,true)
 panel(29.04,19.8,29.04,46.29,true)
 panel(29.04,46.29,7.22,46.29,true)

 // 球台边上只保留一道围网。门扇向场内开启，行人从围网外直行。
 panel(7.22,42.47,7.22,44.88)
 panel(7.22,45.66,7.22,46.29)
 panel(7.26,44.88,7.965,44.88,false,true)
 for(const y of [.325,.815,1.312])box(7.242,y,44.896,.055,.075,.025,0x8a9890)
 box(7.906,.487,44.91,.092,.05,.038,0xbabeb7)
 apron(6.984,44.73,.392,4.48,.211)
 apron(7.387,45.27,.423,.735,.201)

 // 风雨操场的围网与新操场共用立柱、网片和横杆。西北门朝校道，南门接校医务室旁的小径。
 const left=75.62,right=90.37,north=88.86,south=114.56
 panel(left,north,right,north,true)
 panel(right,north,right,south,true)
 panel(right,south,78.84,south,true)
 panel(77.6,south,left,south)
 panel(left,north,left,89.35)
 panel(left,90.59,left,south,true)
 box(75.24,.0685,89.97,2.68,.137,1.156,0xd9d4c8)
 box(78.22,.0675,115.345,1.14,.135,2.94,0xd9d4c8)
 for(const z of [89.35,90.59])panel(left,z,left+.88,z,false,true)
 for(const x of [77.6,78.84])panel(x,south,x,south-.88,false,true)

 // 全部网片共享一张循环纹理和一个网格，远看网眼随距离变淡。
 const wire = sheet(64)
 wire.strokeStyle='#134f44'
 wire.lineWidth=3.4
 wire.beginPath()
 wire.moveTo(0,32);wire.lineTo(32,0);wire.lineTo(64,32);wire.lineTo(32,64)
 wire.closePath();wire.stroke()
 const map=atlas(wire)
 map.colorSpace=T.SRGBColorSpace
 const mesh=new T.BufferGeometry()
 mesh.setAttribute('position',new T.Float32BufferAttribute(points,3))
 mesh.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 mesh.setIndex(indices)
 const material=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,depthWrite:false,opacity:.92})
 material.forceSinglePass=true
 scene.add(new T.Mesh(mesh,material))
}
