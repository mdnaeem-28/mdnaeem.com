/* Opens a case study board larger. Without JavaScript the link opens the picture file. */
const zoom = document.querySelector('.zoom'), big = zoom.querySelector('img'), pane = zoom.querySelector('.zoom-in'), count = zoom.querySelector('.state');
const [back, on] = zoom.querySelectorAll('.step');
const boards = [...document.querySelectorAll('.board')];
let now = 0;
const open = i => {
  const a = boards[now = i], small = a.querySelector('img');
  big.src = a.href; big.alt = small.alt; big.width = small.getAttribute('width'); big.height = small.getAttribute('height');
  back.disabled = i === 0; on.disabled = i === boards.length - 1;
  count.textContent = `${i + 1} of ${boards.length}`;
  pane.scrollTo(0, 0);
};
boards.forEach((a, i) => a.addEventListener('click', e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey || !zoom.showModal) return;
  e.preventDefault();
  zoom.showModal(); open(i);
}));
back.addEventListener('click', () => { open(now - 1); if (back.disabled) on.focus(); });
on.addEventListener('click', () => { open(now + 1); if (on.disabled) back.focus(); });
big.addEventListener('error', () => { count.textContent = 'This board did not load. Close it and try again.'; });
zoom.querySelector('.shut').addEventListener('click', () => zoom.close());
zoom.addEventListener('close', () => boards[now].focus());
