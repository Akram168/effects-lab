'use strict';
/* ================= Builds the page + global toggles ================= */
(function () {
  const root = document.documentElement;
  let saved = {}; try { saved = JSON.parse(localStorage.getItem('fxlab') || '{}'); } catch (e) { }
  const G = Object.assign({ theme: 'dark', accent: '#7c5cff', cursor: false, smooth: false, progress: true, grain: false }, saved);
  const save = () => { try { localStorage.setItem('fxlab', JSON.stringify(G)); } catch (e) { } };

  /* ---------- theme ---------- */
  function setTheme(t) { G.theme = t; root.dataset.theme = t; save(); window.dispatchEvent(new CustomEvent('themechange', { detail: t })); }
  function toggleTheme(ev, mode = 'circle (View Transition)', dur = 700) {
    const next = G.theme === 'dark' ? 'light' : 'dark';
    if (mode.startsWith('circle') && document.startViewTransition && ev && ev.clientX != null) {
      const x = ev.clientX, y = ev.clientY, r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      const vt = document.startViewTransition(() => setTheme(next));
      vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: dur, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => { });
    } else if (mode === 'fade') { root.style.setProperty('--tfade', dur + 'ms'); root.classList.add('theme-fade'); setTheme(next); setTimeout(() => root.classList.remove('theme-fade'), dur + 60); }
    else setTheme(next);
  }
  window.FX = { toggleTheme, setTheme, get theme() { return G.theme; } };
  setTheme(G.theme); root.style.setProperty('--accent', G.accent);

  /* ---------- smooth scroll (Lenis-style) ---------- */
  const SS = { on: false, target: 0, cur: 0, raf: 0 };
  const tick = () => {
    SS.cur = lerp(SS.cur, SS.target, .1);
    if (Math.abs(SS.target - SS.cur) < .5) { SS.cur = SS.target; window.scrollTo(0, SS.cur); SS.raf = 0; return; }
    window.scrollTo(0, SS.cur); SS.raf = requestAnimationFrame(tick);
  };
  addEventListener('wheel', e => {
    if (!SS.on || e.ctrlKey || e.defaultPrevented) return;
    if (e.target.closest && e.target.closest('.scroller,.side,.panel,select')) return;
    e.preventDefault();
    if (!SS.raf) SS.cur = SS.target = scrollY;
    SS.target = clamp(SS.target + e.deltaY * (e.deltaMode === 1 ? 40 : 1), 0, root.scrollHeight - innerHeight);
    if (!SS.raf) SS.raf = requestAnimationFrame(tick);
  }, { passive: false });

  /* ---------- progress bar ---------- */
  const gp = $('#gprogress');
  const onScroll = () => { const m = root.scrollHeight - innerHeight; gp.style.transform = `scaleX(${m > 0 ? scrollY / m : 0})`; };
  addEventListener('scroll', onScroll, { passive: true });

  /* ---------- grain ---------- */
  $('#grain').style.backgroundImage = `url(${noiseURL()})`;

  /* ---------- global cursor ---------- */
  let gcur = null;
  const applyCursor = v => {
    if (gcur) { gcur.destroy(); gcur = null; }
    const on = v && matchMedia('(pointer:fine)').matches; root.classList.toggle('gcursor', on);
    if (on) { gcur = makeCtx(document.body); makeCursor(gcur, { style: 'dot + ring', size: 34, lag: .2, hoverScale: 1.7 }, document.body, true); }
  };

  /* ---------- preloader ---------- */
  function runPreloader() {
    const p = $('#preloader'), n = p.querySelector('.pre-count');
    p.getAnimations().forEach(a => a.cancel()); p.style.display = 'flex';
    const t0 = performance.now(), D = 1100;
    const step = now => {
      const k = clamp((now - t0) / D, 0, 1); n.textContent = Math.round(EASE.easeOutCubic(k) * 100);
      if (k < 1) return requestAnimationFrame(step);
      p.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 800, easing: 'cubic-bezier(.77,0,.18,1)', fill: 'forwards' }).onfinish = () => { p.style.display = 'none'; };
    };
    requestAnimationFrame(step);
  }

  /* ---------- top bar ---------- */
  const globals = $('#globals');
  const tb = el('button', { class: 'chip', title: 'Toggle light / dark (circle reveal)' }, '◐ Theme'); tb.onclick = e => toggleTheme(e); globals.append(tb);
  const chip = (label, title, key, apply) => { const b = el('button', { class: 'chip' + (G[key] ? ' on' : ''), title }, label); b.onclick = () => { G[key] = !G[key]; b.classList.toggle('on', G[key]); save(); apply(G[key]); }; globals.append(b); apply(G[key]); };
  chip('◎ Cursor', 'Custom cursor on the whole page', 'cursor', applyCursor);
  chip('≋ Smooth scroll', 'Lenis-style smooth scrolling for this page', 'smooth', v => { SS.on = v; });
  chip('▬ Progress', 'Scroll progress bar at the very top', 'progress', v => { gp.style.display = v ? 'block' : 'none'; });
  chip('░ Grain', 'Film-grain overlay on the whole page', 'grain', v => { $('#grain').style.display = v ? 'block' : 'none'; });
  const pre = el('button', { class: 'chip', title: 'Replay the page preloader' }, '↻ Preloader'); pre.onclick = runPreloader; globals.append(pre);
  const acc = el('input', { type: 'color', class: 'chip-color', title: 'Accent colour', value: G.accent });
  acc.oninput = () => { G.accent = acc.value; root.style.setProperty('--accent', acc.value); save(); }; globals.append(acc);

  /* ---------- controls ---------- */
  const fmt = (v, c) => { const st = String(c.step || 1); const dec = st.includes('.') ? st.split('.')[1].length : 0; return (+v).toFixed(dec); };
  function ctrl(c, state, on) {
    const id = 'c' + Math.random().toString(36).slice(2, 8);
    if (c.type === 'range') {
      const out = el('output', {}, fmt(state[c.key], c)), inp = el('input', { type: 'range', id, min: c.min, max: c.max, step: c.step || 1 });
      inp.value = state[c.key];
      inp.addEventListener('input', () => { state[c.key] = +inp.value; out.textContent = fmt(inp.value, c); on(); });
      return el('div', { class: 'ctrl' }, el('label', { for: id }, el('span', {}, c.label), out), inp);
    }
    if (c.type === 'select') {
      const sel = el('select', { id }, c.options.map(op => el('option', { value: op, selected: op === state[c.key] }, op)));
      sel.addEventListener('change', () => { state[c.key] = sel.value; on(); });
      return el('div', { class: 'ctrl' }, el('label', { for: id }, el('span', {}, c.label)), sel);
    }
    if (c.type === 'check') {
      const inp = el('input', { type: 'checkbox', id }); inp.checked = !!state[c.key];
      inp.addEventListener('change', () => { state[c.key] = inp.checked; on(); });
      return el('label', { class: 'ctrl check', for: id }, inp, el('span', {}, c.label));
    }
    if (c.type === 'color') {
      const inp = el('input', { type: 'color', id, value: state[c.key] });
      inp.addEventListener('input', () => { state[c.key] = inp.value; on(); });
      return el('label', { class: 'ctrl color', for: id }, inp, el('span', {}, c.label));
    }
    const inp = el('input', { type: 'text', id, value: state[c.key] }); let t;
    inp.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { state[c.key] = inp.value; on(); }, 350); });
    return el('div', { class: 'ctrl' }, el('label', { for: id }, el('span', {}, c.label)), inp);
  }

  /* ---------- demo cards ---------- */
  const handlers = new Map();
  const io = new IntersectionObserver(es => es.forEach(e => { const h = handlers.get(e.target); h && h(e.isIntersecting); }), { rootMargin: '250px 0px' });

  function buildDemo(d, n) {
    const defaults = () => Object.fromEntries((d.controls || []).map(c => [c.key, c.value]));
    let state = defaults();
    const H = d.h || 340, baseClass = 'stage';
    const stage = el('div', { class: baseClass, style: { height: H + 'px' } });
    const ctrlBox = el('div', { class: 'ctrls' });
    const replay = el('button', { class: 'btn' }, '↻ Replay'), reset = el('button', { class: 'btn ghost' }, 'Reset');
    const panel = el('aside', { class: 'panel', style: { maxHeight: H + 'px' } }, el('div', { class: 'panel-title' }, 'Options'), ctrlBox, el('div', { class: 'btnrow' }, replay, reset));
    const card = el('article', { class: 'demo', id: 'd-' + d.id },
      el('header', {}, el('div', { class: 'dnum' }, String(n).padStart(2, '0')),
        el('div', { class: 'dhead' }, el('h3', {}, d.title), el('p', { class: 'desc' }, d.desc),
          el('div', { class: 'tags' }, d.aka ? el('span', { class: 'tag aka' }, 'also called: ' + d.aka) : null, el('span', { class: 'tag lbl' }, 'made with →'), d.tags.map(t => el('span', { class: 'tag' }, t))))),
      el('div', { class: 'dbody' }, stage, panel));
    let ctx = null, visible = false, queued = false;
    const unmount = () => { if (ctx) { ctx.destroy(); ctx = null; } stage.replaceChildren(); stage.setAttribute('style', `height:${H}px`); stage.className = baseClass; };
    const mount = () => {
      unmount(); ctx = makeCtx(stage);
      try { d.mount(ctx, state); } catch (err) { console.error('[' + d.id + ']', err); stage.append(el('div', { class: 'err' }, '⚠ ' + err.message)); }
      const hint = typeof d.hint === 'function' ? d.hint(state) : d.hint;
      if (hint) stage.append(el('div', { class: 'hint' }, hint));
    };
    const remount = () => { if (!visible || queued) return; queued = true; requestAnimationFrame(() => { queued = false; if (visible) mount(); }); };
    const renderCtrls = () => { ctrlBox.replaceChildren(...(d.controls || []).map(c => ctrl(c, state, remount))); };
    renderCtrls();
    replay.onclick = () => { if (visible) mount(); };
    reset.onclick = () => { state = defaults(); renderCtrls(); remount(); };
    handlers.set(card, v => { if (v === visible) return; visible = v; if (v) mount(); else unmount(); });
    io.observe(card);
    return card;
  }

  /* ---------- build page ---------- */
  const main = $('#main'), nav = $('#nav'), hero = $('#top');
  const jump = e => { e.preventDefault(); const t = document.querySelector(e.currentTarget.getAttribute('href')); t && t.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const title = el('h1', { class: 'hero-title' });
  [...'Effects Lab'].forEach((ch, i) => { const sp = el('span', {}, ch === ' ' ? ' ' : ch); title.append(sp); sp.animate([{ transform: 'translateY(110%) rotate(8deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 900, delay: 1500 + i * 45, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'both' }); });
  hero.append(el('div', { class: 'hero-glow' }),
    el('div', { class: 'hero-kicker' }, `Playground · ${DEMOS.length} effects · ${CATS.length} categories`), title,
    el('p', { class: 'hero-sub' }, 'Every "fancy" website effect in one place — live, with all the options. Play with one you like, then use its name (and the grey library names) to find it for your own site.'),
    el('div', { class: 'hero-cats' }, CATS.map(cat => el('a', { href: '#cat-' + cat.id, class: 'hero-cat', onclick: jump }, el('span', {}, cat.icon), cat.name, el('b', {}, DEMOS.filter(d => d.cat === cat.id).length)))),
    el('div', { class: 'hero-tip' }, '💡 The buttons in the top bar switch effects on for this whole page: theme, custom cursor, smooth scroll, progress bar, grain, preloader and accent colour.'));

  const links = new Map(); let n = 0;
  CATS.forEach(cat => {
    const list = DEMOS.filter(d => d.cat === cat.id); if (!list.length) return;
    const sec = el('section', { class: 'cat-sec', id: 'cat-' + cat.id }, el('div', { class: 'cat-head' }, el('span', { class: 'cat-icon' }, cat.icon), el('div', {}, el('h2', {}, cat.name), el('p', {}, cat.blurb + ` (${list.length})`))));
    nav.append(el('a', { class: 'nav-cat', href: '#cat-' + cat.id, onclick: jump }, cat.icon + '  ' + cat.name));
    list.forEach(d => {
      n++; const card = buildDemo(d, n); card.dataset.search = (d.title + ' ' + (d.aka || '') + ' ' + d.tags.join(' ') + ' ' + cat.name).toLowerCase(); sec.append(card);
      const a = el('a', { href: '#d-' + d.id, onclick: jump }, d.title); a.dataset.search = card.dataset.search; nav.append(a); links.set(card.id, a);
    });
    main.append(sec);
  });
  main.append(el('footer', { class: 'foot' }, `Effects Lab — ${DEMOS.length} effects, built with plain HTML/CSS/JS (no libraries). The grey names under each effect are the popular tools that do it on real sites.`));

  /* search */
  $('#search').addEventListener('input', e => {
    const q = e.target.value.trim().toLowerCase();
    $$('.demo').forEach(d => d.style.display = !q || d.dataset.search.includes(q) ? '' : 'none');
    $$('#nav a:not(.nav-cat)').forEach(a => a.style.display = !q || a.dataset.search.includes(q) ? '' : 'none');
    $$('.cat-sec').forEach(s => s.style.display = $$('.demo', s).some(d => d.style.display !== 'none') ? '' : 'none');
  });

  /* scroll spy */
  const side = $('.side');
  const spy = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; const a = links.get(e.target.id); if (!a) return;
    $$('#nav a.active').forEach(x => x.classList.remove('active')); a.classList.add('active');
    if (a.offsetTop < side.scrollTop + 60 || a.offsetTop > side.scrollTop + side.clientHeight - 60) side.scrollTo({ top: a.offsetTop - side.clientHeight / 2, behavior: 'smooth' });
  }), { rootMargin: '-45% 0px -50% 0px' });
  $$('.demo').forEach(d => spy.observe(d));

  onScroll(); runPreloader();
})();
