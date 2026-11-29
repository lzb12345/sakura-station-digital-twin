import * as THREE from 'three';

// Furniture uses the apartment's existing local X/Z plan and shared material
// batches. Projection screens, curtains and assistive fittings are physical
// representations of the references, with no simulated electrical operation.
export function buildPrivateFurnishings(ctx) {
  const {M,mat,add,box,soft,cylinder,sphere,segment,bed,chair,cabinet,bookStack,plant} = ctx;
  const halfTurn = Math.PI / 2;
  const ivory = M.cap, oak = M.paleWood, ink = M.dark;
  const amber = mat('furnishAmber','#bd9156'), terracotta = mat('furnishClay','#b97c6a');
  const petrol = mat('furnishPetrol','#55777c'), red = mat('furnishCallRed','#be4a43');
  const mirror = mat('furnishSatinMirror','#c6d2cf',{metalness:.20,roughness:.20});
  const film = mat('furnishMilkGlass','#d9d4c9',{metalness:.07,roughness:.41,transparent:true,opacity:.71,depthWrite:false});
  const white = M.white, warm = M.glow;
  const rooms = [];
  let room;
  function begin(id,name) { room = {id,name,items:[]}; rooms.push(room); }
  function item(name,anchor,build) {
    room.items.push({name,anchor});
    build();
  }
  // Wall-local u runs horizontally along the wall; v points out into the room.
  function wall(x,z,angle=0) {
    const c=Math.cos(angle), s=Math.sin(angle);
    const point=(u,y,v)=>[x+u*c+v*s,y,z-u*s+v*c];
    return {
      point,
      block(u,y,v,w,h,d,m){box(...point(u,y,v),w,h,d,m,angle);},
      round(u,y,v,w,h,d,m,r=.03){soft(...point(u,y,v),w,h,d,m,r,angle);},
      bar(a,b,r,m){segment(point(...a),point(...b),r,m);},
      ball(u,y,v,r,m,sx=1,sy=1,sz=1){sphere(...point(u,y,v),r,m,sx,sy,sz);},
      mesh(geo,m,u,y,v) {add(geo,m,...point(u,y,v),0,angle,0);},
    };
  }
  function plate(wallFace,shape,material,depth,u,y,v) {
    const geo=new THREE.ExtrudeGeometry(shape,{depth,bevelEnabled:false,curveSegments:14});
    wallFace.mesh(geo,material,u,y,v);
    geo.dispose();
  }
  function rectangle(w,h) {
    const s=new THREE.Shape();
    s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();
    return s;
  }
  function arch(w,h) {
    const s=new THREE.Shape(), r=w/2;
    s.moveTo(-r,0);s.lineTo(r,0);s.lineTo(r,h-r);s.absarc(0,h-r,r,0,Math.PI,false);s.closePath();
    return s;
  }
  function rollScreen(f,w,height,bottom,isDark) {
    f.round(0,bottom+height+.06,.065,w+.11,.11,.12,M.woodDark);
    f.block(0,bottom+height/2,.095,w,height,.034,ink);
    f.block(0,bottom+height/2,.116,w-.055,height-.06,.009,isDark?M.screen:M.rug);
    f.block(0,bottom,.12,w+.04,.034,.032,M.metal);
  }
  function grip(f,u,y,w) {
    for(const t of [-1,1]) {
      f.bar([u+t*(w/2-.04),y,.02],[u+t*(w/2-.04),y,.105],.028,M.brass);
    }
    f.round(u,y,.12,w,.08,.062,ivory);
    f.round(u,y,.152,w-.08,.042,.012,oak,.01);
  }
  function framedPrint(f,u,y,w,h,motif) {
    f.block(u,y,.035,w,h,.038,oak);
    f.block(u,y,.057,w-.026,h-.026,.011,white);
    f.block(u,y,.066,w*.74,h*.74,.008,motif);
    for(let i=0;i<3;i++) {
      const d=(i-1)*w*.13;
      f.bar([u+d-w*.07,y-h*.17,.076],[u+d+w*.065,y+(i%2?.06:.17)*h,.076],.006,M.linen);
    }
  }
  function books(f,u,y,v,count,size=.17) {
    const shades=[M.sage,oak,M.pink,petrol,M.linen,amber];
    let left=u;
    for(let i=0;i<count;i++) {
      const width=.026+.007*(i%3), h=size*(.82+(i%4)*.09);
      f.block(left+width/2,y+h/2,v,width,h,.112,shades[i%shades.length]);
      f.block(left+width/2,y+h*.27,v+.058,width*.73,.007,.005,M.linen);
      left+=width+.008;
    }
  }
  function pencilPot(x,y,z) {
    cylinder(x,y+.05,z,.047,.037,.10,M.ceramic,10);
    for(let j=0;j<5;j++) {
      const a=j*2.4,dx=.021*Math.sin(a),dz=.021*Math.cos(a);
      segment([x+dx,y+.055,z+dz],[x+1.8*dx,y+.16+(j%3)*.012,z+1.8*dz],.006,[oak,M.sage,M.pink][j%3]);
    }
  }
  function pegboard(f,u,y,w,h,material) {
    f.round(u,y,.057,w,h,.055,material);
    for(let du=-w/2+.06;du<w/2-.025;du+=.079)
      for(let dy=-h/2+.07;dy<h/2-.03;dy+=.085) f.block(u+du,y+dy,.088,.016,.016,.004,M.woodDark);
  }
  function stool(x,y,z,r,cloth) {
    cylinder(x,y+.41,z,r,r+.012,.105,cloth,24);
    for(const [dx,dz] of [[-.105,-.09],[.105,-.09],[-.105,.09],[.105,.09]])
      segment([x+dx*1.30,y+.015,z+dz*1.30],[x+dx,y+.37,z+dz],.024,oak);
  }
  function curtain(x,z,angle,w,h,color) {
    // Pleated fabric with gently changing fold depth down its length.
    const vertex=[], index=[], columns=24;
    for(let j=0;j<3;j++)for(let i=0;i<=columns;i++){
      const t=i/columns, wave=Math.cos(t*Math.PI*10);
      vertex.push((t-.5)*w*(1+(2-j)*.025),j*h/2+(j===0?.012*wave:0),wave*(.031+.009*(2-j)));
      if(j<2&&i<columns){
        const a=j*(columns+1)+i,b=a+columns+1;
        index.push(a,a+1,b,b,a+1,b+1,b,a+1,a,b+1,a+1,b);
      }
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(vertex,3));
    // Duplicate back faces separately so opposite normals do not cancel.
    g.setIndex(index); const fabric=g.toNonIndexed();fabric.computeVertexNormals();
    add(fabric,color,x,.12,z,0,angle,0);fabric.dispose();g.dispose();
  }
  function windowPanels(cx,z,total) {
    for(const side of [-1,1]) {
      curtain(cx+side*(total/2-.22),z,0,.39,2.58,M.linen);
      curtain(cx+side*(total/2-.125),z+.06,0,.26,2.58,M.taupe);
    }
  }
  // These ten small photographic fields are rectified samples of the two
  // columns on the elderly room's E2 memory wall. Vertex colours survive the
  // apartment's UV-free batch merge and need no additional image request.
  function memoryPrint(f,which,u,y) {
    const geo=new THREE.PlaneGeometry(.246,.190,19,8);
    const indices=atob(albumPixels[which]);
    const colors=new Float32Array(indices.length*3);
    for(let i=0;i<indices.length;i++){
      new THREE.Color(albumColors[indices.charCodeAt(i)]).toArray(colors,3*i);
    }
    geo.setAttribute('color',new THREE.BufferAttribute(colors,3));
    const material=mat('elderFamilyAlbum','#ffffff',{vertexColors:true,roughness:.67});
    f.mesh(geo,material,u,y,.097);
    geo.dispose();
  }
  begin('main-bedroom','主卧');
  item('床台、柔包床头与地台灯线',[1.55,.2,8.05],()=>{
    box(1.74,.137,8.18,3.21,.13,2.90,oak);
    box(1.74,.161,6.718,3.18,.021,.016,warm);
    soft(1.55,.223,8.12,2.47,.036,2.36,M.rug,.03);
    bed(1.40,8.09,1.52,2.05,M.linen,halfTurn);
    const west=wall(.103,8.08,halfTurn);
    west.round(0,.94,.041,2.45,1.36,.069,M.cushion);
    for(const u of [-.8,-.4,0,.4,.8]) west.block(u,.94,.079,.013,1.33,.005,M.linen);
    west.block(0,1.64,.053,2.44,.014,.022,warm);
    for(const z of [7.05,9.14]){
      soft(.40,.46,z,.46,.34,.40,oak,.035);
      cylinder(.4,.675,z,.084,.094,.12,M.brass,14);
      sphere(.4,.768,z,.12,amber,1,.55,1);
    }
  });
  const north=wall(1.33,5.41);
  item('穿插衣柜与开洞悬浮妆台、壁镜和梳妆收纳',[1.29,.92,5.86],()=>{
    cabinet(.44,5.91,.65,.88,2.56,M.taupe);
    const partition=wall(.84,6.27);
    const face=rectangle(.75,1.93);
    const opening=new THREE.Path();
    opening.moveTo(-.265,.13);opening.lineTo(-.265,.54);opening.lineTo(.275,.54);
    opening.lineTo(.275,.13);opening.closePath();face.holes.push(opening);
    plate(partition,face,ivory,.19,0,.89,0);
    soft(1.05,.91,6.28,1.34,.105,.44,oak,.04);
    soft(.93,.78,6.28,.48,.12,.39,ivory,.025);
    plant(.79,.97,6.30,.32);
    north.round(.12,1.38,.057,.56,1.31,.066,oak);
    north.round(.12,1.38,.096,.51,1.255,.015,mirror);
    north.bar([-.085,1.53,.107],[.27,1.91,.107],.007,M.linen);
    north.bar([-.083,1.45,.107],[.08,1.63,.107],.004,M.linen);
    pegboard(north,.72,1.44,.49,1.2,ivory);
    north.block(.68,1.23,.155,.32,.035,.14,oak);
    stool(1.31,.075,5.88,.192,amber);
    bookStack(1.38,.979,6.26,.13,.15);
  });
  item('卷轴投影幕与卷筒',[3.37,1.71,8.01],()=>rollScreen(wall(3.398,8.02,-halfTurn),1.77,1.04,1.13,true));
  item('飘窗瑜伽台、卷边软垫与双层帘',[1.41,.41,9.71],()=>{
    box(1.39,.262,9.74,2.48,.38,.56,oak);
    soft(1.40,.467,9.72,1.60,.035,.45,M.sage,.012);
    cylinder(2.14,.523,9.72,.057,.057,.45,M.sage,18,halfTurn);
    windowPanels(1.39,9.76,2.45);
  });
  item('弧形落地灯',[3.01,.72,9.17],()=>{
    cylinder(3.03,.237,9.16,.145,.16,.065,ivory,22);
    cylinder(3.03,.55,9.16,.013,.017,.60,ivory,12);
    const blade=new THREE.Shape();
    blade.moveTo(0,0);blade.bezierCurveTo(.19,.27,.20,.73,-.028,1.06);
    blade.bezierCurveTo(.08,.70,-.032,.31,0,0);blade.closePath();
    plate(wall(3.03,9.16,.33),blade,ivory,.026,0,.80,0);
  });
  begin('centre-bedroom','儿童房');
  const bedFront=wall(4.60,7.58,halfTurn);
  item('奶白高架床、镂空护栏与斜梯',[4.14,1.62,7.60],()=>{
    const xmin=3.72,xmax=4.60,zmin=6.58,zmax=8.61;
    for(const x of [xmin,xmax])for(const z of [zmin,zmax]){
      box(x,1.12,z,.085,2.10,.085,ivory);
      cylinder(x,2.21,z,.044,.060,.09,ivory,8);
    }
    box(4.16,1.65,7.595,.962,.15,2.1,ivory);
    soft(4.16,1.765,7.595,.86,.13,1.98,M.linen,.045);
    soft(4.16,1.865,7.43,.84,.105,1.55,M.cushion,.04);
    soft(4.16,1.895,8.36,.63,.12,.34,white,.05);
    for(const z of [zmin,zmax])box(4.16,1.98,z,.92,.45,.055,ivory);
    box(xmin,1.98,7.595,.048,.45,2.0,ivory);
    const rail=rectangle(1.50,.40);
    for(let i=0;i<5;i++){
      const cut=new THREE.Path(), x=-.57+i*.285, sides=i===2?6:3, offset=i%2?Math.PI:0;
      for(let k=0;k<sides;k++){
        const a=Math.PI*.5+offset-k*Math.PI*2/sides;
        const xx=x+Math.cos(a)*.112,yy=.20+Math.sin(a)*.114;
        if(k)cut.lineTo(xx,yy);else cut.moveTo(xx,yy);
      }
      cut.closePath();rail.holes.push(cut);
    }
    plate(bedFront,rail,ivory,.042,-.246,1.78,-.019);
    for(const z of [6.65,7.03]){
      segment([5.165,.105,z],[4.62,2.09,z],.041,ivory);
    }
    for(let i=0;i<6;i++){
      const y=.27+i*.278, x=5.165-(y-.105)*(.545/1.985);
      box(x,y,6.84,.13,.043,.431,oak);
    }
  });
  item('床下书桌、抽屉、衣柜及尖顶书架',[4.03,.82,7.64],()=>{
    const f=wall(3.74,7.74,halfTurn);
    f.block(0,.84,.30,1.12,.067,.54,oak);
    f.block(0,1.28,.068,1.14,.79,.055,M.taupe);
    for(const y of [1.12,1.39]) f.block(0,y,.14,1.08,.025,.17,oak);
    books(f,-.46,1.408,.16,6,.155);books(f,-.07,1.14,.16,5,.156);
    for(let j=0;j<3;j++)f.round(-.39,.23+.185*j,.32,.30,.17,.46,ivory,.015);
    chair(4.37,7.72,halfTurn,M.cushion);
    f.block(.84,.85,.29,.46,1.53,.52,ivory);
    for(const u of [.73,.95])f.block(u,.86,.562,.20,1.45,.018,M.cap);
    f.block(.827,.86,.578,.014,.21,.018,M.woodDark);
    const house=wall(3.75,8.96,halfTurn);
    house.block(0,1.08,.16,.56,2.02,.28,M.taupe);
    for(const u of [-.29,.29])house.block(u,1.12,.23,.038,2.10,.40,ivory);
    for(const y of [.23,.62,1.0,1.41,1.82]) house.block(0,y,.24,.57,.036,.40,oak);
    house.bar([-.30,2.17,.42],[0,2.52,.42],.033,ivory);
    house.bar([0,2.52,.42],[.30,2.17,.42],.033,ivory);
    const gable=new THREE.Shape();gable.moveTo(-.30,0);gable.lineTo(.30,0);gable.lineTo(0,.35);gable.closePath();
    plate(house,gable,oak,.03,0,2.16,.04);
    for(const [y,n] of [[.64,5],[1.02,4],[1.84,5]])books(house,-.21,y,.335,n);
    pencilPot(4.18,.882,7.58);
  });
  item('彩色攀岩点与整面打孔板',[6.074,1.36,7.88],()=>{
    const f=wall(6.085,7.82,-halfTurn);
    f.block(0,1.40,0,2.68,2.57,.025,ivory);
    for(let i=0;i<13;i++)for(let j=0;j<11;j++){
      const u=-1.23+i*.202,y=.28+j*.222;
      f.ball(u,y,.015,.015,M.woodDark,.28,1,1);
      if((i*11+j*7)%13!==0)continue;
      const m=[M.sage,amber,white,petrol][(i+j)%4];
      f.ball(u,y,.045,.075,m,.58,1,1.26);
      f.ball(u+.045,y+.023,.056,.040,m,.53,.74,1.1);
    }
  });
  item('飘窗连台、学习椅与城堡玩具展架',[5.22,.89,9.44],()=>{
    soft(4.97,.88,9.56,1.75,.083,.48,oak,.034);
    box(4.34,.48,9.56,.35,.72,.43,ivory);
    chair(5.04,9.04,Math.PI,M.cushion);
    const f=wall(6.07,9.43,-halfTurn);
    f.block(0,1.04,.04,.69,1.88,.065,M.pink);
    for(const u of [-.32,.32]) f.block(u,1.06,.16,.046,2.0,.29,M.pink);
    for(const y of [.33,.63,.94,1.25,1.56]) f.block(0,y,.16,.68,.035,.29,oak);
    for(const u of [-.255,-.115,.035,.19]) f.block(u,2.02,.08,.075,.18,.1,M.pink);
    for(let j=0;j<4;j++)for(let i=0;i<4;i++){
      const u=-.232+i*.146,y=.35+j*.307, tone=[M.sage,M.lavender,amber,terracotta,petrol][(i+2*j)%5];
      f.block(u,y+.045,.222,.068,.084,.066,tone);
      f.ball(u,y+.115,.222,.050,tone,.85,1,1);
      f.ball(u-.015,y+.123,.262,.009,ink); f.ball(u+.015,y+.123,.262,.009,ink);
    }
    const sill=wall(4.96,9.7,Math.PI);
    sill.block(.38,1.04,.046,.18,.25,.024,M.woodDark);
    sill.block(.38,1.04,.062,.153,.217,.008,M.linen);
    sphere(5.42,1.025,9.58,.071,M.linen,.79,1.15,1);
    sphere(5.42,1.115,9.58,.055,oak);
    for(const dx of [-.027,.027])sphere(5.42+dx,1.17,9.58,.028,oak,.62,1.6,.72);
    windowPanels(4.88,9.86,1.63);
  });
  begin('rear-bedroom','老人房');
  const head=wall(1.716,3.35,halfTurn);
  const east=wall(4.454,2.85,-halfTurn);
  item('靠西软包床、床头画组与床沿低位夜灯',[2.77,.67,3.34],()=>{
    soft(2.89,.091,3.34,2.23,.031,2.06,M.rug,.025);
    bed(2.81,3.35,1.50,2.01,M.linen,halfTurn);
    soft(3.29,.828,3.35,.44,.036,1.48,M.woodDark,.015);
    for(const z of [3.01,3.69]){
      soft(2.40,.88,z,.19,.27,.43,M.cushion,.06);
    }
    head.round(0,.87,.052,1.82,1.02,.08,M.linen);
    head.block(0,1.415,.045,2.18,.012,.025,warm);
    for(const [u,y,w,h,m] of [[-.77,2.03,.32,.4,M.pink],[-.33,2.085,.40,.61,M.linen],[.10,2.26,.28,.23,amber],[.11,1.94,.28,.28,terracotta],[.53,2.13,.39,.51,M.cushion]])
      framedPrint(head,u,y,w,h,m);
    for(const z of [2.61,4.09])box(2.83,.145,z,1.93,.021,.013,warm);
    for(const x of [1.84,3.78])box(x,.145,3.35,.014,.021,1.48,warm);
  });
  item('床侧台、两款阅读灯与红色求助拉绳',[1.85,1.12,4.29],()=>{
    for(const [z,u] of [[2.29,1.06],[4.36,-1.01]]){
      soft(1.965,.43,z,.46,.51,.39,ivory,.03);
      box(2.20,.44,z,.012,.012,.31,oak);
      const reading=u>0;
      if(reading){
        head.bar([u,1.25,.06],[u,1.65,.06],.013,M.brass);
        head.bar([u,1.65,.06],[u,1.70,.17],.014,M.brass);
        head.bar([u,1.7,.17],[u,1.55,.21],.013,M.brass);
      }else{
        head.block(u,1.78,.053,.09,.115,.06,M.brass);
        head.bar([u,1.81,.06],[u,1.81,.19],.014,M.brass);
        head.bar([u,1.81,.19],[u,1.55,.19],.011,M.brass);
      }
      head.ball(u,1.50,.2,.07,warm);
    }
    bookStack(1.98,.707,2.29,.15,.22);
    head.round(-.90,1.19,.075,.14,.10,.033,white,.013);
    head.ball(-.92,1.19,.098,.031,red);
    head.bar([-.92,1.16,.107],[-.92,.735,.112],.008,red);
    head.ball(-.92,.72,.113,.022,red,1,1.25,1);
    grip(head,-.936,.83,.49);
  });
  item('双层窗帘、窗边高背扶手椅与茶几',[2.65,.65,1.79],()=>{
    windowPanels(3.085,1.19,2.56);
    const seat=wall(2.69,1.74,-.40);
    seat.round(0,.49,0,.52,.16,.53,M.linen,.06);
    seat.round(0,.85,-.221,.49,.69,.11,M.cushion,.07);
    for(const u of [-.253,.253]){
      seat.bar([u,.25,-.23],[u,.69,-.22],.015,M.metal);
      seat.bar([u,.67,-.18],[u,.70,.20],.019,ivory);
      seat.bar([u,.70,.20],[u,.39,.15],.014,M.metal);
      for(const v of [-.18,.18])seat.bar([u,.10,v],[u*.84,.43,v*.88],.018,M.woodDark);
    }
    for(let i=0;i<6;i++)seat.block((i-2.5)*.071,.85,-.157,.011,.51,.006,M.linen);
    cylinder(2.03,.51,1.66,.20,.20,.047,oak,28);
    cylinder(2.03,.29,1.66,.037,.049,.39,M.brass,12);
    cylinder(2.03,.104,1.66,.137,.147,.031,M.woodDark,18);
    cylinder(2.05,.57,1.65,.041,.032,.068,M.ceramic,9);
  });
  item('投影幕、照片展示墙与幕下扶手',[4.39,1.59,2.96],()=>{
    rollScreen(wall(4.45,3.20,-halfTurn),1.58,.94,1.20,false);
    grip(east,.35,.86,1.67);
    const gallery=wall(4.446,1.80,-halfTurn);
    gallery.round(0,1.55,.028,.66,1.56,.055,oak);
    for(let j=0;j<5;j++){
      const y=.94+j*.293;
      gallery.round(0,y,.065,.58,.24,.037,warm,.022);
      for(let k=0;k<2;k++){
        const u=(k-.5)*.260;
        memoryPrint(gallery,2*(4-j)+k,u,y);
      }
    }
  });
  item('挂衣换衣位、移乘扶手及展示格',[3.65,1.10,5.01],()=>{
    const f=wall(3.76,5.195,Math.PI);
    for(const u of [-.51,.19,.53])f.block(u,1.28,.19,.046,2.39,.35,ivory);
    f.block(0,2.43,.19,1.07,.11,.35,ivory);
    f.block(-.16,.46,.20,.65,.12,.36,oak);
    f.round(-.16,.56,.21,.63,.093,.35,M.cushion,.04);
    f.bar([-.47,2.04,.17],[.16,2.04,.17],.017,M.metal);
    f.bar([-.17,2.04,.17],[-.17,1.98,.17],.008,M.brass);
    f.bar([-.30,1.91,.17],[-.17,1.99,.17],.010,oak);
    f.bar([-.17,1.99,.17],[-.04,1.91,.17],.010,oak);
    f.round(-.17,1.70,.16,.235,.42,.056,M.linen,.035);
    f.bar([-.405,.82,.25],[-.405,1.25,.25],.026,oak);
    for(const y of [.36,.83,1.35,1.84])f.block(.36,y,.19,.32,.042,.35,oak);
    books(f,.24,.857,.25,4,.19);
  });
  begin('rear-projecting','多功能室');
  item('榻榻米卧榻地台与错层鞋格',[8.10,.29,1.33],()=>{
    const x=8.075;
    box(x,.19,1.26,1.06,.24,2.20,oak);
    soft(x,.355,1.26,1.03,.13,2.18,M.linen,.044);
    const f=wall(8.59,1.29,halfTurn);
    f.block(0,.199,.016,1.98,.15,.025,M.woodDark);
    for(const u of [-.98,-.45,.04,.50,.98])f.block(u,.202,.045,.028,.16,.080,oak);
    f.block(0,.176,.038,1.98,.022,.061,oak);
    soft(8.091,.488,.56,.82,.125,.42,M.cushion,.06);
    soft(8.091,.59,.56,.79,.10,.405,M.linen,.04);
    const cushion=wall(7.88,1.95,-.23);
    cushion.round(0,.49,0,.39,.13,.39,M.cushion,.055);
    for(let i=0;i<7;i++){
      cushion.block((i-3)*.045,.558,0,.008,.007,.31,M.woodDark);
      cushion.block(0,.561,(i-3)*.045,.31,.005,.008,M.woodDark);
    }
    for(let j=0;j<7;j++){
      const a=j*2*Math.PI/7;
      sphere(8.23+.095*Math.cos(a),.47,1.53+.093*Math.sin(a),.07,M.linen,1,.76,1);
    }
    box(8.596,.28,1.27,.012,.018,2.12,warm);
  });
  item('圆角悬浮书桌、上部壁柜、文具与软坐凳',[9.70,.86,1.20],()=>{
    const f=wall(10.047,1.16,-halfTurn);
    f.round(0,.84,.29,1.77,.15,.51,oak,.056);
    for(const u of [-.57,-.19,.19,.57])f.block(u,.82,.550,.337,.097,.009,ivory);
    f.block(0,2.35,.17,1.75,.48,.34,oak);
    for(const u of [-.87,.87])f.block(u,1.96,.15,.04,.38,.29,oak);
    f.block(0,1.77,.165,1.78,.034,.319,oak);
    f.block(0,1.755,.252,1.66,.009,.013,warm);
    f.block(0,2.36,.348,.012,.44,.012,M.wood);
    pencilPot(9.74,.916,.79); bookStack(9.76,.94,1.75,.19,.25);
    stool(9.19,.077,1.22,.233,M.cushion);
  });
  item('双洞洞板、小托盘与文具架',[7.55,1.69,1.32],()=>{
    // Back-wall returns sit outside the window opening in the source. The
    // existing reconstruction has a full-width window, so use the solid west
    // return adjacent to it instead of drawing the panels over its glass.
    const side=wall(7.492,1.32,halfTurn);
    pegboard(side,-.39,1.76,.48,.69,oak);
    pegboard(side,.31,1.68,.67,.47,oak);
    side.block(-.37,1.66,.151,.27,.028,.13,oak);
    side.block(.33,1.59,.15,.43,.026,.13,oak);
    books(side,.21,1.61,.164,4,.11);
    side.ball(-.39,1.735,.16,.046,M.sage);
  });
  item('拱顶试衣镜、装饰画与磨砂移门',[8.95,1.21,3.10],()=>{
    const south=wall(8.238,3.105,Math.PI);
    plate(south,arch(.585,1.89),M.brass,.031,0,.17,0);
    plate(south,arch(.55,1.85),mirror,.01,0,.185,.034);
    south.bar([-.22,1.43,.047],[.16,1.85,.047],.007,M.linen);
    south.bar([-.21,1.34,.047],[-.016,1.55,.047],.004,M.linen);
    const opposite=wall(9.94,2.60,-halfTurn);
    framedPrint(opposite,0,1.66,.53,.73,amber);
    opposite.block(.027,1.50,.081,.28,.22,.007,petrol);
    const door=wall(9.05,3.145);
    // Leaf partly recessed into the right pocket. Keep the opposite half
    // of the actual doorway open through the continuous sliding track.
    door.block(0,2.327,.003,.90,.052,.08,ivory);
    const offset=.48;
    door.block(offset,1.21,0,.715,2.12,.038,film);
    for(const u of [-.37,.37])door.block(offset+u,1.21,.003,.05,2.23,.060,ivory);
    for(const y of [.117,2.304])door.block(offset,y,.003,.79,.055,.060,ivory);
    door.block(offset-.30,1.14,-.027,.025,.15,.018,ink);
  });
  return rooms;
}

// E2 family print samples, 20 x 9 vertex colours per photograph.
const albumColors = [
  0xedeae4, 0xe0ddd9, 0xdcd4cf, 0xd4d3d3, 0xd2c9c8, 0xd5c4b4, 0xc8c5c2, 0xd5bda8, 0xc7bdb7, 0xcfb59f, 0xbfbbb6, 0xbdb5ad, 0xbcb2a8, 0xc7ab9a, 0xbeab9e, 0xb4aba0, 0xbfa294, 0xb3a18f, 0xb79498, 0xaca59b, 0xab9b8b, 0xa49d96, 0x989a93, 0xa59183, 0x93908a, 0xb18697, 0xa0867b, 0x918788, 0x938573, 0xab7d92, 0x927d72, 0x9c727e, 0x888382, 0x80817b, 0x807771, 0x816d65, 0x726a65, 0x835f5f, 0x735d54, 0x6b6057, 0x6b564c, 0x625b59, 0x5b524d, 0x624845, 0x534743, 0x4b4441, 0x473938, 0x35292b
];
const albumPixels = [
  "CgwPExMRDg8oKioqLS0tEQUHBQcVGyEiJCQkKSwpKSoqLSoYFRUVGCEkJCQpKSkqLCsrLC4qKSkkKSQpKi0sKiwtLS0sJCsuLi4tLSkpKiksLi4sLi4tLS0pLC8vLy4vLSwuLC4uLiosLi8vLy4uLy8vLi8vLS4uLy8vLSosKSovLi8vLy4vLy8qKSQoKyonKS0tLSouLy8vLy4vLicmJBEXGhcYLS8uKiotLi4qKicnJycn",
  "Dw8PDw8MDxUcIiQnJycnJycnJycTExMPFSInKioqKioqKiopJycnJxMVEw4oLisoKCgoKCckJCQkJCcnExUTDyImKCYjJiMeHBoUFxocGhcTEw8PDw8RFBccGhcREA0QFBQQEBMTEw8TEw8MDhEUEREOCQwOEBAQDw8MCw8MCwgICgsKCggGCAgODA0MDAsKDAsLCAgLCwsLCwgLDA8MDgwMCwsMDAwLCwwMDAwMCwwMDAsM",
  "JismJiMgLSkuLysvJxQXJyopKScaKyYmIyctLi8tLC8vLyokJCQiIhcmLy4nIyQtLy0mKCwvLiMjHiIhLi4uLConLSoqKSQrKCkkIx4jKSkoKyosKSkpIRsYGCEgGyAhHhcYIigmKyspGxYiIBgVGyAWGxsbFRUWKCgrLiwVFiIbFhMbGxsbGyAhIiQoLiwtLSkpLCQgICEbGBgWIikqKiguLSwqJCIuLi0qLiwpJCEbIiQk",
  "FBcUFxweHBQUFxENCQkJEBcaHBwUHB4eIyMaEREXFxQREA0NDREaGhciHhoeEQ0JCQ0RERwXEREQBw0RFxwYFBwaEAkJDRAQFxcXFxAJCQkQEQ0JEBANBwcJCQkHCQkJCQkJEAkQDQkODQkHBQcJBwcHCQkJCQkNEBENBw4MBQUFBQUFBQUHBwcHBwkMDwsIDw8KBgQFBQUFBQcJBwcJDQUHBQUHCAsICAYIDAgJCRAQDRAN",
  "JigrJhoODRQUDwoMDwgICwYCBAIeJiMoKygjHiMjIyQnJh4cFwwMDAccESMoIh4aHiMoGh4oLyMXFxocCRcXGhERFxwmIyYjHisoFxARFxcNFBQeHBweERQRDhIfHQ4UFA8aIxAaHBwaFxcTFRMMDBUPDxULCBgYDhceIiIaFA8PEwwMExMPFA8MERQOFBcXHB4UCAwTDAwTDxEXFA4LDwkQFBQUFxALCAwJBQ4XEQkHBQ4L",
  "AgICAgICAQIEAgQBAAEBAQIBAQAGCAQECAYGFRUICAsGAgECAwMDAQYKBAQICAYLDxYYExMMBgYDAQMDBgsIBAQEBAQECAwKBAQEAwMDAQEGCwwICgwGBggTFgsIDAoEAQEBAA8TExMLCgoGBg8PBgQIBAQCAQEBDAsICgYEBgQCAwIBAQEBAQICAgACAgIBAQEBAAAAAQAAAAABAgAAAAEBAAAAAAAAAAAAAAAAAQICAQAA",
  "IygrLi4uLiokKi8mIx4eJiwmFxchKiwvLi4sIRUiJhoXHh4eIxcMDBcjIyopLCMXFxoXERcjHhQXEA4MFxwjJigmGiYiGCEiIiQiKCYjHhojJisuLiMXJxwgIhgYIicqJyQkJBojJigrJRcgGBYhGBYhICEjIh4eGhwjJSMjGxYWExYgExUTFiIcGh4XGh4jIyQjHBUFDBoJDA4cHhsbGw0QFBoeHh4eFAUFDQkHERoXFBQX",
  "BgYGBgYICAQEAwEBAQMDAwMGBgYGCgoGBgYEAwMDAwMDAwoTDw8LBgMEBAQGBgYEBgoKCgsTGBMEAgQCAwQGBAYEAwQKExUPDwsIBAIECAgGCwoEBAoLBgQIBgIBAQICAgICBggICAoWGBgVEw8KBAYICwsKCgoLCAsKBiEkIBghJCEYGBsgIBgbGyAGDxYTIiQgFRgbICAgISIiISAWExUiIBUWGBYTICEbFRYWFhgYFRYY",
  "IyYoIycuLS4uIiEhJCQiLSopIiEjJCMeHCguLi4uLCAYGCMsKiwsKRwiFxciJy4vLCcjICEiFygmIycqIyIiHB4jLi8uIxwYIiMcLi4sLCojHBgeKSMpLSwuHhckLCkuLismHhcUHCcsLCoqKi0kFxojHisuKyUlERwkKiwsKi4tLCojIyYiKy4rJSUcIyosKSkqKiwqLCQbIx0fKyslJRocFRsgIikkKSkkGBIbEh8lKCUl",
  "DggLDgsICx0SEhISGR0ZGRkZGR8ZCAwSCwgLHRkSEhISHRkZGRkZHx0MDhIOCAwZHRISEhkdHRkZEhkfHRISGRILEhkdEhISEh0ZEhISEh8dGRIdEgwSHR0SEh0fIx0ZEhISHx0ZGR0ZEhkdHR0bIiMnHx0dEhIfHxkdHRkSGR0fIiAiJCcfHRkeHR0fHR8fHRkZHSUjIiMiJCUfGSIlHx8dHx8dGR0fJCQjFxQfJiUfIiUf"
];
