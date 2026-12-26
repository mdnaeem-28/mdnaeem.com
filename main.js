/* Movement. Many computers have animations turned off in the system. Those visitors get a still page and one Play button that turns all movement on. The choice is kept in the browser. */
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kept = v => { try { if (v === undefined) return localStorage.getItem('motion'); localStorage.setItem('motion', v); } catch { return null; } };
document.documentElement.classList.toggle('motion', !still || kept() === 'on');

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

/* The moving projects and certificates. They start still for people who turned motion off, and one button starts or stops them. */
for (const strip of document.querySelectorAll('.strip')) {
  const b = strip.querySelector('.move'), set = still => { strip.classList.toggle('still', still); strip.classList.toggle('go', !still); };
  set(!document.documentElement.classList.contains('motion')); addEventListener('motion', () => set(false));
  b.hidden = false;
  b.addEventListener('click', () => {
    const play = strip.classList.contains('still'); set(!play);
    if (still) kept(play ? 'on' : 'off');
    if (play && !document.documentElement.classList.contains('motion')) { document.documentElement.classList.add('motion'); dispatchEvent(new Event('motion')); }
  });
}
