import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

// Print layout in pixels. The shelter and the moving bus share one texture.
const sheets = {
  fascia: [4,4,1776,128], nearWrap: [4,146,1536,180], farWrap: [4,338,1536,180],
  deck: [4,528,1536,84], flag: [1580,148,360,460], destination: [4,632,520,96],
  timetable: [544,628,256,380], magazine: [820,630,248,190], glass: [1084,630,940,294]
};
const ink = '#282738', berry = '#942752', shell = '#eeadc1', blush = '#f4c8d5';
const ice = '#b2dbe7', ivory = '#fcf6f0';
const sans = 'Arial, "Malgun Gothic", "Apple SD Gothic Neo", "Noto Sans CJK KR", sans-serif';
let printMaterial;

function type(c, text, x, y, size, color, weight = 650, italic = false) {
  c.fillStyle=color;c.font=(italic?'italic ':'')+weight+' '+size+'px '+sans;
  c.fillText(text,x,y);
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h);}
function star(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();c.moveTo(x,y-r);
  c.quadraticCurveTo(x+r*.13,y-r*.13,x+r,y);
  c.quadraticCurveTo(x+r*.13,y+r*.13,x,y+r);
  c.quadraticCurveTo(x-r*.13,y+r*.13,x-r,y);
  c.quadraticCurveTo(x-r*.13,y-r*.13,x,y-r);c.fill();
}
// Five notched petals and an offset glint form the original support emblem.
function emblem(c,x,y,r,petal,glint,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  for(let i=0;i<5;i++){
    c.fillStyle=petal;c.beginPath();c.moveTo(0,-.09);
    c.bezierCurveTo(-.43,-.36,-.40,-.86,-.18,-.98);
    c.quadraticCurveTo(-.09,-1.03,0,-.84);c.quadraticCurveTo(.13,-1.02,.21,-.95);
    c.bezierCurveTo(.45,-.76,.31,-.31,0,-.09);c.fill();c.rotate(2*Math.PI/5);
  }
  star(c,.01,-.01,.20,glint);
  c.restore();
}
function ribbon(c,x,y,scale){
  c.save();c.translate(x,y);c.scale(scale,scale);
  c.fillStyle=berry;c.beginPath();c.moveTo(-95,140);
  c.bezierCurveTo(29,158,133,110,273,55);c.bezierCurveTo(426,-6,577,-15,713,30);
  c.bezierCurveTo(532,-1,436,41,324,91);c.bezierCurveTo(162,164,45,179,-95,140);c.closePath();c.fill();
  c.fillStyle=ice;c.beginPath();c.moveTo(-28,170);c.bezierCurveTo(205,194,321,88,469,60);
  c.bezierCurveTo(325,109,217,211,-28,170);c.closePath();c.fill();c.restore();
}
function wrap(c,w,h,farSide) {
  rect(c,0,0,w,h,blush);
  c.fillStyle=shell;c.beginPath();c.moveTo(0,0);c.lineTo(880,0);
  c.bezierCurveTo(720,38,701,136,538,h);c.lineTo(0,h);c.closePath();c.fill();
  ribbon(c,1030,5,.96);
  emblem(c,1325,57,76,ivory,berry,-.22);star(c,1422,51,31,berry);
  emblem(c,1480,113,25,shell,ivory,.35);star(c,1211,32,14,ivory);
  // The central wordmark fits between the two wheel openings.
  type(c,'SAKURA',304,127,153,ink,800,true);
  type(c,'서울',47,53,35,ink,680);
  type(c,'S39',47,91,42,berry,750);
  const center=.39,width=5.99, bottom=.625,height=.666;
  c.fillStyle='#000';c.globalCompositeOperation='destination-out';
  for(const wheelX of [-2.28,2.36]){
    const fx=(.5+(farSide?-1:1)*(wheelX-center)/width)*w;
    const fy=(1-(.43-bottom)/height)*h;
    c.beginPath();c.ellipse(fx,fy,.499*w/width,.499*h/height,0,0,Math.PI*2);c.fill();
  }
  c.globalCompositeOperation='source-over';
}
function drawSheet(c,name,w,h){
  switch(name){
    case 'fascia':
      rect(c,0,0,w,h,ivory);rect(c,0,0,285,h,berry);
      type(c,'S39',36,97,92,ivory,750);type(c,'벚꽃정류장',329,94,88,ink,700);
      rect(c,825,25,3,76,'#bcaeb5');type(c,'BLOOM STATION',870,86,58,ink,680);
      rect(c,1450,0,326,h,blush);ribbon(c,1530,6,.62);
      emblem(c,1606,65,57,ivory,berry,-.18);star(c,1693,45,27,berry);
      rect(c,0,h-7,w,7,ice);break;
    case 'nearWrap': case 'farWrap':
      wrap(c,w,h,name==='farWrap');break;
    case 'deck':
      rect(c,0,0,w,h,blush);rect(c,0,0,566,h,ink);
      type(c,'S39',24,66,64,ivory,760);type(c,'벚꽃정류장',165,62,52,ivory,670);
      rect(c,568,0,24,h,ice);rect(c,592,0,13,h,berry);
      type(c,'SEOUL  •  SPRING EDITION',663,56,35,berry,650);
      star(c,1448,39,26,berry);star(c,1490,52,12,ivory);break;
    case 'flag':
      rect(c,0,0,w,h,ivory);rect(c,0,0,w,204,berry);
      emblem(c,92,100,72,ivory,shell,-.14);star(c,164,57,25,ice);
      type(c,'서울',208,120,55,ivory,700);rect(c,0,204,w,10,ice);
      type(c,'S39',23,348,151,ink,760);type(c,'벚꽃정류장',28,425,61,berry,690);break;
    case 'destination':
      rect(c,0,0,w,h,ink);type(c,'S39',23,72,70,ice,760);
      type(c,'벚꽃정류장',201,70,58,ivory,650);break;
    case 'timetable':
      rect(c,0,0,w,h,ivory);rect(c,0,0,w,65,blush);type(c,'순환 노선',19,47,34,ink,700);
      // Diagram of the actual four-sided circular drive with its single stop.
      c.beginPath();c.roundRect(48,106,159,150,33);c.lineWidth=11;c.strokeStyle=berry;c.stroke();
      c.fillStyle=ink;c.beginPath();c.arc(105,256,17,0,Math.PI*2);c.fill();
      c.fillStyle=ice;c.beginPath();c.arc(105,256,9,0,Math.PI*2);c.fill();
      c.beginPath();c.moveTo(112,89);c.lineTo(133,105);c.lineTo(110,122);c.closePath();c.fillStyle=berry;c.fill();
      type(c,'현위치  •  S39',27,316,31,ink,700);type(c,'BLOOM LOOP',28,353,24,berry,700);break;
    case 'magazine':
      rect(c,0,0,w,h,ice);emblem(c,183,135,114,blush,berry,.23);
      type(c,'SAKURA',13,62,51,ink,790,true);star(c,38,120,26,berry);type(c,'봄호',16,173,22,ink,680);break;
    case 'glass':
      c.globalAlpha=.70;ribbon(c,420,85,1.03);
      c.globalAlpha=.63;emblem(c,707,131,106,ivory,berry,.25);
      c.globalAlpha=.88;star(c,830,68,32,ice);c.globalAlpha=1;break;
  }
}

function material(){
  if(printMaterial)return printMaterial;
  const canvas=document.createElement('canvas');canvas.width=2048;canvas.height=1024;
  const c=canvas.getContext('2d');
  for(const [name,[x,y,w,h]] of Object.entries(sheets)){
    c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip();drawSheet(c,name,w,h);c.restore();
  }
  const map=new THREE.CanvasTexture(canvas);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=4;
  printMaterial=new THREE.MeshStandardMaterial({map,transparent:true,depthWrite:false,roughness:.69,
    emissiveMap:map,emissive:'#ffffff',emissiveIntensity:.045,polygonOffset:true,polygonOffsetFactor:-1});
  return printMaterial;
}

// Each print follows the physical face of its carrier. All facets on one
// moving object share a draw call, independently of the world-space shelter.
export function mountBloomPrints(parent,placements){
  const facets=placements.map(({sheet,at,size,ry=0,rx=0})=>{
    const [x,y,w,h]=sheets[sheet], face=new THREE.PlaneGeometry(...size);
    const uv=face.attributes.uv;
    for(let i=0;i<uv.count;i++){
      uv.setXY(i,(x+1+uv.getX(i)*(w-2))/2048,1-(y+1+(1-uv.getY(i))*(h-2))/1024);
    }
    face.rotateX(rx);face.rotateY(ry);face.translate(...at);return face;
  });
  const print=new THREE.Mesh(mergeGeometries(facets),material());
  print.name='S39 · 樱瓣星芒导视';print.receiveShadow=true;
  parent.add(print);facets.forEach(face=>face.dispose());
  return print;
}
