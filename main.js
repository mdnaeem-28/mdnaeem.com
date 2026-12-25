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
