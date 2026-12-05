'use strict';
/* ================= LOADING & INTERACTIONS ================= */

demo({
  id: 'preloader', cat: 'page', title: 'Preloader / loading screen', aka: 'intro loader',
  desc: 'An animation that covers the page while it loads, then exits with style.',
  tags: ['GSAP timeline', 'Lottie', 'CSS keyframes'], h: 360, hint: 'Click the stage to replay',
  controls: [
    { type: 'select', key: 'style', label: 'Style', options: ['counter + curtain', 'progress bar', 'spinner', 'bouncing dots', 'logo draw', 'text fill', 'split doors'], value: 'counter + curtain' },
    { type: 'range', key: 'dur', label: 'Loading time (ms)', min: 500, max: 6000, step: 100, value: 2200 },
    { type: 'color', key: 'bg', label: 'Loader colour', value: '#0d0b1f' },
    { type: 'color', key: 'fg', label: 'Accent colour', value: '#7c5cff' },
  ],
  mount(c, o) {
    const s = c.el;
    s.append(el('div', { class: 'fill pl-page', style: { backgroundImage: `linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35)),${sceneBG(8)}` } }, el('nav', {}, el('b', {}, '◆ Brand'), el('span', {}, 'Work · About · Contact')), el('h4', {}, 'Welcome in ✦')));
    let busy = false;
    const start = () => {
      if (busy) return; busy = true;
      $$('.pl-ov', s).forEach(x => x.remove());
      const L = el('div', { class: 'fill pl-ov', style: { background: o.style === 'split doors' ? 'transparent' : o.bg, color: o.fg } }); s.append(L);
      let set = () => { };
      switch (o.style) {
        case 'counter + curtain': { const n = el('div', { class: 'pl-count' }, '0'); L.append(n, el('div', { class: 'pl-cap' }, 'Loading experience')); set = p => n.textContent = Math.round(p * 100); break; }
        case 'progress bar': { const b = el('i'), t = el('div', { class: 'pl-pct' }, '0%'); L.classList.add('center'); L.append(el('div', { class: 'pl-col' }, t, el('div', { class: 'pl-bar' }, b))); b.style.background = o.fg; set = p => { b.style.transform = `scaleX(${p})`; t.textContent = Math.round(p * 100) + '%'; }; break; }
        case 'spinner': { const t = el('small'); L.classList.add('center'); L.append(el('div', { class: 'pl-col' }, el('div', { class: 'pl-spin', style: { borderTopColor: o.fg } }), t)); set = p => t.textContent = Math.round(p * 100) + '%'; break; }
        case 'bouncing dots': { L.classList.add('center'); const row = el('div', { class: 'pl-dots' }); for (let i = 0; i < 3; i++) { const d = el('i', { style: { background: o.fg } }); row.append(d); d.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-18px)' }, { transform: 'translateY(0)' }], { duration: 600, delay: i * 120, iterations: Infinity, easing: 'ease-in-out' }); } L.append(row); break; }
        case 'logo draw': { L.classList.add('center'); L.insertAdjacentHTML('beforeend', `<svg class="pl-logo" viewBox="0 0 100 100"><path d="M50 8 L92 50 L50 92 L8 50 Z M50 28 L72 50 L50 72 L28 50 Z" fill="none" stroke="${o.fg}" stroke-width="2.5" stroke-linejoin="round"/></svg>`); const p = L.querySelector('path'), len = p.getTotalLength(); p.style.strokeDasharray = len; set = k => { p.style.strokeDashoffset = len * (1 - k); p.style.fill = k > .98 ? o.fg : 'none'; }; set(0); break; }
        case 'text fill': { L.classList.add('center'); const t = el('div', { class: 'pl-fill', style: { webkitTextStroke: `1.5px ${o.fg}` } }, 'LOADING'); L.append(t); set = p => t.style.backgroundImage = `linear-gradient(to top, ${o.fg} ${p * 100}%, transparent ${p * 100}%)`; break; }
        case 'split doors': { const a = el('div', { class: 'pl-door l', style: { background: o.bg } }), b = el('div', { class: 'pl-door r', style: { background: o.bg } }), n = el('div', { class: 'pl-dc' }, '0'); L.append(a, b, n); set = p => n.textContent = Math.round(p * 100); break; }
      }
      const t0 = performance.now(); let done = false;
      c.raf(() => {
        if (done) return;
        const p = clamp((performance.now() - t0) / o.dur, 0, 1); set(EASE.easeInOutCubic(p));
        if (p < 1) return; done = true;
        const E = { duration: 800, easing: 'cubic-bezier(.77,0,.18,1)', fill: 'forwards' };
        let anim;
        if (o.style === 'counter + curtain') anim = L.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], E);
        else if (o.style === 'split doors') { L.lastChild.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }); L.children[0].animate([{ transform: 'none' }, { transform: 'translateX(-100%)' }], E); anim = L.children[1].animate([{ transform: 'none' }, { transform: 'translateX(100%)' }], E); }
        else anim = L.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.08)' }], { ...E, duration: 600 });
        anim.onfinish = () => { L.remove(); busy = false; };
      });
    };
    start(); c.on(s, 'click', start);
  }
});

demo({
  id: 'pagetrans', cat: 'page', title: 'Page transitions', aka: 'route transitions, Barba.js effect',
  desc: 'An animation plays when you move between pages, instead of a hard jump. Click the menu items.',
  tags: ['Barba.js', 'Swup', 'View Transitions API', 'Framer Motion AnimatePresence'], h: 380, hint: 'Click the menu links',
  controls: [
    { type: 'select', key: 'type', label: 'Transition', options: ['curtain', 'stairs', 'circle', 'fade', 'slide', 'zoom', 'blur', 'flip'], value: 'curtain' },
    { type: 'range', key: 'dur', label: 'Duration (ms)', min: 200, max: 2000, step: 50, value: 900 },
    { type: 'color', key: 'color', label: 'Overlay colour', value: '#7c5cff' },
  ],
  mount(c, o) {
    const s = c.el;
    const pages = [['Home', 'Hello there 👋', 0], ['Work', 'Selected projects', 4], ['About', 'Small studio, big ideas', 6], ['Contact', 'Say hi → hello@studio.dev', 9]];
    const view = el('div', { class: 'pt-view' }), nav = el('nav', { class: 'pt-nav' }, el('b', {}, '◆ Studio'));
    const links = pages.map(p => nav.appendChild(el('button', { class: 'pt-link' }, p[0])));
    s.append(view, nav);
    const render = i => { const [t, sub, img] = pages[i]; view.replaceChildren(el('div', { class: 'pt-page', style: { backgroundImage: `linear-gradient(90deg,rgba(0,0,0,.6),transparent),${sceneBG(img)}` } }, el('small', {}, `0${i + 1}`), el('h4', {}, t), el('p', {}, sub))); links.forEach((l, j) => l.classList.toggle('on', j === i)); };
    let cur = 0, busy = false; render(0);
    const D = o.dur / 2, E = 'cubic-bezier(.65,0,.35,1)';
    const A = (e, kf, opt = {}) => e.animate(kf, { duration: D, easing: E, fill: 'forwards', ...opt }).finished;
    const go = async (i, ev) => {
      if (busy || i === cur) return; busy = true; const dir = i > cur ? 1 : -1; cur = i;
      try {
        switch (o.type) {
          case 'fade': await A(view, [{ opacity: 1 }, { opacity: 0 }]); render(i); await A(view, [{ opacity: 0 }, { opacity: 1 }]); break;
          case 'slide': await A(view, [{ transform: 'none', opacity: 1 }, { transform: `translateX(${-dir * 30}%)`, opacity: 0 }]); render(i); await A(view, [{ transform: `translateX(${dir * 30}%)`, opacity: 0 }, { transform: 'none', opacity: 1 }]); break;
          case 'zoom': await A(view, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(.85)', opacity: 0 }]); render(i); await A(view, [{ transform: 'scale(1.15)', opacity: 0 }, { transform: 'scale(1)', opacity: 1 }]); break;
          case 'blur': await A(view, [{ filter: 'blur(0)', opacity: 1 }, { filter: 'blur(20px)', opacity: 0 }]); render(i); await A(view, [{ filter: 'blur(20px)', opacity: 0 }, { filter: 'blur(0)', opacity: 1 }]); break;
          case 'flip': await A(view, [{ transform: 'perspective(1000px) rotateY(0)' }, { transform: `perspective(1000px) rotateY(${dir * 90}deg)` }], { easing: 'ease-in' }); render(i); await A(view, [{ transform: `perspective(1000px) rotateY(${-dir * 90}deg)` }, { transform: 'perspective(1000px) rotateY(0)' }], { easing: 'ease-out' }); break;
          case 'curtain': { const ov = el('div', { class: 'pt-ov', style: { background: o.color } }); s.append(ov); await A(ov, [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }]); render(i); await A(ov, [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }]); ov.remove(); break; }
          case 'circle': { const r = s.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top, R = Math.hypot(r.width, r.height); const ov = el('div', { class: 'pt-ov', style: { background: o.color } }); s.append(ov); await A(ov, [{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(${R}px at ${x}px ${y}px)` }]); render(i); await A(ov, [{ clipPath: `circle(${R}px at ${r.width / 2}px ${r.height / 2}px)` }, { clipPath: `circle(0px at ${r.width / 2}px ${r.height / 2}px)` }]); ov.remove(); break; }
          case 'stairs': { const ov = el('div', { class: 'pt-stairs' }); const bars = Array.from({ length: 6 }, () => ov.appendChild(el('i', { style: { background: o.color } }))); s.append(ov); await Promise.all(bars.map((b, k) => b.animate([{ transform: 'scaleY(0)', transformOrigin: 'bottom' }, { transform: 'scaleY(1)', transformOrigin: 'bottom' }], { duration: D * .7, delay: k * D * .06, easing: E, fill: 'forwards' }).finished)); render(i); await Promise.all(bars.map((b, k) => b.animate([{ transform: 'scaleY(1)', transformOrigin: 'top' }, { transform: 'scaleY(0)', transformOrigin: 'top' }], { duration: D * .7, delay: k * D * .06, easing: E, fill: 'forwards' }).finished)); ov.remove(); break; }
        }
      } catch (e) { }
      busy = false;
    };
    links.forEach((l, i) => c.on(l, 'click', e => go(i, e)));
  }
});

demo({
  id: 'skeleton', cat: 'page', title: 'Skeleton loading', aka: 'shimmer placeholders, ghost loading',
  desc: 'Grey placeholder shapes show the layout before the real content arrives — feels faster than a spinner.',
  tags: ['react-loading-skeleton', 'Tailwind animate-pulse', 'CSS gradient animation'], h: 360, hint: 'Click to reload',
  controls: [
    { type: 'select', key: 'layout', label: 'Layout', options: ['cards', 'list', 'profile', 'article'], value: 'cards' },
    { type: 'select', key: 'shimmer', label: 'Animation', options: ['wave', 'pulse', 'none'], value: 'wave' },
    { type: 'range', key: 'delay', label: 'Loading time (ms)', min: 300, max: 5000, step: 100, value: 1800 },
    { type: 'check', key: 'auto', label: 'Keep reloading', value: true },
  ],
  mount(c, o) {
    const s = c.el; const box = el('div', { class: 'sk-box sk-' + o.shimmer }); s.append(box);
    const sk = (cls, st) => el('div', { class: 'sk ' + (cls || ''), style: st || {} });
    const L = {
      cards: [() => el('div', { class: 'skg3' }, [0, 1, 2].map(() => el('div', { class: 'skc' }, sk('sk-img'), sk('sk-line', { width: '70%' }), sk('sk-line', { width: '40%' })))),
        () => el('div', { class: 'skg3' }, [0, 1, 2].map(i => el('div', { class: 'skc sk-real' }, el('div', { class: 'sk-img', style: { backgroundImage: sceneBG(i + 1) } }), el('b', {}, TITLES[i + 1] + ' Journal'), el('small', {}, (3 + i) + ' min read'))))],
      list: [() => el('div', {}, [0, 1, 2, 3].map(() => el('div', { class: 'skl' }, sk('sk-av'), el('div', { style: { flex: 1 } }, sk('sk-line', { width: '40%' }), sk('sk-line', { width: '85%' }))))),
        () => el('div', {}, [0, 1, 2, 3].map(i => el('div', { class: 'skl sk-real' }, el('div', { class: 'sk-av', style: { background: `hsl(${i * 80 + 200},70%,60%)` } }), el('div', {}, el('b', {}, ['Mia', 'Leo', 'Zara', 'Kai'][i] + ' sent a message'), el('p', {}, lorem(9))))))],
      profile: [() => el('div', { class: 'skp' }, sk('sk-av big'), sk('sk-line', { width: '30%', height: '18px' }), sk('sk-line', { width: '60%' }), el('div', { class: 'skp-stats' }, sk('sk-stat'), sk('sk-stat'), sk('sk-stat'))),
        () => el('div', { class: 'skp sk-real' }, el('div', { class: 'sk-av big', style: { backgroundImage: sceneBG(2), backgroundSize: 'cover' } }), el('h4', {}, 'Alex Rivera'), el('p', {}, 'Designer · builds fancy websites'), el('div', { class: 'skp-stats' }, el('div', { class: 'sk-stat' }, el('b', {}, '248'), ' posts'), el('div', { class: 'sk-stat' }, el('b', {}, '12k'), ' followers'), el('div', { class: 'sk-stat' }, el('b', {}, '318'), ' following')))],
      article: [() => el('div', { class: 'ska' }, sk('sk-line', { width: '60%', height: '22px' }), sk('sk-hero'), sk('sk-line'), sk('sk-line'), sk('sk-line', { width: '75%' })),
        () => el('div', { class: 'ska sk-real' }, el('h4', {}, 'Why motion matters on the web'), el('div', { class: 'sk-hero', style: { backgroundImage: sceneBG(7) } }), el('p', {}, lorem(40)))],
    };
    const load = () => {
      box.replaceChildren(L[o.layout][0]());
      c.timeout(() => {
        box.replaceChildren(L[o.layout][1]());
        $$('.sk-real, .sk-real > *', box).forEach((x, i) => x.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 50, fill: 'both' }));
        if (o.auto) c.timeout(load, 2500);
      }, o.delay);
    };
    load(); c.on(s, 'click', load);
  }
});

demo({
  id: 'linedraw', cat: 'page', title: 'SVG line drawing', aka: 'stroke animation, draw-on effect',
  desc: 'Icons and signatures draw themselves like a pen, then fill in.',
  tags: ['GSAP DrawSVG', 'Vivus.js', 'CSS stroke-dashoffset'], h: 340, hint: 'Click to redraw',
  controls: [
    { type: 'range', key: 'dur', label: 'Draw time (ms)', min: 300, max: 6000, step: 100, value: 2400 },
    { type: 'range', key: 'width', label: 'Line width', min: .5, max: 8, step: .1, value: 2.2 },
    { type: 'range', key: 'stagger', label: 'Delay between shapes (ms)', min: 0, max: 1000, step: 50, value: 250 },
    { type: 'select', key: 'ease', label: 'Easing', options: Object.keys(CSS_EASE), value: 'ease-in-out' },
    { type: 'color', key: 'color', label: 'Colour', value: '#7c5cff' },
    { type: 'check', key: 'fill', label: 'Fill after drawing', value: true },
    { type: 'check', key: 'loop', label: 'Loop', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const HEART = 'M50 85 C 20 65 8 50 10 32 C 12 18 25 10 37 12 C 44 13 48 18 50 24 C 52 18 56 13 63 12 C 75 10 88 18 90 32 C 92 50 80 65 50 85 Z';
    const STAR = 'M50 8 L61 38 L93 38 L67 57 L77 89 L50 70 L23 89 L33 57 L7 38 L39 38 Z';
    const BOLT = 'M58 6 L22 56 L48 56 L40 94 L78 40 L52 40 Z';
    s.insertAdjacentHTML('beforeend', `<svg class="ld-svg" viewBox="0 0 600 300"><g transform="translate(40,10) scale(1.3)"><path d="${HEART}"/></g><g transform="translate(235,10) scale(1.3)"><path d="${STAR}"/></g><g transform="translate(430,10) scale(1.3)"><path d="${BOLT}"/></g><path d="M30 250 C 90 190 130 300 190 240 S 290 190 330 250 S 430 300 480 235 S 560 205 580 245"/></svg>`);
    const paths = $$('path', s); let tm = null;
    const play = () => {
      if (tm) c.clearTimeout(tm);
      paths.forEach((p, i) => {
        const L = p.getTotalLength(); p.getAnimations().forEach(a => a.cancel());
        Object.assign(p.style, { strokeDasharray: L, stroke: o.color, strokeWidth: o.width, fill: 'transparent' });
        p.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: o.dur, delay: i * o.stagger, easing: CSS_EASE[o.ease], fill: 'both' });
        if (o.fill && i < 3) p.animate([{ fill: 'transparent' }, { fill: o.color }], { duration: 500, delay: o.dur + i * o.stagger, fill: 'both' });
      });
      if (o.loop) tm = c.timeout(play, o.dur + paths.length * o.stagger + 1800);
    };
    play(); c.on(s, 'click', play);
  }
});

demo({
  id: 'micro', cat: 'page', title: 'Micro-interactions', aka: 'button animations, UI feedback',
  desc: 'Small animations that reward a click: like burst, spring toggle, animated checkbox, copy feedback, loading button…',
  tags: ['Framer Motion', 'Lottie', 'CSS transitions'], h: 380, hint: 'Click everything',
  controls: [
    { type: 'color', key: 'color', label: 'Accent colour', value: '#ff4d8d' },
    { type: 'range', key: 'speed', label: 'Speed', min: .3, max: 3, step: .1, value: 1 },
  ],
  mount(c, o) {
    const s = c.el; s.style.setProperty('--mc', o.color); s.style.setProperty('--sp', o.speed);
    const grid = el('div', { class: 'mi-grid' }); s.append(grid);
    const cell = (name, node) => grid.appendChild(el('div', { class: 'mi-cell' }, node, el('small', {}, name)));
    const T = ms => ms / o.speed;
    const like = el('button', { class: 'mi-like' }, '♥');
    c.on(like, 'click', () => {
      if (!like.classList.toggle('on')) return;
      like.animate([{ transform: 'scale(1)' }, { transform: 'scale(.6)' }, { transform: 'scale(1.3)' }, { transform: 'scale(1)' }], { duration: T(500) });
      for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, d = el('i', { class: 'mi-dot', style: { background: i % 2 ? o.color : '#ffb020' } }); like.append(d); d.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * 34}px),calc(-50% + ${Math.sin(a) * 34}px)) scale(0)`, opacity: 0 }], { duration: T(600), easing: 'cubic-bezier(.22,1,.36,1)' }).onfinish = () => d.remove(); }
    });
    cell('Like + burst', like);
    const tg = el('button', { class: 'mi-toggle' }, el('i')); c.on(tg, 'click', () => tg.classList.toggle('on')); cell('Spring toggle', tg);
    const cb = el('button', { class: 'mi-check', html: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' }); c.on(cb, 'click', () => cb.classList.toggle('on')); cell('Animated checkbox', cb);
    const cp = el('button', { class: 'mi-copy' }, '⧉ Copy');
    c.on(cp, 'click', () => { cp.classList.add('done'); cp.textContent = '✓ Copied!'; c.timeout(() => { cp.classList.remove('done'); cp.textContent = '⧉ Copy'; }, T(1500)); }); cell('Copy feedback', cp);
    let cnt = 3; const badge = el('b', {}, '3'); const bell = el('button', { class: 'mi-bell' }, el('span', {}, '🔔'), badge);
    c.on(bell, 'click', () => { bell.firstChild.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(25deg)' }, { transform: 'rotate(-20deg)' }, { transform: 'rotate(12deg)' }, { transform: 'rotate(-6deg)' }, { transform: 'rotate(0)' }], { duration: T(700) }); badge.textContent = ++cnt; badge.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6)' }, { transform: 'scale(1)' }], { duration: T(400) }); }); cell('Bell shake + badge', bell);
    const sb = el('button', { class: 'mi-submit' }, el('span', {}, 'Submit'));
    c.on(sb, 'click', () => { if (sb.className !== 'mi-submit') return; sb.classList.add('loading'); c.timeout(() => { sb.classList.replace('loading', 'ok'); sb.firstChild.textContent = '✓'; c.timeout(() => { sb.className = 'mi-submit'; sb.firstChild.textContent = 'Submit'; }, T(1600)); }, T(1400)); }); cell('Loading → success', sb);
    const stars = el('div', { class: 'mi-stars' }); let rating = 3;
    const ss = [0, 1, 2, 3, 4].map(i => stars.appendChild(el('span', {}, '★')));
    const paint = n => ss.forEach((x, j) => x.classList.toggle('on', j < n));
    ss.forEach((x, i) => { c.on(x, 'pointerenter', () => paint(i + 1)); c.on(x, 'click', () => { rating = i + 1; x.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.6) rotate(20deg)' }, { transform: 'scale(1)' }], { duration: T(450) }); }); });
    c.on(stars, 'pointerleave', () => paint(rating)); paint(rating); cell('Star rating', stars);
    const bar = el('i'), lab = el('span', {}, '⬇ Download'); const dl = el('button', { class: 'mi-dl' }, bar, lab); let dlb = false;
    c.on(dl, 'click', () => { if (dlb) return; dlb = true; const t0 = performance.now(), D = T(2200); c.raf(() => { if (!dlb) return; const p = clamp((performance.now() - t0) / D, 0, 1); bar.style.transform = `scaleX(${p})`; lab.textContent = p < 1 ? Math.round(p * 100) + '%' : '✓ Done'; if (p >= 1) { dlb = false; c.timeout(() => { bar.style.transform = 'scaleX(0)'; lab.textContent = '⬇ Download'; }, 1500); } }); }); cell('Progress button', dl);
  }
});

const MORPH_N = 160;
function polyPolar(V, th) {
  const dx = Math.cos(th), dy = Math.sin(th); let best = Infinity;
  for (let i = 0; i < V.length; i++) {
    const [ax, ay] = V[i], [bx, by] = V[(i + 1) % V.length], ex = bx - ax, ey = by - ay, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = (ax * ey - ay * ex) / den, u = (ax * dy - ay * dx) / den;
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t < best) best = t;
  }
  return best === Infinity ? 0 : best;
}
const regPoly = (n, r, rot = -Math.PI / 2) => Array.from({ length: n }, (_, i) => [Math.cos(rot + i * 2 * Math.PI / n) * r, Math.sin(rot + i * 2 * Math.PI / n) * r]);
const starPoly = (n, R, r) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; return [Math.cos(a) * rr, Math.sin(a) * rr]; });
const heartPoly = Array.from({ length: 200 }, (_, i) => { const t = i / 200 * Math.PI * 2; return [16 * Math.pow(Math.sin(t), 3) / 16, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 - .1]; });
const MORPHS = {
  circle: () => 1, square: th => polyPolar(regPoly(4, 1.2, -Math.PI / 4), th), triangle: th => polyPolar(regPoly(3, 1.2), th),
  star: th => polyPolar(starPoly(5, 1.15, .48), th), heart: th => polyPolar(heartPoly, th), hexagon: th => polyPolar(regPoly(6, 1.05), th),
  blob: th => 1 + .12 * Math.sin(3 * th) + .08 * Math.cos(5 * th + 1), flower: th => .7 + .3 * Math.abs(Math.cos(3 * th)),
};
const morphPts = k => Array.from({ length: MORPH_N }, (_, i) => { const th = -Math.PI / 2 + i / MORPH_N * Math.PI * 2, r = MORPHS[k](th); return [Math.cos(th) * r, Math.sin(th) * r]; });

demo({
  id: 'morph', cat: 'page', title: 'Shape morphing (SVG morph)', aka: 'blob morph, shape tween',
  desc: 'One shape smoothly turns into another. Click the buttons or let it cycle.',
  tags: ['GSAP MorphSVG', 'Flubber', 'anime.js'], h: 380,
  controls: [
    { type: 'range', key: 'dur', label: 'Morph time (ms)', min: 300, max: 3000, step: 50, value: 1000 },
    { type: 'select', key: 'ease', label: 'Easing', options: ['easeInOutCubic', 'easeOutBack', 'easeOutElastic', 'easeOutBounce', 'linear'], value: 'easeInOutCubic' },
    { type: 'select', key: 'fill', label: 'Fill', options: ['gradient', 'solid', 'outline'], value: 'gradient' },
    { type: 'check', key: 'auto', label: 'Auto-cycle', value: true },
    { type: 'check', key: 'spin', label: 'Spin while morphing', value: true },
  ],
  mount(c, o) {
    const s = c.el; const id = 'mg' + Math.random().toString(36).slice(2, 7);
    s.insertAdjacentHTML('beforeend', `<svg class="mo-svg" viewBox="0 0 300 300"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset=".5" stop-color="#ff4d8d"/><stop offset="1" stop-color="#ffb020"/></linearGradient></defs><g><path/></g></svg>`);
    const g = s.querySelector('svg g'), path = s.querySelector('svg path');
    if (o.fill === 'outline') { path.setAttribute('fill', 'none'); path.setAttribute('stroke', `url(#${id})`); path.setAttribute('stroke-width', '4'); } else path.setAttribute('fill', o.fill === 'gradient' ? `url(#${id})` : accent());
    const names = Object.keys(MORPHS); let cur = morphPts('circle'), from = cur, to = cur, t0 = 0, idx = 0, rotA = 0, rot0 = 0, animating = false;
    const draw = pts => path.setAttribute('d', 'M' + pts.map(p => (150 + p[0] * 110).toFixed(1) + ' ' + (150 + p[1] * 110).toFixed(1)).join('L') + 'Z');
    const btns = el('div', { class: 'mo-btns' }, names.map((n, i) => el('button', { class: 'chip', onclick: () => { go(i); } }, n)));
    s.append(btns); draw(cur);
    let tm = null;
    const go = i => { idx = i; from = cur.map(p => p.slice()); to = morphPts(names[i]); t0 = performance.now(); rot0 = rotA; animating = true; $$('button', btns).forEach((b, j) => b.classList.toggle('on', j === i)); if (tm) c.clearTimeout(tm); if (o.auto) tm = c.timeout(() => go((idx + 1) % names.length), o.dur + 900); };
    c.raf(() => {
      if (!animating) return;
      const p = clamp((performance.now() - t0) / o.dur, 0, 1), e = EASE[o.ease](p);
      cur = from.map((a, k) => [lerp(a[0], to[k][0], e), lerp(a[1], to[k][1], e)]); draw(cur);
      if (o.spin) { rotA = rot0 + e * 72; g.setAttribute('transform', `rotate(${rotA} 150 150)`); }
      if (p >= 1) animating = false;
    });
    go(4);
  }
});

demo({
  id: 'confetti', cat: 'page', title: 'Confetti burst', aka: 'celebration effect',
  desc: 'Confetti explodes on success — perfect after a purchase, signup or form submit.',
  tags: ['canvas-confetti', 'react-confetti', 'tsParticles confetti'], h: 380, hint: 'Click anywhere',
  controls: [
    { type: 'range', key: 'count', label: 'Pieces', min: 20, max: 600, step: 10, value: 180 },
    { type: 'range', key: 'spread', label: 'Spread (deg)', min: 10, max: 180, value: 80 },
    { type: 'range', key: 'power', label: 'Power', min: 5, max: 30, value: 14 },
    { type: 'range', key: 'gravity', label: 'Gravity', min: .05, max: 1, step: .05, value: .3 },
    { type: 'select', key: 'shapes', label: 'Shapes', options: ['mixed', 'squares', 'circles', 'ribbons', 'emoji'], value: 'mixed' },
    { type: 'select', key: 'colors', label: 'Colours', options: ['rainbow', 'gold', 'pastel', 'accent'], value: 'rainbow' },
  ],
  mount(c, o) {
    const cv = c.canvas(), s = c.el, P = [];
    const PAL = { rainbow: ['#ff4d8d', '#ffb020', '#2ee6a6', '#00d4ff', '#7c5cff', '#ff6b3d'], accent: [accent(), '#ffffff'], gold: ['#ffd700', '#f5c542', '#fff2b2', '#c9a227'], pastel: ['#ffc8dd', '#bde0fe', '#caffbf', '#fdffb6', '#cdb4db'] };
    const cols = PAL[o.colors], EM = ['🎉', '✨', '🎊', '⭐', '💖'];
    const burst = (x, y, angle, n) => { for (let i = 0; i < n; i++) { const a = (angle + rand(-o.spread / 2, o.spread / 2)) * Math.PI / 180, v = rand(.4, 1) * o.power; const sh = o.shapes === 'mixed' ? pick(['sq', 'ci', 'rb']) : { squares: 'sq', circles: 'ci', ribbons: 'rb', emoji: 'em' }[o.shapes]; P.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(0, 6.28), vr: rand(-.3, .3), s: rand(5, 10), c: pick(cols), sh, e: pick(EM), tilt: rand(0, 6.28) }); } };
    c.on(s, 'pointerdown', e => { if (e.target.closest('button')) return; const r = s.getBoundingClientRect(); burst(e.clientX - r.left, e.clientY - r.top, -90, o.count); });
    const btn = el('button', { class: 'btn cft-btn' }, '🎉 Celebrate'); s.append(btn);
    c.on(btn, 'click', () => { burst(0, cv.h, -60, o.count / 2); burst(cv.w, cv.h, -120, o.count / 2); });
    c.raf(() => {
      const { g, w, h } = cv; g.clearRect(0, 0, w, h);
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i]; p.vy += o.gravity; p.vx *= .985; p.vy *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.tilt += .1;
        if (p.y > h + 40) { P.splice(i, 1); continue; }
        g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.fillStyle = p.c; const sy = Math.abs(Math.cos(p.tilt));
        if (p.sh === 'sq') g.fillRect(-p.s / 2, -p.s / 2 * sy, p.s, p.s * sy);
        else if (p.sh === 'ci') { g.beginPath(); g.ellipse(0, 0, p.s / 2, p.s / 2 * sy + .5, 0, 0, 7); g.fill(); }
        else if (p.sh === 'rb') g.fillRect(-p.s / 5, -p.s, p.s / 2.5, p.s * 2 * sy);
        else { g.font = p.s * 2 + 'px serif'; g.fillText(p.e, -p.s, p.s); }
        g.restore();
      }
    });
    c.timeout(() => burst(cv.w / 2, cv.h * .75, -90, o.count), 400);
  }
});

demo({
  id: 'toasts', cat: 'page', title: 'Toast notifications', aka: 'snackbars, notification popups',
  desc: 'Little messages that slide in from a corner and disappear by themselves.',
  tags: ['Sonner', 'react-hot-toast', 'Toastify'], h: 380, hint: 'Click the buttons',
  controls: [
    { type: 'select', key: 'pos', label: 'Position', options: ['top right', 'top left', 'bottom right', 'bottom left', 'top center', 'bottom center'], value: 'bottom right' },
    { type: 'select', key: 'style', label: 'Style', options: ['solid', 'glass', 'minimal', 'colorful'], value: 'solid' },
    { type: 'range', key: 'dur', label: 'Stay time (ms)', min: 1000, max: 8000, step: 250, value: 3500 },
    { type: 'range', key: 'max', label: 'Max at once', min: 1, max: 6, value: 4 },
    { type: 'check', key: 'progress', label: 'Countdown bar', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.style.background = `linear-gradient(rgba(0,0,0,.25),rgba(0,0,0,.25)),${sceneBG(1)} center/cover`;
    const box = el('div', { class: 'ts-box ts-' + o.pos.replace(' ', '-') }); s.append(box);
    const top = o.pos.startsWith('top');
    const T = { success: ['✓', 'Saved successfully', 'Your changes are live.', '#2ee6a6'], error: ['✕', 'Something broke', 'Please try again.', '#ff4d6d'], info: ['i', 'New message', 'You have 3 unread chats.', '#4d9fff'], warning: ['!', 'Storage almost full', '92% of 5 GB used.', '#ffb020'] };
    const fx = o.pos.includes('right') ? '110%' : o.pos.includes('left') ? '-110%' : '0', fy = o.pos.includes('center') ? (top ? '-150%' : '150%') : '0';
    const show = k => {
      const [ic, t, d, col] = T[k]; const bar = el('i', { class: 'ts-bar' }), x = el('button', { class: 'ts-x' }, '✕');
      const n = el('div', { class: 'toast ts-st-' + o.style, style: { '--tc': col } }, el('span', { class: 'ts-ic' }, ic), el('div', { class: 'ts-tx' }, el('b', {}, t), el('small', {}, d)), x, o.progress ? bar : null);
      top ? box.prepend(n) : box.append(n);
      const list = [...box.children].filter(e => !e._closing);
      if (list.length > o.max) close(top ? list[list.length - 1] : list[0]);
      n.animate([{ transform: `translate(${fx},${fy}) scale(.9)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
      if (o.progress) bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: o.dur, fill: 'forwards' });
      c.on(x, 'click', () => close(n)); c.timeout(() => close(n), o.dur);
    };
    const close = n => { if (n._closing || !n.isConnected) return; n._closing = 1; n.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translate(${fx},${fy}) scale(.9)` }], { duration: 300, easing: 'ease-in', fill: 'forwards' }).onfinish = () => n.remove(); };
    s.append(el('div', { class: 'ts-btns' }, Object.keys(T).map(k => el('button', { class: 'btn ts-trig', style: { '--tc': T[k][3] }, onclick: () => show(k) }, k))));
    c.timeout(() => show('success'), 400);
  }
});
