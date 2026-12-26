/* Movement. The page is complete without this file. Mouse effects need a real mouse. People who turned motion off keep only the colour changes. */
(() => {
  let calm = !document.documentElement.classList.contains('motion'); const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const all = (q, r = document) => [...r.querySelectorAll(q)];

  /* 1. Parts below the first screen rise in once. The drawings draw themselves and the numbers count up. */
  const reveal = () => { if (calm || !('IntersectionObserver' in window)) return;
    const arts = all('.art'), nums = all('.numbers strong').filter(n => /^\d+$/.test(n.textContent));
    const low = e => e.getBoundingClientRect().top > innerHeight * .95;
    const rise = all('.section > h2, .section-intro, .head-row, .shape, .team, .why li, .uses, .flow li, .outs, .services > div, .pairs tbody tr, .cat, .tool, .posts > li, .panel, .resume .row, .about-top + .sheet .row').filter(low);
    const count = n => { const end = +n.textContent, t0 = performance.now(), step = t => { const k = Math.min((t - t0) / 900, 1); n.textContent = Math.round(end * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
    const io = new IntersectionObserver(list => {
      let i = 0;
      for (const x of list) if (x.isIntersecting) {
        const e = x.target; io.unobserve(e);
        if (e.matches('.art')) e.classList.add('on');
        else if (e.matches('.numbers strong')) count(e);
        else { e.style.transitionDelay = Math.min(i++ * 60, 240) + 'ms'; e.classList.add('in'); setTimeout(() => { e.classList.remove('rise', 'in'); e.style.transitionDelay = ''; }, 1000); }
      }
    }, { rootMargin: '9999px 0px -8% 0px' }); // Parts that a link jumped over count as seen.
    rise.forEach(e => { e.classList.add('rise'); io.observe(e); });
    arts.forEach(e => { e.classList.add('wait'); io.observe(e); });
    nums.filter(low).forEach(e => io.observe(e));
    if (mouse) all('.why li, .flow li').forEach(li => li.addEventListener('pointerenter', () => { const a = li.querySelector('.art'); if (!a || !a.classList.contains('on')) return; a.classList.remove('on'); a.getBoundingClientRect(); a.classList.add('on'); }));
  };
  reveal(); addEventListener('motion', () => { calm = false; reveal(); }, { once: true });
  if (!mouse) return;

  /* A mouse wheel jumps about 100 px at a time. This turns the jumps into one soft glide. Touchpads, keys and the scroll bar stay as they are. */
  (() => {
    let to = 0, at = 0, on = false, last = 0;
    const room = (e, d) => { for (; e && e !== document.body && e !== document.documentElement; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY) && (d > 0 ? e.scrollTop + e.clientHeight < e.scrollHeight - 1 : e.scrollTop > 0)) return true; return false; };
    const step = t => { if (!on) return; const dt = Math.min(48, Math.max(1, t - last)); last = t; at += (to - at) * (1 - Math.exp(-dt / 105)); if (Math.abs(to - at) < .4) { at = to; on = false; } scrollTo({ top: at, behavior: 'instant' }); if (on) requestAnimationFrame(step); };
    addEventListener('wheel', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || document.querySelector('dialog[open]')) return;
      const d = e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? innerHeight : 1);
      if (!on && Math.abs(d) < 40 || room(e.target, d)) return;
      e.preventDefault(); if (!on) at = to = scrollY;
      to = Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, to + d));
      if (!on) { on = true; last = performance.now(); requestAnimationFrame(step); }
    }, { passive: false });
    for (const k of ['pointerdown', 'keydown', 'hashchange', 'resize']) addEventListener(k, () => { on = false; }, { passive: true });
  })();

  /* 2. Letters change colour around the mouse. White letters turn blue, blue letters turn white and grey letters turn white. */
  const TEXT = 'main h1, main h2, main h3, main h4, main h5, .panel h2, .numbers strong, .does, main p, .panel > p, main dd, main td';
  const plain = e => !e.querySelector('a, img, svg, button, .org');
  let lit = [];
  const place = (e, x, y) => {
    let left = 0; const rs = [...e.getClientRects()], inline = getComputedStyle(e).display === 'inline';
    if (inline && rs.length > 1) { const r = rs.reduce((a, b) => Math.abs((b.top + b.bottom) / 2 - y) < Math.abs((a.top + a.bottom) / 2 - y) ? b : a); for (const q of rs) { if (q === r) break; left += q.width; } e.style.setProperty('--lx', left + x - r.left + 'px'); e.style.setProperty('--ly', y - r.top + 'px'); }
    else if (rs[0]) { const r = e.getBoundingClientRect(); e.style.setProperty('--lx', x - r.left + 'px'); e.style.setProperty('--ly', y - r.top + 'px'); }
  };
  const light = (t, x, y) => {
    let e = t && t.closest(TEXT);
    if (e && !e.matches('h1, h2') && !plain(e)) e = null;
    const now = e ? [e, ...all('b', e), ...all('h1 > span', e.parentNode).filter(s => e.contains(s))] : [];
    for (const o of lit) if (!now.includes(o)) { o.classList.remove('near'); setTimeout(() => { if (!o.classList.contains('near')) o.classList.remove('lit'); }, 260); }
    for (const n of now) { if (!n.classList.contains('lit')) n.classList.add('lit'); place(n, x, y); if (!n.classList.contains('near')) { n.getBoundingClientRect(); n.classList.add('near'); } }
    lit = now;
  };

  /* 3. A ring follows the mouse. The normal pointer stays. Over a picture that opens something the ring becomes a word. */
  const ring = document.createElement('div'); ring.className = 'ring'; ring.setAttribute('aria-hidden', 'true'); ring.innerHTML = '<i></i><span></span>';
  const word = ring.lastChild; if (!calm) document.body.append(ring); else addEventListener('motion', () => document.body.append(ring), { once: true });
  const inside = (e, x, y) => { if (!e) return false; const r = e.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; };
  const says = (t, x, y) => {
    if (!t) return '';
    if (t.closest('.clip')) return 'Play'; if (t.closest('.board')) return 'Zoom'; if (t.closest('.track a')) return 'View';
    if (inside(t.closest('.job')?.querySelector('.job-img'), x, y)) return 'View';
    if (inside(t.closest('.post')?.querySelector('.post-img'), x, y)) return 'Read';
    return '';
  };

  /* 4. Cards get a light under the mouse, devices lean to it and the main buttons move a little. */
  const GLOW = '.job, .tool, .outs, .panel, .hero, .room'; let card = null, pull = null, mx = -100, my = -100, rx = 0, ry = 0, busy = false, seen = false;
  const update = () => {
    const t = document.elementFromPoint(mx, my);
    light(t, mx, my);
    const c = t && t.closest(GLOW);
    if (card && card !== c) { card.classList.remove('glow'); card.style.setProperty('--tx', '0px'); card.style.setProperty('--ty', '0px'); }
    card = c;
    if (c) { const r = c.getBoundingClientRect(); c.classList.add('glow'); c.style.setProperty('--mx', mx - r.left + 'px'); c.style.setProperty('--my', my - r.top + 'px'); if (!calm) { c.style.setProperty('--tx', ((mx - r.left) / r.width - .5) * 14 + 'px'); c.style.setProperty('--ty', ((my - r.top) / r.height - .5) * 10 + 'px'); } }
    if (calm) return;
    const b = t && t.closest('.btn:not(.second):not(:disabled), .nav .talk');
    if (pull && pull !== b) pull.style.translate = '';
    pull = b;
    if (b) { const r = b.getBoundingClientRect(); b.style.translate = `${((mx - r.left) / r.width - .5) * 8}px ${((my - r.top) / r.height - .5) * 6}px`; }
    const w = says(t, mx, my); if (w) word.textContent = w;
    ring.classList.toggle('word', !!w); ring.classList.toggle('big', !w && !!(t && t.closest('a, button, summary')));
  };
  const follow = () => {
    rx += (mx - rx) * .22; ry += (my - ry) * .22; ring.style.transform = `translate3d(${rx}px, ${ry}px, 0)`;
    if (Math.abs(mx - rx) + Math.abs(my - ry) > .3) requestAnimationFrame(follow); else busy = false;
  };
  let asked = false;
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(() => { asked = false; update(); }); } };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY; if (!seen) { seen = true; rx = mx; ry = my; }
    ring.classList.add('show'); ask(); if (!busy && !calm) { busy = true; requestAnimationFrame(follow); }
  }, { passive: true });
  addEventListener('scroll', () => { if (seen) ask(); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { ring.classList.remove('show'); light(null); });
})();
