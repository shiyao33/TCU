const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require('fs')
;(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-proxy-server']})
 try{
 const p=await b.newPage({viewport:{width:830,height:520}})
 p.on('pageerror',e=>{console.log(e);process.exitCode=1})
 const file=process.env.ROAM||path.join(__dirname,fs.existsSync(path.join(__dirname,'roam.html'))?'roam.html':'城建漫游.html')
 await p.goto(pathToFileURL(path.resolve(file)).href+'#test',{timeout:120000})
 await p.waitForFunction(()=>!document.querySelector('#boot'),null,{timeout:120000,polling:350})
 const r=await p.evaluate(()=>{
 const out=[], {west,east,hall,rows,branch}=quarter
 let checks=0
 function verify(ok,...info){checks++;if(!ok)out.push(info)}
 function walk(label,x,z,...go){
    let pos=terrain.spawn(x,z)
    for(const [a,b] of [[x,z],...go]){
      pos=terrain.step(pos,a-pos.x,b-pos.z)
      const ok=Math.hypot(pos.x-a,pos.z-b)<.037
      verify(ok,label,'from',x,z,'to',a,b,'actual',...[pos.x,pos.z,pos.y].map(v=>+v.toFixed(3)))
      if(!ok)break
    }
    return pos
 }
 for(const [name,x,z,d] of [['west',west,48,89.21],['east',east,48,87.4],['branch',branch,70,89.21]]){
   for(const delta of [0,-.32,.32]){
     walk(name,x+delta,z,[x+delta,d],[x+delta,z])
   }
   for(let v=z;v<d;v+=.16){
     const y=terrain.groundAt(x,v)
     if(y<.1||y>.19){out.push([name,'road surface',x,v,y]);break}
   }
 }
 walk('south cross',west,68.77,[east,68.77])
 walk('north court',west,49.64,[east,49.64])
 walk('lake connection',east,58.4,[47.5,58.4])
 for(const z of [70,87])walk('street',6.9,z,[47.5,z])
 for(const z of [76.443,rows[1]-2.138])walk('court',10.079,z,[37.91,z],[10.079,z])
 for(const z of rows)for(const x of [11.57,20.82,27.76,36.08])walk('dorm',west,z-2.74,[x,z-2.74],[x,z-1.765])
 for(const s of [-1,1])for(const k of [-1,1]){
   const upper=walk('dining steps',hall+s*5.2,60,[hall+s*3.6,60])
   verify(upper.y>.45,'upper landing height',s,upper)
   const door=walk('gallery',hall+s*5.2,60,[hall+s*3.6,60],[hall+s*3.6,60+k*5.56])
   verify(Math.abs(door.y-upper.y)<.001,'level doorway',s,k,door)
   for(let i=0;i<28;i++)verify(Math.abs(terrain.groundAt(hall+s*3.6,60+k*(1.79+.14*i))-upper.y)<.001,'gallery height',s,k,i)
   walk('gallery reverse',hall+s*3.6,60+k*5.56,[hall+s*3.6,60],[hall+s*5.2,60])
 }
 walk('north stairs',hall,49.2,[hall,52.82])
 walk('hot water',46.11,109.2,[46.11,107.41]);walk('south taps',hall-.985,69.1,[hall-.985,67.56])
 walk('baths',53.8,105,[52.34,105])
 walk('west gate',2.24,50.38,[7.72,50.38])
 walk('sports gate',5.5,45.38,[8.37,45.38],[5.5,45.38])
 verify(terrain.step(terrain.spawn(6.8,45.91),1,0).x<7.22,'solid fence')
 verify(terrain.step(terrain.spawn(7.69,45.75),0,1).z<46.29,'south corner fence')
 walk('gate turn toward west road',6.83,45.26,[6.83,46.88])
 walk('clear sidewalk',6.433,42.8,[6.433,46.88],[6.433,42.8])
 verify(terrain.groundAt(5.91,45.25)<.16,'no pavement in traffic lane')
 for(const offset of [-.49,0,.49]){
   walk('gym road',5.35,18.52+offset,[31.5,18.52+offset],[5.35,18.52+offset])
 }
 for(const z of [49.5,53,60,66,69]){
   verify(!groups[0].some(([x,,a,w,,d,c])=>c===road&&Math.abs(x-east)<w/2&&Math.abs(z-a)<d/2),'stone path',z)
 }
 const fence=groups[0].filter(([x,y,z,w,h,d,c])=>c===0x174844&&h>1&&x>75&&x<91&&z>88&&z<115)
 verify(fence.length>=50&&fence.every(([,y,,w,h])=>Math.abs(y+h/2-1.448)<.001),'east fence height',fence.length)
 walk('west entry',72.9,89.97,[76.5,89.97],[72.9,89.97])
 walk('south entry',78.22,116.61,[78.22,113.11],[78.22,116.61])
 for(const [x,z,dx,dz] of [[75,100,1.5,0],[91,100,-1.5,0],[83,88.26,0,1.31],[81,115.3,0,-1.4]]){
   const p=terrain.step(terrain.spawn(x,z),dx,dz)
   verify(Math.hypot(p.x-x,p.z-z)<.89,'wind field fence',x,z,p)
 }
 walk('west road',5.35,8.8,[5.35,88.6],[5.35,8.8])
 for(const x of [4.29,6.45])walk('west sidewalk',x,53.18,[x,88.74],[x,53.18])
 for(const z of [45.62,50.38])walk('west opening',2.05,z,[5.35,z])
 const path=Array.from({length:211},(_,i)=>{
   const a=-1.26+5.66*i/210,r=lakePlan.radius(a)+1.406
   return [60+r*Math.cos(a),62.2+r*Math.sin(a)]
 })
 walk('bank',...path[0],...path.slice(1))
 walk('north road',25,7.5,[41,7.5])
 for(const x of [4.31,6.43])verify(terrain.groundAt(x,60)>.2,'both sidewalks',x)
 for(const x of [60,53.99,66.01])walk('plaza steps',x,39.8,[x,46.1],[x,39.8])
 walk('promenade',60,38,[60,56.42],[60,38])
 for(const s of [-1,1]){
   const x=60+s*3.43
   walk('shore return',x,48.42,[x,53.61],[x,48.42])
   walk('north gate',32+s*.13,4.2,[32+s*.13,8.32])
 }
 walk('side walk' ,47.6,47.94,[73,47.94],[47.6,47.94])
 for(const s of [-1,1])walk('B/C doors',60+s*6.023,26.15,[60+s*6.023,22.15],[60+s*6.524,22.15])
 verify(!terrain.isLake(56.39,59.34)&&terrain.isLake(60,62.2),'island')
 verify(lane(60)>lane(49)+2,'south curve')
 verify(terrain.step(terrain.spawn(60,55.92),0,2).z<56.7,'deck rail')
 const heights=groups[0].filter(([x,y,z,w,h,d,c])=>c===0x174844&&h>1&&z<47)
 const side=heights.filter(([x,y,z])=>x<7.3&&z>42)
 verify(side.length>=4&&side.every(([x])=>x>=7.21)&&heights.length>45&&heights.every(([,y,,w,h])=>Math.abs(y+h/2-1.448)<1e-4),'post heights')
 for(const x of quarter.gateDoors)walk('gate to residences',8.4,49.58,[x,49.58],[x,52.35])
 walk('lakeside',48,lane(48.31),...Array.from({length:81},(_,i)=>[48.31+.295*i,lane(48.31+.295*i)]))
 walk('knoll',60,73,[60,85.1])
 verify(areas.some(([x,z,w,d,h,id])=>id===1&&z===60&&Math.abs(x-37.6)<.01&&w>6.9),'hall footprint')
 verify(areas.some(([x,z,w,d,h,id])=>id===17&&x-w/2<branch&&x+w/2>west+8.5),'station footprint')
 const green=planted.filter(([x,z])=>x>43.5&&x<46.42&&z>49&&z<86)
 verify(green.length>=15,'tree row')
 return {checks,trees:green.length,posts:heights.length,failed:out}
 });console.log(JSON.stringify(r));if(r.failed.length)process.exitCode=1
 }finally{await b.close()}
})()
