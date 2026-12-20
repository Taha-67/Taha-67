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
const coordinate = point => [54 + point.column * 18, 175 + point.row * 18];
const levels = ['#4A0B1B', '#7A122B', '#AC193B', '#D92648'];
const colors = {
  dark: ['#080406', '#10070B', '#F5EEF0', '#D0C4C2', '#27171B', '#D92648', 'rgba(218,74,102,0.22)'],
  light: ['#FAF7F8', '#FFFFFF', '#170E11', '#554047', '#E4DDDB', '#8F122D', '#DFCACE'],
};
const labels = ['Contributions', 'Active days', 'Best streak', 'Peak day'];
const values = [year.contributions, year.activeDays, year.longestStreak, year.busiestDay?.count ?? 0];

function render(theme, animated) {
  const [paper, panel, ink, muted, empty, body, border] = colors[theme];
  const stats = labels.map((label, i) => {
    const x = 150 + i * 248;
    const value = String(values[i]);
    const size = Math.min(60, Math.floor(320 / value.length));
    return `<g text-anchor="middle"><text x="${x}" y="77" font-weight="700" font-size="${size}">${value}</text><text x="${x}" y="119" fill="${muted}" font-size="36" letter-spacing="-.8">${label}</text></g>`;
  });
  const legend = [empty, ...levels].map((fill, i) =>
    `<rect x="${743 + 34*i}" y="335" width="27" height="27" rx="4" fill="${fill}"/>`);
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
    const outline = i ? '' : ' stroke="#F5EEF0" stroke-width="1.8"';
    return `<circle class="segment" r="${radius}" fill="${i ? body : '#7A122B'}"${outline} fill-opacity="${opacity}" style="animation-delay:${i * stepMs}ms"/>`;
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
<rect width="1044" height="400" fill="${paper}" rx="16"/>
<rect x="1" y="1" width="1042" height="398" rx="15" fill="none" stroke="${border}" stroke-width="2"/>
<rect x="25" y="147" width="994" height="163" rx="10" fill="${panel}" stroke="${border}"/>
<path d="M274 40v77M522 40v77M770 40v77" stroke="${border}" stroke-width="2"/>
<g fill="${ink}" font-family="Arial,sans-serif" font-size="36">
${stats.join('\n')}
<text x="44" y="360" fill="${muted}">${year.startDate} – ${year.endDate} · UTC</text>
<text x="646" y="360" fill="${muted}">Less</text>
${legend.join('\n')}
<text x="925" y="360" fill="${muted}">More</text>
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
