import * as THREE from 'three';

// Construction plan, living elevations and tour points 03, 08, 12, 17, 21, 24.
// Coordinates use the existing apartment's axes: west is -x, balcony is +z.
export default function buildPublicFurnishings(ctx) {
  const { M, mat, box, soft, cylinder, sphere, ring, segment, bookStack, plant, rug } = ctx;
  const milk = mat('publicIvory', '#ede6da', { roughness: .53 });
  const amber = mat('publicSaddle', '#ac6041', { roughness: .75 });
  const walnut = mat('publicWalnut', '#764832');
  const smoky = mat('publicSmokedGlass', '#b5a393', {
    transparent: true, opacity: .58, roughness: .14, metalness: .13, depthWrite: false
  });
  const shade = M.dark, metal = M.brass;
  const product = {};
  // Record the location used to actually construct each component. All parts still
  // flow into the existing material batches rather than becoming separate draws.
  function item(zone, name, x, z, build) {
    (product[zone] ||= []).push({name, x, z});
    build(x, z);
  }
  function wallFrame(x,y,z,w,h,accent) {
    box(x,y,z,.035,h,w,M.woodDark);
    box(x-.022,y,z,.012,h-.031,w-.031,M.linen);
    box(x-.032,y+.045*h,z,.01,h*.58,w*.53,accent);
  }
  function shelfBooks(x,y,z,n) {
    const colors=[M.linen,M.taupe,M.sage,M.art,M.pink];
    for(let i=0;i<n;i++) {
      const h=.12+.035*((i*7)%4), zz=z+i*.045;
      box(x,y+h/2,zz,.126,h,.038,colors[i%colors.length]);
      box(x-.066,y+.055,zz,.008,.012,.026,M.white);
    }
  }
  function pull(x,y,z,len=.12) {
    for(const s of [-1,1]) segment([x,y,z+s*len/2],[x-.024,y,z+s*len/2],.007,metal);
    segment([x-.024,y,z-len/2],[x-.024,y,z+len/2],.008,metal);
  }
  // The closed leaf fits the actual opening on the short northern entry wall.
  item('玄关','深色入户门、独立门套、门把与门锁',10.83,1,(x,z)=>{
    for(const side of [-1,1]) box(x+side*.502,1.17,z,.042,2.20,.154,M.woodDark);
    box(x,2.250,z,1.036,.042,.154,M.woodDark);
    box(x,1.149,z+.010,.958,2.151,.069,shade);
    box(x+.34,1.06,z+.054,.045,.19,.017,M.metal);
    box(x+.286,1.085,z+.074,.142,.021,.033,M.metal);
  });
  item('玄关','高低鞋柜、换鞋软凳、鞋格与挂包位',11.63,1.86,(x,z)=>{
    box(x,1.37,z+.96,.48,2.60,.76,milk);
    for(const dz of [.77,1.14]) {
      box(x-.25,1.37,z+dz,.017,2.55,.35,M.cap);
      pull(x-.26,1.07,z+dz);
    }
    box(x+.17,1.26,z,.07,2.25,1.06,M.wood);
    box(x,2.31,z,.46,.71,1.1,milk);
    for(const dz of [-.45,0,.45]) {
      box(x,.25,z+dz,.47,.35,.04,milk);
      cylinder(x+.083,1.73,z+dz,.022,.022,.085,metal,8,0,Math.PI/2);
    }
    box(x,.105,z,.47,.07,1.03,M.paleWood);
    soft(x-.025,.475,z,.51,.12,1.04,M.taupe,.045);
    for(const dz of [-.30,-.12]) soft(x-.06,.171,z+dz,.24,.08,.09,M.woodDark,.024);
    soft(x+.06,1.34,z+.015,.115,.23,.235,amber,.031);
    segment([x+.06,1.43,z-.088],[x+.065,1.72,z],.012,walnut);
    segment([x+.065,1.72,z],[x+.06,1.43,z+.109],.012,walnut);
    const railStart=z-.43, railEnd=z+.20;
    segment([x+.05,.94,railStart],[x+.05,.94,railEnd],.029,walnut);
    for(const zz of [railStart,railEnd]) segment([x+.05,.94,zz],[x+.125,.90,zz],.013,M.metal);
  });

  item('餐厅','圆桌、六把金属扶手椅、点纹地毯与玻璃茶具',9,4.62,(x,z)=>{
    cylinder(x,.085,z,1.24,1.24,.029,M.rug,48);
    for(let ix=-5;ix<=5;ix++) for(let iz=-5;iz<=5;iz++){
      if(ix*ix+iz*iz>31)continue;
      box(x+ix*.204,.101,z+iz*.204,.025,.003,.055,M.woodDark,-.18);
    }
    cylinder(x,.48,z,.255,.32,.78,milk,28);
    cylinder(x,.884,z,.81,.80,.086,M.white,48);
    for(let i=0;i<6;i++){
      const a=i*Math.PI/3, cx=x+Math.sin(a)*1.02, cz=z+Math.cos(a)*1.02;
      const p=(dx,y,dz)=>[cx+dx*Math.cos(a)+dz*Math.sin(a),y,cz-dx*Math.sin(a)+dz*Math.cos(a)];
      const upholstery=i%3===1?M.sage:amber;
      for(const dx of [-.202,.202]) {
        for(const dz of [-.18,.18]) segment(p(dx,.09,dz),p(dx,.49,dz),.017,metal);
        segment(p(dx,.46,-.14),p(dx,.63,-.14),.012,metal);
        segment(p(dx,.63,-.14),p(dx,.65,.16),.014,metal);
        segment(p(dx,.49,.17),p(dx,.82,.19),.014,metal);
      }
      soft(cx,.50,cz,.50,.115,.46,upholstery,.053,a);
      const head=p(0,.81,.207);
      soft(...head,.49,.24,.080,upholstery,.038,a);
    }
    cylinder(x,.948,z,.221,.221,.035,M.woodDark,24);
    cylinder(x+.04,1.037,z,.064,.073,.147,smoky,16);
    cylinder(x+.04,1.129,z,.036,.04,.04,metal,14);
    segment([x+.103,1.078,z],[x+.145,1.100,z],.012,M.glass);
    for(const dz of [-.098,.091]){
      cylinder(x-.086,1.001,z+dz,.044,.032,.074,M.glass,12);
      cylinder(x-.086,.988,z+dz,.031,.029,.035,amber,12);
    }
  });
  item('餐厅','餐边柜、格栅玻璃展格、咖啡机与器皿',11.65,4.37,(x,z)=>{
    box(x,.495,z,.48,.83,2.18,milk);
    box(x-.015,.927,z,.53,.052,2.20,M.ceramic);
    for(let i=-2;i<=2;i++)box(x-.25,.52,z+i*.426,.017,.72,.401,M.cap);
    box(x+.198,1.38,z,.049,.88,2.12,M.paleWood);
    box(x,2.24,z,.46,.83,2.17,milk);
    for(let i=-2;i<=2;i++)box(x-.238,2.24,z+i*.427,.013,.81,.404,M.cap);
    box(x,1.67,z-.60,.38,.034,.80,M.paleWood);
    shelfBooks(x-.10,1.694,z-.90,7);
    for(let i=0;i<3;i++){
      cylinder(x-.073,1.744,z-.52+i*.099,.041,.047,.089,[M.sage,M.woodDark,M.ceramic][i],10);
    }
    soft(x-.038,1.22,z-.72,.24,.46,.27,shade,.03);
    box(x-.164,1.257,z-.72,.023,.15,.218,M.metal);
    box(x-.13,.992,z-.72,.177,.043,.261,M.metal);
    cylinder(x-.168,1.05,z-.72,.044,.036,.07,M.ceramic,12);
    soft(x-.012,1.082,z+.63,.28,.23,.31,M.sage,.045);
    pull(x-.155,1.08,z+.63);
    plant(x-.01,.954,z+.095,.335);
    const display=z+1.28;
    box(x+.194,1.42,display,.05,2.62,.38,M.paleWood);
    for(const yy of [.19,.61,1.03,1.45,1.87,2.27,2.67]) box(x,yy,display,.43,.025,.43,M.paleWood);
    for(const dz of [-.212,.212])box(x,1.42,display+dz,.43,2.54,.018,metal);
    box(x-.218,1.42,display,.012,2.49,.384,M.glass);
    for(const [i,yy] of [.63,1.05,1.47,1.89].entries()) cylinder(x,yy+.07,display,.043+i*.005,.047,.138,M.ceramic,12);
  });
  item('餐厅','家庭照片组合与开放陈列',8.25,3.31,(x,z)=>{
    for(const [dx,y,w,h,col] of [[-.38,1.72,.27,.36,M.pink],[-.06,1.94,.25,.31,M.wood],[.24,1.73,.28,.43,M.art],[-.35,1.32,.29,.28,M.sage],[.01,1.46,.33,.40,M.linen]]){
      box(x+dx,y,z,w+.028,h+.028,.028,M.woodDark);
      box(x+dx,y,z+.018,w,h,.012,M.white);
      box(x+dx,y,z+.029,w*.56,h*.53,.008,col);
    }
    const frameZ=z+.037;
    cylinder(x+.207,1.809,frameZ,.040,.040,.009,M.wood,12,Math.PI/2);
    cylinder(x-.380,1.776,frameZ,.054,.054,.009,M.woodDark,14,Math.PI/2);
    for(const [dx,dy] of [[-.08,.04],[-.03,.10],[.02,.04],[.07,.08]]) {
      segment([x+dx,1.42+dy,frameZ],[x+dx+.035,1.46-dy/4,frameZ],.004,M.woodDark);
    }
  });

  item('客厅','多人双面模块沙发与双向靠包',9.03,7.58,(x,z)=>{
    rug(x-.04,z,3.73,2.99,M.rug);
    for(const [dx,dz,w,d] of [[-.405,-.78,.78,.79],[-.405,.02,.78,.78],[-.405,.82,.78,.79],[.40,-.78,.78,.79],[.40,.02,.78,.78],[.40,.82,.78,.79],[.96,.82,.33,.79]]){
      soft(x+dx,.259,z+dz,w,.32,d,M.cushion,.067);
      soft(x+dx,.465,z+dz,w-.017,.21,d-.017,M.linen,.083);
    }
    for(const [dx,dz] of [[.02,-.78],[-.04,.12],[.05,.82]]) {
      soft(x+dx,.747,z+dz,.213,.51,.65,M.cushion,.082);
      const side=dz===.12?-1:1;
      soft(x+dx+side*.132,.735,z+dz+.045,.155,.395,.51,M.linen,.070,side*.06);
    }
    soft(x+.385,.703,z-.371,.71,.426,.212,M.linen,.076);
    soft(x-.36,.66,z+1.18,.66,.34,.165,M.linen,.058);
  });
  item('客厅','西侧悬浮电视柜与嵌入屏、茶玻茶几',6.48,7.75,(x,z)=>{
    box(x-.16,1.27,z,.21,2.30,2.59,M.paleWood);
    for(const dz of [-1.18,1.18]) box(x,1.62,z+dz,.38,1.77,.22,milk);
    box(x,2.33,z,.39,.49,2.60,milk);
    box(x-.009,1.56,z,.29,1.04,2.18,shade);
    box(x+.157,1.557,z-.111,.028,.857,1.68,M.screen);
    insetScreen(ctx,x+.176,1.557,z-.111);
    box(x+.025,1.33,z+.925,.29,.031,.32,M.wood);
    box(x+.025,1.72,z+.925,.29,.031,.32,M.wood);
    shelfBooks(x+.07,1.35,z+.815,4);
    for(let i=-1;i<=1;i++)box(x,.38,z+i*.88,.47,.34,.866,milk);
    box(x+.006,.571,z,.50,.043,2.68,M.cap);
    bookStack(x+.043,.61,z+.62,.17,.26);
    soft(7.52,.404,7.99,.67,.065,.99,smoky,.025,-.17);
    for(const [dx,dz] of [[-.20,-.33],[.21,.31]])cylinder(7.52+dx,.254,7.99+dz,.053,.064,.252,M.woodDark,12);
    bookStack(7.51,.461,7.86,.20,.26);
    cylinder(7.60,.485,8.24,.048,.041,.103,M.ceramic,12);
  });
  item('客厅','东墙白色立式钢琴、黑白键、三踏板与琴凳',11.64,8.32,(x,z)=>{
    soft(x,.736,z,.42,1.29,1.53,milk,.028);
    box(x-.216,.54,z,.028,.664,1.36,M.white);
    box(x-.215,1.115,z,.048,.42,1.48,M.white);
    box(x-.018,1.400,z,.48,.064,1.57,M.cap);
    box(x-.354,.822,z,.36,.098,1.51,milk);
    box(x-.348,.889,z,.314,.046,1.414,shade);
    // Standard 88-key keyboard, low A at the player's left (north).
    const whiteWidth=1.39/52, keyStart=z-.695;
    const blackPitchClasses=[1,3,6,8,10];
    let wi=0;
    for(let midi=21;midi<=108;midi++){
      if(blackPitchClasses.includes(midi%12))continue;
      const zz=keyStart+(wi+.5)*whiteWidth;
      box(x-.367,.921,zz,.278,.039,whiteWidth-.0019,M.white);
      if(midi<108 && blackPitchClasses.includes((midi+1)%12)) {
        // Raised black keys sit over the joint at the back of the white keys.
        box(x-.311,.957,zz+whiteWidth*.50,.155,.044,whiteWidth*.58,shade);
      }
      wi++;
    }
    for(const dz of [-.746,.746]){
      soft(x-.34,.874,z+dz,.34,.14,.063,milk,.017);
      cylinder(x-.463,.475,z+dz,.046,.040,.73,milk,14);
      box(x-.316,.121,z+dz,.39,.082,.102,milk);
    }
    box(x-.24,.143,z,.126,.089,.35,milk);
    for(const dz of [-.089,0,.089]) soft(x-.324,.115,z+dz,.176,.036,.049,metal,.012);
    box(x-.237,1.025,z,.135,.030,.65,M.paleWood);
    for(const dz of [-.138,.138]) {
      box(x-.231,1.143,z+dz,.024,.201,.267,M.linen);
      for(let i=0;i<4;i++)box(x-.246,1.080+i*.03,z+dz,.006,.003,.184,M.taupe);
    }
    const bx=x-.965;
    for(const dx of [-.134,.134])for(const dz of [-.272,.272])box(bx+dx,.281,z+dz,.042,.412,.042,milk);
    box(bx,.46,z,.33,.084,.644,milk);
    soft(bx,.53,z,.35,.073,.665,amber,.024);
  });
  item('客厅','荣誉矮柜、相框、日历、挂钟、唱片与绿植',11.71,6.49,(x,z)=>{
    for(const dz of [-.69,.69]) for(const dx of [-.15,.09])box(x+dx,.167,z+dz,.037,.176,.046,shade);
    soft(x-.018,.515,z,.447,.58,1.62,milk,.054);
    for(let i=0;i<10;i++) soft(x-.251,.51,z-.682+i*.152,.015,.388,.056,M.paleWood,.006);
    for(const yy of [1.26,1.61]) {
      box(x+.063,yy,z,.238,.035,1.41,M.paleWood);
      shelfBooks(x+.054,yy+.02,z-.49,3);
      sphere(x+.060,yy+.093,z+.37,.07,M.ceramic,1.3,.89,1);
    }
    cylinder(x+.159,1.93,z+.64,.207,.207,.019,shade,36,0,Math.PI/2);
    cylinder(x+.144,1.93,z+.64,.064,.064,.012,amber,24,0,Math.PI/2);
    wallFrame(x+.135,1.95,8.40,.43,.61,M.art);
    wallFrame(x+.13,1.65,7.86,.25,.28,M.pink);
    for(const dz of [-.085,.085])sphere(x+.09,1.778,7.86+dz,.009,metal);
    for(let row=0;row<4;row++)for(let col=0;col<6;col++)
      box(x+.089,1.708-row*.034,7.777+col*.032,.008,.008,.011,M.woodDark);
    // The framed line drawing beside the calendar and the open brass ornament
    // on the low cabinet both appear in P24 / J45.
    const line=[[.029,-.20],[-.05,-.11],[-.04,-.045],[-.085,-.052],[-.045,.015],[-.065,.074],[.009,.147],[.077,.090],[.058,.019],[.094,-.028],[.033,-.057],[.058,-.135]];
    for(let i=1;i<line.length;i++)segment([x+.086,1.95+line[i-1][1],8.40+line[i-1][0]],[x+.086,1.95+line[i][1],8.40+line[i][0]],.0046,M.woodDark);
    box(x-.04,.835,z+.225,.171,.037,.43,M.woodDark);
    for(const dz of [.105,.256])for(let i=0;i<16;i++){
      const a=i*Math.PI/8,b=(i+1)*Math.PI/8;
      segment([x-.04,.970+Math.sin(a)*.125,z+dz+Math.cos(a)*.125],[x-.04,.970+Math.sin(b)*.125,z+dz+Math.cos(b)*.125],.009,metal);
    }
    // Small analogue clock and standing globe on the music cabinet.
    cylinder(x-.04,1.53,8.12,.078,.078,.031,milk,20,0,Math.PI/2);
    box(x-.04,1.446,8.12,.050,.031,.097,metal);
    segment([x-.064,1.53,8.12],[x-.064,1.575,8.139],.004,shade);
    segment([x-.064,1.53,8.12],[x-.064,1.514,8.163],.005,shade);
    cylinder(x-.07,1.437,8.83,.064,.078,.023,M.wood);
    cylinder(x-.07,1.490,8.83,.012,.015,.086,metal);
    sphere(x-.07,1.601,8.83,.081,M.sage);
    cylinder(11.51,.244,7.49,.149,.129,.315,shade,18);
    for(let i=0;i<5;i++){
      const a=i*2.4,sx=11.51+Math.cos(a)*.155,sz=7.49+Math.sin(a)*.186,sy=1.21+(i%3)*.16;
      segment([11.51,.39,7.49],[sx,sy,sz],.012,M.woodDark);
      for(let j=0;j<7;j++){
        const b=a+j*Math.PI*2/7;
        const end=[sx+Math.cos(b)*.142,sy+.032+(j%3)*.033,sz+Math.sin(b)*.142];
        segment([sx,sy,sz],end,.006,M.leaves);
        sphere(...end,.071,M.leaves,1.32,.51,.89);
      }
    }
    for(let i=0;i<5;i++) {
      const a=i*2*Math.PI/5;
      sphere(11.875,1.85+Math.sin(a)*.062,8.94+Math.cos(a)*.062,.040,M.white,.42,1,1);
    }
    sphere(11.853,1.85,8.94,.032,metal,.5,1,1);
  });

  item('走廊','避让门洞的两道连续墙扶手与托座',5.62,5.84,()=>{
    // Door at x=5.28 on north wall; door at x=5.43 on south wall.
    // Low profile returns terminate before the trim and never span an opening.
    for(const [start,end,z,sign] of [[3.64,4.78,5.467,-1],[5.77,7.51,5.467,-1],[3.66,4.88,6.205,1],[5.94,6.12,6.205,1]]) {
      const length=end-start;
      box((start+end)/2,1.004,z+sign*.025,length,.113,.046,M.cap);
      box((start+end)/2,1.014,z,length-.025,.058,.035,walnut);
      for(const xx of [start+.043,end-.043])segment([xx,.984,z],[xx,.945,z+sign*.063],.014,M.metal);
    }
  });
  item('休闲阳台','带抽屉的榻榻米地台、踏步与阶沿暖光',9.07,10.28,(x,z)=>{
    const lo=6.36,hi=11.84;
    box(x,.229,z+.008,hi-lo,.319,1.930,M.paleWood);
    box(x,.395,z+.008,hi-lo,.035,1.930,milk);
    const openingCenter=9.055, openingWidth=4.79;
    box(openingCenter,.151,9.225,openingWidth,.161,.255,M.paleWood);
    box(openingCenter,.226,9.225,openingWidth,.033,.265,M.cap);
    box(openingCenter,.205,9.088,openingWidth-.09,.016,.008,M.glow);
    for(let i=0;i<9;i++){
      const xx=lo+(i+.5)*(hi-lo)/9;
      box(xx,.303,9.307,(hi-lo)/9-.018,.131,.015,milk);
      box(xx,.348,9.297,.122,.009,.008,M.woodDark);
    }
    box(x,.373,9.301,hi-lo-.1,.018,.009,M.glow);
    // Very fine transverse grain lines preserve the calm wide sill from the panorama.
    for(let i=1;i<9;i++)box(lo+i*(hi-lo)/9,.414,z+.01,.006,.0015,1.84,M.floor);
  });
  item('休闲阳台','叠放滚筒洗烘、洗护台盆、龙头和上下柜',6.73,10.05,(x,z)=>{
    const base=.414;
    box(x-.312,1.57,z,.057,2.30,.80,milk);
    for(const dz of [-.388,.388])box(x,1.57,z+dz,.65,2.30,.042,milk);
    for(let level=0;level<2;level++){
      const y=base+.397+level*.813;
      soft(x+.001,y,z,.619,.784,.710,milk,.031);
      const doorY=y-.038;
      cylinder(x+.317,doorY,z,.263,.263,.049,shade,32,0,Math.PI/2);
      cylinder(x+.349,doorY,z,.234,.234,.029,M.metal,32,0,Math.PI/2);
      cylinder(x+.367,doorY,z,.195,.195,.018,M.screen,32,0,Math.PI/2);
      cylinder(x+.379,doorY+.017,z+.013,.135,.135,.005,smoky,24,0,Math.PI/2);
      box(x+.315,y+.297,z,.020,.111,.623,M.cap);
      cylinder(x+.332,y+.301,z-.147,.041,.041,.014,M.metal,14,0,Math.PI/2);
      box(x+.331,y+.296,z+.152,.012,.045,.133,shade);
    }
    box(x,base+1.635,z,.67,.035,.798,M.paleWood);
    box(x,base+1.955,z,.62,.58,.755,M.cap);
    const zz=z+.815;
    soft(x,base+.403,zz,.56,.79,.801,milk,.025);
    box(x,base+.820,zz,.605,.052,.819,M.white);
    soft(x+.026,base+.85,zz,.366,.023,.436,M.taupe,.007);
    soft(x+.026,base+.859,zz,.308,.013,.372,M.ceramic,.004);
    cylinder(x-.179,base+.955,zz+.09,.014,.015,.203,M.metal,10);
    segment([x-.179,base+1.047,zz+.09],[x-.034,base+1.047,zz+.09],.014,M.metal);
    cylinder(x-.015,base+.921,zz+.326,.041,.045,.14,M.sage,10);
    cylinder(x-.015,base+1.003,zz+.326,.018,.018,.028,M.ceramic,8);
  });
  item('休闲阳台','屋形玩具柜、分格抽盒与游戏地台',11.63,10.30,(x,z)=>{
    box(x+.205,.915,z,.04,.98,1.38,M.cap);
    for(const dz of [-.69,-.24,.24,.69])box(x,.863,z+dz,.418,.896,.033,milk);
    for(const y of [.452,.738,1.022,1.294])box(x,y,z,.450,.034,1.415,M.paleWood);
    for(let i=-1;i<=1;i++)for(let j=0;j<2;j++){
      const yy=.489+j*.29,zz=z+i*.462;
      box(x-.016,yy+.079,zz,.348,.153,.391,[M.linen,M.pink,M.cushion][(i+1+j)%3]);
      box(x-.199,yy+.135,zz,.012,.018,.072,M.woodDark);
    }
    const gable=z-.405, peak=1.62;
    for(const dx of [-.21,.21])for(const dz of [-.275,.275])segment([x+dx,1.312,gable+dz],[x+dx,peak,gable],.024,milk);
    segment([x-.21,peak,gable],[x+.21,peak,gable],.023,milk);
    const slope=Math.atan2(peak-1.312,.275);
    const roof=new THREE.BoxGeometry(.44,.035,Math.hypot(peak-1.312,.275));
    for(const side of [-1,1])ctx.add(roof,M.cap,x,1.466,gable+side*.138,side*slope);
    roof.dispose();
    for(const [dz,r,m] of [[-.40,.073,M.wood],[-.1,.063,M.sage],[.30,.085,M.pink]]) {
      box(x-.02,1.371,z+dz,r*1.62,r*1.61,r*1.52,m);
    }
    // Blue-green selvage flanks the existing cream fabric at the window edges.
    for(const xx of [6.84,11.41]) box(xx,1.61,11.178,.088,2.31,.037,M.sage);
  });
  return product;
}

// A colour sample of the television itself from the supplied video at 00:32.
// Each character indexes one sRGB colour; one static vertex-colour batch works
// offline and in node-based model checks, with no separate image decode.
const screenAlphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const screenPalette='dfdee0dedde1dfdddedddee0dcdddfdfdbdedbdbddd9d7d9d4d1d4d5cbd4d5c4cfcdcbd0cac3c9d0bfc9cebac8cabdc6c2bdc3d2b7cad0b8c8d2b6c9d0b6cbd0b6c9d0b6c7cfb7c8d1b5c8cbb8c6c3b8c0c4b4bec3aebab9b3b9b8afb5b8acb4b1abb3b9a8b4b3a7b0b2a8b1afa8afaea6aeb3a4adada4abb19faaad9ea8a9a6ababa4aba99fa6aa9ca9a99b9ba49aa0a8969fa2969ca49199a091949d91959790959a8c91938b9099868f93868b8e84888c7e83897a8080757a7b6d716e5e61';
const screenSamples=[
  'JKOOJJJJIIILLQQKJJJJJJJKMPQJJJIIIILMMQQJJJHLLQQddggQLLLLL',
  'POXSSSWWWWWWWWSRRRRRRVSSXZOOOZZZZOOZZZOOOOPgqqqqqqqqqqqqq',
  'OXXVVRVVVVVVVVRRRRRRTTRRTTTTTTTYTTTTTTVVSSOfqqqqqqqqqqqqq',
  'XXVTTTTVVVVVVVVTURRRVWRRRVTRVVXXXXVVVXXXXXOhrllrrrrllrlrr',
  'VVTTTTTVVVVVVVVUUUURWWSSOSSROOOOOXVVVXXXOOZhrlllrrrlkllrr',
  'VVTTTTTVVVVVVVVVVUUSKKKKKKKKKKKKKKKVVXXWZZZfnlllnrrlkkllr',
  'WWWWWYYYYVVVVVVUUUUONKKKNNOOKKKKNKKRSXXZZZZenllllrrnkkkll',
  'WZWZWWWYYRSWYYYWWXXWOZciw284mZSWWWSRSSXZZZZbfklnnrrnkkkkk',
  'chwoccWWWSXZRWKSWSSZh6+++//++wPNPOOOOOOOOOOaflnllsvvnkkkj',
  'my77zwpcbcbZZSZbZbZc4+988+///8aKKNPZZZNNNNNPademvv56xkkkk',
  'ow54yuwht4wo2y2457ppz2zy6++++8eNe05554phfeimn03p11250rlkk',
  'wy7852ohy75h44w6886y5427528565nai99++5niinxxx9+ss1225vsrj',
  'ppwz2whh425iv2p5535zyyuppu72z2ubp8887vdbciv0393nfehiviskg',
  'hxy47sx0n325xxedcccefmzyuz6zzz0dp++95viiifiv17xibbbciiske',
  'l326+258s68+8vaNNNNNPboyyuuuu26ps+/+3nefebacdfiiccctxtjgj',
  'j048963516857raPNNPfpy24uuuuuz82v89600ssimv793ohcchy7vlgr',
  'QdimiiffirsjsebPPNbsx0xuuuuuuz8800nsnsvvx79++9vhccht0pljk',
  'MPMNPbbbebPPPQQPKKdvxsspsspouu56uxxdbabn1++0tnihchcmwtnkj',
  'Qgjsz527++6vvvsrQMflpppsvpommuuzxxvaNPMd093iftxmchchtwjjj',
  'Mdrs02z799751vvrbQjlnppptpmhpuz42zycPPKMd30sv31wtwmmttnlk',
  'Qkssvyyz785333vsdaglnnoptttmy2787zpffeadkvsllkssfwoppmhjj',
  'Qlvvvyzw2633333vdaggjloptttt27++8puz2undQeqknldPcypwpihij',
  'Magffnpopv016730jjvvttttwttx7+//50uz2zx397sddksv0501sijii',
  'IJJMPaaaddddinnnehtxx0110026+///5wmz2z07/+vefglll1ssrggji',
  'JJJLLMNNNNNNKKNNOZam01567658///+5xuzzuz131kadglkgsgrgdjjj',
  'IJIIILLLKKNNNKKPZZZhsx3686wpy57995snsssgdaaaaddgdadqqgggg',
  'FGGEEEEBBFGGHHGGGGEGHIMv9+zzwwz0fKIHHFHHHHFHHHILMMMgQMLII',
  'ABBEEEDAAABBBBABCCCCEHMx995zxz2udIFFFFFFFFFFFBEHHLLQQHHHH',
  'AEBDDDDBDDBBBAAACCACEHIgvv28//6vdHFCACCCCCCCBBBEEGHHGGGHH',
  'DEEDDDDBBBAABBAABCCCGGGIagfv82eMHCFGEECCACCCBBBBBBBDDEEGE',
  'DEEBDDBBAAAABBAADEGIIIIILLPaaPJIIIIHHGGEEEEEEBBBBBBDDDDDE'
];

function insetScreen({add, mat}, x, y, z) {
  const colors=screenPalette.match(/.{6}/g).map(hex=>new THREE.Color('#'+hex));
  const width=screenSamples[0].length, height=screenSamples.length;
  const positions=[], rgb=[], normals=[], indices=[];
  for(let row=0;row<height;row++)for(let col=0;col<width;col++) {
    positions.push(x,y+(.5-row/(height-1))*.800,z+(.5-col/(width-1))*1.610);
    normals.push(1,0,0);
    const swatch=colors[screenAlphabet.indexOf(screenSamples[row][col])];
    rgb.push(swatch.r,swatch.g,swatch.b);
    if(row+1<height && col+1<width) {
      const i=row*width+col;
      indices.push(i,i+width,i+1,i+1,i+width,i+width+1);
    }
  }
  const panel=new THREE.BufferGeometry();
  panel.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  panel.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
  panel.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
  panel.setIndex(indices);
  add(panel, mat('livingTVFrame','#ffffff',{vertexColors:true,roughness:.75}));
  panel.dispose();
}
