import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {seeded,cherryBlossomGeometry,cherryTreeSites} from './nature.js';
import {loopRoad,loopLength,sampleLoop} from './bus-route.js';
import {mountBloomPrints} from './bloom-signage.js';
import {asphaltMaterial,mapAsphaltUV} from './flower-road.js';

// Sweep a flat strip along the vehicle path, offset towards the outside.
function roadStrip(from,to,inner,outer) {
  const steps=Math.max(1,Math.ceil((to-from)/.22)),vertices=[],indices=[];
  for(let i=0;i<=steps;i++){
    const p=sampleLoop(from+(to-from)*i/steps);
    for(const width of [inner,outer]) vertices.push(p.x+p.dz*width,0,p.z-p.dx*width);
    if (i<steps) {const j=2*i;indices.push(j,j+2,j+1,j+1,j+2,j+3);}
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

export function createStreet(pages){
  const group=new THREE.Group(),batches=new Map(),o=new THREE.Object3D(),rnd=seeded(117);
  const materials={ivory:new THREE.MeshStandardMaterial({color:'#e6e1d6',roughness:.8}),wood:new THREE.MeshStandardMaterial({color:'#ac8870',roughness:.8}),dark:new THREE.MeshStandardMaterial({color:'#3c4548',roughness:.9}),gold:new THREE.MeshStandardMaterial({color:'#bca780',metalness:.45,roughness:.4}),curb:new THREE.MeshStandardMaterial({color:'#c4bdb7',roughness:.9}),paper:new THREE.MeshStandardMaterial({color:'#ebe2d9',roughness:1}),shellPink:new THREE.MeshStandardMaterial({color:'#c7b2b5',roughness:.9})};
  const cube=new THREE.BoxGeometry(1,1,1);
  function add(g,m,p,r=[0,0,0],s=[1,1,1]){o.position.set(...p);o.rotation.set(...r);o.scale.set(...s);o.updateMatrix();let copy=g.clone().applyMatrix4(o.matrix);if(copy.index)copy=copy.toNonIndexed();copy.deleteAttribute('uv');if(!batches.has(m))batches.set(m,[]);batches.get(m).push(copy);}
  const box=(x,y,z,w,h,d,m)=>add(cube,m,[x,y,z],[0,0,0],[w,h,d]);
  function rod(a,b,r,m=materials.gold){const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),dir=q.clone().sub(p),g=new THREE.CylinderGeometry(r,r,dir.length(),7);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));add(g,m,p.lerp(q,.5).toArray());}
  // A thin wooden plinth carries the original central island and its perimeter lane.
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;const ctx=canvas.getContext('2d');ctx.fillStyle='#958575';ctx.fillRect(0,0,512,128);
  for(let i=0;i<240;i++){ctx.strokeStyle=`rgba(61,45,38,${.015+rnd()*.085})`;ctx.lineWidth=.3+rnd()*2;ctx.beginPath();let y=rnd()*128;ctx.moveTo(0,y);for(let x=0;x<=512;x+=16)ctx.lineTo(x,y+Math.sin(x*.02+i)*2);ctx.stroke();}
  const woodTex=new THREE.CanvasTexture(canvas);woodTex.wrapS=woodTex.wrapT=THREE.RepeatWrapping;woodTex.repeat.set(4,1);woodTex.colorSpace=THREE.SRGBColorSpace;
  const plinth=new THREE.Mesh(new THREE.BoxGeometry(26.9,.32,24.75),new THREE.MeshStandardMaterial({map:woodTex,roughness:.9}));
  plinth.name='花间慢行 · 木质地块';plinth.position.set(0,-.08,-.15);plinth.receiveShadow=true;plinth.castShadow=true;group.add(plinth);
  const sandstone=new THREE.MeshStandardMaterial({color:'#c9c1ae',roughness:.94});
  const asphalt=asphaltMaterial(seeded(611));
  const paint=new THREE.MeshStandardMaterial({color:'#d5cfbd',roughness:.98});
  box(0,.095,-.15,26.72,.047,24.57,sandstone);
  add(roadStrip(0,loopLength,-loopRoad.innerWidth,loopRoad.outerWidth),asphalt,[0,loopRoad.height,0]);
  // A quiet painted shoulder and spaced edge markers keep the lane readable at corners.
  add(roadStrip(0,loopLength,2.18,2.212),paint,[0,loopRoad.height+.003,0]);
  const frontStraight=(loopRoad.halfX-loopRoad.radius)*2;
  add(roadStrip(frontStraight,loopLength,-1.36,-1.265),materials.curb,[0,loopRoad.height+.008,0]);
  const dashCount=Math.round((loopLength-frontStraight)/2.25);
  for(let i=0;i<dashCount;i++){
    const start=frontStraight+(i+.20)*(loopLength-frontStraight)/dashCount;
    add(roadStrip(start,start+.68,-1.04,-1.00),paint,[0,loopRoad.height+.004,0]);
  }
  // Cut the corners of the tiled island to match the turning envelope of the bus.
  const islandPath=new THREE.Shape();
  for(let i=0;i<=320;i++){
    const p=sampleLoop(loopLength*i/320);
    const x=p.x-p.dz*loopRoad.innerWidth,z=p.z+p.dx*loopRoad.innerWidth;
    if(i===0)islandPath.moveTo(x,-z);else islandPath.lineTo(x,-z);
  }
  islandPath.closePath();
  add(new THREE.ShapeGeometry(islandPath).rotateX(-Math.PI/2),materials.curb,[0,.145,0]);
  const tileGeo=new THREE.BoxGeometry(.595,.045,.595),tileMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95});
  const tiles=new THREE.InstancedMesh(tileGeo,tileMat,31*24);let n=0;const c=new THREE.Color();
  const cz=(loopRoad.front+loopRoad.back)/2;
  for(let x=0;x<31;x++)for(let z=0;z<24;z++){
    const px=-9+x*.6,pz=-7.95+z*.6;
    const dx=Math.max(0,Math.abs(px)+.30-(loopRoad.halfX-loopRoad.radius));
    const dz=Math.max(0,Math.abs(pz-cz)+.30-((loopRoad.front-loopRoad.back)/2-loopRoad.radius));
    if(Math.hypot(dx,dz)>loopRoad.radius-loopRoad.innerWidth)continue;
    const kerbRow=z===23;
    o.position.set(px,.164,kerbRow?pz-.08:pz);o.rotation.set(0,0,0);o.scale.set(1,1,kerbRow?.73:1);o.updateMatrix();tiles.setMatrixAt(n,o.matrix);tiles.setColorAt(n,c.setHSL(.09,.06,.68+rnd()*.08));n++;
  }
  tiles.count=n;tiles.receiveShadow=true;group.add(tiles);
  // The bus bay joins the front straight at the same level. Keep it flush without overlapping faces.
  box(-.20,.12,(5.99+8.22)/2,18.76,.079,8.22-5.99,asphalt);
  for(let x=-8.9;x<9;x+=.6)box(x,.235,6.0,.57,.16,.12,materials.ivory);
  for(let x=-8.3;x<8;x+=1.8)box(x,.165,8.15,.81,.009,.048,paint);
  for(const x of [-1.9,7.7]){box(x,.171,7.02,.042,.01,1.4,paint);box(x+(x<0?.32:-.32),.171,6.34,.65,.01,.042,paint);}
  for(const x of [-6.8,-1,7.7]){box(x,.172,6.36,.68,.022,.25,materials.dark);for(let i=0;i<7;i++)box(x-.28+i*.092,.186,6.36,.03,.02,.22,materials.curb);}
  for(const [x,z] of cherryTreeSites){
    box(x,.205,z,1.05,.025,1.05,materials.dark);
    for(let i=0;i<11;i++){
      box(x-.48+i*.096,.227,z,.018,.018,1,materials.gold);
      box(x,.23,z-.48+i*.096,1,.012,.018,materials.gold);
    }
  }
  // Pearl enamel and satin aluminium carry the temporary S39 spring campaign.
  const satin=new THREE.MeshStandardMaterial({color:'#b1b6bc',metalness:.51,roughness:.4});
  const milk=new THREE.MeshStandardMaterial({color:'#eee6de',roughness:.58,metalness:.10});
  const iceTrim=new THREE.MeshStandardMaterial({color:'#97c4ce',roughness:.48,metalness:.12});
  box(-4.8,2.78,5.06,4.5,.12,1.74,materials.ivory);
  box(-4.8,2.70,5.06,4.39,.035,1.63,materials.shellPink);
  box(-4.8,2.755,5.92,4.50,.35,.092,satin);
  box(-4.8,2.755,5.978,4.43,.307,.028,milk);
  for(const x of [-7.02,-2.58])box(x,2.836,5.11,.040,.063,1.68,iceTrim);
  for(const x of [-6.92,-2.69])for(const z of [4.34,5.75]){box(x,1.45,z,.065,2.54,.065,materials.ivory);box(x,.24,z,.19,.12,.19,materials.curb);}
  const glass=new THREE.Mesh(new THREE.PlaneGeometry(4.16,2.18),new THREE.MeshStandardMaterial({color:'#d5dad7',transparent:true,opacity:.17,side:THREE.DoubleSide,roughness:.2,depthWrite:false}));glass.position.set(-4.8,1.54,4.37);group.add(glass);
  // The six originals have nearly identical 3:4 proportions. A paper mat
  // protects both the portrait and the original footer on the physical panel.
  box(-6.12,1.53,5.25,1.58,2.14,.11,materials.ivory);
  box(-6.12,1.53,5.32,1.50,2.06,.035,materials.shellPink);
  function newSheet(){
    const sheet=document.createElement('canvas');
    sheet.width=480;sheet.height=640;
    const ctx=sheet.getContext('2d');
    ctx.fillStyle='#f5e6e4';ctx.fillRect(0,0,sheet.width,sheet.height);
    const texture=new THREE.CanvasTexture(sheet);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
    return texture;
  }
  const maps=pages.map(page=>{
    const texture=newSheet(), canvas=texture.image, ink=canvas.getContext('2d');
    const art=new Image();
    art.onload=()=>{
      const scale=Math.min(canvas.width/art.naturalWidth,canvas.height/art.naturalHeight);
      const w=art.naturalWidth*scale,h=art.naturalHeight*scale;
      ink.imageSmoothingQuality='high';
      ink.drawImage(art,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
      texture.needsUpdate=true;
    };
    art.src=page.url;
    return texture;
  });
  const face=new THREE.PlaneGeometry(1.41,1.88);
  const paperMap=map=>new THREE.MeshStandardMaterial({map,roughness:.88,metalness:0,emissive:'#170c0e'});
  const poster=new THREE.Mesh(face,paperMap(maps[0]));
  poster.position.set(-6.12,1.53,5.346);poster.userData={type:'poster',page:0};
  group.add(poster);
  const overlay=paperMap(maps[0]);overlay.transparent=true;overlay.depthWrite=false;overlay.opacity=0;
  const nextPoster=new THREE.Mesh(face,overlay);nextPoster.visible=false;
  nextPoster.position.copy(poster.position);nextPoster.position.z+=.002;
  group.add(nextPoster);
  let current=0, target=0, elapsed=0;
  // Only these two textured faces are drawn. If a visitor flips rapidly,
  // complete the current blend before moving to their latest requested page.
  function setPosterPage(index,instant=false){
    index=((index%maps.length)+maps.length)%maps.length;
    poster.userData.page=index;target=index;
    if(instant){
      nextPoster.visible=false;current=index;poster.material.map=maps[index];
    }
  }
  function updatePoster(dt){
    if(!nextPoster.visible){
      if(current===target)return;
      nextPoster.visible=true;current=target;
      overlay.map=maps[current];overlay.opacity=0;elapsed=0;
    }
    elapsed=Math.min(1,elapsed+dt/.48);
    overlay.opacity=elapsed*elapsed*(3-2*elapsed);
    if(elapsed===1){
      poster.material.map=maps[current];nextPoster.visible=false;
    }
  }
  for(let i=0;i<6;i++)box(-4.4,.73,5.13+i*.085,2.45,.055,.068,materials.wood);
  for(let i=0;i<5;i++)box(-4.4,.91+i*.1,4.99,2.45,.072,.056,materials.wood);
  for(const x of [-5.35,-3.45]){box(x,.46,5.34,.055,.55,.56,materials.dark);rod([x,.7,5.1],[x,1.36,4.98],.025,materials.dark);}
  box(-4.82,.79,5.29,.39,.035,.3,materials.paper);box(-4.82,.812,5.29,.33,.008,.26,materials.shellPink);
  const bouquet=new THREE.Group();const paper=new THREE.Mesh(new THREE.ConeGeometry(.15,.55,6,1,true),new THREE.MeshStandardMaterial({color:'#d3baa4',side:THREE.DoubleSide,roughness:1}));paper.rotation.z=-1.2;bouquet.add(paper);
  const fm=new THREE.MeshStandardMaterial({color:'#ffc6d1',vertexColors:true,roughness:.9,side:THREE.DoubleSide});
  const bouquetFlowers=new THREE.InstancedMesh(cherryBlossomGeometry(),fm,35);
  for(let i=0;i<35;i++){o.scale.setScalar(.025+rnd()*.017);o.position.set(.24+rnd()*.17,(rnd()-.5)*.24,(rnd()-.5)*.23);o.rotation.set(rnd()*6,rnd()*6,rnd()*6);o.updateMatrix();bouquetFlowers.setMatrixAt(i,o.matrix);}
  bouquetFlowers.castShadow=true;bouquetFlowers.receiveShadow=true;bouquetFlowers.instanceMatrix.needsUpdate=true;bouquet.add(bouquetFlowers);bouquet.position.set(-3.6,.83,5.35);group.add(bouquet);
  // Slender lamps shine into nearby branches in the flower-night state.
  const lights=[],glowMaterials=[];
  for(const [x,z] of [[-8,4.8],[7.85,4.9]]){
    rod([x,.2,z],[x,5.65,z],.045,materials.dark);rod([x,5.65,z],[x-.42,5.65,z],.035,materials.dark);box(x-.38,5.63,z,.48,.075,.18,materials.dark);
    const glow=new THREE.MeshStandardMaterial({color:'#ead5aa',emissive:'#ffe0ab',emissiveIntensity:0});glowMaterials.push(glow);box(x-.38,5.585,z,.38,.025,.12,glow);
    const light=new THREE.SpotLight('#ffdbab',0,14,Math.PI/4,.6,1);light.position.set(x-.35,5.5,z);light.target.position.set(x*.7,7,z-2);
    light.castShadow=true;const shadowSize=window.innerWidth<720?512:1024;light.shadow.mapSize.set(shadowSize,shadowSize);light.shadow.camera.near=.3;light.shadow.camera.far=14;light.shadow.bias=-.00035;light.shadow.normalBias=.025;light.shadow.radius=2;
    group.add(light,light.target);lights.push(light);
    const down=new THREE.PointLight('#ffdaad',0,4,2);down.position.set(x-.35,4.3,z);group.add(down);lights.push(down);
  }
  // Double-sided enamel stop flag and a separate plate at pedestrian eye level.
  box(-2.05,1.68,5.48,.076,3.05,.076,satin);
  box(-2.05,.245,5.48,.19,.12,.19,materials.curb);
  box(-2.05,2.94,5.48,.759,.962,.096,satin);
  box(-2.05,1.66,5.505,.36,.51,.076,milk);
  mountBloomPrints(group,[
    {sheet:'fascia',at:[-4.8,2.755,5.995],size:[4.412,.29]},
    {sheet:'flag',at:[-2.05,2.94,5.531],size:[.729,.932]},
    {sheet:'flag',at:[-2.05,2.94,5.429],size:[.729,.932],ry:Math.PI},
    {sheet:'timetable',at:[-2.05,1.66,5.547],size:[.335,.494]},
    {sheet:'glass',at:[-4.12,1.81,4.378],size:[2.83,.88]},
    {sheet:'magazine',at:[-4.82,.818,5.29],size:[.328,.253],rx:-Math.PI/2}
  ]);
  // A small K-pop-inspired light-stick sculpture gives the stop a tactile
  // campaign marker. Its heart-shaped glow core, metallic halo and stage-like
  // plinth echo the S39 poster system without adding another texture draw.
  const sculpture=new THREE.Group();
  sculpture.name='S39 樱花应援雕塑';
  sculpture.position.set(8.15,.22,5.86);
  const sculptureBase=new THREE.Mesh(new THREE.CylinderGeometry(.52,.62,.16,12),materials.gold);
  sculptureBase.castShadow=true;sculptureBase.receiveShadow=true;sculpture.add(sculptureBase);
  const sculptureStem=new THREE.Mesh(new THREE.CylinderGeometry(.055,.075,1.46,8),satin);
  sculptureStem.position.y=.80;sculptureStem.castShadow=true;sculpture.add(sculptureStem);
  const sculptureGlow=new THREE.MeshStandardMaterial({color:'#f2b1c5',emissive:'#ff94b4',emissiveIntensity:.22,roughness:.28,metalness:.08});
  const heart=new THREE.Mesh(new THREE.SphereGeometry(.32,18,12),sculptureGlow);
  heart.position.y=1.62;heart.scale.set(.82,1.12,.48);heart.castShadow=true;sculpture.add(heart);
  const haloMat=new THREE.MeshStandardMaterial({color:'#d9c890',emissive:'#f8d6a8',emissiveIntensity:.08,metalness:.62,roughness:.3});
  const haloA=new THREE.Mesh(new THREE.TorusGeometry(.48,.022,8,32),haloMat);
  haloA.position.y=1.62;haloA.rotation.x=Math.PI/2;haloA.rotation.z=.22;sculpture.add(haloA);
  const haloB=haloA.clone();haloB.rotation.y=Math.PI/2;haloB.rotation.z=-.22;sculpture.add(haloB);
  const star=new THREE.Mesh(new THREE.IcosahedronGeometry(.11,1),materials.ivory);
  star.position.set(0,2.06,0);star.scale.set(.8,1.15,.65);sculpture.add(star);
  const sculptureLight=new THREE.PointLight('#ffb7ca',0,3.8,2);
  sculptureLight.position.set(0,1.64,.08);sculpture.add(sculptureLight);
  const sculptureHit=new THREE.Mesh(new THREE.SphereGeometry(.75,12,8),new THREE.MeshBasicMaterial({visible:false}));
  sculptureHit.position.y=1.12;sculptureHit.userData.type='sculpture';sculpture.add(sculptureHit);
  group.add(sculpture);
  let sculpturePulse=0;
  function pulseSculpture(){sculpturePulse=1;}
  for(const [m,gs]of batches){
    const merged=mergeGeometries(gs);
    if(m===asphalt)mapAsphaltUV(merged);
    const mesh=new THREE.Mesh(merged,m);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
    gs.forEach(g=>g.dispose());
  }
  return {group,plinth,poster,lights,sculpture,sculptureHit,pulseSculpture,setPosterPage,updatePoster(dt){
      if(sculpturePulse>0){sculpturePulse=Math.max(0,sculpturePulse-dt*2.8);const glow=.22+Math.sin((1-sculpturePulse)*Math.PI*5)*.12;sculptureGlow.emissiveIntensity=Math.max(.08,glow);sculptureLight.intensity=Math.max(0,sculpturePulse*2.1);sculpture.scale.setScalar(1+.035*Math.sin((1-sculpturePulse)*Math.PI));}
      updatePoster(dt);
    },setNight(v){lights.forEach((l,i)=>l.intensity=v*(i%2?3:18));glowMaterials.forEach(m=>m.emissiveIntensity=v*2);sculptureLight.intensity=Math.max(sculptureLight.intensity,v*.65);}};
}
