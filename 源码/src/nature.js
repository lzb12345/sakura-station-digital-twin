import * as THREE from 'three';
import {groundPetals} from './flower-road.js';

export function seeded(seed=17){return ()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
const dummy=new THREE.Object3D();
// x, z, mature height, and crown spread for each planted tree.
// Roots stay in the pedestrian planting strips. The side and rear-corner
// roots sit outside the apartment footprint, while the centre rear tree uses
// a tighter crown so it can remain between the building and the rear lane.
export const cherryTreeSites=[
  [-7.65,1.90,8.1,.82],
  [7.75,.90,7.6,.78],
  [-7.15,-7.85,8.7,.72],
  [6.90,-7.90,8.8,.72],
  [0.00,-8.00,9.55,.55]
];

// Keep generated boughs out of the roof projection and the vehicle lane. The
// curves are still free to bend naturally outside these rectangles, but their
// first contact is shortened by a small planting-bed clearance.
const forbiddenTreeRects=[
  {minX:-6.15,maxX:6.15,minZ:-7.55,maxZ:4.15}, // apartment roof projection
  {minX:-11.60,maxX:11.60,minZ:-12.10,maxZ:-8.30}, // rear lane
  {minX:-11.70,maxX:-9.20,minZ:-8.30,maxZ:9.55}, // left lane
  {minX:9.20,maxX:11.70,minZ:-8.30,maxZ:9.55}, // right lane
  {minX:-9.20,maxX:9.20,minZ:8.30,maxZ:11.80} // front lane
];
// The buffer is larger than the thickest trunk/primary bough radius, so the
// rendered bark surface stays clear of the roof and road boundaries rather
// than only keeping the curve centreline out.
const treeClearance=.86;

function firstRectEntryT(root,candidate,rect){
  const dx=candidate.x-root.x,dz=candidate.z-root.z;
  let t0=0,t1=1;
  for(const [origin,direction,min,max] of [[root.x,dx,rect.minX,rect.maxX],[root.z,dz,rect.minZ,rect.maxZ]]){
    if(Math.abs(direction)<1e-8){if(origin<min||origin>max)return null;continue;}
    let a=(min-origin)/direction,b=(max-origin)/direction;if(a>b)[a,b]=[b,a];
    t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return null;
  }
  return t0>=0&&t0<=1?t0:null;
}

function keepTreePoint(root,candidate){
  const dx=candidate.x-root.x,dz=candidate.z-root.z,length=Math.hypot(dx,dz);
  if(length<1e-8)return candidate;
  let entry=Infinity;
  for(const rect of forbiddenTreeRects){
    const t=firstRectEntryT(root,candidate,rect);if(t!==null)entry=Math.min(entry,t);
  }
  if(entry===Infinity)return candidate;
  const t=Math.max(0,entry-treeClearance/length);
  return V(root.x+dx*t,candidate.y,root.z+dz*t);
}

function escapeForbiddenPoint(point,margin=.32){
  const out=point.clone();
  for(const rect of forbiddenTreeRects){
    const withinX=out.x>rect.minX&&out.x<rect.maxX,withinZ=out.z>rect.minZ&&out.z<rect.maxZ;
    if(withinX&&withinZ){
      const left=out.x-rect.minX,right=rect.maxX-out.x,near=out.z-rect.minZ,far=rect.maxZ-out.z;
      if(Math.min(left,right)<Math.min(near,far))out.x=(left<right?rect.minX-margin:rect.maxX+margin);
      else out.z=(near<far?rect.minZ-margin:rect.maxZ+margin);
      continue;
    }
    if(withinX&&out.z>rect.maxZ&&out.z-rect.maxZ<margin){out.z=rect.maxZ+margin;continue;}
    if(withinX&&out.z<rect.minZ&&rect.minZ-out.z<margin){out.z=rect.minZ-margin;continue;}
    if(withinZ&&out.x>rect.maxX&&out.x-rect.maxX<margin){out.x=rect.maxX+margin;continue;}
    if(withinZ&&out.x<rect.minX&&rect.minX-out.x<margin)out.x=rect.minX-margin;
  }
  return out;
}

function woodyGeometry(){
  const positions=[],normals=[],uv=[],indices=[];
  const p=V(0,0,0),tangent=V(0,0,0),n=V(0,0,0),b=V(0,0,0),prevN=V(0,0,0);
  function add(curve,r0,r1,segments,sides,rootFlare=0){
    const first=positions.length/3;
    let length=0,previous=null;
    for(let i=0;i<=segments;i++){
      const t=i/segments;
      curve.getPoint(t,p);curve.getTangent(t,tangent);
      if(i===0)prevN.set(Math.abs(tangent.x)<.8?1:0,0,Math.abs(tangent.x)<.8?0:1);
      n.copy(prevN).addScaledVector(tangent,-tangent.dot(prevN)).normalize();
      b.crossVectors(tangent,n).normalize();prevN.copy(n);
      if(previous)length+=previous.distanceTo(p);else previous=p.clone();
      previous.copy(p);
      const radius=r1+(r0-r1)*Math.pow(1-t,1.15)+rootFlare*Math.exp(-t*15);
      for(let j=0;j<=sides;j++){
        const a=j/sides*Math.PI*2,c=Math.cos(a),s=Math.sin(a);
        const nx=c*n.x+s*b.x,ny=c*n.y+s*b.y,nz=c*n.z+s*b.z;
        const rib=1+.037*Math.cos(3*a+t*.9)+.021*Math.sin(7*a-t*1.3);
        const r=radius*rib;
        positions.push(p.x+nx*r,p.y+ny*r,p.z+nz*r);
        normals.push(nx,ny,nz);uv.push(j/sides,length*.48);
        if(i<segments&&j<sides){const k=first+i*(sides+1)+j;indices.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1);}
      }
    }
  }
  function finish(){
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);
    return g;
  }
  return {add,finish};
}

// The five independent, cupped petals have a shallow notch in their outer edge.
export function cherryBlossomGeometry(){
  const positions=[], colours=[], indices=[];
  const throat=new THREE.Color('#d99c99'), blade=new THREE.Color('#fffaf6'), pollen=new THREE.Color('#ffe0a0');
  const tint=new THREE.Color();
  function vertex(x,y,z,color){
    positions.push(x,y,z);colours.push(color.r,color.g,color.b);
    return positions.length/3-1;
  }
  const edge=[[.07,0],[.37,-.24],[.70,-.43],[.92,-.38],[1,-.17],[.89,0],[.99,.19],[.89,.4],[.68,.43],[.35,.23]];
  for(let k=0;k<5;k++){
    const a=k*2*Math.PI/5+.025*Math.sin(k*7), c=Math.cos(a), s=Math.sin(a);
    // Each blade has a shallow cup and an asymmetric fold. The raised center
    // and darker throat create visible petal layering under soft lighting.
    const lift=.16+.045*Math.sin(2*k), fold=.032*Math.sin(k*1.7+.4);
    const mid=vertex(.51*c,.085+.018*Math.sin(k*1.4),.51*s,tint.copy(blade).lerp(throat,.18));
    const ring=edge.map(([r,w])=>{
      const edgeShade=Math.min(1,r*1.4);
      const y=.105+lift*r*r+.16*Math.abs(w)+fold*w+.045*(1-r);
      return vertex(c*r-s*w,y,s*r+c*w,tint.copy(throat).lerp(blade,edgeShade));
    });
    ring.forEach((v,i)=>indices.push(mid,ring[(i+1)%ring.length],v));
  }
  const mid=vertex(0,.145,0,pollen);
  const core=Array.from({length:10},(_,i)=>{
    const a=i*Math.PI/5,r=i%2?.11:.22;
    return vertex(Math.cos(a)*r,.092+.025*Math.cos(a*2),Math.sin(a)*r,pollen);
  });
  core.forEach((v,i)=>indices.push(mid,core[(i+1)%core.length],v));
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  g.setAttribute('color',new THREE.Float32BufferAttribute(colours,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}
// A serrated spring leaf folds gently along its midrib.
function cherryLeafGeometry(){
  const p=[],indices=[];
  const widths=[0,.34,.54,.50,.62,.47,.51,.32,.31,.11,0];
  widths.forEach((w,i)=>{
    const t=i/(widths.length-1),x=(t-.10)*2,y=.21*Math.sin(t*Math.PI);
    p.push(x,y-.10*w,w*.52,x,y,0,x,y-.11*w,-w*.52);
    if(i>0){const k=(i-1)*3;indices.push(k,k+3,k+1,k+1,k+3,k+4,k+1,k+4,k+2,k+2,k+4,k+5);}
  });
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
  g.setIndex(indices);g.computeVertexNormals();return g;
}

export function createNature(){
  const group=new THREE.Group();group.name='成熟樱树 · 层枝花棚';
  const rnd=seeded(384),rand=(min,max)=>min+(max-min)*rnd(),wood=woodyGeometry();
  const blossoms=[],leaves=[],buds=[],treeRoots=[],hitTargets=[],petalSources=[],shortShoots=[];
  const photoTones=['#f7d1d2','#f6c2c5','#fbe0d6','#ffece2','#e8b0bb'].map(c=>new THREE.Color(c));
  const shadeTones=['#dda9b4','#e7adb6','#eed0d2','#db9cab'].map(c=>new THREE.Color(c));
  const leafTones=['#8d976b','#9da173','#ba8d77','#896f5e'].map(c=>new THREE.Color(c));
  const budTones=['#c58291','#db99a1','#e4afb2'].map(c=>new THREE.Color(c));
  const choose=p=>p[Math.floor(rnd()*p.length)];
  const pickGeo=new THREE.SphereGeometry(1,10,8),pickMat=new THREE.MeshBasicMaterial({visible:false});

  let barkTexture=null;
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');canvas.width=256;canvas.height=512;
    const ink=canvas.getContext('2d'),grain=seeded(219);
    // Layer broad value bands first so the bark reads as a rounded, lit form.
    const base=ink.createLinearGradient(0,0,256,0);
    base.addColorStop(0,'#4d3734');base.addColorStop(.18,'#795b55');
    base.addColorStop(.47,'#9b766d');base.addColorStop(.72,'#6b4c49');base.addColorStop(1,'#3e2d2d');
    ink.fillStyle=base;ink.fillRect(0,0,256,512);
    for(let i=0;i<420;i++){
      const x=grain()*256,y=grain()*512,l=3+grain()**2*28;
      const deep=i%5===0;
      ink.strokeStyle=deep?'rgba(36,24,25,.42)':i%3===0?'rgba(239,202,183,.27)':'rgba(78,47,46,.24)';
      ink.lineWidth=(deep?1.1:.45)+grain()*1.45;ink.beginPath();ink.moveTo(x,y);
      ink.quadraticCurveTo(x+l*.28,y-l*.12,x+l*.55,y+grain()*1.6-.8);
      ink.quadraticCurveTo(x+l*.80,y+l*.10,x+l,y+grain()*2.3-1.1);ink.stroke();
    }
    // A few long fissures establish the longitudinal direction of the trunk.
    for(let i=0;i<22;i++){
      const x=grain()*256,y=grain()*480,l=28+grain()*95;
      ink.strokeStyle='rgba(28,19,20,.30)';ink.lineWidth=1.2+grain()*1.2;ink.beginPath();
      ink.moveTo(x,y);ink.bezierCurveTo(x-5,y+l*.30,x+7,y+l*.58,x-2,y+l);ink.stroke();
    }
    barkTexture=new THREE.CanvasTexture(canvas);barkTexture.wrapS=barkTexture.wrapT=THREE.RepeatWrapping;
    barkTexture.repeat.set(2.05,1.18);barkTexture.colorSpace=THREE.SRGBColorSpace;
  }
  const barkMat=new THREE.MeshStandardMaterial({
    color:barkTexture?0xb38d82:0x806a60,
    roughness:.88,
    metalness:.015,
    sheen:.08,
    sheenColor:0x3a2727,
    map:barkTexture,
    bumpMap:barkTexture,
    bumpScale:.046
  });

  const treeContexts=[];
  let activeTree=null;

  // Give every daughter a rising base and a separate turning tip. Less curvature
  // at the parent end reads as a continuous bough rather than a stack of elbows.
  function bough(start,azimuth,run,lift,arch,turn,r0,r1){
    const context=activeTree;
    function radial(t,angle,y){
      const point=V(start.x+run*t*Math.cos(angle),start.y+y,start.z+run*t*Math.sin(angle));
      return context?keepTreePoint(context.root,point):point;
    }
    const curve=new THREE.CubicBezierCurve3(start,
      radial(.23,azimuth-turn*.24,lift*.42+arch*.58),
      radial(.70,azimuth+turn*.33,lift*.86+arch),radial(1,azimuth+turn,lift));
    wood.add(curve,r0,r1,r0>.08?13:r0>.03?10:r0>.013?7:4,r0>.095?9:r0>.035?7:5);
    return curve;
  }
  function leaf(stalk,az,scale){
    const safe=activeTree?keepTreePoint(activeTree.root,stalk.clone()):stalk;
    leaves.push({p:safe,s:scale,r:V(rand(-.45,.6),-az,rand(-.66,.4)),c:choose(leafTones)});
  }
  function addSpur(start,az,tier,exposure,showy){
    const hanging=tier<.6||rnd()<.35;
    const length=rand(.18,showy?.47:.35);
    const stem=bough(start,az,length*rand(.55,1.04),hanging?-length*rand(.40,.95):length*rand(-.14,.50),
      rand(.02,.095),rand(-.23,.23),.008,.0018);
    const tip=activeTree?keepTreePoint(activeTree.root,stem.v3.clone()):stem.v3;
    petalSources.push(tip);
    // Several short pedicels diverge from each spur; open flowers share their
    // local value family, while a few tighter, deeper buds remain at the tip.
    const umbels=showy?4:3;
    for(let j=0;j<umbels;j++){
      const u=(j+.48)/umbels,anchor=stem.getPoint(u),fan=az+j*2.4+rand(-.4,.4);
      const count=showy?3+Math.floor(rnd()*3):2+Math.floor(rnd()*3);
      const brush=choose(rnd()<exposure?photoTones:shadeTones);
      for(let k=0;k<count;k++){
        const angle=fan+k*2*Math.PI/count,reach=rand(.065,showy?.19:.145);
        const p=V(anchor.x+Math.cos(angle)*reach,anchor.y+rand(-.09,.095),anchor.z+Math.sin(angle)*reach);
        const safe=activeTree?keepTreePoint(activeTree.root,p):p;
        blossoms.push({p:safe,s:rand(.075,showy?.142:.115),r:V(rand(.28,1.79),angle,rand(0,6.28)),c:rnd()<.74?brush:choose(photoTones)});
      }
    }
    if(rnd()<.63){
      const az2=az+rand(-.9,.9);
      buds.push({p:tip.clone(),s:rand(.029,.053),r:V(rand(.1,.85),az2,.13),c:choose(budTones)});
      if(rnd()<.62)leaf(stem.getPoint(.38),az2,rand(.073,.135));
    }
  }

  // Each scaffold is described from the actual fork up: relative trunk
  // position, compass heading, horizontal reach, and final height.
  const forms=[
    {lean:[[.05,.03],[-.21,.16],[-.16,.27],[.25,.18],[.82,.02],[1.27,-.10]],arms:[[.37,177,1.63,.49],[.53,-65,1.79,.67],[.69,48,1.44,.61],[.83,141,1.46,.79],[1,-7,1.25,.88]]},
    {lean:[[.09,.04],[.19,-.07],[.08,-.22],[-.27,-.38],[-.72,-.46],[-1,-.38]],arms:[[.41,10,1.58,.50],[.54,91,1.32,.61],[.67,-105,1.80,.72],[.82,-21,1.52,.78],[1,175,1.48,.91]]},
    {lean:[[-.05,.02],[-.28,.15],[-.55,.11],[-.78,.34],[-.68,.48],[-.46,.49]],arms:[[.40,149,1.64,.51],[.57,-46,1.66,.63],[.73,19,2.15,.73],[.85,199,1.44,.79],[1,66,1.08,.90]]},
    {lean:[[.06,.04],[.24,.08],[.34,.33],[.12,.58],[-.30,.74],[-.55,.79]],arms:[[.38,35,1.85,.52],[.59,156,1.91,.67],[.71,-65,1.74,.70],[.85,5,1.37,.80],[1,175,1.30,.90]]},
    {lean:[[-.04,-.03],[-.25,-.15],[-.38,-.14],[-.36,-.02],[-.06,.03],[.31,-.06]],arms:[[.43,-162,2.03,.53],[.56,53,1.76,.64],[.67,-18,1.94,.73],[.84,154,1.55,.82],[1,-33,1.57,.91]]}
  ];
  const trunkHeights=[.08,.16,.28,.39,.51,.61];
  cherryTreeSites.forEach(([x,z,h,spread],ti)=>{
    const root=V(x,.22,z),form=forms[ti];
    const context={root,ti};treeContexts[ti]=context;activeTree=context;
    const points=[root,...form.lean.map(([dx,dz],j)=>V(x+dx,h*trunkHeights[j],z+dz))];
    const trunk=new THREE.CatmullRomCurve3(points),girth=[.300,.267,.245,.275,.26][ti];
    wood.add(trunk,girth,.080,27,12,.080);
    treeRoots.push({position:root,height:h});
    for(let n=0;n<5;n++){
      const a=n*Math.PI*2/5+rand(-.36,.36)+ti*.8;
      bough(root.clone().add(V(0,.20,0)),a,rand(.31,.59),-.22,.025,rand(-.29,.29),.095,.012);
    }
    form.arms.forEach(([split,deg,span,height],i)=>{
      const a=THREE.MathUtils.degToRad(deg),fork=trunk.getPoint(split);
      const arm=bough(fork,a,span*spread,h*height-fork.y,rand(.25,.54),rand(-.22,.22),
        i===4?.082:girth*(.64-i*.055),.042);
      if((i+ti)%3!==0)shortShoots.push({arm,a,i,ti});
      const armBounds=new THREE.Box3();
      // The inner forks carry shorter, partly bare twigs. Along the outer
      // forks, long sprays bend below the neighbouring sunlit fans.
      for(let j=0;j<3;j++){
        const t=[.43,.73,1][j];
        const heading=a+(j===0?-.90:j===1?.72:rand(-.23,.24))+(ti%2?.1:-.08);
        const lift=(i===4?rand(.29,.80):rand(-.03,.65))+(j===0?.31:0);
        const secondary=bough(arm.getPoint(t),heading,rand(1.00,1.63)*spread,lift,rand(.20,.54),rand(-.28,.28),
          j===2?.046:.055,.019);
        const nTwigs=j===0?3:4;
        for(let k=0;k<nTwigs;k++){
          const s=.28+.72*k/(nTwigs-1);
          const fan=heading+(k===nTwigs-1?0:k%2===0?.95:-.78)+rand(-.29,.29);
          const arc=(k+i+j)%4===0;
          const y=arc?rand(-.95,-.40):rand(-.29,.47);
          const twig=bough(secondary.getPoint(s),fan,rand(.66,1.26)*spread,y,arc?.32:.18,rand(-.28,.28),.020,.005);
          const dense=(k+2*i+j)%4!==0, sites=dense?4:2;
          for(let m=0;m<sites;m++){
            const u=(m+rand(.30,.85))/sites;
            const at=twig.getPoint(u);armBounds.expandByPoint(at);
            addSpur(at,fan+(m%2?-.84:.81)+rand(-.42,.42),i/4,
              THREE.MathUtils.clamp(.38+.20*u+.20*i/4+(j===2?.12:0),0,1),dense);
          }
          if(rnd()<.68)leaf(twig.getPoint(rand(.45,.95)),fan,rand(.095,.16));
        }
        if(i===1||j===1){
          const sprig=bough(secondary.getPoint(.49),heading+1.2,.45,rand(-.48,-.16),.10,-.12,.013,.004);
          addSpur(sprig.getPoint(.42),heading,i/4,.33,false);addSpur(sprig.v3,heading-.6,i/4,.46,false);
        }
      }
      // Smaller ellipsoids cover the lower, staggered shelves individually.
      const hit=new THREE.Mesh(pickGeo,pickMat);
      armBounds.getCenter(hit.position);armBounds.getSize(hit.scale).multiplyScalar(.5).addScalar(.29);
      hit.userData={type:'tree',root:ti};group.add(hit);hitTargets.push(hit);
    });
  });
  activeTree=null;

  // Older limbs also bear occasional short flowering laterals below the
  // canopy. Keep most of the interior clear, especially around the shelter.
  shortShoots.forEach(({arm,a,i,ti})=>{
    const previousTree=activeTree;activeTree=treeContexts[ti];
    const direction=a+((i+ti)%2?1:-1)*rand(.76,1.22);
    const shoot=bough(arm.getPoint(rand(.30,.48)),direction,rand(.73,1.23),rand(.12,.55),.22,-.12,.024,.007);
    const side=bough(shoot.getPoint(.52),direction+.7,.44,-.17,.12,.19,.010,.002);
    for(const t of [.33,.69,.96])addSpur(shoot.getPoint(t),direction,.41,.46,false);
    addSpur(side.v3,direction+.5,.36,.37,false);
    leaf(shoot.getPoint(.62),direction-.8,.125);
    activeTree=previousTree;
  });

  const barkGeometry=wood.finish();
  const barkPosition=barkGeometry.attributes.position;
  const barkPoint=new THREE.Vector3();
  for(let i=0;i<barkPosition.count;i++){
    barkPoint.fromBufferAttribute(barkPosition,i);
    const safe=escapeForbiddenPoint(barkPoint,.08);
    barkPosition.setXYZ(i,safe.x,safe.y,safe.z);
  }
  barkGeometry.computeVertexNormals();
  const bark=new THREE.Mesh(barkGeometry,barkMat);bark.name='山樱 · 树干与层枝';
  bark.castShadow=true;bark.receiveShadow=true;group.add(bark);
  function instance(records,geometry,material,name,heightScale=1){
    const mesh=new THREE.InstancedMesh(geometry,material,records.length);mesh.name=name;
    records.forEach(({p,s,r,c},i)=>{
      dummy.position.copy(escapeForbiddenPoint(p));dummy.rotation.set(r.x,r.y,r.z);dummy.scale.set(s,s*heightScale,s);dummy.updateMatrix();
      mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,c);
    });
    mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;group.add(mesh);return mesh;
  }
  const flowerMat=new THREE.MeshStandardMaterial({
    vertexColors:true,
    roughness:.62,
    metalness:.018,
    emissive:0x24131d,
    emissiveIntensity:.045,
    sheen:.12,
    sheenColor:0x9a526b,
    side:THREE.DoubleSide
  });
  const flowers=instance(blossoms,cherryBlossomGeometry(),flowerMat,'五瓣山樱 · 层枝花簇');
  flowers.castShadow=true;flowers.receiveShadow=true;
  const leafMat=new THREE.MeshStandardMaterial({
    vertexColors:true,
    color:0xffffff,
    roughness:.72,
    metalness:.01,
    emissive:0x161b0e,
    emissiveIntensity:.035,
    side:THREE.DoubleSide
  });
  instance(leaves,cherryLeafGeometry(),leafMat,'山樱 · 铜绿嫩叶');
  const budMat=new THREE.MeshStandardMaterial({
    vertexColors:true,
    color:0xffffff,
    roughness:.66,
    metalness:.01,
    emissive:0x24131d,
    emissiveIntensity:.035
  });
  instance(buds,new THREE.SphereGeometry(1,7,5),budMat,'山樱 · 待放花苞',1.43);
  const treeLayout=cherryTreeSites.map(([x,z,height,spread],index)=>({
    id:`cherry-tree-${index+1}`,
    root:[x,.22,z],
    matureHeight:height,
    crownSpread:spread,
    plantingZone:index<2?'侧向人行带':index<4?'后侧人行带':'后侧中央人行带'
  }));
  const collisionReport={
    roofProjection:{minX:-6.15,maxX:6.15,minZ:-7.55,maxZ:4.15},
    roadKeepOut:forbiddenTreeRects.slice(1).map(rect=>({...rect})),
    surfaceClearance:treeClearance,
    policy:'树根位于人行区域，枝条在进入屋顶投影或道路缓冲前收束，保留成熟树高与花棚层次。'
  };
  return {group,flowers,hitTargets,treeRoots,treeLayout,collisionReport,petalSources,flowerCount:blossoms.length};
}

export function createPetals(sources=[]){
  const group=new THREE.Group(),rnd=seeded(32),color=new THREE.Color();
  const shape=new THREE.Shape();shape.moveTo(0,-.64);
  shape.bezierCurveTo(-.25,-.34,-.65,.19,-.43,.53);
  shape.bezierCurveTo(-.26,.74,-.12,.65,-.035,.54);
  shape.quadraticCurveTo(.1,.70,.27,.60);shape.bezierCurveTo(.68,.37,.41,-.26,0,-.64);
  const geo=new THREE.ShapeGeometry(shape,3);const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setZ(i,.12*Math.sin(pos.getX(i)*4));geo.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,side:THREE.DoubleSide,roughness:.95});
  const petalTones=['#efc6c8','#f6d7d0','#fcdfda','#d69ca9','#f7d0d6','#fce4e0'];
  const petalColour=()=>color.set(petalTones[Math.floor(rnd()*petalTones.length)]);
  const ground=groundPetals(geo,mat,seeded(813));group.add(ground);
  const groundCount=ground.count;
  // Keep a fuller canopy atmosphere while preserving a bounded instance pool.
  // The ambient layer is deliberately denser than the burst layer so the
  // scene reads as a continuous spring breeze even when no tree is clicked.
  // Increased live fall density for a fuller sakura canopy. The instanced pool
  // stays bounded so the denser atmosphere does not create per-petal meshes.
  const ambientCount=520, burstCapacity=320, capacity=ambientCount+burstCapacity;
  const falling=new THREE.InstancedMesh(geo,mat,capacity);
  falling.name='随风落花';
  falling.frustumCulled=false;
  falling.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  group.add(falling);

  const tau=2*Math.PI;
  const {smoothstep,lerp,clamp}=THREE.MathUtils;
  const particle=new THREE.Object3D();
  const hiddenMatrix=new THREE.Matrix4().makeScale(0,0,0);
  const fallbackSources=[V(-7,7,1.7),V(7,6.6,1),V(-5,8,-6.4),V(4,7.8,-6.4),V(0,8.5,-6.6)];
  const canopy=sources.length ? sources : fallbackSources;
  const petals=Array.from({length:capacity},()=>({active:false}));
  let time=0, enabled=true;

  function release(p, point, shaken) {
    const theta=rnd()*tau;
    const spread=(shaken ? 1.15 : 0.13)*Math.sqrt(rnd());
    p.x=point.x+spread*Math.cos(theta);
    p.z=point.z+spread*Math.sin(theta);
    p.y=point.y+(rnd()-.5)*(shaken ? .65 : .16);
    // All petals share a gentle prevailing wind towards the street. Weight and
    // launch direction give each one its own landing spot and rhythm.
    p.driftX=.2+rnd()*1.15+Math.cos(theta)*(.45+rnd()*.95);
    p.driftZ=.6+rnd()*2.1+Math.sin(theta)*.85;
    const endX=clamp(p.x+p.driftX,-11.5,11.5), endZ=clamp(p.z+p.driftZ,-10.5,10.35);
    p.driftX=endX-p.x;
    p.driftZ=endZ-p.z;
    const onShelter=Math.abs(endX+4.8)<2.23 && Math.abs(endZ-5.06)<.84 && p.y>2.86;
    const onRoad=Math.abs(endX)>9.65 || endZ< -8.75 || endZ>6.2;
    p.surface=onShelter ? 2.85 : onRoad ? .166 : .195;
    p.weight=rnd();
    p.speed=.42+.32*p.weight+(shaken ? .16 : 0);
    p.duration=Math.max(1.3,(p.y-p.surface)/p.speed);
    p.rest=.5+rnd()*.9;
    p.phase=rnd()*tau;
    p.swing=.24+rnd()*.41;
    p.frequency=.82+rnd()*1.05;
    p.turn=(rnd()<.5?-1:1)*(.24+rnd()*.85);
    p.size=.046+.044*p.weight+rnd()*.022;
    p.age=shaken ? -rnd()*.32 : 0;
    p.active=true;
  }

  function draw(p,index) {
    const u=clamp(p.age/p.duration,0,1);
    const glide=.18*u+.82*smoothstep(u,0,1);
    const air=Math.sin(Math.PI*u);
    const elapsed=u*p.duration, flutter=elapsed*p.frequency+p.phase;
    const breeze=Math.sin(time*.43+.09*p.x+.07*p.z);
    const x=p.x+glide*p.driftX+air*(Math.sin(flutter)*p.swing+.38*breeze);
    const z=p.z+glide*p.driftZ+air*(.38*Math.cos(flutter*.74+p.phase)+.13*breeze);
    const y=lerp(p.y,p.surface,glide)+air*.07*Math.sin(1.8*flutter);
    const settle=smoothstep(u,.82,1);
    particle.position.set(x,y,z);
    particle.rotation.set(
      lerp(-.2+.76*Math.sin(flutter),-Math.PI/2,settle),
      p.phase+p.turn*glide*p.duration,
      (1-settle)*(.62*Math.sin(.83*flutter+p.phase)+.26*breeze),'YXZ');
    // Petals emerge beneath a flowering spur, settle flat, then disappear into the
    // existing ground scatter before the same instance is released elsewhere.
    const appear=smoothstep(p.age,0,.44);
    const retire=1-smoothstep(p.age-p.duration,p.rest,p.rest+1.25);
    particle.scale.setScalar(p.size*appear*retire);
    particle.updateMatrix();
    falling.setMatrixAt(index,particle.matrix);
  }

  const nextSource=()=>canopy[Math.floor(rnd()*canopy.length)];
  for(let i=0;i<capacity;i++){
    falling.setColorAt(i,petalColour());
    if(i>=ambientCount){falling.setMatrixAt(i,hiddenMatrix);continue;}
    const p=petals[i];
    release(p,nextSource(),false);
    p.age=rnd()*p.duration;
    draw(p,i);
  }
  falling.instanceMatrix.needsUpdate=true;

  function update(dt){
    if(!enabled || !group.visible || !(dt>0))return;
    const step=Math.min(dt,.08);
    time+=step;
    for(let i=0;i<capacity;i++){
      const p=petals[i];
      if(!p.active)continue;
      p.age+=step;
      if(p.age>=p.duration+p.rest+1.25){
        if(i>=ambientCount){p.active=false;falling.setMatrixAt(i,hiddenMatrix);continue;}
        release(p,nextSource(),false);
      }
      draw(p,i);
    }
    falling.instanceMatrix.needsUpdate=true;
  }
  function burst(point,amount=96){
    let remaining=Math.min(burstCapacity,Math.max(0,Math.trunc(amount)));
    for(let i=ambientCount;i<capacity && remaining>0;i++){
      if(petals[i].active)continue;
      release(petals[i],point,true);
      remaining--;
    }
    enabled=true;
  }
  function getState(){
    return {ambientCount,groundCount,roadPetals:ground.userData.roadCount,burstCapacity,activeBurst:petals.slice(ambientCount).filter(p=>p.active).length,
      sources:canopy.length,elapsed:time,enabled};
  }
  return {group,update,burst,getState,setEnabled:value=>{enabled=Boolean(value);},get enabled(){return enabled;}};
}
