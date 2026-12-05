'use strict';
/* ================= LAYOUT & UI ================= */

demo({
  id: 'bento', cat: 'layout', title: 'Bento grid', aka: 'bento box layout',
  desc: 'A grid of boxes in different sizes, each showing one idea — Apple and modern SaaS sites love this.',
  tags: ['CSS Grid', 'Tailwind grid', 'Aceternity / Magic UI'], h: 420, hint: 'Hover the tiles',
  controls: [
    { type: 'select', key: 'layout', label: 'Layout', options: ['A', 'B', 'C'], value: 'A' },
    { type: 'range', key: 'gap', label: 'Gap', min: 4, max: 30, value: 12 },
    { type: 'range', key: 'radius', label: 'Corner radius', min: 0, max: 40, value: 18 },
    { type: 'select', key: 'hover', label: 'Hover effect', options: ['lift', 'glow', 'scale', 'tilt', 'none'], value: 'lift' },
  ],
  mount(c, o) {
    const sc = c.scroller();
    const g = el('div', { class: `bn-grid bn-${o.layout} bn-h-${o.hover}`, style: { gap: o.gap + 'px', padding: o.gap + 'px' } }); sc.append(g);
    const tiles = [
      el('div', { class: 'bn a', style: { backgroundImage: `linear-gradient(transparent 40%,rgba(0,0,0,.75)),${sceneBG(1)}` } }, el('small', {}, 'Featured'), el('h4', {}, 'Bento grids are everywhere')),
      el('div', { class: 'bn b' }, el('div', { class: 'bn-big' }, '98%'), el('small', {}, 'Customer happiness')),
      el('div', { class: 'bn c' }, el('div', { class: 'bn-bars' }, [40, 70, 55, 90, 65, 80, 95].map(h => el('i', { style: { height: h + '%' } }))), el('small', {}, 'Weekly growth')),
      el('div', { class: 'bn d' }, el('div', { class: 'bn-avs' }, [0, 1, 2, 3].map(i => el('i', { style: { background: `hsl(${i * 70 + 200},70%,60%)` } }))), el('small', {}, '+2.4k members')),
      el('div', { class: 'bn e', style: { backgroundImage: sceneBG(5) } }),
      el('div', { class: 'bn f' }, el('div', { class: 'bn-icon' }, '⚡'), el('b', {}, 'Lightning fast'), el('small', {}, 'Loads in 0.4s')),
      el('div', { class: 'bn g2' }, el('div', { class: 'bn-icon' }, '🔒'), el('b', {}, 'Secure by default'), el('small', {}, 'End-to-end encrypted')),
    ];
    tiles.forEach(t => { t.style.borderRadius = o.radius + 'px'; g.append(t); });
    if (o.hover === 'tilt') tiles.forEach(t => { c.on(t, 'pointermove', e => { const r = t.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - .5, py = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(700px) rotateX(${-py * 10}deg) rotateY(${px * 10}deg)`; }); c.on(t, 'pointerleave', () => t.style.transform = ''); });
  }
});

demo({
  id: 'masonry', cat: 'layout', title: 'Masonry layout', aka: 'Pinterest grid',
  desc: 'Items of different heights pack together with no gaps, like bricks — the Pinterest look.',
  tags: ['CSS columns', 'Masonry.js', 'CSS grid-template-rows: masonry'], h: 400, hint: 'Press ↻ Replay to shuffle',
  controls: [
    { type: 'select', key: 'mode', label: 'Technique', options: ['CSS columns', 'CSS grid (JS spans)'], value: 'CSS columns' },
    { type: 'range', key: 'cols', label: 'Columns', min: 2, max: 6, value: 4 },
    { type: 'range', key: 'gap', label: 'Gap', min: 4, max: 30, value: 10 },
    { type: 'range', key: 'radius', label: 'Corner radius', min: 0, max: 30, value: 12 },
    { type: 'check', key: 'animate', label: 'Animate in', value: true },
  ],
  mount(c, o) {
    const sc = c.scroller(); const grid = o.mode.startsWith('CSS grid');
    const m = el('div', { class: 'ms', style: grid ? { display: 'grid', gridTemplateColumns: `repeat(${o.cols},1fr)`, gridAutoRows: '10px', columnGap: o.gap + 'px', padding: o.gap + 'px' } : { columnCount: o.cols, columnGap: o.gap + 'px', padding: o.gap + 'px' } });
    sc.append(m);
    for (let i = 0; i < 24; i++) {
      const h = rand(90, 260) | 0;
      const it = el('div', { class: 'ms-item', style: { height: h + 'px', backgroundImage: sceneBG(i), borderRadius: o.radius + 'px', marginBottom: grid ? 0 : o.gap + 'px', gridRowEnd: grid ? `span ${Math.ceil((h + o.gap) / 10)}` : '' } }, el('span', {}, '#' + (i + 1)));
      m.append(it);
      if (o.animate) it.animate([{ opacity: 0, transform: 'translateY(30px) scale(.95)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 40, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' });
    }
  }
});

demo({
  id: 'accordion', cat: 'layout', title: 'Accordion (FAQ)', aka: 'collapsible sections',
  desc: 'Questions that open and close smoothly to show their answer.',
  tags: ['<details>/<summary>', 'Radix Accordion', 'shadcn/ui'], h: 400, hint: 'Click a question',
  controls: [
    { type: 'check', key: 'single', label: 'Only one open at a time', value: true },
    { type: 'range', key: 'speed', label: 'Speed (ms)', min: 100, max: 1500, step: 50, value: 450 },
    { type: 'select', key: 'icon', label: 'Icon', options: ['plus', 'chevron', 'arrow'], value: 'plus' },
    { type: 'select', key: 'style', label: 'Style', options: ['boxed', 'lines', 'filled'], value: 'boxed' },
  ],
  mount(c, o) {
    const sc = c.scroller(); const box = el('div', { class: 'ac ac-' + o.style, style: { '--acs': o.speed + 'ms' } }); sc.append(box);
    const Q = [['What is an accordion?', 'A stack of sections where only the heading shows until you open it.'], ['Why use one?', 'Long FAQs and settings stay tidy — visitors only open what they need.'], ['Does it animate the height?', 'Yes — this demo animates grid-template-rows from 0fr to 1fr for a perfectly smooth height.'], ['Can many be open at once?', 'Untick "Only one open at a time" in the options to allow it.'], ['Is it accessible?', 'Use real <button> headings with aria-expanded, like this demo does.']];
    const items = Q.map(([q, a]) => { const btn = el('button', { class: 'ac-q', 'aria-expanded': 'false' }, el('span', {}, q), el('i', { class: 'ac-ic ic-' + o.icon }, o.icon === 'arrow' ? '→' : '')); const it = el('div', { class: 'ac-item' }, btn, el('div', { class: 'ac-a' }, el('div', {}, el('p', {}, a)))); box.append(it); return it; });
    items.forEach(it => c.on(it.firstChild, 'click', () => {
      const open = !it.classList.contains('open');
      if (o.single) items.forEach(x => { x.classList.remove('open'); x.firstChild.setAttribute('aria-expanded', 'false'); });
      it.classList.toggle('open', open); it.firstChild.setAttribute('aria-expanded', String(open));
    }));
    items[0].classList.add('open');
  }
});

demo({
  id: 'offcanvas', cat: 'layout', title: 'Off-canvas & fullscreen menus', aka: 'hamburger menu, drawer, side nav',
  desc: 'Different ways a menu can open from the ☰ button: drawers, fullscreen, circle reveal, push and 3D.',
  tags: ['CSS transforms', 'GSAP', 'Framer Motion'], h: 400, hint: 'Click ☰',
  controls: [
    { type: 'select', key: 'type', label: 'Menu type', options: ['left drawer', 'right drawer', 'top dropdown', 'fullscreen', 'circle reveal', 'push', '3d rotate'], value: 'circle reveal' },
    { type: 'range', key: 'speed', label: 'Speed (ms)', min: 200, max: 1500, step: 50, value: 700 },
    { type: 'select', key: 'burger', label: 'Burger animation', options: ['morph X', 'arrow', 'squeeze'], value: 'morph X' },
    { type: 'check', key: 'stagger', label: 'Links animate in one by one', value: true },
    { type: 'check', key: 'overlay', label: 'Dim the page (drawers)', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('oc');
    const page = el('div', { class: 'oc-page' }, el('header', { class: 'oc-head' }, el('b', {}, '◆ Brand')), el('div', { class: 'oc-hero', style: { backgroundImage: `linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.35)),${sceneBG(10)}` } }, el('h4', {}, 'Click the menu ☰')), el('p', { class: 'oc-p' }, lorem(30)));
    const links = ['Home', 'Work', 'Services', 'About', 'Contact'].map(t => el('a', { href: '#' }, t));
    const menu = el('nav', { class: 'oc-menu' }, links), dim = el('div', { class: 'oc-dim' });
    const burger = el('button', { class: 'oc-burger bg-' + o.burger.split(' ')[0], 'aria-label': 'Menu' }, el('i'), el('i'), el('i'));
    s.append(menu, page, dim, burger);
    const T = `${o.speed}ms cubic-bezier(.77,0,.18,1)`, behind = o.type === 'push' || o.type === '3d rotate', drawer = /drawer|top|push|3d/.test(o.type);
    menu.style.transition = `transform ${T}, opacity ${T}, clip-path ${T}`; page.style.transition = `transform ${T}, border-radius ${T}`;
    menu.classList.add(behind ? 'under' : 'over');
    const pos = { 'left drawer': { left: 0, top: 0, bottom: 0, width: '62%' }, push: { left: 0, top: 0, bottom: 0, width: '62%' }, '3d rotate': { left: 0, top: 0, bottom: 0, width: '62%' }, 'right drawer': { right: 0, top: 0, bottom: 0, width: '62%' }, 'top dropdown': { left: 0, right: 0, top: 0, paddingTop: '64px' }, fullscreen: { inset: 0 }, 'circle reveal': { inset: 0 } }[o.type];
    Object.assign(menu.style, pos); if (/fullscreen|circle/.test(o.type)) menu.classList.add('big');
    let open = false;
    const apply = () => {
      burger.classList.toggle('open', open);
      const br = burger.getBoundingClientRect(), sr = s.getBoundingClientRect(), bx = br.left - sr.left + br.width / 2, by = br.top - sr.top + br.height / 2;
      menu.style.pointerEvents = open ? 'auto' : 'none';
      switch (o.type) {
        case 'left drawer': menu.style.transform = open ? 'none' : 'translateX(-100%)'; break;
        case 'right drawer': menu.style.transform = open ? 'none' : 'translateX(100%)'; break;
        case 'top dropdown': menu.style.transform = open ? 'none' : 'translateY(-100%)'; break;
        case 'fullscreen': menu.style.opacity = open ? 1 : 0; menu.style.transform = open ? 'none' : 'scale(1.06)'; break;
        case 'circle reveal': menu.style.clipPath = open ? `circle(150% at ${bx}px ${by}px)` : `circle(0px at ${bx}px ${by}px)`; break;
        case 'push': menu.style.transform = open ? 'none' : 'translateX(-30%)'; page.style.transform = open ? 'translateX(62%)' : 'none'; break;
        case '3d rotate': page.style.transform = open ? 'perspective(1200px) translateX(52%) rotateY(-28deg) scale(.82)' : 'none'; page.style.borderRadius = open ? '16px' : '0'; break;
      }
      dim.style.opacity = open && o.overlay && drawer && !behind ? .55 : 0; dim.style.pointerEvents = open && drawer ? 'auto' : 'none';
      links.forEach((a, i) => { a.style.transition = `opacity 450ms ease, transform 450ms cubic-bezier(.22,1,.36,1)`; a.style.transitionDelay = open && o.stagger ? (o.speed * .35 + i * 60) + 'ms' : '0ms'; a.style.opacity = open || !o.stagger ? 1 : 0; a.style.transform = open || !o.stagger ? 'none' : 'translateY(24px)'; });
    };
    c.on(burger, 'click', () => { open = !open; apply(); });
    c.on(dim, 'click', () => { open = false; apply(); });
    links.forEach(a => c.on(a, 'click', e => { e.preventDefault(); open = false; apply(); }));
    menu.style.transition = 'none'; page.style.transition = 'none'; apply();
    requestAnimationFrame(() => { menu.style.transition = `transform ${T}, opacity ${T}, clip-path ${T}`; page.style.transition = `transform ${T}, border-radius ${T}`; });
  }
});

demo({
  id: 'lightbox', cat: 'layout', title: 'Lightbox / image gallery', aka: 'modal image viewer, zoom gallery',
  desc: 'Click a thumbnail and it zooms up to a big view, with arrows, keyboard and captions.',
  tags: ['PhotoSwipe', 'GLightbox', 'Fancybox', 'FLIP animation'], h: 400, hint: 'Click a picture · ← → Esc',
  controls: [
    { type: 'select', key: 'anim', label: 'Open animation', options: ['zoom from thumbnail', 'fade', 'slide up', 'blur in'], value: 'zoom from thumbnail' },
    { type: 'select', key: 'scope', label: 'Open in', options: ['this demo box', 'full screen'], value: 'full screen' },
    { type: 'range', key: 'count', label: 'Thumbnails', min: 4, max: 12, value: 8 },
    { type: 'check', key: 'blur', label: 'Blur background', value: true },
    { type: 'check', key: 'captions', label: 'Captions', value: true },
  ],
  mount(c, o) {
    const s = c.el, sc = c.scroller(), N = o.count;
    const g = el('div', { class: 'lb-grid' }); sc.append(g);
    const th = Array.from({ length: N }, (_, i) => g.appendChild(el('button', { class: 'lb-th', style: { backgroundImage: sceneBG(i) } })));
    let lb = null, cur = 0, img, cap, box, fr;
    const close = () => {
      if (!lb) return; const L = lb; lb = null;
      L.querySelector('.lb-bg').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
      $$('button', L).forEach(b => b.style.opacity = 0);
      let a;
      if (o.anim.startsWith('zoom')) { const tr = th[cur].getBoundingClientRect(); a = img.animate([{ transform: 'none' }, { transform: `translate(${tr.left - box.left - fr.x}px,${tr.top - box.top - fr.y}px) scale(${tr.width / fr.w},${tr.height / fr.h})` }], { duration: 400, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'forwards' }); }
      else a = img.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, fill: 'forwards' });
      a.onfinish = () => L.remove();
    };
    const show = i => { cur = (i + N) % N; img.style.backgroundImage = sceneBG(cur); if (cap) cap.textContent = `${TITLES[cur % 12]} · ${cur + 1} / ${N}`; img.animate([{ opacity: .3 }, { opacity: 1 }], { duration: 250 }); };
    const open = i => {
      cur = i; const full = o.scope === 'full screen', H = full ? document.body : s;
      box = full ? { left: 0, top: 0, width: innerWidth, height: innerHeight } : s.getBoundingClientRect();
      lb = el('div', { class: 'lb' + (full ? ' full' : '') });
      const bg = el('div', { class: 'lb-bg', style: { backdropFilter: o.blur ? 'blur(10px)' : 'none', webkitBackdropFilter: o.blur ? 'blur(10px)' : 'none' } });
      img = el('div', { class: 'lb-img', style: { backgroundImage: sceneBG(i) } });
      cap = o.captions ? el('div', { class: 'lb-cap' }, `${TITLES[i % 12]} · ${i + 1} / ${N}`) : null;
      lb.append(bg, img, cap, el('button', { class: 'lb-nav l', onclick: () => show(cur - 1) }, '‹'), el('button', { class: 'lb-nav r', onclick: () => show(cur + 1) }, '›'), el('button', { class: 'lb-close', onclick: close }, '✕'));
      c.on(bg, 'click', close); H.append(lb);
      let fw = box.width * .86, fh = fw * .75; if (fh > box.height * .78) { fh = box.height * .78; fw = fh / .75; }
      fr = { x: (box.width - fw) / 2, y: (box.height - fh) / 2, w: fw, h: fh };
      Object.assign(img.style, { left: fr.x + 'px', top: fr.y + 'px', width: fw + 'px', height: fh + 'px' });
      bg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, fill: 'both' });
      const E = { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' };
      if (o.anim.startsWith('zoom')) { const tr = th[i].getBoundingClientRect(); img.animate([{ transform: `translate(${tr.left - box.left - fr.x}px,${tr.top - box.top - fr.y}px) scale(${tr.width / fw},${tr.height / fh})`, borderRadius: '30px' }, { transform: 'none', borderRadius: '12px' }], E); }
      else if (o.anim === 'fade') img.animate([{ opacity: 0 }, { opacity: 1 }], E);
      else if (o.anim === 'slide up') img.animate([{ opacity: 0, transform: 'translateY(80px)' }, { opacity: 1, transform: 'none' }], E);
      else img.animate([{ opacity: 0, filter: 'blur(20px)', transform: 'scale(1.1)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], E);
    };
    th.forEach((t, i) => c.on(t, 'click', () => open(i)));
    c.on(window, 'keydown', e => { if (!lb) return; if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1); });
    c.cleanup(() => lb && lb.remove());
  }
});

demo({
  id: 'theme', cat: 'layout', title: 'Dark mode toggle', aka: 'theme switcher, day/night switch',
  desc: 'Three toggle designs. Clicking any of them switches THIS WHOLE PAGE between dark and light — try "circle" reveal.',
  tags: ['View Transitions API', 'next-themes', 'CSS variables'], h: 300, hint: 'Click a toggle',
  controls: [
    { type: 'select', key: 'reveal', label: 'Switch animation', options: ['circle (View Transition)', 'fade', 'instant'], value: 'circle (View Transition)' },
    { type: 'range', key: 'speed', label: 'Speed (ms)', min: 200, max: 1500, step: 50, value: 700 },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const status = el('div', { class: 'tt-status' });
    const upd = () => status.textContent = 'Current theme: ' + FX.theme;
    const t = e => FX.toggleTheme(e, o.reveal, o.speed);
    const sw = el('button', { class: 'tt-switch', 'aria-label': 'Toggle theme' }, el('i'));
    const icon = el('button', { class: 'tt-icon', 'aria-label': 'Toggle theme', html: '<svg viewBox="0 0 24 24"><mask id="ttm"><rect width="24" height="24" fill="#fff"/><circle class="tt-mc" cx="24" cy="0" r="7" fill="#000"/></mask><circle class="tt-core" cx="12" cy="12" r="5" mask="url(#ttm)" fill="currentColor"/><g class="tt-rays" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="1.5" x2="12" y2="3.5"/><line x1="12" y1="20.5" x2="12" y2="22.5"/><line x1="1.5" y1="12" x2="3.5" y2="12"/><line x1="20.5" y1="12" x2="22.5" y2="12"/><line x1="4.6" y1="4.6" x2="6" y2="6"/><line x1="18" y1="18" x2="19.4" y2="19.4"/><line x1="4.6" y1="19.4" x2="6" y2="18"/><line x1="18" y1="6" x2="19.4" y2="4.6"/></g></svg>' });
    const scene = el('button', { class: 'tt-scene', 'aria-label': 'Toggle theme' }, el('b'), el('u'));
    [sw, icon, scene].forEach(b => c.on(b, 'click', t));
    s.append(el('div', { class: 'tt-col' }, el('div', { class: 'tt-row' }, el('div', { class: 'tt-item' }, sw, el('small', {}, 'Switch')), el('div', { class: 'tt-item' }, icon, el('small', {}, 'Icon morph')), el('div', { class: 'tt-item' }, scene, el('small', {}, 'Day / night'))), status));
    c.on(window, 'themechange', upd); upd();
  }
});

demo({
  id: 'tabs', cat: 'layout', title: 'Animated tabs', aka: 'sliding tab indicator',
  desc: 'The highlight slides smoothly to the tab you pick, and the content animates in.',
  tags: ['Framer Motion layoutId', 'Radix Tabs', 'CSS transitions'], h: 320, hint: 'Click (or hover) the tabs',
  controls: [
    { type: 'select', key: 'style', label: 'Style', options: ['pill', 'underline', 'segmented', 'glow'], value: 'pill' },
    { type: 'range', key: 'speed', label: 'Speed (ms)', min: 100, max: 1000, step: 50, value: 400 },
    { type: 'select', key: 'ease', label: 'Easing', options: Object.keys(CSS_EASE), value: 'spring' },
    { type: 'select', key: 'content', label: 'Content animation', options: ['slide', 'fade', 'none'], value: 'slide' },
    { type: 'check', key: 'hover', label: 'Indicator previews on hover', value: false },
  ],
  mount(c, o) {
    const s = c.el; const names = ['Overview', 'Features', 'Pricing', 'Reviews'];
    const ind = el('span', { class: 'tb-ind' }), bar = el('div', { class: 'tb-bar' }, ind), panel = el('div', { class: 'tb-panel' });
    const tabs = names.map(n => bar.appendChild(el('button', { class: 'tb-tab' }, n)));
    s.append(el('div', { class: 'tb tb-' + o.style }, bar, panel));
    const T = `${o.speed}ms ${CSS_EASE[o.ease]}`; ind.style.transition = `left ${T}, width ${T}`;
    let cur = 0;
    const place = i => { const t = tabs[i]; ind.style.left = t.offsetLeft + 'px'; ind.style.width = t.offsetWidth + 'px'; };
    const move = (i, first) => {
      place(i); tabs.forEach((x, j) => x.classList.toggle('on', j === i));
      const dir = i > cur ? 1 : -1; cur = i;
      const content = el('div', {}, el('h4', {}, names[i]), el('p', {}, lorem(26 + i * 6)));
      panel.replaceChildren(content);
      if (!first && o.content !== 'none') content.animate(o.content === 'fade' ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 0, transform: `translateX(${dir * 40}px)` }, { opacity: 1, transform: 'none' }], { duration: o.speed, easing: CSS_EASE['ease-out'] });
    };
    tabs.forEach((t, i) => { c.on(t, 'click', () => move(i)); if (o.hover) c.on(t, 'pointerenter', () => place(i)); });
    if (o.hover) c.on(bar, 'pointerleave', () => place(cur));
    c.observe(bar, () => place(cur));
    move(0, true);
  }
});

demo({
  id: 'modal', cat: 'layout', title: 'Modal / dialog animations', aka: 'popup, bottom sheet',
  desc: 'Different ways a popup can appear: scale, slide, flip, bounce, bottom sheet or side panel.',
  tags: ['<dialog>', 'Radix Dialog', 'Headless UI', 'Framer Motion'], h: 380, hint: 'Click "Open modal"',
  controls: [
    { type: 'select', key: 'anim', label: 'Animation', options: ['scale', 'slide up', 'fade', 'flip', 'drop bounce'], value: 'scale' },
    { type: 'select', key: 'pos', label: 'Type', options: ['center', 'bottom sheet', 'side panel'], value: 'center' },
    { type: 'range', key: 'dur', label: 'Duration (ms)', min: 150, max: 1200, step: 50, value: 450 },
    { type: 'range', key: 'blur', label: 'Backdrop blur', min: 0, max: 20, value: 6 },
    { type: 'check', key: 'scalePage', label: 'Shrink page behind (iOS style)', value: true },
  ],
  mount(c, o) {
    const s = c.el; const openB = el('button', { class: 'btn' }, 'Open modal');
    const page = el('div', { class: 'md-page' }, el('h4', {}, 'Your page content'), el('p', {}, lorem(24)), openB); s.append(page);
    const KF = { scale: [{ transform: 'scale(.85)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'slide up': [{ transform: 'translateY(60px)', opacity: 0 }, { transform: 'none', opacity: 1 }], fade: [{ opacity: 0 }, { opacity: 1 }], flip: [{ transform: 'perspective(800px) rotateX(-70deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], 'drop bounce': [{ transform: 'translateY(-150%)' }, { transform: 'translateY(8%)', offset: .65 }, { transform: 'translateY(-3%)', offset: .85 }, { transform: 'none' }] };
    let ov = null;
    const open = () => {
      if (ov) return;
      const bd = el('div', { class: 'md-bd', style: { backdropFilter: `blur(${o.blur}px)`, webkitBackdropFilter: `blur(${o.blur}px)` } });
      const closeB = el('button', { class: 'btn' }, 'Got it'), cancel = el('button', { class: 'btn ghost' }, 'Cancel');
      const box = el('div', { class: 'md-box md-' + o.pos.split(' ')[0] }, el('h4', {}, '✦ Hello from a modal'), el('p', {}, 'Press Esc, click outside, or use a button.'), el('div', { class: 'btnrow' }, closeB, cancel));
      ov = el('div', { class: 'md-ov' }, bd, box); s.append(ov);
      const kf = o.pos === 'bottom sheet' ? [{ transform: 'translateY(100%)' }, { transform: 'none' }] : o.pos === 'side panel' ? [{ transform: 'translateX(100%)' }, { transform: 'none' }] : KF[o.anim];
      const E = { duration: o.dur, easing: o.anim === 'drop bounce' && o.pos === 'center' ? 'ease-out' : CSS_EASE['ease-out'], fill: 'both' };
      bd.animate([{ opacity: 0 }, { opacity: 1 }], E); box.animate(kf, E);
      if (o.scalePage) page.animate([{ transform: 'none', borderRadius: '0' }, { transform: 'scale(.94)', borderRadius: '16px' }], E);
      const close = () => {
        if (!ov) return; const O = ov; ov = null; const R = { ...E, direction: 'reverse', duration: o.dur * .7 };
        bd.animate([{ opacity: 0 }, { opacity: 1 }], R); if (o.scalePage) page.animate([{ transform: 'none' }, { transform: 'scale(.94)' }], R);
        box.animate(kf.length > 2 ? [{ opacity: 0, transform: 'scale(.9)' }, { opacity: 1, transform: 'none' }] : kf, R).onfinish = () => O.remove();
      };
      [closeB, cancel, bd].forEach(x => c.on(x, 'click', close));
      c.on(window, 'keydown', e => { if (e.key === 'Escape') close(); });
    };
    c.on(openB, 'click', open);
  }
});

demo({
  id: 'smartheader', cat: 'layout', title: 'Smart sticky header', aka: 'hide on scroll navbar, shrinking header',
  desc: 'The top bar hides when you scroll down, comes back when you scroll up, shrinks, or turns solid.',
  tags: ['Headroom.js', 'CSS sticky', 'Framer Motion useScroll'], h: 380, hint: 'Scroll down, then up',
  controls: [
    { type: 'check', key: 'hide', label: 'Hide on scroll down, show on up', value: true },
    { type: 'check', key: 'shrink', label: 'Shrink after scrolling', value: true },
    { type: 'check', key: 'solid', label: 'Transparent → solid', value: true },
    { type: 'range', key: 'threshold', label: 'Start after (px)', min: 0, max: 300, value: 80 },
    { type: 'range', key: 'speed', label: 'Speed (ms)', min: 100, max: 1000, step: 50, value: 350 },
  ],
  mount(c, o) {
    const sc = c.scroller(), s = c.el;
    const hd = el('header', { class: 'sh-head' + (o.solid ? '' : ' solid') }, el('b', {}, '◆ Brand'), el('nav', {}, el('span', {}, 'Work'), el('span', {}, 'About'), el('span', {}, 'Contact')));
    hd.style.transition = `transform ${o.speed}ms ease, padding ${o.speed}ms ease, background ${o.speed}ms, box-shadow ${o.speed}ms`;
    s.append(hd);
    sc.append(el('div', { class: 'sh-hero', style: { backgroundImage: `linear-gradient(rgba(0,0,0,.3),rgba(0,0,0,.3)),${sceneBG(11)}` } }, el('h4', {}, 'Scroll down, then up ↕')), Array.from({ length: 6 }, (_, i) => el('p', { class: 'sh-p' }, lorem(40 + i))));
    let last = 0;
    c.on(sc, 'scroll', () => {
      const y = sc.scrollTop, dy = y - last; last = y; const past = y > o.threshold;
      if (o.hide) { if (dy > 2 && past) hd.classList.add('hidden'); else if (dy < -2 || !past) hd.classList.remove('hidden'); }
      hd.classList.toggle('shrink', o.shrink && past); if (o.solid) hd.classList.toggle('solid', past);
    });
  }
});
