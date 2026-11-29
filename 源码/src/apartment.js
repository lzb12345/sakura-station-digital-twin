import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import buildPublicFurnishings from './furnish-public.js';
import { buildPrivateFurnishings } from './furnish-private.js';
import { buildServiceFurnishings, kitchenPartition, serviceWindowWall } from './furnish-service.js';
import { attachErgonomicMetadata } from './ergonomic-audit.js';
import { addCeilingPlanDetails } from './ceiling-plan.js';

// Proportions traced from the supplied plan and axonometric screenshots.
// These are reconstruction coordinates, not exported BIM or surveyed dimensions.
export function createApartment() {
  const group = new THREE.Group();
  group.name = '暖栖吾境 · 截图复原住宅';
  const main = new THREE.Group(), front = new THREE.Group(), frontLow = new THREE.Group();
  const ceiling = new THREE.Group(), edgeCeiling = new THREE.Group(), pendantLights = new THREE.Group();
  pendantLights.name='完整吊灯与艺术灯具';
  pendantLights.userData={role:'pendant'};
  group.add(main, front, frontLow, ceiling, edgeCeiling, pendantLights);
  frontLow.visible = false;
  const materials = {};
  function mat(key, color, options = {}) {
    return materials[key] ||= new THREE.MeshStandardMaterial({color, roughness: .73, metalness: 0, ...options});
  }
  const M = {
    wall: mat('wall', '#ded8ca'), cap: mat('cap', '#eee9df'), plaster: mat('plaster', '#eee9e1'),
    floor: mat('floor', '#c8bba4'), grout: mat('grout', '#c2bcae'), tile: mat('tile', '#e1ddd1'),
    wood: mat('wood', '#b49a76'), paleWood: mat('paleWood', '#ccb99b'), woodDark: mat('woodDark', '#6c5543'),
    dark: mat('dark', '#33383a'), metal: mat('metal', '#5f5e55', {metalness:.45,roughness:.4}),
    brass: mat('brass', '#ae9566', {metalness:.52,roughness:.35}),
    linen: mat('linen', '#e7e1d6'), taupe: mat('taupe', '#a89e8d'), cushion: mat('cushion', '#c7bdb0'),
    sage: mat('sage', '#697565'), lavender: mat('lavender', '#aba0b7'), rug: mat('rug', '#cdc8bb'),
    white: mat('white', '#f5f1e7'), ceramic: mat('ceramic', '#e6e3da', {roughness:.3}),
    glass: mat('glass', '#c2d2d0', {transparent:true,opacity:.23,roughness:.13,metalness:.12,depthWrite:false}),
    screen: mat('screen', '#293236', {roughness:.25,metalness:.2}), leaves: mat('leaves', '#586953'),
    glow: mat('glow', '#fff3d3', {emissive:'#ffe4a3',emissiveIntensity:.38}),
    art: mat('art', '#aaa28e'), pink: mat('pink', '#d5c1bc')
  };
  const batches = new Map(), geometryCache = new Map();
  let destination = main;
  const transform = new THREE.Object3D();
  function cached(key, factory) { if (!geometryCache.has(key)) geometryCache.set(key, factory()); return geometryCache.get(key); }
  function add(geometry, material, x=0,y=0,z=0, rx=0,ry=0,rz=0, sx=1,sy=1,sz=1) {
    const key = destination.uuid + ':' + material.uuid;
    if(!batches.has(key)) batches.set(key, {target:destination,material,geometries:[]});
    transform.position.set(x,y,z); transform.rotation.set(rx,ry,rz); transform.scale.set(sx,sy,sz); transform.updateMatrix();
    let g = geometry.clone().applyMatrix4(transform.matrix);
    if(g.index) g = g.toNonIndexed();
    if(g.getAttribute('uv')) g.deleteAttribute('uv');
    if(g.getAttribute('uv1')) g.deleteAttribute('uv1');
    if(g.getAttribute('tangent')) g.deleteAttribute('tangent');
    batches.get(key).geometries.push(g);
  }
  const unitBox = new THREE.BoxGeometry(1,1,1);
  function box(x,y,z,w,h,d,m=M.wall,ry=0) { add(unitBox,m,x,y,z,0,ry,0,w,h,d); }
  function soft(x,y,z,w,h,d,m=M.linen,r=.045,ry=0) {
    const key = `round:${w}:${h}:${d}:${r}`;
    add(cached(key,()=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3))),m,x,y,z,0,ry,0);
  }
  function cylinder(x,y,z,rt,rb,h,m=M.wood,n=16,rx=0,rz=0) {
    add(cached(`c:${rt}:${rb}:${h}:${n}`,()=>new THREE.CylinderGeometry(rt,rb,h,n)),m,x,y,z,rx,0,rz);
  }
  function sphere(x,y,z,r,m=M.white,sx=1,sy=1,sz=1) {
    add(cached('sphere',()=>new THREE.SphereGeometry(1,10,7)),m,x,y,z,0,0,0,r*sx,r*sy,r*sz);
  }
  function ring(x,y,z,r,t,m,rx=Math.PI/2) {
    add(cached(`tor:${r}:${t}`,()=>new THREE.TorusGeometry(r,t,6,40)),m,x,y,z,rx);
  }
  function segment(a,b,r,m=M.brass) {
    const va=new THREE.Vector3(...a), vb=new THREE.Vector3(...b), dir=vb.clone().sub(va);
    const g=new THREE.CylinderGeometry(r,r,dir.length(),6);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize()));
    const mid=va.add(vb).multiplyScalar(.5);add(g,m,...mid.toArray());g.dispose();
  }
  function pendantFixture(id,name,anchor,build){
    const fixture=new THREE.Group();fixture.name=name;
    fixture.userData={id,role:'pendant',anchor:[...anchor]};
    pendantLights.add(fixture);
    const previous=destination;destination=fixture;
    try{build();}finally{destination=previous;}
    return fixture;
  }
  const outline = [[0,2.15],[1.62,2.15],[1.62,1],[4.55,1],[4.55,2.15],[7.4,2.15],[7.4,0],[10.15,0],[10.15,1],[12,1],[12,11.4],[6.2,11.4],[6.2,9.67],[5.78,9.67],[5.78,10.15],[3.94,10.15],[3.94,9.67],[2.75,9.67],[2.75,10.15],[0,10.15]];
  const shape=new THREE.Shape();outline.forEach(([x,z],i)=>i?shape.lineTo(x,z):shape.moveTo(x,z));shape.closePath();
  add(new THREE.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}),M.floor,0,.04,0,Math.PI/2);

  function floorRect(x0,z0,x1,z1,m,wood=false) {
    box((x0+x1)/2,.052,(z0+z1)/2,x1-x0,.025,z1-z0,m);
    if(wood) {
      for(let x=x0+.19;x<x1;x+=.29) box(x,.068,(z0+z1)/2,.009,.002,z1-z0,M.wood);
      for(let z=z0+.84;z<z1;z+=1.2) for(let x=x0;x<x1;x+=.58) box(Math.min(x+.145,x1-.1),.069,z+(Math.round(x*3)%2)*.21,.27,.002,.008,M.wood);
    } else {
      for(let x=x0+.8;x<x1;x+=.8) box(x,.068,(z0+z1)/2,.008,.002,z1-z0,M.grout);
      for(let z=z0+.8;z<z1;z+=.8) box((x0+x1)/2,.068,z,x1-x0,.002,.008,M.grout);
    }
  }
  floorRect(.12,2.28,1.52,5.25,M.tile);
  floorRect(1.74,1.12,4.43,5.25,M.paleWood,true);
  floorRect(4.65,2.27,7.55,5.27,M.tile);
  floorRect(7.52,.12,10.03,3.12,M.paleWood,true);
  floorRect(7.65,3.22,11.88,9.1,M.tile);
  floorRect(10.27,1.12,11.88,3.22,M.tile);
  floorRect(.12,5.4,3.43,9.85,M.paleWood,true);
  floorRect(3.57,6.43,6.15,9.87,M.paleWood,true);
  floorRect(3.57,5.43,7.65,6.3,M.tile);
  floorRect(6.33,9.18,11.88,11.28,M.paleWood,true);

  function straightWall(a,b,h=3,thick=.15,m=M.wall,y0=.07) {
    const dx=b[0]-a[0], dz=b[1]-a[1], len=Math.hypot(dx,dz);
    box((a[0]+b[0])/2,y0+h/2,(a[1]+b[1])/2,len,h,thick,m,-Math.atan2(dz,dx));
    box((a[0]+b[0])/2,y0+h+.018,(a[1]+b[1])/2,len+.025,.037,thick+.035,M.cap,-Math.atan2(dz,dx));
    box((a[0]+b[0])/2,y0+.07,(a[1]+b[1])/2,len,.12,thick+.014,M.paleWood,-Math.atan2(dz,dx));
  }
  function doorWall(a,b,center,width=.78,hinged=true) {
    const v=new THREE.Vector2(b[0]-a[0],b[1]-a[1]),len=v.length();v.normalize();
    const p=t=>[a[0]+v.x*t,a[1]+v.y*t];
    const l=Math.max(.08,center-width/2),r=Math.min(len-.08,center+width/2);
    straightWall(a,p(l));straightWall(p(r),b);straightWall(p(l),p(r),.71,.15,M.wall,2.36);
    const c=p(center); const rot=-Math.atan2(v.y,v.x);
    box(c[0],2.32,c[1],width+.10,.075,.2,M.paleWood,rot);
    for(const t of [l,r]) {const pp=p(t);box(pp[0],1.2,pp[1],.065,2.26,.2,M.paleWood,rot);}
    if(!hinged) return;
    // Part-open door leaf, with a restrained brass handle.
    const p0=p(l+.02), swing=.48, leafx=p0[0]+Math.cos(-rot+swing)*width/2, leafz=p0[1]+Math.sin(-rot+swing)*width/2;
    box(leafx,1.15,leafz,width-.07,2.16,.045,M.plaster,rot-swing);
    cylinder(leafx+.19,1.12,leafz+.05,.024,.024,.11,M.brass,8,Math.PI/2);
  }
  function windowWall(a,b,base=.72,top=2.61) {
    const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),rot=-Math.atan2(dz,dx);
    const centre=[(a[0]+b[0])/2,(a[1]+b[1])/2];
    straightWall(a,b,base);
    straightWall(a,b,3-top,.18,M.wall,top+.07);
    box(...[centre[0],base+.095,centre[1]],len,.065,.28,M.cap,rot);
    box(centre[0],top,centre[1],len,.065,.12,M.dark,rot);
    box(centre[0],base+.16,centre[1],len,.065,.12,M.dark,rot);
    box(centre[0],(base+top)/2+.07,centre[1],len-.09,top-base-.11,.025,M.glass,rot);
    const count=Math.max(2,Math.round(len/.9));
    for(let i=0;i<=count;i++) {const t=i/count;box(a[0]+dx*t,(base+top)/2+.06,a[1]+dz*t,.043,top-base,.10,M.dark,rot);}
    box(centre[0],(base+top)/2+.3,centre[1],len,.034,.09,M.dark,rot);
  }
  for(let i=0;i<outline.length;i++) {
    const a=outline[i],b=outline[(i+1)%outline.length];
    const isFront=(a[1]===b[1]&&a[1]>=9.67);
    const rearWindow=a[1]===b[1]&&(a[1]===1&&a[0]===1.62 || a[1]===0);
    destination=isFront?front:main;
    if(isFront && Math.abs(a[0]-b[0])>1.5) windowWall(a,b,.67,2.64);
    else if(rearWindow) windowWall(a,b,.93,2.65);
    else if(a[0]===10.15 && a[1]===1 && b[0]===12 && b[1]===1) {
      // North entrance. The door, hardware and casing share this opening.
      straightWall(a,[10.31,1]);straightWall([11.35,1],b);
      straightWall([10.31,1],[11.35,1],.80,.15,M.wall,2.27);
    } else if(!serviceWindowWall(a,b,straightWall,windowWall)) straightWall(a,b);
    if(isFront) {destination=frontLow;straightWall(a,b,.4);}
  }
  destination=main;
  doorWall([1.62,2.15],[1.62,5.32],2.45,.68);
  doorWall([4.55,2.15],[4.55,5.32],2.54,.73);
  straightWall([6.1,2.15],[6.1,5.32]);
  kitchenPartition({straightWall,box,M});
  straightWall([7.4,2.15],[7.65,2.15]);
  doorWall([7.4,3.2],[10.15,3.2],1.65,.78,false);
  straightWall([10.15,1],[10.15,3.2]);
  // The central horizontal passage is continuous into the right living zone.
  doorWall([0,5.32],[3.5,5.32],2.65,.79);
  doorWall([3.5,5.32],[7.65,5.32],1.78,.74);
  straightWall([3.5,5.32],[3.5,9.67]);
  doorWall([3.5,6.35],[6.2,6.35],1.93,.78);
  straightWall([6.2,6.35],[6.2,9.67]);
  // Balcony opening: low side piers leave the full living room legible.
  straightWall([6.2,9.16],[6.64,9.16]);
  straightWall([11.47,9.16],[12,9.16]);
  box(9.05,2.95,9.16,4.85,.23,.19,M.plaster);

  function rug(x,z,w,d,m=M.rug,rounded=true) {
    if(rounded)soft(x,.088,z,w,.028,d,m,.04);else box(x,.088,z,w,.028,d,m);
    for(const s of [-1,1]) box(x+s*(w/2-.055),.106,z,.013,.005,d-.1,M.linen);
    for(const s of [-1,1]) box(x,.106,z+s*(d/2-.055),w-.1,.005,.013,M.linen);
  }
  function chair(x,z,rot=0,m=M.taupe,y=.0) {
    const p=(dx,dz)=>[x+dx*Math.cos(rot)+dz*Math.sin(rot),z-dx*Math.sin(rot)+dz*Math.cos(rot)];
    for(const dx of [-.17,.17])for(const dz of [-.17,.17]){const a=p(dx,dz);cylinder(a[0],.28+y,a[1],.022,.017,.43,M.woodDark,6);}
    soft(x,.5+y,z,.49,.1,.49,m,.055,rot);
    const a=p(0,.21);soft(a[0],.79+y,a[1],.49,.53,.085,m,.055,rot);
  }
  function cabinet(x,z,w,d,h=2.45,m=M.plaster,rot=0) {
    box(x,.07+h/2,z,w,h,d,m,rot);
    const panels=Math.max(1,Math.round(w/.5));
    for(let i=0;i<panels;i++) {
      const dx=-w/2+(i+.5)*w/panels;
      const xx=x+dx*Math.cos(rot)+(d/2+.008)*Math.sin(rot),zz=z-dx*Math.sin(rot)+(d/2+.008)*Math.cos(rot);
      box(xx,.07+h/2,zz,w/panels-.025,h-.08,.025,m,rot);
      const hx=xx+.11*Math.cos(rot)+.025*Math.sin(rot),hz=zz-.11*Math.sin(rot)+.025*Math.cos(rot);
      cylinder(hx,1.12,hz,.009,.009,.17,M.brass,6);
    }
  }
  function bookStack(x,y,z,w=.22,d=.3) {
    [M.lavender,M.linen,M.sage].forEach((m,i)=>box(x+.012*i,y+i*.032,z,w-i*.01,.027,d,m,(i-1)*.06));
  }
  function bed(x,z,w=1.62,d=2.14,m=M.linen,rot=0) {
    const local=(dx,dz)=>[x+dx*Math.cos(rot)+dz*Math.sin(rot),z-dx*Math.sin(rot)+dz*Math.cos(rot)];
    soft(x,.27,z,w+.06,.38,d+.08,M.wood,.06,rot);
    soft(x,.53,z,w,.2,d,M.white,.08,rot);
    const foot=local(0,.25);soft(foot[0],.68,foot[1],w+.02,.2,d-.45,m,.095,rot);
    const head=local(0,-d/2-.045);soft(head[0],.78,head[1],w+.14,1.12,.13,M.taupe,.055,rot);
    for(const px of w<1.2?[0]:[-w*.255,w*.255]) {const p=local(px,-d*.32);soft(p[0],.72,p[1],w<1.2?w*.72:w*.43,.18,.43,M.white,.08,rot);}
    for(let i=-3;i<=3;i++){const p=local(i*w/8,.33);soft(p[0],.793,p[1],.014,.012,d*.48,M.white,.004,rot+.025);}
    const q=local(0,d*.26);soft(q[0],.802,q[1],w+.035,.027,.43,M.cushion,.014,rot);
  }
  function plant(x,y,z,s=.5) {
    cylinder(x,y+.16*s,z,.15*s,.11*s,.31*s,M.ceramic);
    for(let i=0;i<7;i++) {const a=i*2.399,xx=x+Math.cos(a)*.2*s,zz=z+Math.sin(a)*.2*s,yy=y+.55*s+(i%3)*.13*s;
      segment([x,y+.27*s,z],[xx,yy,zz],.012*s,M.woodDark);sphere(xx,yy,zz,.13*s,M.leaves,1.4,.35,.7);}
  }
  pendantFixture('rear-bedroom-ring','后侧卧室 · 悬吊艺术圆环灯',[3.09,2.57,3.28],()=>{
    ring(3.09,2.57,3.28,1.02,.045,M.metal);
    ring(3.09,2.54,3.28,.957,.018,M.glow);
    for(const a of [0,Math.PI*.67,Math.PI*1.33])segment([3.09+Math.cos(a)*.96,2.58,3.28+Math.sin(a)*.96],[3.09,2.96,3.28],.009,M.metal);
    cylinder(3.09,3,3.28,.13,.13,.06,M.metal);
  });
  // Interior fittings remain independent of the retained ceiling and lamp layers.
  const tools={M,mat,add,box,soft,cylinder,sphere,segment,ring,bed,chair,cabinet,rug,bookStack,plant};
  for(const [name,build] of [
    ['卧室与多功能室',buildPrivateFurnishings],
    ['厨房与卫浴',buildServiceFurnishings],
    ['客餐厅、玄关、过道与阳台',buildPublicFurnishings]
  ]) {
    const interior=new THREE.Group();
    interior.name=name;
    main.add(interior);
    destination=interior;
    interior.userData.furnishings=build(tools);
  }
  destination=main;
  for(const x of [6.57,6.77,11.47,11.65]) for(let i=0;i<3;i++)cylinder(x+i*.035,1.61,11.19,.027,.027,2.34,M.taupe,7);

  // User revision: every room uses a single, complete perimeter drop ceiling.
  // The solid cover and ten closed perimeter drops remain the original base.
  destination=ceiling;
  ceiling.name='顶面细化 · 平顶基板';
  add(new THREE.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false}),M.plaster,0,3.20,0,Math.PI/2);
  const reveal=mat('ceilingReveal','#c4bbad',{roughness:.91});
  const ceilingTop=3.08,drop=.20,wallClearance=.055;
  const ceilingRegions=[
    {id:'main-bedroom',name:'主卧 · 边吊',position:[1.65,2.8,7.68],width:.28,polygon:[[0,5.32],[3.5,5.32],[3.5,9.67],[2.75,9.67],[2.75,10.15],[0,10.15]]},
    {id:'centre-bedroom',name:'次卧 / 书房 · 边吊',position:[4.85,2.8,8.02],width:.26,polygon:[[3.5,6.35],[6.2,6.35],[6.2,9.67],[5.78,9.67],[5.78,10.15],[3.94,10.15],[3.94,9.67],[3.5,9.67]]},
    {id:'rear-bedroom',name:'后侧卧室 · 边吊',position:[3.08,2.8,3.28],width:.27,polygon:[[1.62,1],[4.55,1],[4.55,5.32],[1.62,5.32]]},
    {id:'rear-projecting',name:'后侧小房 · 边吊',position:[8.78,2.8,1.65],width:.25,polygon:[[7.4,0],[10.15,0],[10.15,3.2],[7.65,3.2],[7.65,2.15],[7.4,2.15]]},
    {id:'service-left',name:'左侧功能间 · 边吊',position:[.81,2.8,3.74],width:.18,polygon:[[0,2.15],[1.62,2.15],[1.62,5.32],[0,5.32]]},
    {id:'service-middle',name:'中部功能间 · 边吊',position:[5.32,2.8,3.74],width:.18,polygon:[[4.55,2.15],[6.1,2.15],[6.1,5.32],[4.55,5.32]]},
    {id:'service-right',name:'右侧功能间 · 边吊',position:[6.87,2.8,3.74],width:.18,polygon:[[6.1,2.15],[7.65,2.15],[7.65,5.32],[6.1,5.32]]},
    {id:'corridor',name:'走道 · 边吊',position:[5.58,2.8,5.84],width:.12,polygon:[[3.5,5.32],[7.65,5.32],[7.65,6.35],[3.5,6.35]]},
    {id:'living-dining',name:'客餐厅 · 连续边吊',position:[9.17,2.8,6.4],width:.30,polygon:[[10.15,1],[12,1],[12,9.16],[6.2,9.16],[6.2,6.35],[7.65,6.35],[7.65,3.2],[10.15,3.2]]},
    {id:'balcony',name:'阳台 · 边吊',position:[9.1,2.8,10.28],width:.23,polygon:[[6.2,9.16],[12,9.16],[12,11.4],[6.2,11.4]]},
  ];
  function polygonArea(points){return points.reduce((a,p,i)=>{const q=points[(i+1)%points.length];return a+p[0]*q[1]-q[0]*p[1];},0)/2;}
  function inwardPolygon(points,distance){
    // All source polygons are orthogonal and counterclockwise in plan X/Z.
    // Intersect consecutive offset edges, preserving both convex and reentrant corners.
    const winding=polygonArea(points)>0?1:-1;
    return points.map((p,i)=>{
      const a=points[(i+points.length-1)%points.length],b=points[(i+1)%points.length];
      const e0=[p[0]-a[0],p[1]-a[1]],e1=[b[0]-p[0],b[1]-p[1]];
      const l0=Math.hypot(...e0),l1=Math.hypot(...e1);
      const n0=[-e0[1]/l0*winding,e0[0]/l0*winding],n1=[-e1[1]/l1*winding,e1[0]/l1*winding];
      const determinant=e0[0]*e1[1]-e0[1]*e1[0];
      if(Math.abs(determinant)<1e-9)return [p[0]+n1[0]*distance,p[1]+n1[1]*distance];
      const q0=[p[0]+n0[0]*distance,p[1]+n0[1]*distance],q1=[p[0]+n1[0]*distance,p[1]+n1[1]*distance];
      const t=((q1[0]-q0[0])*e1[1]-(q1[1]-q0[1])*e1[0])/determinant;
      return [q0[0]+e0[0]*t,q0[1]+e0[1]*t];
    });
  }
  function polygonPath(points,Type=THREE.Path){const path=new Type();points.forEach(([x,z],i)=>i?path.lineTo(x,z):path.moveTo(x,z));path.closePath();return path;}
  function solidPerimeter(outer,inner,top,depth,material){
    const ringShape=polygonPath(outer,THREE.Shape);
    ringShape.holes.push(polygonPath([...inner].reverse()));
    const geometry=new THREE.ExtrudeGeometry(ringShape,{depth,bevelEnabled:false,steps:1,curveSegments:1});
    add(geometry,material,0,top,0,Math.PI/2);geometry.dispose();
  }
  destination=edgeCeiling;
  edgeCeiling.name='全部空间 · 完整闭合边吊';
  for(const room of ceilingRegions){
    const outer=inwardPolygon(room.polygon,wallClearance),inner=inwardPolygon(room.polygon,wallClearance+room.width);
    solidPerimeter(outer,inner,ceilingTop,drop,M.cap);
    // A very narrow recessed joint makes the one-step inner edge readable.
    const revealInner=inwardPolygon(room.polygon,wallClearance+room.width+.015);
    solidPerimeter(inner,revealInner,ceilingTop-.012,.008,reveal);
    room.outer=outer;room.inner=inner;room.drop=drop;room.closed=true;
    // Modest integrated downlights sit inside the band, never across its corners.
    const lightPath=inwardPolygon(room.polygon,wallClearance+room.width*.5);
    for(let i=0;i<lightPath.length;i++){
      const a=lightPath[i],b=lightPath[(i+1)%lightPath.length],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(length<1.15)continue;
      const count=Math.max(1,Math.floor(length/1.55));
      for(let j=0;j<count;j++){
        const t=(j+.5)/count,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
        cylinder(x,ceilingTop-drop-.003,z,.032,.032,.012,M.metal,10);
        cylinder(x,ceilingTop-drop-.011,z,.024,.024,.007,M.glow,10);
      }
    }
  }
  const ceilingDetails=new THREE.Group();
  ceilingDetails.name='天花布置图 · 顶面细部';
  edgeCeiling.add(ceilingDetails);
  destination=ceilingDetails;
  ceilingDetails.userData=addCeilingPlanDetails({add,box,cylinder,mat});
  destination=edgeCeiling;
  ceiling.userData={type:'perimeter',role:'ceiling',provenance:'原完整平顶及十处闭合边吊保留，按天花布置图细化下表面。'};
  edgeCeiling.userData={type:'perimeter',role:'ceiling',closedRingCount:ceilingRegions.length,regionPolygons:ceilingRegions.map(r=>({id:r.id,name:r.name,polygon:r.polygon,outer:r.outer,inner:r.inner,width:r.width,drop:r.drop,closed:r.closed})),coordinateUnits:'展示用归一化坐标，非核验施工尺寸'};
  const ceilingRooms=ceilingRegions.map(({name,position})=>({name,position}));
  // Fixtures belong to their own retained layer. Changing ceiling styles must
  // never delete them or merge their geometry into the furniture batches.
  // Keep the six existing art fixtures separate from the fitted ceiling details.
  function chandelier(x,z,spread=.32,count=6){
    cylinder(x,3.015,z,.09,.09,.075,M.brass,16);
    cylinder(x,2.82,z,.014,.014,.33,M.brass,8);
    sphere(x,2.65,z,.065,M.brass);
    for(let i=0;i<count;i++){
      const a=i/count*Math.PI*2,xx=x+Math.sin(a)*spread,zz=z+Math.cos(a)*spread;
      segment([x,2.68,z],[xx,2.6+(i%2)*.04,zz],.013,M.brass);
      cylinder(xx,2.57,zz,.035,.035,.065,M.brass,8);
      sphere(xx,2.515,zz,.073,M.glow,.87,1.02,.87);
      sphere(xx,2.43,zz,.031,M.glass,.7,1.7,.7);
    }
  }
  pendantFixture('main-bedroom-art','主卧 · 八枝艺术吊灯',[1.77,2.65,7.68],()=>chandelier(1.77,7.68,.25,8));
  pendantFixture('centre-bedroom-art','次卧 / 书房 · 五枝艺术吊灯',[4.85,2.65,8.08],()=>chandelier(4.85,8.08,.18,5));
  pendantFixture('dining-art','餐厅 · 六枝艺术吊灯',[9.06,2.65,4.62],()=>chandelier(9.06,4.62,.23,6));
  pendantFixture('rear-projecting-art','后侧小房 · 三枝艺术吊灯',[8.78,2.65,1.65],()=>chandelier(8.78,1.65,.16,3));
  pendantFixture('living-ring','客厅 · 圆环艺术灯',[9.05,2.902,7.52],()=>{
    const mountAccent=mat('lampMountAccent','#ad9e88',{roughness:.74});
    cylinder(9.05,3.015,7.52,.31,.31,.045,M.cap,40);
    ring(9.05,2.974,7.52,.33,.021,mountAccent);
    ring(9.05,2.902,7.52,.245,.027,M.brass);
    cylinder(9.05,2.952,7.52,.022,.022,.15,M.brass,10);
    sphere(9.05,2.842,7.52,.095,M.glow,1,.55,1);
  });
  pendantLights.userData.fixtureCount=pendantLights.children.length;
  destination=main;
  for(const batch of batches.values()) {
    const geo=mergeGeometries(batch.geometries,false);
    if(!geo)continue;
    geo.computeBoundingSphere();
    const mesh=new THREE.Mesh(geo,batch.material);
    mesh.castShadow=!batch.material.transparent;
    mesh.receiveShadow=true;
    batch.target.add(mesh);
    batch.geometries.forEach(g=>g.dispose());
  }
  const rooms = [
    {name:'主卧',position:[1.72,1.1,7.8],bounds:[.12,5.4,3.43,9.85]},
    {name:'次卧 / 书房',position:[4.85,1.1,8.02],bounds:[3.57,6.43,6.15,9.87]},
    {name:'后侧卧室',position:[3.08,1.1,3.32],bounds:[1.74,1.12,4.43,5.25]},
    {name:'后侧小房间',position:[8.78,1.1,1.65],bounds:[7.52,.12,10.03,3.12]},
    {name:'客餐厅',position:[9.17,1.1,6.4],bounds:[7.65,3.22,11.88,9.1]},
    {name:'阳台',position:[9.1,1.1,10.2],bounds:[6.33,9.18,11.88,11.28]}
  ];
  // Use the same footprints as the ceilings, including the L-shaped living room.
  function roomAt(x,z) {
    return ceilingRegions.find(({polygon}) => {
      let inside=false;
      for(let i=0,j=polygon.length-1;i<polygon.length;j=i++) {
        const [ax,az]=polygon[i], [bx,bz]=polygon[j];
        if((az>z)!==(bz>z) && x<(bx-ax)*(z-az)/(bz-az)+ax) inside=!inside;
      }
      return inside;
    });
  }
  const metadata={
    provenance:'按用户提供的酷家乐三张截图复原；未获取原始 BIM 几何，不代表原模型精准导出。',
    designId:'3FO3896C1VH1',
    sourceUrl:'https://yun.kujiale.com/cloud/tool/h5/bim?designid=3FO3896C1VH1',
    screenshotValues:{interiorAreaSquareMetres:116.09,floorHeightMillimetres:3000,slabThicknessMillimetres:120},
    coordinateUnits:'截图归一化比例；非已核验的建筑实测尺寸',
    ceilingDesign:{type:'perimeter',regionCount:ceilingRegions.length,flatCentre:true,provenance:'保留闭合边吊与连续顶板，依据天花布置图叠加分区饰面、设备和灯槽。'},
    outline,
    uncertain:'室内配置依录屏、公开漫游及施工图复核；家具型号、隐蔽设备及安装尺寸待原始清单确认。',
  };
  group.userData.metadata=metadata;
  attachErgonomicMetadata({group});
  function setCutaway(on) {front.visible=!on;frontLow.visible=!!on;}
  return {group,rooms,roomAt,ceiling,edgeCeiling,pendantLights,ceilingRooms,setCutaway,metadata};
}
