import * as THREE from 'three';
import {cherryBlossomGeometry} from './nature.js';
import {mountBloomPrints} from './bloom-signage.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

/** A self-contained, static-batched open-top miniature bus. Front = -X. */
export function createBus() {
  const group = new THREE.Group();
  group.name = '樱花露天观光巴士';
  const batches = new Map();
  let activeBatches = batches;
  const wheels = [];
  const lights = [];
  const emissiveMaterials = [];
  const M = {
    blush: new THREE.MeshStandardMaterial({ color: '#e1a9bc', roughness: .46, metalness: .12 }),
    pale: new THREE.MeshStandardMaterial({ color: '#f6d9d6', roughness: .56, metalness: .08 }),
    edge: new THREE.MeshStandardMaterial({ color: '#615b69', roughness: .42, metalness: .32 }),
    gold: new THREE.MeshStandardMaterial({ color: '#d6c79d', roughness: .35, metalness: .6 }),
    chrome: new THREE.MeshStandardMaterial({ color: '#c1c8cf', roughness: .25, metalness: .75 }),
    rubber: new THREE.MeshStandardMaterial({ color: '#302e36', roughness: .9 }),
    tread: new THREE.MeshStandardMaterial({ color: '#403c45', roughness: .85 }),
    hub: new THREE.MeshStandardMaterial({ color: '#aaa6ab', roughness: .4, metalness: .7 }),
    floor: new THREE.MeshStandardMaterial({ color: '#948477', roughness: .85 }),
    leather: new THREE.MeshStandardMaterial({ color: '#e1cbb1', roughness: .8 }),
    piping: new THREE.MeshStandardMaterial({ color: '#9f8266', roughness: .65 }),
    inside: new THREE.MeshStandardMaterial({ color: '#e7dfd0', roughness: .8 }),
    stem: new THREE.MeshStandardMaterial({ color: '#737455', roughness: .9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: '#c9d9dc', roughness: .12, metalness: .08, transparent: true, opacity: .27, depthWrite: false, side: THREE.DoubleSide }),
    lamp: new THREE.MeshStandardMaterial({ color: '#fff0cd', emissive: '#ffd68e', emissiveIntensity: .12, roughness: .24 }),
    red: new THREE.MeshStandardMaterial({ color: '#a95160', emissive: '#db4c3c', emissiveIntensity: .04, roughness: .25 }),
    amber: new THREE.MeshStandardMaterial({ color: '#dfae6e', emissive: '#f6a347', emissiveIntensity: .05, roughness: .3 })
  };
  const roofBeam = new THREE.MeshStandardMaterial({ color: '#d6c79d', roughness: .32, metalness: .62 });
  const roofDisplay = new THREE.MeshStandardMaterial({ color: '#f3d7dc', roughness: .46, metalness: .12, emissive: '#7c4757', emissiveIntensity: .06 });
  const fanPink = new THREE.MeshStandardMaterial({ color: '#e5aabd', roughness: .65, metalness: .08 });
  const uniformBlue = new THREE.MeshStandardMaterial({ color: '#596276', roughness: .72, metalness: .08 });
  const skin = new THREE.MeshStandardMaterial({ color: '#e5b89d', roughness: .86 });
  const hair = new THREE.MeshStandardMaterial({ color: '#3e2c36', roughness: .82 });
  const lightstick = new THREE.MeshStandardMaterial({ color: '#f2b5c7', roughness: .3, emissive: '#ff91b7', emissiveIntensity: .15 });
  emissiveMaterials.push(M.lamp, M.red, M.amber);

  const unit = new THREE.BoxGeometry(1, 1, 1);
  const roundedCache = new Map();
  const transform = new THREE.Object3D();
  function bake(geometry, material, x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) {
    transform.position.set(x, y, z);
    transform.scale.set(sx, sy, sz);
    transform.rotation.set(rx, ry, rz);
    transform.updateMatrix();
    const g = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    g.applyMatrix4(transform.matrix);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    if (!activeBatches.has(material)) activeBatches.set(material, []);
    activeBatches.get(material).push(g);
  }
  function box(x, y, z, w, h, d, mat = M.blush, radius = 0, rz = 0) {
    if (radius > 0) {
      const key = `${w},${h},${d},${radius}`;
      if (!roundedCache.has(key)) roundedCache.set(key, new RoundedBoxGeometry(w, h, d, 2, Math.min(radius, w / 2, h / 2, d / 2)));
      bake(roundedCache.get(key), mat, x, y, z, 1, 1, 1, 0, 0, rz);
    } else bake(unit, mat, x, y, z, w, h, d, 0, 0, rz);
  }
  function cylinder(x, y, z, radius, length, mat, axis = 'y', segments = 16) {
    bake(new THREE.CylinderGeometry(radius, radius, length, segments), mat, x, y, z, 1, 1, 1,
      axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? Math.PI / 2 : 0);
  }
  function line(a, b, radius, mat = M.gold) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
    const delta = B.clone().sub(A);
    const geo = new THREE.CylinderGeometry(radius, radius, delta.length(), 7);
    geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize()));
    const p = A.add(B).multiplyScalar(.5);
    bake(geo, mat, p.x, p.y, p.z);
    geo.dispose();
  }

  // Rounded enamel body with a genuinely open passenger cabin.
  box(0, .77, 0, 7.02, .58, 1.65, M.blush, .1);
  box(-3.42, .905, 0, .35, .91, 1.63, M.blush, .12);
  box(3.43, 1.3, 0, .23, 1.65, 1.62, M.blush, .08);
  box(.05, .95, 0, 6.73, .08, 1.49, M.floor, .025);
  box(-.03, 2.105, 0, 7.03, .35, 1.66, M.blush, .085);
  box(-.03, 2.27, 0, 6.92, .07, 1.53, M.floor, .035);
  box(-.03, 2.26, -.81, 6.91, .07, .045, M.gold, .015);
  box(-.03, 2.26, .81, 6.91, .07, .045, M.gold, .015);
  box(0, .54, 0, 6.8, .12, 1.51, M.edge, .025);
  box(-3.52, .55, 0, .15, .12, 1.65, M.chrome, .035);
  box(3.52, .58, 0, .13, .12, 1.63, M.chrome, .025);
  for (const side of [-1, 1]) {
    // Tall enamel waist panels make this read as a solid coach at a distant view.
    // The near-side panel stops before the full-height glazed entry doorway.
    box(side > 0 ? .37 : .02, 1.12, side * .813, side > 0 ? 6.1 : 6.82, .38, .105, M.blush, .035);
    box(side > 0 ? .37 : .02, 1.316, side * .873, side > 0 ? 6.1 : 6.82, .035, .028, M.chrome);
    box(.05, .6, side * .837, 6.77, .025, .023, M.pale);
    // Far side has the whole window run; near side reserves a front folding doorway.
    const starts = side > 0 ? [-2.28, -1.32, -.36, .6, 1.56, 2.52] : [-3.2, -2.25, -1.3, -.35, .6, 1.55, 2.5];
    const width = side > 0 ? .91 : .9;
    for (const x of starts) {
      box(x + width / 2, 1.635, side * .806, width, .63, .02, M.glass, .018);
      box(x + .006, 1.635, side * .842, .058, .73, .045, M.edge, .01);
      box(x + width / 2, 1.325, side * .852, width, .038, .041, M.chrome);
      box(x + width / 2, 1.971, side * .833, width, .038, .041, M.chrome);
      // Opening quarter-light strip and its separate latch.
      box(x + width / 2, 1.79, side * .837, width, .022, .025, M.chrome);
      box(x + width * .74, 1.765, side * .851, .095, .027, .018, M.edge, .007);
    }
    box(3.43, 1.625, side * .821, .13, .77, .105, M.blush, .025);
    box(-3.44, 1.625, side * .796, .11, .77, .11, M.blush, .025);
    box(-.02, 1.947, side * .854, 6.85, .045, .036, M.pale, .01);
  }
  // Front windshield, center mullion, dashboard, small windscreen wipers.
  box(-3.51, 1.637, 0, .03, .65, 1.42, M.glass, .015);
  for (const z of [-.73, 0, .73]) box(-3.536, 1.637, z, .065, .72, .055, M.edge, .01);
  box(-3.535, 1.312, 0, .065, .055, 1.49, M.chrome, .018);
  box(-3.535, 1.967, 0, .065, .045, 1.49, M.chrome, .015);
  box(-3.49, 2.105, 0, .2, .35, 1.61, M.blush, .07);
  box(-3.23, 1.145, -.23, .51, .14, .98, M.inside, .05);
  for (const z of [-.39, .39]) line([-3.56, 1.35, z - .16], [-3.56, 1.64, z + .13], .011, M.edge);
  const wheelGeo = new THREE.TorusGeometry(.135, .018, 7, 20);
  bake(wheelGeo, M.rubber, -3.0, 1.38, -.37, 1, 1, 1, .9, Math.PI / 2, 0);

  // Double-leaf glazed entry, handles and three visible stair treads.
  for (const x of [-3.27, -2.91]) {
    box(x, 1.3, .845, .32, 1.3, .028, M.glass, .018);
    for (const dx of [-.17, .17]) box(x + dx, 1.31, .868, .029, 1.4, .035, M.edge, .008);
    box(x, 1.94, .87, .34, .037, .038, M.edge);
    box(x, .66, .87, .34, .043, .038, M.edge);
    box(x + .09, 1.25, .899, .025, .22, .025, M.chrome, .009);
    box(x, 1.01, .872, .33, .024, .027, M.chrome);
  }
  for (let i = 0; i < 3; i++) box(-3.1, .57 + i * .115, .63 - i * .11, .66, .08, .31, M.edge, .012);
  line([-2.7, .9, .64], [-2.7, 1.72, .64], .021);
  line([-2.7, 1.72, .64], [-2.51, 1.72, .5], .021);

  function seat(x, floorY, z, width = .5, front = -1) {
    const y = floorY;
    box(x, y + .15, z, .38, .045, width * .7, M.edge, .01);
    for (const zz of [-1, 1]) box(x + .04, y + .11, z + zz * width * .34, .034, .22, .034, M.edge, .008);
    box(x, y + .28, z, .44, .11, width, M.leather, .06);
    box(x - front * .21, y + .5, z, .11, .46, width, M.leather, .055, -front * .07);
    box(x - front * .27, y + .53, z, .023, .29, width * .8, M.piping, .008, -front * .07);
    for (const zz of [-1, 1]) {
      line([x - front * .15, y + .32, z + zz * (width / 2 + .015)], [x + front * .15, y + .32, z + zz * (width / 2 + .015)], .014, M.gold);
    }
    box(x - front * .235, y + .7, z, .12, .07, width * .8, M.pale, .025);
  }
  for (const x of [-1.92, -1.06, -.2, .66, 1.52, 2.38]) {
    seat(x, .98, -.46, .49);
    seat(x, .98, .45, .49);
  }
  seat(-2.71, .97, -.38, .49);
  for (const x of [-2.71, -1.79, -.87, .05, .97, 1.89, 2.81]) {
    seat(x, 2.3, -.42, .46);
    seat(x, 2.3, .42, .46);
  }
  // Open-air deck: fine rails with rounded ends and sparse crossmembers.
  for (const side of [-1, 1]) {
    const z = side * .776;
    line([-3.17, 3.035, z], [3.19, 3.035, z], .023);
    line([-3.27, 2.68, z], [3.25, 2.68, z], .015);
    for (const x of [-3.2, -2.12, -.9, .32, 1.54, 2.65, 3.22]) line([x, 2.32, z], [x, 3.02, z], .018);
    line([-3.28, 2.67, z], [-3.17, 3.035, z], .023);
  }
  for (const x of [-3.19, 3.22]) {
    line([x, 3.035, -.77], [x, 3.035, .77], .023);
    line([x, 2.68, -.77], [x, 2.68, .77], .015);
    for (const z of [-.4, 0, .4]) line([x, 2.32, z], [x, 3.03, z], .016);
  }

  // Substantial tyres, patterned tread, machined hubcaps and wheel nuts.
  for (const x of [-2.28, 2.36]) for (const side of [-1, 1]) {
    const z = side * .82;
    activeBatches = new Map();
    cylinder(x, .43, z, .43, .27, M.rubber, 'z', 36);
    bake(new THREE.TorusGeometry(.335, .1, 10, 32), M.rubber, x, .43, side * .956);
    cylinder(x, .43, side * .967, .265, .034, M.hub, 'z', 32);
    bake(new THREE.TorusGeometry(.238, .018, 7, 28), M.chrome, x, .43, side * .99);
    cylinder(x, .43, side * .996, .107, .036, M.chrome, 'z', 24);
    for (let j = 0; j < 10; j++) {
      const a = j / 10 * Math.PI * 2;
      cylinder(x + Math.sin(a) * .173, .43 + Math.cos(a) * .173, side * .99, .026, .013, M.edge, 'z', 8);
    }
    for (let j = 0; j < 5; j++) {
      const a = j / 5 * Math.PI * 2;
      cylinder(x + Math.sin(a) * .073, .43 + Math.cos(a) * .073, side * 1.018, .014, .018, M.gold, 'z', 6);
    }
    for (let j = 0; j < 30; j++) {
      const a = j / 30 * Math.PI * 2;
      box(x + Math.sin(a) * .427, .43 + Math.cos(a) * .427, z, .052, .018, .19, M.tread, 0, -a);
    }
    // Keep the complete original wheel together while its arch stays on the body.
    const axle = new THREE.Group(), rotor = new THREE.Group();
    axle.position.set(x,.43,z);
    axle.name = (x<0?'前':'后') + (side<0?'左轮':'右轮');
    axle.add(rotor); group.add(axle);
    wheels.push({axle,rotor,front:x<0});
    for(const [material,parts] of activeBatches){
      const geometry=mergeGeometries(parts).translate(-x,-.43,-z);
      const mesh=new THREE.Mesh(geometry,material);
      mesh.receiveShadow=true;rotor.add(mesh);
      parts.forEach(g=>g.dispose());
    }
    activeBatches=batches;
    const arch = new THREE.TorusGeometry(.474, .035, 7, 28, Math.PI);
    bake(arch, M.pale, x, .43, side * .88);
    box(x + .49, .43, side * .84, .06, .38, .12, M.rubber);
  }
  // Mirrors on slender brackets, translucent warm headlamps and rear lamps.
  for (const side of [-1, 1]) {
    line([-3.3, 1.9, side * .82], [-3.52, 1.91, side * 1.08], .018, M.chrome);
    box(-3.51, 1.77, side * 1.08, .08, .28, .16, M.edge, .035);
    box(-3.555, 1.77, side * 1.08, .012, .22, .12, M.chrome, .022);
    cylinder(-3.615, .83, side * .57, .103, .023, M.chrome, 'x', 20);
    cylinder(-3.631, .83, side * .57, .078, .027, M.lamp, 'x', 20);
    box(-3.624, 1.0, side * .59, .022, .061, .12, M.amber, .018);
    box(3.56, .81, side * .59, .028, .23, .09, M.red, .025);
    box(3.56, 1.015, side * .59, .028, .06, .09, M.amber, .014);
    for (const x of [-1.5, .8, 3.13]) box(x, .74, side * .849, .08, .035, .016, M.amber, .008);
  }
  for (let i = 0; i < 5; i++) box(-3.618, .66 + i * .035, 0, .015, .012, .45, M.edge, .004);

  // Discreet warm interior fittings. Lamps are animated without rebuilding geometry.
  for (const x of [-1.65, .2, 2.05]) {
    box(x, 1.987, 0, .36, .025, .13, M.lamp, .018);
    const light = new THREE.PointLight('#ffcf8b', 0, 2.7, 2);
    light.position.set(x, 1.77, 0);
    group.add(light);
    lights.push(light);
  }

  // A single satin-ink wrap follows both sides without covering the glazing,
  // doors or wheel arches. The front display repeats the physical stop name.
  mountBloomPrints(group,[
    {sheet:'nearWrap',at:[.39,.958,.884],size:[5.99,.666]},
    {sheet:'farWrap',at:[.39,.958,-.884],size:[5.99,.666],ry:Math.PI},
    {sheet:'deck',at:[-.005,2.112,.839],size:[6.74,.257]},
    {sheet:'deck',at:[-.005,2.112,-.839],size:[6.74,.257],ry:Math.PI},
    {sheet:'destination',at:[-3.596,2.112,0],size:[1.40,.258],ry:-Math.PI/2}
  ]);

  // Separate spring posies tied to the champagne rail with loose, trailing ends.
  let seed = 41877;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const flowerPositions = [], orchidPositions = [], leafPositions = [];
  const blossomColors = ['#f7ccd0', '#d799ab', '#fae0dc', '#eaaeb9', '#ca8c9e', '#f2c4ca'];
  const roots = [
    [-2.9,1,.65],[-2.08,1,.9],[-.98,1,.48],[.17,1,.82],[1.35,1,1.04],[2.48,1,.6],[3.05,1,.74],
    [-2.6,-1,.48],[-1.24,-1,.7],[.55,-1,.53],[2.22,-1,.82]
  ];
  for (let b = 0; b < roots.length; b++) {
    const [xx, side, drop] = roots[b]; const baseZ = side * .82;
    const sprays = 7 + Math.floor(random() * 6);
    for (let s = 0; s < sprays; s++) {
      const start = new THREE.Vector3(xx + (random() - .5) * .53, 3.05 + random() * .12, baseZ + (random() - .5) * .16);
      const length = drop * (.3 + random() * .9);
      const end = new THREE.Vector3(start.x + (random() - .5) * .6, start.y - length, baseZ + side * (.06 + random() * .23));
      line(start.toArray(), end.toArray(), .006, M.stem);
      const count = 10 + Math.floor(length * 25);
      for (let j = 0; j < count; j++) {
        const t = random(); const p = start.clone().lerp(end, t);
        const spread = (.055 + .055 * Math.sin(t * Math.PI)) * (1 - t * .42);
        p.x += (random() - .5) * spread * 2.5; p.y += (random() - .5) * .1; p.z += (random() - .5) * spread * 2;
        flowerPositions.push({ p, scale: .75 + random() * .7, rx: random() * 1.5 + 1.7, ry: random() * 6.28, rz: random() * 2.8, color: blossomColors[Math.floor(random() * blossomColors.length)] });
      }
      if (s % 3 === 0) leafPositions.push({ p: start.clone().lerp(end, .22), ry: random() * 6.28, side });
      if (s % 4 === 0) orchidPositions.push({ p: start.clone().lerp(end, .25 + random() * .5), color: b % 3 === 0 ? '#e2ebee' : '#fff7ea', rot: random() * 6.28, side });
    }
  }
  const blossomGeo = cherryBlossomGeometry().scale(.054,.054,.054);
  const blossomMat = new THREE.MeshStandardMaterial({ color:'white',vertexColors:true,roughness:.78,side:THREE.DoubleSide });
  const flowers = new THREE.InstancedMesh(blossomGeo, blossomMat, flowerPositions.length);
  flowers.name = '粉樱缎带花束';
  flowerPositions.forEach((f, i) => {
    transform.position.copy(f.p); transform.rotation.set(f.rx, f.ry, f.rz); transform.scale.setScalar(f.scale); transform.updateMatrix();
    flowers.setMatrixAt(i, transform.matrix); flowers.setColorAt(i, new THREE.Color(f.color));
  });
  flowers.castShadow = true; flowers.receiveShadow = true; group.add(flowers);
  const orchidGeo = new THREE.SphereGeometry(1, 8, 5);
  const orchids = new THREE.InstancedMesh(orchidGeo, new THREE.MeshStandardMaterial({ color: 'white', roughness: .72 }), orchidPositions.length * 6);
  orchids.name='象牙白与月白蝴蝶兰';
  orchidPositions.forEach((o, i) => {
    for (let j = 0; j < 6; j++) {
      // Two broad wings and three narrower sepals around a warm, projecting lip.
      const a = [1.28,-1.28,.10,2.46,-2.46,0][j]+Math.sin(o.rot)*.28;
      const wing = j<2;
      const reach = wing ? .052 : .043;
      transform.position.copy(o.p);
      if (j < 5) { transform.position.x += Math.sin(a) * reach; transform.position.y += Math.cos(a) * reach; }
      transform.position.z += o.side * (j===5 ? .085 : .062);
      transform.rotation.set(.1, 0, -a); transform.scale.set(j === 5 ? .017 : wing ? .041 : .025, j === 5 ? .024 : .052, wing ? .017 : .012); transform.updateMatrix();
      orchids.setMatrixAt(i * 6 + j, transform.matrix); orchids.setColorAt(i * 6 + j, new THREE.Color(j === 5 ? '#d6977d' : o.color));
    }
  });
  orchids.castShadow = true; group.add(orchids);
  const leaves = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 6, 4), M.stem, leafPositions.length * 2);
  leafPositions.forEach((l, i) => {
    for (let j = 0; j < 2; j++) {
      transform.position.copy(l.p); transform.position.x += j * .055; transform.rotation.set(.5, l.ry, .65 + j); transform.scale.set(.027, .095, .012); transform.updateMatrix();
      leaves.setMatrixAt(i * 2 + j, transform.matrix);
    }
  });
  group.add(leaves);

  // Commit static parts into one draw call per shared material.
  for (const [material, geometries] of batches) {
    const merged = mergeGeometries(geometries, false);
    if (!merged) continue;
    const mesh = new THREE.Mesh(merged, material);
    mesh.castShadow = material !== M.glass;
    mesh.receiveShadow = material !== M.glass;
    mesh.name = material === M.glass ? '透明玻璃窗' : '观光巴士部件';
    if (material === M.glass) mesh.renderOrder = 2;
    group.add(mesh);
    geometries.forEach(g => g.dispose());
  }
  unit.dispose(); roundedCache.forEach(g => g.dispose());

  // Vehicle interaction is split into two named modules. The roof module
  // makes the upper-deck I-beam construction legible, while the interior
  // module supplies a driver and Sakura-fan passengers for the ride sequence.
  const roofModule = new THREE.Group();
  roofModule.name = '车顶模块 · 工型结构与上车展示';
  roofModule.userData.scope = '上车展示、工型栏杆、花束与车顶灯带';
  function dynamicBox(parent, geometry, material, position, name) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true;
    if (name) mesh.name = name; parent.add(mesh); return mesh;
  }
  // Two compact I-beams at the boarding ends connect the existing rails into
  // a clear structural rhythm without changing the original roof silhouette.
  for (const x of [-3.12, 3.12]) {
    dynamicBox(roofModule, new THREE.BoxGeometry(.12, .78, .12), roofBeam, [x, 2.72, 0], '工型立柱');
    dynamicBox(roofModule, new THREE.BoxGeometry(.20, .09, 1.62), roofBeam, [x, 2.40, 0], '工型下翼缘');
    dynamicBox(roofModule, new THREE.BoxGeometry(.20, .09, 1.62), roofBeam, [x, 3.08, 0], '工型上翼缘');
  }
  const boardingDisplay = dynamicBox(roofModule, new THREE.BoxGeometry(.86, .18, .035), roofDisplay, [-2.72, 3.14, 0], '车顶上车展示牌');
  boardingDisplay.userData.message = 'S39 · 上车看花';
  group.add(roofModule);

  const interiorModule = new THREE.Group();
  interiorModule.name = '车内模块 · 司机与宫脇咲良粉丝';
  interiorModule.userData.scope = '司机驾驶、乘客乘坐、应援灯棒与车厢暖光';
  function createPerson(name, x, z, fan = false) {
    const root = new THREE.Group(); root.name = name; root.position.set(x, .98, z);
    const body = dynamicBox(root, new THREE.BoxGeometry(.18, .34, .22), fan ? fanPink : uniformBlue, [0, .25, 0], '角色身体');
    const head = new THREE.Mesh(new THREE.SphereGeometry(.115, 12, 8), skin); head.position.set(0, .51, 0); head.castShadow = true; root.add(head);
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(.119, 12, 7, 0, Math.PI * 2, 0, Math.PI * .46), hair); hairCap.position.set(0, .55, 0); hairCap.castShadow = true; root.add(hairCap);
    const armL = dynamicBox(root, new THREE.BoxGeometry(.055, .22, .055), fan ? fanPink : uniformBlue, [-.13, .27, 0], '角色左臂');
    const armR = dynamicBox(root, new THREE.BoxGeometry(.055, .22, .055), fan ? fanPink : uniformBlue, [.13, .27, 0], '角色右臂');
    let stick = null;
    if (fan) {
      const stickGroup = new THREE.Group(); stickGroup.name = '樱花应援灯棒';
      const handle = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .18, 8), roofBeam); handle.position.set(.18, .34, .02); handle.rotation.z = -.22; stickGroup.add(handle);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(.055, 10, 8), lightstick); glow.position.set(.22, .45, .02); glow.castShadow = true; stickGroup.add(glow); root.add(stickGroup); stick = glow;
    }
    root.userData.role = fan ? '宫脇咲良粉丝乘客' : '司机';
    root.userData.animation = fan ? '乘坐点头与应援灯棒轻晃' : '握舵、观察前方与平稳驾驶';
    interiorModule.add(root);
    return { root, body, head, armL, armR, stick, baseY: .98 };
  }
  const driver = createPerson('司机 · S39 驾驶位', -2.72, -.22, false);
  const passengers = [
    createPerson('乘客 · 樱花应援粉丝 01', -1.75, -.43, true),
    createPerson('乘客 · 樱花应援粉丝 02', -.65, .43, true),
    createPerson('乘客 · 樱花应援粉丝 03', .55, -.43, true),
    createPerson('乘客 · 樱花应援粉丝 04', 1.72, .43, true)
  ];
  group.add(interiorModule);

  let animationTime = 0, driveActive = false, boardingPulse = 0;
  function setInteraction({ running = false, trigger = 'ride' } = {}) {
    if (running && !driveActive) boardingPulse = 1;
    driveActive = Boolean(running);
    group.userData.vehicleInteraction = { state: driveActive ? 'driving' : 'parked', trigger };
  }
  function update(dt, routeState = {}) {
    const time = Math.max(0, Math.min(.05, dt)); animationTime += time;
    const moving = driveActive || Boolean(routeState.running);
    const bob = moving ? Math.sin(animationTime * 5.4) * .018 : 0;
    passengers.forEach((person, index) => {
      person.root.position.y = person.baseY + bob + Math.sin(animationTime * 3.1 + index * .7) * (moving ? .012 : .004);
      person.root.rotation.z = Math.sin(animationTime * 2.6 + index) * (moving ? .035 : .012);
      if (person.stick) person.stick.material.emissiveIntensity = .14 + (moving ? .12 : .04) + Math.max(0, boardingPulse) * .18;
    });
    driver.armL.rotation.z = -.12 + Math.sin(animationTime * 4.2) * (moving ? .12 : .025);
    driver.armR.rotation.z = .12 - Math.sin(animationTime * 4.2) * (moving ? .12 : .025);
    driver.head.rotation.y = moving ? Math.sin(animationTime * 1.7) * .08 : 0;
    boardingPulse = Math.max(0, boardingPulse - time * 1.8);
  }
  group.userData.vehicleModules = {
    roof: { name: roofModule.name, scope: roofModule.userData.scope, display: boardingDisplay.name, material: '金色金属工型构件' },
    interior: { name: interiorModule.name, scope: interiorModule.userData.scope, driver: driver.root.name, passengers: passengers.map(person => person.root.name) }
  };

  function setNight(value) {
    const v = THREE.MathUtils.clamp(value, 0, 1);
    lights.forEach(light => { light.intensity = v * 2.1; });
    M.lamp.emissiveIntensity = .12 + v * 2.3;
    M.red.emissiveIntensity = .04 + v * .7;
    M.amber.emissiveIntensity = .05 + v * .6;
  }
  group.userData.type = 'bus';
  group.userData.description = '露天双层观光巴士，车头朝左，暖光车厢与粉樱蝴蝶兰花束';
  return { group, wheels, lights, emissiveMaterials, roofModule, interiorModule, passengers, driver, setNight, setInteraction, update };
}
