// 北端旗台到亲水平台。分段设置标高，实心台基一直落到场地下方。
{
 const tile=0xd9d4c8, edge=0xb3a593, granite=0xc7c2b9
 const slab=(x,a,b,w,y,c=tile)=>box(x,(y-.831)/2,(a+b)/2,w,.831+y,b-a,c)
 for(let i=trees.length-1;i>=0;i--){
   const [x,z]=trees[i]
   if(x>48.49&&x<71.51&&z>25.5&&z<53)trees.splice(i,1)
 }
 function seat(x,z,y,side){
   const iron=0x333d3b
   for(const t of [-.383,.383]){
     box(x,y+.081,z+t,.182,.168,.067,iron)
     box(x+side*.094,y+.216,z+t,.029,.218,.039,iron)
     box(x,y+.017,z+t,.225,.034,.102,0x5c605c)
   }
   for(let i=-2;i<=2;i++)box(x+i*.043,y+.17,z,.038,.028,1.04,i%2?0x965434:0xa76540)
   for(let i=0;i<3;i++)box(x+side*.076,y+.224+i*.044,z,.023,.036,1.04,0x925331)
 }
 apron(60,33,12.4,14,.11,tile)
 // 三列九宫格石材拼花，避开横向通路。
 for(const x of [55.9,60,64.1])for(const z of [28.21,32.37,36.56]){
   for(const s of [-1,1]){
     apron(x+s*1.703,z,.051,3.46,.117,edge)
     apron(x,z+s*1.703,3.39,.051,.117,edge)
   }
 }
 for(const s of [-1,1]){
   const u=60+8.85*s
   for(const [a,b] of [[26,33.98],[34.82,38.67],[39.57,40]]){
     apron(u,(a+b)/2,5.3,b-a,.075,0x729f47)
     if(b-a>1)for(const d of [-1,1])plant(u+d*1.17,(a+b)/2,1.97+.3*d,.23)
   }
   for(const z of [34.4,39.12])apron(u,z,5.3,z>38?.9:.84,.11,tile)
   for(const z of [26.94,30.96,35.81,38.18]){
     seat(60+s*5.9,z,.11,s)
     lamp(60+s*6.37,z+.59)
   }
   // 两块石砌方池与两侧草地之间留出独立小台阶。
   const x=60+s*4.13
   slab(u,40,46.31,5.3,.056,0x729f47)
   for(const dz of [41.48,44.57])plant(u,dz,2.13,.34)
   slab(x,40,43.38,3.38,.312,granite)
   for(const t of [-1,1]){
     box(x+t*1.615,.319,41.69,.19,.096,3.43,0xe3ded2)
     box(x,.319,41.69+t*1.615,3.04,.096,.19,0xe3ded2)
   }
   apron(x,41.69,3.036,3.036,.338,0x729f47)
   plant(x,41.69,2.32,.17,.16)
   for(let t=-5;t<=5;t++)for(const k of [-1,1])
     box(x+t*.238,.365,41.69+k*1.29,.136,.076,.117,t%3?0x547331:0x74953b,0,1)
   {
     const x0=60+6.01*s,w=.38
     slab(x0,40,40.52,w,.11)
     slab(x0,42.86,43.38,w,-.22)
     for(let i=0;i<9;i++)slab(x0,40.52+i*.26,40.78+i*.26,w,.11-.033*(i+1),granite)
   }
   // 东西路口平进，逐阶落到下层平台。
   for(let i=0;i<10;i++){
     const top=.14-.036*(i+1)
     slab(60+s*(11.235-i*.53),46.31,51.16,.53,top)
   }
   slab(u,51.16,53,5.3,0,grass)
   for(const z of [46.33,51.14]){
     rod([60+s*11.46,.47,z],[60+s*6.24,.142,z],.024,sil)
     for(let i=0;i<6;i++){
       const xx=60+s*(11.46-i*1.044)
       rod([xx,.086-i*.066,z],[xx,.47-i*.0656,z],.018,sil)
     }
   }
 }
 // 中央两段踏步之间的休息平台。
 slab(60,40,40.39,4.88,.11)
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){
   const z=40.39+1.68*j+i*.262
   slab(60,z,z+.262,4.88,.11-.033*(i+1+5*j),granite)
 }
 slab(60,41.7,42.07,4.88,-.055)
 slab(60,43.38,48.96,12.4,-.22)
 for(const s of [-1,1]){
   for(let z of [43.67,48.61])apron(60+s*3.05,z,5.95,.069,-.215,edge)
   apron(60+s*5.987,46.16,.103,5.55,-.214,edge)
 }
 for(let i=0;i<8;i++)slab(60,48.96+.275*i,49.235+.275*i,12.4,-.22-.0325*(i+1),granite)
 slab(60,51.16,53,12.4,-.48)
 for(let s of [-1,1]){
   slab(60+s*2.56,52.84,53,.72,.039,granite)
   slab(60+s*5.07,52.84,53,2.26,.039,granite)
   for(let i=0;i<10;i++){
     const a=51.4+i*.16
     slab(60+s*3.43,a,a+.16,1.02,-.48+.048*(i+1),granite)
   }
   for(const delta of [2.94,3.92]){
     const x=60+s*delta
     rod([x,-.11,51.41],[x,.347,52.96],.018,sil)
     for(let i=0;i<=2;i++)rod([x,-.472+.228*i,51.41+i*.775],[x,-.11+.2285*i,51.41+i*.775],.017,sil)
   }
   slab(60+s*6.15,49.01,52.84,.1,.039,granite)
   for(const z of [50.1,52.18])rod([60+6.15*s,.04,z],[60+6.15*s,.27,z],.021,sil)
   rod([60+6.15*s,.27,50.1],[60+6.15*s,.27,52.18],.023,sil)
 }
 hitZones.push([60,46.4,22.6,12.7,.09,19],[60,62.2,14,15,.18,9],[60,151,12.4,2.36,.71,20])
}
