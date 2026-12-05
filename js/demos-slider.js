'use strict';
/* ================= SLIDERS & CAROUSELS ================= */

demo({
  id: 'carousel', cat: 'slider', title: 'Carousel / hero slider', aka: 'slideshow',
  desc: 'Rotating slides with arrows, dots, autoplay, swipe and different transitions (including Ken Burns zoom).',
  tags: ['Swiper.js', 'Splide', 'Embla Carousel', 'Slick'], h: 380, hint: 'Swipe, click arrows or dots',
  controls: [
    { type: 'select', key: 'fx', label: 'Transition', options: ['slide', 'fade', 'zoom', 'ken burns', 'vertical', 'stack'], value: 'slide' },
    { type: 'range', key: 'speed', label: 'Transition speed (ms)', min: 200, max: 1600, step: 50, value: 700 },
    { type: 'check', key: 'auto', label: 'Autoplay', value: true },
    { type: 'range', key: 'interval', label: 'Autoplay delay (ms)', min: 1000, max: 8000, step: 250, value: 3500 },
    { type: 'check', key: 'pause', label: 'Pause on hover', value: true },
    { type: 'check', key: 'arrows', label: 'Arrows', value: true },
    { type: 'check', key: 'dots', label: 'Dots', value: true },
    { type: 'check', key: 'bar', label: 'Autoplay progress bar', value: true },
  ],
  mount(c, o) {
    const N = 5, s = c.el; s.classList.add('cs'); if (o.fx === 'stack') s.classList.add('cs-stackmode');
    const ease = 'cubic-bezier(.65,0,.35,1)';
    const slides = Array.from({ length: N }, (_, i) => el('div', { class: 'cs-slide' }, el('div', { class: 'cs-img', style: { backgroundImage: sceneBG(i * 2) } }), el('div', { class: 'cs-cap' }, el('small', {}, `0${i + 1} — 0${N}`), el('h4', {}, TITLES[i * 2]), el('p', {}, 'A caption that animates in with the slide.'))));
    slides.forEach(x => s.append(x));
    let cur = 0, prevD = slides.map((_, i) => i), tm = null, paused = false, barAnim = null;
    const norm = d => { d = ((d % N) + N) % N; return d > N / 2 ? d - N : d; };
    const dotsBox = el('div', { class: 'cs-dots' }), bar = el('div', { class: 'cs-bar' });
    const dots = slides.map((_, i) => dotsBox.appendChild(el('button', { 'aria-label': 'Slide ' + (i + 1), onclick: () => go(i) })));
    if (o.dots) s.append(dotsBox); if (o.bar && o.auto) s.append(bar);
    if (o.arrows) s.append(el('button', { class: 'cs-arrow l', onclick: () => go(cur - 1) }, '‹'), el('button', { class: 'cs-arrow r', onclick: () => go(cur + 1) }, '›'));
    function render(first) {
      slides.forEach((sl, i) => {
        const d = o.fx === 'stack' ? ((i - cur) % N + N) % N : norm(i - cur), pd = prevD[i];
        const anim = !first && !(Math.abs(d) > 1 && Math.abs(pd) > 1) && !(o.fx === 'stack' && Math.abs(d - pd) > 1 && d !== N - 1);
        sl.style.transition = anim ? `transform ${o.speed}ms ${ease}, opacity ${o.speed}ms ${ease}` : 'none';
        let tf = 'none', op = 1, z = 1;
        switch (o.fx) {
          case 'slide': tf = `translateX(${d * 100}%)`; break;
          case 'vertical': tf = `translateY(${d * 100}%)`; break;
          case 'fade': case 'ken burns': op = d === 0 ? 1 : 0; z = d === 0 ? 2 : 1; break;
          case 'zoom': op = d === 0 ? 1 : 0; tf = d === 0 ? 'scale(1)' : `scale(${d > 0 ? 1.25 : .85})`; z = d === 0 ? 2 : 1; break;
          case 'stack': if (d === N - 1) { tf = 'translateX(-125%) rotate(-10deg)'; z = 10; } else { tf = `translate(${d * 22}px,${d * 14}px) scale(${1 - d * .07})`; op = d < 3 ? 1 : 0; z = N - d; } break;
        }
        sl.style.transform = tf; sl.style.opacity = op; sl.style.zIndex = z; sl.classList.toggle('active', d === 0);
        if (o.fx === 'ken burns' && d === 0) { const im = sl.firstChild; im.getAnimations().forEach(a => a.cancel()); im.animate([{ transform: 'scale(1) translate(0,0)' }, { transform: 'scale(1.22) translate(-3%,-2%)' }], { duration: o.interval + o.speed, fill: 'forwards', easing: 'linear' }); }
        prevD[i] = d;
      });
      dots.forEach((dt, i) => dt.classList.toggle('on', i === cur));
    }
    const restart = () => {
      if (tm) c.clearTimeout(tm); tm = null;
      if (barAnim) barAnim.cancel();
      if (o.auto && !paused) {
        tm = c.timeout(() => go(cur + 1), o.interval);
        if (o.bar) barAnim = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: o.interval, fill: 'forwards' });
      }
    };
    function go(i) { cur = ((i % N) + N) % N; render(false); restart(); }
    if (o.pause) { c.on(s, 'pointerenter', () => { paused = true; restart(); }); c.on(s, 'pointerleave', () => { paused = false; restart(); }); }
    let sx = null;
    c.on(s, 'pointerdown', e => { if (e.target.closest('button')) return; sx = e.clientX; });
    c.on(s, 'pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (dx > 40) go(cur - 1); else if (dx < -40) go(cur + 1); });
    render(true); restart();
  }
});

demo({
  id: 'drag', cat: 'slider', title: 'Drag / swipe slider', aka: 'touch slider with momentum',
  desc: 'Grab and throw the cards. Snap mode locks onto a card; free mode glides with momentum and rubber-band edges.',
  tags: ['Swiper.js', 'Embla', 'Flickity', 'GSAP Draggable + Inertia'], h: 340, hint: 'Drag me ↔',
  controls: [
    { type: 'select', key: 'mode', label: 'Mode', options: ['snap', 'free'], value: 'snap' },
    { type: 'range', key: 'per', label: 'Cards per view', min: 1, max: 4, step: .1, value: 2.3 },
    { type: 'range', key: 'gap', label: 'Gap', min: 0, max: 48, value: 16 },
    { type: 'range', key: 'friction', label: 'Momentum (free mode)', min: .8, max: .985, step: .005, value: .94 },
    { type: 'select', key: 'effect', label: 'Card effect', options: ['scale', 'none', 'parallax', 'fade', 'rotate'], value: 'scale' },
    { type: 'check', key: 'rubber', label: 'Rubber-band edges', value: true },
  ],
  mount(c, o) {
    const N = 10, s = c.el, pad = 24;
    const track = el('div', { class: 'dr-track', style: { gap: o.gap + 'px' } });
    const cards = Array.from({ length: N }, (_, i) => track.appendChild(el('div', { class: 'dr-card' }, el('div', { class: 'dr-img', style: { backgroundImage: sceneBG(i), backgroundSize: o.effect === 'parallax' ? '170% auto' : 'cover' } }), el('b', {}, TITLES[i % 12]))));
    const vp = el('div', { class: 'dr-vp' }, track); s.append(vp);
    const prog = el('div', { class: 'dr-prog' }, el('i')); s.append(prog); const pi = prog.firstChild;
    let cw = 0, step = 0, minX = 0;
    const measure = () => { const W = vp.clientWidth - pad * 2; cw = (W - o.gap * (o.per - 1)) / o.per; cards.forEach(cd => cd.style.width = cw + 'px'); step = cw + o.gap; minX = Math.min(0, -(N * cw + (N - 1) * o.gap - W)); };
    measure(); c.observe(vp, measure);
    let x = 0, v = 0, target = 0, drag = null, lastX = 0, lastT = 0;
    c.on(vp, 'pointerdown', e => { drag = { sx: e.clientX, x0: x }; lastX = e.clientX; lastT = performance.now(); v = 0; vp.setPointerCapture(e.pointerId); vp.classList.add('grabbing'); });
    c.on(vp, 'pointermove', e => {
      if (!drag) return;
      let nx = drag.x0 + (e.clientX - drag.sx);
      if (nx > 0) nx = o.rubber ? nx * .35 : 0; else if (nx < minX) nx = o.rubber ? minX + (nx - minX) * .35 : minX;
      const now = performance.now(); v = (e.clientX - lastX) / Math.max(1, now - lastT) * 16; lastX = e.clientX; lastT = now; x = nx;
    });
    const up = () => { if (!drag) return; drag = null; vp.classList.remove('grabbing'); if (o.mode === 'snap') target = clamp(Math.round((x + v * 12) / step) * step, minX, 0); };
    c.on(vp, 'pointerup', up); c.on(vp, 'pointercancel', up);
    c.raf(() => {
      if (!drag) {
        if (o.mode === 'snap') x = lerp(x, target, .14);
        else { x += v; v *= o.friction; if (x > 0) { x = lerp(x, 0, .18); v *= .5; } else if (x < minX) { x = lerp(x, minX, .18); v *= .5; } }
      }
      track.style.transform = `translateX(${x + pad}px)`;
      pi.style.transform = `scaleX(${minX ? clamp(x / minX, 0, 1) : 0})`;
      if (o.effect !== 'none') {
        const center = vp.clientWidth / 2;
        cards.forEach((cd, i) => {
          const d = (x + pad + i * step + cw / 2 - center) / vp.clientWidth, ad = Math.min(1, Math.abs(d));
          if (o.effect === 'scale') cd.style.transform = `scale(${1 - ad * .18})`;
          else if (o.effect === 'fade') cd.style.opacity = 1 - ad * .8;
          else if (o.effect === 'rotate') cd.style.transform = `perspective(800px) rotateY(${clamp(d * -50, -45, 45)}deg)`;
          else if (o.effect === 'parallax') cd.firstChild.style.backgroundPosition = `${clamp(50 + d * 70, 0, 100)}% 50%`;
        });
      }
    });
  }
});

demo({
  id: 'marquee', cat: 'slider', title: 'Infinite marquee / ticker', aka: 'scrolling text band, logo ticker',
  desc: 'Text or logos slide sideways forever. Often used as a bold "tape" band across the page.',
  tags: ['CSS animation', 'GSAP horizontalLoop', 'react-fast-marquee'], h: 340, hint: 'Hover to slow down',
  controls: [
    { type: 'text', key: 'text', label: 'Text', value: 'DESIGN MOTION CODE SCROLL HOVER' },
    { type: 'range', key: 'speed', label: 'Speed (px/s)', min: 10, max: 400, value: 90 },
    { type: 'range', key: 'rows', label: 'Rows', min: 1, max: 4, value: 3 },
    { type: 'range', key: 'size', label: 'Font size', min: 20, max: 140, value: 56 },
    { type: 'select', key: 'dir', label: 'Direction', options: ['left', 'right'], value: 'left' },
    { type: 'select', key: 'style', label: 'Text style', options: ['mixed', 'solid', 'outline'], value: 'mixed' },
    { type: 'range', key: 'tilt', label: 'Tilt (deg)', min: -12, max: 12, value: -3 },
    { type: 'check', key: 'alt', label: 'Alternate row direction', value: true },
    { type: 'check', key: 'tape', label: 'Tape (coloured band) style', value: true },
    { type: 'check', key: 'pause', label: 'Slow to stop on hover', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const wrap = el('div', { class: 'mq-wrap', style: { transform: `rotate(${o.tilt}deg)` } }); s.append(wrap);
    const words = (o.text.trim() || 'MARQUEE').split(/\s+/);
    const rows = [];
    for (let r = 0; r < o.rows; r++) {
      const row = el('div', { class: 'mq-row' + (o.tape && r % 2 === 0 ? ' tape' : ''), style: { fontSize: o.size + 'px' } });
      const inner = el('div', { class: 'mq-inner' }); row.append(inner); wrap.append(row);
      const unit = el('span', { class: 'mq-unit' });
      words.forEach((w, i) => unit.append(el('span', { class: (o.style === 'outline' || (o.style === 'mixed' && (i + r) % 2)) ? 'mq-o' : '' }, w), el('span', { class: 'mq-sep' }, '✦')));
      inner.append(unit);
      const uw = unit.offsetWidth || 1, k = Math.ceil(s.clientWidth * 1.6 / uw) + 1;
      for (let i = 0; i < k; i++) inner.append(unit.cloneNode(true));
      const dir = (o.dir === 'left' ? -1 : 1) * (o.alt && r % 2 ? -1 : 1);
      rows.push({ inner, uw, dir, x: -uw * Math.random() });
    }
    let hover = false, k = 1;
    c.on(s, 'pointerenter', () => hover = true); c.on(s, 'pointerleave', () => hover = false);
    c.raf(dt => {
      k = lerp(k, (hover && o.pause) ? 0 : 1, .06);
      rows.forEach(r => { r.x += r.dir * o.speed * dt * k; if (r.x <= -r.uw) r.x += r.uw; if (r.x > 0) r.x -= r.uw; r.inner.style.transform = `translateX(${r.x}px)`; });
    });
  }
});

demo({
  id: 'coverflow', cat: 'slider', title: '3D coverflow carousel', aka: 'coverflow, 3D carousel',
  desc: 'Cards tilt in 3D as they pass the centre — the classic iTunes "Cover Flow" look.',
  tags: ['Swiper EffectCoverflow', 'CSS 3D transforms'], h: 380, hint: 'Click a card, drag, or use the wheel',
  controls: [
    { type: 'range', key: 'angle', label: 'Side angle (deg)', min: 0, max: 85, value: 55 },
    { type: 'range', key: 'depth', label: 'Depth', min: 0, max: 600, value: 200 },
    { type: 'range', key: 'spacing', label: 'Spacing', min: 30, max: 260, value: 95 },
    { type: 'range', key: 'items', label: 'Items', min: 5, max: 15, value: 11 },
    { type: 'range', key: 'scale', label: 'Centre scale', min: 1, max: 1.5, step: .05, value: 1.15 },
    { type: 'range', key: 'persp', label: 'Perspective', min: 400, max: 2000, step: 50, value: 1000 },
    { type: 'check', key: 'reflect', label: 'Reflection', value: true },
    { type: 'check', key: 'auto', label: 'Autoplay', value: false },
  ],
  mount(c, o) {
    const s = c.el; const scene = el('div', { class: 'cf-scene', style: { perspective: o.persp + 'px' } }); s.append(scene);
    const items = Array.from({ length: o.items }, (_, i) => scene.appendChild(el('div', { class: 'cf-item' + (o.reflect ? ' reflect' : ''), style: { backgroundImage: sceneBG(i) } }, el('span', {}, TITLES[i % 12]))));
    let cur = Math.floor(o.items / 2);
    const layout = () => items.forEach((it, i) => {
      const d = i - cur, a = Math.abs(d), sg = Math.sign(d);
      it.style.transform = `translate(-50%,-50%) translateX(${d * o.spacing + sg * o.spacing * .6}px) translateZ(${a ? -o.depth - a * 10 : 0}px) rotateY(${-sg * o.angle}deg) scale(${a ? 1 : o.scale})`;
      it.style.zIndex = 100 - a; it.style.filter = a ? `brightness(${1 - Math.min(a, 4) * .12})` : 'none';
      it.classList.toggle('on', a === 0);
    });
    const go = i => { cur = clamp(i, 0, o.items - 1); layout(); };
    items.forEach((it, i) => c.on(it, 'click', () => go(i)));
    let acc = 0; c.on(s, 'wheel', e => { e.preventDefault(); acc += e.deltaY + e.deltaX; if (Math.abs(acc) > 60) { go(cur + Math.sign(acc)); acc = 0; } }, { passive: false });
    let dx0 = null; c.on(s, 'pointerdown', e => dx0 = e.clientX);
    c.on(s, 'pointermove', e => { if (dx0 == null) return; const d = e.clientX - dx0; if (Math.abs(d) > o.spacing * .8) { go(cur - Math.sign(d)); dx0 = e.clientX; } });
    c.on(window, 'pointerup', () => dx0 = null);
    s.append(el('button', { class: 'cs-arrow l', onclick: () => go(cur - 1) }, '‹'), el('button', { class: 'cs-arrow r', onclick: () => go(cur + 1) }, '›'));
    if (o.auto) { let dir = 1; c.interval(() => { if (cur + dir < 0 || cur + dir >= o.items) dir *= -1; go(cur + dir); }, 1800); }
    layout();
  }
});

demo({
  id: 'beforeafter', cat: 'slider', title: 'Before / after slider', aka: 'image comparison slider',
  desc: 'Drag the handle to compare two versions of an image. Great for edits, renovations and designs.',
  tags: ['img-comparison-slider', 'react-compare-slider', 'CSS clip-path'], h: 380, hint: 'Drag the handle',
  controls: [
    { type: 'select', key: 'orient', label: 'Orientation', options: ['horizontal', 'vertical'], value: 'horizontal' },
    { type: 'select', key: 'effect', label: '"Before" look', options: ['grayscale', 'sepia', 'blur', 'invert', 'hue-rotate', 'night', 'saturate'], value: 'grayscale' },
    { type: 'range', key: 'start', label: 'Start position (%)', min: 0, max: 100, value: 50 },
    { type: 'check', key: 'follow', label: 'Follow mouse (no drag needed)', value: false },
    { type: 'check', key: 'intro', label: 'Intro wiggle animation', value: true },
  ],
  mount(c, o) {
    const s = c.el, V = o.orient === 'vertical';
    const F = { grayscale: 'grayscale(1)', sepia: 'sepia(1)', blur: 'blur(6px)', invert: 'invert(1)', 'hue-rotate': 'hue-rotate(160deg)', night: 'brightness(.45) contrast(1.2) saturate(.6) hue-rotate(200deg)', saturate: 'saturate(2.6)' };
    const top = el('div', { class: 'fill ba-img', style: { backgroundImage: sceneBG(3), filter: F[o.effect] } });
    const line = el('div', { class: 'ba-line' + (V ? ' v' : '') }, el('div', { class: 'ba-knob' }, V ? '⇕' : '⇔'));
    s.append(el('div', { class: 'fill ba-img', style: { backgroundImage: sceneBG(3) } }), top, line, el('span', { class: 'ba-lab a' }, 'Before'), el('span', { class: 'ba-lab b' }, 'After'));
    s.style.cursor = V ? 'ns-resize' : 'ew-resize';
    let p = o.start;
    const set = () => { if (V) { top.style.clipPath = `inset(0 0 ${100 - p}% 0)`; line.style.top = p + '%'; } else { top.style.clipPath = `inset(0 ${100 - p}% 0 0)`; line.style.left = p + '%'; } };
    const fromEv = e => { const r = s.getBoundingClientRect(); p = clamp(V ? (e.clientY - r.top) / r.height * 100 : (e.clientX - r.left) / r.width * 100, 0, 100); set(); };
    let drag = false, intro = o.intro;
    c.on(s, 'pointerdown', e => { intro = false; drag = true; s.setPointerCapture(e.pointerId); fromEv(e); });
    c.on(s, 'pointermove', e => { if (drag || o.follow) { intro = false; fromEv(e); } });
    c.on(s, 'pointerup', () => drag = false);
    set();
    if (o.intro) { const t0 = performance.now(); c.raf(() => { if (!intro) return; const t = (performance.now() - t0) / 1000; if (t > 2.2) { intro = false; return; } p = o.start + Math.sin(t * 5) * 18 * (1 - t / 2.2); set(); }); }
  }
});

demo({
  id: 'swipecards', cat: 'slider', title: 'Swipe cards (Tinder-style)', aka: 'card stack, swipe deck',
  desc: 'A stack of cards you drag left or right to dismiss. Also used for onboarding and quizzes.',
  tags: ['react-tinder-card', 'Framer Motion drag', 'Hammer.js'], h: 440, hint: 'Drag the top card ↔',
  controls: [
    { type: 'range', key: 'rot', label: 'Rotation while dragging', min: 0, max: 40, value: 18 },
    { type: 'range', key: 'threshold', label: 'Swipe distance needed', min: 40, max: 250, value: 110 },
    { type: 'range', key: 'stack', label: 'Visible stack', min: 1, max: 5, value: 3 },
    { type: 'range', key: 'offset', label: 'Stack offset', min: 0, max: 30, value: 12 },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const deck = el('div', { class: 'sw-deck' });
    const people = [['Mia', 'Designer'], ['Leo', 'Developer'], ['Zara', 'Photographer'], ['Kai', 'Musician'], ['Noor', 'Architect'], ['Omar', 'Chef'], ['Ivy', 'Pilot'], ['Sam', 'Writer']];
    let k = 0, liked = 0, noped = 0;
    const stat = el('div', { class: 'sw-stat' });
    const make = () => { const i = k++; const [n, r] = people[i % people.length]; return el('div', { class: 'sw-card', style: { backgroundImage: `linear-gradient(transparent 55%,rgba(0,0,0,.75)),${sceneBG(i)}` } }, el('div', { class: 'sw-stamp like' }, 'LIKE'), el('div', { class: 'sw-stamp nope' }, 'NOPE'), el('div', { class: 'sw-info' }, el('b', {}, `${n}, ${20 + i % 15}`), el('span', {}, r))); };
    const cards = []; for (let i = 0; i <= o.stack; i++) { const cd = make(); cards.push(cd); deck.append(cd); }
    const layout = (anim = true) => cards.forEach((cd, i) => { cd.style.transition = anim ? 'transform .45s cubic-bezier(.22,1,.36,1), opacity .45s' : 'none'; cd.style.zIndex = 100 - i; cd.style.transform = `translateY(${i * o.offset}px) scale(${1 - i * .05})`; cd.style.opacity = i < o.stack ? 1 : 0; });
    const updStat = () => stat.textContent = `♥ ${liked}   ✕ ${noped}`;
    layout(false); updStat();
    let drag = null;
    c.on(deck, 'pointerdown', e => { const t = e.target.closest('.sw-card'); if (t !== cards[0]) return; drag = { x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; t.setPointerCapture(e.pointerId); t.style.transition = 'none'; });
    c.on(deck, 'pointermove', e => {
      if (!drag) return; drag.dx = e.clientX - drag.x; drag.dy = e.clientY - drag.y; const t = cards[0];
      t.style.transform = `translate(${drag.dx}px,${drag.dy}px) rotate(${drag.dx / 300 * o.rot}deg)`;
      t.querySelector('.like').style.opacity = clamp(drag.dx / o.threshold, 0, 1); t.querySelector('.nope').style.opacity = clamp(-drag.dx / o.threshold, 0, 1);
    });
    const fling = dir => {
      const t = cards.shift(); dir > 0 ? liked++ : noped++; updStat();
      t.style.transition = 'transform .5s ease-out, opacity .5s';
      t.style.transform = `translate(${dir * (s.clientWidth * .8 + 200)}px,${(drag ? drag.dy : 0) - 40}px) rotate(${dir * o.rot * 1.5}deg)`; t.style.opacity = 0;
      t.querySelector(dir > 0 ? '.like' : '.nope').style.opacity = 1;
      c.timeout(() => t.remove(), 500);
      const n = make(); n.style.opacity = 0; n.style.transform = `translateY(${(o.stack + 1) * o.offset}px) scale(.8)`; deck.append(n); cards.push(n);
      requestAnimationFrame(() => layout());
    };
    c.on(deck, 'pointerup', () => {
      if (!drag) return;
      if (Math.abs(drag.dx) > o.threshold) fling(Math.sign(drag.dx));
      else { $$('.sw-stamp', cards[0]).forEach(x => x.style.opacity = 0); layout(); }
      drag = null;
    });
    s.append(el('div', { class: 'sw-wrap' }, deck, el('div', { class: 'sw-btns' }, el('button', { class: 'sw-b no', onclick: () => fling(-1) }, '✕'), stat, el('button', { class: 'sw-b yes', onclick: () => fling(1) }, '♥'))));
  }
});

demo({
  id: 'expand', cat: 'slider', title: 'Expanding panels gallery', aka: 'accordion slider, flex gallery',
  desc: 'Image panels that widen when hovered or clicked — a compact, eye-catching gallery.',
  tags: ['CSS flex transition', 'Framer Motion layout'], h: 360, hint: o => o.trigger === 'hover' ? 'Hover a panel' : 'Click a panel',
  controls: [
    { type: 'range', key: 'panels', label: 'Panels', min: 3, max: 7, value: 5 },
    { type: 'range', key: 'grow', label: 'Active size (× others)', min: 2, max: 10, value: 5 },
    { type: 'select', key: 'dir', label: 'Direction', options: ['horizontal', 'vertical'], value: 'horizontal' },
    { type: 'select', key: 'trigger', label: 'Trigger', options: ['hover', 'click'], value: 'hover' },
    { type: 'range', key: 'speed', label: 'Speed (ms)', min: 200, max: 1500, step: 50, value: 600 },
  ],
  mount(c, o) {
    const box = el('div', { class: 'xp-box', style: { flexDirection: o.dir === 'vertical' ? 'column' : 'row' } }); c.el.append(box);
    const ps = Array.from({ length: o.panels }, (_, i) => box.appendChild(el('div', { class: 'xp-panel', style: { backgroundImage: `linear-gradient(transparent 50%,rgba(0,0,0,.6)),${sceneBG(i + 3)}`, transition: `flex ${o.speed}ms cubic-bezier(.22,1,.36,1)` } }, el('div', { class: 'xp-label' }, el('b', {}, String(i + 1).padStart(2, '0')), el('span', {}, TITLES[(i + 3) % 12])))));
    const act = i => ps.forEach((p, j) => { p.style.flex = j === i ? String(o.grow) : '1'; p.classList.toggle('on', j === i); });
    ps.forEach((p, i) => c.on(p, o.trigger === 'hover' ? 'pointerenter' : 'click', () => act(i)));
    act(0);
  }
});
