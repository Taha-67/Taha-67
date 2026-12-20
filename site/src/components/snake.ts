import { traversal, stepMs, segments, recoverySteps } from '../data/route.mjs';

type Point = { x: number; y: number; cell: HTMLButtonElement };

export function createSnake(grid: HTMLElement, weeks: HTMLElement, toggle: HTMLButtonElement) {
  const canvas = grid.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const consumed = new Set<HTMLButtonElement>();
  let reducedMotion = reduce.matches;
  let paused = reducedMotion;
  let inspecting = false;
  let visible = false;
  let frame = 0;
  let previous = 0;
  let phase = 0;
  let follow = true;
  let viewport = 0;
  let limit = 0;
  let pitch = 0;
  const cadence = stepMs * 1.18;
  let radius = 0;
  let route: Point[] = [];
  let cells: HTMLButtonElement[] = [];

  function restore() {
    for (const cell of consumed) cell.removeAttribute('data-eaten');
    consumed.clear();
  }

  // Coordinates are local to the full year, even when only recent dates are active.
  function measure() {
    if (!cells.length) return;
    const box = grid.getBoundingClientRect();
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(box.width * scale);
    canvas.height = Math.round(box.height * scale);
    ctx?.setTransform(canvas.width / box.width, 0, 0, canvas.height / box.height, 0, 0);
    const days = cells.map(cell => ({ weekday: Number(cell.dataset.row) }));
    route = traversal(days, days[0].weekday).map(({ index }) => {
      const cell = cells[index];
      const rect = cell.getBoundingClientRect();
      return { cell, x: rect.left - box.left + rect.width / 2, y: rect.top - box.top + rect.height / 2 };
    });
    const side = cells[0].getBoundingClientRect().width;
    radius = side * .42;
    pitch = side + parseFloat(getComputedStyle(grid).columnGap);
    limit = weeks.scrollWidth - weeks.clientWidth;
    viewport = box.width - limit;
    if (phase && !(reducedMotion && paused)) paint();
  }

  // Round each turn with a quadratic blend of adjacent steps. The tail uses
  // the same path a whole cell behind, regardless of display refresh rate.
  function pointAt(index: number, t: number) {
    const a = route[index], b = route[index + 1] ?? a;
    const c = route[index - 1] ?? a;
    const u = Math.max(0, .5 - t);
    const v = Math.max(0, t - .5);
    const d = route[index + 2] ?? b;
    const mix = (k: 'x' | 'y') => a[k] + (b[k] - a[k]) * t
      + (c[k] - 2 * a[k] + b[k]) * u * u / 2
      + (a[k] - 2 * b[k] + d[k]) * v * v / 2;
    return { x: mix('x'), y: mix('y') };
  }

  function paint() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let part = segments - 1; part >= 0; part--) {
      const position = phase - part;
      const index = Math.floor(position);
      const from = route[index];
      if (!from) continue;
      const t = position - index;
      const { x, y } = pointAt(index, t);
      ctx.globalAlpha = (1 - part * .075) * (index === route.length - 1 ? 1 - t : 1);
      ctx.fillStyle = part ? '#d81929' : '#850a17';
      ctx.beginPath();
      ctx.arc(x, y, radius * (1 - part * .075), 0, Math.PI * 2);
      ctx.fill();
      if (!part) {
        ctx.strokeStyle = '#F6F1E8';
        ctx.lineWidth = Math.min(1.6, radius * .38);
        ctx.stroke();
      }
    }
  }

  function draw(time: number) {
    const index = Math.floor(phase);
    const point = route[index];
    if (point && Number(point.cell.dataset.count) && !consumed.has(point.cell)) {
      point.cell.dataset.eaten = 'true';
      consumed.add(point.cell);
    }
    if (index >= route.length + segments && consumed.size) restore();
    const delta = previous ? Math.min(time - previous, stepMs) : 0;
    previous = time;
    phase = (phase + delta / cadence) % (route.length + recoverySteps);
    if (follow && limit > 0 && !reducedMotion) {
      // Pan at a steady week rate instead of jerking sideways at each turn.
      const x = route[0].x - Math.max(0, phase - Number(route[0].cell.dataset.row)) * pitch / 7;
      weeks.scrollLeft = Math.max(0, Math.min(limit, x - viewport * .48));
    }
    paint();
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    toggle.hidden = !ctx || !route.length;
    toggle.toggleAttribute('data-paused', paused);
    toggle.textContent = paused ? 'Play snake' : 'Pause snake';
    if (visible && !paused && !inspecting && !document.hidden && ctx && route.length) {
      frame = requestAnimationFrame(draw);
    }
  }

  function reset() {
    restore();
    phase = 0;
    follow = true;
    weeks.scrollLeft = limit;
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    // For stale activity, enter near the latest contribution on first play.
    // Every subsequent pass starts at the newest date, even in an empty year.
    const firstActive = route.findIndex(p => Number(p.cell.dataset.count) > 0);
    if (firstActive > 16) phase = firstActive - segments;
    sync();
  }

  toggle.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  reduce.addEventListener('change', event => {
    reducedMotion = event.matches;
    paused = reducedMotion;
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
  const resize = new ResizeObserver(() => {
    measure();
    if (follow && !phase) weeks.scrollLeft = limit;
  });
  resize.observe(weeks);
  resize.observe(grid);

  return {
    setRange(next: HTMLButtonElement[]) {
      cells = next;
      inspecting = false;
      measure();
      reset();
    },
    inspect(value: boolean) {
      if (value === inspecting) return;
      inspecting = value;
      sync();
    },
  };
}
