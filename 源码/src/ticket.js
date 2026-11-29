/*!
 * Paper tearing geometry and gesture behavior adapted from jal-co/boarding-pass.
 * Copyright (c) 2026 Justin Levine. MIT License.
 * Source: https://github.com/jal-co/boarding-pass/tree/b3a6895b70714667fe2fb61f61bb4fddeff93b2e
 * The complete license and adaptation details are in THIRD_PARTY_NOTICES.md.
 */
import envelopeCoverUrl from './reference/sakura-envelope-cover-wide.webp';
import { t, registerLocaleRefresh } from './i18n.js';

const ticketGeometry = { width: 438, height: 210, body: 336, stub: 102, overlap: 3, notch: 6, top: 10, pitch: 8, cut: 5 };
// Adapted from tear.ts: a seeded, stable fiber profile shared by both torn edges.
function seededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function tearProfile(seed = 7) {
  const random = seededRandom(seed);
  const nibs = new Map();
  return Array.from({ length: ticketGeometry.height + 1 }, (_, y) => {
    const period = Math.floor((y - ticketGeometry.top) / ticketGeometry.pitch);
    const within = y - ticketGeometry.top - period * ticketGeometry.pitch;
    if (within < ticketGeometry.cut) return 0;
    if (!nibs.has(period)) nibs.set(period, (random() - .5) * 2);
    return nibs.get(period) ?? 0;
  });
}
function edgePoints(profile, progress, amplitude, edge) {
  const front = progress * ticketGeometry.height;
  return profile.flatMap((offset, y) => {
    if (y < ticketGeometry.notch || y > ticketGeometry.height - ticketGeometry.notch) return [];
    return [`${(y <= front ? edge + offset * amplitude : edge).toFixed(2)}px ${y}px`];
  });
}
function paperNotch(x, y, from, to) {
  return Array.from({ length: 7 }, (_, index) => {
    const angle = from + (to - from) * index / 6;
    return `${(x + Math.cos(angle) * ticketGeometry.notch).toFixed(2)}px ${(y + Math.sin(angle) * ticketGeometry.notch).toFixed(2)}px`;
  });
}
function bodyClip(profile, progress, amplitude) {
  const g = ticketGeometry;
  return `polygon(0px 0px, ${[...paperNotch(g.body, 0, Math.PI, Math.PI / 2), ...edgePoints(profile, progress, amplitude, g.body), ...paperNotch(g.body, g.height, -Math.PI / 2, -Math.PI)].join(', ')}, 0px ${g.height}px)`;
}
function stubClip(profile, progress, amplitude) {
  const g = ticketGeometry;
  return `polygon(${g.stub + g.overlap}px 0px, ${[...paperNotch(g.overlap, 0, 0, Math.PI / 2), ...edgePoints(profile, progress, amplitude, g.overlap), ...paperNotch(g.overlap, g.height, -Math.PI / 2, 0)].join(', ')}, ${g.stub + g.overlap}px ${g.height}px)`;
}
const paperBridges = Array.from({ length: 24 }, (_, index) => ({ y: ticketGeometry.top + index * ticketGeometry.pitch + ticketGeometry.cut, height: ticketGeometry.pitch - ticketGeometry.cut }));
function brokenBridges(progress) { return Math.min(paperBridges.length, Math.floor(progress * paperBridges.length + 1e-6)); }
function bridgePath(progress, angle) {
  const { body, height: h } = ticketGeometry;
  const radians = angle * Math.PI / 180;
  const cos = Math.cos(radians), sin = Math.sin(radians);
  return paperBridges.slice(brokenBridges(progress)).map(({ y, height }) => {
    const topX = body + (h - y) * sin;
    const topY = h + (y - h) * cos;
    const bottomX = body + (h - y - height) * sin;
    const bottomY = h + (y + height - h) * cos;
    return `M${body - 1},${y} L${topX + 1},${topY} L${bottomX + 1},${bottomY} L${body - 1},${y + height}Z`;
  }).join(' ');
}

/** A self-contained, keyboard-accessible paper-ticket interaction. */
function printCherryBranch(canvas) {
  const ink=canvas.getContext('2d');
  ink.scale(2,2);
  ink.lineCap='round';
  const stems=[
    [128,180,83,149,86,83,43,25,3.1],
    [100,146,90,129,51,126,24,92,1.8],
    [84,99,92,83,107,65,108,34,1.5],
    [68,64,58,60,32,58,20,42,.9]
  ];
  for(const [x,y,a,b,c,d,u,v,w] of stems){
    ink.strokeStyle='#725746';ink.lineWidth=w;ink.beginPath();ink.moveTo(x,y);
    ink.bezierCurveTo(a,b,c,d,u,v);ink.stroke();
  }
  const random=seededRandom(319);
  for(const [cx,cy,r] of [[45,28,9],[57,44,7],[28,47,8],[65,60,10],[73,72,8],[108,39,7],[101,64,9],[92,77,6],[82,94,10],[28,95,7],[45,111,9],[59,120,8],[94,136,9]]) {
    ink.save();ink.translate(cx,cy);ink.rotate(random()*Math.PI);ink.scale(r,r);
    for(let k=0;k<5;k++){
      ink.rotate(2*Math.PI/5);ink.beginPath();ink.moveTo(0,.06);
      ink.bezierCurveTo(-.14,-.14,-.60,-.71,-.29,-.97);
      ink.quadraticCurveTo(-.15,-1.06,0,-.85);
      ink.quadraticCurveTo(.17,-1.09,.32,-.94);
      ink.bezierCurveTo(.56,-.59,.16,-.17,0,.06);
      ink.fillStyle=['#eaa5b2','#f3c8cd','#e5a3b0','#f8d8d9'][Math.floor(random()*4)];
      ink.fill();ink.strokeStyle='#b77e81';ink.lineWidth=.034;ink.stroke();
      ink.beginPath();ink.moveTo(0,0);ink.lineTo(-.09,-.28);ink.strokeStyle='#b68a54';ink.lineWidth=.06;ink.stroke();
    }
    ink.restore();
  }
}

export function initTicket({ onOpen, onClose, onCue } = {}) {
  const style = document.createElement('style');
  style.textContent = `
    .flower-letter[hidden]{display:none!important}
    .flower-letter{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:22px;background:rgba(35,29,43,.43);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#614c51;font-family:"Microsoft YaHei",sans-serif;box-sizing:border-box;animation:letter-appear .45s ease both}
    .flower-letter *{box-sizing:border-box}
    .letter-dialog{position:relative;width:min(820px,100%);max-height:calc(100dvh - 44px);overflow-x:hidden;overflow-y:auto;padding:42px 42px 30px;background:#f7f3ee;border:1px solid rgba(255,255,255,.65);border-radius:5px;box-shadow:0 30px 120px #2d171c35;text-align:center;isolation:isolate}
    .letter-dialog:before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.2;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' opacity='.18' filter='url(%23n)'/%3E%3C/svg%3E")}
    .letter-close{position:absolute;right:18px;top:18px;width:34px;height:34px;display:grid;place-items:center;background:transparent;border:1px solid #bea6ac70;border-radius:50%;color:inherit;cursor:pointer}
    .letter-close svg{width:15px;height:15px}
    .letter-eyebrow{font-size:10px;letter-spacing:3px;color:#a98a91;margin:0 0 12px}
    .letter-title{font-family:"Songti SC","SimSun",serif;font-size:31px;font-weight:400;letter-spacing:5px;margin:0 0 12px}
    .letter-intro{font-family:"Songti SC","SimSun",serif;font-size:13px;letter-spacing:1.2px;color:#978287;margin:0;line-height:1.8}
    .letter-stage{position:relative;height:395px;width:min(100%,620px);margin:34px auto 0;perspective:1100px;perspective-origin:50% 25%;touch-action:none;overflow:visible}
    .letter-stage:before{content:"";position:absolute;inset:12px 18px 18px;border:1px solid #c9aeb444;transform:rotate(-1.2deg);pointer-events:none}
    .letter-envelope{position:absolute;width:460px;height:235px;left:calc(50% - 230px);bottom:22px;transform:rotateX(9deg) rotateZ(-3deg);transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.2,.7,.2,1);cursor:pointer}
    .letter-envelope:after{content:"";position:absolute;left:5%;right:5%;bottom:-15px;height:32px;background:#815f6628;filter:blur(16px);border-radius:50%;transform:translateZ(-10px)}
    .letter-back{position:absolute;inset:0;background:#d7c1c6;border:1px solid #c0a4aa;border-radius:3px;box-shadow:0 10px 25px #996e782b;transform:translateZ(-1px)}
     .letter-flap{position:absolute;left:0;top:0;width:100%;height:88px;clip-path:polygon(0 0,100% 0,50% 100%);background:linear-gradient(168deg,rgba(238,223,227,.62),rgba(221,195,201,.28));transform-origin:50% 0;transform:translateZ(5px);z-index:5;backface-visibility:visible;transition:transform 1.1s cubic-bezier(.4,0,.2,1);filter:drop-shadow(0 2px 1px #7c555e16)}
     .letter-front{position:absolute;inset:0;background-color:#ead9dd;background-image:linear-gradient(180deg,rgba(255,248,246,.18) 0%,rgba(255,244,243,.08) 47%,rgba(246,226,229,.2) 100%),url(${envelopeCoverUrl});background-size:100% 100%,100% 100%;background-position:center,center;background-repeat:no-repeat;clip-path:polygon(0 0,100% 0,100% 100%,0 100%);z-index:3;transform:translateZ(3px);border-radius:3px;pointer-events:none;filter:saturate(.98) brightness(1.02)}
     .letter-front:after{content:"";position:absolute;inset:0;background:linear-gradient(29deg,transparent 49.8%,#cbacb31c 50%,transparent 50.3%),linear-gradient(-29deg,transparent 49.8%,#cbacb31c 50%,transparent 50.3%)}
     .letter-seal{position:absolute;top:14px;left:16px;width:44px;height:44px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 33% 22%,#cd98a5,#9f6673);box-shadow:0 2px 3px #62414930,inset 0 0 0 3px #deb5bf44,inset 0 0 0 5px #8a4f5d22;color:#efdbe0;font-family:"SimSun",serif;font-size:20px;z-index:6;transition:opacity .35s ease,transform .6s ease}
     .letter-envelope-label{position:absolute;top:17px;left:96px;right:14px;width:auto;max-width:calc(100% - 110px);z-index:4;font:11px "Songti SC","SimSun",serif;letter-spacing:4px;color:#835662;text-shadow:0 1px 2px rgba(255,249,246,.92);white-space:nowrap;overflow:hidden;text-overflow:clip;pointer-events:none;transition:opacity .4s ease}
    .letter-seal{transform:translateZ(8px);pointer-events:none}
    .letter-envelope-label{transform:translateZ(4px)}
    .letter-flap{pointer-events:none}
    .letter-paper{position:absolute;left:11px;bottom:12px;width:438px;height:210px;z-index:2;transform-style:preserve-3d;transform:translate3d(0,0,1px) rotateZ(0deg);transition:transform 1.5s cubic-bezier(.2,.75,.25,1) .55s;filter:drop-shadow(0 6px 10px #764f5918);text-align:left}
    .ticket-main{position:absolute;left:0;top:0;bottom:0;width:339px;background:#fffaf0;overflow:hidden;padding:21px 22px;border:1px solid #cfaeb577;border-right:0;border-radius:2px 0 0 2px;z-index:1}
    .ticket-main:before{content:"";position:absolute;inset:9px;border:1px solid #c0a0a770;pointer-events:none}
    .ticket-main:after{content:"";position:absolute;left:335px;top:10px;width:1px;height:190px;background:repeating-linear-gradient(to bottom,#a0707b66 0 5px,transparent 5px 8px);pointer-events:none}
    .ticket-bridges{position:absolute;inset:0;width:438px;height:210px;overflow:visible;pointer-events:none;fill:#fffaf0;stroke:#c598a244;stroke-width:.4;z-index:2}
    .ticket-botanical{position:absolute;width:120px;height:178px;right:3px;bottom:0;object-fit:cover;object-position:center;opacity:.94;mix-blend-mode:multiply;pointer-events:none;mask-image:linear-gradient(90deg,transparent,black 30%);-webkit-mask-image:linear-gradient(90deg,transparent,black 30%)}
    .ticket-main-copy{position:relative;z-index:1;height:100%;padding-right:70px;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto 1fr auto;align-content:stretch}
    .ticket-wordmark{font-family:"Songti SC","SimSun",serif;font-size:25px;letter-spacing:5px;color:#865964;line-height:1.35;margin:0}
    .ticket-english{font-size:7px;letter-spacing:1.7px;color:#a7888f;display:block;margin:4px 0 9px;padding-bottom:7px;border-bottom:1px solid #c7a5ad66}
    .ticket-subtitle{font-family:"Songti SC","SimSun",serif;font-size:12px;letter-spacing:2px;color:#8c6f76;margin:0 0 9px;padding-left:9px;border-left:2px solid #c895a066}
    .ticket-journey{font-family:"Songti SC","SimSun",serif;font-size:12px;line-height:1.75;letter-spacing:1px;color:#7a676b;padding-left:11px;border-left:1px solid #d6b7be;align-self:start}
    .ticket-footer{font-family:"Songti SC","SimSun",serif;font-size:9px;letter-spacing:1.2px;margin:8px 0 0;padding-top:7px;border-top:1px solid #d7bcc166;color:#a98c93}
    .ticket-stub{position:absolute;right:0;top:0;width:105px;height:100%;background:#f4eaeb;border:1px solid #cfaeb577;border-left:0;border-radius:0 2px 2px 0;transform-origin:3px 210px;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;will-change:transform;transform-style:preserve-3d;padding:18px 13px;text-align:center;color:#9e727c;transition:box-shadow .2s;z-index:3}
    .ticket-stub:before{content:"";position:absolute;left:3px;top:10px;height:190px;width:1px;background:repeating-linear-gradient(to bottom,#a0707b66 0 5px,transparent 5px 8px);opacity:.9}
    .ticket-stub:after{content:"";position:absolute;inset:9px;border:1px solid #c5a4ab7a;pointer-events:none}
    .ticket-stub.is-dragging{cursor:grabbing;box-shadow:-9px 3px 18px #88566122}
    .stub-route{font-size:7px;letter-spacing:1.8px;display:block;margin:2px 0 13px}
     .stub-name{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:100%;height:70px;margin:0 auto;font:16px/1.25 "Songti SC","SimSun",serif;letter-spacing:2px;writing-mode:horizontal-tb}
     .stub-name span{display:block;white-space:nowrap}
    .stub-number{display:block;font-size:8px;letter-spacing:1.5px;margin-top:14px}
    .stub-arrow{display:block;font-size:9px;margin-top:9px;letter-spacing:2px;color:#af8991}
    .letter-stage.is-open .letter-envelope{transform:rotateX(3deg) rotateZ(1deg)}
    .letter-stage.is-open .letter-flap{transform:translateZ(-4px) rotateX(-179deg);z-index:0}
    .letter-stage.is-open .letter-seal{opacity:0;transform:translateZ(8px) scale(.8) translateY(8px)}
    .letter-stage.is-open .letter-envelope-label{opacity:.45}
     .letter-stage.is-open .letter-paper{transform:translate3d(24px,-180px,12px) rotateZ(-4deg) scale(.78)}
    .letter-stage.is-ready .letter-paper{z-index:8}
    .letter-petals{position:absolute;inset:0;z-index:12;pointer-events:none;overflow:visible}
    .letter-petal{position:absolute;width:8px;height:12px;border-radius:75% 25% 70% 30%;opacity:0;background:#cd98a5;box-shadow:inset 1px 1px 2px #f9dfe5aa,0 2px 4px #8d506015;transform:translate3d(0,-75px,40px) rotateZ(30deg)}
    .letter-stage.is-open .letter-petal{animation:letter-petal-fall 2.8s cubic-bezier(.2,.75,.24,1) both;animation-delay:var(--delay)}
    .letter-stage.is-torn .ticket-stub{filter:drop-shadow(0 7px 7px #8856612a)}
    .letter-stage.is-torn .stub-arrow{opacity:.6}
    .letter-status{min-height:24px;font:12px/1.7 "Songti SC","SimSun",serif;color:#987980;letter-spacing:1px;margin:0 0 14px}
    .letter-progress{height:2px;width:150px;background:#e0cfd3;margin:-4px auto 18px;overflow:hidden;border-radius:2px;opacity:0;transition:opacity .2s}
    .letter-progress.is-visible{opacity:1}
    .letter-progress span{display:block;height:100%;width:0;background:#a36b78;transition:width .1s linear}
    .letter-actions{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}
    .letter-action{border:1px solid #c3a4ab;background:transparent;color:#8a5f69;border-radius:2px;padding:10px 22px;font:11px "Microsoft YaHei",sans-serif;letter-spacing:1.5px;cursor:pointer;transition:background .2s,transform .2s}
    .letter-action:hover{background:#efdee2;transform:translateY(-1px)}
    .letter-action.primary{background:#976f79;color:#fffaf5;border-color:#976f79}
    .letter-action.primary:hover{background:#845c66}
    .letter-action:disabled{opacity:.42;cursor:default;transform:none}
    .letter-action,.letter-close{touch-action:manipulation}
    .letter-action[hidden]{display:none}
    .flower-letter :focus-visible{outline:2px solid #915f6a;outline-offset:4px}
    .letter-note{font-size:9px;letter-spacing:1.1px;color:#b59fa4;margin:17px 0 0}
    .letter-credit{font-size:9px;letter-spacing:.5px;margin:9px 0 0;color:#b19ba0}
    .letter-credit a{color:#9b717b;text-decoration-color:#c4a7ae;text-underline-offset:3px}
    @keyframes letter-appear{from{opacity:0}to{opacity:1}}
    @keyframes letter-petal-fall{0%{opacity:0;transform:translate3d(-12px,-140px,50px) rotateX(35deg) rotateZ(10deg)}18%{opacity:.95}45%{transform:translate3d(20px,-70px,45px) rotateX(175deg) rotateZ(160deg)}75%{transform:translate3d(-7px,-20px,20px) rotateX(290deg) rotateZ(260deg)}100%{opacity:.88;transform:translate3d(0,0,4px) rotateX(50deg) rotateZ(var(--turn))}}
    @media(max-width:620px){.flower-letter{padding:12px}.letter-dialog{padding:30px 12px 20px;max-height:calc(100dvh - 24px)}.letter-title{font-size:26px}.letter-intro{font-size:12px}.letter-stage{height:325px;margin-top:28px;transform-origin:center bottom}.letter-stage:before{inset:8px 4px 14px}.letter-envelope{scale:.78;transform-origin:center bottom;bottom:18px}.letter-status{font-size:11px;margin-top:-10px}.letter-action{padding:10px 16px;font-size:10px}.letter-close{right:11px;top:11px;width:28px;height:28px}.letter-eyebrow{font-size:8px;letter-spacing:2px}}
    @media(max-width:440px){.letter-envelope{scale:.66}.letter-stage{height:290px}.letter-intro{letter-spacing:0}.letter-title{font-size:23px}.letter-note{font-size:8px}.letter-status{font-size:10px}}
    @media(max-width:350px){.letter-envelope{scale:.55}.letter-stage{height:255px}.letter-title{font-size:21px;letter-spacing:3px}.letter-intro{font-size:11px}.letter-action{padding:9px 12px}}
    @media(prefers-reduced-motion:reduce){.flower-letter,.letter-petal,.letter-stage.is-torn .ticket-stub{animation-duration:.01ms!important;animation-delay:0s!important}.letter-envelope,.letter-paper,.letter-flap,.letter-seal{transition-duration:.01ms!important;transition-delay:0s!important}.letter-action{transition:none}}
  `;
  document.head.append(style);
  const overlay = document.createElement('div');
  overlay.className = 'flower-letter';
  overlay.hidden = true;
  overlay.innerHTML = `
    <section class="letter-dialog" role="dialog" aria-modal="true" aria-labelledby="flower-letter-title" aria-describedby="flower-letter-intro" tabindex="-1">
      <button type="button" class="letter-close" aria-label="关闭花季车票"><svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 5 10 10M15 5 5 15" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg></button>
      <p class="letter-eyebrow">BLOOM STATION · SEOUL</p>
      <h2 class="letter-title" id="flower-letter-title">一封寄自樱花站的信</h2>
      <p class="letter-intro" id="flower-letter-intro">把一瓣春光收进信里，沿着首尔的花路，和你一起出发。</p>
      <div class="letter-stage" data-tear-progress="0.00" data-broken-bridges="0" data-detached="false">
        <div class="letter-envelope">
          <div class="letter-back" aria-hidden="true"></div>
          <div class="letter-flap" aria-hidden="true"></div>
          <div class="letter-paper" aria-hidden="true">
            <div class="ticket-main">
              <canvas class="ticket-botanical" width="240" height="356" aria-hidden="true"></canvas>
              <div class="ticket-main-copy"><p class="ticket-wordmark">花间慢行</p><span class="ticket-english">S39 · SAKURA SPRING PASS</span><p class="ticket-subtitle">首尔花路纪念车票</p><div class="ticket-journey">从樱花站出发<br>在下一树花开时抵达</div><p class="ticket-footer"><span lang="ko">꽃길만 걷자</span> · 一起走花路</p></div>
            </div>
            <svg class="ticket-bridges" viewBox="0 0 438 210" aria-hidden="true"><path/></svg>
             <div class="ticket-stub" role="button" tabindex="-1" aria-label="向右拖动撕下副券，也可用方向键逐步撕开或回车撕下" aria-describedby="flower-ticket-status"><span class="stub-route">SAKURA</span><span class="stub-name"><span>花季</span><span>副券</span></span><span class="stub-number">NO. 0114</span><span class="stub-arrow">向右轻拉</span></div>
            <div class="letter-petals" aria-hidden="true"></div>
          </div>
          <div class="letter-front" aria-hidden="true"></div><span class="letter-seal" aria-hidden="true">樱</span><span class="letter-envelope-label" aria-hidden="true">樱花站 · 写给候车的你</span>
        </div>
      </div>
      <p class="letter-status" id="flower-ticket-status" role="status" aria-live="polite">轻启信封，收下一张通往花季的车票。</p>
      <div class="letter-progress" aria-hidden="true"><span></span></div>
      <div class="letter-actions"><button type="button" class="letter-action primary letter-open">打开花信</button><button type="button" class="letter-action primary letter-tear" hidden>撕下副券</button><button type="button" class="letter-action letter-reattach" hidden>重新接回副券</button><button type="button" class="letter-action letter-reset" hidden>重新收信</button><button type="button" class="letter-action letter-return">返回花间</button></div>
      <p class="letter-note">一张纪念花票 · 无需预约，不设终点</p>
      <p class="letter-credit">撕票交互参考 <a href="https://github.com/jal-co/boarding-pass" target="_blank" rel="noopener noreferrer">boarding-pass</a></p>
    </section>`;
  document.body.append(overlay);
  const q = (selector) => overlay.querySelector(selector);
  const dialog = q('.letter-dialog');
  const stage = q('.letter-stage');
  const stub = q('.ticket-stub');
  const status = q('.letter-status');
  const progress = q('.letter-progress');
  const progressBar = progress.firstElementChild;
  const openButton = q('.letter-open');
  const tearButton = q('.letter-tear');
  const resetButton = q('.letter-reset');
  const reattachButton = q('.letter-reattach');
  const bridgesPath = q('.ticket-bridges path');
  const paperBody = q('.ticket-main');
  const profile = tearProfile();
  function renderLocale() {
    q('.letter-close').setAttribute('aria-label', t('ticketClose'));
    q('.letter-title').textContent = t('ticketTitle');
    q('.letter-intro').textContent = t('ticketIntro');
    q('.ticket-subtitle').textContent = t('ticketSubtitle');
    q('.ticket-journey').innerHTML = `${t('ticketJourney1')}<br>${t('ticketJourney2')}`;
    q('.ticket-footer').innerHTML = `<span lang="ko">${t('ticketFooterKo')}</span> · ${t('ticketFooter')}`;
    q('.ticket-stub').setAttribute('aria-label', t('ticketStubAria'));
    q('.stub-name').innerHTML = `<span>${t('ticketStubLine1')}</span><span>${t('ticketStubLine2')}</span>`;
    q('.stub-arrow').textContent = torn ? t('ticketStubDetached') : t('ticketStubDrag');
    q('.letter-envelope-label').textContent = t('ticketEnvelopeLabel');
    openButton.textContent = t('ticketOpen');
    tearButton.textContent = t('ticketTear');
    reattachButton.textContent = t('ticketReattach');
    resetButton.textContent = t('ticketReset');
    q('.letter-return').textContent = t('ticketReturn');
    const statusKey = torn ? 'ticketStatusDetached' : tearProgress > 0 ? 'ticketStatusProgressRemain' : opened ? (ready ? 'ticketStatusReady' : 'ticketStatusOpen') : 'ticketStatusIdle';
    q('.letter-status').textContent = t(statusKey, tearProgress > 0 ? { percent: Math.round(tearProgress * 100) } : {});
    q('.letter-note').textContent = t('ticketNote');
    q('.letter-credit').innerHTML = `${t('ticketCredit')} <a href="https://github.com/jal-co/boarding-pass" target="_blank" rel="noopener noreferrer">boarding-pass</a>`;
  }
  const unregisterLocale = registerLocaleRefresh(renderLocale);
  printCherryBranch(q('.ticket-botanical'));
  // A small cherry-season burst echoes the blue-flower envelope interaction,
  // with varied petal sizes, pink tones and staggered fall timing.
  const cherryPetalTones = ['#d8879a', '#e4a4b3', '#efbdc5', '#f4d0d0', '#c8738c', '#f0b4bf'];
  for (let i = 0; i < 16; i++) {
    const petal = document.createElement('span');
    petal.className = 'letter-petal';
    petal.style.left = `${142 + ((i * 47) % 167)}px`;
    petal.style.top = `${14 + ((i * 37) % 171)}px`;
    petal.style.width = `${5 + (i % 4) * 2}px`;
    petal.style.height = `${7 + (i % 5) * 2}px`;
    petal.style.setProperty('--delay', `${.68 + i * .105}s`);
    petal.style.setProperty('--turn', `${43 + i * 47}deg`);
    petal.style.backgroundColor = cherryPetalTones[i % cherryPetalTones.length];
    q('.letter-petals').append(petal);
  }

  let active = false;
  let opened = false;
  let ready = false;
  let torn = false;
  let tearProgress = 0;
  let detached = false;
  let settleFrame = 0;
  let keyboardFrame = 0;
  let lastAnnouncedBridge = -1;
  let pose = { x: 0, y: 0, angle: 0 };
  let opener = null;
  let readyTimer = 0;
  let drag = null;
  let previousBodyOverflow = '';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function renderPose() {
    stub.style.transform = `translate3d(${pose.x}px,${pose.y}px,${tearProgress * 2}px) rotateZ(${pose.angle}deg) rotateY(${-tearProgress * 6}deg)`;
  }
  function setProgress(value, announce = true) {
    const previousQuarter = Math.floor(tearProgress * 4);
    tearProgress = Math.max(0, Math.min(1, value));
    if (announce && Math.floor(tearProgress * 4) > previousQuarter) onCue?.('tear');
    torn = tearProgress >= 1;
    const count = brokenBridges(tearProgress);
    paperBody.style.clipPath = bodyClip(profile, tearProgress, 2.6);
    stub.style.clipPath = stubClip(profile, tearProgress, 2.6);
    bridgesPath.setAttribute('d', bridgePath(tearProgress, 4 * tearProgress));
    stage.dataset.tearProgress = tearProgress.toFixed(2);
    stage.dataset.brokenBridges = String(count);
    stage.dataset.detached = String(detached);
    stage.classList.toggle('is-torn', torn);
    progressBar.style.width = `${tearProgress * 100}%`;
    reattachButton.hidden = !ready || tearProgress === 0;
    tearButton.disabled = torn;
    q('.stub-arrow').textContent = torn ? t('ticketStubDetached') : t('ticketStubDrag');
    if (!detached) { pose = { x: 0, y: 0, angle: 4 * tearProgress }; renderPose(); }
    if (announce && count !== lastAnnouncedBridge) {
      status.textContent = torn ? t('ticketStatusBridgeDone') : t('ticketStatusProgress', { percent: Math.round(tearProgress * 100) });
      lastAnnouncedBridge = count;
    }
  }
  // Upstream separates tear progress from released-stub motion. Here its Motion
  // spring is implemented with a small damped spring, keeping this module native.
  function settleDetached() {
    if (!torn) return;
    cancelAnimationFrame(settleFrame);
    detached = true;
    stage.dataset.detached = 'true';
    stub.classList.remove('is-dragging');
    progress.classList.remove('is-visible');
    status.textContent = t('ticketStatusDetached');
    const target = { x: 28, y: 16, angle: 3 };
    if (reducedMotion) { pose = target; renderPose(); return; }
    const velocity = { x: 0, y: 0, angle: 0 };
    let previous = performance.now(), elapsed = 0;
    const step = (now) => {
      const dt = Math.min(.032, Math.max(.001, (now - previous) / 1000));
      previous = now; elapsed += dt;
      for (const key of ['x', 'y', 'angle']) {
        velocity[key] += ((target[key] - pose[key]) * 180 - velocity[key] * 25) * dt;
        pose[key] += velocity[key] * dt;
      }
      renderPose();
      if (elapsed < 1.2 && active && torn && !drag) settleFrame = requestAnimationFrame(step);
      else { pose = target; renderPose(); }
    };
    settleFrame = requestAnimationFrame(step);
  }
  function reattach(announce = true) {
    cancelAnimationFrame(settleFrame);
    cancelAnimationFrame(keyboardFrame);
    const heldPointer = drag?.id;
    drag = null;
    if (heldPointer != null && stub.hasPointerCapture?.(heldPointer)) stub.releasePointerCapture(heldPointer);
    torn = false; detached = false; lastAnnouncedBridge = -1;
    stub.style.transition = reducedMotion ? 'none' : 'transform .45s cubic-bezier(.2,.8,.3,1)';
    stub.classList.remove('is-dragging');
    setProgress(0, false);
    progress.classList.remove('is-visible');
    if (announce) {
      status.textContent = t('ticketStatusReattached');
      stub.focus({ preventScroll: true });
    }
  }
  function reset() {
    clearTimeout(readyTimer);
    opened = false; ready = false;
    reattach(false);
    stage.classList.remove('is-open', 'is-ready', 'is-torn');
    q('.letter-paper').setAttribute('aria-hidden', 'true');
    stub.tabIndex = -1;
    openButton.hidden = false; openButton.disabled = false;
    tearButton.hidden = true; tearButton.disabled = false;
    resetButton.hidden = true;
    reattachButton.hidden = true;
    status.textContent = t('ticketStatusIdle');
  }
  function openEnvelope() {
    if (!active || opened) return;
    opened = true;
    onCue?.('ticket');
    stage.classList.add('is-open');
    openButton.disabled = true;
    status.textContent = t('ticketStatusOpen');
    readyTimer = window.setTimeout(() => {
      if (!active || !opened) return;
      ready = true;
      stage.classList.add('is-ready');
      q('.letter-paper').removeAttribute('aria-hidden');
      stub.tabIndex = 0;
      openButton.hidden = true;
      tearButton.hidden = false;
      resetButton.hidden = false;
      status.textContent = t('ticketStatusReady');
      tearButton.focus({ preventScroll: true });
    }, reducedMotion ? 10 : 2100);
  }
  function tear() {
    if (!active || !ready || torn) return;
    cancelAnimationFrame(keyboardFrame);
    stub.style.transition = 'none';
    progress.classList.add('is-visible');
    if (reducedMotion) { setProgress(1); settleDetached(); return; }
    const start = tearProgress, began = performance.now();
    const step = (now) => {
      if (!active || !ready) return;
      const t = Math.min(1, (now - began) / 850);
      setProgress(start + (1 - start) * (1 - Math.pow(1 - t, 2)));
      if (t < 1) keyboardFrame = requestAnimationFrame(step);
      else settleDetached();
    };
    keyboardFrame = requestAnimationFrame(step);
  }
  function open() {
    if (active) return;
    opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    reset(); active = true;
    previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    overlay.hidden = false;
    dialog.scrollTop = 0;
    openButton.focus({ preventScroll: true });
    onOpen?.();
  }
  function close() {
    if (!active) return;
    active = false;
    overlay.hidden = true;
    document.body.style.overflow = previousBodyOverflow;
    reset();
    onClose?.();
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }
  stub.addEventListener('pointerdown', (event) => {
    if (!ready || drag || (event.pointerType === 'mouse' && event.button !== 0)) return;
    event.preventDefault();
    cancelAnimationFrame(settleFrame);
    cancelAnimationFrame(keyboardFrame);
    stub.setPointerCapture(event.pointerId);
    const paper = q('.letter-paper');
    // From BoardingPass.tsx: normalize for responsive scaling and keep the peak
    // reached by this gesture so broken fibers never heal when the hand retreats.
    drag = {
      id: event.pointerId, startX: event.clientX, startY: event.clientY,
      startProgress: tearProgress, peak: tearProgress,
      scale: paper.getBoundingClientRect().width / paper.offsetWidth,
      anchorX: torn ? event.clientX : undefined, anchorY: torn ? event.clientY : undefined,
      handX: pose.x, handY: pose.y,
    };
    stub.style.transition = 'none';
    stub.classList.add('is-dragging');
    progress.classList.toggle('is-visible', !torn);
    status.textContent = torn ? t('ticketStatusFreeDragging') : t('ticketStatusDragging');
  });
  stub.addEventListener('pointermove', (event) => {
    if (!drag || event.pointerId !== drag.id) return;
    if (drag.anchorX === undefined || drag.anchorY === undefined) {
      const dx = (event.clientX - drag.startX) / drag.scale;
      const dy = (event.clientY - drag.startY) / drag.scale;
      const distance = Math.max(0, dx * .65 + dy * .35 - 4);
      const next = Math.min(1, Math.max(drag.peak, drag.startProgress + distance / 115));
      drag.peak = next;
      setProgress(next);
      if (next >= 1) {
        drag.anchorX = event.clientX; drag.anchorY = event.clientY;
        drag.handX = pose.x; drag.handY = pose.y;
      }
      return;
    }
    pose.x = Math.max(-50, Math.min(125, drag.handX + (event.clientX - drag.anchorX) / drag.scale));
    pose.y = Math.max(-70, Math.min(110, drag.handY + (event.clientY - drag.anchorY) / drag.scale));
    pose.angle = 4 + pose.x * .035;
    renderPose();
  });
  function endGesture(event) {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    if (stub.hasPointerCapture(event.pointerId)) stub.releasePointerCapture(event.pointerId);
    stub.classList.remove('is-dragging');
    if (torn) settleDetached();
    else {
      stub.style.transition = reducedMotion ? 'none' : 'transform .45s cubic-bezier(.2,1.3,.4,1)';
      pose = { x: 0, y: 0, angle: 4 * tearProgress }; renderPose();
      progress.classList.toggle('is-visible', tearProgress > 0);
      status.textContent = tearProgress > 0 ? t('ticketStatusProgressRemain', { percent: Math.round(tearProgress * 100) }) : t('ticketStatusSpring');
    }
  }
  stub.addEventListener('pointerup', endGesture);
  stub.addEventListener('pointercancel', endGesture);
  stub.addEventListener('lostpointercapture', endGesture);
  stub.addEventListener('keydown', (event) => {
    if (!ready) return;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (!torn) {
        cancelAnimationFrame(keyboardFrame);
        progress.classList.add('is-visible');
        setProgress(tearProgress + .1);
        if (torn) settleDetached();
      }
    } else if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); tear(); }
  });
  q('.letter-close').addEventListener('click', close);
  q('.letter-return').addEventListener('click', close);
  q('.letter-envelope').addEventListener('click', (event) => {
    if (!opened && !event.target.closest('.ticket-stub')) openEnvelope();
  });
  openButton.addEventListener('click', openEnvelope);
  tearButton.addEventListener('click', tear);
  reattachButton.addEventListener('click', () => reattach());
  resetButton.addEventListener('click', () => { reset(); openButton.focus(); });
  overlay.addEventListener('click', (event) => { if (event.target === overlay) close(); });
  const keyHandler = (event) => {
    if (!active) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
    if (event.key !== 'Tab') return;
    const focusable = [...dialog.querySelectorAll('button:not([disabled]),a[href],[tabindex="0"]')].filter((element) => !element.hidden && element.getClientRects().length > 0);
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (!first) { event.preventDefault(); dialog.focus(); return; }
    if (event.shiftKey && (document.activeElement === first || !dialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }
  };
  document.addEventListener('keydown', keyHandler, true);
  setProgress(0, false);
  renderLocale();
  return {
    open,
    close,
    destroy() { close(); unregisterLocale(); document.removeEventListener('keydown', keyHandler, true); overlay.remove(); style.remove(); },
  };
}
