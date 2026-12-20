import { traversal, stepMs, segments, recoverySteps } from '../data/route.mjs';

export function createSnake(grid: HTMLElement, weeks: HTMLElement, toggle: HTMLButtonElement) {
  const canvas = grid.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = reduce.matches;
  let visible = false;
  let frame = 0;
  let elapsed = 0;
  let previous = 0;
  let follow = true;
  let lastStep = -1;
  let route: { x: number; y: number; cell: HTMLButtonElement }[] = [];
  const consumed = new Set<HTMLButtonElement>();

  function restore() {
    for (const cell of consumed) cell.removeAttribute('data-eaten');
    consumed.clear();
  }

  function draw(time: number) {
    if (!ctx || !route.length) return;
    if (previous) elapsed += Math.min(time - previous, 80);
    previous = time;
    const phase = elapsed / stepMs % (route.length + recoverySteps);
    const step = Math.floor(phase);
    if (step < lastStep) lastStep = -1;
    for (let i = lastStep + 1; i <= step && i < route.length; i++) {
      const cell = route[i].cell;
      if (Number(cell.dataset.count) > 0) {
        cell.dataset.eaten = 'true';
        consumed.add(cell);
      }
    }
    if (step >= route.length + segments && consumed.size) restore();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let part = segments - 1; part >= 0; part--) {
      const position = phase - part;
      const index = Math.floor(position);
      const from = route[index];
      if (!from) continue;
      const to = route[index + 1] ?? from;
      const fraction = position - index;
      const x = from.x + (to.x - from.x) * fraction;
      const y = from.y + (to.y - from.y) * fraction;
      ctx.fillStyle = part === 0 ? '#fff1dc' : '#ff4851';
      ctx.globalAlpha = (1 - part * .09) * (to === from ? 1 - fraction : 1);
      ctx.beginPath();
      ctx.arc(x, y, 6.6 - part * .38, 0, Math.PI * 2);
      ctx.fill();
      if (!part && follow && step !== lastStep && weeks.scrollWidth > weeks.clientWidth) {
        if (step === 0) weeks.scrollLeft = weeks.scrollWidth;
        else if (x < weeks.scrollLeft + 54 && weeks.scrollLeft > 0) {
          weeks.scrollTo({
            left: Math.max(0, x - weeks.clientWidth * .68),
            behavior: reduce.matches ? 'instant' : 'smooth',
          });
        }
      }
    }
    lastStep = step;
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    toggle.hidden = !ctx || !route.length;
    toggle.textContent = paused ? 'Play snake' : 'Pause snake';
    if (visible && !paused && !document.hidden && ctx && route.length) {
      frame = requestAnimationFrame(draw);
    }
  }

  function reset() {
    elapsed = 0;
    lastStep = -1;
    restore();
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    sync();
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  reduce.addEventListener('change', () => {
    paused = reduce.matches;
    reset();
  });
  for (const event of ['pointerdown', 'wheel', 'focusin']) {
    weeks.addEventListener(event, () => { follow = false; }, { passive: true });
  }
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(weeks);

  return (cells: HTMLButtonElement[]) => {
    const days = cells.map(cell => ({ weekday: Number(cell.dataset.row) }));
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = grid.clientWidth * scale;
    canvas.height = grid.clientHeight * scale;
    ctx?.setTransform(scale, 0, 0, scale, 0, 0);
    route = traversal(days, days[0]?.weekday ?? 0).map(({ index }) => {
      const cell = cells[index];
      return { cell, x: cell.offsetLeft + cell.offsetWidth / 2, y: cell.offsetTop + cell.offsetHeight / 2 };
    });
    follow = true;
    weeks.scrollLeft = weeks.scrollWidth;
    reset();
  };
};
