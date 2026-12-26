/* Movement is always on, also when animations are turned off in the system. Naeem decided this on 2026-12-26: nobody presses a Play button. */
document.documentElement.classList.add('motion');
/* Copy buttons for the phone number and the email address. They stay hidden when the browser cannot copy. */
if (navigator.clipboard) document.querySelectorAll('.copy').forEach(b => {
  const label = b.querySelector('span'), first = label.textContent;
  let timer;
  b.hidden = false;
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copy); label.textContent = 'Copied'; }
    catch { label.textContent = 'Not copied. Select the text.'; }
    clearTimeout(timer); timer = setTimeout(() => { label.textContent = first; }, 2500);
  });
});

/* The moving rows never stop by themselves. They slow down softly under the mouse so that a card can be clicked, and they stop while the keyboard is on a card. */
for (const rows of document.querySelectorAll('.strip .rows')) {
  let want = 1, now = 1, on = false;
  const moves = () => rows.getAnimations({ subtree: true }).filter(a => a.animationName === 'slide');
  const ease = () => { now += (want - now) * .07; if (Math.abs(want - now) < .01) now = want; moves().forEach(a => { a.playbackRate = now; }); if (now !== want) requestAnimationFrame(ease); else on = false; };
  const go = v => { want = v; if (!on) { on = true; requestAnimationFrame(ease); } };
  rows.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') go(.18); });
  rows.addEventListener('pointerleave', () => go(1));
}