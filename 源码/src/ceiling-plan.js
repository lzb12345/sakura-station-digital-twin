import * as THREE from 'three';

// Local X/Z follow the north-up drawing. Y is fitted to the current solid
// cover (underside 3.08), independently of the construction-sheet elevations.
const underside = 3.08;
const planUnitsPerMm = 12 / 12526;
const rect = (left, back, right, front) => [[left,back],[right,back],[right,front],[left,front]];

// Positive offsets are inwards for the counterclockwise contours below.
function insetVectors(points) {
  return points.map(([x,z],i) => {
    const [ax,az]=points[(i+points.length-1)%points.length], [bx,bz]=points[(i+1)%points.length];
    const la=Math.hypot(x-ax,z-az), lb=Math.hypot(bx-x,bz-z);
    const nx=-(z-az)/la, nz=(x-ax)/la, mx=-(bz-z)/lb, mz=(bx-x)/lb;
    const divisor=1+nx*mx+nz*mz;
    return [(nx+mx)/divisor,(nz+mz)/divisor];
  });
}

function pathPoints(path,cx,cz,sx,sz) {
  const points=path.getPoints(8);
  if(points[0].distanceToSquared(points.at(-1))<1e-12)points.pop();
  return points.map(p=>[cx+p.x*sx,cz+p.y*sz]);
}

// One quadrant of the master bedroom's stepped corner with a projecting arc.
function corniceContour(cx,cz,halfWidth,halfDepth) {
  const quarter=new THREE.Path();
  quarter.moveTo(0,-1);quarter.lineTo(.50,-1);quarter.lineTo(.50,-.86);
  quarter.bezierCurveTo(.65,-.96,.96,-.84,.82,-.66);
  quarter.lineTo(1,-.66);quarter.lineTo(1,0);
  const q=quarter.getPoints(10).map(v=>[v.x,v.y]);
  const end=q.length-1;
  const full=[...q,...q.slice(0,end).reverse().map(([x,z])=>[x,-z]),
    ...q.slice(1).map(([x,z])=>[-x,-z]),...q.slice(1,end).reverse().map(([x,z])=>[-x,z])];
  return full.map(([x,z])=>[cx+x*halfWidth,cz+z*halfDepth]);
}

// Broad corner lobes and smaller side lobes preserve the vertical proportion
// of the scalloped field from the children's room reflected ceiling plan.
function scallopContour() {
  const p=new THREE.Path();
  p.moveTo(-.45,-.88);
  p.bezierCurveTo(-.20,-1.05,.04,-1.04,.19,-.88);
  p.bezierCurveTo(.47,-1.19,1.29,-.91,.84,-.50);
  p.bezierCurveTo(1.03,-.40,1.04,-.26,.88,-.19);
  p.bezierCurveTo(1.07,-.08,1.07,.10,.88,.18);
  p.bezierCurveTo(1.05,.29,1.05,.43,.84,.50);
  p.bezierCurveTo(1.29,.92,.48,1.18,.19,.88);
  p.bezierCurveTo(.02,1.04,-.22,1.04,-.45,.88);
  p.bezierCurveTo(-.74,1.13,-1.27,.83,-.85,.49);
  p.bezierCurveTo(-1.06,.39,-1.03,.26,-.89,.18);
  p.bezierCurveTo(-1.07,.05,-1.06,-.10,-.89,-.19);
  p.bezierCurveTo(-1.05,-.31,-1.04,-.43,-.85,-.50);
  p.bezierCurveTo(-1.27,-.85,-.73,-1.14,-.45,-.88);
  return pathPoints(p,4.85,8.04,.90,1.24);
}

export function addCeilingPlanDetails({add,box,cylinder,mat}) {
  const white=mat('ceilingPaint','#eeeae0',{roughness:.88});
  const bevel=mat('ceilingEdge','#d9cbb7',{roughness:.82});
  const seam=mat('ceilingJoint','#aa9e90',{roughness:.91});
  const trim=mat('ceilingLeatherTrim','#c6ad86',{roughness:.88});
  const warm=mat('concealedWarm','#fff1cc',{emissive:'#ffd48f',emissiveIntensity:.50});
  const cool=mat('concealedCool','#e9e8ff',{emissive:'#dcd7ff',emissiveIntensity:.48});
  const enamel=mat('aluminiumCeiling','#e4e3df',{metalness:.18,roughness:.63});
  const grille=mat('airRegister','#8a8883',{metalness:.12,roughness:.69});
  const diffuser=mat('flushDiffuser','#f8f5e9',{emissive:'#fff1d3',emissiveIntensity:.32});
  const nightField=mat('ceilingStarlightField','#d2cdd9',{roughness:.9});

  // Sweep a stepped profile around the entire plan shape, including concave
  // corners. Adjacent faces meet at one section, without coplanar decals.
  function moulding(points,profile,materials) {
    const normals=insetVectors(points);
    const corner=(i,[distance,y])=>[points[i][0]+normals[i][0]*distance,y,points[i][1]+normals[i][1]*distance];
    for(let k=1;k<profile.length;k++) {
      const vertices=[];
      for(let i=0;i<points.length;i++) {
        const j=(i+1)%points.length, a=corner(i,profile[k-1]), b=corner(j,profile[k-1]);
        const c=corner(j,profile[k]), d=corner(i,profile[k]);
        vertices.push(...a,...b,...c,...a,...c,...d);
      }
      const geo=new THREE.BufferGeometry();
      geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
      geo.computeVertexNormals();add(geo,materials[k-1]);geo.dispose();
    }
  }
  function cove(points,light=warm,lip=bevel) {
    moulding(points,[[-.046,3.083],[-.046,3.051],[-.029,3.033],[-.012,3.033],
      [.004,3.044],[.024,3.049],[.040,3.058],[.040,3.083]],
      [seam,white,lip,white,light,white,seam]);
  }
  function fillet(points,material=trim,width=.014) {
    moulding(points,[[-width/2,3.083],[-width/2,3.059],[0,3.051],[width/2,3.059],[width/2,3.083]],
      [bevel,material,material,white]);
  }

  cove(corniceContour(1.72,7.54,1.05,1.53),warm,trim);
  fillet(corniceContour(1.72,7.54,.98,1.43),trim,.019);
  const scallops=scallopContour();
  const sky=new THREE.Shape(scallops.map(([x,z])=>new THREE.Vector2(x,z)));
  const inlay=new THREE.ExtrudeGeometry(sky,{depth:.031,bevelEnabled:false});
  add(inlay,nightField,0,3.084,0,Math.PI/2);inlay.dispose();
  cove(scallops,warm);
  // Small stationary points of light on the field, outside the lamp's mount.
  const radius=(index,multiplier)=>((index*multiplier)%97)/97;
  for(let i=1;i<=69;i++){
    const x=(radius(i,61)-.5)*1.44,z=(radius(i,43)-.5)*2.08;
    if(Math.abs(x)>.56&&Math.abs(z)>.89 || Math.hypot(x,z)<.16)continue;
    const r=.005+.009*radius(i,17);
    cylinder(4.85+x,3.051,8.04+z,r,r,.006,i%5===0?warm:diffuser,8);
  }
  const round=Array.from({length:96},(_,i)=>[3.09+1.07*Math.cos(i*Math.PI/48),3.28+1.07*Math.sin(i*Math.PI/48)]);
  cove(round,cool);

  function device(x,z,width,depth,kind) {
    const panelBottom=3.025;
    box(x,panelBottom-.009,z,width,.022,depth,enamel);
    const face=panelBottom-.020;
    if(kind==='light'){
      box(x,face-.002,z,width-.039,.007,depth-.039,diffuser);
    } else {
      const exhaust=kind==='fan', slotsWidth=exhaust?width-.046:width*.44;
      const slotsX=exhaust?x:x-width*.23;
      box(slotsX,face-.003,z,slotsWidth,.009,depth-.038,grille);
      const blades=exhaust?6:5;
      for(let i=1;i<=blades;i++)
        box(slotsX,face-.009,z-depth/2+.019+i*(depth-.038)/(blades+1),slotsWidth-.016,.008,.012,enamel);
      if(!exhaust)box(x+width*.23,face-.003,z,width*.40,.008,depth-.044,diffuser);
    }
  }
  function cofferTiles(x1,z1,x2,z2,mm,kind){
    const step=mm*planUnitsPerMm, x=(x1+x2)/2, z=(z1+z2)/2;
    box(x,3.055,z,x2-x1,.060,z2-z1,enamel);
    // Lay out from the centre, so opposed cut tiles at the walls have equal width.
    for(let col=Math.ceil((x1-x)/step-.5);;col++){
      const px=x+(col+.5)*step;if(px>=x2-.018)break;
      if(px>x1+.018)box(px,3.0245,z,.011,.003,z2-z1,seam);
    }
    for(let row=Math.ceil((z1-z)/step-.5);;row++){
      const pz=z+(row+.5)*step;if(pz>=z2-.018)break;
      if(pz>z1+.018)box(x,3.0235,pz,x2-x1,.003,.011,seam);
    }
    if(kind==='bath'){
      device(x,z-step*2,step*2,step,'light');
      device(x,z+step*2,step*2,step,'heater');
    }else{
      device(x,z,step,step*2,'light');
      device(x,z-step*3,step*1.65,step*.71,'fan');
    }
  }
  cofferTiles(.238,2.388,1.382,5.082,300,'bath');
  cofferTiles(4.788,2.388,5.862,5.082,300,'bath');
  cofferTiles(6.338,2.388,7.412,5.082,316,'kitchen');

  // The entry, dining and living zones share one existing perimeter ring.
  // Trace separate fields inside its L-shaped opening.
  cove(rect(8.10,3.62,11.54,5.52));
  fillet(rect(8.27,3.80,11.37,5.34),trim,.021);
  const living=[[6.73,6.72],[11.53,6.72],[11.53,8.41],[11.03,8.41],[11.03,8.70],[6.73,8.70]];
  cove(living);
  fillet([[6.87,6.85],[11.38,6.85],[11.38,8.28],[10.89,8.28],[10.89,8.56],[6.87,8.56]],trim,.018);
  cove(rect(7.83,.43,9.73,2.24),cool);
  fillet(rect(8.83,2.47,9.74,2.81),bevel,.021);
  function recessedSpot(x,z,r) {
    cylinder(x,3.067,z,r,r,.035,enamel,24);
    cylinder(x,3.045,z,r*.65,r*.65,.014,diffuser,24);
  }
  // Keep a calm, repeatable downlight rhythm in every room. The points stay
  // outside the existing art-lamp canopies and remain flush with the same
  // 3000 mm ceiling datum used by the plan details.
  function roomSpots(points) { points.forEach(([x,z,r=.052])=>recessedSpot(x,z,r)); }
  recessedSpot(9.28,2.64,.058);
  recessedSpot(11.07,2.12,.066);

  // Bedrooms and the rear rooms. Four-point groups keep the spacing balanced
  // while leaving the centre fixture visually quiet.
  roomSpots([[.56,6.20],[2.82,6.20],[.56,9.18],[2.82,9.18]]);
  roomSpots([[3.93,6.85],[5.78,6.85],[3.93,9.30],[5.78,9.30]]);
  roomSpots([[2.08,1.68],[4.06,1.68],[2.08,4.60],[4.06,4.60]]);
  roomSpots([[8.05,.58],[9.52,.58],[8.05,2.57],[9.52,2.57]]);

  // Public circulation and living zones. The wider living field receives two
  // staggered rows so the dining and sofa areas read as one coherent scheme.
  roomSpots([[4.12,5.82],[5.94,5.82],[6.88,5.82]]);
  roomSpots([[8.35,4.18],[10.78,4.18],[8.35,5.02],[10.78,5.02]]);
  roomSpots([[7.18,7.16],[10.72,7.16],[7.18,8.30],[10.72,8.30]]);
  roomSpots([[7.35,10.36],[10.72,10.36]]);

  // Each register is a recessed field with separate blades and its own end caps.
  function register(x1,x2,z,width) {
    const x=(x1+x2)/2, len=x2-x1;
    box(x,3.06,z,len,.049,width+.046,enamel);
    box(x,3.033,z,len-.036,.011,width,grille);
    for(let i=1;i<=4;i++)box(x,3.021,z-width/2+width*i/5,len-.056,.017,.012,enamel);
  }
  register(6.35,7.36,5.93,.135);register(8.07,11.54,5.93,.157);

  function curtainSlot(x1,x2,z,width,light) {
    const len=x2-x1,center=(x1+x2)/2;
    box(center,2.868,z,len,.034,width,seam);
    for(const side of [-1,1])box(center,2.857,z+side*width*.5,len,.052,.019,white);
    box(center,2.848,z-width*.21,len-.040,.010,.015,light);
  }
  curtainSlot(1.97,4.23,1.20,.078,warm);
  curtainSlot(.26,2.49,9.97,.082,white);curtainSlot(4.15,5.56,9.99,.066,white);
  curtainSlot(6.51,11.65,11.22,.074,warm);

  // Meet the original six independent fixture canopies at their existing Y
  // without changing or reparenting any lamp geometry.
  for(const [x,z,r,base] of [[1.77,7.68,.093,3.052],[4.85,8.08,.093,3.052],
    [3.09,3.28,.131,3.029],[8.78,1.65,.093,3.052],[9.06,4.62,.093,3.052],[9.05,7.52,.31,3.037]]){
    cylinder(x,(underside+.004+base)/2,z,r,r,underside+.004-base,white,40);
  }
  return {role:'ceiling',source:'天花布置图',nominalPanelMm:{'主卫':300,'次卫':300,'厨房':316},
    zones:['主卧','儿童房','老人房','主卫','次卫','厨房','多功能室','玄关','餐厅','走廊','客厅','休闲阳台'],
    dimensionalBasis:'顶饰与设备适配既有展示顶板；图示标高未替换原模型高度。'};
}
