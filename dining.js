// The wider shell bridges real recessed galleries. Each entrance stair ends shy of its through path.
{
 const w=hallWidth
 areas.push([hall,60,w,13.52,3.284,1])
 box(hall,.835,60,5.42,1.67,13.522,pale)
 box(hall,2.474,60,w,1.614,13.522,pale)
 for(let j=0;j<2;j++){
   const y=1.01+j*1.427,span=j?w:5.42
   box(hall,y,60,span+.037,1.014,13.554,glass)
   box(hall,y+.212,60,span+.114,.048,13.611,sil)
   box(hall,y-.509,60,span+.139,.089,13.661,stucco)
   for(let i=-6;i<=6;i++){
     box(hall,y,60+i*1.026,span+.187,1.25,.168,stucco)
     box(hall,y,60+i*1.026+.494,span+.087,1.013,.046,0x9faba1)
   }
   for(const edge of [-1,1])for(let i=-4;i<=4;i++)box(hall+i*span*.117,y,60+edge*6.775,.142,1.05,.158,stucco)
 }
 rimRoof(hall,60,w+.02,13.554,3.282,0xb1aca0)
 for(let k=-2;k<=2;k++){
   box(hall,3.558,60+k*2.5,.96,.38,.922,stucco)
   box(hall,3.768,60+k*2.5,.887,.045,.831,0x717676)
 }
 for(const sign of [-1,1]){
   const x=hall+sign*3.093
   for(const z of [53.658,66.342])box(x,.836,z,.78,1.672,.806,pale)
   apron(hall+sign*4.03,59.365,1.286,20.53,.122)
 }
 // Bike bays face the western dorms, outside both the stair and the walking lane.
 for(const z of [52.98,65.36])bikes(west-1.52,z,4,.285)
 apron(hall,67.875,9.408,2.86,.124)
 taps(hall-.985,66.939,10)
 const door=hall+2.236
 box(door,.596,66.885,1.96,.936,.102,glass)
 box(door,1.21,66.959,2.04,.266,.138,0x28584c)
 stripLabel('超 市',door,1.21,67.034,.694,.203)
 for(const a of [-.89,-.045,.045,.89])box(door+a,.593,66.95,.031,.944,.039,sil)
 apron(hall,51.18,9.43,4.553,.133)
 for(let i=0;i<10;i++){
   const h=.166+i*.034
   box(hall,h/2,50.521+i*.228,w+.04,h,.229,0xd6d0c5)
   box(hall,h,50.416+i*.228,w+.04,.01,.014,0x888377)
 }
 apron(hall,52.96,w+.04,.61,.472)
 box(hall,.927,53.075,2.96,.932,.105,glass)
 for(let j=-3;j<=3;j++)box(hall+j*.466,.924,53.01,.037,.926,.038,0x405956)
 box(hall,1.479,52.805,3.69,.091,.824,0x496a61)
 box(hall,1.774,53.101,3.46,.485,.118,0xc0b6a4)
 stripLabel('第 二 食 堂',hall,1.774,53.029,2.29,.412,pi)
for(const side of [-1,1]){
 const X=u=>hall+side*u
 function part(u,y,z,w,h,d,c){box(X(u),y,z,w,h,d,c)}
 part(2.821,.988,60,.121,1.12,3.22,glass)
 for(let j=-4;j<=4;j++)part(2.901,.994,60+j*.389,.054,1.123,.039,0x47635f)
 part(2.91,1.269,60,.044,.047,3.17,0x47635f)
 for(let j of [-1,1])part(2.948,.873,60+j*.071,.035,.266,.023,white)
 part(3.405,1.621,60,1.241,.068,3.775,0x56756d)
 for(let j=-3;j<=3;j++)part(3.405,1.576,60+j*.569,1.241,.042,.045,0x2c4744)
 part(3.54,1.986,60,.164,.634,3.86,0xb5aea3)
 stripLabel('第 二 食 堂',X(3.635),1.99,60,2.726,.444,side*pi/2)
 for(let i=0;i<10;i++){
   const h=.16+.035*i
   // Each stone extends under the next riser. The exposed tread remains .088 deep.
   part(4.382-i*.088,h/2,60,.129,h,3.61,0xc7c2b9)
   part(4.439-i*.088,h,60,.013,.009,3.61,0x857d71)
 }
 part(3.124,.228,60,.893,.494,3.63,0xd9d4c8)
 for(const k of [-1,1]){
   const Z=v=>60+k*v
   // 侧廊从正门平台等高延伸至左右两扇门，正面台阶保留。
   const start=1.805,end=5.82,deck=.475
   part(3.452,deck/2,Z((start+end)/2),1.395,deck,end-start,0xd9d4c8)
   part(4.089,2.451,Z(3.36),.144,.24,3.25,0xdad6cd)
   for(let j=0;j<6;j++)part(3.776,2.45,Z(1.901+j*.603),.691,.214,.091,0xdad6cd)
   for(let j=0;j<5;j++){
    const b=Z(2.083+j*.53)
    part(3.057,.868,b,.423,.768,.481,0xf5f3e9)
    part(3.277,.889,b,.019,.476,.416,0x778893)
    for(let m=-4;m<=4;m++)part(3.292,.89+m*.049,b,.016,.008,.422,0xc9d2d1)
    box(X(3.054),1.281,b,.191,.079,.191,0xabb2b6,0,2)
   }
   part(3.432,1.243,Z(6.157),1.394,2.59,.679,0xd8d4c8)
   const mid=deck+.465
   part(3.59,mid,Z(5.801),.842,.93,.058,glass)
   for(const u of [3.17,3.59,4.01])part(u,mid,Z(5.761),.032,.93,.031,0x385451)
   for(const u of [3.542,3.638])part(u,deck+.416,Z(5.728),.016,.21,.035,sil)
   part(3.59,deck+1.047,Z(5.788),.984,.218,.078,0xb25528)
   stripLabel('生活服务中心',X(3.59),deck+1.051,Z(5.743),.851,.151,k>0?pi:0)
   for(let i=0;i<=5;i++)part(4.112,deck+.205,Z(1.84+i*.782),.035,.419,.035,0x474f52)
   for(const h of [.115,.253,.411]){
     rod([X(4.112),deck+h,Z(1.84)],[X(4.112),deck+h,Z(5.78)],.019,0x454c50)
   }
 }
}

}