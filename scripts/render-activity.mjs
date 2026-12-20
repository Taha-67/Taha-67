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
const coordinate = point => [54 + point.column * 18, 191 + point.row * 18];
const levels = ['#540812', '#790B16', '#A4101C', '#C81423'];
const colors = {
  dark: ['#050304', '#140A0F', '#F6F1E8', '#D1C4BA', '#281F21', '#D81929', '#392A2B', '#520810'],
  light: ['#FAF7F2', '#FFFDF9', '#201417', '#594844', '#E4DDD6', '#A4101C', '#DFD5CB', '#EBD4C3'],
};
const labels = ['Contributions', 'Active days', 'Longest streak', 'Busiest day'];
const values = [year.contributions, year.activeDays, year.longestStreak, year.busiestDay?.count ?? 0];

function render(theme, animated) {
  const [paper, panel, ink, muted, empty, body, border, glow] = colors[theme];
  const stats = labels.map((label, i) => {
    const x = 47 + i * 245;
    const size = Math.min(68, Math.floor(320 / String(values[i]).length));
    return `<text x="${x}" y="61" fill="${muted}" font-size="27" letter-spacing="0">${label.toUpperCase()}</text>
<text x="${x}" y="135" font-family="system-ui,sans-serif" font-weight="500" font-size="${size}" letter-spacing="-2">${values[i]}</text>`;
  });
  const legend = [empty, ...levels].map((fill, i) =>
    `<rect x="${774 + 28*i}" y="342" width="22" height="22" rx="3" fill="${fill}"/>`);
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
    const color = levels[count <= 2 ? 0 : count <= 5 ? 1 : count <= 9 ? 2 : 3];
    active.push(`<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="3" fill="${color}" class="d${i}"/>`);
    rules.push(`@keyframes eat${i}{0%,${percent(i)}{opacity:1}${percent(i+1)},${percent(route.length+segments)}{opacity:0}100%{opacity:1}} .d${i}{animation:eat${i} ${duration*stepMs}ms infinite}`);
  });
  // One shared route, staggered by one day per segment. Paint the head last.
  const snake = Array.from({ length: segments }, (_, i) => {
    const radius = (7 - i * .54).toFixed(2);
    const opacity = (1 - i * .075).toFixed(2);
    const outline = i ? '' : ' stroke="#F6F1E8" stroke-width="1.8"';
    return `<circle class="segment" r="${radius}" fill="${i ? body : '#850A17'}"${outline} fill-opacity="${opacity}" style="animation-delay:${i * stepMs}ms"/>`;
  }).reverse();
  const motion = animated ? `<style>
.segment{opacity:0}
@media (prefers-reduced-motion:reduce){.segment{display:none}}
@media (prefers-reduced-motion:no-preference){
@keyframes travel{0%{opacity:1}${frames.join('\n')}
${percent(route.length-1)}{opacity:1}${percent(route.length)},100%{opacity:0;transform:translate(${coordinate(route.at(-1)).join('px,')}px)}}
.segment{animation:travel ${duration*stepMs}ms linear infinite}
${rules.join('\n')}
}</style>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1044 400" role="img" aria-labelledby="title">
<title id="title">Public activity · ${year.contributions} contributions from ${year.startDate} to ${year.endDate}</title>
${motion}
<defs>
  <linearGradient id="surface" x2="0" y2="1"><stop stop-color="${panel}"/><stop offset="1" stop-color="${paper}"/></linearGradient>
  <radialGradient id="light" cx=".89" cy="0" r=".63"><stop stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient>
  <rect id="stage" x="1" y="1" width="1042" height="398" rx="24"/>
</defs>
<use href="#stage" fill="${paper}"/>
<use href="#stage" fill="url(#surface)"/>
<use href="#stage" fill="url(#light)" stroke="${border}" stroke-width="2"/>
<path d="M47 160H997" stroke="${border}" stroke-width="2"/>
<g fill="${ink}" font-family="ui-monospace,monospace">
${stats.join('\n')}
<g font-size="27" fill="${muted}">
<text x="47" y="362">${year.startDate} – ${year.endDate} · UTC</text>
<text x="692" y="362">Less</text>
${legend.join('\n')}
<text x="934" y="362">More</text>
</g>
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
