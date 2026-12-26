/* Movement that follows the scroll on the home page. Without this file, or with motion turned off, the page is a plain list.
   1. burst: the designs drift out from the middle to both sides of "Selected work". The mouse moves them a little.
   2. deck: the project cards slide up one after another and lie on top of each other.
   3. rise: the smaller cards come up once when they come into view.
   Everything follows a softened scroll position (at), so a jump of the wheel never shows as a jump on the screen. */
const follow = () => {
  const all = (q, r = document) => [...r.querySelectorAll(q)], clamp = k => Math.min(1, Math.max(0, k)), mid = k => k * k * k * (k * (k * 6 - 15) + 10);
  const burst = document.querySelector('.burst'), stage = burst && burst.querySelector('.burst-in'), title = burst && burst.querySelector('h2'), parts = burst ? all('.fly > *', burst) : [];
  const list = document.querySelector('.stack'), cards = list ? [...list.children] : [];
  let vh = 0, vw = 0, deck = false, tops = [], starts = [], asked = false, at = scrollY, last = 0, bTop = 0, bTall = 1, lTop = 0, mx = 0, my = 0, sx = 0, sy = 0;

  /* [x, y] of the middle of each design from the middle of the screen in % of the screen, its width in vw and its depth */
  const WIDE = [[-35, -26, 25, 1], [36, -25, 25, 1.15], [-41, 21, 9.5, 1.5], [40, 24, 9.5, 1.35], [-22, 27, 20, .8], [21, 27, 20, .9], [-12, -33, 8.5, .6], [13, -34, 8.5, .7]];
  const TALL = [[-20, -35, 56, 1], [25, -19, 48, 1.15], [-28, 17, 25, 1.5], [28, 17, 25, 1.35], [-24, 36, 43, .8], [24, 36, 43, .9], [-32, -17, 20, .6], [37, -38, 20, .7]];
  let spots = WIDE;

  const topOf = e => e.getBoundingClientRect().top + scrollY;
  const measure = () => {
    vh = innerHeight; vw = document.documentElement.clientWidth; spots = vw < 700 ? TALL : WIDE;
    parts.forEach((e, i) => { e.style.width = spots[i][2] * vw / 100 + 'px'; });
    if (burst) { bTop = topOf(burst); bTall = burst.offsetHeight; }
    if (!cards.length) return;
    list.classList.remove('deck');
    const tall = Math.max(...cards.map(c => c.offsetHeight)); deck = tall + 40 <= vh; list.classList.toggle('deck', deck);
    const edge = vw < 700 ? 10 : 18, first = Math.max(14, Math.min(vh - tall - 96, (vh - tall) / 2 - edge)), gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    let y = 0; tops = []; starts = [];
    cards.forEach((c, i) => { tops[i] = first + i * edge; starts[i] = y; y += c.offsetHeight + gap; c.style.top = deck ? tops[i] + 'px' : ''; if (!deck) c.style.transform = ''; c.style.setProperty('--dim', 0); });
    lTop = topOf(list);
  };

  const draw = t => {
    asked = false;
    const dt = Math.min(48, Math.max(1, t - last || 16)); last = t; at += (scrollY - at) * (1 - Math.exp(-dt / 80)); if (Math.abs(scrollY - at) < .3 || Math.abs(scrollY - at) > vh * 1.5) at = scrollY;
    if (burst && at + vh > bTop - vh * .2 && at < bTop + bTall) {
      const p = clamp((at + vh * .45 - bTop) / (bTall - vh * .55));
      parts.forEach((e, i) => {
        const [x, y, , d] = spots[i], k = clamp((p - i * .02) / .82), g = mid(k), f = .42 + .58 * g;
        e.style.opacity = mid(clamp(k * 2.4)).toFixed(3);
        e.style.transform = `translate3d(${(x * vw / 100 * f + sx * 14 * d).toFixed(2)}px, ${(y * vh / 100 * f + sy * 10 * d).toFixed(2)}px, 0) translate(-50%, -50%) scale(${(.8 + .2 * g).toFixed(4)})`;
      });
    }
    if (deck && at + vh > lTop && at < lTop + list.offsetHeight + vh) {
      const come = cards.map((c, i) => clamp((at + vh - (lTop + starts[i])) / (vh - tops[i])));
      cards.forEach((c, i) => {
        const up = 1 - mid(clamp(come[i])), under = cards.slice(i + 1).reduce((s, _, j) => s + mid(clamp((come[i + 1 + j] - .25) / .75)), 0);
        c.style.transform = up < .001 && under < .001 ? '' : `perspective(1800px) rotateX(${(up * 9).toFixed(3)}deg) scale(${(1 - .035 * under - .03 * up).toFixed(4)})`;
        c.style.setProperty('--dim', (.5 * Math.min(under, 1.6) / 1.6).toFixed(3));
      });
    }
    if (at !== scrollY) ask();
  };
  const ask = () => { if (!asked) { asked = true; requestAnimationFrame(draw); } };

  document.documentElement.classList.add('fx');
  measure(); draw(performance.now());
  addEventListener('scroll', ask, { passive: true });
  let wide = innerWidth;
  addEventListener('resize', () => { if (innerWidth === wide && Math.abs(innerHeight - vh) < 130) return; wide = innerWidth; measure(); ask(); }); // The address bar of a phone changes the height a little. That must not move the cards.
  addEventListener('load', () => { measure(); ask(); });
  if (document.fonts) document.fonts.ready.then(() => { measure(); ask(); });

  /* The designs lean after the mouse. */
  if (stage && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let on = false;
    const glide = () => { sx += (mx - sx) * .06; sy += (my - sy) * .06; ask(); if (Math.abs(mx - sx) + Math.abs(my - sy) > .002) requestAnimationFrame(glide); else on = false; };
    const go = () => { if (!on) { on = true; requestAnimationFrame(glide); } };
    stage.addEventListener('pointermove', e => { mx = (e.clientX / vw - .5) * 2; my = (e.clientY / vh - .5) * 2; go(); }, { passive: true });
    stage.addEventListener('pointerleave', () => { mx = my = 0; go(); });
  }

  /* A card that lies under another one comes to the top when the keyboard reaches its link. */
  if (list) list.addEventListener('focusin', e => {
    const i = cards.findIndex(c => c.contains(e.target)); if (!deck || i < 0 || !e.target.matches(':focus-visible')) return;
    scrollTo({ top: lTop + starts[i] - tops[i], behavior: 'instant' });
  });

  /* The smaller cards come up one after another. */
  if ('IntersectionObserver' in window) {
    const small = all('.tool, .outs, .post, .clips > li, .why > li' + (deck ? '' : ', .stack > li')).filter(e => e.getBoundingClientRect().top > innerHeight * .95);
    const io = new IntersectionObserver(seen => {
      let n = 0;
      for (const x of seen) if (x.isIntersecting) {
        const e = x.target; io.unobserve(e); const wait = Math.min(n++ * 90, 360);
        e.style.transitionDelay = wait + 'ms'; e.classList.add('turned');
        setTimeout(() => { e.classList.remove('turn', 'turned'); e.style.transitionDelay = ''; }, wait + 1200);
      }
    }, { rootMargin: '9999px 0px -6% 0px' });
    small.forEach(e => { e.classList.remove('rise', 'in'); e.classList.add('turn'); io.observe(e); });
  }
};
follow();
