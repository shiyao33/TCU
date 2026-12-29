// 西门以南。所有东西向距离均以校道中心为基准，保持两条主通道贯通。
{
 const {west,east,branch,rows,hall,hallWidth,front,south}=quarter
 const before=seed
 // Replace procedural street planting on this block with beds clear of doors and paths.
 for(let i=trees.length-1;i>=0;i--){
   const [x,z]=trees[i]
   if(x>6.1&&x<46.68&&z>=49&&z<92)trees.splice(i,1)
 }
 function path(x,z,w,d,y=.128,c=0xd9d4c8){
   apron(x,z,w,d,y,c)
   districtPaths.push([x,z,w,d])
 }
 function bar(a,b,z,c=0xeee9dd){dorm((a+b)/2,z,b-a,2.739,7,c)}
 function entrance(x,z,name){
   residence(x,z)
   const front=z-1.37
   box(x,1.01,front-.133,1.04,.272,.078,0x244d49)
   stripLabel(name,x,1.013,front-.176,.832,.193,pi,'#ffefd0')
 }
 function lawn(a,b,n,s,count,ht){
   const x=(a+b)/2,z=(n+s)/2,w=b-a,d=s-n
   apron(x,z,w+.10,d+.10,.096,0xd5bc94)
   apron(x,z,w,d,.106,0x729f47)
   for(let i=0;i<count;i++){
     let u=a+w*(i+.5)/count
     plant(u,z+.12*Math.sin(2.31*i+x),ht+.24*rand(),[.13,.55,.28,.72][i%4],.18)
   }
 }
 // Third residences, with door breaks in the raised walk along the west gate road.
 const split=23.30
 for(const [z,pairs] of [
   [54.214,[[7.76,14.88],[14.97,22.63],[24.08,31.22]]],
   [60.128,[[7.76,17.48],[24.08,31.22]]],
   [66.134,[[7.76,14.88],[14.97,22.63],[24.08,31.22]]]
 ]){
   for(const [a,b] of pairs)bar(a,b,z,z<57?0xd6dfd7:0xe7e7de)
   path(19.43,z+2.035,24.32,.977,.117)
 }
 path(split,61.86,.96,15.02,.125)
 path(19.48,63.08,24.51,.86,.121)
 path(19.69,57.12,3.53,2.38,.113)
 for(const x of [8.52,10.64,12.81,14.93,17.09,19.21,21.43,24.48,26.72,28.95,30.85]){
   plant(x,57.31,1.55+.27*rand(),rand(),.147)
 }
 for(const x of [8.2,13.28,16.39,21.5,25.03,30.07])plant(x,64.18,1.48+rand()*.33,.24,.19)
 // Two rows in three groups. The west and east links close only the outer ends.
 const western=[[7.43,15.71],[17.4,24.24],[24.33,31.19],[33.61,38.55]]
 for(const [i,z] of rows.entries()){
   const names=i?['明智斋','崇礼斋','知义斋','怀仁斋']:['慎思斋','博学斋','明德斋','思源斋']
   for(const [j,[a,b]] of western.entries()){
     bar(a,b,z)
     entrance((a+b)/2,z,names[j])
   }
   for(const x of [31.234,33.567]){
     const side=x<west?1:-1
     for(let j=0;j<6;j++){
       box(x,.447+j*.552,z,.053,.291,1.13,glass)
       for(let k=-1;k<=1;k++)box(x+side*.032,.447+j*.552,z+k*.278,.025,.292,.022,0xb8c0be)
     }
   }
 }
 const centerZ=(rows[0]+rows[1])/2
 dorm(8.51,centerZ,2.16,rows[1]-rows[0]-2.742,7,0xe8e3d7)
 box(9.64,.53,centerZ,.105,.82,1.26,glass)
 box(9.81,.962,centerZ,.5,.056,1.54,0x314e48)
 stripLabel('定信斋',9.673,1.128,centerZ,1.02,.244,pi/2)
 // Door forecourts and the two long walks around the planted courtyards.
 path(24.21,71.614,33.87,1.084,.124)

 for(const z of [76.443,rows[1]-2.138])path(24.03,z,28.86,.925,.125)
 for(const x of [10.09,37.94])path(x,centerZ,.853,rows[1]-rows[0]-4.12,.123)
 path(branch,79.48,1.08,19.63,.129)
 for(const [a,b,k] of [[10.63,15.82,3],[17.31,31.23,7],[33.56,37.36,2]]){
    lawn(a,b,77.11,rows[1]-2.835,k,1.37)
 }
 for(const x of [8.82,13.94,18.32,23.1,25.16,30.12,34.47,37.9]){
   plant(x,72.547,1.33+rand()*.39,.24,.14)
   plant(x,85.448,1.56+rand()*.38,.58,.17)
 }
 /*__SERVICE__*/
 // Pedestrians walking south see the name of the station before they reach the second courtyard.
 box(33.51,.766,74.36,.075,.33,1.08,0x244d49)
 stripLabel('快递驿站 →',33.466,.769,74.36,.972,.199,-pi/2)
 // West path connects the west stairs to the parcel counter. Keep paving below the two cross streets.
 path(west,69.17,2.055,40.55,.131)
 apron(west,69.17,1.556,40.55,.136,0xc7bba7)
 for(const sign of [-1,1]){
   apron(west+sign*.796,69.17,.041,40.55,.137,0x8d8071)
   for(const z of [52.7,56.82,63.24,67.19,73.85,78.1,82.6,85.16])lamp(west+sign*.952,z)
 }
 for(const z of [front,south]){
   for(const [x,n] of [[west,4],[branch,2]]){
     for(let i=-n;i<=n;i++)pad(x+.192*i,z,.099,z===front?1.21:1.62,white,.143,.005)
   }
 }
 // 二食堂东门到两处横向路口之间是连续石板路，南侧服务中心保留原有车行道。
 path(east,59,1.90,22,.135)
 for(const [a,b] of [[49,57.85],[58.95,69.19]]){
   apron(east+.883,(a+b)/2,.049,b-a,.138,0xb3a593)
 }
 for(const [a,b] of [[49.19,57.81],[58.99,69.035],[70.977,85.84]]){
   const n=Math.round((b-a)/1.94)
   const x=(east+47.5)/2-.12
   const z=(a+b)/2
   apron(x,z,2.68,b-a,.068,grass)
   for(const side of [-1,1])apron(x+side*1.356,z,.069,b-a,.104,stone)
   for(let i=0;i<n;i++){
     const v=a+(i+.5)*(b-a)/n
     plant(x,v,2.12+rand()*.65,[.085,.61,.24,.46][i%4],.195)
     for(const side of [-1,1])for(let t=0;t<5;t++){
       const h=.089+rand()*.078
       const u=x+side*.91+.048*Math.sin(i+t),z=v-.405+t*.202
       const tone=new T.Color([0x6c913c,0x527334,0x769647,0x486c32][(t+i)%4])
       districtFoliage.push([u,.076+h*.54,z,.18,h,tone],[u-side*.087,.093+h*.7,z+.069,.156,h*.94,tone])
       districtFoliage.push([u+side*.055,.078+h*.34,z-.05,.158,h*.83,tone.clone().multiplyScalar(.50+.16*rand())])
     }
   }
 }
 path(45.03,58.4,3.55,.99,.124)
 // Shipping and dining share paths and landing heights with the rest of this block.
 /*__STATION__*/
 /*__DINING__*/
 // Keep the random planting and facade sequence outside the block stable.
 seed=before
 for(let i=0;i<439;i++)rand()
}
