import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {createApartment} from './apartment.js';
import {createBus} from './bus.js';
import {createBusRoute} from './bus-route.js';
import {createNature,createPetals} from './nature.js';
import {createStreet} from './street.js';
import {initTicket} from './ticket.js';
import {createMusic} from './music.js';
import {mountMusicControls} from './music-controls.js';
import {createCeilingVisibility,importedCeilings} from './ceiling-visibility.js';
import {referenceUrl,ceilingReferenceUrl} from './assets.js';
import roamRoomUrl from './reference/roam-room.webp';
import floorPlanUrl from './reference/floor-plan.webp';
import ceilingDrawingUrl from './reference/ceiling-drawing.webp';
import {sakuraPosters as pages} from './sakura-posters.js';
import {t,mountLanguageSwitcher,registerLocaleRefresh,refreshLocale,posterText} from './i18n.js';
import './style.css';
import './poster-reading.css';

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const host=$('#scene-host');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const isMobile=()=>innerWidth<720;
function overviewEye() {
  return matchMedia('(max-width: 760px) and (orientation: portrait)').matches
    ? [3.6,19.0,31.8] : [4.2,13.8,33];
}
const overviewCenter = new THREE.Vector3(0, 3, -.1);
const framingPoints = [];
const cameraRight = new THREE.Vector3(), cameraUp = new THREE.Vector3();
let frameWidth = 1, frameHeight = 1;
let scene,renderer,camera,controls,apartment,bus,nature,petals,street,loadedModel=null;
const tourBaseSpeed=.23;
let tourMultiplier=2;
let topVisibility;
let busRoute;
let lastTrafficTarget = null;
let trafficRunning = false;
const roomHull = new THREE.Box3();
const roomMeshes = [];
const activePointers=new Set();
const movementKeys=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown']);
let activeMode='day',view='overview',cameraTween=null,lightTween=null,autoBeforeModal=false,modalCount=0,posterIndex=0,posterTimer=0,now=0,pausedPetals=reduced,lastFrame=0;
const raycaster=new THREE.Raycaster(),mouse=new THREE.Vector2(),hitList=[];
const up=new THREE.Vector3(0,1,0),clock=new THREE.Clock();
const lightPresets={
  day:{sun:'#fff0dc',hemi:'#f7ebec',ground:'#b9a29d',intensity:3.6,ambient:1.8,exposure:1.19,night:0,pos:[-10,20,14]},
  sunset:{sun:'#ffcba6',hemi:'#b6abd2',ground:'#927e93',intensity:3.1,ambient:1.35,exposure:1.1,night:.16,pos:[-18,10,5]},
  night:{sun:'#b4bddf',hemi:'#b6afcf',ground:'#6a5c72',intensity:.7,ambient:.95,exposure:1.22,night:1,pos:[-6,15,-4]}
};
let sun,hemi,fill,ceilingLight,shadowPlane;
function toast(text){const e=$('#toast');e.textContent=text;e.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove('show'),2800);}
function status(text){$('#scene-status').textContent=text;}
function shadowUpdate(){if(renderer)renderer.shadowMap.needsUpdate=true;}
function clearGesture(){activePointers.clear();}
function cancelCameraTween(){cameraTween=null;}
function bindCeilings(){topVisibility.bind(loadedModel?importedCeilings(loadedModel):[apartment.ceiling,apartment.edgeCeiling]);}
function pauseForModal(){clearGesture();if(modalCount++===0){autoBeforeModal=controls.autoRotate;controls.autoRotate=false;controls.enabled=false;}}
function resumeFromModal(){modalCount=Math.max(0,modalCount-1);if(modalCount===0){controls.enabled=true;controls.autoRotate=autoBeforeModal;}}

try{
  renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,isMobile()?1.5:1.6));
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=lightPresets.day.exposure;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
  renderer.setClearColor(0x000000,0);renderer.domElement.setAttribute('aria-label',t('experience'));renderer.domElement.setAttribute('tabindex','0');
  host.prepend(renderer.domElement);scene=new THREE.Scene();
  camera=new THREE.OrthographicCamera(-15,15,12,-12,.1,150);
  camera.position.fromArray(overviewEye());controls=new OrbitControls(camera,renderer.domElement);controls.target.copy(overviewCenter);
  controls.enableDamping=true;controls.dampingFactor=.065;controls.minZoom=.5;controls.maxZoom=3.5;controls.minPolarAngle=.03;controls.maxPolarAngle=Math.PI*.487;controls.rotateSpeed=.45;controls.panSpeed=.7;controls.zoomSpeed=.75;controls.autoRotateSpeed=tourBaseSpeed*tourMultiplier;controls.listenToKeyEvents(renderer.domElement);controls.update();
  sun=new THREE.DirectionalLight(lightPresets.day.sun,3.6);sun.position.set(...lightPresets.day.pos);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-19;sun.shadow.camera.right=19;sun.shadow.camera.top=19;sun.shadow.camera.bottom=-19;sun.shadow.camera.near=.2;sun.shadow.camera.far=68;sun.shadow.bias=-.0003;sun.shadow.normalBias=.035;sun.shadow.radius=3;scene.add(sun);
  hemi=new THREE.HemisphereLight(lightPresets.day.hemi,lightPresets.day.ground,1.8);scene.add(hemi);
  fill=new THREE.DirectionalLight('#f2e1e2',.7);fill.position.set(10,8,-12);scene.add(fill);
  ceilingLight=new THREE.DirectionalLight('#fff0db',2.7);ceilingLight.position.set(-8,-14,12);ceilingLight.visible=false;ceilingLight.castShadow=true;ceilingLight.shadow.mapSize.set(1024,1024);Object.assign(ceilingLight.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:60});ceilingLight.shadow.bias=-.0003;ceilingLight.shadow.normalBias=.015;scene.add(ceilingLight);
  apartment=createApartment();apartment.group.position.set(-6,.22,-7.4);scene.add(apartment.group);
  topVisibility=createCeilingVisibility(shadowUpdate);bindCeilings();
  street=createStreet(pages);scene.add(street.group);hitList.push(street.poster);if(street.sculptureHit)hitList.push(street.sculptureHit);
  bus=createBus();
  busRoute=createBusRoute(bus);
  scene.add(busRoute.group);
  hitList.push(busRoute.hitTarget);
  roomHull.setFromObject(apartment.group);
  nature=createNature();scene.add(nature.group);hitList.push(...nature.hitTargets);
  petals=createPetals(nature.petalSources);scene.add(petals.group);petals.setEnabled(!pausedPetals);
  // Soft, baked contact vignette below the physical wooden base.
  const shadowCanvas=document.createElement('canvas');shadowCanvas.width=256;shadowCanvas.height=256;const sctx=shadowCanvas.getContext('2d'),gradient=sctx.createRadialGradient(128,128,35,128,128,128);gradient.addColorStop(0,'rgba(62,43,66,.26)');gradient.addColorStop(.65,'rgba(62,43,66,.19)');gradient.addColorStop(1,'rgba(62,43,66,0)');sctx.fillStyle=gradient;sctx.fillRect(0,0,256,256);
  shadowPlane=new THREE.Mesh(new THREE.PlaneGeometry(33,31),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false}));shadowPlane.rotation.x=-Math.PI/2;shadowPlane.position.set(0,-.28,-.1);scene.add(shadowPlane);
  measureOverview();
  controls.addEventListener('change', fitProjection);
  $('#loading').hidden=true;shadowUpdate();resize();buildLabels();animate();
  status(t('statusDefault'));
}catch(error){
  console.error(error);$('#loading').innerHTML=`<p>${t('errorStart')}</p><small>${t('errorStartDetail')}</small>`;throw error;
}

let musicPanel;
let flowerEcho = null;
const music = createMusic({
  onChange(state) {
    musicPanel?.render(state);
    if (!state.playing || state.muted || state.volume === 0) flowerEcho = null;
  },
  onBeat(cue) {
    musicPanel?.pulse(cue);
    if (reduced) return;
    if (cue.kind === 'petals' && flowerEcho && performance.now() < flowerEcho.until && petals.group.visible && !pausedPetals && !modalCount) {
      petals.burst(flowerEcho.point, 16);
      flowerEcho = null;
    }
    if (cue.kind === 'tear' || cue.kind === 'ticket') {
      const paper = document.querySelector('.flower-letter:not([hidden]) ' + (cue.kind === 'tear' ? '.ticket-main' : '.letter-envelope'));
      paper?.animate([{filter:'brightness(1.07)'},{filter:'brightness(1)'}], {duration:180});
    }
  }
});
musicPanel = mountMusicControls(music);
// Browsers may reject unmuted autoplay until the first user gesture. Retry
// inside that gesture while keeping all existing beat cues and controls.
function startMusicFromGesture(event) {
  if (event.target?.closest?.('#music-play,#music-mute,#music-volume,#music-settings')) return;
  music.ensureStarted?.({fromGesture:true});
}
document.addEventListener('pointerdown', startMusicFromGesture, {capture:true, passive:true});
document.addEventListener('touchstart', startMusicFromGesture, {capture:true, passive:true});
document.addEventListener('keydown', startMusicFromGesture, {capture:true, passive:true});
const ticket=initTicket({onOpen:()=>{pauseForModal();music.cue('ticket');},onClose:resumeFromModal,onCue:kind=>music.cue(kind)});
$('#ticket-open').addEventListener('click',ticket.open);
mountLanguageSwitcher();
$('#reference-image').src=referenceUrl;
$('#roam-room-image').src=roamRoomUrl;
$('#floor-plan-image').src=floorPlanUrl;
$('#ceiling-drawing').addEventListener('toggle',function(){
  if(!this.open || $('#ceiling-drawing-image').hasAttribute('src'))return;
  $('#ceiling-drawing-image').src=ceilingDrawingUrl;
  $('#save-ceiling-drawing').href=ceilingDrawingUrl;
});
$('#poster-image').src=pages[0].url;
// Measure the fixed base and canopy once. Tiling the canopy avoids fitting an
// empty bounding-box corner above the front road when the camera is near level.
function measureOverview() {
  const addCorners = bounds => {
    for (const x of [bounds.min.x, bounds.max.x])
      for (const y of [bounds.min.y, bounds.max.y])
        for (const z of [bounds.min.z, bounds.max.z])
          framingPoints.push(new THREE.Vector3(x,y,z).sub(overviewCenter));
  };
  const base = new THREE.Box3().setFromObject(street.plinth || street.group);
  // The same double-decker can occupy any edge. Reserve its upper deck even
  // when it is currently on the nearer side of a steep overhead view.
  bus.group.updateWorldMatrix(true,false);
  base.max.y = Math.max(base.max.y, new THREE.Box3().setFromObject(bus.group).max.y);
  addCorners(base);
  const cells = new Map(), transform = new THREE.Matrix4(), point = new THREE.Vector3();
  const blossoms = nature.flowers;
  blossoms.updateWorldMatrix(true,false);
  for (let i=0; i<blossoms.count; i++) {
    blossoms.getMatrixAt(i,transform);
    point.setFromMatrixPosition(transform).applyMatrix4(blossoms.matrixWorld);
    const key = Math.floor(point.x/3)+','+Math.floor(point.z/3);
    if (!cells.has(key)) cells.set(key,new THREE.Box3());
    cells.get(key).expandByPoint(point);
  }
  for (const cell of cells.values()) addCorners(cell.expandByScalar(.13));
}
function fitProjection() {
  const aspect = frameWidth/frameHeight;
  let halfWidth = isMobile() ? 12 : Math.max(13.2,aspect*9.4);
  let centerY = 0;
  if (view === 'overview' && framingPoints.length) {
    camera.updateMatrixWorld();
    cameraRight.setFromMatrixColumn(camera.matrixWorld,0);
    cameraUp.setFromMatrixColumn(camera.matrixWorld,1);
    let horizontal=0, low=Infinity, high=-Infinity;
    for (const point of framingPoints) {
      horizontal = Math.max(horizontal,Math.abs(point.dot(cameraRight)));
      const y = point.dot(cameraUp);
      low=Math.min(low,y); high=Math.max(high,y);
    }
    // A fixed screen-space margin protects the road at every heading, without
    // overriding the user's chosen zoom or pan.
    const gutterX = Math.min(56,Math.max(14,frameWidth*.035));
    const gutterY = Math.min(42,Math.max(12,frameHeight*.045));
    const usableWidth = Math.max(1,frameWidth-2*gutterX);
    const usableHeight = Math.max(1,frameHeight-2*gutterY);
    halfWidth = Math.max(horizontal*frameWidth/usableWidth,
                         .5*(high-low)*frameWidth/usableHeight);
    centerY = (high+low)/2;
  }
  camera.left=-halfWidth; camera.right=halfWidth;
  camera.top=centerY+halfWidth/aspect; camera.bottom=centerY-halfWidth/aspect;
  camera.updateProjectionMatrix();
}
function resize() {
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;
  frameWidth=w; frameHeight=h;
  renderer.setSize(w,h);
  fitProjection();
}
new ResizeObserver(resize).observe(host);
function tweenCamera(position,target,zoom=1,duration=1.65){
  cameraTween={from:camera.position.clone(),to:new THREE.Vector3(...position),fromTarget:controls.target.clone(),toTarget:new THREE.Vector3(...target),fromZoom:camera.zoom,toZoom:zoom,start:now,duration:reduced?.05:duration};
}
function preset(v){
  music.cue('view');
  clearGesture();
  view=v;$$('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===v);b.setAttribute('aria-pressed',b.dataset.view===v);});
  const ceilingMode=v==='ceiling';
  $('#reference-image').src=ceilingMode?ceilingReferenceUrl:referenceUrl;
  $('#reference-image').alt=ceilingMode?'酷家乐原方案顶面视图，可与下方天花布置图对照':'用户提供的酷家乐住宅俯视截图';
  $('#view-name').textContent=v==='plan'?t('plan'):ceilingMode?t('viewCeiling'):v==='station'?t('viewStation'):t('captionOverview');
  nature.group.visible=v!=='plan'&&!ceilingMode;petals.group.visible=v!=='plan'&&!ceilingMode;
  street.group.visible=!ceilingMode;bus.group.visible=!ceilingMode;shadowPlane.visible=!ceilingMode;ceilingLight.visible=ceilingMode;controls.maxPolarAngle=ceilingMode?Math.PI-.03:Math.PI*.487;
  apartment.group.children.forEach(child=>child.visible=ceilingMode?(child===apartment.ceiling||child===apartment.edgeCeiling||child===apartment.pendantLights):true);
  if(!ceilingMode)apartment.setCutaway(v==='plan');
  $('#room-labels').hidden=v!=='plan'||!!loadedModel;
  if(v==='plan')tweenCamera([0,31,3],[0,0,-1.6],1.2);else if(ceilingMode)tweenCamera([7,-20,23],[0,2.8,-1.7],1.35);else if(v==='station')tweenCamera([9.4,7.3,28],[0,2.1,5.4],1.2);else tweenCamera(overviewEye(),overviewCenter.toArray(),1);
  shadowUpdate();status(v==='plan'?t('statusPlan'):ceilingMode?t('statusCeiling'):v==='station'?t('statusStation'):t('statusDefault'));
  if(ceilingMode)toast(loadedModel?t('ceilingToastImported'):t('ceilingToastDefault'));
}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>preset(b.dataset.view)));
$('#reset-view').addEventListener('click',()=>preset('overview'));
function stepZoom(factor){music.cue('zoom');cancelCameraTween();camera.zoom=THREE.MathUtils.clamp(camera.zoom*factor,.5,3.5);camera.updateProjectionMatrix();}
$('#zoom-in').addEventListener('click',()=>stepZoom(1.18));
$('#zoom-out').addEventListener('click',()=>stepZoom(1/1.18));
const tourSpeedLabel=$('#tour-speed-label');
const tourSpeedMenu=$('#tour-speed-menu');
const tourSpeedTrigger=$('#tour-speed-trigger');
const tourSpeedOptions=$$('[data-tour-speed]');
function formatTourSpeed(value){return value===0?'0×':`${Number.isInteger(value)?value:value.toFixed(1)}×`;}
function renderTourSpeed(){
  const label=formatTourSpeed(tourMultiplier);
  tourSpeedLabel.textContent=label;
  tourSpeedTrigger.title=`${t('tourSpeed')} ${label}`;
  tourSpeedOptions.forEach(option=>option.setAttribute('aria-checked',String(Number(option.dataset.tourSpeed)===tourMultiplier)));
  $('#tour-toggle').setAttribute('aria-pressed',String(controls.autoRotate));
  $('#tour-toggle').classList.toggle('active',controls.autoRotate);
}
function setTourSpeed(value,announce=true){
  const speed=Number(value);
  if(!Number.isFinite(speed)||speed<0)return;
  tourMultiplier=speed;
  controls.autoRotateSpeed=tourBaseSpeed*speed;
  controls.autoRotate=speed>0;
  renderTourSpeed();
  if(announce){music.cue('view');toast(speed===0?t('tourPaused'):t('tourSpeedValue',{speed:formatTourSpeed(speed)}));}
}
renderTourSpeed();
$('#tour-toggle').addEventListener('click',()=>{
  if(tourMultiplier===0){setTourSpeed(1.5);return;}
  controls.autoRotate=!controls.autoRotate;renderTourSpeed();music.cue('view');toast(controls.autoRotate?t('tourStarted',{speed:formatTourSpeed(tourMultiplier)}):t('tourStopped'));
});
tourSpeedTrigger.addEventListener('click',event=>{event.stopPropagation();const open=tourSpeedMenu.hidden;tourSpeedMenu.hidden=!open;tourSpeedTrigger.setAttribute('aria-expanded',String(open));});
tourSpeedOptions.forEach(option=>option.addEventListener('click',()=>{setTourSpeed(option.dataset.tourSpeed);tourSpeedMenu.hidden=true;tourSpeedTrigger.setAttribute('aria-expanded','false');}));
document.addEventListener('pointerdown',event=>{
  if(tourSpeedMenu.hidden||event.target.closest?.('.tour-control'))return;
  tourSpeedMenu.hidden=true;tourSpeedTrigger.setAttribute('aria-expanded','false');
},{capture:true});
$('#petals-toggle').setAttribute('aria-pressed',!pausedPetals);
$('#petals-toggle').addEventListener('click',()=>{pausedPetals=!pausedPetals;petals.setEnabled(!pausedPetals);$('#petals-toggle').setAttribute('aria-pressed',!pausedPetals);$('#petals-toggle').classList.toggle('active',!pausedPetals);toast(pausedPetals?t('petalsPaused'):t('petalsPlaying'));});
// Track active scene touches for gesture recognition and music accents.
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!controls.enabled||modalCount||!(e.pointerType==='touch'||e.button<=2))return;
  activePointers.add(e.pointerId);
},{capture:true});
function pointerFinished(e){
  activePointers.delete(e.pointerId);
}
window.addEventListener('pointerup',pointerFinished,{capture:true});
window.addEventListener('pointercancel',pointerFinished,{capture:true});
renderer.domElement.addEventListener('lostpointercapture',pointerFinished);
controls.addEventListener('start',()=>{cancelCameraTween();$('#tooltip').hidden=true;});
renderer.domElement.addEventListener('wheel', event => {
  if (event.deltaY && controls.enabled && !modalCount) music.cue('scroll');
}, {passive:true});
renderer.domElement.addEventListener('pointermove', event => {
  if (!activePointers.has(event.pointerId) || !controls.enabled || modalCount) return;
  if (down && Math.hypot(event.clientX-down.x,event.clientY-down.y) > 7) {
    music.cue(activePointers.size > 1 ? 'zoom' : 'drag');
  }
});
renderer.domElement.addEventListener('keydown',e=>{
  if(!controls.enabled||modalCount||!movementKeys.has(e.key))return;
  cancelCameraTween();
},{capture:true});
window.addEventListener('blur',clearGesture);
window.addEventListener('pagehide',clearGesture);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearGesture();});
$('#fullscreen').addEventListener('click',async()=>{
  if(!document.fullscreenElement){document.body.classList.add('display-mode');try{await document.documentElement.requestFullscreen();}catch{toast(t('fullscreenFallback'));}}
  else{await document.exitFullscreen();document.body.classList.remove('display-mode');}resize();
});
document.addEventListener('fullscreenchange',()=>{document.body.classList.toggle('display-mode',!!document.fullscreenElement);$('#fullscreen').setAttribute('aria-pressed',!!document.fullscreenElement);resize();});
function setMode(mode){
  if (activeMode !== mode) music.cue('mode');
  activeMode=mode;document.body.dataset.light=mode;
  $$('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',b.dataset.mode===mode);});
  const dest=lightPresets[mode];lightTween={start:now,duration:reduced?.05:2.4,from:{sun:sun.color.clone(),hemi:hemi.color.clone(),ground:hemi.groundColor.clone(),intensity:sun.intensity,ambient:hemi.intensity,exposure:renderer.toneMappingExposure,pos:sun.position.clone(),night:street.group.userData.night||0},to:dest};
}
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
function modalOpen(id){const panel=$(id);panel.hidden=false;panel.dataset.opener=document.activeElement?.id||'';pauseForModal();panel.querySelector('button')?.focus();if(id==='#help-panel')$('#help').setAttribute('aria-expanded','true');}
function modalClose(id){const panel=$(id);if(panel.hidden)return;panel.hidden=true;resumeFromModal();document.getElementById(panel.dataset.opener)?.focus();if(id==='#help-panel')$('#help').setAttribute('aria-expanded','false');}
$('#about-open').addEventListener('click',()=>modalOpen('#about-panel'));
$('#about-close').addEventListener('click',()=>modalClose('#about-panel'));
$('#help').addEventListener('click',()=>modalOpen('#help-panel'));
$('#help-close').addEventListener('click',()=>modalClose('#help-panel'));
let posterSavedView=null, readerPage=-1, readerRevision=0, readerFade=null;
const posterPanel=$('#poster-panel');
function fitPoster(detail) {
  posterPanel.querySelector('.poster-dialog').classList.toggle('is-detail',detail);
  $('#poster-zoom').setAttribute('aria-pressed',String(detail));
  $('#poster-zoom').textContent=detail?t('posterFit'):t('posterZoom');
  $('#poster-viewport').scrollTo(0,0);
}
$('#poster-zoom').addEventListener('click',()=>fitPoster($('#poster-zoom').getAttribute('aria-pressed')!=='true'));
function renderPoster() {
  const item=pages[posterIndex], image=$('#poster-image');
  const translated=posterText(posterIndex);
  const changed=readerPage!==posterIndex;
  if(changed){
    const revision=++readerRevision;
    readerPage=posterIndex;
    readerFade?.cancel();readerFade=null;
    image.src=item.url;image.alt=translated.title;
    if(!reduced && !posterPanel.dataset.flight){
      const fade=image.animate([{opacity:.35},{opacity:1}],{duration:380,easing:'ease-in-out'});
      readerFade=fade;fade.onfinish=()=>{if(readerFade===fade){fade.cancel();readerFade=null;}};
    }
    $('#poster-viewport').scrollTo(0,0);
  }
  $('#poster-title').textContent=translated.title;$('#poster-copy').textContent=translated.copy;
  $('#poster-page').textContent=String(posterIndex+1).padStart(2,'0')+' / '+String(pages.length).padStart(2,'0');
  street.setPosterPage(posterIndex,reduced);
}
registerLocaleRefresh(() => {
  renderer?.domElement.setAttribute('aria-label',t('experience'));
  $('#scene-host')?.setAttribute('aria-label',t('sceneHost'));
  $('#room-labels')?.setAttribute('aria-label',t('rooms'));
  $('#view-name').textContent=view==='plan'?t('plan'):view==='ceiling'?t('viewCeiling'):view==='station'?t('viewStation'):t('captionOverview');
  $('#model-note').textContent=t(loadedModel?'modelImported':'modelNote');
  $('#poster-zoom').textContent=$('#poster-zoom').getAttribute('aria-pressed')==='true'?t('posterFit'):t('posterZoom');
  const item=pages[posterIndex], translated=posterText(posterIndex);
  if(item){$('#poster-title').textContent=translated.title;$('#poster-copy').textContent=translated.copy;$('#poster-image').alt=translated.title;}
  status(view==='plan'?t('statusPlan'):view==='ceiling'?t('statusCeiling'):view==='station'?t('statusStation'):t('statusDefault'));
});
refreshLocale();
function afterPosterFlight(phase,action){
  function poll(){
    if(posterPanel.hidden||posterPanel.dataset.flight!==phase)return;
    if(cameraTween){requestAnimationFrame(poll);return;}
    delete posterPanel.dataset.flight;
    posterPanel.querySelector('.poster-dialog').inert=false;
    action();
  }
  requestAnimationFrame(poll);
}
function beginPosterFlight(phase){
  posterPanel.dataset.flight=phase;
  posterPanel.querySelector('.poster-dialog').inert=true;
}
function openPoster(){
  if(!posterPanel.hidden)return;
  music.cue('poster');
  posterSavedView={pos:camera.position.toArray(),target:controls.target.toArray(),zoom:camera.zoom,opener:document.activeElement};
  posterTimer=0;
  beginPosterFlight('arriving');
  modalOpen('#poster-panel');
  posterPanel.tabIndex=-1;posterPanel.focus({preventScroll:true});
  fitPoster(false);readerPage=-1;renderPoster();
  tweenCamera([-5.4,2.0,13],[-6.12,1.53,5.346],2.75,.95);
  afterPosterFlight('arriving',()=>$('#poster-close').focus({preventScroll:true}));
}
function closePoster(){
  if(!posterSavedView||posterPanel.dataset.flight==='returning')return;
  const saved=posterSavedView;
  beginPosterFlight('returning');
  posterPanel.focus({preventScroll:true});posterTimer=0;
  tweenCamera(saved.pos,saved.target,saved.zoom,.85);
  afterPosterFlight('returning',()=>{
    posterSavedView=null;fitPoster(false);
    modalClose('#poster-panel');
    saved.opener?.focus?.({preventScroll:true});
  });
}
$('#poster-close').addEventListener('click',closePoster);
function turnPoster(direction) {
  if(posterPanel.hidden||posterPanel.dataset.flight)return;
  posterIndex=(posterIndex+pages.length+direction)%pages.length;
  posterTimer=0;renderPoster();music.cue('page');
}
$('#poster-prev').addEventListener('click',()=>turnPoster(-1));
$('#poster-next').addEventListener('click',()=>turnPoster(1));
posterPanel.addEventListener('keydown',e=>{
  if(e.target===$('#poster-viewport')&&$('#poster-zoom').getAttribute('aria-pressed')==='true')return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault();turnPoster(e.key==='ArrowLeft'?-1:1);
  }
});
for(const id of ['#about-panel','#help-panel','#poster-panel']){
  $(id).addEventListener('click',e=>{if(e.target===$(id))id==='#poster-panel'?closePoster():modalClose(id);});
  $(id).addEventListener('keydown',e=>{if(e.key==='Tab'){const focusables=[...$(id).querySelectorAll('button:not([hidden]),a,input:not([hidden])')].filter(e=>e.offsetParent!==null);const first=focusables[0],last=focusables.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#poster-panel').hidden)closePoster();else if(!$('#about-panel').hidden)modalClose('#about-panel');else if(!$('#help-panel').hidden)modalClose('#help-panel');else if(document.body.classList.contains('display-mode')&&!document.fullscreenElement){document.body.classList.remove('display-mode');resize();}}});

let down=null;
function chooseTrafficTarget(key, label) {
  trafficRunning = key !== lastTrafficTarget || !trafficRunning;
  lastTrafficTarget = key;
  busRoute.setRunning(trafficRunning);
  music.cue(trafficRunning ? 'busStart' : 'busStop');
  toast(label+' · '+(trafficRunning?t('busRunning'):t('busStopped')));
}
function pick(event){
  const r=renderer.domElement.getBoundingClientRect();
  mouse.set((event.clientX-r.left)/r.width*2-1,-(event.clientY-r.top)/r.height*2+1);
  raycaster.setFromCamera(mouse,camera);
  const hits=raycaster.intersectObjects(hitList.filter(o=>{
    for(let parent=o.parent;parent;parent=parent.parent) if(!parent.visible)return false;
    return true;
  }),false);
  const front=hits[0];
  if (!apartment.group.visible || view==='ceiling' || !raycaster.ray.intersectsBox(roomHull)) return front;
  roomMeshes.length=0;
  apartment.group.traverseVisible(o=>{if(o.isMesh)roomMeshes.push(o);});
  const surface=raycaster.intersectObjects(roomMeshes,false)[0];
  if (!surface || (front && front.distance<=surface.distance)) return front;
  const local=apartment.group.worldToLocal(surface.point.clone());
  const room=apartment.roomAt(local.x,local.z);
  return room ? {...surface,room} : undefined;
}
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0 || activePointers.size>1){if(down)down.cancelled=true;return;}
  down={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),hit:pick(e),cancelled:false};
});
renderer.domElement.addEventListener('pointermove',e=>{
  if(down?.id===e.pointerId && Math.hypot(e.clientX-down.x,e.clientY-down.y)>7)down.cancelled=true;
});
renderer.domElement.addEventListener('pointercancel',()=>{down=null;});
renderer.domElement.addEventListener('pointerup',e=>{
  if(!down || down.id!==e.pointerId)return;
  const tap=down;down=null;
  if(tap.cancelled || e.button!==0 || Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7 || performance.now()-tap.time>650)return;
  const hit=tap.hit;if(!hit)return;
  const type=hit.object.userData.type;
  if(hit.room)chooseTrafficTarget(hit.room.id,hit.room.name.split(' · ')[0]);
  else if(hit.object===busRoute.hitTarget)chooseTrafficTarget('bus','观光巴士');
  else if(type==='poster')openPoster();
  else if(type==='sculpture'){street.pulseSculpture();music.cue('page');toast(t('sculpturePulse'));}
  else if(hit.object.userData.type==='tree'){
    const p=hit.point.clone();p.y=Math.min(p.y,9);petals.burst(p);pausedPetals=false;
    flowerEcho={point:p,until:performance.now()+600};
    music.cue('petals');
    $('#petals-toggle').setAttribute('aria-pressed','true');toast(t('petalsPlaying'));
  }
});
let hoverThrottle=0;
renderer.domElement.addEventListener('pointermove',e=>{
  if(e.buttons||modalCount||performance.now()-hoverThrottle<100)return;hoverThrottle=performance.now();const hit=pick(e);renderer.domElement.style.cursor=hit?'pointer':'grab';
  const tip=$('#tooltip');tip.hidden=!hit;if(hit){
    const type=hit.object.userData.type;
    const isTraffic=hit.room || hit.object===busRoute.hitTarget;
    const action=(hit.room?.id||'bus')===lastTrafficTarget&&trafficRunning?'暂停绕行':'继续绕行';
    tip.textContent=isTraffic?(hit.room?.name.split(' · ')[0]||'观光巴士')+' · '+action:type==='poster'?t('posterReading'):type==='sculpture'?t('sculpture'):t('treeTouch');
    tip.style.left=e.clientX+'px';tip.style.top=(e.clientY-42)+'px';
  }
});
renderer.domElement.addEventListener('pointerleave',()=>{$('#tooltip').hidden=true;});
renderer.domElement.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='=')$('#zoom-in').click();if(e.key==='-')$('#zoom-out').click();if(e.key.toLowerCase()==='r')preset('overview');if(e.key==='Enter'){e.preventDefault();if(!e.repeat)openPoster();}});

function buildLabels(){
  $('#room-labels').hidden=true;
  apartment.rooms.forEach((r,i)=>{
    const b=document.createElement('button');
    b.className='room-label';b.textContent=r.name;b.dataset.room=i;
    const room=apartment.roomAt(r.position[0],r.position[2]);
    b.addEventListener('click',()=>{
      const p=new THREE.Vector3(...r.position).add(apartment.group.position);
      tweenCamera([p.x+4,8,p.z+8],p.toArray(),2.2);
      chooseTrafficTarget(room.id,r.name);
    });
    $('#room-labels').append(b);
  });
}
function updateLabels(){if(view!=='plan'||loadedModel)return;const w=host.clientWidth,h=host.clientHeight;$$('.room-label').forEach((b,i)=>{const p=new THREE.Vector3(...apartment.rooms[i].position).add(apartment.group.position).project(camera);b.style.transform=`translate(${(p.x+1)*w/2}px,${(-p.y+1)*h/2}px) translate(-50%,-50%)`;});}

$('#import-model-btn').addEventListener('click',()=>$('#import-model').click());
$('#import-model').addEventListener('change',async e=>{
  const file=e.target.files[0];if(!file)return;const state=$('#import-status');state.textContent=t('importStatus');
  try{
    if(file.size>120*1024*1024)throw new Error('模型超过 120 MB，请先导出经过压缩的 GLB。');
    const bytes=await file.arrayBuffer();
    if(file.name.toLowerCase().endsWith('.gltf')){const json=JSON.parse(new TextDecoder().decode(bytes));const external=[...(json.buffers||[]),...(json.images||[])].some(v=>v.uri&&!v.uri.startsWith('data:'));if(external)throw new Error('此 GLTF 引用了外部文件，请导出包含贴图的单个 GLB 后导入。');}
    const manager=new THREE.LoadingManager();manager.setURLModifier(url=>{if(url.startsWith('data:')||url.startsWith('blob:'))return url;throw new Error('模型包含外部资源，请导出贴图内嵌、未使用 Draco / KTX2 压缩的 GLB。');});
    const gltf=await new GLTFLoader(manager).parseAsync(bytes,'');const model=gltf.scene;
    const bounds=new THREE.Box3().setFromObject(model),size=bounds.getSize(new THREE.Vector3()),center=bounds.getCenter(new THREE.Vector3());if(!Number.isFinite(size.x)||size.length()<.001)throw new Error('未找到可显示的模型几何。');
    const scale=Math.min(12/Math.max(size.x,.01),11.4/Math.max(size.z,.01));
    model.position.sub(new THREE.Vector3(center.x,bounds.min.y,center.z));const holder=new THREE.Group();holder.add(model);holder.scale.setScalar(scale);holder.position.set(0,.22,-1.7);holder.name='用户导入原始模型';
    model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
    clearGesture();topVisibility.release();if(loadedModel){scene.remove(loadedModel);disposeGroup(loadedModel);}loadedModel=holder;scene.add(holder);apartment.group.visible=false;bindCeilings();$('#restore-model').hidden=false;$('#model-note').textContent=t('modelImported');state.textContent=t('importLoaded',{name:file.name});preset('plan');shadowUpdate();
  }catch(error){state.textContent=t('importFailed',{error:error.message});}finally{e.target.value='';}
});
function disposeGroup(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const m of (Array.isArray(o.material)?o.material:[o.material])){for(const value of Object.values(m))if(value?.isTexture)value.dispose();m.dispose();}}});}
$('#restore-model').addEventListener('click',()=>{clearGesture();topVisibility.release();if(loadedModel){scene.remove(loadedModel);disposeGroup(loadedModel);loadedModel=null;}apartment.group.visible=true;bindCeilings();$('#restore-model').hidden=true;$('#model-note').textContent=t('modelNote');$('#import-status').textContent=t('restoreModel');preset(view);});

function animate(){
  requestAnimationFrame(animate);const elapsed=clock.getDelta(),dt=Math.min(elapsed,.05);now+=dt;
  if(cameraTween){const t=THREE.MathUtils.clamp((now-cameraTween.start)/cameraTween.duration,0,1),s=t*t*(3-2*t);camera.position.lerpVectors(cameraTween.from,cameraTween.to,s);controls.target.lerpVectors(cameraTween.fromTarget,cameraTween.toTarget,s);camera.zoom=THREE.MathUtils.lerp(cameraTween.fromZoom,cameraTween.toZoom,s);camera.updateProjectionMatrix();if(t===1)cameraTween=null;}
  if(lightTween){const l=lightTween,t=Math.min((now-l.start)/l.duration,1),s=t*t*(3-2*t);sun.color.copy(l.from.sun).lerp(new THREE.Color(l.to.sun),s);hemi.color.copy(l.from.hemi).lerp(new THREE.Color(l.to.hemi),s);hemi.groundColor.copy(l.from.ground).lerp(new THREE.Color(l.to.ground),s);sun.intensity=THREE.MathUtils.lerp(l.from.intensity,l.to.intensity,s);hemi.intensity=THREE.MathUtils.lerp(l.from.ambient,l.to.ambient,s);renderer.toneMappingExposure=THREE.MathUtils.lerp(l.from.exposure,l.to.exposure,s);sun.position.lerpVectors(l.from.pos,new THREE.Vector3(...l.to.pos),s);const n=THREE.MathUtils.lerp(l.from.night,l.to.night,s);street.setNight(n);bus.setNight(n);street.group.userData.night=n;fill.intensity=.7*(1-n)+.12*n;if(Math.floor(now*6)!==Math.floor((now-dt)*6))shadowUpdate();if(t===1){lightTween=null;shadowUpdate();}}
  if(!document.hidden)busRoute.update(Math.min(elapsed,.2));
  controls.update(dt);
  const elevation=90-THREE.MathUtils.radToDeg(controls.getPolarAngle());
  topVisibility.update(elevation,Math.min(elapsed,.1),reduced);
  if(!pausedPetals&&petals.group.visible)petals.update(dt);updateLabels();
  if(modalCount===0 && !document.hidden && !reduced && street.group.visible){
    posterTimer+=Math.min(elapsed,.25);
    if(posterTimer>=1.5){posterTimer=0;posterIndex=(posterIndex+1)%pages.length;street.setPosterPage(posterIndex);}
  }
  street.updatePoster(dt);
  renderer.render(scene,camera);lastFrame=dt;
}
// A small read-only diagnostics surface supports real browser verification.
window.__musicInfo=()=>music.getState();
window.__gardenInfo=()=>({
  vehicle:{...busRoute.getState(),model:bus.group.name,modelId:bus.group.uuid,
    isOriginal:busRoute.group.getObjectById(bus.group.id)===bus.group,
    modules:bus.group.userData.vehicleModules,interaction:bus.group.userData.vehicleInteraction||{state:'parked'}},
  running:trafficRunning,target:lastTrafficTarget,petals:petals.getState()
});
window.__sceneInfo=()=>({engine:'Three.js',revision:THREE.REVISION,mode:activeMode,view,source:loadedModel?'local-model':'screenshot-reconstruction',drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles,flowerCount:nature.flowerCount,treeLayout:nature.treeLayout,treeCollision:nature.collisionReport,camera:camera.position.toArray(),zoom:camera.zoom,petalsPaused:pausedPetals,autoRotate:controls.autoRotate,tourMultiplier,autoRotateSpeed:controls.autoRotateSpeed,lights:bus.lights.map(l=>l.intensity),frameSeconds:lastFrame,modelBounds:new THREE.Box3().setFromObject(apartment.group).getSize(new THREE.Vector3()).toArray()});
window.__sceneProject=(x,y,z)=>{const p=new THREE.Vector3(x,y,z).project(camera),r=renderer.domElement.getBoundingClientRect();return {x:r.left+(p.x+1)*r.width/2,y:r.top+(-p.y+1)*r.height/2};};
window.__topVisibilityInfo=()=>{
  let objectCount=0;const model=loadedModel||apartment.group;model.traverse(()=>objectCount++);
  return {...topVisibility.snapshot(),active:topVisibility.snapshot().active||!!cameraTween,pointerIds:[...activePointers],objectCount,fixtureIds:apartment.pendantLights.children.map(o=>o.uuid),fixtures:apartment.pendantLights.children.map(o=>({id:o.uuid,name:o.name,visible:o.visible,effectiveVisible:o.visible&&apartment.pendantLights.visible&&apartment.group.visible})),view};
};
