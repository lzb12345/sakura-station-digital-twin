import * as THREE from 'three';
import {loopRoad,loopLength,sampleLoop} from './bus-route.js';

export function asphaltMaterial(rnd) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const context=canvas.getContext('2d');
  const image=context.createImageData(192,192);
  for(let i=0;i<image.data.length;i+=4){
    const aggregate=(rnd()+rnd()+rnd()-1.5)*17;
    image.data[i]=83+aggregate;
    image.data[i+1]=87+aggregate;
    image.data[i+2]=97+aggregate;
    image.data[i+3]=255;
  }
  context.putImageData(image,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=texture.wrapT=THREE.RepeatWrapping;
  texture.anisotropy=4;
  return new THREE.MeshStandardMaterial({map:texture,roughness:.97});
}

// Use one world-space scale across the stopping bay and all four curved sides.
export function mapAsphaltUV(geometry) {
  const positions=geometry.getAttribute('position');
  const uv=new Float32Array(positions.count*2);
  for(let i=0;i<positions.count;i++){
    uv[2*i]=positions.getX(i)/2.8;
    uv[2*i+1]=positions.getZ(i)/2.8;
  }
  geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));
}

export function groundPetals(geometry,material,rnd) {
  const placements=[];
  const pose={},tau=Math.PI*2;
  const tones=['#d67c96','#e995a9','#f3bfca','#efadb9','#fbe0db','#c47790','#dfa0ac'];
  const bell=()=>rnd()+rnd()+rnd()-1.5;
  function petal(x,y,z,size,heading){
    placements.push({x,y,z,size,heading,tilt:(rnd()-.46)*.45,
      width:.88+rnd()*.28,tone:tones[Math.floor(rnd()*tones.length)]});
  }
  function lanePetal(distance,lateral,size,heading){
    sampleLoop(distance,pose);
    const offset=THREE.MathUtils.clamp(lateral,-1.22,2.02);
    petal(pose.x+pose.dz*offset,loopRoad.height+.013+rnd()*.005,
      pose.z-pose.dx*offset,size,heading);
  }

  // Each tapered drift lies on a real arc. Short gaps between eddies and the
  // clear centre of the lane let the route and the existing markings read.
  // route fraction, bank offset, length, width, petals per pocket, pockets.
  const drifts=[
    [.040,1.60,3.8,.28,5,19],[.127,-1.09,2.45,.19,4,12],
    [.181,1.55,5.2,.42,7,35],[.254,-1.13,2.15,.19,5,17],
    [.332,1.72,3.1,.26,5,21],[.417,-1.12,4.1,.24,5,21],
    [.542,1.59,3.45,.35,6,25],[.630,-1.14,2.15,.20,4,15],
    [.725,1.66,4.15,.29,5,22],[.817,-1.06,2.1,.22,4,17],
    [.926,1.58,4.90,.42,7,33],[.984,-1.14,1.65,.20,4,12]
  ];
  for(const [fraction,bank,length,width,petals,pockets] of drifts){
    const centre=fraction*loopLength;
    for(let pocket=0;pocket<pockets;pocket++){
      const along=bell()*length*.61;
      const sweep=Math.sin(along/length*Math.PI*1.7)*width;
      const shoulder=bank+sweep+bell()*width*.63;
      const count=2+Math.floor(rnd()*petals);
      const direction=rnd()*tau;
      const scale=.083+rnd()*.042;
      for(let k=0;k<count;k++){
        lanePetal(centre+along+bell()*.24,shoulder+bell()*.115,
          scale*(.7+rnd()*.74),direction+bell()*1.8);
      }
    }
  }
  // A gust occasionally draws a loose comma inwards from a bank. The narrow
  // tail contains fewer petals and the asphalt opens up on either side.
  for(const [fraction,bank,reach,length,count] of [
    [.166,1.80,1.48,3.45,88],[.324,1.63,1.12,2.2,43],
    [.538,1.72,1.37,2.65,62],[.811,-1.05,1.48,2.68,54],
    [.927,1.72,1.72,3.25,76],[.04,1.53,1.25,2.4,57]
  ]){
    const windAngle=rnd()*tau;
    for(let j=0;j<count;j++){
      const t=rnd()**1.55;
      const along=fraction*loopLength+t*length+bell()*(.38+.62*t);
      const lateral=bank-Math.sign(bank)*reach*Math.sin(t*1.65)+bell()*(.19+.39*t);
      lanePetal(along,lateral,(.075+rnd()*.064)*(1-.22*t),windAngle+bell()*2.4);
    }
  }
  // Widely separated single petals cross the clear wheel beds.
  for(let i=0;i<178;i++)lanePetal(rnd()*loopLength,-1.15+rnd()*3.12,.060+rnd()*.058,rnd()*tau);
  const loopCount=placements.length;
  // The sheltered bay catches small, softer clusters just inside the curb.
  for(const [cx,cz,n] of [[-5.6,6.58,14],[-2.6,7.82,9],[.8,6.48,12],[6.4,6.68,11],[8.35,7.73,9]]){
    for(let j=0;j<n;j++){
      const x=cx+bell()*.69,z=cz+bell()*.16;
      const count=2+Math.floor(rnd()*3);
      for(let k=0;k<count;k++)
        petal(x+bell()*.15,.175+rnd()*.005,z+bell()*.09,.076+rnd()*.044,rnd()*tau);
    }
  }
  const roadCount=placements.length;
  // Small petals remain among the paving joints, tree pits and shelter roof.
  for(let i=0;i<760;i++){
    let x,z,y=.199;
    if(i<130){x=-6.88+rnd()*4.08;z=4.36+rnd()*1.4;y=2.852;}
    else if(i<460){x=-8.65+rnd()*17.3;z=4.19+rnd()*1.61;}
    else{x=(rnd()>.48?1:-1)*(6.45+rnd()*1.72);z=-6.48+rnd()*11.18;}
    petal(x,y,z,.039+rnd()*.050,rnd()*tau);
  }
  const mesh=new THREE.InstancedMesh(geometry,material,placements.length);
  const stamp=new THREE.Object3D(),colour=new THREE.Color();
  placements.forEach((p,i)=>{
    stamp.position.set(p.x,p.y,p.z);
    stamp.rotation.set(-Math.PI/2+p.tilt,0,p.heading);
    stamp.scale.set(p.size*p.width,p.size,p.size);
    stamp.updateMatrix();
    mesh.setMatrixAt(i,stamp.matrix);
    mesh.setColorAt(i,colour.set(p.tone));
  });
  mesh.name='街角的落樱 · 风积花路';
  mesh.userData={loopCount,roadCount};
  mesh.receiveShadow=true;
  return mesh;
}
