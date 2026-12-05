'use strict';
/* ================= SCROLL EFFECTS ================= */

demo({
  id: 'parallax', cat: 'scroll', title: 'Parallax scrolling', aka: 'depth scrolling',
  desc: 'Layers move at different speeds so the scene feels deep. Switch to "mouse" for hover-parallax.',
  tags: ['GSAP ScrollTrigger', 'Rellax.js', 'Lenis', 'CSS transform'], h: 400,
  hint: o => o.mode === 'scroll' ? 'Scroll inside ↓' : 'Move your mouse',
  controls: [
    { type: 'select', key: 'mode', label: 'Driven by', options: ['scroll', 'mouse'], value: 'scroll' },
    { type: 'range', key: 'speed', label: 'Depth strength', min: 0, max: 2, step: .05, value: 1 },
    { type: 'range', key: 'layers', label: 'Mountain layers', min: 2, max: 6, value: 4 },
    { type: 'range', key: 'hue', label: 'Colour (hue)', min: 0, max: 360, value: 250 },
    { type: 'check', key: 'smooth', label: 'Smooth (lerp) motion', value: true },
  ],
  mount(c, o) {
    const s = c.el;
    s.style.background = `linear-gradient(hsl(${o.hue},55%,10%),hsl(${o.hue + 35},70%,42%))`;
    const sun = el('div', { class: 'px-sun', style: { background: `hsl(${o.hue + 60},100%,80%)`, color: `hsl(${o.hue + 60},100%,70%)` } });
    s.append(sun);
    const layers = [];
    for (let i = 0; i < o.layers; i++) {
      const t = o.layers > 1 ? i / (o.layers - 1) : 1;
      const pts = []; for (let k = 0; k <= 12; k++) pts.push(`${(k * 100 / 12).toFixed(1)}% ${rand(1, 9).toFixed(1)}%`);
      const L = el('div', { class: 'px-layer', style: { top: (32 + t * 40) + '%', background: `hsl(${o.hue},${30 + t * 25}%,${34 - t * 28}%)`, clipPath: `polygon(0 100%,${pts.join(',')},100% 100%)` } });
      s.append(L); layers.push({ L, f: .12 + t * .88 });
    }
    const title = el('div', { class: 'px-title' }, 'PARALLAX');
    let tx = 0, ty = 0, cx = 0, cy = 0;
    if (o.mode === 'scroll') {
      const sc = c.scroller();
      sc.append(el('div', { class: 'px-content' }, title,
        el('div', { class: 'px-card', style: { top: '105%' } }, 'Foreground text scrolls at 1×'),
        el('div', { class: 'px-card', style: { top: '175%' } }, 'Far layers move slower → depth ✨')));
      c.on(sc, 'scroll', () => { ty = sc.scrollTop; });
      c.raf(() => {
        cy = o.smooth ? lerp(cy, ty, .12) : ty;
        sun.style.transform = `translateY(${-cy * .04 * o.speed}px)`;
        layers.forEach(({ L, f }) => L.style.transform = `translateY(${-cy * f * .55 * o.speed}px)`);
      });
    } else {
      s.insertBefore(title, layers[layers.length - 1].L);
      c.on(s, 'pointermove', e => { const r = s.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1; });
      c.on(s, 'pointerleave', () => { tx = ty = 0; });
      c.raf(() => {
        const k = o.smooth ? .07 : 1; cx = lerp(cx, tx, k); cy = lerp(cy, ty, k);
        sun.style.transform = `translate(${-cx * 8 * o.speed}px,${-cy * 6 * o.speed}px)`;
        title.style.transform = `translate(${-cx * 30 * o.speed}px,${-cy * 14 * o.speed}px)`;
        layers.forEach(({ L, f }) => L.style.transform = `translate(${-cx * f * 60 * o.speed}px,${-cy * f * 18 * o.speed}px)`);
      });
    }
  }
});

demo({
  id: 'reveal', cat: 'scroll', title: 'Reveal on scroll', aka: 'scroll-triggered animation',
  desc: 'Elements animate in as they enter the screen. The most-used "fancy" effect on the web.',
  tags: ['AOS (Animate On Scroll)', 'GSAP ScrollTrigger', 'Framer Motion whileInView', 'IntersectionObserver'], h: 400, hint: 'Scroll inside ↓',
  controls: [
    { type: 'select', key: 'anim', label: 'Animation', options: ['fade-up', 'fade-down', 'fade-left', 'fade-right', 'zoom-in', 'zoom-out', 'flip-up', 'flip-left', 'blur-in', 'rotate-in', 'skew-up'], value: 'fade-up' },
    { type: 'range', key: 'dur', label: 'Duration (ms)', min: 150, max: 2000, step: 50, value: 700 },
    { type: 'range', key: 'stagger', label: 'Stagger (ms)', min: 0, max: 400, step: 10, value: 90 },
    { type: 'range', key: 'dist', label: 'Distance (px)', min: 10, max: 200, value: 60 },
    { type: 'select', key: 'ease', label: 'Easing', options: Object.keys(CSS_EASE), value: 'ease-out' },
    { type: 'check', key: 'once', label: 'Animate only once', value: false },
  ],
  mount(c, o) {
    const sc = c.scroller();
    const grid = el('div', { class: 'rv-grid' });
    sc.append(el('div', { class: 'rv-intro' }, '↓ Scroll to reveal'), grid, el('div', { class: 'rv-intro' }, 'The end ✦'));
    const D = o.dist;
    const from = { 'fade-up': `translateY(${D}px)`, 'fade-down': `translateY(-${D}px)`, 'fade-left': `translateX(${D}px)`, 'fade-right': `translateX(-${D}px)`, 'zoom-in': 'scale(.6)', 'zoom-out': 'scale(1.3)', 'flip-up': 'perspective(600px) rotateX(70deg)', 'flip-left': 'perspective(600px) rotateY(-70deg)', 'blur-in': 'scale(1.05)', 'rotate-in': 'rotate(-12deg) scale(.85)', 'skew-up': `translateY(${D}px) skewY(8deg)` };
    const ease = CSS_EASE[o.ease];
    const hide = cd => { cd.style.opacity = 0; cd.style.transform = from[o.anim]; cd.style.filter = o.anim === 'blur-in' ? 'blur(14px)' : 'none'; };
    const show = cd => { cd.style.opacity = 1; cd.style.transform = 'none'; cd.style.filter = 'none'; };
    const cells = [];
    for (let i = 0; i < 24; i++) {
      const cd = el('div', { class: 'rv-card', style: { backgroundImage: sceneBG(i), transition: `transform ${o.dur}ms ${ease}, opacity ${o.dur}ms ${ease}, filter ${o.dur}ms ${ease}`, transitionDelay: (i % 3) * o.stagger + 'ms' } }, el('span', {}, String(i + 1).padStart(2, '0')));
      hide(cd); const cell = el('div', { class: 'rv-cell' }, cd); grid.append(cell); cells.push(cell);
    }
    const io = new IntersectionObserver(es => es.forEach(e => { const cd = e.target.firstChild; if (e.isIntersecting) show(cd); else if (!o.once) hide(cd); }), { root: sc, threshold: .15 });
    cells.forEach(x => io.observe(x)); c.cleanup(() => io.disconnect());
  }
});

demo({
  id: 'pinned', cat: 'scroll', title: 'Pinned / sticky section', aka: 'scroll pinning, scrollytelling',
  desc: 'A section locks in place while you scroll and its content steps through a story.',
  tags: ['GSAP ScrollTrigger (pin)', 'CSS position: sticky', 'Scrollama'], h: 380, hint: 'Scroll inside ↓',
  controls: [
    { type: 'range', key: 'steps', label: 'Steps', min: 2, max: 6, value: 4 },
    { type: 'select', key: 'anim', label: 'Step transition', options: ['slide', 'fade', 'scale', 'flip', 'blur'], value: 'slide' },
    { type: 'range', key: 'len', label: 'Scroll length per step (%)', min: 40, max: 200, step: 10, value: 100 },
    { type: 'check', key: 'bar', label: 'Show progress bar', value: true },
  ],
  mount(c, o) {
    const sc = c.scroller(); const H = c.el.clientHeight;
    const words = ['Discover', 'Design', 'Develop', 'Deploy', 'Delight', 'Repeat'], icons = ['🔭', '🎨', '⚙️', '🚀', '✨', '🔁'];
    const pin = el('div', { class: 'pin', style: { height: H + 'px' } });
    const list = el('div', { class: 'pin-list' }), vis = el('div', { class: 'pin-vis' }), bar = el('div', { class: 'pin-bar' });
    const items = [], panels = [];
    for (let i = 0; i < o.steps; i++) {
      items.push(list.appendChild(el('div', { class: 'pin-item' }, el('b', {}, String(i + 1).padStart(2, '0')), words[i])));
      panels.push(vis.appendChild(el('div', { class: 'pin-panel', style: { backgroundImage: `linear-gradient(transparent 40%,rgba(0,0,0,.6)),${sceneBG(i + 2)}` } }, el('span', {}, icons[i]), el('h4', {}, words[i]))));
    }
    pin.append(list, vis); if (o.bar) pin.append(bar);
    sc.append(el('div', { style: { height: (H + H * o.steps * o.len / 100) + 'px', position: 'relative' } }, pin));
    const OUT = { fade: { opacity: 0 }, slide: { opacity: 0, transform: 'translateY(40px)' }, scale: { opacity: 0, transform: 'scale(.8)' }, flip: { opacity: 0, transform: 'perspective(800px) rotateX(-80deg)' }, blur: { opacity: 0, filter: 'blur(16px)' } };
    let cur = -1;
    const update = () => {
      const max = sc.scrollHeight - sc.clientHeight, p = max > 0 ? sc.scrollTop / max : 0;
      const idx = Math.min(o.steps - 1, Math.floor(p * o.steps));
      bar.style.transform = `scaleX(${p})`;
      if (idx !== cur) {
        cur = idx;
        items.forEach((it, i) => it.classList.toggle('on', i === idx));
        panels.forEach((pn, i) => Object.assign(pn.style, { opacity: 1, transform: 'none', filter: 'none' }, i === idx ? {} : OUT[o.anim]));
      }
    };
    c.on(sc, 'scroll', update); update();
  }
});

demo({
  id: 'hscroll', cat: 'scroll', title: 'Horizontal scroll section', aka: 'side-scrolling gallery',
  desc: 'You scroll down, but the content moves sideways. Popular on portfolios and agency sites.',
  tags: ['GSAP ScrollTrigger', 'Locomotive Scroll', 'CSS sticky + transform'], h: 380, hint: 'Scroll inside ↓',
  controls: [
    { type: 'range', key: 'panels', label: 'Panels', min: 3, max: 10, value: 6 },
    { type: 'range', key: 'pw', label: 'Panel width (% of view)', min: 30, max: 100, step: 5, value: 60 },
    { type: 'range', key: 'gap', label: 'Gap', min: 0, max: 60, value: 24 },
    { type: 'check', key: 'smooth', label: 'Smooth (lerp)', value: true },
    { type: 'check', key: 'skew', label: 'Skew with speed', value: false },
  ],
  mount(c, o) {
    const sc = c.scroller(); const H = c.el.clientHeight, W = c.el.clientWidth;
    const pw = Math.round(W * o.pw / 100), pad = 40;
    const dist = Math.max(0, o.panels * pw + (o.panels - 1) * o.gap + pad * 2 - W);
    const row = el('div', { class: 'hs-row', style: { gap: o.gap + 'px', padding: `0 ${pad}px` } });
    for (let i = 0; i < o.panels; i++) row.append(el('div', { class: 'hs-panel', style: { width: pw + 'px', backgroundImage: sceneBG(i + 4) } }, el('span', {}, String(i + 1).padStart(2, '0')), el('h4', {}, TITLES[(i + 4) % 12])));
    const prog = el('i');
    const pin = el('div', { class: 'hs-pin', style: { height: H + 'px' } }, row, el('div', { class: 'hs-prog' }, prog));
    sc.append(el('div', { style: { height: (H + dist) + 'px' } }, pin));
    let tx = 0, cx = 0;
    c.on(sc, 'scroll', () => { tx = dist ? clamp(sc.scrollTop / dist, 0, 1) : 0; });
    c.raf(() => {
      const prev = cx; cx = o.smooth ? lerp(cx, tx, .1) : tx;
      const sk = o.skew ? clamp((cx - prev) * -400, -12, 12) : 0;
      row.style.transform = `translateX(${-cx * dist}px) skewX(${sk}deg)`; prog.style.transform = `scaleX(${cx})`;
    });
  }
});

demo({
  id: 'scrub3d', cat: 'scroll', title: 'Scroll-scrubbed 3D / image sequence', aka: 'Apple-style product scroll',
  desc: 'Scrolling "scrubs" an animation forward and backward, like dragging a video timeline.',
  tags: ['GSAP (scrub: true)', 'Three.js', 'canvas image sequence'], h: 380, hint: 'Scroll inside ↓',
  controls: [
    { type: 'select', key: 'shape', label: 'Object', options: ['cube', 'octahedron', 'pyramid', 'sphere dots', 'torus dots', 'helix dots'], value: 'cube' },
    { type: 'range', key: 'turns', label: 'Rotations', min: .25, max: 4, step: .25, value: 1.5 },
    { type: 'range', key: 'scrub', label: 'Scrub smoothing', min: 0, max: .95, step: .05, value: .85 },
    { type: 'check', key: 'zoom', label: 'Zoom with scroll', value: true },
    { type: 'color', key: 'color', label: 'Colour', value: '#7c5cff' },
  ],
  mount(c, o) {
    const cv = c.canvas(); const sc = c.scroller();
    const marks = el('div', { style: { height: '500%', position: 'relative' } });
    ['Start', '25%', '50%', '75%', 'End'].forEach((m, i) => marks.append(el('div', { class: 'scrub-mark', style: { top: (i * 20 + 6) + '%' } }, m)));
    sc.append(marks);
    let V = [], E = [], pts = null;
    if (o.shape === 'cube') { for (let i = 0; i < 8; i++) V.push([i & 1 ? .6 : -.6, i & 2 ? .6 : -.6, i & 4 ? .6 : -.6]); for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) { const d = a ^ b; if (d === 1 || d === 2 || d === 4) E.push([a, b]); } }
    else if (o.shape === 'octahedron') { V = [[.85, 0, 0], [-.85, 0, 0], [0, .85, 0], [0, -.85, 0], [0, 0, .85], [0, 0, -.85]]; for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) if (Math.floor(a / 2) !== Math.floor(b / 2)) E.push([a, b]); }
    else if (o.shape === 'pyramid') { V = [[-.7, .55, -.7], [.7, .55, -.7], [.7, .55, .7], [-.7, .55, .7], [0, -.8, 0]]; E = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]]; }
    else pts = shapePoints(o.shape.split(' ')[0], 900);
    let target = 0, p = 0; const rgb = hexRgb(o.color);
    c.on(sc, 'scroll', () => { const m = sc.scrollHeight - sc.clientHeight; target = m > 0 ? sc.scrollTop / m : 0; });
    c.raf(() => {
      p = lerp(p, target, 1 - o.scrub);
      const { g, w, h } = cv; g.clearRect(0, 0, w, h);
      const ay = p * Math.PI * 2 * o.turns, ax = .45 + p * Math.PI * o.turns * .5;
      const S = Math.min(w, h) * (o.zoom ? .28 + p * .2 : .36);
      const P = (pts || V).map(v => { const r = rot(v, ax, ay); const f = 3 / (3 + r[2]); return [w / 2 + r[0] * S * f, h / 2 + r[1] * S * f, r[2], f]; });
      g.shadowColor = o.color; g.shadowBlur = 14;
      if (pts) { for (const q of P) { g.fillStyle = `rgba(${rgb},${clamp(.3 + (1 - q[2]) * .45, .1, 1)})`; g.fillRect(q[0] - 1.5 * q[3], q[1] - 1.5 * q[3], 3 * q[3], 3 * q[3]); } }
      else {
        g.strokeStyle = o.color; g.lineWidth = 2.5; g.beginPath();
        E.forEach(([a, b]) => { g.moveTo(P[a][0], P[a][1]); g.lineTo(P[b][0], P[b][1]); }); g.stroke();
        g.fillStyle = '#fff'; P.forEach(q => { g.beginPath(); g.arc(q[0], q[1], 4, 0, 7); g.fill(); });
      }
      g.shadowBlur = 0; g.fillStyle = `rgba(${rgb},.9)`; g.font = '700 42px Inter,system-ui,sans-serif'; g.fillText(Math.round(p * 100) + '%', 24, h - 26);
    });
  }
});

demo({
  id: 'snap', cat: 'scroll', title: 'Scroll snapping', aka: 'full-page sections, fullPage.js effect',
  desc: 'The page jumps cleanly from one section to the next instead of stopping half-way.',
  tags: ['CSS scroll-snap', 'fullPage.js', 'Swiper (mousewheel)'], h: 360, hint: 'Scroll inside',
  controls: [
    { type: 'select', key: 'axis', label: 'Direction', options: ['vertical', 'horizontal'], value: 'vertical' },
    { type: 'select', key: 'type', label: 'Strictness', options: ['mandatory', 'proximity'], value: 'mandatory' },
    { type: 'select', key: 'align', label: 'Snap align', options: ['start', 'center'], value: 'start' },
    { type: 'range', key: 'count', label: 'Sections', min: 3, max: 8, value: 5 },
  ],
  mount(c, o) {
    const sc = c.scroller(); const X = o.axis === 'horizontal';
    sc.classList.add(X ? 'snap-x' : 'snap-y'); sc.style.scrollSnapType = (X ? 'x ' : 'y ') + o.type;
    for (let i = 0; i < o.count; i++) sc.append(el('section', { class: 'snap-panel', style: { scrollSnapAlign: o.align, backgroundImage: `linear-gradient(transparent 50%,rgba(0,0,0,.6)),${sceneBG(i + 1)}` } }, el('small', {}, `${i + 1} / ${o.count}`), el('h4', {}, TITLES[(i + 1) % 12])));
    const dots = el('div', { class: 'snap-dots' + (X ? ' x' : '') }); const ds = [];
    for (let i = 0; i < o.count; i++) ds.push(dots.appendChild(el('i')));
    c.el.append(dots);
    const upd = () => { const idx = X ? Math.round(sc.scrollLeft / (sc.scrollWidth / o.count)) : Math.round(sc.scrollTop / sc.clientHeight); ds.forEach((d, i) => d.classList.toggle('on', i === idx)); };
    c.on(sc, 'scroll', upd); upd();
    let lock = 0;
    if (X) c.on(sc, 'wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); const now = performance.now(); if (now - lock < 450) return; lock = now; sc.scrollBy({ left: Math.sign(e.deltaY) * sc.clientWidth * .7, behavior: 'smooth' }); } }, { passive: false });
  }
});

demo({
  id: 'progress', cat: 'scroll', title: 'Scroll progress indicator', aka: 'reading progress bar',
  desc: 'Shows how far through the page (or article) the reader is.',
  tags: ['CSS scroll-driven animations', 'vanilla JS', 'GSAP'], h: 360, hint: 'Scroll inside ↓',
  controls: [
    { type: 'select', key: 'style', label: 'Style', options: ['top bar', 'bottom bar', 'side bar', 'circle', 'percentage pill'], value: 'top bar' },
    { type: 'range', key: 'thick', label: 'Thickness', min: 2, max: 14, value: 5 },
    { type: 'color', key: 'color', label: 'Colour', value: '#7c5cff' },
    { type: 'color', key: 'color2', label: 'Gradient to', value: '#00d4ff' },
    { type: 'check', key: 'gradient', label: 'Use gradient', value: true },
  ],
  mount(c, o) {
    const sc = c.scroller();
    sc.append(el('article', { class: 'prose' }, el('h4', {}, 'A short story about scrolling'), Array.from({ length: 9 }, (_, i) => el('p', {}, lorem(55 + i * 3)))));
    const grad = o.gradient ? `linear-gradient(90deg,${o.color},${o.color2})` : o.color;
    let ind, upd;
    switch (o.style) {
      case 'top bar': case 'bottom bar':
        ind = el('div', { class: 'prog-bar', style: { [o.style === 'top bar' ? 'top' : 'bottom']: 0, left: 0, height: o.thick + 'px', width: '100%', background: grad } });
        upd = p => ind.style.transform = `scaleX(${p})`; break;
      case 'side bar':
        ind = el('div', { class: 'prog-bar', style: { top: 0, left: 0, width: o.thick + 'px', height: '100%', background: o.gradient ? `linear-gradient(${o.color},${o.color2})` : o.color, transformOrigin: '50% 0' } });
        upd = p => ind.style.transform = `scaleY(${p})`; break;
      case 'circle': {
        const C = 2 * Math.PI * 24;
        ind = el('div', { class: 'prog-circle', html: `<svg viewBox="0 0 60 60"><defs><linearGradient id="pg1"><stop offset="0" stop-color="${o.color}"/><stop offset="1" stop-color="${o.gradient ? o.color2 : o.color}"/></linearGradient></defs><circle cx="30" cy="30" r="24" fill="none" stroke="rgba(128,128,128,.25)" stroke-width="${o.thick}"/><circle class="pc" cx="30" cy="30" r="24" fill="none" stroke="url(#pg1)" stroke-width="${o.thick}" stroke-linecap="round" stroke-dasharray="${C}" transform="rotate(-90 30 30)"/></svg><b>0</b>` });
        const pc = ind.querySelector('.pc'), b = ind.querySelector('b');
        upd = p => { pc.style.strokeDashoffset = C * (1 - p); b.textContent = Math.round(p * 100); }; break;
      }
      default:
        ind = el('div', { class: 'prog-pill' }, el('b'), el('i', { style: { background: grad, height: o.thick + 'px' } }));
        upd = p => { ind.firstChild.textContent = `${Math.round(p * 100)}% read · ${Math.max(0, Math.ceil((1 - p) * 4))} min left`; ind.lastChild.style.transform = `scaleX(${p})`; };
    }
    c.el.append(ind);
    const f = () => { const m = sc.scrollHeight - sc.clientHeight; upd(m > 0 ? sc.scrollTop / m : 0); };
    c.on(sc, 'scroll', f); f();
  }
});

demo({
  id: 'infinite', cat: 'scroll', title: 'Infinite scroll', aka: 'endless feed, lazy loading',
  desc: 'More content loads automatically when you get near the bottom — like Instagram or X.',
  tags: ['IntersectionObserver', 'TanStack Query (useInfiniteQuery)', 'react-infinite-scroll'], h: 380, hint: 'Scroll to the bottom ↓',
  controls: [
    { type: 'range', key: 'batch', label: 'Items per load', min: 2, max: 20, value: 6 },
    { type: 'range', key: 'delay', label: 'Fake network delay (ms)', min: 0, max: 2500, step: 100, value: 800 },
    { type: 'range', key: 'max', label: 'Stop after (items)', min: 10, max: 200, step: 5, value: 60 },
    { type: 'check', key: 'skeleton', label: 'Show skeleton while loading', value: true },
  ],
  mount(c, o) {
    const sc = c.scroller(); const list = el('div', { class: 'inf-list' }), sentinel = el('div', { class: 'inf-sent' }, 'Loading more…');
    sc.append(list, sentinel);
    const badge = el('div', { class: 'inf-badge' }, '0 items loaded'); c.el.append(badge);
    let n = 0, loading = false;
    const item = i => el('div', { class: 'inf-item' }, el('div', { class: 'inf-av', style: { background: `hsl(${i * 47 % 360},70%,60%)` } }), el('div', {}, el('b', {}, `Post #${i + 1} — ${TITLES[i % 12]}`), el('p', {}, lorem(14))));
    const sk = () => el('div', { class: 'inf-item' }, el('div', { class: 'inf-av sk' }), el('div', { style: { flex: 1 } }, el('div', { class: 'sk sk-line', style: { width: '50%' } }), el('div', { class: 'sk sk-line' }), el('div', { class: 'sk sk-line', style: { width: '80%' } })));
    const check = () => { const r = sentinel.getBoundingClientRect(), R = sc.getBoundingClientRect(); if (r.top < R.bottom + 80) load(); };
    const load = () => {
      if (loading || n >= o.max) return; loading = true;
      const sks = o.skeleton ? Array.from({ length: Math.min(o.batch, 3) }, sk) : []; sks.forEach(s => list.append(s));
      c.timeout(() => {
        sks.forEach(s => s.remove());
        const k = Math.min(o.batch, o.max - n);
        for (let i = 0; i < k; i++) { const it = item(n++); it.style.animation = `fadeUp .5s ${i * 50}ms both`; list.append(it); }
        badge.textContent = `${n} items loaded`; loading = false;
        if (n >= o.max) sentinel.textContent = '🎉 You reached the end'; else check();
      }, o.delay);
    };
    const io = new IntersectionObserver(es => { if (es[0].isIntersecting) load(); }, { root: sc, rootMargin: '0px 0px 80px 0px' });
    io.observe(sentinel); c.cleanup(() => io.disconnect());
  }
});

demo({
  id: 'smooth', cat: 'scroll', title: 'Smooth / inertia scrolling', aka: 'Lenis-style smooth scroll, velocity skew',
  desc: 'The page glides with momentum instead of jumping. Add velocity skew for a "jelly" feel. (Turn it on for this whole page with "Smooth scroll" in the top bar.)',
  tags: ['Lenis', 'Locomotive Scroll', 'GSAP ScrollSmoother'], h: 380, hint: 'Scroll or drag inside ↓',
  controls: [
    { type: 'select', key: 'mode', label: 'Mode', options: ['smooth (lerp)', 'native (compare)'], value: 'smooth (lerp)' },
    { type: 'range', key: 'ease', label: 'Smoothness (lower = floatier)', min: .02, max: .4, step: .01, value: .08 },
    { type: 'range', key: 'mult', label: 'Wheel speed', min: .3, max: 3, step: .1, value: 1 },
    { type: 'range', key: 'skew', label: 'Velocity skew', min: 0, max: 20, value: 6 },
    { type: 'check', key: 'scale', label: 'Images zoom with speed', value: false },
  ],
  mount(c, o) {
    const content = el('div', { class: 'ss-content' });
    for (let i = 0; i < 10; i++) content.append(el('div', { class: 'ss-row' + (i % 2 ? ' rev' : '') }, el('div', { class: 'ss-imgw' }, el('div', { class: 'ss-img', style: { backgroundImage: sceneBG(i) } })), el('div', {}, el('small', {}, String(i + 1).padStart(2, '0')), el('h4', {}, TITLES[i]), el('p', {}, lorem(18)))));
    if (o.mode.startsWith('native')) { c.scroller().append(content); return; }
    const view = el('div', { class: 'fill', style: { overflow: 'hidden', touchAction: 'none' } }, content); c.el.append(view);
    let target = 0, cur = 0; const max = () => Math.max(0, content.scrollHeight - view.clientHeight);
    c.on(view, 'wheel', e => { e.preventDefault(); target = clamp(target + e.deltaY * (e.deltaMode === 1 ? 40 : 1) * o.mult, 0, max()); }, { passive: false });
    let drag = null;
    c.on(view, 'pointerdown', e => { drag = { y: e.clientY, t: target }; view.setPointerCapture(e.pointerId); });
    c.on(view, 'pointermove', e => { if (drag) target = clamp(drag.t - (e.clientY - drag.y) * 1.5, 0, max()); });
    c.on(view, 'pointerup', () => drag = null);
    const bar = el('div', { class: 'ss-bar' }); c.el.append(bar);
    const imgs = $$('.ss-img', content);
    c.raf(() => {
      const prev = cur; cur = lerp(cur, target, o.ease); if (Math.abs(cur - target) < .05) cur = target;
      const v = cur - prev;
      content.style.transform = `translate3d(0,${-cur}px,0) skewY(${clamp(-v * o.skew * .04, -12, 12)}deg)`;
      if (o.scale) imgs.forEach(im => im.style.transform = `scale(${1 + Math.min(Math.abs(v) * .008, .3)})`);
      const m = max(); bar.style.transform = `translateY(${m ? cur / m * (view.clientHeight - 60) : 0}px)`;
    });
  }
});

demo({
  id: 'zoomscroll', cat: 'scroll', title: 'Zoom / grow on scroll', aka: 'scroll-driven scale, image expand',
  desc: 'A small card grows into a full-width image as you scroll — common on product and agency sites.',
  tags: ['GSAP ScrollTrigger', 'CSS animation-timeline: scroll()', 'Framer Motion useScroll'], h: 380, hint: 'Scroll inside ↓',
  controls: [
    { type: 'select', key: 'effect', label: 'Effect', options: ['scale up', 'clip reveal (inset)', 'rotate in', 'circle reveal'], value: 'scale up' },
    { type: 'range', key: 'start', label: 'Start size', min: .2, max: .95, step: .05, value: .5 },
    { type: 'range', key: 'radius', label: 'Start corner radius', min: 0, max: 120, value: 48 },
    { type: 'check', key: 'text', label: 'Caption fades in', value: true },
  ],
  mount(c, o) {
    const sc = c.scroller(); const H = c.el.clientHeight;
    const media = el('div', { class: 'zs-media', style: { backgroundImage: sceneBG(6) } });
    const cap = el('div', { class: 'zs-cap' }, 'Grow on scroll');
    const pin = el('div', { class: 'zs-pin', style: { height: H + 'px' } }, media, cap);
    const track = el('div', { style: { height: H * 2.4 + 'px', position: 'relative' } }, pin);
    sc.append(el('div', { class: 'zs-intro', style: { height: H * .7 + 'px' } }, '↓ Keep scrolling'), track, el('div', { class: 'zs-intro', style: { height: H * .6 + 'px' } }, '✦ Done'));
    const upd = () => {
      const p = clamp((sc.scrollTop - track.offsetTop + H * .3) / (track.offsetHeight - H * .7), 0, 1);
      const s = lerp(o.start, 1, p), r = lerp(o.radius, 0, p);
      media.style.transform = ''; media.style.clipPath = ''; media.style.borderRadius = r + 'px';
      if (o.effect === 'scale up') media.style.transform = `scale(${s})`;
      else if (o.effect === 'rotate in') media.style.transform = `scale(${s}) rotate(${(1 - p) * -14}deg)`;
      else if (o.effect === 'circle reveal') media.style.clipPath = `circle(${lerp(o.start * 40, 75, p)}% at 50% 50%)`;
      else media.style.clipPath = `inset(${(1 - s) * 50}% ${(1 - s) * 50}% round ${r}px)`;
      cap.style.opacity = o.text ? clamp((p - .55) * 3, 0, 1) : 0;
      cap.style.transform = `translateY(${(1 - p) * 30}px)`;
    };
    c.on(sc, 'scroll', upd); upd();
  }
});
