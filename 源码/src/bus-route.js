import * as THREE from 'three';



// Road paint, asphalt and tyre contact all reference this centreline.
export const loopRoad = {halfX:10.85, back:-9.75, front:9.45, radius:4.05, innerWidth:1.35, outerWidth:2.30, height:.16};
const { halfX, back, front, radius } = loopRoad;
const cornerX = halfX - radius;
const spans = [];
function straight(x,z,dx,dz,length) { spans.push({x,z,dx,dz,length}); }
function corner(x,z,angle) { spans.push({x,z,angle,length:Math.PI*radius/2}); }
straight(cornerX,front,-1,0,cornerX*2);
corner(-cornerX,front-radius,Math.PI/2);
straight(-halfX,front-radius,0,-1,front-back-2*radius);
corner(-cornerX,back+radius,Math.PI);
straight(-cornerX,back,1,0,cornerX*2);
corner(cornerX,back+radius,Math.PI*1.5);
straight(halfX,back+radius,0,1,front-back-2*radius);
corner(cornerX,front-radius,0);
export const loopLength = spans.reduce((sum,span)=>sum+span.length,0);

export function sampleLoop(distance, pose={}) {
  let along = THREE.MathUtils.euclideanModulo(distance,loopLength);
  for (const span of spans) {
    if (along >= span.length && span !== spans.at(-1)) { along -= span.length; continue; }
    if (span.angle === undefined) {
      pose.x=span.x+span.dx*along; pose.z=span.z+span.dz*along;
      pose.dx=span.dx; pose.dz=span.dz; pose.curve=0;
    } else {
      const a=span.angle+along/radius, c=Math.cos(a), s=Math.sin(a);
      pose.x=span.x+c*radius; pose.z=span.z+s*radius; pose.dx=-s; pose.dz=c;
      pose.curve=1/radius;
    }
    return pose;
  }
}

export function createBusRoute(bus) {
  const {group,wheels}=bus;
  const scale=.93, tyreRadius=.43*scale, wheelBase=4.64*scale;
  group.scale.setScalar(scale);
  // The global shadow map is cached. This contact shadow travels with the coach.
  group.traverse(part=>{if(part.isMesh)part.castShadow=false;});
  const canvas=document.createElement('canvas');canvas.width=192;canvas.height=64;
  const ctx=canvas.getContext('2d');ctx.scale(192,64);ctx.translate(.5,.5);ctx.scale(.5,.5);
  const fade=ctx.createRadialGradient(0,0,.25,0,0,1);
  fade.addColorStop(0,'rgba(32,29,37,.44)');
  fade.addColorStop(.7,'rgba(32,29,37,.28)');
  fade.addColorStop(1,'rgba(32,29,37,0)');
  ctx.fillStyle=fade;ctx.fillRect(-1,-1,2,2);
  const shade=new THREE.Mesh(new THREE.PlaneGeometry(8.35,2.61),new THREE.MeshBasicMaterial({
    map:new THREE.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
  }));
  shade.rotation.x=-Math.PI/2;shade.position.y=-.002;group.add(shade);
  const hitTarget=new THREE.Mesh(new THREE.BoxGeometry(7.43,3.48,2.31),new THREE.MeshBasicMaterial({visible:false}));
  hitTarget.position.y=1.70;hitTarget.userData.type='bus';group.add(hitTarget);

  const bay={x:3,z:7.05}, initialDistance=cornerX-bay.x;
  const departureLength=9.70,rearGuide=1.48;
  const pose={};
  let distance=initialDistance, departure=0, speed=0, running=false;
  group.position.set(bay.x,.17,bay.z);
  function update(dt){
    const time=Math.max(0,dt), target=running?1.65:0, initial=speed;
    speed=THREE.MathUtils.damp(speed,target,8,time);
    if (!running && speed===0) {
      bus.update?.(time,{running:false,speed:0,departure,leavingBay:departure<departureLength});
      return;
    }
    const travel=target*time+(initial-target)*(-Math.expm1(-8*time))/8;
    if(!running && speed<.002) speed=0;
    distance=THREE.MathUtils.euclideanModulo(distance+travel,loopLength);
    departure=Math.min(departureLength,departure+travel);
    sampleLoop(distance,pose);
    if(departure<departureLength){
      // Guide the rear half of the coach while easing out of the stopping bay. This
      // keeps the tail from cutting across the kerb as the front swings outward.
      const t=departure/departureLength, dz=front-bay.z;
      const ease=t*t*t*(10+t*(-15+6*t));
      const slope=dz*30*t*t*(1-t)*(1-t)/departureLength;
      const normalizer=1/Math.hypot(1,slope);
      pose.dx=-normalizer;pose.dz=slope*normalizer;
      pose.x=bay.x+rearGuide-departure+rearGuide*pose.dx;
      pose.z=bay.z+dz*ease+rearGuide*pose.dz;
      pose.curve=-dz*60*t*(1-t)*(1-2*t)*normalizer**3/departureLength**2;
    }
    group.position.set(pose.x,.17,pose.z);
    group.rotation.y=Math.atan2(pose.dz,-pose.dx);
    for(const w of wheels){
      w.rotor.rotation.z+=travel/tyreRadius;
      if(w.front)w.axle.rotation.y=THREE.MathUtils.damp(w.axle.rotation.y,-Math.atan(wheelBase*pose.curve),7,time);
    }
    bus.update?.(time,{running,speed,departure,leavingBay:departure<departureLength});
  }
  update(0);
  return {group, hitTarget, update, setRunning(value){running=Boolean(value);bus.setInteraction?.({running,trigger:running?'start':'stop'});},
    getState(){return {running,speed,distance,length:loopLength,leavingBay:departure<departureLength,
      position:group.position.toArray(),heading:group.rotation.y};}
  };
}
