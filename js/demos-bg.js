'use strict';
/* ================= BACKGROUNDS & VISUALS ================= */

demo({
  id: 'particles', cat: 'bg', title: 'Particles network', aka: 'constellation background, particles.js',
  desc: 'Floating dots connected by lines when close. The mouse can grab, push or pull them.',
  tags: ['tsParticles', 'particles.js', 'canvas'], h: 380, hint: 'Move the mouse · click to add',
  controls: [
    { type: 'range', key: 'count', label: 'Particles', min: 10, max: 400, value: 110 },
    { type: 'range', key: 'link', label: 'Link distance', min: 0, max: 220, value: 120 },
    { type: 'range', key: 'speed', label: 'Speed', min: .1, max: 4, step: .1, value: .7 },
    { type: 'range', key: 'size', label: 'Dot size', min: .5, max: 6, step: .5, value: 2 },
    { type: 'select', key: 'mouse', label: 'Mouse interaction', options: ['grab', 'repel', 'attract', 'bubble', 'none'], value: 'grab' },
    { type: 'color', key: 'color', label: 'Colour', value: '#7c5cff' },
  ],
  mount(c, o) {
    const cv = c.canvas(), s = c.el;
    const P = Array.from({ length: o.count }, () => ({ x: rand(0, cv.w), y: rand(0, cv.h), vx: rand(-1, 1), vy: rand(-1, 1) }));
    let mx = -1e4, my = -1e4;
    c.on(s, 'pointermove', e => { const r = s.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    c.on(s, 'pointerleave', () => { mx = my = -1e4; });
    c.on(s, 'click', () => { for (let i = 0; i < 4; i++) P.push({ x: mx, y: my, vx: rand(-1, 1), vy: rand(-1, 1) }); });
    const rgb = hexRgb(o.color);
    c.raf(() => {
      const { g, w, h } = cv; g.clearRect(0, 0, w, h); const L = o.link, L2 = L * L;
      for (const p of P) {
        p.x += p.vx * o.speed; p.y += p.vy * o.speed;
        if (p.x < 0 || p.x > w) p.vx *= -1; if (p.y < 0 || p.y > h) p.vy *= -1;
        p.x = clamp(p.x, 0, w); p.y = clamp(p.y, 0, h);
        const dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy);
        if (d < 140 && d > .1) { if (o.mouse === 'repel') { p.x += dx / d * 3; p.y += dy / d * 3; } else if (o.mouse === 'attract') { p.x -= dx / d * 1.5; p.y -= dy / d * 1.5; } }
      }
      g.lineWidth = 1;
      for (let i = 0; i < P.length; i++) {
        const a = P[i];
        for (let j = i + 1; j < P.length; j++) { const b = P[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy; if (d2 < L2) { g.strokeStyle = `rgba(${rgb},${(1 - Math.sqrt(d2) / L) * .5})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } }
        if (o.mouse === 'grab') { const d = Math.hypot(a.x - mx, a.y - my); if (d < 180) { g.strokeStyle = `rgba(${rgb},${(1 - d / 180) * .9})`; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(mx, my); g.stroke(); } }
      }
      g.fillStyle = `rgb(${rgb})`;
      for (const p of P) { let r = o.size; if (o.mouse === 'bubble') { const d = Math.hypot(p.x - mx, p.y - my); if (d < 120) r *= 1 + (1 - d / 120) * 3; } g.beginPath(); g.arc(p.x, p.y, r, 0, 7); g.fill(); }
    });
  }
});

demo({
  id: 'aurora', cat: 'bg', title: 'Aurora / blob background', aka: 'gradient blobs, glow orbs',
  desc: 'Big blurred colour blobs drifting slowly behind the content. Very popular on SaaS landing pages.',
  tags: ['CSS filter: blur', 'Framer Motion', 'Aceternity UI'], h: 360,
  controls: [
    { type: 'range', key: 'blobs', label: 'Blobs', min: 2, max: 8, value: 5 },
    { type: 'range', key: 'blur', label: 'Blur', min: 20, max: 200, value: 90 },
    { type: 'range', key: 'speed', label: 'Speed', min: .1, max: 3, step: .1, value: 1 },
    { type: 'range', key: 'hue', label: 'Base hue', min: 0, max: 360, value: 250 },
    { type: 'range', key: 'spread', label: 'Colour spread', min: 10, max: 200, value: 120 },
    { type: 'range', key: 'bsize', label: 'Blob size (%)', min: 20, max: 80, value: 45 },
    { type: 'check', key: 'dark', label: 'Dark background', value: true },
    { type: 'check', key: 'text', label: 'Show content on top', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.style.background = o.dark ? '#05060a' : '#f3f4f8';
    const layer = el('div', { class: 'fill', style: { filter: `blur(${o.blur}px)`, transform: 'scale(1.2)' } }); s.append(layer);
    const B = Array.from({ length: o.blobs }, (_, i) => { const b = el('div', { class: 'au-blob', style: { background: `hsl(${(o.hue + i * o.spread / o.blobs) % 360},90%,${o.dark ? 55 : 65}%)`, width: o.bsize + '%', height: o.bsize * 1.6 + '%', mixBlendMode: o.dark ? 'screen' : 'multiply' } }); layer.append(b); return { b, fx: rand(.3, 1), fy: rand(.3, 1), ph: rand(0, 6) }; });
    if (o.text) s.append(el('div', { class: 'fill center au-text', style: { color: o.dark ? '#fff' : '#111' } }, el('div', {}, el('h4', {}, 'Aurora background'), el('p', {}, 'Soft blurred blobs drifting slowly'))));
    c.raf((dt, t) => { const T = t * o.speed * .4, W = s.clientWidth, H = s.clientHeight; B.forEach(k => { const x = 50 + Math.sin(T * k.fx + k.ph) * 35, y = 40 + Math.cos(T * k.fy + k.ph * 1.3) * 30; k.b.style.transform = `translate(-50%,-50%) translate(${x / 100 * W}px,${y / 100 * H}px) rotate(${T * 20 * k.fx}deg)`; }); });
  }
});

demo({
  id: 'gradient', cat: 'bg', title: 'Animated & mesh gradients', aka: 'moving gradient background',
  desc: 'Soft colours that shift slowly — linear flow, spinning conic, pulsing radial, or a Stripe-style mesh.',
  tags: ['CSS gradients', 'Stripe mesh gradient', 'Granim.js'], h: 340,
  controls: [
    { type: 'select', key: 'type', label: 'Type', options: ['mesh', 'linear flow', 'conic spin', 'radial pulse'], value: 'mesh' },
    { type: 'color', key: 'c1', label: 'Colour 1', value: '#7c5cff' },
    { type: 'color', key: 'c2', label: 'Colour 2', value: '#00d4ff' },
    { type: 'color', key: 'c3', label: 'Colour 3', value: '#ff4d8d' },
    { type: 'color', key: 'c4', label: 'Colour 4 (base)', value: '#120f2e' },
    { type: 'range', key: 'speed', label: 'Cycle time (s)', min: 2, max: 40, value: 12 },
    { type: 'range', key: 'angle', label: 'Angle (linear)', min: 0, max: 360, value: 135 },
    { type: 'check', key: 'soft', label: 'Extra soft (blur)', value: true },
  ],
  mount(c, o) {
    const s = c.el; const g = el('div', { class: 'fill', style: { filter: o.soft && o.type !== 'linear flow' ? 'blur(30px)' : 'none', transform: o.soft ? 'scale(1.15)' : 'none' } }); s.append(g);
    s.append(el('div', { class: 'fill center ag-text' }, el('h4', {}, o.type)));
    const cols = [o.c1, o.c2, o.c3, o.c4];
    if (o.type === 'linear flow') { g.style.backgroundImage = `linear-gradient(${o.angle}deg,${cols.join(',')},${o.c1})`; g.style.backgroundSize = '400% 400%'; }
    c.raf((dt, t) => {
      const a = t / o.speed * Math.PI * 2;
      if (o.type === 'linear flow') g.style.backgroundPosition = `${50 + Math.sin(a) * 50}% ${50 + Math.cos(a) * 50}%`;
      else if (o.type === 'conic spin') g.style.background = `conic-gradient(from ${a * 57.3}deg at 50% 50%, ${cols.join(',')}, ${o.c1})`;
      else if (o.type === 'radial pulse') g.style.background = `radial-gradient(circle at ${50 + Math.sin(a) * 20}% ${50 + Math.cos(a * 1.3) * 20}%, ${o.c1}, ${o.c2} ${30 + Math.sin(a * 2) * 10}%, ${o.c3} 60%, ${o.c4})`;
      else {
        const p = (k, f) => [50 + Math.sin(a * f + k) * 40, 50 + Math.cos(a * f * 1.2 + k * 2) * 40];
        const [x1, y1] = p(0, 1), [x2, y2] = p(2, .8), [x3, y3] = p(4, 1.3);
        g.style.background = `radial-gradient(at ${x1}% ${y1}%, ${o.c1} 0, transparent 55%), radial-gradient(at ${x2}% ${y2}%, ${o.c2} 0, transparent 55%), radial-gradient(at ${x3}% ${y3}%, ${o.c3} 0, transparent 55%), ${o.c4}`;
      }
    });
  }
});

demo({
  id: 'glass', cat: 'bg', title: 'Glassmorphism', aka: 'frosted glass UI',
  desc: 'See-through frosted panels with a blurred background behind them.',
  tags: ['CSS backdrop-filter', 'Tailwind backdrop-blur'], h: 380,
  controls: [
    { type: 'range', key: 'blur', label: 'Blur', min: 0, max: 40, value: 16 },
    { type: 'range', key: 'alpha', label: 'Transparency (white %)', min: 0, max: .7, step: .01, value: .12 },
    { type: 'range', key: 'sat', label: 'Saturation (%)', min: 100, max: 250, value: 180 },
    { type: 'range', key: 'border', label: 'Border brightness', min: 0, max: .8, step: .05, value: .3 },
    { type: 'range', key: 'radius', label: 'Corner radius', min: 0, max: 48, value: 24 },
    { type: 'check', key: 'noise', label: 'Noise texture', value: false },
    { type: 'check', key: 'anim', label: 'Animate background', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.style.background = '#0b0b18';
    const blobs = [['#7c5cff', 22, 25, 220], ['#ff4d8d', 70, 55, 200], ['#00d4ff', 45, 80, 170], ['#ffb020', 80, 15, 120]].map(([col, x, y, sz]) => { const b = el('div', { class: 'gs-blob', style: { background: col, width: sz + 'px', height: sz + 'px', left: x + '%', top: y + '%' } }); s.append(b); return b; });
    const card = el('div', { class: 'gs-card' }, el('div', { class: 'gs-top' }, el('div', { class: 'gs-chip' }), el('b', {}, 'GLASS')), el('div', { class: 'gs-num' }, '4821  ••••  ••••  2049'), el('div', { class: 'gs-row' }, el('span', {}, 'J. DOE'), el('span', {}, '12/29')));
    const nav = el('div', { class: 'gs-nav' }, el('b', {}, '◆'), el('span', {}, 'Home'), el('span', {}, 'Work'), el('span', {}, 'Contact'));
    [card, nav].forEach(x => { const bf = `blur(${o.blur}px) saturate(${o.sat}%)`; x.style.backdropFilter = bf; x.style.webkitBackdropFilter = bf; x.style.backgroundColor = `rgba(255,255,255,${o.alpha})`; x.style.border = `1px solid rgba(255,255,255,${o.border})`; x.style.borderRadius = o.radius + 'px'; if (o.noise) { x.style.backgroundImage = `url(${noiseURL()})`; x.style.backgroundBlendMode = 'overlay'; x.style.backgroundSize = '128px'; } });
    s.append(nav, el('div', { class: 'fill center' }, card));
    if (o.anim) c.raf((dt, t) => blobs.forEach((b, i) => b.style.transform = `translate(-50%,-50%) translate(${Math.sin(t * .6 + i * 2) * 60}px,${Math.cos(t * .5 + i) * 40}px)`));
    else blobs.forEach(b => b.style.transform = 'translate(-50%,-50%)');
  }
});

demo({
  id: 'neumorph', cat: 'bg', title: 'Neumorphism', aka: 'soft UI',
  desc: 'Soft, raised (or pressed-in) shapes made of light and dark shadows on the same colour. Click the small buttons.',
  tags: ['CSS box-shadow', 'neumorphism.io'], h: 380, hint: 'Click the small buttons & switch',
  controls: [
    { type: 'select', key: 'shape', label: 'Big shape', options: ['flat', 'pressed', 'concave', 'convex'], value: 'flat' },
    { type: 'range', key: 'dist', label: 'Shadow distance', min: 2, max: 40, value: 14 },
    { type: 'range', key: 'blur', label: 'Shadow blur', min: 2, max: 80, value: 28 },
    { type: 'range', key: 'intensity', label: 'Intensity', min: .02, max: .5, step: .01, value: .16 },
    { type: 'range', key: 'radius', label: 'Corner radius', min: 0, max: 130, value: 36 },
    { type: 'range', key: 'size', label: 'Big shape size', min: 80, max: 260, value: 180 },
    { type: 'color', key: 'base', label: 'Base colour', value: '#e0e5ec' },
  ],
  mount(c, o) {
    const s = c.el, base = o.base; s.style.background = base; s.style.color = shade(base, -.55); s.classList.add('center');
    const dark = shade(base, -o.intensity), light = shade(base, Math.min(1, o.intensity * 3));
    const sh = (d, b, inset) => `${inset ? 'inset ' : ''}${d}px ${d}px ${b}px ${dark}, ${inset ? 'inset ' : ''}${-d}px ${-d}px ${b}px ${light}`;
    const bg = t => t === 'concave' ? `linear-gradient(145deg, ${shade(base, -.06)}, ${shade(base, .15)})` : t === 'convex' ? `linear-gradient(145deg, ${shade(base, .15)}, ${shade(base, -.06)})` : base;
    const big = el('div', { class: 'nm-big', style: { width: o.size + 'px', height: o.size + 'px', borderRadius: o.radius + 'px', background: bg(o.shape), boxShadow: sh(o.dist, o.blur, o.shape === 'pressed') } }, '✦');
    const small = ['♥', '★', '⚙', '☾'].map(ic => { const b = el('button', { class: 'nm-btn', style: { background: base, color: shade(base, -.5), boxShadow: sh(o.dist / 2.5, o.blur / 2.5, false), borderRadius: Math.min(o.radius, 26) / 1.5 + 'px' } }, ic); c.on(b, 'click', () => { const on = b.classList.toggle('on'); b.style.boxShadow = sh(o.dist / 2.5, o.blur / 2.5, on); b.style.color = on ? accent() : shade(base, -.5); }); return b; });
    const knob = el('i', { style: { background: base, boxShadow: sh(3, 6, false) } });
    const sw = el('button', { class: 'nm-sw', style: { background: base, boxShadow: sh(4, 8, true) } }, knob);
    c.on(sw, 'click', () => sw.classList.toggle('on'));
    const track = el('div', { class: 'nm-track', style: { background: base, boxShadow: sh(3, 6, true) } }, el('i', { style: { background: accent() } }));
    s.append(el('div', { class: 'nm-wrap' }, big, el('div', { class: 'nm-col' }, el('div', { class: 'nm-row' }, small), el('div', { class: 'nm-row' }, sw, track))));
  }
});

demo({
  id: 'grain', cat: 'bg', title: 'Noise / film grain', aka: 'grainy texture overlay',
  desc: 'A subtle film-grain texture over the page gives a premium, analogue feel. (Try "Grain" in the top bar for the whole page.)',
  tags: ['CSS + noise PNG', 'SVG feTurbulence'], h: 320,
  controls: [
    { type: 'range', key: 'opacity', label: 'Strength', min: 0, max: .6, step: .01, value: .2 },
    { type: 'range', key: 'scale', label: 'Grain size', min: 1, max: 4, step: .5, value: 1.5 },
    { type: 'select', key: 'blend', label: 'Blend mode', options: ['overlay', 'soft-light', 'multiply', 'screen', 'normal'], value: 'overlay' },
    { type: 'check', key: 'animated', label: 'Animated (TV static)', value: true },
    { type: 'range', key: 'fps', label: 'Animation FPS', min: 4, max: 30, value: 12 },
    { type: 'check', key: 'compare', label: 'Compare (left half without)', value: true },
  ],
  mount(c, o) {
    const s = c.el;
    s.append(el('div', { class: 'fill center', style: { backgroundImage: 'linear-gradient(135deg,#ff6b3d,#7c5cff 50%,#00d4ff)' } }, el('h4', { class: 'gr-title' }, 'Film grain')));
    const n = el('div', { class: 'fill gr-noise', style: { backgroundImage: `url(${noiseURL()})`, opacity: o.opacity, mixBlendMode: o.blend, backgroundSize: 128 * o.scale + 'px', clipPath: o.compare ? 'inset(0 0 0 50%)' : 'none' } }); s.append(n);
    if (o.compare) s.append(el('div', { class: 'gr-split' }));
    if (o.animated) { let acc = 0; c.raf(dt => { acc += dt; if (acc > 1 / o.fps) { acc = 0; n.style.backgroundPosition = `${rand(0, 200) | 0}px ${rand(0, 200) | 0}px`; } }); }
  }
});

demo({
  id: 'points3d', cat: 'bg', title: '3D shapes / point clouds', aka: 'WebGL 3D scene, globe',
  desc: 'A real 3D object made of points that rotates and can be dragged — the kind of thing Three.js is used for.',
  tags: ['Three.js', 'React Three Fiber', 'Spline'], h: 400, hint: 'Drag to rotate',
  controls: [
    { type: 'select', key: 'shape', label: 'Shape', options: ['sphere', 'torus', 'galaxy', 'helix', 'cube', 'wave'], value: 'sphere' },
    { type: 'range', key: 'points', label: 'Points', min: 100, max: 4000, step: 50, value: 1500 },
    { type: 'range', key: 'speed', label: 'Spin speed', min: 0, max: 3, step: .1, value: .5 },
    { type: 'range', key: 'size', label: 'Point size', min: .5, max: 5, step: .1, value: 1.8 },
    { type: 'color', key: 'color', label: 'Colour', value: '#00d4ff' },
    { type: 'check', key: 'rainbow', label: 'Rainbow', value: false },
    { type: 'check', key: 'depth', label: 'Fade with depth', value: true },
  ],
  mount(c, o) {
    const cv = c.canvas(), s = c.el; s.style.cursor = 'grab';
    const pts = shapePoints(o.shape, o.points);
    let ax = .4, ay = 0, vx = 0, vy = 0, drag = null;
    c.on(s, 'pointerdown', e => { drag = { x: e.clientX, y: e.clientY }; s.setPointerCapture(e.pointerId); });
    c.on(s, 'pointermove', e => { if (!drag) return; vy = (e.clientX - drag.x) * .005; vx = (e.clientY - drag.y) * .005; ay += vy; ax += vx; drag = { x: e.clientX, y: e.clientY }; });
    c.on(s, 'pointerup', () => drag = null);
    const rgb = hexRgb(o.color);
    c.raf((dt, t) => {
      const { g, w, h } = cv; g.clearRect(0, 0, w, h);
      if (!drag) { ay += o.speed * dt * .5 + vy; vy *= .95; ax += vx; vx *= .95; }
      const S = Math.min(w, h) * .38, proj = [];
      pts.forEach((p0, i) => {
        const p = o.shape === 'wave' ? [p0[0], Math.sin(p0[0] * 4 + t * 2) * .15 + Math.cos(p0[2] * 3 + t * 1.5) * .15, p0[2]] : p0;
        const r = rot(p, ax, ay), f = 2.6 / (2.6 + r[2]); proj.push([w / 2 + r[0] * S * f, h / 2 + r[1] * S * f, r[2], f, i]);
      });
      proj.sort((a, b) => b[2] - a[2]);
      for (const q of proj) {
        const a = o.depth ? clamp(.25 + (1 - q[2]) * .45, .08, 1) : 1, r = o.size * q[3];
        g.fillStyle = o.rainbow ? `hsla(${q[4] / pts.length * 360},90%,62%,${a})` : `rgba(${rgb},${a})`;
        g.fillRect(q[0] - r / 2, q[1] - r / 2, r, r);
      }
    });
  }
});

const SHADER_HEAD = `precision highp float;uniform float t;uniform vec2 r;uniform vec2 m;uniform float hue;uniform float sc;
vec3 pal(float x){return 0.5+0.5*cos(6.2831*(x+hue+vec3(0.0,0.33,0.67)));}
`;
const SHADERS = {
  liquid: `void main(){vec2 uv=gl_FragCoord.xy/r.y*sc;for(float i=1.0;i<8.0;i++){uv.x+=0.6/i*cos(i*2.5*uv.y+t+m.x*3.0);uv.y+=0.6/i*cos(i*1.5*uv.x+t+m.y*3.0);}float v=0.5+0.5*sin(uv.x+uv.y);gl_FragColor=vec4(pal(v*0.5+0.2)*(0.55+0.45*v),1.0);}`,
  plasma: `void main(){vec2 uv=(gl_FragCoord.xy-0.5*r)/r.y*sc;uv+=(m-0.5);float v=sin(uv.x*3.0+t)+sin(uv.y*3.0+t*1.3)+sin((uv.x+uv.y)*2.0+t*0.7)+sin(length(uv)*4.0-t*1.5);gl_FragColor=vec4(pal(v*0.15+t*0.03),1.0);}`,
  aurora: `void main(){vec2 uv=gl_FragCoord.xy/r;vec3 col=vec3(0.02,0.02,0.06);for(float i=0.0;i<5.0;i++){float y=0.5+(m.y-0.5)*0.4+0.15*sin(uv.x*sc*3.0+t*(0.5+i*0.2)+i*1.7)+0.05*sin(uv.x*sc*9.0-t+i);float d=abs(uv.y-y);col+=pal(i*0.12+uv.x*0.2)*0.012/(d+0.004);}gl_FragColor=vec4(col*0.6,1.0);}`,
  tunnel: `void main(){vec2 uv=(gl_FragCoord.xy-0.5*r)/r.y;uv-=(m-0.5)*0.4;float a=atan(uv.y,uv.x);float d=length(uv);float z=0.3*sc/(d+0.001)+t;float v=sin(z*4.0)*0.5+0.5;float s=sin(a*6.0+z*2.0)*0.5+0.5;vec3 c=pal(z*0.05+s*0.2)*(0.3+0.7*v)*smoothstep(0.0,0.5,d);gl_FragColor=vec4(c,1.0);}`,
  rings: `void main(){vec2 uv=(gl_FragCoord.xy-0.5*r)/r.y*sc;vec2 mm=(m-0.5)*vec2(r.x/r.y,1.0)*sc;float v=sin(length(uv-mm)*12.0-t*3.0)+sin(length(uv+mm)*12.0-t*3.0);gl_FragColor=vec4(pal(v*0.2+t*0.02)*(0.55+0.25*v),1.0);}`,
};

demo({
  id: 'shader', cat: 'bg', title: 'Shader backgrounds (WebGL)', aka: 'GLSL shader, fluid gradient',
  desc: 'Graphics drawn by the GPU every frame — liquid colours, tunnels, aurora lines. Super smooth and very "high-end".',
  tags: ['WebGL / GLSL', 'Three.js ShaderMaterial', 'Shadertoy', 'Curtains.js'], h: 380, hint: o => o.mouse ? 'Move the mouse' : '',
  controls: [
    { type: 'select', key: 'preset', label: 'Shader', options: Object.keys(SHADERS), value: 'liquid' },
    { type: 'range', key: 'speed', label: 'Speed', min: .1, max: 3, step: .1, value: 1 },
    { type: 'range', key: 'hue', label: 'Colour shift', min: 0, max: 1, step: .01, value: .6 },
    { type: 'range', key: 'scale', label: 'Scale / zoom', min: .5, max: 4, step: .1, value: 1.5 },
    { type: 'range', key: 'res', label: 'Resolution (lower = faster)', min: .25, max: 1, step: .05, value: .6 },
    { type: 'check', key: 'mouse', label: 'React to mouse', value: true },
  ],
  mount(c, o) {
    const s = c.el; const cv = el('canvas', { class: 'fill' }); s.append(cv);
    const gl = cv.getContext('webgl', { antialias: false });
    if (!gl) { s.append(el('div', { class: 'fill center' }, 'WebGL not available in this browser')); return; }
    c.cleanup(() => { const ext = gl.getExtension('WEBGL_lose_context'); ext && ext.loseContext(); });
    const mk = (type, src) => { const x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
    const pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, SHADER_HEAD + SHADERS[o.preset]));
    gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = n => gl.getUniformLocation(pr, n), ut = U('t'), ur = U('r'), um = U('m'), uh = U('hue'), us = U('sc');
    let mx = .5, my = .5, tmx = .5, tmy = .5, t0 = null;
    c.on(s, 'pointermove', e => { const r = s.getBoundingClientRect(); tmx = (e.clientX - r.left) / r.width; tmy = 1 - (e.clientY - r.top) / r.height; });
    c.raf((dt, t) => {
      if (t0 == null) t0 = t; const tt = t - t0, d = Math.min(devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(s.clientWidth * o.res * d)), h = Math.max(1, Math.floor(s.clientHeight * o.res * d));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
      if (o.mouse) { mx = lerp(mx, tmx, .05); my = lerp(my, tmy, .05); } else { mx = .5 + .25 * Math.cos(tt * .3); my = .5 + .25 * Math.sin(tt * .4); }
      gl.uniform1f(ut, tt * o.speed); gl.uniform2f(ur, w, h); gl.uniform2f(um, mx, my); gl.uniform1f(uh, o.hue); gl.uniform1f(us, o.scale);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    });
  }
});

demo({
  id: 'starfield', cat: 'bg', title: 'Starfield / warp speed', aka: 'hyperspace effect',
  desc: 'Stars fly toward you. Hold the mouse button for hyperspace.',
  tags: ['canvas', 'Three.js'], h: 360, hint: 'Hold mouse for warp · move to steer',
  controls: [
    { type: 'range', key: 'count', label: 'Stars', min: 100, max: 3000, step: 50, value: 800 },
    { type: 'range', key: 'speed', label: 'Speed', min: .5, max: 60, step: .5, value: 8 },
    { type: 'range', key: 'warp', label: 'Warp multiplier (hold click)', min: 1, max: 15, value: 8 },
    { type: 'check', key: 'trails', label: 'Motion trails', value: true },
    { type: 'check', key: 'steer', label: 'Steer with mouse', value: true },
    { type: 'color', key: 'color', label: 'Star colour', value: '#ffffff' },
  ],
  mount(c, o) {
    const cv = c.canvas(), s = c.el; s.style.background = '#000';
    const S = Array.from({ length: o.count }, () => ({ x: rand(-1, 1), y: rand(-1, 1), z: rand(.02, 1), pz: 1 })); S.forEach(p => p.pz = p.z);
    let boost = 1, want = 1, mx = 0, my = 0;
    c.on(s, 'pointerdown', () => want = o.warp); c.on(window, 'pointerup', () => want = 1); c.on(s, 'pointerleave', () => { want = 1; mx = my = 0; });
    c.on(s, 'pointermove', e => { if (!o.steer) return; const r = s.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; my = (e.clientY - r.top) / r.height - .5; });
    const rgb = hexRgb(o.color);
    c.raf(dt => {
      const { g, w, h } = cv; boost = lerp(boost, want, .05);
      if (o.trails) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
      const sp = o.speed * dt * .1 * boost, cx = w / 2 - mx * w * .4, cy = h / 2 - my * h * .4, F = Math.max(w, h) * .5;
      g.strokeStyle = `rgb(${rgb})`; g.lineCap = 'round';
      for (const p of S) {
        p.pz = p.z; p.z -= sp;
        if (p.z <= .01) { p.x = rand(-1, 1); p.y = rand(-1, 1); p.z = 1; p.pz = 1; continue; }
        const x = cx + p.x / p.z * F * .5, y = cy + p.y / p.z * F * .5;
        if (x < -50 || x > w + 50 || y < -50 || y > h + 50) continue;
        g.lineWidth = (1 - p.z) * 2.5 + .3; g.globalAlpha = 1 - p.z * .6;
        g.beginPath(); g.moveTo(cx + p.x / p.pz * F * .5, cy + p.y / p.pz * F * .5); g.lineTo(x, y); g.stroke();
      }
      g.globalAlpha = 1;
    });
  }
});

const MATRIX = { katakana: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789', binary: '01', latin: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&', hex: '0123456789ABCDEF' };
demo({
  id: 'matrix', cat: 'bg', title: 'Matrix digital rain', aka: 'code rain',
  desc: 'Falling columns of characters — the classic hacker background.',
  tags: ['canvas'], h: 340,
  controls: [
    { type: 'range', key: 'size', label: 'Character size', min: 10, max: 32, value: 16 },
    { type: 'range', key: 'speed', label: 'Speed', min: 1, max: 10, value: 5 },
    { type: 'range', key: 'fade', label: 'Trail length (lower = longer)', min: .02, max: .3, step: .01, value: .07 },
    { type: 'select', key: 'charset', label: 'Characters', options: Object.keys(MATRIX), value: 'katakana' },
    { type: 'color', key: 'color', label: 'Colour', value: '#2ee6a6' },
  ],
  mount(c, o) {
    const cv = c.canvas(); c.el.style.background = '#000'; const chars = MATRIX[o.charset]; let cols = [], acc = 0;
    const reset = () => { cols = Array.from({ length: Math.ceil(cv.w / o.size) }, () => rand(-40, 0) | 0); };
    reset(); cv.onresize = reset;
    c.raf(dt => {
      acc += dt; if (acc < 1 / (o.speed * 4)) return; acc = 0;
      const { g, h } = cv; g.fillStyle = `rgba(0,0,0,${o.fade})`; g.fillRect(0, 0, cv.w, h); g.font = `${o.size}px monospace`;
      cols.forEach((y, i) => {
        const x = i * o.size, yy = y * o.size;
        g.fillStyle = o.color; if (y > 0) g.fillText(chars[Math.random() * chars.length | 0], x, yy - o.size);
        g.fillStyle = '#fff'; g.fillText(chars[Math.random() * chars.length | 0], x, yy);
        cols[i] = yy > h && Math.random() > .975 ? 0 : y + 1;
      });
    });
  }
});

demo({
  id: 'waves', cat: 'bg', title: 'Animated wave divider', aka: 'SVG waves, section divider',
  desc: 'Moving waves at the bottom of a section, used to make a soft edge between sections.',
  tags: ['SVG path animation', 'getwaves.io', 'canvas'], h: 320,
  controls: [
    { type: 'range', key: 'waves', label: 'Wave layers', min: 1, max: 5, value: 3 },
    { type: 'range', key: 'amp', label: 'Height', min: 5, max: 80, value: 26 },
    { type: 'range', key: 'freq', label: 'Waves across', min: .5, max: 5, step: .1, value: 1.5 },
    { type: 'range', key: 'speed', label: 'Speed', min: 0, max: 3, step: .1, value: 1 },
    { type: 'color', key: 'color', label: 'Colour', value: '#7c5cff' },
  ],
  mount(c, o) {
    const cv = c.canvas(), s = c.el;
    s.append(el('div', { class: 'wv-top' }, el('h4', {}, 'Section one'), el('p', {}, 'Animated wave dividers between sections')));
    const rgb = hexRgb(o.color);
    c.raf((dt, t) => {
      const { g, w, h } = cv; g.clearRect(0, 0, w, h); const base = h * .55;
      for (let k = 0; k < o.waves; k++) {
        const a = o.amp * (1 - k * .12), ph = t * o.speed * (1 + k * .3) + k * 1.7;
        g.beginPath(); g.moveTo(0, h);
        for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, base + k * 16 + Math.sin(x / w * Math.PI * 2 * o.freq + ph) * a + Math.sin(x / w * Math.PI * 4 * o.freq - ph * .7) * a * .35);
        g.lineTo(w, h); g.closePath(); g.fillStyle = `rgba(${rgb},${k === o.waves - 1 ? 1 : .25 + k * .15})`; g.fill();
      }
    });
  }
});
