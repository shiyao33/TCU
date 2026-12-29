

const $=s=>document.querySelector(s),T=THREE,cv=$('#world'),scene=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.014,590),r=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:"high-performance"});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;
scene.background=new T.Color(0xf4ebd9);scene.fog=new T.FogExp2(0xfff5e8,.00084);
let seed=8129;const rand=()=> (seed=seed*16807%2147483647)/2147483647,pi=Math.PI,V=T.Vector3,groups=[[],[],[]],obj=new T.Object3D();
const trees=[],walkways=[];
// Plan coordinates from the same north-up reference. Both long paths keep a single X throughout.
const quarter=Object.freeze({
 west:32.4,east:42.8,branch:16.55,front:70,south:87,rows:[74.377,83.49],
 get hall(){return (this.west+this.east)/2}, hallWidth:6.94,
 gateDoors:[11.32,18.8,27.65]
});
const districtPaths=[],districtFoliage=[];
function box(x,y,z,w,h,d,c,a=0,g=0){groups[g].push([x,y,z,w,h,d,c,a])}
const pad=(x,z,w,d,c,y=.04,h=.08)=>box(x,y,z,w,h,d,c),road=0x6b6c70,stone=0xdccbb4,grass=0x96a557;
for(const [ax,az,bx,bz] of [[-440,-420,540,6],[-440,156,540,530],[-440,6,4,156],[94,6,540,156],[4,92,40,156]])pad((ax+bx)/2,(az+bz)/2,bx-ax,bz-az,grass,-.081,.1);
for(const [x,z,w,d] of [[49,49,90,86],[67,124,54,64]]){
 pad(x,z,w,d,0xc99a65,-1.395,1.16);
 if(z===49){
 for(let [a,b,c,e] of [[49,23,90,34],[49,82,90,20],[27.5,62.5,47,19],[81.5,62.5,25,19],[26.25,46.5,44.5,13],[82.75,46.5,22.5,13]])pad(a,b,c,e,grass,-.412,.824)
 }else pad(x,z,w,d,grass,-.412,.824)
}
function street(x,z,w,d){
 walkways.push([x,z,w,d])
 pad(x,z,w+.65,d+.65,stone,.045)
 pad(x,z,w,d,road,.1)
 if(Math.min(w,d)<1.25)return
 for(let i=1;i<Math.max(w,d);i+=2){
   const u=x+(w>d?i-w/2:0),v=z+(d>w?i-d/2:0)
   if((v===18.52&&(u<6.24||u>30.6))||(Math.abs(v-18.52)<.94&&(u===5.35||u===31.5)))continue
   if((v===70||v===87)&&[quarter.branch,quarter.west,quarter.east].some(a=>Math.abs(u-a)<1.39))continue
   const insideBlock=(v===70||v===87)&&u<48
   pad(u,v,w>d?.83:.065,d>w?.83:.065,0xffedc2,insideBlock?.143:.15,insideBlock?.005:.015)
 }
}
for(let a of [[5.35,48,1.6,82],[92.5,81,1.7,147],[31.5,27,1.6,41],[47.5,46.75,1.8,80.5],[72.9,71.75,2,131.5],[73.045,151.675,2,4.65],[43,112,1.6,50],[54.6,118.5,1.4,37],[39.5,27.37,16,1.38],[quarter.east,78.5,1.18,17],[18.425,18.52,26.15,1.6],[49,7.5,88,1.6],[26.7,48,43.4,1.7],[82.25,48,21.5,1.7],[49,87,88,1.8],[26,70,42,1.4],[67,121,50,1.9],[67,137,50,1.6],[47.7,153,11.4,1.4],[46.955,151.175,1.58,3.65],[58.915,149.35,32.978,1.25],[80.3,153,23.4,1.4],[57.95,100,29.9,1.3]])street(...a)
let areas=[],spots=[];
const ivory=0xf4e1c2,bronze=0x664c38,glass=0x324e5a;
function plaque(txt,x,y,z,w,h,angle=0,color='#ffe4a1'){
 const el=document.createElement('canvas');el.width=1024;el.height=192;
 let c=el.getContext('2d');c.textAlign='center';c.textBaseline='middle';c.font='bold 144px "KaiTi","STKaiti",serif';c.shadowColor='#281a10';c.shadowOffsetY=5;c.shadowBlur=5;c.fillStyle=color;c.fillText(txt.split('').join(' '),512,102,968);
 let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
}
function build(x,z,w,d,h,c=0xe8d7b9,roof=0x78868a){
areas.push([x,z,w,d,h]);pad(x,z,w+.55,d+.55,0xc7bba7,.09);
const dorm=(z>50&&z<86&&x<36)||(z>=91&&z<=108&&x>46&&d<4), hall=(x===60||x===79||z===14),food=[60,115,94].includes(z),f=z+d/2;
let floors=Math.round(h/(food?1.18:.69)),step=h/floors;
box(x,h/2,z,w,h,d,c);box(x,.22,z,w+.12,.28,d+.12,0x957662);
for(let i=0;i<floors;i++){
 let y=step*(i+.56);
 box(x,y,z,w+.065,step*(hall||food?.81:.61),d+.065,i%2?0x405866:0x344d5a);
 box(x,y-step*.32,z,w+.13,.055,d+.13,ivory);
 box(x,y+step*.13,z,w+.08,.022,d+.08,0xc0cacc)
}
for(let i of [-1,1]){
box(x+i*w/2,h/2,z,.12,h,d*.14,c)
box(x,h/2,z+i*d/2,w*.035,h,.085,c)
}
const n=Math.max(3,Math.round(w/.73)),m=Math.max(3,Math.round(d/.7));
for(let j=1;j<n;j++){
 let a=x-w/2+j*w/n;
 box(a,h/2,z,j%3?.074:.17,h,d+.12,j%3?ivory:c)
 if(dorm&&j%3===1)for(let i=1;i<floors;i++){
 let b=i*step;box(a+.23,b+.05,f+.17,.98,.086,.42,ivory);box(a+.23,b+.2,f+.365,.98,.22,.05,0x745540);
 box(a-.42,b+.34,f+.105,.21,.17,.16,0xeee7d7);box(a-.42,b+.34,f+.19,.14,.11,.02,0x687477)
 }
}
for(let j=1;j<m;j++)box(x,h/2,z-d/2+j*d/m,w+.1,h,.11,c)
box(x,h+.045,z,w+.28,.105,d+.28,ivory);box(x,h+.12,z,w-.14,.08,d-.14,roof)
for(let k of [-1,1]){
box(x+k*w/2,h+.17,z,.09,.19,d,ivory);box(x,h+.17,z+k*d/2,w,.19,.09,ivory)
}
for(let i=1;i<Math.floor(w/.44);i++)box(x-w/2+i*.44,h+.17,z,.016,.016,d-.25,0xb5b3a8)
for(let i of [-1,1]){box(x+i*w*.29,h+.28,z-.4,.87,.29,.86,0xd8d2c4);box(x+i*w*.29,h+.44,z-.4,.65,.05,.66,0x858479)}
box(x,.615,f+.06,Math.min(1.9,w*.34),1.05,.24,glass);box(x,1.21,f+.28,Math.min(2.35,w*.46),.12,.81,ivory)
if(hall){let bw=w*.42;box(x,h*.49,f+.13,bw,h*.96,.24,0x395562);
 for(let i=-4;i<=4;i++)box(x+i*bw/8,h*.48,f+.32,.075,h*.96,.21,0xdecbaa);
 for(let i=0;i<5;i++)pad(x,f+.9-i*.135,bw+.8,.28,stone,.16+i*.055,.12);
 box(x,h-.15,f+.19,bw+.55,.48,.4,bronze);
 plaque(x===79?'图书馆':z===143?'行知楼':z===14?'体育馆':'现代教育中心',x,h-.15,f+.41,bw*.81,.4)}
if(food||hall){
for(let k of [-1,1])for(let j=1;j<m;j+=3)box(x+k*(w/2+.08),h*.5,z-d/2+j*d/m,.23,h,.16,0xd7b999);
}
if(food){pad(x,f+.86,w+.24,1.7,0xc7b9a2,.14);for(let k of [-1,1])box(x+k*w*.39,.353,f+.72,1.04,.37,.42,0x815337);
box(x,h-.2,f+.1,w*.72,.62,.22,0x583421);plaque(z===60?'第二食堂':z===115?'第一食堂':'熙园餐厅',x,h-.2,f+.23,Math.min(w*.65,3.8),.54)}
}
function tree(x,z,s=1){ if((z>=100.61&&z<=101.45&&x>64.9&&x<69.86)||(z>84.7&&z<86.3&&x>18&&x<35.9)||(z>48.8&&z<69.6&&x<45)||(z>87.95&&z<91.9&&x<42)||(z>88&&z<99.92&&x>44&&x<70)||(z>39.6&&z<54&&x>48&&x<72)||(z>137.7&&z<154&&x>51&&x<69)||(x>=74.8&&x<90.9&&z<86.3)||(x<12&&z>20&&z<46))return; if((x>73.8&&x<76.4&&z>88.1&&z<100)||(x>69.95&&x<72&&z>88&&z<99.4)||(x<30&&x>6&&z<18.7&&z>8.85)||(x<10.6&&z>=23&&z<43)||(x>49&&x<54&&z>101&&z<110)) return;
 let h=(1.56+rand()*1.05)*s;
 trees.push([x,z,h,rand(),rand()])
}
function row(x,z,n,dx,dz){for(let i=0;i<n;i++)tree(x+dx*i,z+dz*i,.83)}
for(let x of [6.9,30,46,71.3,74.6,91])row(x,9,x>70?93:49,0,1.53)
for(let z of [8.8,46.6,49.6,85.5])row(8,z,55,1.5,0)
function park(x,z,w,d,n){for(let i=0;i<n;i++)tree(x+(rand()-.5)*w,z+(rand()-.5)*d)}
park(39,38,11,15,135);park(60,80,20,9,155);
const waters=[],bankStones=[],bankPlants=[];






function track(x,z,w,d){
function oval(W,D,y,c){pad(x,z,W,D-W,c,y,.022);for(let k of [-1,1])box(x,y,z+k*(D-W)/2,W/2,.022,W/2,c,0,2)}
oval(w,d,.18,0xc05d42);for(let i=1;i<=5;i++){oval(w-i*.52,d-i*.52,.19+i*.02,0xffcf99);oval(w-i*.52-.06,d-i*.52-.06,.2+i*.02,0xc46046)}
oval(w-3.5,d-3.5,.34,0x729f47);let W=w-4.5,D=d-10;for(let i=-1;i<=1;i++)pad(x,z+i*D/2,W,.085,0xffffff,.38,.02);for(let i of [-1,1])pad(x+i*W/2,z,.085,D,0xffffff,.38,.02);
let circle=new T.Mesh(new T.RingGeometry(1.38,1.46,48),new T.MeshBasicMaterial({color:0xffffff}));circle.rotation.x=-pi/2;circle.position.set(x,.4,z);scene.add(circle)}
track(83,102,13,24)




















pad(60,22.24,21,7.5,0xe9d9c2,.055,.11)
box(60,3,32,.09,6,.09,0x787674);box(60.9,5.5,32,1.8,1,.08,0xce3124)












build(48.7,115,8.1,6.8,2.9,0xd98252,0xf0dcbf);build(48.6,129,7.6,10,3.2)










// 风雨操场南侧，保留东半段校医务室，西半段留出绿地。
build(86.5,117.85,6,3.6,2.48,0xf4eee0,0xbcc4bf);
box(86.5,2.14,119.77,3.8,.65,.22,0x28605a)
plaque('校医务室',86.7,2.14,119.9,2.6,.52)
box(85.01,2.14,119.9,.36,.11,.045,0xfffaf1)
box(85.01,2.14,119.9,.11,.36,.047,0xfffaf1)
pad(86.5,120,2,.5,stone,.16)
for(let i of [-1,1])box(86.5+i*1.01,.69,120,.09,1.03,.085,0x315752)
for(let z of [116.1,118.25,119.3]){tree(77,z);tree(82.3,z,.85);tree(80,z,.92)}
pad(79.26,117.33,6.8,.46,0xd0ba92,.067)
pad(78.22,118.36,.43,2.78,0xd0ba92,.072)


build(84,129,11,7,3.9)
build(88,143,5,6,3.1);build(88,150,5,3,2.4)
function gate(x,z,k,rot,name){
 function part(a,y,b,w,h,d,c){box(x+k*(a*Math.cos(rot)+b*Math.sin(rot)),y*k,z+k*(b*Math.cos(rot)-a*Math.sin(rot)),w*k,h*k,d*k,c,rot)}
 let rock=0xe4c7a2;
 for(let s of [-1,1]){
 for(let a of [3.42,6.3]){
 part(s*a,1.87,0,.83,3.65,1.45,rock);part(s*a,.35,0,1,.52,1.57,0x957560);
 for(let i=1;i<10;i++)part(s*a,.36*i,0,.84,.022,1.47,0xaca08b)
 part(s*a,3.62,0,1.07,.17,1.72,ivory)}
 part(s*5,2.92,0,2.8,.49,1.22,rock);part(s*5,3.22,0,2.7,.14,1.47,ivory)
 part(s*7.95,.97,0,2.25,1.9,1.9,rock);part(s*7.95,1.26,0,2.32,.8,1.96,glass);
 part(s*7.95,2,0,2.67,.17,2.38,0x574c43);part(s*7.95,2.15,0,2.76,.13,2.42,ivory)
 for(let a of [7,7.95,8.9])part(s*a,1.21,1,.075,1,.12,rock)
 for(let a of [1,2,4.3,5.4]){part(s*a,.39,.2,.12,.65,.12,bronze);part(s*a,.65,.2,.133,.1,.13,ivory)}
 }
 part(0,3.6,0,8.3,1.17,1.61,rock);part(0,4.24,0,8.65,.18,1.85,ivory);part(0,4.37,0,8.73,.085,1.95,bronze)
 part(0,3.02,0,6.18,.1,1.69,0x876145)
 for(let i=-6;i<=6;i++)part(i*.6,3.6,.808,.013,1.1,.015,0xc1ab91)
 plaque(name,x+.84*k*Math.sin(rot),3.61*k,z+.84*k*Math.cos(rot),6.5*k,1.01*k,rot,'#412c21')
}
pad(60,151,18,9.85,stone);gate(32,5.61,.51,pi,'天城大北门')
apron(32,5.94,9.25,1.48,.118,stone)
apron(32,5.73,2.91,2.484,.126,road)
for(const s of [-1,1])wall(32+s*5,6,32+s*4.44,5.61)
function wall(x,z,X,Z){
let n=Math.ceil(Math.hypot(X-x,Z-z)/3),a=Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z)/n;
for(let i=0;i<n;i++){let u=x+(X-x)*i/n,v=z+(Z-z)*i/n;box(u,.65,v,.31,1.28,.31,0xb49b7a);box(u,1.34,v,.42,.12,.42,ivory);
for(let y of [.29,.87])box(u+w*.5*Math.cos(a),y,v-w*.5*Math.sin(a),w,y<.4?.56:.08,.13,0xab8865,a)
for(let j=1;j<8;j++)box(u+w*j/8*Math.cos(a),.76,v-w*j/8*Math.sin(a),.038,.58,.038,0x4b4638)
}}
for(let a of [[2.91,6,27,6],[37,6,94,6],[94,6,94,156],[94,156,69,156],[51,156,40,156],[40,156,40,92],[40,92,2.91,92],[2.91,92,2.91,52.7],[2.91,43.3,2.91,6]])wall(...a)
for(let [x,z,w,d] of [[83,102,13,24]]){
for(let k of [-1,1]){
 let Z=z+k*(d-10)/2;for(let s of [-1,1]){box(x+s*1.32,.89,Z,.07,1.03,.07,0xffffff);pad(x+s*2.55,Z-k, .08,2,0xffffff,.4,.03)}
 box(x,1.4,Z,2.7,.07,.07,0xffffff);pad(x,Z-k*2,5.14,.08,0xffffff,.4,.03)
 for(let j=-6;j<=6;j++)box(x+j*.207,.84,Z+k*.48,.016,.9,.02,0xf5f5ed)
}
}

const campusBulbs=[];
function lamp(x,z){
 const stem=0x343b38;
 box(x,.106,z,.068,.23,.068,stem,0,2);
 box(x,.315,z,.043,.208,.043,stem,0,2);
 box(x,.421,z,.046,.021,.046,0xa98b55,0,2);
 box(x,.994,z,.023,1.132,.023,stem,0,2);
 box(x,1.562,z,.036,.054,.036,0x9e8d6c,0,2);
 box(x,1.602,z,.138,.031,.138,stem);
 for(const u of [-.058,.058])for(const v of [-.058,.058])box(x+u,1.706,z+v,.01,.178,.01,stem);
 box(x,1.81,z,.194,.028,.194,stem);
 box(x,1.832,z,.145,.022,.145,bronze);
 box(x,1.859,z,.028,.048,.028,stem,0,2);
 campusBulbs.push(new V(x,1.706,z))
}
for(let z=11;z<154;z+=4)if(![47,75,87,91,95,99,119,123,139,143,147,151].includes(z))lamp(71.71,z)


for(let i=0;i<8;i++){let x=45+i*.47;for(let z of [119,119.78]){let wheel=new T.Mesh(new T.TorusGeometry(.21,.025,5,14),new T.MeshLambertMaterial({color:0x2e3531}));wheel.rotation.y=pi/2;wheel.position.set(x,.32,z);scene.add(wheel)}box(x,.53,119.4,.06,.09,.76,0x276557);box(x,.69,119,.31,.05,.06,bronze)}
for(let x of [49.39,70.61])for(let z of [150.74,151.96])tree(x,z,.84)
for(let [x,z] of [[45.3,138.4],[70.1,139],[89.7,136],[47,89],[87,74],[45,59],[38,55],[55.9,126],[69,134],[9,89],[29,88]])for(let j=0;j<4;j++)tree(x+.33*Math.cos(j*2),z+.81*Math.sin(j*2),.76)
for(let [x,z] of [[48.7,115]]){
 let w=x===41?5:x===67.1?5.5:8.1,d=x===41?13:x===67.1?8:6.8;
 for(let k of [-1,1])for(let j=0;j<3;j++)box(x+k*(w/2+.08),.67,z-d*.26+j*d*.25,.23,1.16,.17,0xd8ae83)
}
for(let i=0;i<4;i++){
let y=i*.7+.3;
box(46.1,y,117,1.88,.66,1.88,0x385766,0,2);
box(46.1,y+.34,117,1.96,.09,1.96,ivory,0,2)
}
for(let j=0;j<12;j++)box(46.1+1.9*Math.cos(j*.18+1.5),1.44,117+1.9*Math.sin(j*.18+1.5),.064,2.8,.064,ivory)


for(let z of [85,89,119,123])for(let j=0;j<7;j++)pad(72.16+.24*j,z,.12,.72,0xefead9,.17,.019)


for(let [x,z,w,d] of [[48.7,115,8.1,6.8]]){
for(let i=-1;i<=1;i++){
box(x+i*w*.31,1.49,z+d/2+.4,w*.26,.16,.9,0xffdc9a)
box(x+i*w*.31,1.35,z+d/2+.84,w*.26,.25,.08,0xb64223)
}
for(let i of [-1,1])tree(x+i*(w*.5+.25),z+d/2+.7,.78);
}
for(let z of [122.8,135.5]){row(46,z,5,1.55,0);row(76,z,10,1.55,0)}
for(let x of [44.4,53.3,70.7,75])row(x,124,8,0,1.38)

row(56,101,11,1.4,0);row(76,115,10,1.5,0);row(7.8,50,16,1.38,0)



// 斑马线与石缘在路口留空
const districtCrossings=[
 [quarter.east,59,1.89,22.25],[quarter.west,68.8,1.75,41.6],[quarter.branch,79.5,1.12,19],
 [quarter.hall,69,6.94,2.4],[quarter.hall,49.4,6.94,2.8],
 [45.15,58.4,4.9,1.06],[41.96,60,2.1,3.72],[41.94,78.12,2.1,10.46],
 [23.3,68.4,1.03,3.6],[32.4,49.2,2,2.7]
];
walkways.push([62.81,97.69,2.63,4.62],[46.955,143.175,4.718,12.35],[73.045,143.175,4.718,12.35]);for(const [x,z,w,d] of walkways){
 const along=d>w,L=Math.max(w,d),span=Math.min(w,d);
 let begin=0;
 const segment=end=>{
  const len=end-begin;if(len<.42)return;
  const p=(begin+end-L)*.5;
  for(const side of [-1,1]){
   let a=side*(span*.5+.03);
   box(x+(along?a:p),.143,z+(along?p:a),along?.074:len,.083,along?len:.074,0xd6c7ad)
  }
 }
 for(let i=0;i<L;i+=.25){
  let u=x+(along?0:i-L*.5),v=z+(along?i-L*.5:0);
  if(districtCrossings.some(([a,b,c,e])=>Math.abs(a-u)<c*.5+.05&&Math.abs(b-v)<e*.5+.05)||walkways.some(([a,b,c,e])=>(e>c)!==along&&Math.abs(a-u)<c*.5+.17&&Math.abs(b-v)<e*.5+.17)){segment(i);begin=i+.25}
 }
 segment(L)
}
for(let [x,z] of [[47.5,50],[47.5,45.8],[31.5,45.8],[43,119],[47.5,84.85],[54.6,135]]){
 for(let i=-3;i<=3;i++)pad(x+i*.19,z,.1,.64,0xf4e8cb,.157,.016)
}
// 食堂门前增加有细肋的陶红色雨篷、黄铜托架和玻璃双门
for(let [x,z,w,d] of [[48.7,115,8.1,6.8]]){
 let f=z+d/2;
 for(let j of [-1,0,1]){
  let a=x+j*w*.31;
  for(let b=0;b<9;b++)box(a+(b-4)*w*.029,1.586,f+.43,w*.028,.042,.91,b%3?0x9e3520:0xe4b581)
  for(let k of [-1,1])box(a+k*w*.12,1.29,f+.77,.047,.35,.055,0xa97539)
 }
 for(let j of [-1,1]){
  box(x+j*.398,.665,f+.23,.736,1.11,.085,0x405866);
  box(x+j*.075,.64,f+.303,.022,.21,.046,0xffc886);
  box(x+j*.8,.68,f+.239,.075,1.12,.085,0x61402f)
 }
 for(let j=0;j<3;j++)pad(x,f+.51-j*.13,1.85,.2,0xddc39b,.21+j*.051,.093)
}
// 在道路与墙根补种矮灌木
for(let [x,z,w,d] of areas){
 if(w<4)continue
 for(let s of [-1,1])for(let j=0;j<3;j++)
  box(x+s*w*(.29+.067*j),.32,z+d/2+.39,.25,.25+rand()*.165,.25,rand()<.42?0x6d822e:0x4e662a,rand(),1)
}
// 铺装、南门门前台基、模型底座镶边
for(let [x,z,w,d] of [[49,49,90,86],[67,124,54,64]]){
 pad(x,z,w+.07,d+.07,0x704728,-1.68,.27);
for(let k of [-1,1]){pad(x+k*w/2,z,.12,d+.12,0xb18847,-.42,.085);pad(x,z+k*d/2,w+.12,.12,0xb18847,-.42,.085)}
}
pad(60,155.61,14,.78,0xd5bc94,.133);
for(let k of [-1,1])for(let j=0;j<6;j++)tree(60+k*(10+j*1.28),154.82,.96)
// 斜阳下细密的行道树与错落树丛
for(let [x,z,n,dx,dz] of [[38.2,51,10,0,1.8],[9,72,15,1.9,0],[55,138,9,1.95,0],[9,90,16,1.7,0],[76.3,52,18,0,1.9],[75.8,91,12,0,2],[90.6,92,12,0,2],[75,9,20,0,1.87],[9.4,24,11,0,1.75],[44.2,103,8,0,1.93],[11,58,13,1.7,0],[45.5,110.4,13,1.97,0],[76,139,8,1.88,0],[44,72,9,0,1.45]]){
 for(let i=0;i<n;i++)tree(x+dx*i+rand()*.34,z+dz*i,.83+rand()*.34)
}
// 木色长椅与小型景观照明
for(let [x,z] of [[69,88.8],[80.8,117.68]]){
 box(x,.32,z,1.23,.077,.35,0x8b5034);box(x,.51,z-.16,1.23,.29,.06,0xb37647);
 for(let k of [-.5,.5])box(x+k,.2,z,.055,.31,.32,0x503e37)
}



for(let [x,z,w,d] of [[48.7,115,8.1,6.8]]){
 for(let k of [-1,1])for(let i=-3;i<=3;i++){
  box(x+k*w*.39+i*.13,.57+rand()*.055,z+d/2+.72,.195,.18,.22,rand()>.6?0x448044:0x628736,0,1);
  box(x+k*w*.39+i*.13,.77,z+d/2+.72,.082,.068,.071,rand()>.46?0xffc267:0xf79963,0,1)
 }
}



// 用有体积的枝干、分层叶团和柔边投影表现秋树，先剔除穿过建筑的栽植点。
function sheet(w,h=w){let e=document.createElement('canvas');e.width=w;e.height=h;return e.getContext('2d')}
function atlas(c){let t=new T.CanvasTexture(c.canvas);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
// 西侧为 -X，南侧为 +Z。各地标采用同一校园坐标系。
const pipes=[],sil=0xb2b8b7,white=0xf1eee3,graphite=0x30363b,terra=0x8e4140;
function rod(a,b,r=.022,c=sil){pipes.push([new V(...a),new V(...b),r,c])}
function shrubs(x,z,n,dx,dz,size=.24,c=0x4b6d25){
 for(let j=0;j<n;j++)box(x+j*dx,.26+rand()*.09,z+j*dz,size,size*(1+rand()*.55),size,c,rand(),1)
}
function stripLabel(str,x,y,z,w,h,angle=0,color='#f7eddb',font='bold 137px Microsoft YaHei'){
 let cw=str.length===1?184:Math.min(1024,Math.round(180*w/h));
 let b=document.createElement('canvas');b.width=cw;b.height=180;let g=b.getContext('2d');g.font=font;g.textAlign='center';g.textBaseline='middle';
 g.fillStyle=color;g.fillText(str,cw/2,93,cw-8);
 let tex=new T.CanvasTexture(b);tex.anisotropy=8;tex.colorSpace=T.SRGBColorSpace;
 let panel=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));
 panel.position.set(x,y,z);panel.rotation.y=angle;scene.add(panel)
}
// 南门及行政教学楼南立面
areas.push([60,143,15,5.4,6.85],[60,154.85,7,.93,1.45])
pad(60,154.5,18,3,0xc7bba7,.145)
pad(60,158,17.98,4.15,0xc99a65,-.94,2.24)
pad(60,158,17.98,4.15,stone,.2)


for(let k of [-1,1])for(let j=0;j<5;j++){box(60+k*(4+j*.64),.254,158.2,.35,.017,2.3,white)}

box(60,.49,154.85,7.6,.61,1.1,0x884438)
box(60,.98,154.85,7.2,.91,.85,0x9b5042)
box(60,1.13,155.28,6.52,.937,.15,0xfff5e4)
plaque('天津城建大学',60,1.14,155.369,5.88,.74,0,'#e6b357')
stripLabel('TIANJIN  CHENGJIAN  UNIVERSITY',60,.558,155.419,3.48,.168)
for(let s of [-1,1]){
 box(60+s*3.71,.815,154.85,.24,1.19,1.07,white)
 box(60+s*8.08,1.15,154.52,1.95,2.06,1.68,0xe4e1d8)
 box(60+s*8.08,1.32,154.52,2.03,.75,1.76,glass)
 box(60+s*8.08,2.23,154.52,2.14,.156,1.9,white)
 for(let j=0;j<4;j++){
  let x=60+s*(3.94+j*.26);
  for(let k of [0,1])rod([x,.26+k*.78,155],[x+s*.26,1.04-k*.78,155],.027,sil)
  box(x,.66,155,.045,.85,.14,0x666867)
 }
 for(let i of [1.1,2.24,3.32])box(60+i*s,.355,156.3,.105,.23,.105,sil)
}
const flags=[];
for(let j=-1;j<=1;j++){
 let x=60+1.58*j,top=j?5.84:6.4;
 rod([x,.3,154.07],[x,top,154.07],.034,0xb7c1cb);
 box(x,top,154.07,.072,.072,.072,0xc7a060,0,1)
 const cloth=document.createElement('canvas');cloth.width=384;cloth.height=256;let g=cloth.getContext('2d')
 g.fillStyle=j<0?'#f1f0df':j?'#103989':'#de1023';g.fillRect(0,0,384,256)
 if(!j){
  g.fillStyle='#ffdc42'
  for(let [u,v,r0] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
   g.beginPath()
   for(let k=0;k<10;k++){let a=(u===5?-pi/2:Math.atan2(5-v,5-u))+k*pi/5,rr=r0*(k%2?.382:1);g.lineTo(12.8*(u+rr*Math.cos(a)),12.8*(v+rr*Math.sin(a)))}
   g.fill()
  }
 }else{g.fillStyle=j<0?'#173766':'white';g.textAlign='center';g.font='bold 70px serif';g.fillText('TCU',192,149);g.strokeStyle=g.fillStyle;g.lineWidth=5;g.beginPath();g.arc(192,124,98,0,pi*2);g.stroke()}
 let tex=new T.CanvasTexture(cloth);tex.colorSpace=T.SRGBColorSpace;
 let flag=new T.Mesh(new T.PlaneGeometry(1,1,22,6),new T.MeshLambertMaterial({map:tex,side:T.DoubleSide}));
 flag.position.set(x,top-.08,154.07);flags.push(flag);scene.add(flag)
}
function moveFlags(time){
 flags.forEach((m,j)=>{
  let a=m.geometry.attributes.position,uv=m.geometry.attributes.uv;
  for(let i=0;i<a.count;i++){
   let u=uv.getX(i),v=uv.getY(i),k=7*u-time*.004+j*.45+v*.66
   a.setXYZ(i,1.36*u,.91*(v-1)+u*(.078*Math.cos(k)-.083),u*.23*Math.sin(k)+.065*Math.sin(12*u-time*.002)*u)
  }
  a.needsUpdate=true;m.geometry.computeVertexNormals()
 })
}
moveFlags(0)
function blockGrid(x,z,w,d,h,rows,cols,base,clad,isA){
 let f=z+d/2,dy=(h-base)/rows,dx=w/cols;
 box(x,h/2,z,w,h,d,clad)
 box(x,h+.07,z,w+.11,.14,d+.09,0xbdbbb1)
 for(let j=0;j<rows;j++){
  let y=base+dy*(j+.51)
  box(x,y,z,w+.028,dy*.648,d+.055,0x405866)
  box(x,y-dy*.327,z,w+.065,.052,d+.13,clad)
  box(x,y+.052,f+.04,w,.025,.05,0x969997);if(isA)for(let j=0;j<cols;j++){let xx=x-w/2+dx*(j+.5);box(xx,y+.04,f+.074,.067,.435,.06,0x989896)}
 }
 for(let k=0;k<=cols;k++){
  let xx=x-w/2+k*dx;
  box(xx,(base+h)/2,z,isA?.17:.072,h-base,d+.137,clad)
  if(k<cols)box(xx+dx*.5,(base+h)/2,z,.026,h-base,d+.09,0x998e83)
 }
 for(let k=1;k<8;k++)box(x,h/2,z-d/2+k*d/8,w+.086,h,isA?.18:.096,clad)
}
blockGrid(60,143,14.8,5.4,6.82,8,26,1.26,0xe0d8cd,false)
for(let s of [-1,1]){
 for(let p of [1.51,7.09])box(60+p*s,3.56,143,.66,7.12,5.95,terra)
 box(60+5*s,6.69,145.79,4.2,.48,.29,0xe6dccc)
 build(60+s*9.24,143.55,2.58,6.9,3.32,terra,0x525e69)
 box(60+s*5.05,1.28,147.08,6.82,.97,1.56,0xf2eadd)
 box(60+s*5.05,1.32,147.89,5.58,.435,.05,glass)
 for(let k=0;k<8;k++)box(60+s*(2.56+k*.7),1.32,147.94,.04,.45,.04,white)
 for(let k of [2.04,7.52])box(60+s*k,.57,147,.45,1.12,1.54,white)
 shrubs(60+s*2.15,148.47,18,s*.32,0,.28)
}
box(60,1.28,145.98,3.35,.28,1.03,white)
box(60,.66,145.81,2.75,1.18,.09,glass)
for(let x of [59,59.5,60,60.5,61])box(x,.64,145.91,.045,1.1,.06,sil)
for(let i=0;i<4;i++)pad(60,146.65-i*.19,3.18,.2,stone,.155+i*.053,.12)
// 现教中心 A 区及深灰色两翼
areas.push([60,16,17,6,7.65])
const granite=0xbebbb3;
blockGrid(60,16,17,6,7.65,8,29,2,granite,true)
box(60,4.69,19.09,6.4,5.26,.136,0x344d5a)
for(let j=0;j<9;j++)box(56.8+.8*j,4.72,19.22,.163,5.39,.4,granite)
for(let j=0;j<8;j++)box(60,2.27+j*.665,19.19,6.4,.22,.11,0x82827d)
for(let s of [-1,1]){
 let a=60+8.65*s;
 box(a,1.514,22.25,3.56,3,6.35,0x4c4845)
 box(a,3.05,22.25,3.63,.12,6.4,0x363739)
 for(let j=0;j<3;j++){
 for(let k=0;k<7;k++)if(j||k<2||k>4)box(a-s*1.819,.66+j*.904,19.74+k*.795,.064,.595,.392,glass)
 for(let k=0;k<4;k++)box(a-1.26+k*.83,.66+j*.904,25.48,.459,.603,.098,glass)
 }
 const entry=(dx,y,z,w,h,d,c)=>box(a-s*(1.78+dx),y,22.125+z,w,h,d,c)
 entry(.058,.609,0,.115,1.01,1.921,0x303f42)
 for(let i=-2;i<2;i++)entry(.122,.595,.445*(i+.5),.03,.817,.415,glass)
 for(let t of [-1,1]){
   entry(.162,.568,t*.057,.045,.258,.024,white)
   entry(.118,.638,t*.992,.218,1.101,.117,granite)
 }
 entry(.146,.414,0,.026,.039,1.787,0x779394)
 entry(.282,1.148,0,.665,.086,2.25,0x31494b)
 entry(.147,1.294,0,.155,.237,1.971,0x245954)
 stripLabel('现代教育中心  '+(s<0?'C':'B')+' 区',a-s*2.011,1.299,22.125,1.669,.171,-s*pi/2)
 entry(.336,.093,0,.677,.186,2.298,0xc7c2b9)
 entry(.767,.073,0,.21,.146,2.298,0xd9d4c8)
 box(60+s*4.92,1.49,19.63,.52,1.56,1.48,graphite)
}
box(60,1.5,19.2,9.58,1.47,.23,glass)
box(60,2.38,19.69,10.37,.59,1.55,graphite)
stripLabel('天津城建大学   TIANJIN CHENGJIAN UNIVERSITY',60,2.38,20.49,8.03,.41)
for(let i=0;i<15;i++){
 pad(60,23.48-i*.273,11.2,.278,0xc3b8a7,.12+i*.063,.1)
 for(let s of [-1,1])box(60+5.48*s,.254+i*.063,23.48-i*.273,.208,.32,.279,0xa7a59d)
}
for(let s of [-1,1]){
 rod([60+s*5.45,.54,23.47],[60+s*5.45,1.5,19.55],.044)
 rod([60+s*3.5,.33,23.47],[60+s*3.5,1.3,19.55],.111,0x437099)
}
box(60,1.28,20.64,2.85,.43,.14,0xb3241c);plaque('欢迎新同学',60,1.29,20.725,2.46,.36)
// 体育馆的西立面朝向 x 轴负方向，入口前用花坛隔开两组台阶
{
 // 固定北沿，南沿内收至 z≈17.23，地面和立面共用同一组坐标。
 const scaleZ=.8,gymZ=z=>8.6+(z-8.6)*scaleZ
 const gymBox=(x,y,z,w,h,d,...opts)=>box(x,y,gymZ(z),w,h,d*scaleZ,...opts)
 const gymPad=(x,z,w,d,...opts)=>pad(x,gymZ(z),w,d*scaleZ,...opts)
 const gymRail=([x,y,z],[X,Y,Z],r)=>rod([x,y,gymZ(z)],[X,Y,gymZ(Z)],r)
areas.push([18.5,gymZ(14),14.85,10.15*scaleZ,4.43])
gymBox(19,.52,14,15.7,1,10.12,0x60554a)
gymBox(18.8,1.88,14,15.22,1.91,9.91,0x365763)
gymBox(18.49,3.52,14,16.04,1.76,10.64,0xf4f1e9)
gymBox(18.49,2.655,14,16.12,.136,10.68,0x515357)
gymBox(18.49,4.445,14,16.16,.125,10.77,0xf4f5ef)
gymBox(18.49,4.52,14,15.49,.06,10.16,0xdadad4)
for(let j=0;j<22;j++){
 gymBox(11.14,1.88,9.18+j*.46,.09,1.7,.036,0x727776)
 for(let k=0;k<4;k++)gymBox(10.455,2.93+.116*k,9.14+j*.46,.046,.058,.417,0x41454c)
}
for(let k=0;k<3;k++)gymBox(11.13,1.08+.51*k,14,.089,.043,9.91,sil)
for(let s of [-1,1])for(let j=0;j<24;j++){
 gymBox(11.5+j*.623,1.89,14+4.96*s,.046,1.81,.088,0x888986)
 gymBox(11.5+j*.623,3.27,14+5.326*s,.566,.11,.067,0x686c73)
}
plaque('天津城建大学体育馆',10.405,3.921,gymZ(14),4.77*scaleZ,.55,-pi/2,'#bc852f')
gymBox(10.88,1.965,14,.88,.164,3.97,0xe6f5fb)
for(let j=0;j<20;j++)gymBox(11.11,1.864,9.59+j*.462,.028,1.5,.43,0x3483af);
gymBox(11.04,1.47,14,.245,.97,3.73,glass)
for(let k=-3;k<=3;k++)gymBox(10.89,1.48,14+.51*k,.08,.98,.04,white)
for(let i=0;i<13;i++){
 let x=7.64+i*.268,y=.169+.066*i
 for(let s of [-1,1])gymPad(x,14+s*3.45,.274,2.85,stone,y,.15)
 gymPad(x,14,.275,4.04,i>5?0x79a13a:0x56842c,y,.15)
 for(let j=0;j<39;j++)gymBox(x+rand()*.14-.07,y+.116,12.09+.101*j,.125,.081,.096,(i+j*.22)%6<2?(j%2?0xd53a80:0xed5099):0x79a72f,rand(),1)
}
for(let z of [9.19,11.91,16.09,18.81]){
 gymRail([7.62,.61,z],[11.09,1.46,z],.031)
 for(let k=0;k<=4;k++)gymRail([7.63+.86*k,.25+.203*k,z],[7.63+.86*k,.61+.21*k,z],.027)
}
plaque('健康中国',8.22,.928,gymZ(14),3.51*scaleZ,.79,-pi/2,'#e7370b')
for(let z of [12.74,13.58,14.42,15.26])gymBox(8.278,.522,z,.048,.38,.047,0xa1381c)
}
// 体育馆南路的路口斑马线，留出转弯位置。
for(const x of [6.89,30.02])for(let i=-3;i<=3;i++)
 pad(x,18.52+i*.202,.579,.096,white,.15,.009)
// 新操场的西看台、主席台、红蓝座椅和外层围网
pad(18.95,33,22.5,26.85,0x689550,.088,.095)





















for(let sign of [-1,1]){
  let x=sign<0?10.94:29.28;
 for(let j=0;j<3;j++){
  let z=23.25+j*9.8
  if(sign<0&&j===1)continue;
  rod([x,.1,z],[x,5.54,z],.075);box(x,5.61,z,.17,.74,1.44,graphite)
  for(let u of [-1,0,1])for(let v of [-1,1])box(x-.105*sign,5.61+.16*v,z+.42*u,.075,.25,.28,0xf3f1d1)
 }
}
/*__FIELD__*/
// 浴室门口只留一整片水平石板，不做坡道和台阶
areas.push([49.96,105,4,6,2.36])
apron(50.05,105,4.8,8.7,.126)
pad(51.281,105.56,4.923,9.5,stone,.095,.101)
pad(46.97,109.5,4.82,2.36,stone,.095,.101)
box(49.96,1.2,105,4,2.4,6,0xe1d5b7)
box(49.96,2.43,105,4.21,.18,6.2,0x636763);for(let j=0;j<3;j++){box(49.27,2.615,103.25+j*1.81,.75,.21,.85,0xd7cdb7);box(49.27,2.735,103.25+j*1.81,.65,.03,.77,0x847d79)}
for(let j=0;j<9;j++)box(51.99,1.7,102.56+j*.61,.094,.47,.43,glass)
box(52.02,.749,105,.18,1.24,1.96,glass)
box(52.14,.785,105,.06,1.28,.052,white)
box(52.32,1.43,105,.78,.125,2.51,0x306965)
box(52.108000000000004,1.981,105,.19,.539,2.56,0x215b56)
plaque('学生浴室',52.212,1.994,105,2.15,.472,pi/2)
shrubs(52.19,102.24,5,0,.254,.178);shrubs(52.19,106.69,5,0,.246,.178)
// 无水小园，范围限定在熙园东檐和直路路缘之间。小径居中，入口朝东。

pad(70.98,94,1.8,9.42,0x748337,.088,.102)
function tileRoof(x,z,len,y,width){
 for(let k=0;k<4;k++)box(x,y+.055*k,z,width*(1-.19*k),.075,len-.043*k,0x303536)
 for(let i=0;i<=len/.093;i++)for(let side of [-1,1]){
  let b=z-len/2+i*.093,h=y+.145+.116*Math.pow(Math.abs(b-z)*2/len,4)
  rod([x,h+.153,b],[x+side*width*.54,h-.084,b],.026,0x464b4c)
 }
 box(x,y+.304,z,.082,.072,len+.08,graphite)
}
for(let s of [-1,1]){
 let z=94+s*3.43;
 box(71.727,.347,z,.135,.55,2.48,white)
 box(71.727,1.23,z,.135,.305,2.48,white)
 for(let k of [-1,1])box(71.727,.832,z+k*.943,.146,.692,.59,white)
 tileRoof(71.72,z,2.43,1.385,.32)
 box(70.95,.58,94+s*4.58,1.61,1.12,.11,white)
 box(70.95,1.2,94+s*4.58,1.74,.146,.25,graphite)
 box(71.63,.92,94+s*.83,.22,1.72,.32,white)
 for(let j=0;j<2;j++)box(71.63,.82,94+s*(1.05+1.08*j),.192,1.56,.17,white)
 box(71.63,1.46,94+s*1.56,.22,.285,1.24,white);tileRoof(71.62,94+s*1.56,1.37,1.61,.44)
}
for(let s of [-1,1]){
 for(let k=0;k<5;k++)box(71.6,1.34-k*.058,94+s*(1.29-k*.057),.184,.078,.51-k*.09,white)
 for(let k=0;k<5;k++)box(71.634,2.281+.044*k,94+s*(.825+.063*k),.169,.104,.14,graphite)
}
box(71.62,1.76,94,.21,.56,1.86,white);tileRoof(71.61,94,2.11,2.04,.54)
box(71.748,1.797,94,.045,.38,.87,0x302822)
plaque('熙园',71.778,1.795,94,.759,.289,pi/2)
for(let j=0;j<29;j++){
 let z=89.84+j*.293;
 box(70.929+.137*Math.sin(z*2),.16,z,.541,.047,.277,0xd7cbb9,.026*Math.cos(z))
 for(let x of [70.36,71.39])if(x<71||Math.abs(z-94)>.76)box(x,.235,z,.17,rand()*.19+.13,.205,j%5?0x436030:0xa39b86,j,1)
}
pad(71.52,94,1.04,1.22,stone,.16,.057)
for(let j of [90.26,91.07,96.52,97.84])trees.push([70.5,j,1.89+rand()*.47,.18,.25])
shrubs(71.895,89.63,13,0,.232,.184);shrubs(71.895,95.61,13,0,.232,.184)
// 校园道路小景
for(let x of [30.66,45.94,74.35])for(let j of [23,39,66,86]){
 if(x<32&&j>40)continue;
 lamp(x,j);box(x+.18,1.46,j,.312,.666,.04,j%3?0x7c3138:0x245880)
}
for(let [x,z,c] of [[74.78,64,0xf0eee4],[74.78,67,0x475366],[76.9,133.6,0x726251],[76.9,129,0xe5e6de],[90.88,128,0x353941]]){
 box(x,.405,z,.84,.32,1.91,c);box(x,.658,z,.744,.3,1.15,glass);box(x,.821,z,.718,.053,1,c)
 for(let s of [-1,1])for(let k of [-1,1])box(x+s*.407,.249,z+.641*k,.113,.27,.3,graphite)
}
// 校园取景点。正北沿 Z 减小的方向。地面上的图案均会接收附近建筑的投影。
const hitZones=[];
function solid(geometry,c,x,y,z,smooth=false){
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:c,roughness:.65,side:T.DoubleSide,flatShading:!smooth}));
 m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m
}
function groundTexture(tex,x,y,z,w,d,c=0xffffff){
 tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 let m=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshLambertMaterial({map:tex,color:c,transparent:true,alphaTest:.05}));
 m.rotation.x=-pi/2;m.position.set(x,y,z);m.receiveShadow=true;scene.add(m);return m
}
function apron(x,z,w,d,h=.1,c=0xd9d4c8){pad(x,z,w,d,c,h-.04,.08)}
function rimRoof(x,z,w,d,y,c=0x5c6268){
 box(x,y+.04,z,w+.1,.09,d+.1,c)
 for(let k of [-1,1]){
 box(x+k*w/2,y+.11,z,.086,.194,d+.09,0xeae7de)
 box(x,y+.11,z+k*d/2,w,.194,.084,0xeae7de)
 }
}
function plant(x,z,h=1.7,color=.18,v=.27){trees.push([x,z,h,color,v])}
function beam(x,z,xx,zz,y,w,h,c){
 box((x+xx)*.5,y,(z+zz)*.5,Math.hypot(x-xx,z-zz)+.008,h,w,c,Math.atan2(z-zz,xx-x))
}
function band(cx,cz,rx,rz,start,end,y,width,h,c,n=48){
 for(let j=0;j<n;j++){
 let a=start+j*(end-start)/n,b=a+(end-start)/n;
 beam(cx+rx*Math.cos(a),cz+rz*Math.sin(a),cx+rx*Math.cos(b),cz+rz*Math.sin(b),y,width,h,c)
 }
}
function slopingQuad(pts,c){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));g.setIndex([0,1,2,2,3,0]);g.computeVertexNormals();return solid(g,c,0,0,0)
}
function canopy(x,z,w,d,y,c){
 for(let i of [-1,1])for(let j of [-1,1])rod([x+w*i*.46,.16,z+d*j*.46],[x+w*i*.46,y,z+d*j*.46],.022,sil)
 let roof=solid(new T.ConeGeometry(1,.42,4),c,x,y+.21,z);roof.rotation.y=.7854;roof.scale.set(w*.707,1,d*.707)
 box(x,y-.04,z,w,.126,d,c)
}
// 两轮车的轮子与地面垂直，车架连到前叉与座椅。
function bikes(x,z,n,dz){
 for(let j=0;j<n;j++){
  let a=x+.091*rand(),b=z+j*dz,c=[0x20817d,0x495575,0xeca02b,0xbd492d][j%4],y=z>140?.259:z<75?.249:.275
  for(let k of [-1,1]){
   const u=a+.196*k
   for(let i=0;i<12;i++){
    let rad=i*pi/6
    rod([u+.106*Math.cos(rad),y+.106*Math.sin(rad),b],[u+.106*Math.cos(rad+pi/6),y+.106*Math.sin(rad+pi/6),b],.015,0x21282a)
   }
   for(let i=0;i<3;i++)rod([u+.09*Math.cos(i*pi/3),y+.09*Math.sin(i*pi/3),b],[u-.09*Math.cos(i*pi/3),y-.09*Math.sin(i*pi/3),b],.006,sil)
   rod([u,y,b],[a+.134*k,y+.181,b],.017,c)
   rod([a,y+.026,b],[a+.134*k,y+.181,b],.016,c)
  }
  rod([a+.196,y,b],[a,y+.026,b],.014,0x313b40)
  box(a+.119,y+.203,b,.137,.043,.079,graphite)
  box(a-.132,y+.214,b,.029,.027,.176,graphite)
  if(j%2===0)box(a-.201,y+.156,b,.105,.081,.126,0x59676a)
 }
}

function fieldLamp(x,z){
 rod([x,.09,z],[x,1.59,z],.027,graphite)
 box(x,1.68,z,.154,.233,.154,0xffe3ad);box(x,1.813,z,.217,.052,.217,graphite)
}

// 南门广场保留原碑和三杆旗。图案由用户提供的 Illustrator 画板直接输出。
{
 // 以原校徽蓝色通道以外的明暗分区作为雕刻深度，和地面共用光照。
 const crestMap=new T.TextureLoader().load('data:image/png;base64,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',()=>{dirty=true})
 crestMap.anisotropy=8
 const marble=new T.MeshStandardMaterial({roughness:.93,map:crestMap})
 marble.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 uv=vMapUv;
   vec2 delta=vec2(.00145,-.0016);
   float level=smoothstep(.24,.9,texture2D(map,uv).r);
   float lip=texture2D(map,uv+delta).r-texture2D(map,uv-delta).r;
   vec2 pix=floor(uv*559.);
   float stoneSeed=fract(sin(dot(pix,vec2(2.32,63.717)))*4358.123);
   float patina=.966+.035*sin(uv.y*71.+.99*sin(uv.x*36.))+.026*cos(uv.x*33.+uv.y*18.);
   vec3 granite=mix(vec3(.091,.089,.085),vec3(.418,.402,.365),level);
   diffuseColor.rgb=granite*(patina+.253*(stoneSeed-.5)+.39*lip);
  `)
 }
 const badge=new T.Mesh(new T.CircleGeometry(1.375,128),marble)
 badge.position.set(60,.248,158.13);badge.rotation.x=-pi/2;badge.receiveShadow=true;scene.add(badge)
 for(let [r0,w,c] of [[1.39,.038,0x635f57],[1.437,.059,0xbab5ab],[1.481,.021,0x79766c]])band(60,158.13,r0,r0,0,pi*2,.244,w,.009,c,112)

 // D 形分道，北侧直线贴近行知楼。
 apron(60,151.94,18.6,3.921,.136,0xc7c2b9)
 for(let s of [-1,1]){
  beam(60+s*6.52,149.52,60+s*6.52,150.45,.143,1.26,.018,road)
  beam(60+s*9.36,152.98,60+s*6.57,150.42,.195,1.22,.03,road)
  beam(60+s*5.7,151.8,60+s*5.6,154.46,.191,1.22,.042,road)
  for(let k=0;k<4;k++)pad(60+s*5.58,153.23+k*.16,1.07,.067,0xf0e7d2,.222,.012)
 }
 let sx=new T.Shape();sx.moveTo(-6.55,0);sx.absellipse(0,0,6.55,2.41,pi,2*pi,false,0);sx.closePath();
 for(let [k,y,c] of [[1,.213,0xe4dbc7],[.965,.243,0x7b923e]]){
  let m=solid(new T.ShapeGeometry(sx,72),c,60,y,150);m.rotation.x=-pi/2;m.scale.setScalar(k)
 }
 band(60,150.13,6.53,2.53,0,pi,.181,1.25,.056,road)
 band(60,150,6.55,2.41,0,pi,.241,.089,.068,white)
 box(60,.238,149.999,13.16,.067,.095,white)
 for(let j=0;j<135;j++){
  let a=(j+.5)*pi/135,f=rand()*.14
  box(60+5.83*Math.cos(a),.303+rand()*.042,150.046+(1.8+f)*Math.sin(a),.106,.084,.09,j%4?0xc42743:0xff8762,a,1)
 }
 for(let j=-10;j<11;j++){
  let x=60+j*.377
  box(x,.38,150.47,.359,.217+.361*rand(),.38,Math.abs(j)<5?0x274c20:0x6f9724,j,1)
 }
 for(let s of [-1,1]){
  trees.push([60+s*3.1,150.47,1.67,.032,.297])
  for(let k=0;k<4;k++)box(60+s*(1.76+.36*k),.55,150.85,.33,.38,.33,k<2?0xb1be49:0x346020,k,1)
 }
 box(60,.692,150.84,1.38,.641,.467,0x9d927b,.1,1);box(59.15,.578,150.91,.59,.47,.425,0xbab198,.16,1);
 box(61.88,.391,151.355,.809,.225,.493,0xbaaf94)
 for(let s of [-1,1]){
 let page=solid(new T.BoxGeometry(.378,.091,.455),white,61.88+s*.185,.537,151.35);page.rotation.set(.23,0,s*.09);
 for(let j=0;j<5;j++)box(61.88+s*.185,.623-j*.016,151.207+.067*j,.279,.014,.014,0x91644c)
 }
 // 行知楼北面的两组低楼、玻璃连廊、居中雨篷。
 for(let s of [-1,1]){
  const x=60+s*4.86
  areas.push([x,139.545,6.15,2.14,3.56,18])
  blockGrid(x,139.545,6.15,2.14,3.56,4,13,.637,0xe3dfd4,false);
  rimRoof(x,139.545,6.15,2.14,3.56);
  for(let k of [-1,1])box(x+k*2.98,1.955,139.45,.295,3.4,2.39,terra)
  for(let j=-6;j<=6;j++)box(x+j*.47,1.986,138.411,.041,2.82,.079,white)
  for(let j=0;j<3;j++)box(x,1.26+j*.726,138.385,5.72,.026,.038,white)
  box(x,.392,138.427,5.68,.434,.115,glass)
  for(let j=-3;j<=3;j++)box(x+.84*j,.355,138.35,.086,.68,.155,white)
  box(x,3.791,139.55,.927,.313,.99,0xddd9ce)
  box(x,3.969,139.55,.75,.059,.83,0x685f57)
 }
 box(60,1.052,139.35,3.6,2.09,2.4,0xddd9ce);rimRoof(60,139.35,3.62,2.4,2.09)
 box(60,.706,138.135,3.03,1.2,.126,glass);box(60,1.373,138.035,3.21,.178,.46,white)
 for(let i=-3;i<=3;i++)box(60+.44*i,.706,138.06,.031,1.2,.046,sil)
 for(let j=0;j<4;j++)apron(60,137.938+j*.096,3.59,.102,.19+j*.061)
 for(let i=0;i<22;i++)box(53.89+.582*i,5.116,140.218,.187,3.373,.11,0xddd9ce)
 box(60,6.655,140.153,13.97,.427,.303,white);
 for(let k of [-1,1])box(60+6.87*k,4.482,140.033,.104,4.59,.095,glass)
}
// 西门为敞开式门岗
{
 // 留出围墙与校外公交站之间的间距，机动车道两侧做抬高的石板便道。
 areas.push([3.15,48,1.69,9.38,1.98,16])
 pad(3.455,49,1.09,86,grass,-.102,.204)
 for(const [a,b] of [[8.31,17.67],[19.37,46.99],[49.01,69.21],[70.79,86.06],[87.94,89]]){
   for(const s of [-1,1]){
     const d=b-a,z=(a+b)/2
     apron(5.35+s*1.119,z,.638,d,.213,0xd9d4c8)
     box(5.35+s*.833,.113,z,.066,.226,d,0xc7c2b9)
   }
 }
 apron(3.216,48,2.67,9.82,.166,road)
 apron(5.35,48,1.604,2.02,.151,road)
 apron(6.932,48,1.565,2.02,.165,road)
 box(2.88,.631,48,.464,.995,3.86,0xe6d8bd)
 box(2.88,1.142,48,.51,.081,4.04,0xa79475)
 box(2.88,.229,48,.58,.183,4.2,0x645d56)
 plaque('天津城建大学',2.636,.726,48,3.36,.599,-pi/2,'#dca339')
 for(let s of [-1,1]){
 let z=48+s*4.219
 box(3.02,1.219,z,1.417,2.4,1.24,0xddd9ce)
 box(3.02,2.445,z,1.44,.463,1.268,0x565b59)
 for(let i=0;i<9;i++)box(3.02,.389+i*.253,z,1.426,.017,1.254,0x796c57)
 for(let k of [-1,1]){
  box(2.276,1.48,z+k*.434,.139,2.396,.267,0xefe4cd)
  box(2.306,1.035,z+k*.148,.048,1.55,.098,0x353e45)
 }
 box(3.793,.78,z-.82*s,.975,1.262,.972,0xddd9ce)
 box(3.793,1.015,z-.82*s,.997,.598,1.003,glass)
 box(3.793,1.469,z-.82*s,1.079,.136,1.145,graphite)
  canopy(3.84,s>0?49.03:46.97,.905,.91,1.073,0x305b92)
 for(let j=0;j<5;j++){
 const a=2.32+j*.466,b=48+s*1.57
 box(a,.204,b,.158,.084,.156,0xc44024)
 box(a,.329,b,.065,.27,.065,0xfd6528,0,2)
 box(a,.36,b,.067,.048,.067,white,0,2)
 }
 box(3.17,.501,48+s*2.03,.23,.734,.227,0x404b50)
 box(3.17,.779,48+s*2.884,.08,.079,1.5,white)
 for(let j=0;j<4;j++)box(3.17,.779,48+s*(2.294+j*.35),.092,.086,.161,0xc94237)
 }
}
/*__PLAZA__*/

// 东区：南端球体、西侧开敞广场、教学组团。
{
 const limestone=0xe3dfd4,iron=0x505860;
 function slab(x,z,w,d,h,id,offset=0){
  areas.push([x,z,w,d,h,id]);box(x,h/2,z,w,h,d,limestone)
  const n=Math.round((w-3.4)/.399),step=(w-3.4)/n
  for(let side of [-1,1]){
   let f=z+(d/2+.015)*side
   box(x,h*.494,f,w-3.18,h*.88,.058,0x344d5a)
   for(let j=0;j<4;j++)box(x,.878+j*(h-.69)/4,f+.032*side,w-3.13,.114,.1,0x72777b)
   for(let i=0;i<=n;i++)box(x-w/2+1.7+step*i,h*.53,f+.094*side,i%4?.093:.143,h*.918,.27,limestone)
   for(let s of [-1,1]){
    for(let j=0;j<3;j++)for(let k=0;k<4;k++)box(x+s*(w*.5-.41-j*.353),.703+.824*k,f,.163,.526,.067,glass)
    for(let j=0;j<3;j++)box(x+s*w*.5,1.994,z+side*(.39+j*.313),.062,2.733,.15,glass)
   }
   let l=x+offset
   box(l,1.985,f+.112*side,1.411,3.57,.162,glass)
   box(l,.946,f+.32*side,1.886,.166,.825,white)
   for(let k of [-1,1])box(l+k*.731,1.899,f+.145*side,.12,3.646,.317,0xddd9ce)
   for(let j=-2;j<=2;j++)box(l+j*.254,.49,f+.23*side,.034,.858,.094,sil)
   for(let j=0;j<3;j++)apron(l,f+side*(.68-.167*j),2.14,.2,.135+j*.054)
  }
  rimRoof(x,z,w,d,h,iron)
  box(x-w*.31,h+.337,z,1.74,.485,1.216,limestone);rimRoof(x-w*.31,z,1.74,1.216,h+.568)
  box(x+1.4,h+.157,z,w*.301,.145,.408,0x727b82)
  for(let j=0;j<6;j++)box(x+.13+j*.57,h+.236,z,.049,.032,.445,0xbbc1c3)
 }
 function link(x,z,w,d,h,id){
  areas.push([x,z,w,d,h,id]);box(x,h*.5,z,w,h,d,limestone)
  for(let s of [-1,1]){
   box(x+s*w/2,h*.471,z,.072,h*.85,d-.38,glass)
   for(let i=1;i<d/.363;i++)box(x+s*(w/2+.081),h*.471,z-d/2+.357*i,.217,h*.861,.081,limestone)
  }
  rimRoof(x,z,w,d,h)
 }
 for(let z of [12.9,20.5,28.5,35.8,43.4,53,63.7,71.1])apron(82.94,z,15.84,6.7,.088)
 for(let [z,dx,id] of [[11.74,.7,29],[20.84,-.03,29],[27.24,0,24],[41.86,.32,24],[52.71,-.26,23],[63.05,0,23],[70.77,.78,22]]){
  slab(82.64+dx,z,13.8+rand()*.611,3.515,3.91+rand()*.423,id,id===24?-3.467:.45)
  for(let s of [-1,1])for(let i=0;i<3;i++){
   if(z<13&&i===0)continue;plant(82.53+s*(3.196+i*1.45),z+2.89,1.407+rand()*.563,i===1?2:.12)
   shrubs(82.53+s*(2.699+i*1.45),z+2.904,5,s*.247,0,.187)
  }
 }
 // 控制与机械工程学院南侧、计算机学院北侧独立的中间机房。
 const lab=82.114
 areas.push([lab,16.54,6.36,3.709,2.791,38])
 apron(lab,16.532,7.195,4.918,.131,0xc7c2b9)
 blockGrid(lab,16.54,6.36,3.709,2.792,3,11,.427,0xe3dfd4,false)
 rimRoof(lab,16.54,6.391,3.726,2.865,0x727679)
 for(let k of [-1,1]){
  for(let j=0;j<4;j++){
   let a=lab+k*3.223,b=15.211+j*.817
   box(a,1.584,b,.102,1.857,.637,glass)
   for(let i of [1.254,1.899])box(a+k*.069,i,b,.079,.145,.672,limestone)
  }
  for(let i=0;i<3;i++){
   box(lab+k*1.756,3.101,15.714+i*.86,.704,.312,.586,0xdbd8ca)
   box(lab+k*1.756,3.268,15.714+i*.86,.221,.034,.221,0x59626a,0,2)
  }
 }
 box(lab-3.268,.664,16.524,.224,1.042,1.635,glass)
 box(lab-3.532,1.163,16.524,.839,.102,2.146,limestone)
 box(lab-3.975,1.173,16.524,.094,.24,1.587,0x465461)
 stripLabel('机　房',lab-4.03,1.172,16.524,.984,.206,-pi/2)
 apron(76.921,16.53,4.126,2.432,.133)
 for(let z of [14.659,18.446])for(let x of [75.395,76.738,87.953,89.814])plant(x,z,1.684,x<76?.15:.429)
 for(let [z,x,title] of [[11.74,80.761,'控制与机械工程学院'],[20.84,79.481,'计算机与信息工程学院']]){
  box(x,1.391,z+2.025,4.811,.411,.161,0x465566)
  stripLabel(title,x,1.397,z+2.11,4.476,.355)
 }
 // 建筑艺术馆：一个水平体量，中间留出开放前场。
 link(77.462,30.411,2.66,2.8,3.337,24);
 box(85.14,1.306,34.615,8.261,2.603,6.886,0xceaf91);areas.push([85.14,34.615,8.261,6.886,2.61,24])
 rimRoof(85.14,34.615,8.291,6.896,2.637,0xe7dcca)
 for(let k=0;k<9;k++)for(let j=0;j<6;j++)box(81.591+.898*k,2.743,31.837+1.103*j,.062,.058,.184,0xa2958b)
 for(let i=0;i<7;i++)box(80.996,1.251,31.886+i*.883,.05,.41,.064,0x664f40)
 apron(77.824,35.6,6.343,7.04,.105)
 // 土木与外国语学院的连接楼、通廊、绿化内院。
 apron(82.499,57.766,14.76,7.613,.097)
 link(88.222,57.795,3.286,5.581,3.695,23)
 for(let s of [-1,1])for(let k=1;k<=3;k++){
 box(88.235,.953*k,57.84+s*3.132,1.943,.144,1.43,0xc9bcb0)
 box(87.32,.953*k+.23,57.84+s*3.132,.101,.338,1.119,limestone)
 }
 box(85.2,1.096,57.8,3.772,2.196,4.25,0xd5c5ac)
 rimRoof(85.2,57.8,3.814,4.29,2.196)
 box(83.261,.489,57.8,.164,.81,3.876,glass)
 for(let j=-2;j<=2;j++)box(83.086,.54,57.8+j*.896,.224,1.08,.144,limestone)
 box(83.143,1.434,57.8,.44,.871,4.366,0xdac7ad)
 for(let x=76.4;x<84;x+=1.76)apron(x,57.93,.096,6.294,.11,white)
 for(let z of [55.31,56.92,58.54,60.15])apron(79.635,z,6.88,.101,.114,white)
 for(let j=-1;j<=1;j++)plant(75.68,57.85+j*1.598,1.802,2)
 for(let z of [23.84,45.37,60.89,67.2,74.23]){
  for(let i=0;i<6;i++)plant(76.1+i*2.618,z,1.35+rand()*.563,i%2?.51:.06)
 }
 const x=81.324,z=80.34,y=2.101,R=3.23
 areas.push([x,z,7.17,7.17,5.276,21],[87.654,79.831,5.398,8.319,2.436,21])
 apron(83,79.974,16.47,11.819,.115)
 for(let i=0;i<=8;i++)apron(75.47+i*1.896,80,.107,11.51,.127,white)
 for(let i=0;i<=5;i++)apron(83,75.233+i*1.917,16.1,.107,.131,white)
 box(87.6,1.174,79.84,5.526,2.339,8.467,limestone)
 box(86.498,1.175,77.382,4.4,2.35,3.551,limestone)
 rimRoof(87.63,79.84,5.58,8.47,2.343,0x454e5c)
 box(86.43,2.391,77.387,4.5,.092,3.548,0x454e5c)
 for(let i=0;i<14;i++)for(let j=0;j<2;j++)box(85.19+.359*i,.7+j*.932,84.086,.183,.731,.038,glass)
 for(let i=0;i<20;i++)box(90.37,1.22,75.99+.393*i,.06,1.708,.195,glass)
 for(let i=0;i<6;i++)box(x,.166+i*.09,z,3.802-i*.148,.167,3.802-i*.148,0xdbd6c7,0,2)
 box(x,1.195,z,2.957,1.556,2.957,glass,0,2)
 for(let j=0;j<48;j++){let a=j*pi/24;box(x+2.965*Math.cos(a),1.24,z+2.965*Math.sin(a),.12,1.581,.067,sil,-a)}
 // 球面由交错的纬圈组成，三角格线贴合每一块面板。
 const pts=[],colors=[],N=44,rows=11,meshPt=(i,j)=>{
 let lon=(j+(i%2)*.5)*2*pi/N,lat=pi*.5*i/rows
 return [x+R*Math.cos(lat)*Math.cos(lon),y+R*Math.sin(lat),z+R*Math.cos(lat)*Math.sin(lon)]
 }
 function facet(a,b,c){
 pts.push(...a,...b,...c)
 let t=new T.Color([0xb8b9b3,0xc3c6c4,0xcdd0cb,0xddd9c8,0xacaeae][Math.floor(rand()*5)])
 for(let k=0;k<3;k++)colors.push(...t.toArray())
 }
 for(let i=0;i<rows;i++)for(let k=0;k<N;k++){
  let a=meshPt(i,k),b=meshPt(i,k+1),u=meshPt(i+1,k+i%2),v=meshPt(i+1,k+1+i%2)
  facet(a,b,u);rod(a,b,.0153,0x73736e);rod(a,u,.0153,0x73736e)
  if(i<rows-1){facet(b,u,v);rod(b,u,.0153,0x73736e)}
 }
 let shell=new T.BufferGeometry();shell.setAttribute('position',new T.Float32BufferAttribute(pts,3));shell.setAttribute('color',new T.Float32BufferAttribute(colors,3));shell.computeVertexNormals()
 let ball=solid(shell,white,0,0,0);ball.material.vertexColors=true;ball.material.roughness=.39;ball.material.metalness=.16
 let annulus=new T.Shape();annulus.absarc(0,0,5.626,0,pi*2);let hole=new T.Path();hole.absarc(0,0,3.967,0,2*pi,true);annulus.holes.push(hole)
 let ring=solid(new T.ExtrudeGeometry(annulus,{depth:.151,bevelEnabled:true,bevelSegments:2,bevelThickness:.023,bevelSize:.025,curveSegments:96}),0xeeeae1,x,2.516,z,true);ring.rotation.x=-pi/2
 for(let radius of [4.105,4.525,5.01,5.476])band(x,z,radius,radius,0,pi*2,2.692,.019,.012,0xc9c5b9,112)
 for(let i=0;i<24;i++){
  let a=i*pi/12,xx=x+4.883*Math.cos(a),zz=z+4.883*Math.sin(a)
  if(xx<84.75)rod([xx,.15,zz],[xx,2.508,zz],.064,0x9d9d94)
  beam(x+4*Math.cos(a),z+4*Math.sin(a),x+5.59*Math.cos(a),z+5.59*Math.sin(a),2.691,.024,.014,0xd4d2cb)
 }
 for(let j=0;j<5;j++){plant(75.26,75.83+j*2.18,1.237+rand()*.7,j%2?.11:2);plant(90.82,75.83+j*2.18,1.84,.09)}
}

// 宿舍分区与二餐西侧
{
 const stucco=0xeae7de,pale=0xddd9ce,roof=0x5b5d5c
 function dorm(x,z,w,d,id=7,col=stucco,h=3.479){
  areas.push([x,z,w,d,h,id]);apron(x,z,w+.263,d+.22,.103)
  box(x,h/2,z,w,h,d,col)
  const n=Math.floor(w/.728),dp=w/n
  for(let j=0;j<6;j++){
   const y=(h-.174)/6*(j+.5)+.137
   box(x,y,z,w-.357,.314,d+.039,0x405866)
   box(x,y+.057,z,w-.297,.021,d+.061,0xb3b6b1)
   box(x,y-.17,z,w+.074,.041,d+.092,0xb1ada4)
   for(let s of [-1,1])box(x+s*(w*.5),y,z,.05,.289,.269,glass)
   if(j>0)for(let k=1;k<n;k+=3){
    let a=x-w/2+k*dp+.197
    box(a,y-.067,z+d/2+.061,.163,.121,.131,0xe8e6db)
    box(a,y-.067,z+d/2+.13,.122,.084,.017,0x67686c)
   }
  }
  for(let i=1;i<n;i++){
   let a=x-w/2+dp*i
   box(a,h*.5,z,i%4===0?.215:.156,h,d+.085,col)
   box(a-dp*.5,h*.482,z,.028,h*.935,d+.054,0xcecec6)
  }
  rimRoof(x,z,w,d,h,roof)
  for(let s of [-1,1]){
   box(x+s*(w/2-.191),h/2,z,.281,h,d+.121,col)
   if(w>4)box(x+s*.317*w,h+.232,z,.963,.324,d*.579,0xe6dfd0)
   if(w>4)box(x+s*.317*w,h+.411,z,1.038,.059,d*.603,0x918c7b)
  }
  if(w>4)for(let k=-4;k<=4;k++)box(x+w*k*.086,h+.169,z-.883,.059,.188,.056,0xa8a8a2)
  if(z<70){  box(x,.442,z+d/2+.064,.777,.651,.161,glass);box(x,.804,z+d/2+.165,1.28,.098,.536,col)}
 }
 /*__DISTRICT__*/
 // 熙园南侧两栋对向 L 型宿舍，折角分别落在东端和西端。
 for(let s of [-1,1]){
  dorm(62.939,105.473+s*2.728,13.962,2.445,26,0xe9ded1)
  let x=62.939+s*5.808,z=105.473+s*.902
  dorm(x,z,2.346,1.272,26,0xe9ded1)
  for(let k=0;k<6;k++)box(x-s*1.211,.438+k*.527,z,.089,.352,.712,glass)
  for(let j=0;j<6;j++)plant(58.614+j*1.696,105.47+s*.947,1.491+rand()*.314,j%3?.11:.59)
  apron(62.939,105.471+s*.843,10.6,.98,.139,0x778445)
 }
 apron(62.95,105.479,16.538,.716,.135,0xc7bba7)
 for(let i of [-1,1]){
  let x=62.946+i*4.397;
  box(x,.938,105.47,.549,.1,3.114,0xae9e89)
  for(let s of [-1,1])for(let j=-1;j<=1;j++)box(x+s*.233,.506,105.47+j*1.34,.051,.92,.061,white)
 }
 // 熙园西边小路通往独立商业内街。
 for(let z of [90.828,97.114])dorm(51.034,z,11.311,2.871,7,0xe9e5da)
 apron(60.18,94.068,7.567,11.477,.144)
 apron(62.829,95.976,2.843,8.049,.161,road)
 
 apron(54.61,94.051,15.324,3.417,.149,0xbcb6ac)
 for(let z of [91.176,97.205]){
  let south=z>94,s=south?-1:1,f=z+1.079*s;
  areas.push([59.421,z,4.998,2.155,2.129,25])
  box(59.421,1.109,z,4.998,2.155,2.155,0x965339)
  rimRoof(59.421,z,5,2.169,2.168,0x6d6969)
  box(59.421,1.617,f,5.024,1.129,.136,0xf0efdf)
  for(let j=0;j<=16;j++)box(56.934+j*.311,1.673,f+s*.093,.051,1.32,.093,0x382f2b)
  for(let k=0;k<3;k++)box(59.421,1.16+k*.387,f+s*.102,5,.064,.091,0x403631)
  for(let j=0;j<3;j++){
   if(south&&j<2)continue;let x=57.784+1.655*j
   const [txt,color]=[ ['蜜雪冰城',0xc4282c],['瑞幸咖啡',0x1b3878],['益禾堂',0x22815d],['便利店',0x4f8465],['烘焙',0xad6b38],['水果店',0x4c752e]][j+(south?3:0)]
   box(x,.636,f+s*.036,1.448,.928,.122,glass)
   for(let k of [-1,0,1])box(x+.436*k,.62,f+s*.112,.035,.848,.039,white)
   for(let k of [-1,1]){
    box(x+k*.093,.55,f+s*.147,.022,.184,.031,0xf4deac)
    box(x+k*.492,.553,f+s*.152,.185,.262,.028,k===1?color:0xf2dfb3)
    box(x+k*.492,.606,f+s*.17,.136,.036,.018,k===1?white:color)
    box(x+k*.492,.526,f+s*.17,.096,.02,.018,k===1?white:color)
   }
   box(x,.811,f+s*.147,1.447,.034,.027,0x87614e)
   box(x,1.058,f+s*.176,1.56,.225,.158,color)
   stripLabel(txt,x,1.062,f+s*.264,1.346,.203,south?pi:0)
   box(x+.102,1.688,f+s*.213,.365,.994,.147,color)
   Array.from(txt).forEach((ch,m)=>stripLabel(ch,x+.102,2.04-.228*m,f+s*.293,.251,.229,south?pi:0))
  }
 }

 bikes(61.318,96.549,6,.303)
 for(let z of [92.63,95.335,98.834]){
  plant(64.046,z,1.593,.051,.08);if(z>97)fieldLamp(61.438,z)
 }
 for(let z of [92.813,95.163])for(let i=0;i<5;i++)plant(47.18+i*1.93,z,1.589+rand()*.437,i%3?.075:.393)
 hitZones.push([59.42,94,5.49,3.631,.546,25],[62.93,105.456,14.03,2.99,.76,26])
 // 熙园的灰瓦屋脊、红砖深门洞、暖木吊顶和通高落地窗
 areas.push([67.1,94,5.5,8,3.311,2])
 apron(67.1,94.44,5.733,9.635,.134)
 box(67.1,1.598,93.534,5.47,3.115,7.023,stucco)
 box(67.1,.848,93.555,5.519,1.341,7.124,glass)
 for(let k of [-1,1]){
  for(let j=0;j<=8;j++){
   let z=90.249+j*.786
   box(67.1+k*2.741,2.26,z,.084,.751,.459,glass)
   box(67.1+k*2.753,2.274,z,.11,.043,.487,sil)
   box(67.1+k*2.781,.864,z,.102,1.445,.12,0x9b5b48)
  }
  box(67.1+k*2.771,1.569,93.58,.106,.183,7.135,white)
 }
 rimRoof(67.1,93.535,5.474,7.032,3.107)
 for(let j=-1;j<=1;j++){
  let z=93.525+j*2.31
  for(let k of [-1,1]){
   const m=solid(new T.BoxGeometry(5.715,.095,1.272),0x48535c,67.103,3.43,z+k*.586);m.rotation.x=k*.326
   for(let a=0;a<33;a++)rod([64.37+.171*a,3.679,z],[64.37+.171*a,3.278,z+k*1.192],.019,0x63717a)
  }
  box(67.104,3.689,z,5.851,.109,.109,0x3d4649)
 }
 const brick=0x874a39
 for(let s of [-1,1])box(67.1+s*2.47,1.543,97.363,.591,2.987,1.358,brick)
 box(67.1,2.886,97.343,5.54,.473,1.492,brick)
 box(67.1,2.645,97.585,4.384,.104,1.045,0xb57645)
 box(67.13,1.484,97.116,4.394,2.532,.091,0x50342b)
 box(66.794,1.445,97.294,1.791,2.45,.37,brick);for(let j=0;j<17;j++)box(66.794,.5+j*.13,97.482,1.79,.008,.006,0x5b3426)
 box(68.552,1.49,97.195,1.758,2.389,.091,0xcd9968)
 box(65.525,1.423,97.164,.842,2.342,.064,0x435561)
 for(let x of [65.121,65.534,65.904,67.718,68.196,68.751,69.32])box(x,1.459,97.247,.043,2.332,.059,graphite)
 for(let h of [.46,1.267,2.104])box(68.552,h,97.252,1.751,.051,.045,graphite)
 stripLabel('熙 园',66.794,1.842,97.488,1.317,.539,0,'#ffedbc')
 stripLabel('学 术 交 流 中 心',66.794,1.469,97.488,1.507,.194)
 for(let j=-2;j<=2;j++)box(67.1+j*.873,2.581,97.742,.063,.037,.063,0xffe8a6,0,2)
 for(let i=0;i<4;i++)apron(67.1,98.523-i*.175,4.334,.179,.19+i*.072)
 apron(67.1,97.741,4.281,1.026,.436,0x96867a)
 for(let s of [-1,1]){plant(67.1+s*2.476,98.539,2.102,.15,.162);shrubs(67.1+s*2.463,98.596,4,0,.167,.228)}
}

// 新操场。把连续弯道、起跑刻线和足球场一次印在同一块场地上，避免远处闪动。
{
 let art=sheet(1536,2048);art.scale(1536/18.6,2048/26.1);art.translate(9.3,13.05)
 function rect(x,z,w,d,c){art.fillStyle=c;art.fillRect(x-w/2,z-d/2,w,d)}
 function stroke(x,z,w,d){art.strokeRect(x-w/2,z-d/2,w,d)}
 function oval(rad,c){
 art.beginPath();art.arc(0,-4.576,rad,pi,2*pi);art.arc(0,4.576,rad,0,pi);art.closePath();if(c){art.fillStyle=c;art.fill()}else art.stroke()
 }
 function arc(x,z,r,a,b){art.beginPath();art.arc(x,z,r,a,b);art.stroke()}
 rect(0,0,18.6,26.1,'#478055')
 oval(8.26,'#ca5843')
 art.strokeStyle='#f6d8ba';art.lineWidth=.028;
 for(let i=0;i<9;i++)oval(8.245-i*.258)
 rect(0,0,11.9,15.91,'#679c42')
 for(let i=0;i<8;i++)rect(0,-7.466+i*1.991,11.91,.995,'#74a248')
 art.strokeStyle='#f9f6e5';art.lineWidth=.054;stroke(0,0,11.814,15.83);arc(0,0,1.649,0,pi*2);rect(0,0,11.819,.049,'#eff6df')
 for(let s of [-1,1]){
  stroke(0,6.831*s,6.203,2.134);stroke(0,7.473*s,3.009,.895)
  arc(0,s*6.339,1.092,s>0?3.721:.577,s>0?5.703:2.564)
  for(let j of [-1,1]){
   art.beginPath();art.moveTo(j*.435,8.343*s);art.lineTo(j*4.457,8.343*s);art.lineTo(j*2.956,9.979*s);art.closePath();art.fillStyle='#488b79';art.fill()
  }
  rect(s*7.31,4.133*s,2.011,.048,'#fff4e0')
  art.font='bold .19px Arial';art.textAlign='center';art.fillStyle='#fff6eb'
  for(let j=0;j<8;j++){let a=(6.306+j*.258)*s;art.fillText(String(j+1),a,4.131*s+.228);rect(a,s*(3.755-.242*j),.249,.041,'#fff7dc')}
 }
 for(let i=0;i<50000;i++)rect(rand()*18.6-9.3,rand()*26.1-13.05,.026,.032,i%2?'#fff9c627':'#210e0619')
 groundTexture(new T.CanvasTexture(art.canvas),19.657,.184,33,18.6,26.1)
 for(let s of [-1,1]){
  let z=33+s*7.919
  for(let j of [-1,1]){
   rod([19.657+j*.851,.177,z],[19.657+j*.851,.879,z],.032,white)
   rod([19.657+j*.851,.879,z],[19.657+j*.851,.187,z+s*.455],.025,white)
  }
  box(19.657,.868,z,1.76,.057,.057,white)
  for(let i=-8;i<=8;i++)rod([19.657+i*.103,.863,z],[19.657+i*.103,.194,z+s*.455],.008,white)
  for(let i=0;i<5;i++)box(19.657,.188+.124*i,z+s*(.452-.08*i),1.687,.011,.016,white)
 }
 // 看台西立面与入口。遮棚只盖住中央主席台。
 areas.push([7.797,33,2.18,18.945,2.258,28])
 apron(7.706,33,2.915,21.712,.157)
 box(7.838,1.115,33,1.727,2.08,18.894,0xddd9ce)
 for(let i=0;i<2;i++){
 box(6.944,.657+i*.801,33,.093,.571,18.484,glass)
 for(let j=0;j<42;j++)box(6.874,.661+i*.8,23.858+j*.445,.077,.67,j%4?.067:.171,0xefe6d1)
 }
 rimRoof(7.85,33,1.837,18.994,2.164,0x92969c)
 box(6.891,1.874,33,.17,.537,5.372,0xeee7d7)
 stripLabel('天 津 城 建 大 学',6.797,1.899,33,4.716,.464,-pi/2,'#983e2e')
 box(6.814,.704,33,.178,1.04,2.594,glass)
 for(let i=-2;i<=2;i++)box(6.714,.708,33+i*.515,.044,1.017,.061,white)
 box(6.642,1.238,33,.615,.093,2.941,0xc2c9c6)
 for(let j=0;j<9;j++){
  let x=10.963-j*.273,h=.34+j*.188
  box(x,h/2,33,.28,h,17.98,0xbdbeba)
  for(let k=0;k<8;k++){
   if(j>=5&&(k===3||k===4))continue;
   let z=25.175+2.23*k,c=k===0||k===7?0x4279a2:k===3||k===4?0xb83b3a:k%2?0x869dba:0xb96c6b
   for(let l=-4;l<=4;l++)box(x,h+.061,z+l*.215,.155,.126,.182,c)
  }
 }
 box(8.938,1.542,33,1.278,.225,4.166,0xc34435)
 box(8.88,1.977,33,.528,.624,4.134,glass)
 for(let j=0;j<9;j++){
 let z=28.456+j*1.136
 rod([8.418,2.238,z],[8.418,3.533,z],.046)
 rod([8.41,2.631,z],[10.696,3.336,z],.032)
 rod([8.296,3.373,z],[11.024,3.373,z],.048)
 }
 box(9.655,3.445,33,2.951,.143,9.428,0xe2e5e1)
 for(let j=0;j<36;j++)box(9.655,3.527,28.4+j*.262,2.911,.022,.031,0xb2b7b7)
 box(10.359,2.628,33,.131,.568,4.706,0x992a2b);stripLabel('天津城建大学',10.433,2.623,33,3.447,.458,pi/2)
 for(let z of [24.09,25.7,27.29,28.883,30.482,35.644,37.311,38.938,40.639,42.078])plant(6.525,z,1.351+rand()*.333,2,.21)
 // 西南角两张球台
 apron(9.349,44.05,4.19,3.206,.192,0x568472)
 for(let z of [43.348,44.752]){
  let x=9.444
  box(x,.483,z,1.825,.096,1.02,0x1f5594)
  for(let s of [-1,1]){
   for(let k of [-1,1])box(x+s*.659,.346,z+k*.386,.054,.34,.057,0x203958)
   box(x+s*.881,.537,z,.02,.012,1.017,white)
   box(x,.538,z+s*.489,1.811,.012,.02,white)
   box(x,.611,z+s*.516,.034,.225,.028,graphite)
  }
  box(x,.54,z,1.808,.011,.018,white);box(x,.616,z,.018,.171,1.037,0x213956);box(x,.701,z,.023,.018,1.082,white)
 }
 hitZones.push([9.44,44.085,3.1,2.935,.73,27],[19.657,33,17.068,25.4,.2,5])
}

/*__LAKE__*/
// 篮球场。围网与新操场同色，南侧朝新路留两组开口。
{
 const ctx=sheet(1280,1792),ink='#f7edd7',teal=0x195b4e
 ctx.scale(1280/12.28,1792/17.187)
 ctx.fillStyle='#b65b42';ctx.fillRect(0,0,12.28,17.187)
 ctx.lineWidth=.021;ctx.strokeStyle=ink
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
  let x=1.76+i*2.92,z=3.012+j*5.58
  ctx.save();ctx.translate(x,z)
  ctx.fillStyle=i%2===0?'#49826b':'#42846e';ctx.fillRect(-1.38,-2.7,2.76,5.4)
  ctx.strokeRect(-1.316,-2.563,2.632,5.126)
  ctx.beginPath();ctx.moveTo(-1.32,0);ctx.lineTo(1.32,0);ctx.stroke()
  ctx.beginPath();ctx.arc(0,0,.331,0,pi*2);ctx.stroke()
  for(let k=0;k<2;k++){
   ctx.rotate(pi);ctx.fillStyle='#bf6749';ctx.fillRect(-.439,1.512,.878,1.05)
   ctx.strokeRect(-.439,1.512,.878,1.05)
   ctx.beginPath();ctx.arc(0,1.51,.337,0,pi*2);ctx.stroke()
   ctx.beginPath();ctx.moveTo(-1.184,2.56);ctx.lineTo(-1.184,2.03);ctx.arc(0,2.031,1.184,pi,2*pi);ctx.lineTo(1.184,2.56);ctx.stroke()
   let s=k===0?1:-1,u=32.999+x,v=9.124+z+2.639*s
   box(u,.414,v,.091,.617,.109,teal)
   box(u,.207,v,.186,.159,.164,teal)
   rod([u,.537,v],[u,.753,v-.293*s],.029,teal)
   box(u,.75,v-.314*s,.37,.212,.033,0xece5d9)
   box(u,.727,v-.339*s,.153,.113,.019,0xc15433)
   box(u,.728,v-.351*s,.123,.085,.017,white)
   for(let m=0;m<8;m++){
    let a=pi*m/4,b=pi*(m+1)/4
    beam(u+.068*Math.cos(a),v-.43*s+.068*Math.sin(a),u+.068*Math.cos(b),v-.43*s+.068*Math.sin(b),.674,.014,.015,0xe75212)
   }
  }
  ctx.restore()
 }
 for(let i=0;i<28000;i++){ctx.fillStyle=i%2?'#fff9c623':'#210e0619';ctx.fillRect(rand()*12.28,rand()*17.18,.021,.017)}
 groundTexture(new T.CanvasTexture(ctx.canvas),39.139,.138,17.718,12.28,17.187)
 const meshCtx=sheet(64)
 meshCtx.strokeStyle='#105542';meshCtx.lineWidth=3.4
 meshCtx.beginPath();meshCtx.moveTo(0,32);meshCtx.lineTo(32,0);meshCtx.lineTo(64,32);meshCtx.lineTo(32,64);meshCtx.closePath();meshCtx.stroke()
 function wireFence(x,z,X,Z){
  let len=Math.hypot(X-x,Z-z),m=Math.ceil(len/1.19),a=Math.atan2(z-Z,X-x)
  for(let j=0;j<=m;j++){
   let u=x+(X-x)*j/m,v=z+(Z-z)*j/m
   box(u,.799,v,.049,1.413,.049,0x154f45)
   box(u,.209,v,.089,.181,.086,0x738278)
  }
  for(let h of [.205,.769,1.459])beam(x,z,X,Z,h,.037,.037,teal)
  const tex=atlas(meshCtx);tex.repeat.set(Math.round(len*7.7),10);tex.colorSpace=T.SRGBColorSpace
  let netting=new T.Mesh(new T.PlaneGeometry(len,1.239),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.89,side:T.DoubleSide,depthWrite:false}))
  netting.rotation.y=a;netting.position.set((X+x)/2,.832,(Z+z)/2);scene.add(netting)
 }
 wireFence(32.94,9.093,45.32,9.093);wireFence(32.94,26.367,32.94,9.093);wireFence(45.32,9.093,45.32,26.367)
 for(let [x,X] of [[32.94,35.15],[36.178,42.096],[43.147,45.32]])wireFence(x,26.365,X,26.365)
 for(let x of [35.667,42.62])apron(x,26.435,1.03,.472,.136)
 for(let x of [33.02,45.249])for(let z of [9.178,17.687,26.319]){
  rod([x,.15,z],[x,2.858,z],.039,sil)
  box(x,2.866,z,.128,.277,.68,graphite)
  for(let j=-1;j<=1;j++)box(x+(x>40?-.072:.072),2.869,z+.198*j,.047,.21,.169,white)
 }
 hitZones.push([39.139,17.718,12.28,17.187,.55,30])
}

// 鸣飞湖旧址与北边的工地。南边保留原广场一角和防尘网，北边是基坑与塔吊。
{
 const dust=0x957456,steel=0x6a6965,ochre=0xda9326,gold=0xf9b733
 function hoard(x,z,X,Z,c=0xd4d2c9,h=.863){
  let n=Math.ceil(Math.hypot(X-x,Z-z)/1.132)
  for(let j=0;j<n;j++){
   let a=x+(X-x)*j/n,b=z+(Z-z)*j/n,u=a+(X-x)/n,v=b+(Z-z)/n
   beam(a,b,u,v,h/2+.086,.063,h,c)
   beam(a,b,u,v,h+.093,.087,.057,0xb2b2ac)
   beam(a,b,u,v,.141,.095,.159,0x736f64)
   box(a,.502,b,.058,h+.127,.069,sil)
  }
 }
 function earth(x,z,w,d,top,roughness){
  const nx=72,nz=58,patch=new T.PlaneGeometry(w,d,nx,nz)
  patch.rotateX(-pi/2)
  let pos=patch.attributes.position,col=[]
  for(let i=0;i<pos.count;i++){
   const u=pos.getX(i),v=pos.getZ(i),t=Math.max(.075,Math.min(1,w/2-Math.abs(u),d/2-Math.abs(v)))
   let a=.092*Math.sin(1.8*u+v*.33)+.056*Math.cos(v*2.3+u*.39)+.049*Math.sin(v*.815-u*1.9)
   let p=Math.hypot((u+1.3)*.53,(v-.46)*.71)
   pos.setY(i,top+t*roughness*(.161+a+Math.exp(-p*p)*.33+.051*rand()))
   let tone=new T.Color((i%(nx+1))%12===0?0x357365:0x349678)
   tone.multiplyScalar(.80+.217*rand()+.081*Math.sin(u*5))
   col.push(...tone.toArray())
  }
  patch.setAttribute('color',new T.Float32BufferAttribute(col,3));patch.computeVertexNormals()
  let mesh=solid(patch,white,x,0,z,true)
  mesh.material.vertexColors=true
  mesh.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 weave=fract(vViewPosition.xy*91.);
   float threads=(weave.x-.5)*(weave.y-.5);
   diffuseColor.rgb*=.97+threads*.19;
  `)}
 }
 function excavator(x,z,s){
  const c=0xe49934
  for(let k of [-1,1]){
   box(x,.344,z+k*.313,.986,.207,.179,0x3f403c)
   for(let j=-2;j<=2;j++)box(x+j*.176,.352,z+k*.404,.086,.081,.036,steel,0,1)
  }
  box(x,.47,z,.317,.126,.317,graphite,0,2)
  box(x-s*.146,.611,z,.96,.244,.716,c)
  box(x-s*.529,.732,z,.296,.169,.684,ochre)
  box(x-s*.538,.759,z+.349,.253,.115,.04,graphite)
  box(x+.028*s,.905,z+.177,.486,.42,.349,glass)
  box(x+.028*s,1.137,z+.177,.549,.075,.399,graphite)
  for(let j of [-1,1])box(x+s*.209*j,.91,z+.354,.042,.419,.042,0x484449)
  const pt=(u,h,k=0)=>[x+s*u,h,z-.172+k]
  rod(pt(.073,.638),pt(.489,1.413),.092,c);rod(pt(.489,1.413),pt(1.184,1.589),.082,c)
  rod(pt(1.084,1.71),pt(1.415,.548),.067,c)
  rod(pt(.264,.651,.085),pt(.669,1.434,.085),.037,steel)
  rod(pt(.536,1.516),pt(1.108,1.736),.028,graphite)
  rod(pt(1.234,1.493),pt(1.452,.68),.029,sil)
  let bucket=solid(new T.BoxGeometry(.31,.19,.377),0x695543,x+s*1.356,.46,z-.172)
  bucket.rotation.z=s*.28
 }
 apron(63.44,129.012,14.794,13.271,.107,dust)
 earth(63.541,128.03,14.267,10.652,.121,.815)
 for(let seg of [[55.982,135.601,55.982,123.92],[55.982,123.92,57.245,122.354],[57.245,122.354,68.339,122.354],[69.851,122.354,70.937,123.772],[70.937,123.772,70.937,135.601],[70.937,135.601,68.671,135.601],[68.671,135.601,68.671,133.609],[68.671,133.609,60.661,133.609],[60.661,133.609,60.661,135.601],[60.661,135.601,55.982,135.601]])hoard(...seg)
 apron(64.646,134.961,7.762,2.426,.157,0xbcb6ac)
 for(let i=0;i<9;i++)apron(60.857+i*.943,134.966,.035,2.421,.163,0x777674)
 for(let i=0;i<3;i++)apron(64.655,134.044+i*.932,7.755,.035,.164,0x787571)
 for(let j=0;j<86;j++)box(56.339+rand()*4.052,.119,133.663+rand()*1.734,.04+rand()*.112,.043+rand()*.071,.064+rand()*.139,rand()<.4?0x85796c:0x686154,rand(),1)
 excavator(57.525,126.186,1);excavator(58.635,124.592,1)
 box(58.044,.571,135.664,2.238,.573,.057,0x286067);stripLabel('施工中',58.046,.581,135.697,1.771,.471)
 for(let j=0;j<2;j++)for(let k=0;k<7;k++){
  let u=66.884+.31*k,v=123.603+j*.285
  box(u,.388,v,.227,.179,.515,0xc58043)
 }
 // 北边围挡、板房和基础梁。
 apron(63.48,115.457,14.86,8.97,.116,0xa6886b)
 hoard(55.984,110.971,71.02,110.971,0x3280a6,1.333);hoard(55.984,110.971,55.984,119.985,0x2882a1)
 hoard(71.02,110.971,71.02,119.985,0x2a809f);hoard(55.984,119.985,68.639,119.985)
 earth(63.514,112.636,14.671,2.892,.128,.54)
 for(let j=0;j<3;j++){
  let z=115.32+j*1.874
  box(62.367,.211,z,11.609,.193,.166,0xadc0be)
  for(let i=0;i<6;i++){
   let x=57.112+i*2.027
   box(x,.255,z,.673,.258,.566,0xc3baac)
   for(let a of [-1,1])for(let k of [-1,1])rod([x+a*.173,.294,z+k*.171],[x+a*.173,.718,z+k*.171],.018,0x795342)
   if(j===1)box(x,.186,z,.142,.138,4.856,0xa4a198)
  }
 }
 for(let z of [114.261,116.515,118.771]){
  box(69.65,.708,z,1.589,1.158,2.119,white)
  box(69.65,1.324,z,1.701,.114,2.217,0x237ea0)
  for(let j of [-1,1])box(68.845,.798,z+j*.456,.038,.445,.616,glass)
 }
 function crane(x,z,h,angle,reach){
  const c=Math.cos(angle),s=Math.sin(angle),p=(u,y,v=0)=>[x+c*u-s*v,y,z+s*u+c*v]
  box(x,.399,z,1.041,.664,1.04,0x827f78)
  for(let a of [-1,1])for(let k of [-1,1]){
   rod(p(.266*a,.497,.266*k),p(.266*a,h,.266*k),.041,ochre)
   for(let j=0;j<12;j++){
    let low=.51+j*(h-.51)/12,up=.51+(j+1)*(h-.51)/12
    rod(p(.263*a,low,.266*k),p(-.263*a,low,.266*k),.025,gold)
    if(a===1){
     rod(p(-.262,low,.266*k),p(.262,up,.266*k),.023,ochre)
     rod(p(.266*k,low,-.262),p(.266*k,up,.262),.023,ochre)
     rod(p(.266*k,low,-.262),p(.266*k,low,.262),.025,gold)
    }
   }
  }
  box(x,h-.425,z,.973,.221,.892,0xf3a541,-angle)
  box(...p(.524,h-.346,.263),.524,.665,.43,glass,-angle)
  box(...p(.524,h+.016,.263),.583,.077,.49,white,-angle)
  for(let k of [-1,1]){
   rod(p(-2.614,h,k*.23),p(reach,h,k*.23),.037,ochre)
   rod(p(k*.356,h+.03),p(0,h+1.64),.047,ochre)
  }
  rod(p(-2.614,h+.415),p(reach,h+.415),.036,gold)
  const n=Math.ceil((reach+2.614)/.48),step=(reach+2.614)/n
  for(let j=0;j<n;j++){
   let a=-2.614+step*j
   for(let k of [-1,1])rod(p(a+step*(j%2),h,.23*k),p(a+step*(1-j%2),h+.415),.019,ochre)
   rod(p(a,h,-.226),p(a,h,.226),.02,gold)
  }
  for(let a of [-2.47,reach*.42,reach*.879])rod(p(0,h+1.646),p(a,h+.419),.012,steel)
  box(...p(-2.232,h-.166),.784,.88,.567,0xa39c8c,-angle)
  box(...p(reach*.816,h-.056),.516,.167,.336,gold,-angle)
  for(let k of [-1,1])rod(p(reach*.816,h,.104*k),p(reach*.816,h-3.46,.047*k),.011,steel)
  box(...p(reach*.816,h-3.491),.182,.271,.179,gold,-angle)
 }
 crane(59.29,115.295,8.7,-.102,7.604)
 crane(66.631,117.13,7.34,-2.313,6.169)
 hitZones.push([63.46,128.93,15.02,13.228,1.157,11],[63.489,115.391,15.04,8.957,1.79,11])
}

// 南门左边连接活动中心，右边连接图书馆。底层保持两个开敞通道。
{
 const ivoryWall=0xe3dfd4,brick=0x984339
 function stairs(x,z,w,n,step,dir){
  for(let j=0;j<n;j++){
   let t=.149+step*(j+1)
   box(x,t/2,z+dir*.121*j,w,t,.125,0xc7c2b9)
   box(x,t-.008,z+dir*(.121*j-.058),w,.021,.026,0xeee7db)
  }
 }
 for(let s of [-1,1]){
  const x=60+s*13.045,span=5.12
  let mark=s<0?33:34
  areas.push([x,145.144,span,1.67,2.474,mark])
  box(x,1.995,145.144,span,.984,1.67,0xeae7de)
  box(x,2.528,145.144,span+.067,.089,1.752,0xc5bba9)
  box(x,1.497,145.144,span,.053,1.621,0xb8ae9d)
  for(let k of [-1,1]){
   let f=145.144+k*.854
   box(x,2.062,f,span-.3,.495,.059,glass)
   box(x,1.803,f+k*.029,span-.26,.038,.143,sil)
   for(let j=-6;j<=6;j++)box(x+j*.397,2.062,f+k*.043,.036,.518,.061,0xc6c3b7)
   let p=x+k*2.469
   box(p,.792,145.144,.206,1.592,1.67,ivoryWall)
   for(let j=0;j<4;j++)box(x+1.22*k+j*.026,1.448,145.523,.574,.024,.042,0xfbe6b9)
  }
  box(x,.806,145.144,.308,1.598,1.67,0xeeeae3)
  for(let j=0;j<9;j++)box(x,.272+.139*j,145.144, .317,.009,1.678,0xcbc8be)
  apron(x,143.2625,4.718,10.925,.14,road)
  for(let k of [-1,1]){
    for(let i=0;i<5;i++)box(x+1.05*k,.148,138.49+i*.339,1.63,.012,.096,0xeee7d3)
    box(x+k*2.313,.164,148.101,.091,.047,1.257,0xd1c6ac)
    box(x+k*2.311,.164,140.132,.091,.047,4.642,0xd1c6ac)
  }
  // 两端接主路，在通道下面分车道。
  for(let k of [-1,1]){
   let a=x+1.193*k
   
   for(let side of [-1,1]){
    let edge=a+1.052*side
    box(edge,.159,144.991,.067,.066,5.238,0xd1c6ac)
   }
   for(let q of [-1,1]){
    
    for(let i=0;i<4;i++){
     let t=145.06+q*(1.237+.322*i)
     box(a,.149,t,1.938,.016,.088,i%2?0xeee6bb:0xb29148)
    }
   }
  }
  for(let q of [-1,1]){
   let z=145.144+q*1.604
   box(x,.228,z,.524,.176,1.754,0xcebeab)
   for(let m=0;m<4;m++)box(x,.394,z+q*(-.52+.337*m),.257,.211,.255,m%2?0x588034:0x6d8b33,m,1)
   box(x,.47,z+q*.91,.059,.496,.059,graphite);box(x,.77,z+q*.91,.083,.31,.079,0xe6a730)
  }
  for(let m=0;m<3;m++){
    let a=x-1.05+m*.34
    box(a,.267,146.99,.113,.262,.125,0xe7b227)
    box(a,.34,146.99,.128,.042,.128,0x342f25)
  }
  for(let t of [138.64,140.36,142.01,147.12,148.13]){
   plant(60+s*(t<143?10.965:10.22),t,1.45+.496*rand(),t<141?.42:.12,.046)
   if(t<143)plant(60+s*15.53,t,1.32+.5*rand(),.41,.06)
  }
  bikes(x-s*2.427,147.494,3,.278)
  // 行知楼北侧东西配的入口与雨棚
  let p=60+s*4.887
  areas.push([p,138.017,3.283,1.235,1.11,s<0?35:36])
  apron(p,137.956,5.88,1.078,.168,0xc7c2b9)
  box(p,.705,138.271,2.868,1.088,.298,glass)
  box(p,1.337,137.995,3.274,.115,.869,s<0?0xd6cdbf:0x9dbdb7)
  for(let j=-4;j<=4;j++)box(p+.353*j,1.391,137.977,.039,.058,.895,s<0?0xb3a89c:0x576168)
  for(let k=-4;k<=4;k++)box(p+k*.323,.784,138.093,.039,.973,.061,sil)
  box(p,.716,138.041,2.86,.083,.022,0x1969a9)
  for(let k of [-1,1]){
   box(p+k*.083,.717,138.017,.023,.267,.036,white)
   let a=p+k*1.439
   if(s<0)box(a,.78,137.867,.132,1.103,.132,0xeee8df,0,2)
   else rod([a,.176,137.836],[a,1.307,137.836],.043,0x6f7778)
   box(p+k*1.956,.658,138.25,.361,1.217,.354,0xeae7de)
   for(let m=0;m<7;m++)box(p+k*1.956,.163+m*.169,138.25,.372,.011,.358,0xc8bbb2)
   if(s<0)box(p+k*.657,.334,137.994,.68,.063,.494,0xcfc6b8)
  }
  if(s<0){
   for(let j=0;j<4;j++){
    let h=.214+j*.062,rad=.725-j*.114
    box(p,h/2,138.153,2.158,h,rad*2,0xc7c2b9)
    for(let k of [-1,1])box(p+1.072*k,h/2,138.153,rad,h,rad,0xd3cebf,0,2)
   }
  }else{
   stairs(p,137.536,2.704,5,.043,1)
   slopingQuad([[p+1.357,.368,137.454],[p+1.357,.368,138.038],[p+2.829,.166,138.038],[p+2.829,.166,137.454]],0xc1bcb7)
   for(let z of [137.454,138.038])slopingQuad([[p+1.357,.368,z],[p+2.829,.166,z],[p+2.829,.121,z],[p+1.357,.121,z]],0xaaa8a1)
   for(let z of [137.477,138.02]){
    rod([p+1.364,.698,z],[p+2.83,.503,z],.022)
    for(let k=0;k<4;k++)rod([p+1.371+k*.481,.35-k*.066,z],[p+1.371+k*.481,.7-k*.067,z],.019)
   }
  }
  box(p,1.375,137.531,1.217,.274,.078,0x423d36)
  stripLabel(s<0?'西　配':'东　配',p,1.38,137.482,.845,.213,pi,'#fce7bc')
 }
 // 活动中心
 const a=42.451
 areas.push([a,143.34,3.826,8.84,3.418,33])
 blockGrid(a,143.34,3.826,8.84,3.418,4,6,.661,ivoryWall,false)
 rimRoof(a,143.34,3.826,8.84,3.472)
 for(let s of [-1,1]){
  box(a+s*1.716,1.764,143.344,.392,3.516,8.974,brick)
  for(let j=0;j<9;j++)box(a+s*1.931,1.97,139.6+j*.933,.043,2.325,.644,glass)
 }
 box(a,.766,147.845,2.68,1.12,.21,glass)
 box(a,1.427,147.981,3.25,.272,.644,0xe3dfd4)
 stripLabel('活动中心',a,1.429,148.32,1.834,.246,0,'#713429')
 stairs(a,148.458,3.02,4,.045,-1)
 // 北面为图书馆的正立面
 const x=79.075
 areas.push([x,145,7.12,9,4.29,4])
 blockGrid(x,145,7.11,9,4.238,5,12,.91,ivoryWall,false)
 rimRoof(x,145,7.122,9.032,4.33,0x4e5863)
 box(x,4.461,145.348,4.631,.225,5.394,0xb5a895)
 for(let j=0;j<9;j++)box(x-1.984+.496*j,4.583,145.331,.402,.056,5.12,0x456475)
 for(let s of [-1,1]){
  box(x+s*3.084,2.217,145,.891,4.393,9.227,brick)
  for(let j=-3;j<=3;j++){
   box(x+3.575*s,2.338,145+j*1.124,.067,3.102,.763,glass)
   for(let k=0;k<4;k++)box(x+3.606*s,1.366+.667*k,145+j*1.124,.062,.123,.782,0xd9d2c9)
  }
  box(x+s*2.11,2.066,140.353,.37,4.26,.524,0xe3dfd4)
  box(x+s*1.348,2.303,140.361,1.18,3.974,.394,glass)
  for(let j=-2;j<=2;j++)box(x+s*(1.34+j*.228),2.312,140.144,.05,3.99,.127,0xb0a493)
 }
 box(x,2.871,140.033,1.559,3.29,1.071,brick)
 box(x,4.55,140.03,1.664,.109,1.196,0xe3dfd4)
 for(let [i,char] of [...'图书馆'].entries()){
  stripLabel(char,x-.014,4.009-.746*i,139.489,.871,.842,pi,'#633527')
  stripLabel(char,x,4.028-.746*i,139.474,.871,.842,pi,'#ffdc82')
 }
 apron(x,139.188,7.88,2.484,.161,0xd9d4c8)
 box(x,.789,140.083,4.218,1.215,.554,glass)
 box(x,1.521,139.887,4.814,.217,1.398,0xe3dfd4)
 box(x,1.401,139.218,4.64,.066,.123,0x846141)
 for(let j=-5;j<=5;j++)box(x+.389*j,.803,139.782,.04,1.22,.111,sil)
 box(x,.85,139.722,4.193,.058,.042,0xd3b677)
 for(let k of [-1,1]){
  box(x+k*2.284,.832,139.545,.25,1.448,.244,ivoryWall)
  rod([x+k*1.82,.49,138.439],[x+k*1.82,.821,139.218],.025)
  for(let j=0;j<4;j++)rod([x+k*1.82,.182+j*.108,138.439+j*.26],[x+k*1.82,.49+j*.108,138.439+j*.26],.018)
  for(let z of [138.68,140.13])plant(x+k*3.003,z,1.819,.179,.043)
 }
 stairs(x,138.524,4.271,7,.046,1)
 box(x,.307,139.593,4.31,.302,.646,0xc7c2b9)
}


// 熙园北端由两栋楼直接接合，南端从宿舍对面进入，向西折进内街。
{
 const x=63.138,z=91.123,w=2.567,d=2.154
 areas.push([x,z,w,d,2.671,32])
 box(x,1.337,z,w,2.672,d,0x9e5035)
 rimRoof(x,z,w,d,2.666,0x62605f)
 for(let s of [-1,1]){
  const f=z+s*1.092
  box(x,1.951,f,2.318,.719,.079,glass)
  box(x,1.557,f,2.55,.095,.106,0xede4d9)
  for(let i=-3;i<=3;i++)box(x+i*.338,1.938,f+s*.047,.064,.741,.09,0xd7d5c9)
  box(x,.252,f,2.449,.337,.083,0x6d615a)
 }
 box(x,1.066,92.24,1.59,.456,.137,0x48443d)
 stripLabel('熙　园',x,1.071,92.314,1.386,.337,0,'#ffd692')
 for(let k of [-1,1]){
  box(x+.847*k,.411,92.47,.562,.471,.337,0x675643)
  for(let j=-1;j<=1;j++)box(x+.847*k+.167*j,.686,92.458,.147,.211,.183,0x6e892a,j,1)
 }
 apron(63.206,89.034,3.298,2.055,.171,grass)
 for(let j=0;j<6;j++)plant(61.99+j*.46,89.352,1.14+rand()*.544,j%3?.12:.65)
 // 南口铺砖，路面从这里转入内街，北侧没有贯通路。
 apron(62.973,93.259,2.589,2.073,.176,0xbca997)
 for(let j=0;j<3;j++)apron(62.95,95.22+j*1.283,.057,.611,.175,0xefcc82)
 for(let k=0;k<6;k++)apron(62.022+k*.371,99.039,.162,.54,.178,white)
 apron(59.503,94.163,5.742,3.596,.16,0xa48673)
 for(let j=0;j<22;j++)box(56.764+.253*j,.165,94.147,.013,.007,3.591,0x836e5e)
 for(let j=0;j<21;j++)box(59.498,.165,92.483+j*.161,5.462,.008,.011,0xc0a18b)
 // 店前平台和遮阳棚
 for(let j=0;j<3;j++){
  box(59.446,.199-j*.014,92.717+j*.131,5.008,.173-j*.028,.635,0xab634c)
  box(59.446,.294-j*.028,92.981+j*.131,5.023,.023,.123,0xdc9d7c)
 }
 for(let j=0;j<6;j++)box(57.082+j*.928,.221,92.796,.051,.14,.523,0x91533c)
 for(let i=0;i<3;i++){
  let a=57.774+1.659*i
  let m=solid(new T.BoxGeometry(1.629,.039,.742),0xe3ba87,a,.936,92.888);m.rotation.x=.153
  box(a,.862,93.256,1.627,.083,.035,0xd29a6c)
  for(let k of [-1,1])rod([a+.779*k,1.018,92.39],[a+.779*k,.851,93.243],.017,0x755031)
 }
 for(let i=0;i<3;i++){
  const a=56.995+1.633*i
  box(a,.325,93.31,.368,.322,.288,0xa65c44)
  for(let j=-1;j<=1;j++)box(a+.097*j,.481+rand()*.062,93.311,.127,.157,.148,j?0x6d943a:0x459360,j,1)
 }
 for(let k=0;k<3;k++)box(60.81,.315,93.252+k*.084,1.16,.057,.069,0xbb824c)
 for(let k of [-1,1])box(60.81+.391*k,.245,93.349,.06,.165,.223,graphite)
 // 贴南立面的粉红钢梯。两根通长斜梁承托所有踏步，顶端接二层砖墙平台。
 const rose=0xb56962,rail=0xd38c80,pink=0xe3afa4
 const a=57.052,run=.184,rise=.106,b=95.607,n=12,high=.182+n*rise
 box(58.622,1.241,95.989,3.483,2.212,.341,0x9a4934)
 for(let j=0;j<15;j++)box(58.622,.221+.144*j,95.81,3.48,.012,.012,0x763423)
 box(59.676,1.861,95.769,.759,.959,.084,0x473933)
 box(59.677,1.914,95.719,.638,.722,.022,glass)
 box(59.671,1.902,95.693,.041,.694,.036,white)
 const end=a+n*run
 box(end+.488,high-.074,b-.167,1.157,.148,.878,rose)
 for(let j=0;j<n;j++){
  let x=a+j*run,h=.182+rise*(j+1)
  box(x,h-.039,b-.212,run+.01,.078,.701,rose);box(x-.08,h,b-.212,.044,.02,.727,pink)
 }
 for(let s of [-1,1]){
  const t=b-.212+.326*s
  rod([a-.095,.159,t],[end-.073,high-.058,t],.078,rose)
  for(let h of [.187,.384])rod([a-.068,.237+h,t],[end-.066,high+h,t],.021,rail)
  for(let j=0;j<=n;j++){
   const x=a+j*run-.056,h=.226+rise*j
   rod([x,h-.121,t],[x,h+.39,t],.017,rail)
   if(j%4===0)box(x,(h+.112)/2,t,.06,h-.143,.061,rose)
  }
  box(end+.974,(high+.101)/2,t,.092,high-.117,.091,rose)
  box(end+.964,high+.55,t,.073,1.168,.073,rail)
 }
 for(let j=0;j<5;j++)box(end-.051+j*.254,high+.177,95.043,.04,.393,.041,rail)
 for(let h of [.17,.38])box(end+.457,high+h,95.043,1.139,.033,.042,rail)
 for(let j=0;j<4;j++)box(end-.037+j*.334,high+.571,95.036,.048,1.169,.056,rail)
 for(let j=0;j<8;j++)box(end-.157+j*.168,high+1.147,95.498,.114,.054,1.027,rail)
 box(end+.419,high+1.093,95.03,1.405,.088,.084,rose)
 box(end+.419,high+1.099,95.857,1.405,.094,.163,rose)
 hitZones.push([58.935,95.44,3.465,1.073,1.5,37],[62.951,95.916,2.589,6.92,.21,32])
}

// 岸边的垂柳与小灌木，沿弧形平台把护岸收拢。每棵树的柳条用同一组面片生成。
{
 const positions=[],colors=[],flex=[]
function willow(x,z,h,s){
  // Keep the random sequence of the rest of the original campus intact.
  for(let i=0;i<3144;i++)rand();
  let state=(Math.round(x*10537)^Math.round(z*256987))>>>0;
  const jitter=()=>((state=(Math.imul(1664525,state)+1013904223)>>>0)/4294967296);
  const sin=Math.sin,cos=Math.cos;
  const P=(a,b,c)=>new T.Vector3(a,b,c);
  const tip=(p,a,r,up)=>P(p.x+cos(a)*r,p.y+up,p.z+sin(a)*r);
  const mix=(p,q,t)=>p.clone().lerp(q,t);
  let mobility=0;
  function vertex(p,c,f){
    positions.push(p.x,p.y,p.z);
    colors.push(c.r*f,c.g*f,c.b*f);
    flex.push(mobility);
  }
  function face(a,b,c,d,color,l,m,r,t){
    vertex(a,color,l);vertex(b,color,m);vertex(c,color,r);
    vertex(b,color,m);vertex(d,color,t);vertex(c,color,r);
  }
  const bark=new T.Color(0x6b5b46);
  const palette=[0x678343,0x879d4a,0x769041,0xa9b95f,0x5d7b38,0x879f46,0x729244,0x92a457].map(v=>new T.Color(v));
  // Build tapered, fluted bark. Keep a coherent local basis around each bend.
  function wood(path,radii,n){
    let last,axis=P(1,0,0);
    const ridge=Array.from({length:n},()=>.75+.35*jitter());
    for(let i=0;i<path.length;i++){
      const dir=path[Math.min(i+1,path.length-1)].clone().sub(path[Math.max(0,i-1)]).normalize();
      axis.addScaledVector(dir,-axis.dot(dir)).normalize();
      const perp=dir.clone().cross(axis);
      const ring=[];
      for(let j=0;j<n;j++){
        const a=j*2*pi/n,r=radii[i]*(ridge[j]*.66+.37);
        ring.push(path[i].clone().addScaledVector(axis,r*cos(a)).addScaledVector(perp,r*sin(a)));
      }
      if(last)for(let j=0;j<n;j++){
        const k=(j+1)%n;
        face(last[j],last[k],ring[j],ring[k],bark,ridge[j]*.86,ridge[k]*.86,ridge[j],ridge[k]);
      }
      last=ring;
    }
  }
  const trunk=[P(x,-.506,z),P(x,.05,z),P(x+.047*s,h*.188,z-.021),
    P(x+.106*s,h*.342,z+.037),P(x+.098*s,h*.445,z+.08),P(x+.179*s,h*.583,z+.106)];
  wood(trunk,[.094,.076,.063,.058,.046,.024],11);
  // Match the physical trunk with a slim inner core in the collision data.
  for(let i=1;i<trunk.length;i++)rod(trunk[i-1].toArray(),trunk[i].toArray(),i<3?.041:.022,0x584c3c);

  function tendril(p,a,reach,len,tone){
    const phase=jitter()*6.283,dir=sin(phase),twist=.26*dir,up=.03+jitter()*.052;
    const points=[];
    // Short outward bow, followed by a near-vertical fall under gravity.
    for(let j=0;j<=11;j++){
      const t=j/11,b=a+twist*t+.033*sin(t*9+phase);
      const d=reach*(1-(1-t)**4)+.022*t*sin(t*8+phase);
      points.push(tip(p,b,d,up*sin(pi*Math.min(1,t*2))-len*t**1.37));
    }
    const n=Math.floor(14+len*16+jitter()*6),color=palette[Math.floor(jitter()*palette.length)];
    for(let i=0;i<11;i++){
      const m=points[i],q=points[i+1],w=.0038-.0027*i/11,f=.4+.13*tone;
      const w2=.0038-.0027*(i+1)/11;
      mobility=(i/11)**2;
      vertex(tip(m,a+pi/2,w,0),color,f);
      vertex(tip(m,a+pi/2,-w,0),color,f*.94);
      mobility=((i+1)/11)**2;
      vertex(tip(q,a+pi/2,w2,0),color,f*.88);
      mobility=(i/11)**2;
      vertex(tip(m,a+pi/2,-w,0),color,f*.94);
      mobility=((i+1)/11)**2;
      vertex(tip(q,a+pi/2,-w2,0),color,f*.88);
      vertex(tip(q,a+pi/2,w2,0),color,f*.88);
    }
    // Alternate lance-shaped leaves along both sides. Individual orientation,
    // angle and taper keep the silhouette broken when seen close to the bank.
    for(let j=0;j<n;j++){
      const t=(j+.24+.7*jitter())/n,idx=Math.floor(t*11);
      const start=mix(points[idx],points[idx+1],t*11-idx);
      const a0=a+(j%2?1.28:-1.28)+.45*sin(t*8+phase)+(jitter()-.5)*1.4;
      const length=(.068+.059*jitter())*(1-.38*t*t*t),w=length*(.073+.043*jitter());
      const pitch=.17+.86*Math.sqrt(t)+.4*jitter(),horizontal=cos(pitch)*length;
      const end=tip(start,a0,horizontal,-sin(pitch)*length);
      const mid=tip(start,a0,horizontal*.55,-sin(pitch)*length*.4+.004);
      const dy=w*(jitter()-.5);
      const left=tip(mid,a0+pi*.5,w,dy),right=tip(mid,a0-pi*.5,w,-dy);
      const light=tone*(.8+.48*jitter())*(1-.28*t);
      mobility=t*t;
      face(start,left,right,end,color,light*.62,light,light*.84,light*1.24);
    }
    mobility=0;
  }
  const offset=jitter()*2*pi;
  for(let k=0;k<10;k++){
    const a=offset+k*2.4+(jitter()-.5)*.47;
    const start=trunk[k<3?3:k<6?4:5];
    const span=h*(k<7?.248+.103*jitter():.086+.137*jitter());
    const y=h*(.72+.056*jitter()+.024*k);
    const elbow=tip(start,a-.36,span*.31,(y-start.y)*.54);
    const bend=tip(start,a-.19,span*.65,(y-start.y)*.89);
    const head=tip(start,a,span,y-start.y);
    wood([start,elbow,bend,head],[.031,.024,.015,.008],6);
    for(let j=0;j<3;j++){
      const origin=j===0?elbow:bend;
      const b=a+(j-1)*.86+.46*(jitter()-.5);
      const end=tip(j===0?bend:head,b,.138+.149*jitter(),(j===2?-.105:.071)+.129*jitter());
      const arch=tip(mix(origin,end,.57),b+.9,.047,.083);
      wood([origin,arch,end],[.013,.008,.0036],4);
      for(let m=0;m<5;m++){
        const p=m===0?arch:m===1?mix(arch,end,.65):end;
        const dir=b+(m-2)*.67+.32*(jitter()-.5);
        const len=Math.min(p.y-.136,h*(.212+.455*jitter())*(m<2?.63:1));
        tendril(p,dir,.095+.224*jitter(),len,.76+.37*jitter()+k*.024);
      }
    }
  }
}
 for(let t of [[56.27,59.19,1.92,1],[68.83,59.8,2.37,-1],[52.1,64.4,2.128,.76],[65.94,71.36,2.381,-1]])willow(...t)
 const lace=new T.BufferGeometry()
 lace.setAttribute('position',new T.Float32BufferAttribute(positions,3));lace.setAttribute('color',new T.Float32BufferAttribute(colors,3));lace.computeVertexNormals()
 lace.setAttribute('flex',new T.Float32BufferAttribute(flex,1))
 const foliageMesh=solid(lace,white,0,0,0);foliageMesh.material.vertexColors=true
 // A branch stays rooted. Wind is strongest at the free end of each hanging spray.
 foliageMesh.material.onBeforeCompile=sh=>{
   sh.uniforms.breezeTime=leaves.material.uniforms.uClock||{value:0};
   sh.uniforms.willowWeather=leaves.material.uniforms.uWx||{value:new V()};
   sh.vertexShader='attribute float flex;uniform float breezeTime;uniform vec3 willowWeather;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float breeze=breezeTime*(1.09+willowWeather.y*.69)+position.x*1.48+position.z*.7;
   transformed.xz+=flex*vec2(sin(breeze)+.46*sin(breeze*1.85)+willowWeather.y,.49*cos(breeze*1.23))*(.035+.048*willowWeather.y);`);
   sh.fragmentShader='uniform vec3 willowWeather;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float frost=willowWeather.z*smoothstep(.0,.028,diffuseColor.g-diffuseColor.r)*smoothstep(-.41,.64,abs(weatherN.y)+.18);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.665,.718)*(.68+diffuseColor.g),.91*frost);`);
 }

 // 花坛、地灯与沿街地面收边
 for(let side of [-1,1]){
  let x=60+side*13.045
  for(let j of [-1,1]){
   let a=x+1.19*j
   for(let k=0;k<4;k++)box(a,.149,145.128+k*.316,.037,.008,.149,0xcdc7a8)
   for(let k=0;k<3;k++)box(a+(k-1)*.167,1.452,145.919,.125,.032,.069,0xffedc2)
   for(let k=0;k<3;k++)box(a+(k-1)*.349,1.918,146.023,.029,.207,.046,0xacaaa4)
   for(let k=0;k<2;k++)box(a,1.855+k*.179,146.018,1.568,.028,.044,0xbabbb5)
  }
  for(let t of [142.544,147.717]){
   for(let m=0;m<22;m++){
    let c=m%4?0x719339:0xa9b847
    box(x+rand()*.314-.157,.464+rand()*.036,t+rand()*.791-.37,.122,.146,.114,c,rand()*pi,1)
   }
  }
  for(let k of [-1,1])for(let j=0;j<2;j++){
   let u=x+2.129*k,v=140.061+j*1.664
   box(u,.254,v,.313,.233,1.263,0xbdb5a3)
   for(let m=0;m<7;m++)box(u,.452,v-.496+m*.17,.148,.182,.169,m%3===2?0x669541:0x5a7d2a,rand(),1)
  }
 }
 for(let j=-3;j<=3;j++){
  box(42.451+j*.392,.769,147.384,.051,.971,.046,sil)
  box(42.451+j*.392,.842,147.391,.393,.046,.037,0x9fc2bd)
 }
 for(let k of [-1,1]){
  let a=79.075+k*.107
  box(a,.807,139.668,.038,.357,.033,0xb78842)
  box(78.78+k*.296,.78,139.684,.622,.151,.026,0x26475b)
  let z=16.552+k*.237
  box(78.441,.682,z,.04,.851,.025,sil)
  box(78.413,.704,16.552+k*.075,.042,.241,.024,white)
 }
 for(let j=-2;j<=2;j++)box(78.599,.646,16.52+j*.351,.042,.889,.033,sil)
 for(let k=0;k<3;k++)box(78.131+k*.155,.108+.027*k,16.527,.165,.171+.068*k,1.9,0xc7c2b9)
 for(let k=0;k<2;k++)box(49.161,.763,105.06+.115*k,.051,.312,.035,sil)
 for(let i=0;i<3;i++){
  let a=57.774+1.659*i
  for(let k of [-1,1]){
   rod([a+.765*k,.881,93.23],[a+.765*k,.304,93.23],.017,0x673d2a)
   for(let j=0;j<3;j++)box(a+k*.48,.681-j*.076,92.447,.147,.024,.016,j?0xf2cd90:0xe3eae6)
  }
  for(let k=0;k<8;k++)box(a-.734+k*.211,.842,93.262,.078,.043,.037,0xeecc89,0,1)
 }
}
// 环湖慢行道。座椅贴外缘、灯柱靠内缘，中间留出步行空间。
const lakeWalk=(()=>{
 const {sin,cos,abs}=Math, iron=0x353937, trim=0xb09460;
 const lights=[];
 for(let n=0;n<10;n++){
  const a=-.45+n*.446,X=cos(a),Z=sin(a);
   const edge=lakePlan.radius(a);
  const x=60+X*(edge+1.097),z=62.2+Z*(edge+1.097);
  if(abs(X)*(edge+1.87)>8.95||z<57.6||z>71.28)continue;
  const post=(lo,hi,r,c)=>box(x,(hi+lo)/2,z,r,hi-lo,r,c,0,2);
  post(-.064,.004,.046,iron);post(.004,.123,.028,iron);
  post(.105,.119,.031,trim);post(.123,.592,.013,iron);
  post(.56,.596,.019,trim);post(.594,.611,.057,iron);
  post(.731,.746,.072,iron);post(.746,.758,.051,trim);post(.758,.781,.017,iron);
  for(let i=0;i<4;i++){
   const u=x+cos(i*pi/2)*.044,v=z+sin(i*pi/2)*.044;
   box(u,.67,v,.006,.127,.006,iron)
  }
  lights.push(new V(x,.671,z));
  if(n%3===1)continue;
  const bx=60+X*(edge+1.81),bz=62.2+Z*(edge+1.81);
  if(trees.some(([u,v])=>Math.hypot(u-bx,v-bz)<.41))continue;
  const slat=(u,h,v,w,t,d,c)=>box(bx+v*X-u*Z,h,bz+v*Z+u*X,w,t,d,c,-a-pi*.5);
  for(const s of [-.191,.191]){
   slat(s,.016,0,.026,.096,.072,iron);slat(s,.063,0,.03,.021,.135,iron);
   slat(s,.117,.062,.021,.131,.017,iron)
  }
  for(let i=0;i<5;i++)slat(0,.079,(i-2)*.026,.51,.013,.022,i%2?0x945932:0xae7248);
  for(let i=0;i<3;i++)slat(0,.115+i*.028,.045,.51,.024,.014,i%2?0x915234:0xb47749);
 }
 const bulb=new T.MeshBasicMaterial(),glass=new T.InstancedMesh(new T.CylinderGeometry(.044,.039,.124,12),bulb,lights.length);
 const halo=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{intensity:{value:0}},
  vertexShader:`varying vec2 vUv;void main(){
    vec4 p=viewMatrix*instanceMatrix[3];vUv=uv*2.-1.;
    p.xy+=position.xy*min(1.,.36-.038*p.z);p.z+=.047;
    gl_Position=projectionMatrix*p;
  }`,
  fragmentShader:`varying vec2 vUv;uniform float intensity;void main(){
    float d=length(vUv);
    float g=(.038/(.022+d*d)+.19*exp(-d*3.))*(1.-smoothstep(.38,1.,d));
    gl_FragColor=vec4(1.,.58,.21,g*intensity);
  }`
 });
 const streetGlass=new T.InstancedMesh(new T.BoxGeometry(.112,.187,.112),bulb,campusBulbs.length);
 const flare=new T.InstancedMesh(new T.PlaneGeometry(),halo,lights.length+campusBulbs.length);
 const mat=new T.Matrix4();
 lights.forEach((p,i)=>{mat.makeTranslation(p.x,p.y,p.z);glass.setMatrixAt(i,mat);flare.setMatrixAt(i,mat)});
 campusBulbs.forEach((p,i)=>{mat.makeTranslation(p.x,p.y,p.z);streetGlass.setMatrixAt(i,mat);flare.setMatrixAt(i+lights.length,mat)});
 scene.add(glass,streetGlass,flare);
 return {update(wx){
   const k=wx.x+.46*wx.y+.19*wx.z;
   bulb.color.setRGB(.77+12*k,.68+5.75*k,.49+1.57*k);
   halo.uniforms.intensity.value=k*.76;flare.visible=k>.001&&cam.position.y<32
 }}
})();
// Paths and doors use the same box geometry as the walking surface.
function residence(x,z){
 const y=z-1.37;
 box(x,.49,y-.092,1.46,.805,.165,0xcfc9b9)
 box(x,.473,y-.18,1.09,.637,.035,glass)
 for(const s of [-1,1]){
   box(x+s*.60,.499,y-.224,.106,.821,.217,0x968978)
   box(x+s*.036,.441,y-.219,.019,.178,.043,0xfaf3db)
   box(x+s*.417,.454,y-.211,.028,.609,.025,0x55807b)
 }
 box(x,.856,y-.35,1.66,.063,.727,0x264a45)
 box(x,.813,y-.627,1.24,.017,.05,0xffe7ad)
 box(x,.486,y-.202,.024,.614,.044,0x263b35)
 apron(x,y-.47,1.65,.59,.18)
 apron(x,y-.841,1.76,.18,.147)
 apron(x,y-1.166,1.36,.607,.116)
}


// Courtyard drinking water stations.
function taps(x,z,n){
 const len=n*.414+.17
 box(x,.716,z,len,.73,.214,0xb77b3f)
 box(x,.303,z+.19,len,.271,.339,0x808f95)
 box(x,.446,z+.19,len,.02,.339,0x465259)
 box(x,.477,z+.35,len,.066,.029,sil)
 rod([x-len/2,.558,z+.143],[x+len/2,.558,z+.143],.035,0x203946)
 for(let i=0;i<n;i++){
  const u=x+(i-(n-1)/2)*.414
  box(u,.789,z+.122,.111,.169,.051,white)
  box(u,.824,z+.151,.075,.038,.012,0x23414c)
  rod([u,.565,z+.14],[u,.565,z+.26],.018,0xb9905c)
  rod([u,.565,z+.26],[u,.517,z+.26],.015,sil)
 }
 box(x,1.211,z,len,.234,.216,0x215b56)
 stripLabel('开 水 处',x,1.21,z+.112,1.04,.19)
 box(x,1.39,z+.304,len+.18,.059,.92,0x435957)
}
apron(46.106,105.71,3.6,8.77,.126)
areas.push([46.11,104.46,3.19,4.55,1.57,32])
box(46.11,.794,104.46,3.19,1.54,4.55,0xdedace)
box(46.11,1.59,104.46,3.34,.106,4.75,0x48645b)
for(let i=-2;i<=2;i++)box(44.5,1.039,104.47+i*.781,.048,.612,.683,glass)
taps(46.11,106.82,6)



// A curved single lane runs between the lake and the raised grove.
function lane(x){return 72.84+2.54*Math.sin(Math.PI*(x-48.33)/23.58)}
function knoll(x,z){
 const t=((x-60)/10.12)**2+((z-80.84)/4.64)**2
 return .766*Math.max(0,1-t)**2*(1+.13*Math.cos(.79*x+.34*z))
}
{
 const g=new T.BufferGeometry(),p=[],tri=[];
 for(let i=0;i<=84;i++)for(let j=0;j<=46;j++){
  const x=49.68+i*.246,z=74.89+j*.225,h=knoll(x,z)
  p.push(x,h-.004,z)
  if(i&&j){let a=i*47+j;tri.push(a-48,a-47,a,a-48,a,a-1)}
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(tri);g.computeVertexNormals()
 solid(g,0x99a955,0,0,0,true).material.onBeforeCompile=sh=>{sh.uniforms.turf={value:grain};sh.vertexShader="varying vec2 turfPos;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n turfPos=position.xz;");sh.fragmentShader="uniform sampler2D turf;varying vec2 turfPos;\n"+sh.fragmentShader.replace("#include <color_fragment>","#include <color_fragment>\n diffuseColor.rgb*=.38+.74*texture2D(turf,turfPos*.076).g+.4*texture2D(turf,turfPos*.015).r;")}
 const a=48.31,b=71.93,n=80
 for(let j=0;j<n;j++){
   const x=a+(b-a)*j/n,u=a+(b-a)*(j+1)/n
   beam(x,lane(x),u,lane(u),.061,1.02,.136,road)
   for(const s of [-1,1]){
     beam(x,lane(x)+s*.527,u,lane(u)+s*.527,.087,.121,.153,0xc6beae)
     beam(x,lane(x)+s*.418,u,lane(u)+s*.418,.131,.015,.006,0xfff4dc)
   }
 }
 for(const x of [51,60,69]){
   for(const s of [-1,1])beam(x+.29,lane(x+.29),x+.033,lane(x+.033)+s*.12,.136,.045,.005,white)
   beam(x-.33,lane(x-.33),x+.234,lane(x+.234),.136,.055,.005,white)
 }
}


/*__CITY__*/
let struts=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,7),new T.MeshStandardMaterial({roughness:.61}),pipes.length)
pipes.forEach(([a,b,r,c],i)=>{let p=new V(...a),q=new V(...b),v=q.clone().sub(p);obj.position.lerpVectors(p,q,.5);obj.scale.set(r,v.length(),r);obj.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());obj.updateMatrix();struts.setMatrixAt(i,obj.matrix);struts.setColorAt(i,new T.Color(c))})
struts.castShadow=true;struts.receiveShadow=true;scene.add(struts)
obj.rotation.set(0,0,0);

// 透明的园区拾取范围只用于点击，不遮挡园内的树。
const gardenBox=[70.98,94,1.72,9.25,2.16];
obj.rotation.set(0,0,0);obj.position.set(0,0,0);obj.scale.set(1,1,1);


const planted=[],crowns=[...districtFoliage],trunks=[];
const foliage=[0x415c2f,0x4b6936,0x577c42,0x677f3a,0x617a36,0x647b3d,0x839540,0x345b46,0x485f30,0x839535,0x638043];
for(let [x,z,h,u,v] of trees){
  if((z>17.38&&z<19.91&&x>4.43&&x<32.6)||(x>75.36&&x<90.63&&z>88.58&&z<114.86)||
     (x>73.9&&x<76.75&&z>89.13&&z<90.81)||(x>77.5&&x<78.94&&z>114&&z<116.9)||
     (x>2.38&&x<2.99&&z>42&&z<57)||(x>6.11&&x<7.03&&z>7.9&&z<89)||
     (x>26.78&&x<37.21&&z<6.42&&z>4.48)||Math.abs(x-60)<.51&&z>75&&z<85.5||
    (x>44&&x<54&&z>101&&z<110.35)||
    (x>48&&x<72.1&&Math.abs(z-lane(x))<.844)||
    (x<8.4&&z>42.9&&z<51.4)||
    (z<57.8&&z>52.9&&Math.abs(x-60)<7.32)||
    (x>47&&x<50.5&&z>117.8&&z<121))continue;

 if((z>137.6&&z<149.95&&Math.abs(Math.abs(x-60)-13.045)<2.364)||(x>75.04&&x<82.83&&z>134.59&&z<140.45&&v>.043)||(x>76.2&&x<81.68&&z>133.5&&z<139.7)||(z>150&&Math.abs(x-60)>10.8&&Math.abs(x-60)<15.1)||(x>53.63&&x<55.56&&z>99&&z<138)||(x>55.56&&x<71.13&&z>110.1&&z<136.49)||(x>50.67&&x<69.33&&z>52.98&&z<72.02&&v>.053)||(x>44.4&&x<76&&z>137.1&&z<150&&v>.083)||(x>33&&x<45.37&&z>9.12&&z<26.73))continue; if(areas.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.16&&Math.abs(z-b)<d/2+.16))continue;
 if(districtPaths.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.06&&Math.abs(z-b)<d/2+.06)||walkways.some(([a,b,w,d])=>Math.abs(x-a)<w/2+.03&&Math.abs(z-b)<d/2+.03))continue;
 if((x-60)**2+(z-155)**2<24)continue;
 let c=new T.Color(u>1 ? 0xf4c6c0 : foliage[Math.floor(u*foliage.length)]),width=h*(.22+v*.213);
 const size=.7+.17*h+.1*Math.sin(x*7.3+z*4.8);
 const theta=5.17*x+1.58*z;
 planted.push([x,z,h,width]);
 trunks.push([x,z,h,width,theta,size]);
 // The pipe index survives after the rail mesh is built. Use it only for collision.
 rod([x,-.19,z],[x,h*.7,z],.045*size,0x735744);
 for(let j=0;j<9;j++){
   let a=j*2.4+theta,rad=j===8?.065:(.39+rand()*.45)*width,xx=x+rad*Math.sin(a),zz=z+rad*Math.cos(a),
    up=j===8?1.12-v*.17:.625+(.345-.19*v)*j/8+rand()*.152,f=.58+rand()*.37;
   let col=c.clone().multiplyScalar((up-.152)*(.75+rand()*.52)*(.98+.18*Math.cos(a)-.14*Math.sin(a)));
   crowns.push([xx,knoll(x,z)+h*up,zz,width*f,h*(.42-v*.112)*f,col]);
 }
}
// A shared, forked, gently leaning trunk and a continuous ridged bark texture.
// Two instance batches keep the groves cheap even in the lake's mirror view.
let groveSeed=13377;
const groveRand=()=>((groveSeed=(Math.imul(groveSeed,1664525)+1013904223)>>>0)/4294967296);
{
 const bark=sheet(256,512),p=[],uv=[],idx=[],rgb=[];
 bark.fillStyle='#98806a';bark.fillRect(0,0,256,512);
 bark.lineCap='round';
 for(let j=0;j<3100;j++){
   let x=groveRand()*256,y=groveRand()*540-16,l=5+groveRand()*54,k=groveRand()>.54;
   bark.strokeStyle=k?'rgba(52,39,26,.29)':'rgba(201,194,166,.24)';
   bark.lineWidth=.6+groveRand()**2*4;
   bark.beginPath();bark.moveTo(x,y);
   for(let i=0;i<6;i++){x+=(groveRand()-.5)*4;bark.lineTo(x,y+l*i/5)}
   bark.stroke();
 }
 function wood(nodes,n){
   let side=new V(1,0,0);
   for(let i=0;i<nodes.length;i++){
     const [a,b,c,rad,lit]=nodes[i],offset=p.length/3;
     const start=nodes[Math.max(0,i-1)],end=nodes[Math.min(i+1,nodes.length-1)];
     const axis=new V(end[0]-start[0],(end[1]-start[1])*2,end[2]-start[2]).normalize();
     side.addScaledVector(axis,-side.dot(axis)).normalize();
     const cross=axis.clone().cross(side);
     for(let j=0;j<=n;j++){
       const t=2*pi*j/n,r=rad*(1+.13*Math.sin(t*3.0+.3));
       let v=side.clone().multiplyScalar(r*Math.cos(t)).addScaledVector(cross,r*Math.sin(t));
       p.push(a+v.x,b+v.y*.5,c+v.z);
       uv.push(j/n,b*2.55);
       rgb.push(lit,lit,lit);
       if(i&&j<n){
         const q=offset+j;
         idx.push(q-n-1,q-n,q,q-n,q+1,q);
       }
     }
   }
 }
 wood([[0,-.24,0,.07,.21],[0,.035,0,.064,.42],[.008,.124,.008,.048,.53],[-.009,.29,.014,.041,.73],[.03,.446,-.012,.035,.8],[.013,.61,-.026,.025,.89],[.045,.81,.028,.012,.95]],9);
 for(let j=0;j<7;j++){
   const a=2.4*j,dx=Math.sin(a),dz=Math.cos(a),h=.615+j*.034;
   const v=j<4?[.03,.446,-.012,.028,.71]:[.013,.61,-.026,.023,.77];
   const m=[dx*.16+v[0],(h+v[1])*.5,dz*.16+v[2],.016,.79];
   wood([v,m,[dx*.37,h,dz*.37,.005,.96]],5);
   if(j%2===0)wood([m,[dx*.24+dz*.13,h+.073,dz*.24-dx*.13,.004,.96]],4);
 }
 const map=atlas(bark);map.colorSpace=T.SRGBColorSpace;
 const barkMat=new T.MeshLambertMaterial({map,vertexColors:true});
 function batchTrunks(){
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   g.setIndex(idx);g.computeVertexNormals();
   p.length=uv.length=rgb.length=idx.length=0;
   const m=new T.InstancedMesh(g,barkMat,trunks.length);
   m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(3*trunks.length),3);
   m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.instanceColor.setUsage(T.DynamicDrawUsage);
   m.castShadow=m.receiveShadow=true;m.frustumCulled=false;scene.add(m);
   return m;
 }
 const closeWood=batchTrunks();
 wood([[0,-.24,0,.055,.48],[.014,.4,.003,.038,.72],[.05,.78,.021,.016,.92]],5);
 for(let j=0;j<3;j++){
   const a=2.4*j;
   wood([[.014,.4,.003,.024,.74],[Math.sin(a)*.34,.658,Math.cos(a)*.34,.008,.92]],3);
 }
 const farWood=batchTrunks(),poses=[],tints=[];
 trunks.forEach(([x,z,h,w,yaw,s],i)=>{
   obj.position.set(x,knoll(x,z),z);obj.scale.set(s,h,s);obj.rotation.y=yaw;obj.updateMatrix();
   poses.push(obj.matrix.clone());
   const light=.58+.48*groveRand();
   tints.push(new T.Color(light,light*(1+.12*groveRand()),light*(1+.21*groveRand())));
 });
 const prevTreeView=new V(1e3,0,1e3),prepare=scene.onBeforeRender;
 scene.onBeforeRender=function(...args){
   prepare.apply(this,args);
   // Always base this on the player camera, including the reflected view.
   if(cam.position.distanceToSquared(prevTreeView)<1.6)return;
   prevTreeView.copy(cam.position);
   closeWood.count=farWood.count=0;
   for(let i=0;i<trunks.length;i++){
     const [x,z,h]=trunks[i];
     const d2=(x-cam.position.x)**2+(z-cam.position.z)**2+(h*.5-cam.position.y)**2;
     const m=d2<(13*h+2)**2?closeWood:farWood;
     m.setMatrixAt(m.count,poses[i]);m.setColorAt(m.count,tints[i]);m.count++;
   }
   for(const m of [closeWood,farWood])m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;
 };
 obj.position.set(0,0,0);obj.scale.set(1,1,1);obj.rotation.set(0,0,0);
}
// 生成独立叶簇的透空轮廓与斑驳明暗
const leaf=sheet(512);
// Do not shift the deterministic sky noise when changing the tree generator.
for(let i=0;i<55*(3+58*4);i++)rand();
for(let i=0;i<106;i++){
 const a=groveRand()*2*pi,k=Math.sqrt(groveRand())*189,xx=256+k*Math.cos(a),yy=256+k*Math.sin(a);
 const tone=.46+.32*groveRand()+k*.00054;
 for(let n=0;n<8;n++){
   const theta=a+(groveRand()-.5)*3.5,rad=18+groveRand()*34;
   const endX=xx+rad*Math.cos(theta),endY=yy+rad*Math.sin(theta);
   leaf.beginPath();leaf.moveTo(xx,yy);leaf.lineTo(endX,endY);
   leaf.lineWidth=1.6;leaf.strokeStyle='#797979';leaf.stroke();
   for(let j=0;j<9;j++){
     const s=.1+.9*j/8,size=3.5+4.9*groveRand();
     const b=Math.round(Math.min(1,tone*(.57+groveRand()*.63)+.067*s)*255);
     const rot=theta+(j%2?1:-1)*(.43+.93*groveRand());
     const x=xx+(endX-xx)*s,y=yy+(endY-yy)*s;
     leaf.fillStyle='rgb('+b+','+b+','+b+')';leaf.beginPath();
     leaf.ellipse(x+size*.79*Math.cos(rot),y+size*.79*Math.sin(rot),size,size*.53,rot,0,pi*2);leaf.fill();
   }
 }
}
const leaves=new T.InstancedMesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{foliageMap:{value:atlas(leaf)}},
 vertexShader:`varying vec2 luv; varying vec3 tint;varying float distanceToEye; varying vec2 lightSide;
 void main(){
 vec4 center=viewMatrix*instanceMatrix[3];
 distanceToEye=-center.z;
 vec2 span=vec2(instanceMatrix[0].x,instanceMatrix[1].y);
 float spin=sin(instanceMatrix[3].x*7.27+instanceMatrix[3].z*4.51)*.43;
 mat2 rot=mat2(cos(spin),sin(spin),-sin(spin),cos(spin));
 center.xy+=rot*(position.xy*span);
 luv=uv;tint=instanceColor;
 if(fract(instanceMatrix[3].x*1.55)>.5)luv.x=1.-luv.x;
 lightSide=(viewMatrix*vec4(-.73,.55,.45,0.)).xy;
 gl_Position=projectionMatrix*center;}`,
 fragmentShader:`uniform sampler2D foliageMap;varying vec2 luv;varying vec3 tint;varying float distanceToEye;varying vec2 lightSide;
 void main(){vec4 f=texture2D(foliageMap,luv);if(f.a<.34) discard;
 vec2 p=luv*2.-1.;
 float lit=clamp(.52+dot(p,lightSide)*.61+.16*p.y,0.,1.);
 vec3 diffuse=tint*mix(vec3(.39,.5,.75),vec3(2.22,2.05,1.5),lit)*f.r*(f.r+.1)*1.89;
 diffuse+=vec3(.134,.122,.044)*pow(lit,3.)*f.r;
 gl_FragColor=vec4(mix(diffuse,vec3(1.,.91,.78),smoothstep(43.,360.,distanceToEye)*.115),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}),crowns.length);
let leafMatrix=new T.Matrix4();
crowns.forEach(([x,y,z,w,h,c],i)=>{leaves.setMatrixAt(i,leafMatrix.makeScale(w,h,1).setPosition(x,y,z));leaves.setColorAt(i,c)});
leaves.frustumCulled=false;scene.add(leaves);
// Project the perforated canopy into the sun's depth map instead of a solid shell.
leaves.castShadow=true;
leaves.material.shadowSide=T.DoubleSide;
leaves.customDepthMaterial=new T.MeshDepthMaterial({
 depthPacking:T.RGBADepthPacking,map:leaves.material.uniforms.foliageMap.value,alphaTest:.38,side:T.DoubleSide
});
leaves.customDepthMaterial.onBeforeCompile=sh=>{
 sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>',`
 vec4 mvPosition=viewMatrix*instanceMatrix[3];
 mvPosition.xy+=position.xy*vec2(instanceMatrix[0].x,instanceMatrix[1].y);
 gl_Position=projectionMatrix*mvPosition;`);
};


// 地面近场遮蔽。俯视高度图由实际楼体和树位生成，放大时也不会脱离墙脚。
const contact=sheet(1200,1920);
contact.fillStyle='white';contact.fillRect(0,0,1200,1920);
function sink(x,z,w,d,weight){
 for(let i=1;i<=13;i++){
 let s=.023*i*i*.64;
 contact.fillStyle='rgba(0,0,0,'+weight*(14-i)/14+')';
 contact.fillRect((x-w/2-s)*12,(z-d/2-s)*12,12*(w+2*s),12*(d+2*s))
 }}
areas.forEach(([x,z,w,d])=>sink(x,z,w,d,.165))
for(let x of [53,56.6,63.4,67])sink(x,154.8,1.05,1.42,.14)
function soft(x,z,w){
 let g=contact.createRadialGradient(x*12,z*12,.02,x*12,z*12,16*w);
 g.addColorStop(0,'rgba(14,11,5,.72)');g.addColorStop(.39,'rgba(0,0,0,.32)');g.addColorStop(1,'rgba(0,0,0,0)');
 contact.fillStyle=g;contact.fillRect(12*x-16*w,12*z-16*w,w*32,w*32)
}
planted.forEach(([x,z,h,w])=>soft(x,z,w*1.27))
const groundAO=atlas(contact);groundAO.flipY=false;groundAO.wrapS=groundAO.wrapT=T.ClampToEdgeWrapping;
const noise=sheet(512),pixels=noise.createImageData(512,512);
for(let i=0;i<512*512;i++){
 pixels.data[i*4]=rand()*255;pixels.data[i*4+1]=rand()*255;pixels.data[i*4+2]=rand()*255;pixels.data[i*4+3]=255
}
noise.putImageData(pixels,0,0)
const grain=atlas(noise);
r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.09;
const mobile=/swiftshader|llvmpipe|software/i.test((()=>{let g=r.getContext(),e=g.getExtension("WEBGL_debug_renderer_info");return e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):""})());
let skyFill=new T.HemisphereLight(0xccdeff,0xf2d4c3,1.06);scene.add(skyFill);
let sun=new T.DirectionalLight(0xffdfac,3.77);sun.position.set(-66,86,141);sun.target.position.set(50,0,80);
scene.add(sun,sun.target);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-102,right:102,bottom:-97,top:97,near:8,far:315});
let sm=Math.min(r.capabilities.maxTextureSize,mobile?1024:4096);
sun.shadow.mapSize.set(sm,sm);sun.shadow.normalBias=.023;sun.shadow.bias=-.000046;sun.shadow.camera.updateProjectionMatrix();
let rim=new T.DirectionalLight(0xc4deff,.46);rim.position.set(2,2,-5);scene.add(rim);
const kinds={plain:0,brick:1,paving:2,asphalt:3,grass:4,glass:5,timber:6,felt:7,roof:8,stone:9};
const glazing=new Set([0x405866,0x344d5a,0x324e5a,0x395562,0x385766,0x516879,0x365763]);
const tops=new Set(areas.map(([x,z,w,d,h])=>x+','+z+','+(h+.12)));
function classify([x,y,z,w,h,d,c]){
 if(w>1.4&&d>1&&h<.15&&y>2.02&&[0x505860,0x4e5863,0x5b5d5c,0x5c6268,0x656a6a,0x727679,0x454e5c,0xb1aca0].includes(c))return kinds.roof; if(glazing.has(c))return kinds.glass;
 if(c===0xc7c2b9&&y===.123)return 11; if(c===0x304726)return 10;
 if(c===road)return kinds.asphalt;
 if(c===0xece1ca)return kinds.felt;
 if(c===0xc99a65||c===0x704728)return kinds.timber;
 if(c===grass||c===0x729f47||c===0x6e923a)return kinds.grass;
 if([stone,0xc7bba7,0xe9d9c2,0xc7b9a2,0xd5bc94,0xe0cdb3,0xd9d4c8,0xc7c2b9,0xbcb6ac].includes(c))return kinds.paving;
 if(tops.has(x+','+z+','+y))return kinds.roof;
 if(z>153.7||z<8||x<5.1)return kinds.stone;
  if([0xefebe1,0xe3dfd4,0xddd9ce,0xeae7de].includes(c))return kinds.stone; if(w>2.5&&d>1.5&&h>=1.65)return kinds.brick;
 return kinds.plain
}
// 同一块画布中的砖石、路面、玻璃使用世界坐标取样。纹理密度不随楼宽变化。
const surf=new T.MeshStandardMaterial({roughness:.79,metalness:.012});
surf.onBeforeCompile=sh=>{
 sh.uniforms.detailNoise={value:grain};sh.uniforms.contactMap={value:groundAO};
 sh.vertexShader='attribute float surfaceType; varying float vType; varying vec3 vWorldP; varying vec3 vWorldN;\n'+sh.vertexShader.replace('#include <project_vertex>',`
 vWorldP=(instanceMatrix*vec4(transformed,1.)).xyz;vWorldN=normalize(mat3(instanceMatrix)*normal);
 vType=surfaceType;
 #include <project_vertex>`);
 sh.fragmentShader=`
 varying float vType;varying vec3 vWorldP;varying vec3 vWorldN;
 uniform sampler2D detailNoise;uniform sampler2D contactMap;
 float seam(vec2 uv,float width){
 vec2 s=abs(fract(uv+.5)-.5),f=max(fwidth(uv),vec2(.00001));vec2 l=1.-smoothstep(vec2(width),vec2(width)+f,s);
 return max(l.x,l.y)*(1.-smoothstep(.14,.8,max(f.x,f.y)));
 }
 float hash(vec2 uv){return fract(sin(dot(uv,vec2(127.1,311.7)))*4239.331);}
 `+sh.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 wp=vWorldP;vec3 wn=normalize(vWorldN);
 vec2 coord=abs(wn.y)>.6?wp.xz:vec2(abs(wn.x)>.6?wp.z:wp.x,wp.y);
 int kind=int(vType+.5);
 float fine=texture2D(detailNoise,coord*.088).r-.5;
 float mid=texture2D(detailNoise,coord*.017).g-.5;
 float large=texture2D(detailNoise,coord*.00245).b-.5;
 float grainy=texture2D(detailNoise,coord*.61).g-.5;
 float ao=texture2D(contactMap,wp.xz/vec2(100.,160.)).r;
 float cc=mix(.31+.69*ao,1.,smoothstep(.05,1.48,wp.y));
 if(kind==11){
    vec2 tile=coord*vec2(5.7,11.4);tile.x+=.5*mod(floor(tile.y),2.);
    diffuseColor.rgb*=(.94+.17*mid+.32*grainy+.15*fine+.19*(hash(floor(tile))-.5)-.36*seam(tile,.016));
    diffuseColor.rgb*=.75+.25*smoothstep(.59,.77,abs(wp.z-50.8));
 }else if(kind==10){
    diffuseColor.rgb*=.39+texture2D(detailNoise,coord*.06).r*1.3+mid*.3+grainy*.43;
 }else if(kind==1){
  vec2 uv=coord*vec2(3.85,8.7);uv.x+=mod(floor(uv.y),2.)*.5;
  float brick=hash(floor(uv));
  diffuseColor.rgb*=.945+fine*.19+mid*.07+(brick-.5)*.16*(1.-smoothstep(0.,1.,fwidth(uv.y)));
  diffuseColor.rgb+=vec3(.115,.096,.076)*seam(uv,.029);
 }else if(kind==2){
  diffuseColor.rgb*=(1.+fine*.09+mid*.11+large*.048+.19*grainy-.23*seam(coord*1.69,.009));
 }else if(kind==3){
  diffuseColor.rgb*=.86+fine*.24+mid*.19+large*.145+.52*grainy;
 }else if(kind==4){
  diffuseColor.rgb*=vec3(.78,.9,.82)*(.94+fine*.54+mid*.44+large*.43+.53*grainy);
 }else if(kind==6){
  diffuseColor.rgb*=.89+.23*sin(wp.y*49.+large*1.8+sin(coord.x*.48))+.13*mid;
 }else if(kind==7){
  vec2 q=abs(wp.xz-vec2(49.,49.))-vec2(45.,43.);
  vec2 p=abs(wp.xz-vec2(67.,124.))-vec2(27.,32.);
  float dist=min(length(max(q,vec2(0.))),length(max(p,vec2(0.))));
  cc=(1.-.49*exp(-dist*.44))*(1.-.18*smoothstep(22.,94.,dist));
  diffuseColor.rgb*=.86+.1*mid+.078*large;
 }else if(kind==8){
  diffuseColor.rgb*=(.97+fine*.21+mid*.2+large*.123-.27*seam(coord*vec2(1.21,.51),.009));
 }else if(kind==9){
  diffuseColor.rgb*=.965+fine*.24+mid*.13+large*.066-.14*seam(coord*vec2(1.7,2.8),.012);
 }
 `).replace('#include <roughnessmap_fragment>',`
 #include <roughnessmap_fragment>
 if(kind==5)roughnessFactor=.19;
 if(kind==8)roughnessFactor=.56;
 `).replace('#include <metalnessmap_fragment>',`
 #include <metalnessmap_fragment>
 if(kind==5)metalnessFactor=.42;
 `).replace('#include <opaque_fragment>',`
 if(kind==5){
  vec3 v=normalize(cameraPosition-wp);
  vec2 cell=floor(coord*vec2(1.51,1.36));
  float k=hash(cell);
  vec3 ref=reflect(-v,wn);
  float fres=pow(1.-abs(dot(wn,v)),3.);
  float y=ref.y+.045*(k-.5);
  
  float rx=(abs(wn.x)>.5?wp.z:wp.x)*.048+(ref.x+ref.z)*.64;
  float band=texture2D(detailNoise,vec2(rx*.095,.73)).r;
  float crown=texture2D(detailNoise,vec2(rx*.29,.36)).g;
  float farShape=.13+.21*band+.125*crown;
  float look=y*.4+wp.y*.24+abs(wn.x)*.06;
  float inner=texture2D(detailNoise,vec2(rx*.068,wp.y*.036)).b;
  vec3 env=mix(vec3(.10,.167,.19)*(.39+band*.86+inner*.44),mix(vec3(.68,.56,.42),vec3(.19,.39,.58),smoothstep(.22,.97,look)),smoothstep(farShape-.032,farShape+.034,look));
  float highlight=pow(max(0.,dot(ref,normalize(vec3(-.82,.34,.39)))),55.);
  
  float lampMask=smoothstep(.73,.92,k)*smoothstep(.31,.62,inner);
  float windowSun=pow(max(0.,dot(normalize(vec2(ref.x,ref.z)+.0001),vec2(-.817,.576))),12.);
  vec3 interior=vec3(.98,.43,.12)*lampMask*.31;
  outgoingLight=outgoingLight*.55+env*(.181+.37*fres)*(.56+.68*k)+vec3(1.,.61,.25)*(highlight*.88+windowSun*(.058+inner*.155))+interior;
  outgoingLight*=.86+.23*k;
 }
 outgoingLight*=cc;
 #include <opaque_fragment>`)
};
const geo=[new T.BoxGeometry(),new T.IcosahedronGeometry(1,0),new T.CylinderGeometry(1,1,1,48)];
let nearMeshes=[];
function batch(batchData,type,mat,detail=false){
 if(!batchData.length)return;
 const geometry=geo[type].clone();
 const mesh=new T.InstancedMesh(geometry,mat,batchData.length),keys=new Float32Array(batchData.length);
 batchData.forEach((entry,i)=>{
  const [x,y,z,w,h,d,c,a]=entry;
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=a;obj.updateMatrix();
  mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(c));keys[i]=classify(entry)
 });
 geometry.setAttribute('surfaceType',new T.InstancedBufferAttribute(keys,1));
 mesh.castShadow=!detail;mesh.receiveShadow=true;scene.add(mesh);if(detail)nearMeshes.push(mesh)
}
// Buildable cottage near the east shore of the central lake (Minecraft-style play house).
// Walls leave a 1.2 x 1.8 south doorway; the swinging door mesh is created in play.js.
(()=>{
 const cx=100,cz=60,w=6,d=5,h=2.6,wall=0.2,iv=0xf4e1c2,brick=0xd9a67c,wood=0x8b5a2b;
 box(cx,.02,cz,w+.3,.12,d+.3,0xc7bba7);
 box(cx,h+.08,cz,w+.5,.16,d+.5,0x78868a);
 box(cx,h+.19,cz,w+.2,.06,d+.2,iv);
 // south wall split around the doorway
 box(cx-1.9,h/2,cz+d/2,2.2,h,wall,brick);
 box(cx+1.9,h/2,cz+d/2,2.2,h,wall,brick);
 box(cx,2.2,cz+d/2,1.6,.8,wall,brick);
 box(cx,1.85,cz+d/2,1.66,.08,wall+.12,wood);
 // north, west, east walls
 box(cx,h/2,cz-d/2,w,h,wall,brick);
 box(cx-w/2,h/2,cz,wall,h,d,iv);
 box(cx+w/2,h/2,cz,wall,h,d,iv);
 // window frames and sills
 for(const [x,z,a] of [[cx-w/2-.12,cz,pi/2],[cx+w/2+.12,cz,pi/2],[cx,cz-d/2-.12,0]]){
  box(x,1.42,z,1.1,.86,.06,0x324e5a,a);
  box(x,1.42,z,1.24,.98,.04,wood,a);
  box(x,.92,z,1.34,.07,.18,iv,a)
 }
 // interior workbench, storage chest, lamp and doorstep
 box(cx-1.55,.36,cz-1.55,1.7,.68,.72,wood);
 box(cx-1.55,.73,cz-1.55,1.8,.06,.8,0xb98752);
 box(cx+1.75,.28,cz-1.7,.9,.52,.72,0x9c6b3f);
 box(cx+1.75,.56,cz-1.7,.96,.06,.78,bronze);
 box(cx,2.32,cz,.36,.16,.36,0xffe4a1);
 box(cx,.04,cz+d/2+.32,1.7,.1,.7,stone);
 plaque('建造体验屋',cx,h-.36,cz+d/2+.16,2.6,.36)
})();
groups.forEach((group,type)=>{
 let main=[],small=[];
 for(const e of group){const [x,y,z,w,h,d]=e;
  (type===0&&Math.min(w,h,d)<.1&&Math.max(w,d)<2.1&&h<1.6?small:main).push(e)
 }
const bins=new Map();
 for(const e of main.concat(small)){
   const tiny=type===0&&Math.min(e[3],e[4],e[5])<.1&&Math.max(e[3],e[5])<2.1&&e[4]<1.6;
   const key=[Math.floor(e[0]/17),Math.floor(e[2]/17),tiny].join(':');
   if(!bins.has(key))bins.set(key,[[],tiny]);bins.get(key)[0].push(e);
 }
 for(const [data,tiny] of bins.values())batch(data,type,surf,tiny);
})
