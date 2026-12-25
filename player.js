/* Plays a video inside its own card, so the page can still be scrolled. The browser controls give play, pause, sound and full screen.
   One video plays at a time. A video stops when it is scrolled out of sight and keeps its place. */
const seen = 'IntersectionObserver' in window && new IntersectionObserver(list => list.forEach(e => { if (!e.isIntersecting && !document.fullscreenElement) e.target.pause(); }));
document.querySelectorAll('.clip').forEach(link => link.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const frame = link.parentElement, film = document.createElement('video');
  Object.assign(film, { controls: true, playsInline: true, poster: link.querySelector('img').src, src: link.href });
  film.setAttribute('aria-label', link.dataset.title);
  film.addEventListener('play', () => document.querySelectorAll('.frame video').forEach(v => { if (v !== film) v.pause(); }));
  film.addEventListener('error', () => {
    const note = document.createElement('p');
    note.className = 'fail'; note.setAttribute('role', 'alert'); note.textContent = 'The video did not load. Check your internet connection and press play again.';
    film.remove(); link.hidden = false; frame.after(note); link.focus();
  });
  const old = frame.nextElementSibling; if (old.className === 'fail') old.remove();
  link.hidden = true; frame.append(film); film.focus();
  film.play().catch(() => {});
  if (seen) seen.observe(film);
}));