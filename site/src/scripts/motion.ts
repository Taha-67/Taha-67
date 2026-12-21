const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const ease = 'cubic-bezier(.19,1,.22,1)';

function trackReading(root: HTMLElement) {
  const sections = [...root.querySelectorAll<HTMLElement>('section.chapter[id]')];
  const links = root.querySelectorAll<HTMLElement>('[data-nav-link], [data-drawer-link]');
  const bar = document.querySelector<HTMLElement>('.reading-progress')!;
  let current = '';
  let frame = 0;
  function render() {
    frame = 0;
    const extent = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const progress = Math.max(0, Math.min(1, scrollY / extent));
    const active = scrollY >= extent - 2 ? 'contact' :
      sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .36).at(-1)?.id ?? '';
    bar.style.transform = `scaleX(${progress})`;
    if (active === current) return;
    current = active;
    links.forEach(link => {
      if ((link.dataset.navLink ?? link.dataset.drawerLink) === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function schedule() { if (!frame) frame = requestAnimationFrame(render); }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(root);
  render();
}

function reveal(root: HTMLElement) {
  if (reduce.matches || !('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      // Only animate incoming content. Deep links and restored scroll positions
      // must already be readable, even if the observer callback arrives late.
      if (reduce.matches || entry.boundingClientRect.top < innerHeight * .45) continue;
      const node = entry.target as HTMLElement;
      node.style.setProperty('--delay', Math.min(order++, 3) * 48 + 'ms');
      node.classList.add('arrive');
    }
  });
  root.querySelectorAll('.chapter .index, .chapter h2, .product figure, .product h3, .skills details, .split h3, .channel')
    .forEach(node => observer.observe(node));
}

function reflect(node: HTMLElement) {
  const magnetic = node.matches('.button, .channel-control');
  let frame = 0;
  function clear() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const key of ['--mx','--my','--pull-x','--pull-y','--rx','--ry']) node.style.removeProperty(key);
  }
  node.addEventListener('pointermove', e => {
    if (frame || !fine.matches || e.pointerType === 'touch') return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = node.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (magnetic) {
        // Bound the diagonal displacement as well as each individual axis.
        const dx = x / box.width - .5, dy = y / box.height - .5;
        const gain = 8 / Math.max(.65, Math.hypot(dx,dy));
        node.style.setProperty('--pull-x', dx * gain + 'px');
        node.style.setProperty('--pull-y', dy * gain + 'px');
      } else {
        if (node.matches('figure, .portrait')) {
          node.style.setProperty('--rx', (0.5 - y / box.height) * 6 + 'deg');
          node.style.setProperty('--ry', (x / box.width - 0.5) * 7 + 'deg');
        }
        node.style.setProperty('--mx', x + 'px');
        node.style.setProperty('--my', y + 'px');
      }
    });
  });
  node.addEventListener('pointerleave', clear);
  node.addEventListener('pointercancel', clear);
  fine.addEventListener('change', clear);
}

function disclosure(panel: HTMLDetailsElement) {
  const summary = panel.querySelector('summary')!;
  let animation: Animation | undefined;
  let closing = false;
  function settle() {
    if (!animation) return;
    animation.cancel();
    animation = undefined;
    panel.open = !closing;
    panel.removeAttribute('data-transition');
    closing = false;
  }
  summary.addEventListener('click', event => {
    if (reduce.matches || !panel.animate || event.defaultPrevented) return;
    event.preventDefault();
    const height = panel.getBoundingClientRect().height;
    const opening = closing || !panel.open;
    animation?.cancel();
    closing = !opening;
    panel.open = true;
    panel.setAttribute('data-transition', opening ? 'in' : 'out');
    const target = opening ? panel.getBoundingClientRect().height :
      summary.offsetHeight + panel.offsetHeight - panel.clientHeight;
    animation = panel.animate([{ height: height + 'px' }, { height: target + 'px' }], {
      duration: opening ? 440 : 265,
      easing: opening ? 'cubic-bezier(.22,.92,.24,1.035)' : ease,
    });
    animation.onfinish = settle;
  });
  reduce.addEventListener('change', settle);
  window.addEventListener('resize', settle);
}

const root = document.querySelector<HTMLElement>('.portfolio');
if (root) {
  let lightFrame = 0;
  window.addEventListener('pointermove', event => {
    if (!fine.matches || lightFrame || event.pointerType === 'touch') return;
    lightFrame = requestAnimationFrame(() => {
      lightFrame = 0;
      root.style.setProperty('--light-x', event.clientX + 'px');
      root.style.setProperty('--light-y', event.clientY + 'px');
    });
  }, { passive: true });
  trackReading(root);
  reveal(root);
  root.querySelectorAll<HTMLElement>('.portrait, .actions .button, .channel-control, .skills details, .channel, .product figure, .calendar, .upstream')
    .forEach(reflect);
  root.querySelectorAll<HTMLDetailsElement>('.projects details, .skills details').forEach(disclosure);
}
