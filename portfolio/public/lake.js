const lake = document.querySelector('.lake');
const active = () => true;
const clamp = n => Math.min(1, Math.max(0, n));

const rig = lake.querySelector('.rig');
const cast = document.querySelector('.cast');
const line = document.querySelector('.line');
const arm = rig.querySelector('.throw-arm');
const net = rig.querySelector('.net');
const mesh = net.querySelector('.mesh');
const cord = net.querySelector('.cord');
const splash = rig.querySelector('.splash');
const fog = document.querySelector('.fog');
const diveLink = lake.querySelector('.dive');
const reelLink = document.querySelector('.reel');
const about = document.querySelector('#about');
let height;

// The free hand winds back, releases the net, then follows through.
// SVG coordinates are in the angler's own space, independent of screen size.
function throwNet(t) {
  const windup = clamp(t / .2);
  const flight = clamp((t - .2) / .55);
  const impact = clamp((t - .75) / .25);
  const angle = -65 * windup + 139 * Math.min(1, flight * 3) - 74 * impact;
  arm.setAttribute('transform', `rotate(${angle} 330 164)`);
  net.setAttribute('opacity', windup * (1 - impact));
  splash.setAttribute('opacity', impact === 1 ? 0 : Math.sin(Math.PI * impact));
  if (t === 0 || t === 1) return;

  const radians = angle * Math.PI / 180;
  const handX = 330 - 28 * Math.cos(radians) - 19 * Math.sin(radians);
  const handY = 164 - 28 * Math.sin(radians) + 19 * Math.cos(radians);
  const x = handX + (174 - handX) * flight;
  const y = handY + (255 - handY) * flight - 111 * Math.sin(Math.PI * flight);
  const spread = .08 + .92 * flight;
  const tilt = .12 + .6 * Math.sin(Math.PI * flight) + .12 * flight;
  mesh.setAttribute('transform', `translate(${x} ${y}) rotate(${(flight - 1) * 47}) scale(${spread} ${tilt})`);
  cord.setAttribute('d', `M${handX} ${handY} Q${(handX + x) / 2} ${(handY + y) / 2 + 26} ${x} ${y}`);
  splash.setAttribute('transform', `translate(174 255) scale(${.85 + impact * .55} ${.6 + impact})`);
}

// Reverse motion: lift the submerged net from the lake with a splash and haul it back to Huy's hand.
function retrieveNet(t) {
  if (t <= 0 || t >= 1) {
    throwNet(0);
    return;
  }
  const emerge = clamp(t / .22);
  const haul = clamp((t - .18) / .64);
  const settle = clamp((t - .82) / .18);
  const pullEase = haul * haul * (3 - 2 * haul);
  const angle = 42 * emerge - 84 * pullEase + 42 * settle;
  arm.setAttribute('transform', `rotate(${angle} 330 164)`);
  net.setAttribute('opacity', emerge * (1 - settle));
  splash.setAttribute('opacity', emerge < 1 ? Math.sin(Math.PI * emerge) : 0);

  const radians = angle * Math.PI / 180;
  const handX = 330 - 28 * Math.cos(radians) - 19 * Math.sin(radians);
  const handY = 164 - 28 * Math.sin(radians) + 19 * Math.cos(radians);
  const x = 174 + (handX - 174) * pullEase;
  const y = 255 + (handY - 255) * pullEase - 46 * Math.sin(Math.PI * pullEase);
  const spread = 1 - .84 * pullEase;
  const tilt = .24 + .42 * Math.sin(Math.PI * pullEase) + .12 * (1 - pullEase);
  mesh.setAttribute('transform', `translate(${x} ${y}) rotate(${-pullEase * 36}) scale(${spread} ${tilt})`);
  cord.setAttribute('d', `M${handX} ${handY} Q${(handX + x) / 2} ${(handY + y) / 2 + 10} ${x} ${y}`);
  splash.setAttribute('transform', `translate(174 255) scale(${.8 + emerge * .5} ${.55 + emerge * .7})`);
}

// Thicker mist with a small localized cursor brush that gently rolls back in.
const surface = fog.getContext('2d');
const trail = document.createElement('canvas');
const ctx = trail.getContext('2d');
const mistLayer = document.createElement('canvas');
const mistCtx = mistLayer.getContext('2d');
function buildMist(w, h) {
  mistLayer.width = w;
  mistLayer.height = h;
  mistCtx.clearRect(0, 0, w, h);
  // Subtle base haze, almost clear in upper sky, thicker near the lake surface.
  const base = mistCtx.createLinearGradient(0, 0, 0, h);
  base.addColorStop(0, 'rgba(240, 247, 245, 0.05)');
  base.addColorStop(.36, 'rgba(238, 246, 244, 0.14)');
  base.addColorStop(.58, 'rgba(241, 248, 246, 0.56)');
  base.addColorStop(.78, 'rgba(245, 251, 249, 0.78)');
  base.addColorStop(1, 'rgba(238, 246, 244, 0.62)');
  mistCtx.fillStyle = base;
  mistCtx.fillRect(0, 0, w, h);
  // Patchy organic mist banks hugging the treeline and water surface.
  const puffs = [
    [.08, .56, .34, .16, .62],
    [.28, .66, .38, .18, .72],
    [.52, .61, .32, .14, .48],
    [.76, .69, .36, .19, .78],
    [.94, .58, .30, .16, .66],
    [.18, .80, .42, .18, .82],
    [.44, .84, .36, .16, .68],
    [.68, .82, .40, .17, .75],
    [.88, .86, .34, .18, .70],
    [.36, .46, .28, .12, .26],
    [.72, .44, .30, .13, .30],
    [.12, .38, .24, .11, .18]
  ];
  for (const [px, py, rx, ry, a] of puffs) {
    mistCtx.save();
    mistCtx.translate(px * w, py * h);
    mistCtx.scale(1, (ry * h) / (rx * w));
    const g = mistCtx.createRadialGradient(0, 0, 0, 0, 0, rx * w);
    g.addColorStop(0, `rgba(244, 250, 248, ${a})`);
    g.addColorStop(.52, `rgba(241, 248, 246, ${(a * .45).toFixed(2)})`);
    g.addColorStop(1, 'rgba(241, 248, 246, 0)');
    mistCtx.fillStyle = g;
    mistCtx.beginPath();
    mistCtx.arc(0, 0, rx * w, 0, Math.PI * 2);
    mistCtx.fill();
    mistCtx.restore();
  }
}
function drawFog() {
  surface.globalCompositeOperation = 'copy';
  surface.drawImage(mistLayer, 0, 0);
  surface.globalCompositeOperation = 'destination-in';
  surface.drawImage(trail, 0, 0);
}

let lastPoint;
let refillFrame;
let lastDraw;
let lastMove;
function refill(now) {
  if (!active() || now - lastMove > 3600) {
    ctx.fillRect(0, 0, fog.width, fog.height);
    drawFog();
    refillFrame = 0;
    lastPoint = null;
    return;
  }
  ctx.globalAlpha = 1 - Math.exp(-Math.max(0, now - lastDraw) / 860);
  ctx.fillRect(0, 0, fog.width, fog.height);
  ctx.globalAlpha = 1;
  drawFog();
  lastDraw = now;
  refillFrame = requestAnimationFrame(refill);
}

function wipe({ clientX, clientY }) {
  if (!active() || !ctx || !surface) return;
  const x = clientX / 4;
  const y = clientY / 4;
  const now = performance.now();
  const from = lastPoint && now - lastMove < 100 ? lastPoint : { x, y };
  const r = Math.max(11, Math.min(22, fog.width * .055));
  const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / (r * .35)));
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 1; i <= steps; i++) {
    const cx = from.x + (x - from.x) * i / steps;
    const cy = from.y + (y - from.y) * i / steps;
    const brush = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    brush.addColorStop(0, '#000');
    brush.addColorStop(.38, '#000c');
    brush.addColorStop(1, 'transparent');
    ctx.fillStyle = brush;
    ctx.fillRect(cx - r, cy - r, 2 * r, 2 * r);
  }
  ctx.restore();
  drawFog();
  lastPoint = { x, y };
  lastMove = now;
  if (!refillFrame) {
    lastDraw = now;
    refillFrame = requestAnimationFrame(refill);
  }
}

// Reference-style dive & reel transitions:
// First downward scroll (or clicking the float) plays the cast, then glides underwater.
let state = window.scrollY > 2 ? 'under' : 'surface';
let transitionFrame = 0;
const diveTarget = () => about ? scrollY + about.getBoundingClientRect().top - innerHeight * .26 : height;

function easeScroll(to, duration, done) {
  const from = window.scrollY;
  const start = performance.now();
  const step = now => {
    transitionFrame = 0;
    if (!active()) return;
    const p = Math.min((now - start) / duration, 1);
    const eased = p < .5 ? 4 * p * p * p : 1 - ((-2 * p + 2) ** 3) / 2;
    window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
    if (p < 1) transitionFrame = requestAnimationFrame(step);
    else done();
  };
  transitionFrame = requestAnimationFrame(step);
}

function startDive() {
  if (state === 'diving' || state === 'reeling') return;
  if (!active()) {
    window.scrollTo({ top: diveTarget(), behavior: 'instant' });
    state = 'under';
    return;
  }
  state = 'diving';
  lake.classList.add('casting');
  const castStart = performance.now();
  const castDur = 760;
  const playCast = now => {
    transitionFrame = 0;
    if (!active()) return;
    const t = clamp((now - castStart) / castDur);
    throwNet(t);
    if (t < 1) {
      transitionFrame = requestAnimationFrame(playCast);
    } else {
      easeScroll(diveTarget(), 1450, () => {
        state = 'under';
        lake.classList.remove('casting');
        throwNet(0);
      });
    }
  };
  transitionFrame = requestAnimationFrame(playCast);
}

function playRetrieve() {
  state = 'reeling';
  lake.classList.add('casting');
  const start = performance.now();
  const dur = 780;
  const step = now => {
    transitionFrame = 0;
    if (!active()) return;
    const t = clamp((now - start) / dur);
    retrieveNet(t);
    if (t < 1) {
      transitionFrame = requestAnimationFrame(step);
    } else {
      state = 'surface';
      lake.classList.remove('casting');
      throwNet(0);
    }
  };
  transitionFrame = requestAnimationFrame(step);
}

function startReel() {
  if (state === 'diving' || state === 'reeling') return;
  if (!active()) {
    window.scrollTo({ top: 0, behavior: 'instant' });
    state = 'surface';
    return;
  }
  state = 'reeling';
  const dur = Math.min(Math.max(window.scrollY * .45, 750), 1600);
  easeScroll(0, dur, playRetrieve);
}

rig.querySelector('.bob').addEventListener('click', e => { e.preventDefault(); startDive(); });
diveLink?.addEventListener('click', e => { e.preventDefault(); startDive(); });
reelLink?.addEventListener('click', e => { e.preventDefault(); startReel(); });

window.addEventListener('wheel', e => {
  if (e.ctrlKey || e.metaKey) return;
  if (state === 'diving' || state === 'reeling') {
    e.preventDefault();
  } else if (state === 'surface' && active() && e.deltaY > 0 && window.scrollY < 2) {
    e.preventDefault();
    startDive();
  }
}, { passive: false });

let frame;
let previousDepth;
function render() {
  frame = 0;
  const depth = clamp(window.scrollY / height);
  if (depth === previousDepth) return;
  previousDepth = depth;
  document.documentElement.classList.toggle('submerged', depth === 1);
  fog.style.opacity = Math.max(0, .58 - depth * .55);
  if (depth > .35 && state === 'surface') state = 'under';
  if (window.scrollY < 2 && state === 'under') {
    playRetrieve();
    return;
  }
  if (!active()) return;
  if (state !== 'diving' && state !== 'reeling') {
    lake.classList.toggle('casting', depth > 0 && depth < .62);
    if (depth > 0 && depth < .62) throwNet(clamp(depth / .6));
    else throwNet(0);
  }
  lake.style.setProperty('--drift', `${depth * height * .13}px`);
}

function resize() {
  height = lake.offsetHeight;
  const start = rig.offsetLeft / cast.clientWidth * 100;
  const end = line.offsetLeft / cast.clientWidth * 100;
  cast.querySelector('path').setAttribute('d', `M${start} 0 C${start} 80 ${end} 30 ${end} 100`);
  if (ctx && surface) {
    trail.width = fog.width = Math.ceil(innerWidth / 4);
    trail.height = fog.height = Math.ceil(innerHeight / 4);
    buildMist(fog.width, fog.height);
    ctx.fillRect(0, 0, fog.width, fog.height);
    drawFog();
  }
  previousDepth = null;
  render();
}

window.addEventListener('resize', resize);
window.addEventListener('scroll', () => {
  if (!frame) frame = requestAnimationFrame(render);
}, { passive: true });
window.addEventListener('pointermove', wipe, { passive: true });
window.addEventListener('touchmove', event => {
  if (event.touches[0]) wipe(event.touches[0]);
}, { passive: true });
resize();
document.documentElement.classList.add('lake-ready');
