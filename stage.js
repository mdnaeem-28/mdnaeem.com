/* First screen of the home page: shows what people said and what changed, one case after another. The blue line under a name is the clock.
   It runs by itself. It waits while the mouse or the keyboard is on it and while it is out of view. */
(() => {
  const stage = document.querySelector('.stage'); if (!stage) return;
  const cases = [...stage.querySelectorAll('li')], picks = stage.querySelector('.picks'), names = [...picks.children], holds = new Set();
  const show = n => { cases.forEach((c, i) => c.classList.toggle('on', i === n)); names.forEach((b, i) => i === n ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); };
  const hold = (why, on) => { holds[on ? 'add' : 'delete'](why); stage.classList.toggle('wait', holds.size > 0); };
  picks.hidden = false;
  names.forEach((b, i) => b.addEventListener('click', () => show(i)));
  picks.addEventListener('animationend', e => { const i = names.indexOf(e.target); if (i > -1) show((i + 1) % cases.length); });
  stage.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hold('mouse', true); });
  stage.addEventListener('pointerleave', () => hold('mouse', false));
  stage.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) hold('keys', true); });
  stage.addEventListener('focusout', () => hold('keys', false));
  new IntersectionObserver(l => hold('view', !l[l.length - 1].isIntersecting)).observe(stage);
})();
