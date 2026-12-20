import { traversal, stepMs, segments, recoverySteps } from '../data/route.mjs';

type Point = { x: number; y: number; cell: HTMLButtonElement; duration: number };

export function createSnake(grid: HTMLElement, weeks: HTMLElement, toggle: HTMLButtonElement) {
  const canvas = grid.querySelector('canvas')!;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const consumed = new Set<HTMLButtonElement>();
  let paused = reduce.matches;
  let inspecting = false;
  let visible = false;
  let frame = 0;
  let previous = 0;
  let phase = 0;
  let radius = 0;
  let route: Point[] = [];
  let cells: HTMLButtonElement[] = [];

  function restore() {
    for (const cell of consumed) cell.removeAttribute('data-eaten');
    consumed.clear();
  }

  // Measure once per layout, never during frame interpolation. Use fractional
  // coordinates so 53 columns on a narrow viewport stay registered.
  function measure() {
    if (!cells.length) return;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(grid.clientWidth * scale);
    canvas.height = Math.round(grid.clientHeight * scale);
    ctx?.setTransform(scale, 0, 0, scale, 0, 0);
    const days = cells.map(cell => ({ weekday: Number(cell.dataset.row) }));
    // Use offset geometry so CSS range-transition transforms (scaleX) never skew snake centers.
    route = traversal(days, days[0].weekday).map(({ index }) => {
      const cell = cells[index];
      return {
        cell, duration: stepMs,
        x: cell.offsetLeft + cell.offsetWidth / 2,
        y: cell.offsetTop + cell.offsetHeight / 2,
      };
    });
    const width = cells[0].offsetWidth;
    const height = cells[0].offsetHeight;
    radius = Math.max(2, Math.min(height, width) * .42);
    // Slow the longer horizontal crossings between macro cells.
    for (let i = 0; i < route.length - 1; i++) {
      const a = route[i], b = route[i + 1];
      a.duration *= Math.min(2.8, Math.max(1, Math.hypot(a.x - b.x, a.y - b.y) / (height + 3)));
    }
    if (phase && consumed.size) paint();
  }

  function paint() {
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let part = segments - 1; part >= 0; part--) {
      const position = phase - part;
      const index = Math.floor(position);
      const from = route[index];
      if (!from) continue;
      const to = route[index + 1] ?? from;
      const t = position - index;
      const x = from.x + (to.x - from.x) * t;
      const y = from.y + (to.y - from.y) * t;
      ctx.globalAlpha = (1 - part * .07) * (to === from ? 1 - t : 1);
      ctx.fillStyle = part ? '#D92648' : '#7A122B';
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
    phase = (phase + delta / (point?.duration ?? stepMs)) % (route.length + recoverySteps);
    paint();
    frame = requestAnimationFrame(draw);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    toggle.hidden = !ctx || !route.length;
    toggle.textContent = paused ? 'Play snake' : 'Pause snake';
    if (visible && !paused && !inspecting && !document.hidden && ctx && route.length) {
      frame = requestAnimationFrame(draw);
    }
  }

  function reset() {
    restore();
    phase = 0;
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
  reduce.addEventListener('change', () => {
    paused = reduce.matches;
    reset();
  });
  document.addEventListener('visibilitychange', sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(weeks);
  new ResizeObserver(measure).observe(grid);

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
