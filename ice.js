// Stable world-space ice. Cracks branch as they taper, frost collects along the banks.
function frostAtlas(){
 const g=sheet(2048);g.fillStyle='black';g.fillRect(0,0,2048,2048);
 let state=138319;const rng=()=>((state=state*16807%2147483647)/2147483647);
 g.lineCap='round';g.lineJoin='round';g.globalCompositeOperation='lighter';
 function fissure(x,y,angle,len,width,level){
   const pts=[[x,y]],n=Math.ceil(len/10);
   for(let j=0;j<n;j++){
     angle+=(rng()-.5)*.39;
     let a=angle+(rng()-.5)*.61;
     x+=Math.cos(a)*10;y+=Math.sin(a)*10;pts.push([x,y]);
     if(level&&rng()<.065)fissure(x,y,angle+(rng()<.5?-1:1)*(.53+rng()*.84),len*(.13+.21*rng()),width*.57,level-1)
   }
   for(let [k,c] of [[8,.07],[2.8,.18],[1,.73]]){
     g.strokeStyle='rgba(255,0,0,'+c+')';
     g.lineWidth=k*width;g.beginPath();for(const p of pts)g.lineTo(...p);g.stroke();
   }
 }
 for(let i=0;i<64;i++)fissure(rng()*2048,rng()*2048,rng()*pi*2,135+460*rng(),.48+rng()*1.45,2);
 for(let j=0;j<980;j++){
   const a=rng()*2048,b=rng()*2048;
   for(let i=0;i<9;i++){
     const x=a+(rng()-.5)*24,y=b+(rng()-.5)*24,r=.4+2.3*rng()**3;
     g.beginPath();g.arc(x,y,r,0,2*pi);g.strokeStyle='rgba(0,255,0,.54)';g.lineWidth=.75;g.stroke();
     g.fillStyle='rgba(0,160,0,.22)';g.fill()
   }
 }
 const map=atlas(g);map.wrapS=map.wrapT=T.MirroredRepeatWrapping;return map;
}
const iceGLSL=`
 uniform sampler2D frostMap;
 vec3 winter(vec2 p,vec2 ref,vec3 eye){
    vec2 q=p-vec2(60.,62.2);
    vec3 a=texture2D(uNoise,q*.0026).rgb-.5;
    vec3 b=texture2D(uNoise,q*.009+vec2(.31,.17)).rgb-.5;
    vec3 micro=texture2D(uNoise,q*.166).rgb-.5;
    vec2 uv=q*.071+.5;
    vec2 crystals=texture2D(frostMap,uv).rg;
    float bank=smoothstep(3.9,6.9,length(q)+a.g*.58);
    float drift=smoothstep(.12,.34,.29*a.r+.19*b.g+.04*micro.b+.24*bank+.062*cos(q.x*2.+q.y));
    float rim=pow(1.-clamp(eye.y,0.,1.),3.);
    vec2 distort=.0036*b.rb+.002*micro.rg;
    vec3 image=texture2D(mirrorTex,clamp(ref+distort,.003,.997)).rgb;
    vec3 base=vec3(.184,.304,.377)+vec3(.105,.13,.125)*(a.b+.53*b.b)+.049*micro.r;
    vec3 ice=mix(base,image*vec3(.68,.81,.89),strength*(.1+.43*rim));
    ice+=vec3(.48,.53,.55)*(crystals.r*.71+crystals.g*.51);
    ice=mix(ice,vec3(.67,.762,.839)*(.95+.13*micro.r+.12*b.g),drift*.91);
    return ice;
 }
`;
