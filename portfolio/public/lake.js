const lake = document.querySelector('.lake');
const motion = document.querySelector('.motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const active = () => !reduced.matches && !document.documentElement.classList.contains('paused');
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
// The static HTML target stays in place even when the float is in the air.
rig.querySelector('.bob').addEventListener('click', () => lake.querySelector('.dive').click());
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

// A low-resolution veil keeps a soft brush trail without reading pixels.
// Refill only while the trail fades, never in a permanent render loop.
const surface = fog.getContext('2d');
const trail = document.createElement('canvas');
const ctx = trail.getContext('2d');
let mist;
function drawFog() {
  surface.globalCompositeOperation = 'copy';
  surface.fillStyle = mist;
  surface.fillRect(0, 0, fog.width, fog.height);
  surface.globalCompositeOperation = 'destination-in';
  surface.drawImage(trail, 0, 0);
}

let lastPoint;
let refillFrame;
let lastDraw;
let lastMove;
function refill(now) {
  if (!active() || now - lastMove > 4500) {
    ctx.fillRect(0, 0, fog.width, fog.height);
    drawFog();
    refillFrame = 0;
    lastPoint = null;
    return;
  }
  ctx.globalAlpha = 1 - Math.exp(-Math.max(0, now - lastDraw) / 920);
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
  const r = Math.max(24, Math.min(55, fog.width * .15));
  const steps = Math.max(1, Math.ceil(Math.hypot(x - from.x, y - from.y) / (r * .4)));
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let i = 1; i <= steps; i++) {
    const cx = from.x + (x - from.x) * i / steps;
    const cy = from.y + (y - from.y) * i / steps;
    const brush = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    brush.addColorStop(0, '#000');
    brush.addColorStop(.45, '#000e');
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

let frame;
let previousDepth;
function render() {
  frame = 0;
  const depth = clamp(window.scrollY / height);
  if (depth === previousDepth) return;
  previousDepth = depth;
  document.documentElement.classList.toggle('submerged', depth === 1);
  fog.style.opacity = .39 - depth * .32;
  if (!active()) return;
  lake.classList.toggle('casting', depth > 0);
  throwNet(clamp(depth / .6));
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
    mist = surface.createLinearGradient(0, 0, 0, fog.height);
    mist.addColorStop(0, '#f9fbf58c');
    mist.addColorStop(.3, '#f9fbf545');
    mist.addColorStop(.5, '#f9fbf58c');
    mist.addColorStop(.65, '#f9fbf5');
    mist.addColorStop(.83, '#f9fbf55c');
    mist.addColorStop(1, '#f9fbf599');
    ctx.fillRect(0, 0, fog.width, fog.height);
    drawFog();
  }
  previousDepth = null;
  render();
}

function syncMotion() {
  if (reduced.matches) {
    throwNet(0);
    lake.style.removeProperty('--drift');
  }
  previousDepth = null;
  render();
}

motion.addEventListener('click', () => {
  const paused = document.documentElement.classList.toggle('paused');
  motion.setAttribute('aria-pressed', String(paused));
  motion.setAttribute('aria-label', paused ? motion.dataset.play : motion.dataset.pause);
  syncMotion();
});
reduced.addEventListener('change', syncMotion);
window.addEventListener('resize', resize);
window.addEventListener('scroll', () => {
  if (!frame) frame = requestAnimationFrame(render);
}, { passive: true });
window.addEventListener('pointermove', wipe, { passive: true });
window.addEventListener('touchmove', event => wipe(event.touches[0]), { passive: true });
resize();
document.documentElement.classList.add('lake-ready');
