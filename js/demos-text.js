'use strict';
/* ================= TEXT EFFECTS ================= */
const escHTML = s => s.replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));

demo({
  id: 'typewriter', cat: 'text', title: 'Typewriter effect', aka: 'typing animation',
  desc: 'Text types itself out, deletes, and types the next line.',
  tags: ['Typed.js', 'TypeIt', 'typewriter-effect'], h: 300,
  controls: [
    { type: 'text', key: 'text', label: 'Lines (separate with |)', value: 'websites that feel alive.|scroll, hover & click magic.|something fancy ✨' },
    { type: 'text', key: 'prefix', label: 'Fixed prefix', value: 'We build' },
    { type: 'range', key: 'speed', label: 'Typing speed (ms/char)', min: 10, max: 200, value: 60 },
    { type: 'range', key: 'del', label: 'Delete speed (ms/char)', min: 5, max: 150, value: 30 },
    { type: 'range', key: 'pause', label: 'Pause before delete (ms)', min: 200, max: 4000, step: 100, value: 1400 },
    { type: 'select', key: 'cursor', label: 'Cursor', options: ['▍', '|', '_', 'none'], value: '▍' },
    { type: 'range', key: 'size', label: 'Font size', min: 18, max: 80, value: 42 },
    { type: 'check', key: 'loop', label: 'Loop', value: true },
    { type: 'check', key: 'human', label: 'Human-like random timing', value: true },
    { type: 'check', key: 'grad', label: 'Gradient typed text', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const out = el('span', { class: o.grad ? 'grad-text' : '' }), cur = el('span', { class: 'tw-cur' }, o.cursor === 'none' ? '' : o.cursor);
    s.append(el('div', { class: 'tw', style: { fontSize: o.size + 'px' } }, o.prefix ? el('span', { class: 'tw-pre' }, o.prefix + ' ') : null, out, cur));
    const lines = o.text.split('|').map(x => x.trim()).filter(Boolean); let li = 0;
    if (!lines.length) return;
    const j = () => o.human ? rand(.5, 1.6) : 1;
    const type = (str, i) => { out.textContent = str.slice(0, i); if (i < str.length) c.timeout(() => type(str, i + 1), o.speed * j()); else if (o.loop || li < lines.length - 1) c.timeout(() => del(str, str.length), o.pause); };
    const del = (str, i) => { out.textContent = str.slice(0, i); if (i > 0) c.timeout(() => del(str, i - 1), o.del); else { li = (li + 1) % lines.length; c.timeout(() => type(lines[li], 0), 300); } };
    type(lines[0], 0);
  }
});

const CHARSETS = { symbols: '!<>-_\\/[]{}—=+*^?#', binary: '01', letters: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', katakana: 'アイウエオカキクケコサシスセソタチツテトナニヌネノ', blocks: '█▓▒░▚▞▖▗' };
function makeScrambler(c, node, o) {
  let queue = [], frame = 0, resolve = null, running = false; const chars = CHARSETS[o.charset] || CHARSETS.symbols;
  c.raf(() => {
    if (!running) return;
    let out = '', done = 0;
    for (const q of queue) {
      if (frame >= q.end) { done++; out += escHTML(q.to); }
      else if (frame >= q.start) { if (!q.ch || Math.random() < .28) q.ch = chars[Math.floor(Math.random() * chars.length)]; out += `<span class="scr-ch">${escHTML(q.ch)}</span>`; }
      else out += escHTML(q.from);
    }
    node.innerHTML = out;
    if (done === queue.length) { running = false; resolve && resolve(); } else frame++;
  });
  return to => {
    const from = node.textContent, len = Math.max(from.length, to.length), sp = 10 / o.speed;
    queue = []; for (let i = 0; i < len; i++) { const st = Math.floor(Math.random() * sp * 4); queue.push({ from: from[i] || '', to: to[i] || '', start: st, end: st + Math.floor(Math.random() * sp * 4) + 1 }); }
    frame = 0; running = true; return new Promise(r => resolve = r);
  };
}

demo({
  id: 'scramble', cat: 'text', title: 'Text scramble / decode', aka: 'hacker text, glitch decode',
  desc: 'Letters shuffle through random characters before settling into the real word. Hover the menu items too.',
  tags: ['GSAP ScrambleTextPlugin', 'baffle.js', 'use-scramble'], h: 340, hint: 'Hover the menu items',
  controls: [
    { type: 'text', key: 'phrases', label: 'Phrases (separate with |)', value: 'Hello, world|Text scramble|Decode effect|Fancy websites' },
    { type: 'select', key: 'charset', label: 'Random characters', options: Object.keys(CHARSETS), value: 'symbols' },
    { type: 'range', key: 'speed', label: 'Speed', min: 1, max: 10, value: 4 },
    { type: 'range', key: 'hold', label: 'Hold each phrase (ms)', min: 400, max: 4000, step: 100, value: 1600 },
    { type: 'range', key: 'size', label: 'Font size', min: 20, max: 90, value: 54 },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const h = el('div', { class: 'scr', style: { fontSize: o.size + 'px' } });
    const menu = el('nav', { class: 'scr-menu' });
    s.append(el('div', { class: 'scr-wrap' }, h, menu));
    const set = makeScrambler(c, h, o);
    const ph = o.phrases.split('|').map(x => x.trim()).filter(Boolean); let i = 0;
    (async () => { while (c.alive && ph.length) { await set(ph[i]); await c.wait(o.hold); i = (i + 1) % ph.length; } })();
    ['HOME', 'WORK', 'ABOUT', 'CONTACT'].forEach(t => { const a = el('a', { href: '#', onclick: e => e.preventDefault() }, t); menu.append(a); const sc = makeScrambler(c, a, o); c.on(a, 'pointerenter', () => sc(t)); });
  }
});

demo({
  id: 'splittext', cat: 'text', title: 'Split text animation', aka: 'staggered letters, SplitText',
  desc: 'Each letter or word animates in one after another. The go-to effect for big hero headlines.',
  tags: ['GSAP SplitText', 'SplitType', 'Framer Motion stagger'], h: 300, hint: 'Click to replay',
  controls: [
    { type: 'text', key: 'text', label: 'Text', value: 'Split every letter' },
    { type: 'select', key: 'split', label: 'Split by', options: ['chars', 'words'], value: 'chars' },
    { type: 'select', key: 'anim', label: 'Animation', options: ['rise (masked)', 'fall (masked)', 'fade', 'rotate', 'blur', 'scale', 'flip', 'scatter', 'wave (loop)'], value: 'rise (masked)' },
    { type: 'select', key: 'order', label: 'Order', options: ['start', 'end', 'center', 'random'], value: 'start' },
    { type: 'range', key: 'stagger', label: 'Stagger (ms)', min: 5, max: 200, value: 40 },
    { type: 'range', key: 'dur', label: 'Duration (ms)', min: 200, max: 2000, step: 50, value: 800 },
    { type: 'select', key: 'ease', label: 'Easing', options: Object.keys(CSS_EASE), value: 'ease-out' },
    { type: 'range', key: 'size', label: 'Font size', min: 24, max: 120, value: 72 },
    { type: 'check', key: 'loop', label: 'Loop', value: false },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const h = el('div', { class: 'st', style: { fontSize: o.size + 'px' } }); s.append(h);
    const units = [], mask = o.anim.includes('masked');
    const parts = o.split === 'words' ? o.text.split(/(\s+)/) : [...o.text];
    parts.forEach(p => { if (!p) return; if (/^\s+$/.test(p)) { h.append(' '); return; } const u = el('span', { class: 'st-u' }, p); h.append(mask ? el('span', { class: 'st-mask' }, u) : u); units.push(u); });
    const KF = {
      'rise (masked)': [{ transform: 'translateY(105%)' }, { transform: 'none' }], 'fall (masked)': [{ transform: 'translateY(-105%)' }, { transform: 'none' }],
      fade: [{ opacity: 0 }, { opacity: 1 }], rotate: [{ opacity: 0, transform: 'rotate(-90deg) translateY(40px)' }, { opacity: 1, transform: 'none' }],
      blur: [{ opacity: 0, filter: 'blur(14px)', transform: 'scale(1.4)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }],
      scale: [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }], flip: [{ opacity: 0, transform: 'perspective(400px) rotateX(-100deg)' }, { opacity: 1, transform: 'none' }],
    };
    let tm = null;
    const play = () => {
      if (tm) c.clearTimeout(tm);
      const n = units.length;
      units.forEach((u, i) => {
        u.getAnimations().forEach(a => a.cancel());
        if (o.anim === 'wave (loop)') { u.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-.3em)' }, { transform: 'translateY(0)' }], { duration: o.dur, delay: i * o.stagger, iterations: Infinity, easing: 'ease-in-out' }); return; }
        const kf = o.anim === 'scatter' ? [{ opacity: 0, transform: `translate(${rand(-200, 200)}px,${rand(-150, 150)}px) rotate(${rand(-180, 180)}deg)` }, { opacity: 1, transform: 'none' }] : KF[o.anim];
        const ord = o.order === 'random' ? Math.random() * n : o.order === 'center' ? Math.abs(i - (n - 1) / 2) : o.order === 'end' ? n - 1 - i : i;
        u.animate(kf, { duration: o.dur, delay: ord * o.stagger, easing: CSS_EASE[o.ease], fill: 'both' });
      });
      if (o.loop && o.anim !== 'wave (loop)') tm = c.timeout(play, o.dur + n * o.stagger + 1200);
    };
    play(); c.on(s, 'click', play);
  }
});

demo({
  id: 'gradtext', cat: 'text', title: 'Gradient & shine text', aka: 'animated gradient text, neon text',
  desc: 'Colours flow through the letters, a shine sweeps across, or text glows like neon.',
  tags: ['CSS background-clip: text', 'Tailwind bg-clip-text'], h: 300, hint: o => o.style === 'outline fill' ? 'Hover the text' : '',
  controls: [
    { type: 'text', key: 'text', label: 'Text', value: 'Gradient Magic' },
    { type: 'select', key: 'style', label: 'Style', options: ['flow', 'shine', 'outline fill', 'neon glow', 'conic'], value: 'flow' },
    { type: 'color', key: 'c1', label: 'Colour 1', value: '#7c5cff' },
    { type: 'color', key: 'c2', label: 'Colour 2', value: '#00d4ff' },
    { type: 'color', key: 'c3', label: 'Colour 3', value: '#ff4d8d' },
    { type: 'range', key: 'speed', label: 'Cycle time (s)', min: 1, max: 20, step: .5, value: 5 },
    { type: 'range', key: 'size', label: 'Font size', min: 30, max: 150, value: 84 },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const t = el('div', { class: 'gt', style: { fontSize: o.size + 'px' } }, o.text); s.append(t);
    const st = t.style;
    if (o.style === 'flow') { st.backgroundImage = `linear-gradient(90deg,${o.c1},${o.c2},${o.c3},${o.c1})`; st.backgroundSize = '200% 100%'; }
    else if (o.style === 'shine') { st.backgroundImage = `linear-gradient(110deg,${o.c1} 35%,#fff 50%,${o.c1} 65%)`; st.backgroundSize = '250% 100%'; }
    else if (o.style === 'outline fill') { st.webkitTextStroke = `2px ${o.c1}`; st.backgroundImage = `linear-gradient(90deg,${o.c1},${o.c2},${o.c3})`; st.backgroundRepeat = 'no-repeat'; st.backgroundSize = '0% 100%'; st.transition = `background-size ${o.speed * 150}ms cubic-bezier(.65,0,.35,1)`; c.on(t, 'pointerenter', () => st.backgroundSize = '100% 100%'); c.on(t, 'pointerleave', () => st.backgroundSize = '0% 100%'); }
    else if (o.style === 'neon glow') { t.classList.add('neon'); st.color = '#fff'; }
    c.raf((dt, time) => {
      const ph = (time / o.speed) % 1;
      if (o.style === 'flow') st.backgroundPosition = `${ph * 200}% 50%`;
      else if (o.style === 'shine') st.backgroundPosition = `${150 - ph * 200}% 50%`;
      else if (o.style === 'conic') st.backgroundImage = `conic-gradient(from ${ph * 360}deg at 50% 50%,${o.c1},${o.c2},${o.c3},${o.c1})`;
      else if (o.style === 'neon glow') { const k = .75 + .25 * Math.sin(time * 6 / o.speed) + (Math.random() < .015 ? -.6 : 0); st.textShadow = `0 0 ${6 * k}px #fff, 0 0 ${18 * k}px ${o.c1}, 0 0 ${40 * k}px ${o.c1}, 0 0 ${80 * k}px ${o.c2}`; }
    });
  }
});

demo({
  id: 'textreveal', cat: 'text', title: 'Text reveal on scroll', aka: 'scroll highlight text',
  desc: 'Words light up one by one as you scroll through a paragraph — the Apple-keynote reading effect.',
  tags: ['GSAP ScrollTrigger + SplitText', 'Framer Motion useScroll'], h: 380, hint: 'Scroll inside ↓',
  controls: [
    { type: 'select', key: 'mode', label: 'Mode', options: ['opacity', 'colour', 'blur', 'highlight marker'], value: 'opacity' },
    { type: 'range', key: 'dim', label: 'Unread opacity', min: 0, max: .5, step: .01, value: .15 },
    { type: 'color', key: 'color', label: 'Highlight colour', value: '#7c5cff' },
    { type: 'range', key: 'size', label: 'Font size', min: 16, max: 48, value: 30 },
  ],
  mount(c, o) {
    const sc = c.scroller(); const H = c.el.clientHeight;
    const txt = 'Great websites are not just pages — they are experiences. Every scroll, every hover and every click is a chance to surprise the visitor, guide their eye and tell a story. Motion should feel intentional, smooth and fast. Use it to explain, not to distract.';
    const p = el('p', { class: 'tr-p', style: { fontSize: o.size + 'px' } });
    const words = txt.split(' ').map(w => { const sp = el('span', { class: 'tr-w' }, w); p.append(sp, ' '); return sp; });
    sc.append(el('div', { class: 'tr-pad', style: { height: H * .55 + 'px' } }, '↓ Scroll'), p, el('div', { style: { height: H * .8 + 'px' } }));
    const upd = () => {
      const R = sc.getBoundingClientRect(), r = p.getBoundingClientRect();
      const start = R.top + R.height * .85, end = R.top + R.height * .35;
      const prog = clamp((start - r.top) / (start - end + r.height), 0, 1), x = prog * words.length;
      words.forEach((w, i) => {
        const k = clamp(x - i, 0, 1);
        if (o.mode === 'opacity') w.style.opacity = o.dim + (1 - o.dim) * k;
        else if (o.mode === 'colour') w.style.color = `color-mix(in srgb, ${o.color} ${k * 100}%, rgba(128,128,128,.35))`;
        else if (o.mode === 'blur') { w.style.filter = `blur(${(1 - k) * 8}px)`; w.style.opacity = .2 + .8 * k; }
        else { w.style.backgroundImage = `linear-gradient(${o.color},${o.color})`; w.style.backgroundSize = `${k * 100}% 100%`; w.style.color = k > .5 ? '#fff' : ''; }
      });
    };
    c.on(sc, 'scroll', upd); upd();
  }
});

demo({
  id: 'kinetic', cat: 'text', title: 'Kinetic typography', aka: 'wavy text, moving letters',
  desc: 'Big letters that wave, bounce, pulse or run away from the mouse.',
  tags: ['GSAP', 'Framer Motion', 'Splitting.js'], h: 320, hint: o => o.mode === 'mouse repel' ? 'Move the mouse over the letters' : '',
  controls: [
    { type: 'text', key: 'text', label: 'Text', value: 'KINETIC' },
    { type: 'select', key: 'mode', label: 'Motion', options: ['wave', 'bounce', 'rotate', 'pulse', 'stretch', 'mouse repel'], value: 'wave' },
    { type: 'range', key: 'amp', label: 'Amount', min: 0, max: 80, value: 24 },
    { type: 'range', key: 'freq', label: 'Letter offset', min: .05, max: 1.5, step: .05, value: .4 },
    { type: 'range', key: 'speed', label: 'Speed', min: .2, max: 6, step: .1, value: 2 },
    { type: 'range', key: 'size', label: 'Font size', min: 40, max: 180, value: 110 },
    { type: 'check', key: 'outline', label: 'Outline letters', value: false },
    { type: 'check', key: 'rainbow', label: 'Rainbow colours', value: false },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center');
    const h = el('div', { class: 'kn' + (o.outline ? ' outline' : ''), style: { fontSize: o.size + 'px' } }); s.append(h);
    const cs = [...o.text].map((ch, i) => h.appendChild(el('span', { style: o.rainbow ? { color: `hsl(${i * 360 / o.text.length},85%,62%)`, webkitTextStroke: o.outline ? `2px hsl(${i * 360 / o.text.length},85%,62%)` : '' } : {} }, ch === ' ' ? ' ' : ch)));
    cs.forEach(sp => { sp._x = 0; sp._y = 0; });
    let mx = -1e4, my = -1e4;
    c.on(s, 'pointermove', e => { mx = e.clientX; my = e.clientY; }); c.on(s, 'pointerleave', () => { mx = my = -1e4; });
    c.raf((dt, t) => {
      const T = t * o.speed;
      cs.forEach((sp, i) => {
        const ph = T - i * o.freq; let tf = '';
        switch (o.mode) {
          case 'wave': tf = `translateY(${Math.sin(ph) * o.amp}px)`; break;
          case 'bounce': tf = `translateY(${-Math.abs(Math.sin(ph)) * o.amp}px)`; break;
          case 'rotate': tf = `rotate(${Math.sin(ph) * o.amp}deg)`; break;
          case 'pulse': tf = `scale(${1 + Math.sin(ph) * o.amp / 100})`; break;
          case 'stretch': tf = `scaleY(${1 + Math.sin(ph) * o.amp / 60})`; break;
          default: {
            const r = sp.getBoundingClientRect(); const cx = r.left + r.width / 2 - sp._x, cy = r.top + r.height / 2 - sp._y;
            const dx = cx - mx, dy = cy - my, d = Math.hypot(dx, dy) || 1, f = Math.max(0, 1 - d / 160) * o.amp * 2.5;
            sp._x = lerp(sp._x, dx / d * f, .15); sp._y = lerp(sp._y, dy / d * f, .15);
            tf = `translate(${sp._x}px,${sp._y}px) rotate(${sp._x * .3}deg)`;
          }
        }
        sp.style.transform = tf;
      });
    });
  }
});

demo({
  id: 'glitch', cat: 'text', title: 'Glitch text', aka: 'RGB split, cyberpunk text',
  desc: 'Text jitters with colour-split slices like a broken screen.',
  tags: ['CSS clip-path', 'PowerGlitch', 'vanilla JS'], h: 300, hint: o => o.mode === 'hover' ? 'Hover the stage' : '',
  controls: [
    { type: 'text', key: 'text', label: 'Text', value: 'GLITCH' },
    { type: 'select', key: 'mode', label: 'When', options: ['bursts', 'constant', 'hover'], value: 'bursts' },
    { type: 'range', key: 'intensity', label: 'Intensity', min: 1, max: 12, value: 5 },
    { type: 'range', key: 'size', label: 'Font size', min: 40, max: 160, value: 110 },
    { type: 'check', key: 'rgb', label: 'RGB colour split', value: true },
    { type: 'check', key: 'scan', label: 'Scanlines', value: true },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center'); s.style.background = '#07070c';
    const base = el('span', { class: 'gx-base' }, o.text), r = el('span', { class: 'gx-l', style: { color: o.rgb ? '#ff2a6d' : '#fff' } }, o.text), b = el('span', { class: 'gx-l', style: { color: o.rgb ? '#05d9e8' : '#aaa' } }, o.text);
    s.append(el('div', { class: 'gx', style: { fontSize: o.size + 'px' } }, base, r, b));
    if (o.scan) s.append(el('div', { class: 'fill gx-scan' }));
    let hover = false, burst = 0, f = 0;
    c.on(s, 'pointerenter', () => hover = true); c.on(s, 'pointerleave', () => hover = false);
    c.raf(() => {
      f++; let active = o.mode === 'constant' || (o.mode === 'hover' && hover);
      if (o.mode === 'bursts') { if (burst > 0) burst--; else if (Math.random() < .02) burst = Math.floor(rand(6, 22)); active = burst > 0; }
      if (!active) { r.style.opacity = b.style.opacity = 0; base.style.transform = 'none'; return; }
      if (f % 2) return;
      const I = o.intensity;
      [r, b].forEach(L => { const t = rand(0, 90), hh = rand(4, 24); L.style.opacity = 1; L.style.clipPath = `inset(${t}% 0 ${Math.max(0, 100 - t - hh)}% 0)`; L.style.transform = `translate(${rand(-I, I) * 2}px,${rand(-1, 1) * I * .3}px)`; });
      base.style.transform = Math.random() < .25 ? `translate(${rand(-I, I)}px,0) skewX(${rand(-I, I)}deg)` : 'none';
    });
  }
});

demo({
  id: 'counter', cat: 'text', title: 'Number counter', aka: 'count-up, odometer, stats animation',
  desc: 'Numbers count up from 0 — perfect for "10,000+ customers" style stats.',
  tags: ['CountUp.js', 'Odometer.js', 'react-countup'], h: 300, hint: 'Press ↻ Replay',
  controls: [
    { type: 'select', key: 'style', label: 'Style', options: ['count up', 'odometer (rolling digits)'], value: 'count up' },
    { type: 'range', key: 'target', label: 'Main number', min: 10, max: 1000000, step: 10, value: 128500 },
    { type: 'range', key: 'dur', label: 'Duration (ms)', min: 300, max: 6000, step: 100, value: 2200 },
    { type: 'select', key: 'ease', label: 'Easing', options: Object.keys(EASE), value: 'easeOutExpo' },
    { type: 'range', key: 'decimals', label: 'Decimals', min: 0, max: 2, value: 0 },
    { type: 'check', key: 'sep', label: 'Thousands separator', value: true },
    { type: 'text', key: 'prefix', label: 'Prefix', value: '' },
    { type: 'text', key: 'suffix', label: 'Suffix', value: '+' },
    { type: 'check', key: 'loop', label: 'Repeat', value: false },
  ],
  mount(c, o) {
    const s = c.el; s.classList.add('center'); const row = el('div', { class: 'ct-row' }); s.append(row);
    const defs = [{ v: o.target, d: o.decimals, label: 'Happy users', pre: o.prefix, suf: o.suffix }, { v: 98.6, d: 1, label: 'Satisfaction', suf: '%' }, { v: Math.max(1, Math.round(o.target / 250)), d: 0, label: 'Projects shipped', suf: '' }];
    const fmtN = (n, d) => { let x = n.toFixed(d); if (o.sep) { const [a, b] = x.split('.'); x = a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? '.' + b : ''); } return x; };
    const cards = defs.map(D => { const num = el('div', { class: 'ct-num' }); row.append(el('div', { class: 'ct-card' }, num, el('div', { class: 'ct-lab' }, D.label))); return { D, num }; });
    const odo = (num, D) => {
      num.replaceChildren(); const str = (D.pre || '') + fmtN(D.v, D.d) + (D.suf || ''); const cols = [];
      [...str].forEach(ch => { if (/\d/.test(ch)) { const col = el('span', { class: 'od-col' }); for (let k = 0; k < 20; k++) col.append(el('span', {}, k % 10)); num.append(el('span', { class: 'od-win' }, col)); cols.push([col, +ch]); } else num.append(el('span', {}, ch)); });
      requestAnimationFrame(() => requestAnimationFrame(() => cols.forEach(([col, d], i) => { col.style.transition = `transform ${o.dur}ms cubic-bezier(.22,1,.36,1) ${i * 60}ms`; col.style.transform = `translateY(${-(d + 10)}em)`; })));
    };
    const run = () => {
      if (o.style.startsWith('odometer')) cards.forEach(({ D, num }) => odo(num, D));
      else { const t0 = performance.now(); const tick = () => { if (!c.alive) return; const p = clamp((performance.now() - t0) / o.dur, 0, 1), e = EASE[o.ease](p); cards.forEach(({ D, num }) => num.textContent = (D.pre || '') + fmtN(D.v * e, D.d) + (D.suf || '')); if (p < 1) requestAnimationFrame(tick); }; tick(); }
      if (o.loop) c.timeout(run, o.dur + 2000);
    };
    c.timeout(run, 250);
  }
});

demo({
  id: 'underline', cat: 'text', title: 'Link hover underlines', aka: 'animated underline',
  desc: 'Ten different hover styles for links — slide, grow, marker, wavy, brackets…',
  tags: ['CSS ::after transitions', 'Tailwind'], h: 320, hint: 'Hover the links',
  controls: [
    { type: 'color', key: 'color', label: 'Colour', value: '#7c5cff' },
    { type: 'range', key: 'thick', label: 'Line thickness', min: 1, max: 8, value: 2 },
    { type: 'range', key: 'speed', label: 'Speed (ms)', min: 100, max: 1200, step: 50, value: 350 },
  ],
  mount(c, o) {
    const s = c.el; s.style.setProperty('--uc', o.color); s.style.setProperty('--ut', o.thick + 'px'); s.style.setProperty('--us', o.speed + 'ms');
    const grid = el('div', { class: 'ul-grid' });
    ['slide-in', 'grow-center', 'slide-through', 'fill-up', 'marker', 'double', 'wavy', 'arrow', 'bracket', 'strike'].forEach(st => grid.append(el('div', { class: 'ul-cell' }, el('a', { href: '#', class: 'ul ul-' + st, onclick: e => e.preventDefault() }, 'Hover this link'), el('small', {}, st))));
    s.append(grid);
  }
});
