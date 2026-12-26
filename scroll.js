/* Movement that follows the scroll on the home page. Without this file, or with motion turned off, the page is a plain list.
   1. burst: the designs come out of the middle and settle on both sides of "Selected work". The mouse moves them a little.
   2. deck: the project cards stand up one after another and lie on top of each other.
   3. flip: the smaller cards turn over once when they come into view. */
const follow = () => {
  const all = (q, r = document) => [...r.querySelectorAll(q)], clamp = k => Math.min(1, Math.max(0, k)), out = k => 1 - (1 - k) ** 3, mid = k => k * k * (3 - 2 * k);
  const burst = document.querySelector('.burst'), stage = burst && burst.querySelector('.burst-in'), title = burst && burst.querySelector('h2'), parts = burst ? all('.fly > *', burst) : [];
  const list = document.querySelector('.stack'), cards = list ? [...list.children] : [];
  let vh = 0, vw = 0, deck = false, tops = [], starts = [], asked = false, mx = 0, my = 0, sx = 0, sy = 0;

  /* [x, y] of the middle of each design from the middle of the screen in % of the screen, its width in vw and its depth */
  const WIDE = [[-35, -26, 25, 1], [36, -25, 25, 1.15], [-41, 21, 9.5, 1.5], [40, 24, 9.5, 1.35], [-23, 30, 20, .8], [22, 31, 20, .9], [-12, -33, 8.5, .6], [13, -34, 8.5, .7]];
  const TALL = [[-22, -34, 58, 1], [30, -20, 46, 1.15], [-36, 20, 25, 1.5], [36, 20, 25, 1.35], [-6, 24, 44, .8], [4, 38, 44, .9], [-41, -13, 22, .6], [40, -40, 22, .7]];
  let spots = WIDE;

  const measure = () => {
    vh = innerHeight; vw = document.documentElement.clientWidth; spots = vw < 700 ? TALL : WIDE;
    parts.forEach((e, i) => { e.style.width = spots[i][2] * vw / 100 + 'px'; });
    if (!cards.length) return;
    list.classList.remove('deck');
    const tall = Math.max(...cards.map(c => c.offsetHeight)); deck = tall + 40 <= vh; list.classList.toggle('deck', deck);
    const edge = vw < 700 ? 10 : 18, first = Math.max(14, Math.min(vh - tall - 96, (vh - tall) / 2 - edge)), gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    let y = 0; tops = []; starts = [];
    cards.forEach((c, i) => { tops[i] = first + i * edge; starts[i] = y; y += c.offsetHeight + gap; c.style.top = deck ? tops[i] + 'px' : ''; });
  };

  const draw = () => {
    asked = false;
    if (burst) {
      const r = burst.getBoundingClientRect(), p = clamp((vh * .35 - r.top) / (r.height - vh * .65));
      if (r.top < vh && r.bottom > 0) {
        parts.forEach((e, i) => {
          const [x, y, , d] = spots[i], k = clamp((p - i * .045) / .55), g = out(k), z = 1 + .07 * p * d;
          e.style.opacity = clamp(k * 5);
          e.style.transform = `translate(-50%, -50%) translate3d(${(x * vw / 100 * g * z + sx * 26 * d).toFixed(1)}px, ${(y * vh / 100 * g * z + sy * 20 * d).toFixed(1)}px, 0) scale(${(.12 + .88 * g).toFixed(4)}) rotateY(${((1 - g) * (x < 0 ? 55 : -55) + sx * 6).toFixed(2)}deg) rotateX(${((1 - g) * 25 - sy * 5).toFixed(2)}deg)`;
        });
        title.style.scale = (1 + .12 * mid(clamp(p * 1.6))).toFixed(4);
      }
    }
    if (deck) {
      const y0 = list.getBoundingClientRect().top;
      const come = cards.map((c, i) => clamp((vh - (y0 + starts[i])) / (vh - tops[i])));
      cards.forEach((c, i) => {
        const up = 1 - mid(clamp(come[i] / .92)), under = cards.slice(i + 1).reduce((s, _, j) => s + mid(clamp((come[i + 1 + j] - .3) / .7)), 0);
        const flat = up < .001 && under < .001;
        c.style.transform = flat ? '' : `perspective(1500px) rotateX(${(up * 46 - Math.min(under, 1) * 5).toFixed(2)}deg) scale(${(1 - .045 * under - .05 * up).toFixed(4)})`;
        c.style.filter = under > .001 ? `brightness(${(1 - .28 * Math.min(under, 2)).toFixed(3)})` : '';
      });
    }
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };

  document.documentElement.classList.add('fx');
  measure(); draw();
  addEventListener('scroll', ask, { passive: true });
  let last = innerWidth;
  addEventListener('resize', () => { if (innerWidth === last && Math.abs(innerHeight - vh) < 130) return; last = innerWidth; measure(); ask(); }); // The address bar of a phone changes the height a little. That must not move the cards.
  addEventListener('load', () => { measure(); ask(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); ask(); });

  /* The designs lean after the mouse. */
  if (stage && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let on = false;
    const glide = () => { sx += (mx - sx) * .1; sy += (my - sy) * .1; draw(); if (Math.abs(mx - sx) + Math.abs(my - sy) > .003) requestAnimationFrame(glide); else on = false; };
    const go = () => { if (!on) { on = true; requestAnimationFrame(glide); } };
    stage.addEventListener('pointermove', e => { mx = (e.clientX / vw - .5) * 2; my = (e.clientY / vh - .5) * 2; go(); }, { passive: true });
    stage.addEventListener('pointerleave', () => { mx = my = 0; go(); });
  }

  /* A card that lies under another one comes to the top when the keyboard reaches its link. */
  if (list) list.addEventListener('focusin', e => {
    const i = cards.findIndex(c => c.contains(e.target)); if (!deck || i < 0 || !e.target.matches(':focus-visible')) return;
    scrollTo({ top: scrollY + list.getBoundingClientRect().top + starts[i] - tops[i], behavior: 'instant' });
  });

  /* The smaller cards turn over one after another. */
  if ('IntersectionObserver' in window) {
    const small = all('.tool, .outs, .post, .clips > li, .why > li' + (deck ? '' : ', .stack > li')).filter(e => e.getBoundingClientRect().top > innerHeight * .95);
    const io = new IntersectionObserver(seen => {
      let n = 0;
      for (const x of seen) if (x.isIntersecting) {
        const e = x.target; io.unobserve(e); const wait = Math.min(n++ * 110, 440);
        e.style.transitionDelay = wait + 'ms'; e.classList.add('turned');
        setTimeout(() => { e.classList.remove('turn', 'turned'); e.style.transitionDelay = ''; }, wait + 900);
      }
    }, { rootMargin: '9999px 0px -6% 0px' });
    small.forEach(e => { e.classList.remove('rise', 'in'); e.classList.add('turn'); io.observe(e); });
  }
};
if (document.documentElement.classList.contains('motion')) follow(); else addEventListener('motion', follow, { once: true });
