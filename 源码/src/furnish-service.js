import * as THREE from 'three';

// North windows picked out on the colour plan. The original footprint and wall head
// remain continuous; the bath blinds sit inside actual openings.
export function serviceWindowWall(a, b, wall, window) {
  if (a[1] !== 2.15 || b[1] !== 2.15) return false;
  const z = a[1];
  let openings;
  if (a[0] === 0 && b[0] === 1.62) openings = [[.40, 1.13, 1.27, 2.45]];
  else if (a[0] === 4.55 && b[0] === 7.4) openings = [[4.90, 5.68, 1.27, 2.45], [6.50, 7.34, 1.07, 2.47]];
  else return false;
  let start = a;
  for (const [left, right, sill, top] of openings) {
    if (left > start[0]) wall(start, [left, z]);
    window([left, z], [right, z], sill, top);
    start = [right, z];
  }
  if (b[0] > start[0]) wall(start, b);
  return true;
}

export function kitchenPartition({straightWall,box,M}) {
  const x = 7.65;
  straightWall([x,2.15],[x,3.48]); // return behind the tall run and first sidelight
  straightWall([x,5.19],[x,5.32]);
  straightWall([x,3.48],[x,5.19],.62,.15,M.wall,2.45);
  box(x,2.435,4.335,.14,.075,1.71,M.paleWood);
  box(x,.085,4.335,.10,.017,1.71,M.metal);
  // Park both leaves in front of the tall run. The opening leads directly
  // to the cooking aisle, clear of the fridge at the south end.
  for (const [xx, z] of [[x-.035,4.75],[x+.032,4.69]]) {
    box(xx,1.265,z,.014,2.19,.775,M.glass);
    for (const zz of [z-.405,z+.405]) box(xx,1.263,zz,.043,2.33,.034,M.paleWood);
    for (const yy of [.12,1.03,2.408]) box(xx,yy,z,.043,.041,.837,M.paleWood);
    box(xx,1.26,z-.11,.033,2.20,.021,M.paleWood);
  }
  box(x+.062,1.09,4.33,.045,.19,.023,M.metal);
}

export function buildServiceFurnishings(ctx) {
  const {M,mat,box,soft,cylinder,sphere,segment,ring,add} = ctx;
  const inventory = [];
  const note = (room,id,label,x,y,z,evidence) => inventory.push({room,id,label,position:[x,y,z],evidence});
  const nickel = mat('serviceNickel','#b2ada4',{metalness:.55,roughness:.34});
  const inset = mat('serviceSink','#91928c',{metalness:.43,roughness:.32});
  const gold = mat('serviceBrushedGold','#ad8765',{metalness:.44,roughness:.33});
  const mirror = mat('serviceMirror','#aebbbb',{metalness:.35,roughness:.16});
  const cream = mat('serviceEnamel','#e6ddcb',{roughness:.52});
  const red = mat('serviceRed','#b43236',{roughness:.54});
  const tea = mat('serviceBottle','#675041',{roughness:.42});
  const shade = mat('serviceStoneVein','#a8a296',{roughness:.49});

  function bottle(x,y,z,h,r,body,cap=M.dark) {
    cylinder(x,y+h*.45,z,r,r*.95,h*.87,body,10);
    cylinder(x,y+h*.94,z,r*.67,r*.64,h*.13,cap,8);
    box(x,y+h*.5,z+r*.96,r*1.25,h*.28,.004,M.linen);
  }

  // The basins have recessed bowls: four rim pieces, actual walls, lower floor, drain.
  function bowl(x,z,w,d,top,depth,metal,finish) {
    const lip=.026,thick=.028;
    for (const side of [-1,1]) {
      box(x+side*(w-lip)/2,top,z,lip,thick,d,finish);
      box(x,top,z+side*(d-lip)/2,w-2*lip,thick,lip,finish);
      box(x+side*(w-.025)/2,top-depth/2,z,.018,depth,d-.03,metal);
      box(x,top-depth/2,z+side*(d-.025)/2,w-.035,depth,.018,metal);
    }
    box(x,top-depth,z,w-.025,.025,d-.025,metal);
    cylinder(x,top-depth+.016,z,.031,.031,.005,M.dark,12);
    cylinder(x,top-depth+.020,z,.022,.022,.005,nickel,12);
  }

  // In the plan the west bathroom has appliances against its west wall, and the
  // second room mirrors the vanity and WC onto its east wall. u runs inward.
  for (const primary of [true,false]) {
    const room = primary?'主卫':'次卫';
    const origin=primary?0:6.10, direction=primary?1:-1;
    const X=u=>origin+direction*u;
    const B=(u,y,z,w,h,d,m)=>box(X(u),y,z,w,h,d,m);
    const R=(u,y,z,w,h,d,m,r=.035)=>soft(X(u),y,z,w,h,d,m,r);
    const S=(u,y,z,scale,m,ax=1,ay=1,az=1)=>sphere(X(u),y,z,scale,m,ax,ay,az);
    const T=(p,q,r,m)=>segment([X(p[0]),p[1],p[2]],[X(q[0]),q[1],q[2]],r,m);
    const N=(id,label,u,y,z,evidence)=>note(room,id,label,X(u),y,z,evidence);
    const id=primary?'main-bath':'second-bath';

    for (let i=0;i<15;i++) {
      const wx = primary ? .765 : 5.29;
      box(wx,1.36+i*.067,2.173,primary ? .72 : .77,.014,.037,M.dark);
    }
    // Flat stone with a restrained grey band, continued around the tiled wet room.
    for (const u of [.089,primary?1.527:1.46]) {
      // Keep the side-door openings clear. Only the wall behind the fixtures
      // carries the full run; the far wall band terminates at the wet zone.
      const d=u<.1?2.98:1.23;
      B(u,1.14,u<.1?3.73:2.85,.014,.095,d,M.grout);
    }
    B(.76,1.14,2.237,1.34,.09,.012,M.grout);
    N(id+'-window','北向窗与深色百叶',.75,1.8,2.17,'彩平、P09/P10');

    // Floating vanity, open shelf and separate basin, with an open toe/knee recess.
    const vanityZ=4.68;
    B(.326,.51,vanityZ,.47,.45,.96,primary?M.taupe:cream);
    B(.567,.51,vanityZ+.13,.026,.405,.64,primary?M.taupe:M.plaster);
    if (primary) {
      B(.57,.51,vanityZ-.335,.021,.39,.25,M.woodDark);
      B(.579,.49,vanityZ-.335,.036,.018,.23,M.paleWood);
      for(let i=0;i<2;i++)R(.584,.345+i*.034,vanityZ-.335,.034,.027,.16,M.linen,.01);
    } else {
      B(.582,.523,vanityZ+.17,.016,.018,.23,nickel);
    }
    for(const side of [-1,1]) {
      B(.343,.823,vanityZ+side*.376,.53,.073,.222,M.ceramic);
      B(.343+side*.207,.823,vanityZ,.118,.073,.532,M.ceramic);
    }
    bowl(X(.343),vanityZ,.300,.537,.857,.09,M.ceramic,M.ceramic);
    if(primary) {
      // The J18/J19 worktop is veined white stone, with a black wall-mounted spout.
      const veins = [
        [[.091,-.420],[.167,-.402],[.222,-.425],[.270,-.407],[.285,-.401]],
        [[.167,-.402],[.159,-.382],[.186,-.344]],
        [[.565,.314],[.532,.322],[.538,.332],[.502,.346],[.458,.342],[.409,.382]],
        [[.502,.346],[.498,.360],[.483,.368]],
      ];
      for(const points of veins) {
        for(let i=1;i<points.length;i++) {
          const [ua,za]=points[i-1],[ub,zb]=points[i];
          T([ua,.862,vanityZ+za],[ub,.862,vanityZ+zb],.0030,shade);
        }
      }
      for(const dz of [-.085,0,.085]) B(.104,1.01,vanityZ+dz,.031,.075,.044,M.dark);
      T([.114,1.01,vanityZ],[.302,1.01,vanityZ],.013,M.dark);
      T([.302,1.01,vanityZ],[.302,.983,vanityZ],.013,M.dark);
      const curve=new THREE.Shape();
      curve.moveTo(-.28,-.25);
      curve.bezierCurveTo(-.43,-.05,-.39,.32,-.10,.38);
      curve.bezierCurveTo(.20,.49,.41,.30,.385,.09);
      curve.bezierCurveTo(.36,-.12,.23,-.38,-.006,-.39);
      curve.bezierCurveTo(-.13,-.42,-.22,-.35,-.28,-.25);
      const silhouette=new THREE.ExtrudeGeometry(curve,{depth:.016,bevelEnabled:false,curveSegments:12});
      add(silhouette,mirror,.103,1.65,vanityZ,0,Math.PI/2);silhouette.dispose();
      bottle(X(.22),.86,vanityZ+.372,.195,.041,M.glass,nickel);
      for(const off of [-.06,0,.045]) {
        T([.22,1.05,vanityZ+.372],[.22+off,1.22+off,vanityZ+.38+off],.004,M.sage);
        S(.22+off,1.22+off,vanityZ+.38+off,.021,M.leaves,.6,1.6,.8);
      }
      N('main-bath-vanity','悬浮石纹盆柜、异形镜、黑色墙出水、层格与花枝',.34,.86,vanityZ,'P13、28-bath-turn、J18/19');
      N('main-bath-floor-recess','盆柜下扫地机预留空间',.33,.18,vanityZ,'施工平面引线；机型未标');
    } else {
      R(.132,1.62,vanityZ,.10,.77,1.04,M.paleWood,.023);
      B(.195,1.62,vanityZ+.14,.019,.717,.70,mirror);
      B(.194,1.62,vanityZ-.367,.021,.7,.245,M.woodDark);
      for(let i=0;i<3;i++) {
        B(.21,1.32+i*.22,vanityZ-.366,.11,.018,.238,M.paleWood);
        bottle(X(.204),1.335+i*.22,vanityZ-.39,.12,.032,i%2?tea:M.white);
      }
      T([.167,.86,vanityZ],[.167,1.02,vanityZ],.02,cream);
      T([.167,1.02,vanityZ],[.305,1.02,vanityZ],.02,cream);
      bottle(X(.25),.86,vanityZ-.394,.132,.032,M.taupe);
      B(.109,1.16,4.043,.033,.105,.12,M.plaster);
      S(.134,1.16,4.043,.041,red,.5,1,1);
      T([.138,1.126,4.043],[.143,.49,4.048],.0055,red);
      S(.143,.48,4.048,.016,red,.63,1.5,.63);
      N('second-bath-vanity','镜柜、台盆及盥洗物品',.34,.86,vanityZ,'S2、J21/23');
      N('second-bath-pull','红色求助按钮和垂绳',.138,1.16,4.043,'S2、J23');
    }

    // WC faces into the aisle, perpendicular to the cabinet, as in the floor plan.
    const toiletZ=3.75;
    R(.406,.28,toiletZ,.47,.39,.32,M.ceramic,.095);
    R(.465,.469,toiletZ,.56,.124,.39,M.white,.115);
    S(.492,.520,toiletZ,.185,M.taupe,1.04,.105,.72);
    S(.492,.531,toiletZ,.145,M.ceramic,1.04,.10,.72);
    R(.169,.635,toiletZ,.177,.52,.39,M.ceramic,.037);
    B(.173,.901,toiletZ,.041,.008,.086,nickel);
    R(.20,.26,toiletZ+.351,.23,.34,.18,primary?nickel:M.white,.034);

    // Slim brass frame, transparent shower divider and level entry strip.
    R(.77,.088,2.817,primary?1.36:1.30,.027,1.08,M.tile,.013);
    for(let i=0;i<12;i++) B(.19+i*.102,.105,2.819,.005,.004,1.02,M.grout);
    const end = primary ? 1.312 : 1.44;
    const leafWidth = primary ? .606 : .664;
    const firstCentre = .111 + leafWidth/2, secondCentre = firstCentre+.021;
    for (const [u,zz] of [[firstCentre,3.35],[secondCentre,3.318]]) {
      B(u,1.20,zz,leafWidth,2.18,.014,M.glass);
      for (const edge of [-leafWidth/2,leafWidth/2]) B(u+edge,1.20,zz,.016,2.18,.023,gold);
    }
    B(end,1.20,3.35,.019,2.22,.028,gold);
    for(const y of [.113,2.295]) B((end+.105)/2,y,3.35,end-.105,.021,.045,gold);
    const pullU=secondCentre+leafWidth/2-.063;
    T([pullU,.99,3.347],[pullU,1.15,3.347],.012,gold);
    for(const y of [.99,1.15]) T([pullU,y,3.312],[pullU,y,3.35],.009,gold);
    const fixtures=gold;
    // Square rain head, bar mixer, handset on rail and bent hose.
    T([.117,.95,2.81],[.117,2.14,2.81],.013,fixtures);
    T([.117,2.14,2.81],[.355,2.14,2.81],.016,fixtures);
    B(.363,2.115,2.81,.195,.025,.196,fixtures);
    for(let i=0;i<3;i++) for(let j=0;j<3;j++) B(.303+i*.059,2.101,2.752+j*.056,.008,.003,.008,M.dark);
    T([.147,.98,2.665],[.147,.98,2.955],.027,fixtures);
    T([.148,.97,2.91],[.176,.61,2.87],.008,gold);
    T([.176,.61,2.87],[.182,.59,2.78],.008,gold);
    T([.182,.59,2.78],[.161,1.33,2.72],.008,gold);
    T([.161,1.31,2.72],[.203,1.46,2.69],.016,gold);
    S(.209,1.475,2.684,.034,gold,.55,1.15,.80);
    N(id+'-shower','金属细框玻璃围挡、方顶喷、手持花洒及混水阀',.36,2.11,2.81,'P09/P10、S1、J18/J21');
    if(primary) {
      // Finished wet-wall lining up to the existing underside. Four solid
      // panels leave a box-shaped aperture; no trim or shelf protrudes into the room.
      const face=1.312, back=1.537;
      const lining=(ya,yb,za,zb)=>B((face+back)/2,(ya+yb)/2,(za+zb)/2,back-face,yb-ya,zb-za,M.tile);
      const left=2.235,right=3.36,openingLeft=2.455,openingRight=3.105;
      lining(.074,1.05,left,right);
      lining(2.03,2.879,left,right);
      lining(1.05,2.03,left,openingLeft);
      lining(1.05,2.03,openingRight,right);
      B(back-.014,1.54,2.78,.020,.979,.650,M.taupe);
      for(const y of [1.067,1.384,1.707]) B(1.432,y,2.78,.177,.027,.64,M.plaster);
      for(let i=0;i<6;i++) bottle(X(1.441),1.082+Math.floor(i/2)*.320,2.65+(i%2)*.185,.12+.032*(i%3),.031,i%2?tea:M.white);
      const rail=1.232;
      T([rail,.89,2.414],[rail,.89,3.11],.023,gold);
      T([rail,.89,2.414],[rail,1.23,2.414],.023,gold);
      S(rail,.89,2.414,.023,gold);
      for(const [yy,zz] of [[.89,3.11],[1.23,2.414]]) T([rail,yy,zz],[face,yy,zz],.017,gold);
      N('main-bath-niche','湿区分层壁龛、洗护瓶',1.43,1.54,2.78,'P10、主卫平面、J18');
      N('main-bath-rail','淋浴区折形扶手',rail,.89,2.78,'P10、J18');
    } else {
      // Four rubber feet, braced light alloy frame, pale aqua seat and backrest.
      const u=1.005,z=2.69;
      for(const du of [-.156,.156]) for(const dz of [-.15,.15]) {
        T([u+du*1.22,.109,z+dz*1.17],[u+du,.51,z+dz],.014,nickel);
        S(u+du*1.22,.112,z+dz*1.17,.025,M.dark,1,.72,1);
      }
      R(u,.512,z,.40,.052,.37,M.sage);
      for(const du of [-.145,.145]) T([u+du,.484,z-.142],[u+du,.745,z-.153],.014,nickel);
      R(u,.723,z-.155,.37,.105,.031,M.sage);
      for(const dz of [-.225,.225]) {
        T([.24,.087,toiletZ+dz],[.25,.699,toiletZ+dz],.014,nickel);
        T([.25,.699,toiletZ+dz],[.73,.699,toiletZ+dz],.017,nickel);
        T([.73,.699,toiletZ+dz],[.76,.087,toiletZ+dz],.014,nickel);
        T([.37,.703,toiletZ+dz],[.64,.703,toiletZ+dz],.025,M.dark);
      }
      // Short horizontal rail is on the solid segment north of the side opening.
      const far=1.44;
      B(far-.012,1.00,3.74,.044,.097,.63,cream);
      B(far-.041,1.00,3.74,.031,.055,.608,M.woodDark);
      for(const zz of [3.47,3.98]) T([far-.02,1,zz],[far+.012,1,zz],.015,nickel);
      T([.34,1.44,3.329],[.74,1.44,3.329],.009,gold);
      R(.56,1.262,3.312,.222,.395,.022,M.taupe,.012);
      B(.56,1.30,3.298,.222,.024,.010,M.woodDark);
      T([.56,1.3,3.287],[.519,1.24,3.28],.007,M.woodDark);
      T([.56,1.3,3.287],[.606,1.237,3.28],.007,M.woodDark);
      N('second-bath-chair','淋浴助浴椅与四脚支撑',u,.51,z,'平面图、J21/23');
      N('second-bath-wc-aid','座便双侧扶助架',.48,.70,toiletZ,'J21/23');
      N('second-bath-rail-towel','墙侧扶手、系带毛巾',far-.04,1.0,3.74,'S4、J21/23');
    }
  }

  // L kitchen. The sink occupies the north return, the burners face east,
  // and the tall fridge sits on the south wall facing the cooking aisle.
  const kitchenNote=(id,name,x,y,z,e)=>note('厨房',id,name,x,y,z,e);
  const knob=(x,y,z)=>sphere(x,y,z,.019,M.dark,.83,1,.83);
  const top=.964;
  box(6.39,.504,3.335,.426,.815,2.21,cream);
  box(6.411,top,3.335,.47,.068,2.21,M.ceramic);
  for(const [z,h,y,d] of [[2.57,.67,.51,.60],[3.23,.67,.51,.67],[3.83,.67,.51,.49],[4.24,.29,.70,.30],[4.24,.29,.36,.30]]) {
    box(6.614,y,z,.024,h,d,M.paleWood);
    box(6.631,y,z,.018,h-.055,d-.051,cream);
    knob(6.654,y+h*.28,z);
  }
  box(7.40,.51,2.462,.305,.80,.45,cream);
  box(7.392,.91,2.68,.312,.095,.07,cream);
  const sinkX=6.973, sinkZ=2.53;
  // Countertop assembled around both bowls, so the perforation is open.
  box(7.10,top,2.293,.92,.068,.115,M.ceramic);
  box(7.10,top,2.770,.92,.068,.105,M.ceramic);
  box(6.652,top,sinkZ,.085,.068,.37,M.ceramic);
  box(7.396,top,sinkZ,.330,.068,.37,M.ceramic);
  bowl(sinkX-.143,sinkZ,.298,.375,.992,.109,inset,nickel);
  bowl(sinkX+.143,sinkZ,.274,.375,.992,.109,inset,nickel);
  segment([sinkX,.997,2.327],[sinkX,1.240,2.327],.015,nickel);
  segment([sinkX,1.24,2.327],[sinkX+.022,1.27,2.406],.015,nickel);
  segment([sinkX+.022,1.27,2.406],[sinkX+.015,1.244,2.476],.015,nickel);
  // A compact seat can be tucked into the open space below the basin.
  soft(sinkX,.439,2.542,.303,.061,.277,M.paleWood,.030);
  for(const dx of [-.115,.115]) for(const dz of [-.105,.105]) {
    segment([sinkX+dx*1.12,.074,2.542+dz*1.14],[sinkX+dx,.416,2.542+dz],.014,M.metal);
  }
  kitchenNote('kitchen-sink','窗下双槽、弯龙头、开放膝部空间与休息凳',sinkX,1.0,sinkZ,'彩平、P07、K4、施工平面');
  for(const z of [2.68,3.25,3.80,4.28]) {
    const d=z===4.28?.39:.54;
    box(6.322,2.11,z,.294,.67,d,cream);
    box(6.478,2.11,z,.023,.62,d-.024,M.paleWood);
    box(6.491,2.11,z,.012,.566,d-.080,cream);
    knob(6.507,1.91,z+.08);
  }
  // Cream tiled splashback with dark fine joints.
  box(6.186,1.36,3.43,.018,.735,2.00,M.tile);
  for(let i=0;i<10;i++) box(6.200,1.36,2.48+i*.205,.008,.734,.006,M.grout);
  for(let i=0;i<3;i++) box(6.20,1.122+i*.220,3.43,.008,.006,2.0,M.grout);
  soft(6.417,1.010,3.27,.351,.019,.752,M.screen,.022);
  for(const z of [3.06,3.48]) {
    cylinder(6.423,1.025,z,.124,.124,.013,M.dark,20);
    ring(6.423,1.036,z,.106,.006,nickel);
  }
  box(6.36,1.752,3.27,.367,.117,.751,nickel);
  box(6.552,1.753,3.27,.023,.116,.757,M.screen);
  for(const z of [3.08,3.45]) {
    box(6.361,1.688,z,.186,.010,.181,M.metal);
    cylinder(6.476,1.688,z,.023,.023,.01,M.white,10);
  }
  for(let i=0;i<4;i++)sphere(6.566,1.748,3.16+i*.068,.008,nickel);
  // Kettle, lid, spout and arching handle above the first burner.
  sphere(6.42,1.109,3.06,.111,M.ceramic,1,.82,1);
  cylinder(6.42,1.197,3.06,.054,.061,.016,nickel,14);
  sphere(6.42,1.209,3.06,.018,M.dark,.87,.7,.87);
  segment([6.422,1.115,3.134],[6.427,1.162,3.203],.021,nickel);
  for(const t of [-1,1])segment([6.42+t*.084,1.134,3.06],[6.42+t*.053,1.242,3.06],.010,M.metal);
  segment([6.366,1.242,3.06],[6.473,1.242,3.06],.010,M.dark);
  cylinder(6.424,1.057,3.48,.115,.087,.042,M.metal,18);
  segment([6.429,1.077,3.58],[6.443,1.091,3.694],.012,M.dark);
  box(6.261,1.48,4.012,.14,.026,.47,M.woodDark);
  for(let i=0;i<4;i++) bottle(6.26,1.498,3.848+i*.109,.084+(i%2)*.030,.033,i%2?tea:M.taupe);
  segment([6.274,1.407,3.813],[6.274,1.407,4.215],.011,M.dark);
  for(let i=0;i<4;i++) {
    const z=3.856+i*.1;
    segment([6.283,1.407,z],[6.291,1.25,z+.01],.006,nickel);
    if(i%2)box(6.291,1.218,z+.010,.015,.071,.044,M.dark);
    else sphere(6.291,1.219,z+.010,.027,M.dark,.42,1.47,1);
  }
  kitchenNote('kitchen-hob','细框带扣柜门、烟机、双灶、水壶、锅、调味架及挂铲',6.42,1.04,3.27,'录屏 01:42、K3、J14/15');
  // Integrated cupboard surround and freestanding double-door fronts facing north.
  box(6.918,1.19,4.994,1.232,2.230,.471,M.paleWood);
  for(const side of [-1,1]) {
    const x=6.918+side*.228;
    soft(x,1.082,4.738,.444,1.967,.072,cream,.032);
    box(6.918+side*.041,1.18,4.693,.019,.473,.029,M.dark);
  }
  box(6.713,1.46,4.695,.144,.228,.01,M.screen);
  box(6.713,1.46,4.688,.122,.192,.008,mirror);
  box(6.918,2.16,4.74,.913,.212,.036,cream);
  kitchenNote('kitchen-fridge','高柜内双门冰箱及面板',6.918,1.1,4.74,'K2、J15');
  kitchenNote('kitchen-slider','细框分芯玻璃移门与并行底轨',7.65,1.26,4.69,'录屏 00:32、K2、J14/15');
  return inventory;
}
