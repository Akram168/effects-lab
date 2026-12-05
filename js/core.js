'use strict';
/* ================= Effects Lab — core helpers ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];

function el(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const k in props) {
    const v = props[k];
    if (v == null || v === false) continue;
    if (k === 'style' && typeof v === 'object') {
      for (const s in v) { if (s.startsWith('--')) e.style.setProperty(s, v[s]); else e.style[s] = v[s]; }
    } else if (k === 'class') e.className = v;
    else if (k === 'html') e.innerHTML = v;
    else if (k.startsWith('on') && typeof v === 'function') e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c)));
  return e;
}

const EASE = {
  easeOutExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  easeOutCubic: t => 1 - Math.pow(1 - t, 3),
  easeInOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  easeOutBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  easeOutElastic: t => t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * (2 * Math.PI / 3)) + 1,
  easeOutBounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
  linear: t => t,
};
const CSS_EASE = { 'ease-out': 'cubic-bezier(.22,1,.36,1)', spring: 'cubic-bezier(.34,1.56,.64,1)', 'ease-in-out': 'cubic-bezier(.65,0,.35,1)', linear: 'linear', 'back-in-out': 'cubic-bezier(.68,-0.6,.32,1.6)' };

const TITLES = ['Nebula', 'Aurora', 'Solstice', 'Horizon', 'Lumen', 'Drift', 'Echo', 'Ember', 'Tidal', 'Zenith', 'Halcyon', 'Mirage'];
const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur'.split(' ');
function lorem(n) { const o = []; for (let i = 0; i < n; i++) o.push(LOREM[(i * 7 + n) % LOREM.length]); const s = o.join(' '); return s[0].toUpperCase() + s.slice(1) + '.'; }

/* Generated landscape "photos" (no external images needed) */
const SCENE_CACHE = {};
function sceneSrc(i) {
  i = ((i % 12) + 12) % 12;
  if (SCENE_CACHE[i]) return SCENE_CACHE[i];
  const h = [262, 198, 330, 18, 160, 45, 290, 120, 220, 0, 180, 80][i];
  const sx = 60 + (i * 73) % 280, sy = 70 + (i * 29) % 60;
  const m1 = 150 + (i * 17) % 50, m2 = 110 + (i * 23) % 50;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" width="800" height="600"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="hsl(${h},65%,18%)"/><stop offset=".78" stop-color="hsl(${h + 35},80%,62%)"/></linearGradient><radialGradient id="s"><stop offset="0" stop-color="hsl(${h + 50},100%,88%)"/><stop offset="1" stop-color="hsl(${h + 50},100%,70%)" stop-opacity="0"/></radialGradient></defs><rect width="400" height="300" fill="url(#g)"/><circle cx="${sx}" cy="${sy}" r="75" fill="url(#s)"/><circle cx="${sx}" cy="${sy}" r="26" fill="hsl(${h + 50},100%,90%)"/><path d="M0 210 L60 ${m1} L110 190 L170 ${m2} L240 185 L300 ${m1 - 10} L360 175 L400 150 V300 H0Z" fill="hsl(${h},45%,26%)"/><path d="M0 248 L80 208 L150 240 L230 200 L320 238 L400 210 V300 H0Z" fill="hsl(${h},50%,12%)"/></svg>`;
  return SCENE_CACHE[i] = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const sceneBG = i => `url("${sceneSrc(i)}")`;

let NOISE_URL = null;
function noiseURL() {
  if (NOISE_URL) return NOISE_URL;
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), d = g.createImageData(128, 128);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255 | 0; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
  g.putImageData(d, 0, 0);
  return NOISE_URL = cv.toDataURL();
}
function hexRgb(hex) { hex = hex.replace('#', ''); if (hex.length === 3) hex = hex.split('').map(x => x + x).join(''); const n = parseInt(hex, 16); return `${n >> 16 & 255},${n >> 8 & 255},${n & 255}`; }
function shade(hex, amt) {
  const [r, g, b] = hexRgb(hex).split(',').map(Number);
  const t = amt > 0 ? 255 : 0, k = Math.min(1, Math.abs(amt));
  const f = v => Math.round(v + (t - v) * k).toString(16).padStart(2, '0');
  return '#' + f(r) + f(g) + f(b);
}
const accent = () => getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#7c5cff';

/* 3D helpers */
function rot(p, ax, ay) {
  const [x, y, z] = p; const cy = Math.cos(ay), sy = Math.sin(ay);
  const x1 = x * cy + z * sy, z1 = -x * sy + z * cy; const cx = Math.cos(ax), sx = Math.sin(ax);
  return [x1, y * cx - z1 * sx, y * sx + z1 * cx];
}
function shapePoints(kind, n) {
  const P = [];
  if (kind === 'sphere') { const ga = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = i * ga; P.push([Math.cos(a) * r, y, Math.sin(a) * r]); } }
  else if (kind === 'torus') { for (let i = 0; i < n; i++) { const u = Math.random() * Math.PI * 2, v = Math.random() * Math.PI * 2, R = .72, r = .3; P.push([(R + r * Math.cos(v)) * Math.cos(u), r * Math.sin(v), (R + r * Math.cos(v)) * Math.sin(u)]); } }
  else if (kind === 'helix') { for (let i = 0; i < n; i++) { const t = i / n, a = t * Math.PI * 8, s = i % 2 ? Math.PI : 0; P.push([Math.cos(a + s) * .55, t * 2 - 1, Math.sin(a + s) * .55]); } }
  else if (kind === 'cube') { const k = Math.max(2, Math.round(Math.cbrt(n))); for (let x = 0; x < k; x++) for (let y = 0; y < k; y++) for (let z = 0; z < k; z++) P.push([x / (k - 1) * 1.3 - .65, y / (k - 1) * 1.3 - .65, z / (k - 1) * 1.3 - .65]); }
  else if (kind === 'wave') { const k = Math.max(2, Math.round(Math.sqrt(n))); for (let x = 0; x < k; x++) for (let z = 0; z < k; z++) P.push([x / (k - 1) * 2 - 1, 0, z / (k - 1) * 2 - 1]); }
  else if (kind === 'galaxy') { for (let i = 0; i < n; i++) { const arm = i % 3, d = Math.pow(Math.random(), .7), a = arm * Math.PI * 2 / 3 + d * 5 + rand(-.3, .3) * (1 - d * .5); P.push([Math.cos(a) * d, rand(-.06, .06) * (1 - d), Math.sin(a) * d]); } }
  return P;
}

/* Per-demo lifecycle context: everything registered here is cleaned up on remount */
function makeCtx(stage) {
  const fns = [], T = new Set(), I = new Set(); let alive = true;
  const c = {
    el: stage,
    get alive() { return alive; },
    raf(fn) {
      let id, last = performance.now();
      const loop = now => { if (!alive) return; const dt = Math.min(.05, (now - last) / 1000); last = now; fn(dt, now / 1000); id = requestAnimationFrame(loop); };
      id = requestAnimationFrame(loop); fns.push(() => cancelAnimationFrame(id));
    },
    on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); fns.push(() => t.removeEventListener(ev, fn, opt)); },
    timeout(fn, ms) { const id = setTimeout(() => { T.delete(id); if (alive) fn(); }, ms); T.add(id); return id; },
    clearTimeout(id) { clearTimeout(id); T.delete(id); },
    interval(fn, ms) { const id = setInterval(fn, ms); I.add(id); return id; },
    clearInterval(id) { clearInterval(id); I.delete(id); },
    wait(ms) { return new Promise(r => c.timeout(r, ms)); },
    cleanup(fn) { fns.push(fn); },
    observe(target, fn) { const ro = new ResizeObserver(fn); ro.observe(target); fns.push(() => ro.disconnect()); },
    scroller() { const s = el('div', { class: 'scroller' }); stage.append(s); return s; },
    canvas() {
      const cv = el('canvas', { class: 'fill' }); stage.append(cv);
      const g = cv.getContext('2d'); const s = { cv, g, w: 1, h: 1, onresize: null };
      const fit = () => { const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 2); if (s.w === w && s.h === h && cv.width === Math.round(w * d)) return; s.w = w; s.h = h; cv.width = Math.round(w * d); cv.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0); s.onresize && s.onresize(); };
      fit(); c.observe(stage, fit); return s;
    },
    destroy() { alive = false; fns.forEach(f => { try { f(); } catch (e) { } }); fns.length = 0; T.forEach(clearTimeout); I.forEach(clearInterval); T.clear(); I.clear(); },
  };
  return c;
}

const CATS = [
  { id: 'scroll', name: 'Scroll effects', icon: '↕', blurb: 'Things that happen while the visitor scrolls.' },
  { id: 'slider', name: 'Sliders & carousels', icon: '⇆', blurb: 'Ways to show many items in one space.' },
  { id: 'mouse', name: 'Mouse & hover', icon: '◎', blurb: 'Effects that react to the cursor.' },
  { id: 'text', name: 'Text effects', icon: 'Aa', blurb: 'Animated typography.' },
  { id: 'bg', name: 'Backgrounds & visuals', icon: '✦', blurb: 'Eye-catching backdrops, 3D and shaders.' },
  { id: 'page', name: 'Loading & interactions', icon: '⟳', blurb: 'Preloaders, transitions and micro-interactions.' },
  { id: 'layout', name: 'Layout & UI', icon: '▦', blurb: 'Modern layout patterns and components.' },
];
const DEMOS = [];
function demo(d) { DEMOS.push(d); }
