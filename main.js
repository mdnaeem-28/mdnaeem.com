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

/* The moving projects. They start still for people who turned motion off, and one button starts or stops them. */
const strip = document.querySelector('.strip');
if (strip) {
  const b = strip.querySelector('.move'), set = still => { strip.classList.toggle('still', still); strip.classList.toggle('go', !still); };
  set(matchMedia('(prefers-reduced-motion: reduce)').matches);
  b.hidden = false;
  b.addEventListener('click', () => set(!strip.classList.contains('still')));
}
