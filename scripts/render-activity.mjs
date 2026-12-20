import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { traversal, segments, stepMs, recoverySteps } from '../site/src/data/route.mjs';
import { validateSnapshot } from './fetch-contributions.mjs';

const args = process.argv.slice(2);
function getFlagValue(flag) {
  const idx = args.indexOf(flag);
  return idx === -1 ? undefined : args[idx + 1];
}

const defaultIn = fileURLToPath(new URL('../site/data/contributions.json', import.meta.url));
const defaultOut = fileURLToPath(new URL('../assets', import.meta.url));
const inputPath = resolve(getFlagValue('--in') ?? defaultIn);
const outputDir = resolve(getFlagValue('--out') ?? defaultOut);

const snapshot = JSON.parse(readFileSync(inputPath, 'utf8'));
validateSnapshot(snapshot);
const { days } = snapshot;
const year = snapshot.ranges['1Y'];
if (!days.length || days.length !== year.daysCount ||
    days.reduce((sum, day) => sum + day.count, 0) !== year.contributions) {
  throw Error('Calendar and annual metrics disagree');
}
const route = traversal(days, days[0].weekday);
const duration = route.length + recoverySteps;
const percent = step => (100 * step / duration).toFixed(4) + '%';
const coordinate = point => [54 + point.column * 18, 102 + point.row * 18];
const colors = {
  dark: ['#090607', '#f6f3ed', '#bdb2b3', '#2a1c20', '#ff4c50', '#ffede0'],
  light: ['#fffafa', '#241016', '#67464b', '#eee3e4', '#b50c27', '#360718'],
};
const labels = ['Contributions', 'Active days', 'Longest streak', 'Busiest day'];
const values = [year.contributions, year.activeDays, year.longestStreak, year.busiestDay?.count ?? 0];

function render(theme, animated) {
  const [paper, ink, muted, empty, body, head] = colors[theme];
  const stats = labels.map((label, i) =>
    `<text x="${42 + i * 248}" y="42" font-size="32">${values[i]}</text><text x="${42 + i * 248}" y="66" fill="${muted}">${label}</text>`);
  const rules = [];
  const grid = [];
  const active = [];
  const frames = [];
  route.forEach((point, i) => {
    const [x, y] = coordinate(point);
    const count = days[point.index].count;
    grid.push(`M${x - 7} ${y}h14`);
    frames.push(`${percent(i)}{transform:translate(${x}px,${y}px)}`);
    if (!count) return;
    const color = count <= 2 ? '#83162c' : count <= 5 ? '#b81b32' : count <= 9 ? '#e8313b' : '#fa695c';
    active.push(`<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="${color}" class="d${i}"/>`);
    rules.push(`@keyframes eat${i}{0%,${percent(i)}{opacity:1}${percent(i+1)},${percent(route.length+segments)}{opacity:0}100%{opacity:1}} .d${i}{animation:eat${i} ${duration*stepMs}ms infinite}`);
  });
  const snake = Array.from({length:segments}, (_,i) =>
    `<circle class="segment" r="${(6.8-i*.38).toFixed(2)}" fill="${i ? body : head}" fill-opacity="${(1-i*.085).toFixed(2)}" style="animation-delay:${i*stepMs}ms"/>`).reverse();
  const motion = animated ? `<style>
.segment{opacity:0}
@media (prefers-reduced-motion:no-preference){
@keyframes travel{0%{opacity:1}${frames.join('\n')}
${percent(route.length-1)}{opacity:1}${percent(route.length)},100%{opacity:0;transform:translate(${coordinate(route.at(-1)).join('px,')}px)}}
.segment{animation:travel ${duration*stepMs}ms linear infinite}
${rules.join('\n')}
}</style>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1044 266" role="img" aria-labelledby="title">
<title id="title">Public activity · ${year.contributions} contributions from ${year.startDate} to ${year.endDate}</title>
${motion}
<rect width="1044" height="266" fill="${paper}" rx="16"/>
<g fill="${ink}" font-family="Arial,sans-serif" font-size="17">
${stats.join('\n')}
<text x="42" y="246" fill="${muted}">${year.startDate} – ${year.endDate} · UTC</text>
</g>
<path d="${grid.join('')}" stroke="${empty}" stroke-width="14"/>
${active.join('\n')}
${animated ? snake.join('\n') : ''}
</svg>\n`;
}

mkdirSync(outputDir, { recursive: true });
for (const theme of Object.keys(colors)) {
  for (const animated of [true, false]) {
    const name = `activity-${theme}${animated ? '' : '-static'}.svg`;
    writeFileSync(join(outputDir, name), render(theme, animated));
  }
}
