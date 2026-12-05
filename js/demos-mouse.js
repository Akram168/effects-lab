'use strict';
/* ================= MOUSE & HOVER ================= */

function makeCursor(c, o, host, fixed) {
  const root = el('div', { class: 'cur-root' + (fixed ? ' fixed' : '') });
  const ring = el('div', { class: 'cur-ring' }), dot = el('div', { class: 'cur-dot' }), label = el('span', { class: 'cur-label' });
  ring.append(label); root.append(ring, dot);
  (fixed ? document.body : host).append(root);
  c.cleanup(() => root.remove());
  const S = o.size || 36; root.dataset.style = o.style || 'dot + ring';
  if (o.style === 'emoji') { dot.textContent = o.emoji || '✨'; dot.style.fontSize = S * .7 + 'px'; }
  let mx = -200, my = -200, rx = -200, ry = -200, hover = null, down = false, shown = false, sc = 1;
  const target = fixed ? window : host;
  root.style.opacity = 0;
  c.on(target, 'pointermove', e => {
    let x = e.clientX, y = e.clientY;
    if (!fixed) { const r = host.getBoundingClientRect(); x -= r.left; y -= r.top; }
    mx = x; my = y; if (!shown) { rx = mx; ry = my; shown = true; }
    const t = e.target.closest ? e.target : null;
    root.style.opacity = fixed && t && t.closest('.nocur') ? 0 : 1;
    hover = t ? t.closest('a,button,select,input,label,[data-cursor]') : null;
  });
  if (!fixed) c.on(host, 'pointerleave', () => root.style.opacity = 0);
  else c.on(document, 'pointerleave', () => root.style.opacity = 0);
  c.on(target, 'pointerdown', () => down = true); c.on(window, 'pointerup', () => down = false);
  c.raf(() => {
    rx = lerp(rx, mx, o.lag); ry = lerp(ry, my, o.lag);
    const txt = hover && hover.dataset && hover.dataset.cursor || '';
    if (label.textContent !== txt) label.textContent = txt;
    ring.classList.toggle('lbl', !!txt); ring.classList.toggle('hov', !!hover);
    sc = lerp(sc, (hover ? o.hoverScale : 1) * (down ? .75 : 1) * (txt ? 1.9 : 1), .2);
    const sz = S * sc; ring.style.width = ring.style.height = sz + 'px';
    ring.style.transform = `translate(${rx - sz / 2}px,${ry - sz / 2}px)`;
    dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;
  });
}

demo({
  id: 'cursor', cat: 'mouse', title: 'Custom cursor', aka: 'cursor follower',
  desc: 'Replaces the normal mouse pointer. The ring follows with a little lag and grows over links and buttons.',
  tags: ['GSAP quickTo', 'cursor-effects', 'Framer Motion'], h: 360, hint: 'Move inside · hover the buttons and cards',
  controls: [
    { type: 'select', key: 'style', label: 'Cursor style', options: ['dot + ring', 'ring', 'dot', 'blend difference', 'blob', 'crosshair', 'emoji'], value: 'dot + ring' },
    { type: 'range', key: 'size', label: 'Size', min: 8, max: 120, value: 40 },
    { type: 'range', key: 'lag', label: 'Follow speed (lower = more lag)', min: .04, max: 1, step: .01, value: .15 },
    { type: 'range', key: 'hoverScale', label: 'Grow on hover', min: 1, max: 3, step: .1, value: 1.8 },
    { type: 'text', key: 'emoji', label: 'Emoji (emoji style)', value: '✨' },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('nocur');
    s.append(el('div', { class: 'cc-content' },
      el('h4', { class: 'cc-big' }, 'Move around here'),
      el('div', { class: 'cc-row' }, el('button', { class: 'btn' }, 'Button'), el('a', { href: '#', onclick: e => e.preventDefault() }, 'A link'), el('button', { class: 'btn ghost' }, 'Another')),
      el('div', { class: 'cc-row' }, [0, 1, 2].map(i => el('div', { class: 'cc-card', 'data-cursor': ['View', 'Play', 'Drag'][i], style: { backgroundImage: sceneBG(i + 5) } })))));
    makeCursor(c, o, s, false);
  }
});

demo({
  id: 'trail', cat: 'mouse', title: 'Cursor trail', aka: 'mouse trail, sparkle cursor',
  desc: 'A ribbon, dots, sparkles or a snake follow the mouse around.',
  tags: ['canvas', 'tsParticles', 'cursor-effects'], h: 340, hint: 'Move your mouse',
  controls: [
    { type: 'select', key: 'type', label: 'Trail type', options: ['ribbon', 'dots', 'snake', 'comet', 'sparkles', 'bubbles'], value: 'ribbon' },
    { type: 'range', key: 'length', label: 'Length', min: 5, max: 100, value: 30 },
    { type: 'range', key: 'size', label: 'Size', min: 1, max: 30, value: 10 },
    { type: 'color', key: 'color', label: 'Colour', value: '#7c5cff' },
    { type: 'check', key: 'rainbow', label: 'Rainbow', value: true },
  ],
  mount(c, o) {
    const cv = c.canvas(); const s = c.el;
    s.append(el('div', { class: 'big-ghost' }, 'Move your mouse'));
    let pts = [], parts = [], mx = null, my = null, hue = 0;
    const seg = Array.from({ length: o.length }, () => ({ x: -100, y: -100 }));
    c.on(s, 'pointermove', e => {
      const r = s.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
      if (o.type === 'sparkles' || o.type === 'bubbles') for (let i = 0; i < 2; i++) parts.push({ x: mx, y: my, vx: rand(-1.5, 1.5), vy: o.type === 'bubbles' ? rand(-2, -.5) : rand(-2, 1), life: 1, r: rand(.4, 1) * o.size, h: hue });
      if (parts.length > 600) parts.splice(0, parts.length - 600);
    });
    c.on(s, 'pointerleave', () => { mx = null; });
    const col = (h, i) => o.rainbow ? `hsl(${(h + i * 4) % 360},90%,62%)` : o.color;
    const star = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y - r); g.quadraticCurveTo(x, y, x + r, y); g.quadraticCurveTo(x, y, x, y + r); g.quadraticCurveTo(x, y, x - r, y); g.quadraticCurveTo(x, y, x, y - r); g.fill(); };
    c.raf(dt => {
      const { g, w, h } = cv; hue = (hue + 2) % 360; g.clearRect(0, 0, w, h);
      if (mx !== null) { pts.push({ x: mx, y: my, h: hue }); while (pts.length > o.length) pts.shift(); } else if (pts.length) pts.shift();
      const n = pts.length; g.lineCap = 'round';
      if (o.type === 'ribbon' || o.type === 'comet') {
        if (o.type === 'comet') { g.shadowBlur = 20; g.shadowColor = o.rainbow ? `hsl(${hue},90%,60%)` : o.color; }
        for (let i = 1; i < n; i++) { g.globalAlpha = o.type === 'comet' ? i / n : 1; g.beginPath(); g.moveTo(pts[i - 1].x, pts[i - 1].y); g.lineTo(pts[i].x, pts[i].y); g.lineWidth = o.size * (i / n); g.strokeStyle = col(pts[i].h, i); g.stroke(); }
        g.shadowBlur = 0; g.globalAlpha = 1;
      } else if (o.type === 'dots') {
        for (let i = 0; i < n; i++) { g.globalAlpha = i / n; g.fillStyle = col(pts[i].h, i); g.beginPath(); g.arc(pts[i].x, pts[i].y, o.size * (i / n) * .6 + .5, 0, 7); g.fill(); }
        g.globalAlpha = 1;
      } else if (o.type === 'snake') {
        if (mx !== null) { seg[0].x = lerp(seg[0].x < -50 ? mx : seg[0].x, mx, .5); seg[0].y = lerp(seg[0].y < -50 ? my : seg[0].y, my, .5); }
        for (let i = 1; i < seg.length; i++) { seg[i].x = lerp(seg[i].x < -50 ? seg[0].x : seg[i].x, seg[i - 1].x, .45); seg[i].y = lerp(seg[i].y < -50 ? seg[0].y : seg[i].y, seg[i - 1].y, .45); }
        for (let i = seg.length - 1; i >= 0; i--) { g.fillStyle = col(hue, i * 3); g.beginPath(); g.arc(seg[i].x, seg[i].y, o.size * (1 - i / seg.length) + 1, 0, 7); g.fill(); }
      } else {
        for (let i = parts.length - 1; i >= 0; i--) {
          const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += o.type === 'sparkles' ? .06 : -.02; p.life -= dt * 1.2;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          g.globalAlpha = p.life;
          if (o.type === 'sparkles') { g.fillStyle = col(p.h, 0); star(g, p.x, p.y, p.r * p.life); }
          else { g.strokeStyle = col(p.h, 0); g.lineWidth = 1.5; g.beginPath(); g.arc(p.x, p.y, p.r * (1.6 - p.life), 0, 7); g.stroke(); }
        }
        g.globalAlpha = 1;
      }
    });
  }
});

demo({
  id: 'magnetic', cat: 'mouse', title: 'Magnetic buttons', aka: 'magnet hover effect',
  desc: 'Buttons are pulled toward the cursor when it gets close, then spring back.',
  tags: ['GSAP', 'Framer Motion', 'vanilla JS'], h: 320, hint: 'Bring the mouse near a button',
  controls: [
    { type: 'range', key: 'strength', label: 'Strength', min: .1, max: 1, step: .05, value: .45 },
    { type: 'range', key: 'radius', label: 'Magnetic radius (px)', min: 20, max: 200, value: 80 },
    { type: 'range', key: 'ease', label: 'Snappiness', min: .05, max: .5, step: .01, value: .18 },
    { type: 'select', key: 'shape', label: 'Shape', options: ['pill', 'square', 'circle'], value: 'pill' },
    { type: 'check', key: 'inner', label: 'Text moves extra (parallax)', value: true },
    { type: 'check', key: 'zone', label: 'Show magnetic zone', value: false },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const row = el('div', { class: 'mg-row' }); s.append(row);
    const btns = ['Hover me', 'Get started', '→'].map((t, i) => {
      const b = el('button', { class: 'mg-btn mg-' + o.shape + (i === 2 ? ' round' : '') }, el('span', {}, t));
      if (o.zone) b.append(el('i', { class: 'mg-zone', style: { inset: -o.radius + 'px' } }));
      row.append(b); return { b, inner: b.firstChild, x: 0, y: 0, tx: 0, ty: 0 };
    });
    c.on(s, 'pointermove', e => btns.forEach(B => {
      const r = B.b.getBoundingClientRect(); const cx = r.left + r.width / 2 - B.x, cy = r.top + r.height / 2 - B.y;
      const dx = e.clientX - cx, dy = e.clientY - cy, zone = o.radius + Math.max(r.width, r.height) / 2;
      if (Math.hypot(dx, dy) < zone) { B.tx = dx * o.strength; B.ty = dy * o.strength; } else B.tx = B.ty = 0;
    }));
    c.on(s, 'pointerleave', () => btns.forEach(B => B.tx = B.ty = 0));
    c.raf(() => btns.forEach(B => {
      B.x = lerp(B.x, B.tx, o.ease); B.y = lerp(B.y, B.ty, o.ease);
      B.b.style.transform = `translate(${B.x}px,${B.y}px)`;
      B.inner.style.transform = o.inner ? `translate(${B.x * .4}px,${B.y * .4}px)` : '';
    }));
  }
});

demo({
  id: 'tilt', cat: 'mouse', title: '3D tilt cards', aka: 'hover tilt, holographic card',
  desc: 'Cards tilt toward the mouse in 3D, with a glare highlight and layers that pop out.',
  tags: ['vanilla-tilt.js', 'Atropos', 'react-parallax-tilt'], h: 400, hint: 'Hover the cards',
  controls: [
    { type: 'range', key: 'max', label: 'Max tilt (deg)', min: 0, max: 45, value: 16 },
    { type: 'range', key: 'persp', label: 'Perspective', min: 300, max: 2500, step: 50, value: 1000 },
    { type: 'range', key: 'scale', label: 'Scale on hover', min: 1, max: 1.25, step: .01, value: 1.06 },
    { type: 'range', key: 'speed', label: 'Smoothing (ms)', min: 0, max: 1000, step: 20, value: 260 },
    { type: 'check', key: 'glare', label: 'Glare', value: true },
    { type: 'range', key: 'glareAmt', label: 'Glare strength', min: 0, max: 1, step: .05, value: .45 },
    { type: 'check', key: 'layers', label: '3D layers pop out', value: true },
    { type: 'check', key: 'holo', label: 'Holographic shine (2nd card)', value: true },
    { type: 'check', key: 'reverse', label: 'Reverse direction', value: false },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center'); const row = el('div', { class: 'tl-row' }); s.append(row);
    [0, 1].forEach(i => {
      const glare = o.glare ? el('div', { class: 'tl-glare' }) : null, holo = (i === 1 && o.holo) ? el('div', { class: 'tl-holo' }) : null;
      const card = el('div', { class: 'tl-card' + (o.layers ? ' layered' : ''), style: { transition: `transform ${o.speed}ms cubic-bezier(.22,1,.36,1)` } },
        el('div', { class: 'tl-bg', style: { backgroundImage: sceneBG(i * 4 + 1) } }), holo,
        el('div', { class: 'tl-badge' }, i ? 'PRO' : 'NEW'), el('div', { class: 'tl-title' }, i ? 'Holo Card' : 'Tilt Card'), glare);
      row.append(card);
      c.on(card, 'pointermove', e => {
        const r = card.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height, k = o.reverse ? -1 : 1;
        card.style.transform = `perspective(${o.persp}px) rotateX(${(.5 - py) * 2 * o.max * k}deg) rotateY(${(px - .5) * 2 * o.max * k}deg) scale(${o.scale})`;
        if (glare) { glare.style.opacity = 1; glare.style.background = `radial-gradient(circle at ${px * 100}% ${py * 100}%, rgba(255,255,255,${o.glareAmt}), transparent 55%)`; }
        if (holo) { holo.style.opacity = .55; holo.style.backgroundPosition = `${px * 100}% ${py * 100}%`; }
      });
      c.on(card, 'pointerleave', () => { card.style.transform = `perspective(${o.persp}px) rotateX(0) rotateY(0) scale(1)`; if (glare) glare.style.opacity = 0; if (holo) holo.style.opacity = .15; });
    });
  }
});

demo({
  id: 'hoverreveal', cat: 'mouse', title: 'Hover image reveal', aka: 'floating image on link hover',
  desc: 'Hovering a list item makes an image appear and follow the cursor. Very common on portfolio sites.',
  tags: ['GSAP', 'Framer Motion', 'Codrops hover effects'], h: 380, hint: 'Hover the names',
  controls: [
    { type: 'select', key: 'effect', label: 'Reveal effect', options: ['scale', 'clip', 'fade', 'skew'], value: 'scale' },
    { type: 'range', key: 'size', label: 'Image size', min: 100, max: 340, value: 200 },
    { type: 'range', key: 'lag', label: 'Follow speed', min: .04, max: 1, step: .01, value: .12 },
    { type: 'check', key: 'rotate', label: 'Tilt with movement', value: true },
  ],
  mount(c, o) {
    const s = c.el; const list = el('ul', { class: 'hr-list' }); s.append(list);
    const inner = el('div', { class: 'hr-inner' });
    const img = el('div', { class: 'hr-img fx-' + o.effect, style: { width: o.size + 'px', height: o.size * 1.25 + 'px' } }, inner); s.append(img);
    let tx = 0, ty = 0, x = 0, y = 0, vis = false;
    ['Nebula Studio', 'Aurora Records', 'Solstice Hotel', 'Horizon Air', 'Lumen Labs'].forEach((n, i) => {
      const li = el('li', {}, el('span', {}, n), el('small', {}, '202' + i)); list.append(li);
      c.on(li, 'pointerenter', () => { inner.style.backgroundImage = sceneBG(i * 2 + 1); if (!vis) { x = tx; y = ty; } vis = true; img.classList.add('show'); });
    });
    c.on(list, 'pointerleave', () => { vis = false; img.classList.remove('show'); });
    c.on(s, 'pointermove', e => { const r = s.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; });
    c.raf(() => {
      x = lerp(x, tx, o.lag); y = lerp(y, ty, o.lag);
      const rt = o.rotate ? clamp((tx - x) * .08, -15, 15) : 0;
      img.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%) rotate(${rt}deg)`;
    });
  }
});

demo({
  id: 'spotlight', cat: 'mouse', title: 'Spotlight / flashlight effect', aka: 'glow cards, mouse light',
  desc: 'A light follows the mouse: reveal hidden content, explore in the dark, or light up card borders (the "Vercel / Linear glow card").',
  tags: ['CSS radial-gradient + mask', 'CSS variables'], h: 380, hint: 'Move your mouse',
  controls: [
    { type: 'select', key: 'mode', label: 'Mode', options: ['glow cards', 'flashlight', 'reveal layer'], value: 'glow cards' },
    { type: 'range', key: 'radius', label: 'Light radius', min: 40, max: 400, value: 160 },
    { type: 'range', key: 'soft', label: 'Softness (%)', min: 0, max: 100, value: 50 },
    { type: 'color', key: 'color', label: 'Light colour', value: '#7c5cff' },
  ],
  mount(c, o) {
    const s = c.el; let mx = s.clientWidth / 2, my = s.clientHeight / 2, upd;
    const R = o.radius, inner = (1 - o.soft / 100) * R;
    if (o.mode === 'flashlight') {
      s.append(el('div', { class: 'fill sl-scene', style: { backgroundImage: sceneBG(9) } }, el('div', { class: 'sl-hidden' }, 'You found the secret ✦')));
      const ov = el('div', { class: 'fill' }); s.append(ov);
      upd = () => ov.style.background = `radial-gradient(circle ${R}px at ${mx}px ${my}px, transparent ${inner}px, rgba(0,0,0,.95) ${R}px)`;
    } else if (o.mode === 'reveal layer') {
      s.append(el('div', { class: 'fill center' }, el('div', { class: 'sl-text' }, 'Hover to reveal the hidden layer')));
      const top = el('div', { class: 'fill center sl-top', style: { backgroundImage: sceneBG(2) } }, el('div', { class: 'sl-text light' }, 'Hover to reveal the hidden layer'));
      s.append(top);
      upd = () => { const m = `radial-gradient(circle ${R}px at ${mx}px ${my}px, #000 ${inner}px, transparent ${R}px)`; top.style.webkitMaskImage = m; top.style.maskImage = m; };
    } else {
      s.style.setProperty('--sc', o.color); s.style.setProperty('--r', R + 'px');
      const grid = el('div', { class: 'glc-grid' }); s.append(grid);
      const cards = ['⚡ Fast', '🔒 Secure', '🌍 Global', '🧩 Modular', '📈 Scalable', '✨ Delightful'].map(t => grid.appendChild(el('div', { class: 'glc' }, el('div', {}, el('b', {}, t), el('p', {}, 'Light follows your mouse across all cards.')))));
      upd = () => { const sr = s.getBoundingClientRect(); cards.forEach(cd => { const r = cd.getBoundingClientRect(); cd.style.setProperty('--x', (mx + sr.left - r.left) + 'px'); cd.style.setProperty('--y', (my + sr.top - r.top) + 'px'); }); };
    }
    c.on(s, 'pointermove', e => { const r = s.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; upd(); });
    upd();
  }
});

demo({
  id: 'liquid', cat: 'mouse', title: 'Liquid / distortion hover', aka: 'displacement effect, ripple image',
  desc: 'The image wobbles like water or heat haze when you hover it.',
  tags: ['SVG feTurbulence + feDisplacementMap', 'Three.js shaders', 'Curtains.js'], h: 360, hint: 'Hover the image',
  controls: [
    { type: 'select', key: 'trigger', label: 'When', options: ['hover', 'always'], value: 'hover' },
    { type: 'range', key: 'scale', label: 'Distortion amount', min: 0, max: 200, value: 60 },
    { type: 'range', key: 'freq', label: 'Wave size (frequency)', min: .001, max: .08, step: .001, value: .015 },
    { type: 'range', key: 'oct', label: 'Detail (octaves)', min: 1, max: 4, value: 2 },
    { type: 'select', key: 'noise', label: 'Noise type', options: ['fractalNoise', 'turbulence'], value: 'fractalNoise' },
    { type: 'check', key: 'animate', label: 'Animate the waves', value: true },
  ],
  mount(c, o) {
    const s = c.el; const id = 'lq' + Math.random().toString(36).slice(2, 7);
    s.insertAdjacentHTML('beforeend', `<svg class="fill" viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice"><defs><filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="${o.noise}" baseFrequency="${o.freq}" numOctaves="${o.oct}" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#${id})"><image href="${sceneSrc(7)}" x="0" y="0" width="800" height="400" preserveAspectRatio="xMidYMid slice"/><text x="400" y="230" text-anchor="middle" font-size="110" font-weight="900" fill="#fff" font-family="Inter,system-ui,sans-serif" letter-spacing="8">LIQUID</text></g></svg>`);
    const turb = s.querySelector('feTurbulence'), disp = s.querySelector('feDisplacementMap');
    let hover = false, cur = 0;
    c.on(s, 'pointerenter', () => hover = true); c.on(s, 'pointerleave', () => hover = false);
    c.raf((dt, t) => {
      cur = lerp(cur, (o.trigger === 'always' || hover) ? o.scale : 0, .06);
      disp.setAttribute('scale', cur.toFixed(2));
      if (o.animate) turb.setAttribute('baseFrequency', `${(o.freq * (1 + .25 * Math.sin(t * 1.3))).toFixed(5)} ${(o.freq * (1 + .25 * Math.cos(t))).toFixed(5)}`);
    });
  }
});

demo({
  id: 'ripple', cat: 'mouse', title: 'Click ripple', aka: 'Material ripple, ink effect',
  desc: 'A circle ripples out from exactly where you click — Google Material Design style.',
  tags: ['Material UI', 'vanilla JS + Web Animations API'], h: 320, hint: 'Click the buttons and the card',
  controls: [
    { type: 'range', key: 'dur', label: 'Duration (ms)', min: 200, max: 2000, step: 50, value: 650 },
    { type: 'color', key: 'color', label: 'Ripple colour', value: '#ffffff' },
    { type: 'range', key: 'opacity', label: 'Opacity', min: .1, max: .8, step: .05, value: .35 },
    { type: 'check', key: 'centered', label: 'Always from centre', value: false },
    { type: 'check', key: 'unbounded', label: 'Spill outside (unbounded)', value: false },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const items = [el('button', { class: 'rp-btn' }, 'Click me'), el('button', { class: 'rp-btn alt' }, 'Ripple'), el('div', { class: 'rp-card' }, el('b', {}, 'Material-style card'), el('p', {}, 'Click anywhere on this card'))];
    s.append(el('div', { class: 'rp-wrap' }, items));
    items.forEach(it => {
      it.style.overflow = o.unbounded ? 'visible' : 'hidden';
      c.on(it, 'pointerdown', e => {
        const r = it.getBoundingClientRect(); const x = o.centered ? r.width / 2 : e.clientX - r.left, y = o.centered ? r.height / 2 : e.clientY - r.top;
        const R = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y));
        const rp = el('span', { class: 'rp', style: { left: x - R + 'px', top: y - R + 'px', width: R * 2 + 'px', height: R * 2 + 'px', background: o.color } }); it.append(rp);
        rp.animate([{ transform: 'scale(0)', opacity: o.opacity }, { transform: 'scale(1)', opacity: o.opacity, offset: .6 }, { transform: 'scale(1)', opacity: 0 }], { duration: o.dur, easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => rp.remove();
      });
    });
  }
});

demo({
  id: 'imagetrail', cat: 'mouse', title: 'Image trail', aka: 'mouse image trail',
  desc: 'Images pop up along the path of the mouse and fade away. Loved by creative agencies.',
  tags: ['GSAP', 'Codrops ImageTrailEffects'], h: 380, hint: 'Move your mouse fast',
  controls: [
    { type: 'select', key: 'effect', label: 'Effect', options: ['pop', 'shrink', 'fall', 'spin'], value: 'pop' },
    { type: 'range', key: 'spacing', label: 'Distance between images', min: 20, max: 200, value: 80 },
    { type: 'range', key: 'life', label: 'Lifetime (ms)', min: 200, max: 3000, step: 50, value: 1000 },
    { type: 'range', key: 'size', label: 'Image size', min: 60, max: 240, value: 130 },
    { type: 'range', key: 'max', label: 'Max images on screen', min: 3, max: 40, value: 15 },
  ],
  mount(c, o) {
    const s = c.el; s.append(el('div', { class: 'big-ghost' }, 'Move fast across here'));
    let lx = null, ly = null, acc = 0, k = 0;
    const spawn = (x, y) => {
      if ($$('.it-img', s).length >= o.max) return;
      const im = el('div', { class: 'it-img', style: { left: x + 'px', top: y + 'px', width: o.size + 'px', height: o.size * 1.3 + 'px', backgroundImage: sceneBG(k++) } }); s.append(im);
      const T = 'translate(-50%,-50%)';
      const kf = {
        pop: [{ transform: `${T} scale(0)` }, { transform: `${T} scale(1)`, offset: .25 }, { transform: `${T} scale(1)`, opacity: 1, offset: .7 }, { transform: `${T} scale(.8)`, opacity: 0 }],
        shrink: [{ transform: `${T} scale(1)` }, { transform: `${T} scale(0)` }],
        fall: [{ transform: T, opacity: 1 }, { transform: `translate(-50%,40px) rotate(${rand(-30, 30)}deg)`, opacity: 0 }],
        spin: [{ transform: `${T} rotate(0) scale(.4)`, opacity: 0 }, { transform: `${T} rotate(${rand(-20, 20)}deg) scale(1)`, opacity: 1, offset: .3 }, { transform: `${T} rotate(${rand(-90, 90)}deg) scale(.2)`, opacity: 0 }],
      };
      im.animate(kf[o.effect], { duration: o.life, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }).onfinish = () => im.remove();
    };
    c.on(s, 'pointermove', e => {
      const r = s.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (lx === null) { lx = x; ly = y; }
      acc += Math.hypot(x - lx, y - ly); lx = x; ly = y;
      if (acc > o.spacing) { acc = 0; spawn(x, y); }
    });
    c.on(s, 'pointerleave', () => { lx = null; });
  }
});
