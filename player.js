/* Opens a video over the page. */
const box = document.querySelector('.player'), film = box.querySelector('video');
document.querySelectorAll('.clip').forEach(a => a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || !box.showModal) return;
  e.preventDefault();
  box.querySelector('h2').textContent = a.dataset.title;
  box.querySelector('p').textContent = a.dataset.tip;
  film.poster = a.querySelector('img').src; film.src = a.href;
  box.showModal(); film.play().catch(() => {});
}));
box.querySelector('button').addEventListener('click', () => box.close());
box.addEventListener('click', e => { if (e.target === box) box.close(); });
box.addEventListener('close', () => { film.pause(); film.removeAttribute('src'); film.load(); });