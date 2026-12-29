const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 try{
 const p=await b.newPage({viewport:{width:800,height:450}});
 let errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-450))});
 await p.goto(pathToFileURL(path.resolve(process.env.ROAM||'roam.html')).href+'#test',{timeout:85000});
 await p.waitForFunction(()=>!document.querySelector('#boot'),null,{timeout:85000});
 const result=await p.evaluate(()=>{
  const cross=(x,z,a,b)=>terrain.step(terrain.spawn(x,z),a,b);
  const gates=[];for(let z=49.95;z<51.5;z+=.05){let end=cross(2.23,z,5.48,0);if(end.x>7.67)gates.push(z.toFixed(2))}
  const routes=quarter.gateDoors.map(x=>{
    let pos=cross(2.24,50.38,5.48,0);
    pos=terrain.step(pos,0,-.77);
    pos=terrain.step(pos,x-pos.x,0);
    return terrain.step(pos,0,2.86)
  });
  return {routes,gates,doors:quarter.gateDoors.map(x=>cross(x,48.45,0,4.02)),hedge:cross(9,48.45,0,4.02),paths:[49.61,51.91].map(z=>cross(8.4,z,24,0)),step:[48.6,49.2].map(z=>terrain.groundAt(12,z))};
 });
 console.log(result);if(!process.env.CHECK)return;
 assert(result.gates.includes('50.40'));assert(result.routes.every(a=>a.z>52.35));assert(result.doors.every(a=>a.z>52.35));assert(result.paths.every(a=>a.x>32.3));assert(result.hedge.z<50.3);assert(Math.abs(result.step[1]-result.step[0]-.045)<.001);
 const press=async k=>{await p.keyboard.press(k);await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))};
 const get=()=>p.evaluate(()=>cam.position.toArray());
 await press('g');const init=await get();await press('c');await p.keyboard.down('e');await press('w');await p.keyboard.up('e');assert((await get())[1]>init[1]);
 await press('o');let a=await get();await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));assert.notDeepEqual(await get(),a);await press('o');await press('c');assert(Math.hypot(...(await get()).map((v,i)=>v-init[i]))<.025);
 await press('l');await press('5');await press('j');await press('v');await press('h');const [file]=await Promise.all([p.waitForEvent('download'),press('p')]);
 const png=require('fs').readFileSync(await file.path());assert.equal(png.readUInt32BE(16),1080);assert.equal(png.readUInt32BE(20),1920);
 console.log('PNG',file.suggestedFilename());await press('k');await p.waitForTimeout(3000);const [clip]=await Promise.all([p.waitForEvent('download'),press('k')]);assert.equal(await clip.failure(),null);
 const bytes=require('fs').readFileSync(await clip.path());assert(bytes.length>1500);
 const video=await p.evaluate(data=>new Promise((resolve,reject)=>{
   let v=document.createElement('video');v.onloadeddata=()=>resolve([v.videoWidth,v.videoHeight]);v.onerror=()=>reject('video decode');v.src='data:video/webm;base64,'+data
 }),bytes.toString('base64'));console.log('Video',clip.suggestedFilename(),bytes.length,video);assert.deepEqual(video,[1080,1920]);assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});



