// World units, x east and z south. The player's position is at the soles.
const terrain=(()=>{
  const R=.086, H=.424, X0=-48, Z0=-34, W=184, D=224;
  const cells=new Array(W*D), empty=[];
  const at=(x,z)=>{
    const i=Math.floor(x)-X0,j=Math.floor(z)-Z0;
    return i<0||i>=W||j<0||j>=D ? empty : cells[j*W+i]||empty;
  };
  // Use the real building parts instead of enclosing whole buildings in a box.
  // This keeps passages through the entrance gates and under upper floors open.
  function index(x,z,w,d,lo,hi,a,round,walk,rain){
    const c=Math.cos(a),s=Math.sin(a),u=w/2,v=d/2;
    const rx=Math.abs(c)*u+Math.abs(s)*v+.15,rz=Math.abs(s)*u+Math.abs(c)*v+.15;
    const i0=Math.max(0,Math.floor(x-rx)-X0),i1=Math.min(W-1,Math.floor(x+rx)-X0);
    const j0=Math.max(0,Math.floor(z-rz)-Z0),j1=Math.min(D-1,Math.floor(z+rz)-Z0);
    if(i1<i0||j1<j0||u<=0||v<=0||hi<-.79)return;
    const b={x,z,u,v,c,s,lo,hi,round,walk,rain};
    for(let j=j0;j<=j1;++j)for(let i=i0;i<=i1;++i)(cells[j*W+i]??=[]).push(b);
  }
  for(let type=0;type<groups.length;++type)for(let [x,y,z,w,h,d,color,a=0] of groups[type]){
    if(type){w*=2;d*=2}
    if(type===1)h*=2;
    let lo=y-h*.5,hi=y+h*.5;
    // Grass and the surrounding ground are handled analytically below.
    if(color===0x96a557&&w*d>90&&hi<=.001)continue;
    if(lo>1.9&&(w*d<.22||Math.min(w,d)<.052))continue;
    if(type===1){
      // Rounded boulders and dense bushes. Small foliage can be walked through.
      if(hi<.36||h<.35||lo>.58)continue;
      w*=.76;d*=.76;
    }
    const meshFence=color===0x195b4e&&Math.abs(y-.205)<.001&&Math.max(w,d)>.3;
    if(meshFence)hi=1.453;
    const curb=type===0&&hi<=.28&&lo>=-.05&&Math.max(w,d)>.37&&h>.034;
    const tread=color!==0x304726&&type!==1&&!meshFence&&(Math.min(w,d)>.115||curb)&&hi<1.56;
    index(x,z,w,d,lo,hi,a,type!==0,tread,!meshFence);
  }
  // Rails, fence posts, bollards and gate struts. Split inclined rails so their
  // local height follows the slope and never creates an invisible full wall.
  for(const [a,b,radius] of pipes){
    // The lower two bars of the lakeside handrail are only .011 thick.
    // Keeping them solid also prevents slipping under the highest bar.
    const lowRail=radius>=.01&&a.x>53&&a.x<67&&a.z>=53&&a.z<58&&a.y<0;
    if((radius<.018&&!lowRail)||Math.min(a.y,b.y)>1.8)continue;
    const dx=b.x-a.x,dz=b.z-a.z,dy=b.y-a.y,len=Math.hypot(dx,dz);
    const n=len<.1?1:Math.max(1,Math.ceil(Math.abs(dy)/.17));
    for(let i=0;i<n;++i){
      const t=(i+.5)/n,y=a.y+t*dy,half=Math.abs(dy)/n*.5+radius;
      index(a.x+t*dx,a.z+t*dz,len/n+2*radius,2*radius,y-half,y+half,-Math.atan2(dz,dx),len<.01,false,false);
    }
  }
  // Sort locally so rain only needs the first matching overhead surface.
  for(const cell of cells)if(cell)cell.sort((a,b)=>b.hi-a.hi);

  function touches(b,x,z,r){
    const dx=x-b.x,dz=z-b.z;
    const u=Math.abs(b.c*dx-b.s*dz),v=Math.abs(b.s*dx+b.c*dz);
    if(u>b.u+r||v>b.v+r)return false;
    if(b.round)return (u/(b.u+r))**2+(v/(b.v+r))**2<=1;
    if(u<=b.u||v<=b.v)return true;
    return (u-b.u)**2+(v-b.v)**2<=r*r;
  }
  const {onDeck,onIsland,radius}=lakePlan
  function shore(x,z){
    return Math.hypot(x-60,z-62.2)-radius(Math.atan2(z-62.2,x-60))
  }
  const byLake=(x,z)=>x>=51&&x<=69&&z>=53&&z<=72;
  // Project the actual granite triangles onto a small height field once.
  // Rain hits the top of a stone, while splashes form on open water only.
  // Traversing the whole high-detail shoreline mesh per drop would be costly.
  const scale=48, cols=18*scale+1, rows=19*scale+1, level=-.751;
  let granite;
  function bakeRocks(geo){
    const result=new Float32Array(cols*rows).fill(-Infinity);
    const p=geo.attributes.position.array,ix=geo.index.array;
    for(let i=0;i<ix.length;i+=3){
      const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
      const x=(p[a]-51)*scale,z=(p[a+2]-53)*scale;
      const bx=(p[b]-p[a])*scale,bz=(p[b+2]-p[a+2])*scale;
      const cx=(p[c]-p[a])*scale,cz=(p[c+2]-p[a+2])*scale;
      const det=bx*cz-bz*cx;
      if(Math.abs(det)<1e-8)continue;
      const left=Math.max(0,Math.ceil(x+Math.min(0,bx,cx)));
      const right=Math.min(cols-1,Math.floor(x+Math.max(0,bx,cx)));
      const top=Math.max(0,Math.ceil(z+Math.min(0,bz,cz)));
      const bottom=Math.min(rows-1,Math.floor(z+Math.max(0,bz,cz)));
      for(let j=top;j<=bottom;j++)for(let k=left;k<=right;k++){
        const u=((k-x)*cz-(j-z)*cx)/det,v=(bx*(j-z)-bz*(k-x))/det;
        if(u<0||v<0||u+v>1)continue;
        const idx=j*cols+k,y=p[a+1]*(1-u-v)+p[b+1]*u+p[c+1]*v;
        if(y>result[idx])result[idx]=y;
      }
    }
    return result;
  }
  function rockHeight(x,z){
    if(!granite){
      if(typeof shoreline==='undefined'||!shoreline.rocks)return -Infinity;
      granite=bakeRocks(shoreline.rocks.geometry);
    }
    return granite[Math.round((z-53)*scale)*cols+Math.round((x-51)*scale)];
  }
  // Keep the city canals continuous except where there is a road bridge.
  const bridges=[3.18,48,72,94,115,135,161.8];
  function openWater(x,z,r=0){
    if(x>30&&z<123)return false;
    if(Math.abs(x+2.3)<.985+r&&z>-32-r&&z<164.85+r){
      for(let i=0;i<bridges.length;i++)if(Math.abs(z-bridges[i])<(i===6?2.05:1.25)-r)return false;
      return true;
    }
    if(Math.abs(z-166.7)<1.85+r&&x>-49&&x<145)return Math.abs(x-.6)>1.3-r&&Math.abs(x-96.8)>1.3-r;
    return (Math.abs(x-35)<3+r&&Math.abs(z-150)<4.725+r)||
      (Math.abs(x-115)<3+r&&Math.abs(z-129)<3+r);
  }
  function isLake(x,z){
    return byLake(x,z)?!onDeck(x,z)&&!onIsland(x,z)&&shore(x,z)<=0&&rockHeight(x,z)<=level:openWater(x,z);
  }
  function base(x,z){
    if(z>75&&z<86&&x>49&&x<71)return knoll(x,z);
    if(z>=40&&z<53&&x>=48.5&&x<=71.5)return -.65
    if(byLake(x,z)){
      if(onDeck(x,z))return -.48
      if(onIsland(x,z))return .02
      const s=shore(x,z),rock=rockHeight(x,z);
      if(s<=0)return Math.max(rock,level)
      if(s<.25)return Math.max(rock,level+.241*s/.25)
      if(s<.79)return Math.max(rock,-.51+.351*(s-.25)/.54)
      if(s<1.1)return Math.max(rock,-.159+.114*(s-.79)/.31)
      if(s<1.16)return -.045+.02*(s-1.1)/.06
      if(s<1.66)return -.025+.01*(s-1.16)/.5
      return Math.min(0,-.015+.1*(s-1.66))
    }
    if(z>=137.454&&z<=138.038&&x>=66.244&&x<=67.716)return .368-.202*(x-66.244)/1.472;
    if(z>=150&&((x-60)/6.55)**2+((z-150)/2.41)**2<=1)return .243;
    if(x>33&&x<45.28&&z>9.124&&z<26.311)return .138;
    if(x>10.357&&x<28.957&&z>19.95&&z<46.05)return .184;
    if(z>=6&&z<=156&&x<94&&x>=(z<=92?2.91:40))return 0;
    return openWater(x,z)?-.016:-.031;
  }
  function roofAt(x,z){
    const y=base(x,z),cell=at(x,z);
    for(let i=0;i<cell.length;i++){
      const b=cell[i];
      if(b.hi<=y)break;
      if(b.enabled===false)continue;
      if(b.rain&&touches(b,x,z,0))return b.hi;
    }
    return y;
  }
  function floorAt(x,z,cap,r){
    let y=base(x,z);
    // Feet span several texels. Bridge small cracks between the boulders
    // without broadening the contact patches used for individual raindrops.
    if(granite&&byLake(x,z)&&!onDeck(x,z)&&y>level&&x>51.1&&x<68.9&&z>53.1&&z<71.9){
      const k=Math.round((z-53)*scale)*cols+Math.round((x-51)*scale);
      const a=cols*2,b=cols*3;
      y=Math.max(y,granite[k-3],granite[k+3],granite[k+b],granite[k-b],
        granite[k+a-2],granite[k+a+2],granite[k-a-2],granite[k-a+2]);
    }
    const cell=at(x,z);
    for(let i=0;i<cell.length;i++){
      const b=cell[i];
      if(b.hi<=y)break;
      if(b.enabled===false)continue;
      if(b.walk&&(b.hi<=cap||b.dynamic&&b.hi<=cap+2)&&touches(b,x,z,r)){y=b.hi;break}
    }
    return y;
  }
  function groundAt(x,z){
    // Include the high front steps, but do not strand travellers on railings,
    // balconies, below-ground plaza parapets or roofs.
    const raised=(x>quarter.west+.42&&x<quarter.east-.42&&z>50.8&&z<66.1)||(x>7.1&&x<12&&z>8&&z<20)||(x>54&&x<66&&z>18&&z<24);
    return floorAt(x,z,raised?1.23:.371,0);
  }
  function blocked(x,z,y,r){
    if(openWater(x,z,r)||(byLake(x,z)&&!onDeck(x,z)&&shore(x,z)<.28+r))return true;
    for(const b of at(x,z)){
      // Painted markings, drainage grooves and edging don't catch the feet.
      if(b.hi<=y+.069)break;
      if(b.enabled===false)continue;
      if(b.lo>=y+H)continue;
      if(touches(b,x,z,r))return b;
    }
    return false;
  }
  // Dynamic blocks for building mode and swinging doors.
  let nextId=1;const dynamic=new Map();
  function addBlock(x,y,z,w,h,d,a=0){
    const id=nextId++,b={x,z,u:w/2,v:d/2,c:Math.cos(a),s:Math.sin(a),lo:y-h/2,hi:y+h/2,
      round:false,walk:true,rain:true,enabled:true,dynamic:true,id};
    const cs=Math.abs(b.c)*b.u+Math.abs(b.s)*b.v+.15,sn=Math.abs(b.s)*b.u+Math.abs(b.c)*b.v+.15;
    const i0=Math.max(0,Math.floor(x-cs)-X0),i1=Math.min(W-1,Math.floor(x+cs)-X0);
    const j0=Math.max(0,Math.floor(z-sn)-Z0),j1=Math.min(D-1,Math.floor(z+sn)-Z0);
    b.cells=[];
    for(let j=j0;j<=j1;++j)for(let i=i0;i<=i1;++i){
      const cell=(cells[j*W+i]??=[]);cell.push(b);b.cells.push(cell)
    }
    for(const cell of b.cells)cell.sort((p,q)=>q.hi-p.hi);
    dynamic.set(id,b);return id
  }
  function removeBlock(id){
    const b=dynamic.get(id);if(!b)return;
    for(const cell of b.cells){const k=cell.indexOf(b);if(k>=0)cell.splice(k,1)}
    dynamic.delete(id)
  }
  function setBlockEnabled(id,on){const b=dynamic.get(id);if(b)b.enabled=!!on}
  function spawn(x,z){
    function valid(u,v){
      if(u< -35||u>121||v< -20||v>178)return null;
      // Avoid both fenced construction pits without blocking the public
      // east-west road between them or the paved forecourt to their south.
      if(u>55.9&&u<71.1&&((v>110.9&&v<120.06)||(v>122.28&&v<135.7&&
        !(v>133.7&&u>60.76&&u<68.57))))return null;
      const y=groundAt(u,v);
      if(blocked(u,v,y,.128))return null;
      return {x:u,y,z:v};
    }
    let spot=valid(x,z);
    if(spot)return spot;
    for(let j=1;j<=128;j++){
      const dist=j*.18,n=Math.ceil(j*2*Math.PI);
      for(let k=0;k<n;k++){
        const angle=k*2*Math.PI/n;
        spot=valid(x+Math.sin(angle)*dist,z-Math.cos(angle)*dist);
        if(spot)return spot;
      }
    }
    return valid(60,55.4)||valid(47.5,48)||{x:60,y:-.64,z:46.5};
  }
  function step(pos,dx,dz){
    let {x,y,z}=pos;
    const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.053));
    dx/=count;dz/=count;
    function move(du,dv){
      // Test the clamped position itself. Clamping only after testing the
      // unbounded step can leave a player stuck inside an edge building.
      const u=Math.max(-35,Math.min(121,x+du)),v=Math.max(-20,Math.min(178,z+dv));
      const rocks=byLake(u,v)&&!onDeck(u,v)&&shore(u,v)<1.05;
      const gate=v>155.5&&v<161&&Math.abs(u-60)<9.7;
      const up=rocks ? .107 : gate ? .298 : .202;
      const next=floorAt(u,v,y+up,R);
      if(next>y+up||y-next>(rocks ? .137 : .322))return true;
      const hit=blocked(u,v,next,R);
      if(hit)return hit;
      x=u;z=v;y=next;
      return false;
    }
    for(let n=0;n<count;n++){
      const hit=move(dx,dz);
      if(!hit)continue;
      // Slide along the tangent at a wall, rounded corner, tree or rock.
      if(hit!==true){
        const {c,s,u,v}=hit;
        const a=c*(x-hit.x)-s*(z-hit.z),b=s*(x-hit.x)+c*(z-hit.z);
        const ax=hit.round?a/(u+R)**2:a-Math.max(-u,Math.min(u,a));
        const az=hit.round?b/(v+R)**2:b-Math.max(-v,Math.min(v,b));
        const nx=c*ax+s*az,nz=c*az-s*ax,sq=nx*nx+nz*nz;
        if(sq>1e-14){
          const t=(dx*nx+dz*nz)/sq,du=dx-t*nx,dv=dz-t*nz;
          if(t<0&&du*du+dv*dv>1e-14&&!move(du,dv))continue;
        }
      }
      if(dx&&dz&&move(dx,0))move(0,dz);
    }
    return {x,y,z};
  }
  return {spawn,step,groundAt,roofAt,isLake,blocked,addBlock,removeBlock,setBlockEnabled};
})();
function roofAt(x,z){return terrain.roofAt(x,z)}
function isLake(x,z){return terrain.isLake(x,z)}
