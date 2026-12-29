// 思源斋和怀仁斋之间只在最东侧用服务中心相连，庭院上方保持露天。
{
 const z=centerZ,w=2.1,d=rows[1]-rows[0]+2.739,f=east-2.15,x=f-w/2
 areas.push([x,z,w,d,3.758,31])
 box(x,1.891,z,w,3.755,d,0xeae7de)
 for(let i=0;i<5;i++)for(let j=-2;j<=2;j++)
   box(x-w/2,1.25+.526*i,z+j*.839,.05,.353,.703,glass)
 box(38.501,.53,z,.14,.825,1.315,glass)
 box(38.317,.955,z,.622,.047,1.612,0x27423f)
 box(38.461,1.139,z,.086,.298,1.721,0x92452d)
 stripLabel('大学生服务中心',38.412,1.139,z,1.577,.206,-pi/2)
 rimRoof(x,z,w,d,3.77,0x656a6a)
 for(let u of rows){
  box(x,4.008,u,1.563,.444,1.255,0xe3ded2);rimRoof(x,u,1.591,1.287,4.222,0x918d85)
 }
 for(let k of [-1,1]){
  for(let j=0;j<4;j++){
   let u=z+k*(d/2+.029),y=1.483+j*.627
   box(x,y,u,w-.51,.448,.079,glass)
   for(let m=-2;m<=2;m++)box(x+m*.448,y,u+k*.043,.089,.606,.125,0xe3dfd4)
  }
 }
 for(let j=0;j<26;j++){
  const u=z+(j-12.5)*(d-.56)/25
  for(let m=0;m<4;m++){
   let y=1.539+m*.594
   box(f+.011,y,u,.079,.434,.221,0x405866)
   box(f+.047,y+.1,u,.022,.016,.207,sil)
   box(f+.036,y-.222,u,.063,.025,.226,0x999f9e)
  }
  box(f+.085,2.519,u-.166,.184,2.45,j%4?.091:.165,0xeae7de)
 }
 apron(f+.769,z,1.663,d+.534,.129,0xd9d4c8)
 for(let k=0;k<5;k++){
  let h=.161+.036*k
  box(f+1.164-.147*k,h/2,z,.154,h,d,0xc7c2b9)
  box(f+1.236-.147*k,h,z,.021,.014,d,white)
 }
 box(f+.29,.165,z,.506,.321,d,0xd9d4c8)
 const stores=[['水果捞',0xe67946,'#fffad3'],['中国联通',0xf1ede4,'#b42b22'],['中国移动',0x159bd1,'#ffffff'],['城大众创空间',0xfff3de,'#235383'],['天翼',0xe8e7e2,'#154d85']]
 for(let [i,[name,bg,ink]] of stores.entries()){
  let a=z+1.974*(2-i)
  box(f+.062,.666,a,.169,.844,1.87,glass)
  box(f+.094,1.107,a,.218,.239,1.938,bg)
  box(f+.211,1.005,a,.044,.035,1.93,i===3?0xe2a231:0xcecebd)
  stripLabel(name,f+.21,1.114,a,1.75,.216,pi/2,ink)
  for(let j of [-1,1]){
   box(f+.17,.642,a+.49*j,.072,.701,.029,sil)
   box(f+.17,.642,a+.071*j,.031,.235,.028,0xfce9c1)
   box(f+.089,.681,a+j*.97,.229,1.098,.119,0xeae7de)
   box(f+.17,.62,a+j*.746,.035,.254,.177,j===1?0xd0ddcb:0x4c9fba)
  }
 }
 let cover=solid(new T.BoxGeometry(.769,.032,d+.07),0xb5d9da,f+.421,1.264,z)
 cover.material.transparent=true;cover.material.opacity=.54;cover.material.depthWrite=false
 for(let j=0;j<21;j++){
  let u=z+(j-10)*(d-.17)/20
  box(f+.432,1.224,u,.832,.037,.043,0x4f6060)
  rod([f+.119,1.496,u],[f+.764,1.26,u],.014,graphite)
 }
 box(f+.812,1.266,z,.032,.04,d+.068,sil)
 for(let k of [-1,1]){
  apron(f+.81,z+k*(d/2+.83),1.27,1.468,.13)
  plant(f+.71,z+k*(d/2+.79),1.89,.32)
 }
 hitZones.push([east-.45,z,1.86,d,.24,31])
}
