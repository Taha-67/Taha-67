import { traversal, stepMs, segments, recoverySteps } from '../data/route.mjs';

type Point = { x: number; y: number; cell?: HTMLButtonElement };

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
  const colors = ['#f4efe6','#e0c58e','#cfb06b','#b89853','#967745','#856141','#895646','#764039','#693533'];
  const marker = grid.querySelector<HTMLElement>('.streak-marker')!;
  const caption = weeks.closest('.calendar')!.querySelector<HTMLElement>('.streak-caption')!;
  let radius = 0;
  let route: Point[] = [];
  let cells: HTMLButtonElement[] = [];
  let start = 0;
  let streak: HTMLButtonElement[] = [];

  function markStreak() {
    let run = 0, best = 0, end = 0;
    cells.forEach((cell, index) => {
      run = Number(cell.dataset.count) ? run + 1 : 0;
      if (run > best) { best = run; end = index; }
    });
    streak = cells.slice(end + 1 - best, end + 1);
    marker.hidden = caption.hidden = !best;
    if (!best) return;
    const dates = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
    const date = (cell: HTMLButtonElement) => new Date(cell.dataset.date! + 'T00:00:00Z');
    const span = dates.formatRange(date(streak[0]), date(streak.at(-1)!));
    caption.textContent = 'Longest streak · ' + best + (best === 1 ? ' day · ' : ' days · ') + span;
  }

  function followHead() {
    if (!follow || !limit) return;
    if (reducedMotion && paused && phase === 0) {
      weeks.scrollLeft = limit;
      return;
    }
    // Pan at one column per seven steps, independent of vertical turns.
    const x = start + (phase - 1) * pitch / 7;
    weeks.scrollLeft = Math.min(limit, Math.max(0, start, x - viewport * .48));
  }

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
    const first = cells[0].getBoundingClientRect();
    const side = first.width;
    radius = side * .49;
    pitch = side + parseFloat(getComputedStyle(grid).columnGap);
    start = first.left - box.left;
    limit = weeks.scrollWidth - weeks.clientWidth;
    viewport = box.width - limit;
    // Complete the two partial weeks with blank waypoints, never extra dates.
    const offset = Number(cells[0].dataset.row);
    const slots = Array.from({ length: Math.ceil((cells.length + offset) / 7) * 7 },
      (_, i) => ({ weekday: i % 7 }));
    route = traversal(slots, 0).map(({ index, column, row }) => ({
      cell: cells[index - offset],
      x: start + column * pitch + side / 2,
      y: row * pitch + side / 2,
    }));
    const last = route.at(-1)!;
    route.unshift({ x: route[0].x, y: route[0].y - pitch });
    route.push({ x: last.x + pitch, y: last.y });
    if (streak.length) {
      const left = streak[0].getBoundingClientRect().left;
      marker.style.left = (left - box.left) + 'px';
      marker.style.width = (streak.at(-1)!.getBoundingClientRect().right - left) + 'px';
    }
    followHead();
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
      if (index < 0 || index >= route.length - 1) continue;
      const t = position - index;
      const { x, y } = pointAt(index, t);
      ctx.globalAlpha = index === 0 ? t : index === route.length - 2 ? 1 - t : 1;
      const r = radius * (1 - part * .062);
      ctx.fillStyle = colors[part];
      ctx.beginPath();
      ctx.roundRect(x - r, y - r, r * 2, r * 2, r * .46);
      ctx.fill();
      if (!part) {
        ctx.fillStyle = '#140A0F';
        ctx.beginPath();
        for (const sign of [-1, 1]) {
          const eyeY = y + sign * r * .4;
          ctx.moveTo(x + r * .3, eyeY);
          ctx.arc(x + r * .3, eyeY, Math.max(.85, r * .18), 0, Math.PI * 2);
        }
        ctx.fill();
      }
    }
  }

  function draw(time: number) {
    const delta = previous ? Math.min(time - previous, stepMs) : 0;
    previous = time;
    phase += delta / stepMs;
    if (phase >= route.length + recoverySteps) {
      phase %= route.length + recoverySteps;
      restore();
    }
    const cell = route[Math.floor(phase)]?.cell;
    if (cell && Number(cell.dataset.count) && !consumed.has(cell)) {
      cell.dataset.eaten = 'true';
      consumed.add(cell);
    }
    followHead();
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
    followHead();
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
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
  const resize = new ResizeObserver(measure);
  resize.observe(weeks);
  resize.observe(grid);

  return {
    setRange(next: HTMLButtonElement[]) {
      cells = next;
      markStreak();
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
