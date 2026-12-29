const {chromium}=require('playwright'),path=require('path'),{pathToFileURL}=require('url'),fs=require("fs");
const assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--no-proxy-server','--enable-unsafe-swiftshader','--disable-background-timer-throttling']});
 try{
 const p=await browser.newPage({viewport:{width:+process.env.WIDTH||1280,height:+process.env.HEIGHT||762},acceptDownloads:true});
 let errors=0;p.on('pageerror',e=>{errors++;console.log('ERROR',e.stack.slice(0,1200))});
 p.on('console',m=>{if(m.type()==='error')errors++;if(['error','warning','log'].includes(m.type())) console.log(m.text().slice(0,1000))});
 p.on('download',async d=>{console.log("photo",d.suggestedFilename(),(await d.failure())||'ok')});
 p.setDefaultTimeout(75000);
 let file=process.env.ROAM||path.join(__dirname,fs.existsSync(path.join(__dirname,'roam.html'))?'roam.html':'城建漫游.html');
 await p.goto(pathToFileURL(file).href+'#test',{waitUntil:'load',timeout:80000});
 await p.waitForFunction(()=>!document.querySelector('#boot')||document.querySelector('#error').style.display==='grid',null,{timeout:85000});
 if(errors)throw Error("page load");
 console.log(await p.evaluate(()=>[mobile,cam.position.toArray(),r.info.render.calls,r.info.render.triangles,cv.width,cv.height,typeof terrain,groups.map(g=>g.length)]));
 const paint=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
 async function check(){
   const key=async k=>{await p.keyboard.press(k);await paint()};
   const pos=()=>p.evaluate(()=>cam.position.toArray());
   const start=await pos();
   await p.mouse.click(460,306);
   await paint();
   if(await p.evaluate(()=>!!document.pointerLockElement)){
     await p.mouse.move(594,319);
     await p.evaluate(()=>document.exitPointerLock());await paint();
     console.log('mouse lock ok')
   }
   await key('b');
   assert.equal(await p.locator('#audio').getAttribute('aria-pressed'),'true');
   await key('m');
   const names=await p.locator('#choices button').allTextContents();
   assert.equal(names.length,25);
   for(let i=0;i<names.length;i++){
     await p.locator('#destinations').click();
     await p.locator('#jump'+i).click();await paint();
     assert.ok((await p.locator('#place strong').textContent()).startsWith(names[i]),names[i]);
     assert.ok(await p.evaluate(()=>cam.position.y<2&&!terrain.isLake(cam.position.x,cam.position.z)));
     if(i<names.length-1)await key('m')
   }
   await key('r');assert.deepEqual(await pos(),start);
   await p.keyboard.down('Shift');await p.keyboard.down('d');await p.waitForTimeout(420);await paint();
   await p.keyboard.up('d');await p.keyboard.up('Shift');
   const end=await pos();assert.ok(Math.hypot(end[0]-start[0],end[2]-start[2])>.05);
   await key('r');await key('3');
   const umbrella=visible=>p.waitForFunction(v=>cam.getObjectByName('Rain shelter').visible===v,visible,{timeout:17000});
   await umbrella(true);
   await key('m');await umbrella(false);await key('m');await umbrella(true);
   await p.evaluate(()=>window.trip(66.44,159.342,0,0));await umbrella(false);
   await key('r');await umbrella(true);await key('4');await umbrella(false);
   await key('1');await p.waitForFunction(()=>!precipitation.group.visible);
   await key('2');await p.waitForTimeout(920);
   const [photo]=await Promise.all([p.waitForEvent('download'),key('p')]);
   assert.equal(await photo.failure(),null);
   assert.match(photo.suggestedFilename(),/中心湖-晚霞/);
   const png=fs.readFileSync(await photo.path());assert.equal(png.toString('ascii',1,4),'PNG');
   assert.ok(png.length>9000);
   await key('h');assert.ok(await p.evaluate(()=>document.body.classList.contains('hidden')));await key('h');
   await key('f');await p.waitForFunction(()=>!!document.fullscreenElement,null,{timeout:16000});await key('f');
   await key('b');await key('1');await p.waitForTimeout(910);
   console.log('PASS: movement, 25 destinations, weather, umbrella, overhead, sound, PNG, HUD, fullscreen')
 }
 async function shot(n){await paint();await p.screenshot({path:path.join(__dirname,n+'.jpg'),type:'jpeg',quality:91,timeout:75000}); console.log(n,await p.evaluate(()=>[cam.position.toArray().map(x=>+x.toFixed(3)),r.info.render.calls,r.info.render.triangles]))}
 for(const arg of process.argv.slice(2)){
  const [key,n]=arg.split('=');
  if(key==='check'){await check();continue}
  if(key==='shot'){await shot(n);continue}
  if(key==='go'){await p.evaluate(val=>window.trip(...val),n.split(',').map(Number));await paint();continue}
  if(key==='js'){console.log(await p.evaluate(arg.slice(3)));continue}
  if(key==='wait'){await p.waitForTimeout(+n);continue}
  if(key==='walk'){await p.keyboard.down('w');await p.waitForTimeout(+n);await paint();await p.keyboard.up('w');continue}
  if(key==='dbl'){await p.mouse.dblclick(623,389);await paint();continue}
  if(key==='drag'){await p.mouse.move(600,500);await p.mouse.down();await p.mouse.move(742,448);await p.mouse.up();await paint();continue}
  if(key==='click'){await p.locator(n).click();await paint();continue}
  if(key==='wheel'){await p.mouse.wheel(0,-490);await paint();continue}
  await p.keyboard.press(key);await p.waitForTimeout(970);await paint()
 }
 console.log('errors',errors);if(errors)process.exitCode=1;
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
