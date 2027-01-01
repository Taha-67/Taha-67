const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
const ease = 'cubic-bezier(.19,1,.22,1)';

function trackReading(root: HTMLElement) {
  const sections = [...root.querySelectorAll<HTMLElement>('section.chapter[id]')];
  const links = root.querySelectorAll<HTMLElement>('[data-nav-link], [data-drawer-link]');
  const bar = document.querySelector<HTMLElement>('.reading-progress')!;
  const milestones = [...root.querySelectorAll<HTMLElement>('.timeline li')];
  const timeline = root.querySelector<HTMLElement>('.timeline')!;
  let current = '';
  let frame = 0;
  function render() {
    frame = 0;
    const extent = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const progress = Math.max(0, Math.min(1, scrollY / extent));
    const active = scrollY >= extent - 2 ? 'contact' :
      sections.filter(section => section.getBoundingClientRect().top <= innerHeight * .36).at(-1)?.id ?? '';
    const rail = timeline.getBoundingClientRect();
    if (rail.bottom >= 0 && rail.top <= innerHeight && !reduce.matches) {
      const cursor = innerHeight * .68;
      timeline.style.setProperty('--progress', String(Math.min(1, Math.max(0, (cursor - rail.top) / rail.height))));
      milestones.forEach(node => node.classList.toggle('reached', node.getBoundingClientRect().top + 46 <= cursor));
    }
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
  reduce.addEventListener('change', schedule);
  window.addEventListener('resize', schedule);
  new ResizeObserver(schedule).observe(root);
  render();
}

function reveal(root: HTMLElement) {
  if (reduce.matches || !('IntersectionObserver' in window)) return;
  const seen = new WeakSet<Element>();
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const entry of entries) {
      if (!entry.isIntersecting || seen.has(entry.target)) continue;

      // Only animate incoming content once. Deep links and restored scroll positions
      // must already be readable, even if the observer callback arrives late.
      if (reduce.matches || (entry.boundingClientRect.top < innerHeight * .45 && entry.boundingClientRect.bottom > innerHeight * .23)) {
        seen.add(entry.target);
        continue;
      }
      const node = entry.target as HTMLElement;
      seen.add(node);
      node.style.setProperty('--delay', Math.min(order++, 3) * 48 + 'ms');
      node.classList.add('arrive');
      observer.unobserve(node);
    }
  });
  root.querySelectorAll('.chapter .index, .chapter h2, .product figure, .product h3, .skill-group, .timeline li, .channel, .about p, .calendar, .upstream')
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
    if (node.matches(".rim:not(figure)") || frame || !fine.matches || e.pointerType === 'touch') return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const box = node.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (magnetic) {
        // Bound the diagonal displacement as well as each individual axis.
        const dx = x / box.width - .5, dy = y / box.height - .5;
        const gain = 11 / Math.max(.65, Math.hypot(dx,dy));
        node.style.setProperty('--pull-x', dx * gain + 'px');
        node.style.setProperty('--pull-y', dy * gain + 'px');
      } else {
        if (node.matches('figure, .portrait')) {
          node.style.setProperty('--rx', (0.5 - y / box.height) * 8 + 'deg');
          node.style.setProperty('--ry', (x / box.width - 0.5) * 9 + 'deg');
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
  // Measure after font loading so the connection follows the actual surname.
  const hero = root.querySelector<HTMLElement>('.identity')!;
  const wire = () => {
    const rect = hero.getBoundingClientRect();
    const word = hero.querySelector('em span')!.getBoundingClientRect();
    const portrait = hero.querySelector('.portrait')!.getBoundingClientRect();
    const x = word.right - rect.left + 7, y = word.top - rect.top + word.height * .62;
    const phone = matchMedia('(max-width:760px)').matches;
    const u = portrait.left - rect.left + portrait.width * (phone ? .94 : -.04);
    const v = portrait.top - rect.top + portrait.height * (phone ? .75 : .5);
    const d = phone ? `M${x} ${y} C${rect.width} ${y-18} ${rect.width} ${v+86} ${u} ${v}` :
      `M${x} ${y} C${x+(u-x)*.45} ${y+26} ${x+(u-x)*.57} ${v-84} ${u} ${v}`;
    hero.querySelectorAll('.filament path').forEach(p=>p.setAttribute('d',d));
  };
  new ResizeObserver(wire).observe(hero);
  document.fonts.ready.then(wire);
  const panels = '.calendar, .metrics > div, .about-stats > div, .about-pillars li, .product figure, .product details, .upstream, .skill-group, .channel, .flow-panel, .timeline li';
  root.querySelectorAll<HTMLElement>(panels).forEach((node,i)=>{
    node.classList.add('rim');
    node.style.setProperty('--lag', -(i * 1.379 % 5) + 's');
  });
  root.querySelectorAll<HTMLElement>(panels + ', .identity, .signature').forEach((node,i)=>{
    const dust = document.createElement('span');
    dust.setAttribute('aria-hidden','true');
    dust.className = 'dust';
    dust.style.animationDelay = -i * .78 + 's';
    node.append(dust);
  });
  let lightFrame = 0;
  window.addEventListener('pointermove', event => {
    if (!fine.matches || lightFrame || event.pointerType === 'touch') return;
    lightFrame = requestAnimationFrame(() => {
      lightFrame = 0;
      for(const panel of root.querySelectorAll<HTMLElement>('.rim.lit')){
        const box=panel.getBoundingClientRect();
        panel.style.setProperty('--mx', event.clientX-box.left+'px');
        panel.style.setProperty('--my', event.clientY-box.top+'px');
      }
      root.style.setProperty('--light-x', event.clientX + 'px');
      root.style.setProperty('--light-y', event.clientY + 'px');
    });
  }, { passive: true });
  function resetLight(){
    root!.style.removeProperty('--light-x');
    root!.style.removeProperty('--light-y');
    root!.querySelectorAll<HTMLElement>('.rim').forEach(node=>{
      node.style.removeProperty('--mx');
      node.style.removeProperty('--my');
    });
  }
  document.documentElement.addEventListener('pointerleave',resetLight);
  window.addEventListener('scroll',resetLight,{passive:true});
  // Keep painted edge highlights dormant outside the viewport.
  if ('IntersectionObserver' in window) {
    const lights = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('lit', entry.isIntersecting);
    });
    root.querySelectorAll('.rim, .identity, .technologies-strip, .signature, .chapter')
      .forEach(node => lights.observe(node));
  }
  trackReading(root);
  reveal(root);
  root.querySelectorAll<HTMLElement>('.portrait, .actions .button, .channel-control, .rim')
    .forEach(reflect);
  root.querySelectorAll<HTMLDetailsElement>('.projects details').forEach(disclosure);
}
