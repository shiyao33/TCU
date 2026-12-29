const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),{pathToFileURL}=require('url');
const views={
 '体育馆南路':[31.92,13.3,24.62,18.22,.2,18.61,57,1330,856],
 '体育馆路面':[30.64,.79,18.53,20.11,1.11,18.52,68,1140,682],
 '风雨操场':[68.67,17.84,85.2,83.2,0,101.83,54,1290,832],
 '风雨操场入口':[73.92,1.26,88.52,76.03,.666,90.18,64,1120,683],
 '新操场人行路':[5.47,1.14,47.7,7.11,.59,44.42,57,1210,734],
 '食堂人行路':[43.86,1.73,55.66,41.85,.67,60.19,66,1272,788],
 '食堂平廊':[41.26,.871,61.78,41.2,.904,65.84,71,1140,700],
 '二食堂全景':[50.3,13,50.7,38.3,0,60,59,1210,775],
 '现教到中心湖':[60,76,45,60,0,45,46,850,1610],
 '亲水平台':[60.76,.014,55.17,58.5,.1,61.5,67,1280,720],
 '湖岸西':[60.96,.013,56.04,57.82,-.08,54.25,68,970,580],
 '湖岸东':[58.93,.013,56.04,62.2,-.08,54.25,68,970,580],
 '西门全景':[-.9,9.8,56,4.52,.12,47.78,53,1240,810],
 '西门车道':[5.34,.734,52.68,5.36,.53,60,63,1180,684],
 '北门车道':[27.5,7.58,1.04,32,.343,6.21,57,1220,762],
 '现教侧门':[54.29,1.21,24.84,53.23,.791,22.11,64,980,630],
 '树池台阶':[59.03,2.41,46.9,59.96,.37,41.24,63,1280,735],
 '湖中岛':[67.7,11.12,48.65,60,0,61.17,54,1330,855],
 '驿站南排':[30,13.46,94,26,0,82,53,1270,729],
 '侧门收口':[32.95,.715,56.26,34.27,.524,54.63,66,1020,649],
 '现教东侧':[65.72,1.21,24.84,66.77,.791,22.11,64,980,630],
 '座椅':[55.01,.56,25.35,54,.32,26.94,66,940,580],
 '布局俯视':[26.5,92,69.9,26.5,0,69.9,29.8,1370,1380],
 '宿舍庭院':[27,19,64,25,0,79.2,52,1560,938],
 '驿站直路':[32.4,1.38,69.18,32.4,.92,88.91,61,1450,820],
 '二食堂和绿化带':[56,16,73.8,37.2,.69,60.6,52,1440,910],
 '侧廊':[33.89,.844,58.35,33.92,.63,54.52,73,1180,760],
 '二食堂西门':[31.58,.53,60,35.2,1.69,60,68,1440,830],
 '食堂东路':[42.8,.525,62,42.8,.86,72,67,1480,854],
 '操场侧门':[5.45,.72,45.25,7.47,.817,45.33,66,1440,815],
 '驿站门前':[32.4,.51,85.1,32.4,1.08,89.89,61,1440,820],
 '楼间步道':[35.82,.61,79.77,27.68,.95,78.93,68,1400,823],
 '开水处':[36.615,.53,69.36,36.615,.866,67.02,68,1336,768],
 '俯看侧门':[3.9,2.8,47.25,7.5,.28,44.99,55,1320,760]
};
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader','--no-proxy-server']});
 try{
   const p=await browser.newPage({viewport:{width:875,height:540}})
   p.on('pageerror',e=>{console.error(e);process.exitCode=1})
   await p.addInitScript(()=>{
     const raf=window.requestAnimationFrame.bind(window)
     window.requestAnimationFrame=fn=>fn.name==='tick'&&!document.querySelector('#boot')?0:raf(fn)
   })
   await p.goto(pathToFileURL(path.resolve(process.env.ROAM||'roam.html')).href+'#test',{timeout:90000})
   await p.waitForFunction(()=>!document.querySelector('#boot'),null,{timeout:90000,polling:500})
   for(const label of process.argv.slice(2)){
     const data=await p.evaluate(([x,y,z,a,b,c,fov,w,h])=>{
       cam.position.set(x,y,z);cam.up.set(0,1,0)
       if(x===a&&z===c)cam.up.set(0,0,-1)
       cam.lookAt(a,b,c);cam.near=y>12?.45:.014;cam.fov=fov;cam.aspect=w/h;cam.updateProjectionMatrix();cam.updateMatrixWorld()
       r.setPixelRatio(1);r.setSize(w,h,false)
       for(const mesh of nearMeshes)mesh.visible=true
       westCourt(1,0);lakeWalk.update(new V());shoreline.update(1,new V())
       climate.update(1,0,0,0,false,precipitation,0)
       r.render(scene,cam)
       return cv.toDataURL('image/jpeg',.955).split(',')[1]
     },views[label])
     fs.writeFileSync(label+'.jpg',Buffer.from(data,'base64'));console.log(label,data.length)
   }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
