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

// Include blank rows before the first date in the entrance, not in the data.
const entry = Array.from({ length: route[0].row + 1 }, (_, i) => ({ column: 0, row: i - 1 }));
const exit = { column: route.at(-1).column + 1, row: route.at(-1).row };
const tail = route.at(-1);
const padding = Array.from({length:tail.column%2 ? tail.row : 6-tail.row}, (_,i) =>
  ({column:tail.column, row:tail.row+(i+1)*(tail.column%2?-1:1)}));
exit.row = tail.column%2 ? 0 : 6;
const travel = [...entry, ...route, ...padding, exit];
const steps = travel.length + recoverySteps;
const duration = steps * stepMs;
const pct = n => (100 * n / steps).toFixed(5) + '%';
const palette = ['#24161a','#35171d','#50232a','#602934','#c4a159','#e0c58e'];
const scales = ['#f4efe6','#e0c58e','#cfb06b','#b89853','#967745','#856141','#895646','#764039','#693533'];
const mono = "'JetBrains Mono', ui-monospace, Consolas, monospace";
const serif = 'Georgia, &quot;Iowan Old Style&quot;, &quot;Palatino Linotype&quot;, serif';
const metrics = [['Contributions',year.contributions],['Active days',year.activeDays],
  ['Longest streak',year.longestStreak],['Busiest day',year.busiestDay?.count ?? 0]];
const fmt = date => new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
let run = 0, best = 0, end = 0;
days.forEach(({count}, i) => {
  run = count ? run + 1 : 0;
  if (run > best) { best = run; end = i; }
});
if (best !== year.longestStreak) throw Error('Streak and snapshot disagree');

function render(theme, animated, mobile) {
  const h = mobile ? 844 : 438;
  const top = mobile ? 508 : 212;
  const x = col => 80 + col * 20;
  const y = row => top + row * 20;
  const label = (cx,cy,size,s,fill='#cabfba',anchor='start',font=mono) =>
    `<text x="${cx}" y="${cy}" fill="${fill}" text-anchor="${anchor}" font-size="${size}" font-family="${font}">${s}</text>`;
  const stats = metrics.map(([name,value],i)=>{
    const left = mobile ? 65+575*(i%2) : 68+i*281;
    const baseline = mobile ? 72+186*Math.floor(i/2) : 55;
    return label(left,baseline,mobile?37:21,name.toUpperCase(),'#e0c58e')+
      label(left,baseline+(mobile?111:70),Math.min(mobile?98:67,Math.floor((mobile?900:460)/String(value).length)),value,'#f4efe6','start',serif);
  });
  const months = [];
  let previous = '', lastX = -Infinity;
  for (const p of [...route].sort((a,b)=>a.index-b.index)) {
    const month = days[p.index].date.slice(5,7);
    if (month === previous) continue;
    // Skip a short leading partial month instead of dropping the first full month.
    if (p.index===0 && days[mobile?40:18].date.slice(5,7)!==month) {
      previous=month;
      continue;
    }
    previous = month;
    const left = x(p.column)-8;
    if (left-lastX < (mobile?145:64) || left > (mobile?1080:1100)) continue;
    months.push(label(left,top-32,mobile?33:19,fmt(days[p.index].date).split(' ')[0]));
    lastX = left;
  }
  const active=[], rules=[], grid=[];
  for (const [i,p] of route.entries()) {
    const cx=x(p.column)-8, cy=y(p.row)-8;
    grid.push(`M${cx} ${cy+8}h16`);
    const n=days[p.index].count;
    if (!n) continue;
    const fill=palette[n<=2?1:n<=5?2:n<=9?3:n<=25?4:5];
    active.push(`<rect class="day${i}" x="${cx}" y="${cy}" width="16" height="16" rx="3" fill="${fill}"/>`);
    const hit=entry.length+i;
    rules.push(`@keyframes eat${i}{0%,${pct(hit)}{opacity:1}${pct(hit+1)},100%{opacity:0}} .day${i}{animation:eat${i} ${duration}ms linear infinite}`);
  }
  const frames=travel.map(({column,row},i)=>
    `${pct(i)}{transform:translate(${x(column)}px,${y(row)}px);opacity:${i===0 || i===travel.length-1?0:1}}`);
  const snake = Array.from({length:segments},(_,i)=>{
    const r=9-i*.56;
    const eyes=i?'':'<circle cx="3" cy="-3.5" r="1.65"/><circle cx="3" cy="3.5" r="1.65"/>';
    return `<g class="segment" style="animation-delay:${i*stepMs}ms"><rect x="-${r}" y="-${r}" width="${2*r}" height="${2*r}" rx="${r*.48}" fill="${scales[i]}"/>${eyes}</g>`;
  }).reverse();
  const motion = animated ? `<style>
.segment{opacity:0}
@media (prefers-reduced-motion:no-preference){
@keyframes travel{
${frames.join('\n')}
100%{opacity:0;transform:translate(${x(exit.column)}px,${y(exit.row)}px)}}
.segment{animation:travel ${duration}ms linear infinite}
${rules.join('\n')}
}</style>` : '';
  const a = end-best+1;
  const col = i => Math.floor((i+days[0].weekday)/7);
  const marker = best ? `<path d="M${x(col(a))-8} ${top+140}v9H${x(col(end))+8}v-9" fill="none" stroke="#e0c58e" stroke-width="3"/>`+
    label(68,top+(mobile?215:193),mobile?36:20,
      `Longest streak · ${best} ${best===1?'day':'days'} · ${fmt(days[a].date)} – ${fmt(days[end].date)}`,'#e0c58e') : '';
  // Theme-specific outer matte, with the same Obsidian Bordeaux panel on both.
  const matte = theme==='dark'?'#050304':'#FAF7F2';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${h}" width="1200" height="${h}" role="img" aria-labelledby="title">
<title id="title">Public activity · ${year.contributions} contributions from ${year.startDate} to ${year.endDate}</title>
<desc>${year.activeDays} active days. Longest streak: ${best} days. Busiest day: ${metrics[3][1]} contributions.</desc>
<defs><radialGradient id="wine" cx=".85" cy="0" r=".76"><stop stop-color="#30141b"/><stop offset=".6" stop-color="#1c0e12"/><stop offset="1" stop-color="#180c11"/></radialGradient></defs>
${motion}
<rect width="1200" height="${h}" rx="20" fill="${matte}"/>
<rect x="2" y="2" width="1196" height="${h-4}" rx="18" stroke="#50232a" stroke-width="2" fill="url(#wine)"/>
${stats.join('\n')}
<path d="M66 ${top-(mobile?98:63)}H1134" stroke="rgba(246,236,218,0.13)" stroke-width="2"/>
${months.join('\n')}
<path d="${grid.join('')}" stroke="#24161a" stroke-width="16"/>
${active.join('\n')}
${marker}
${label(mobile?68:1130,h-(mobile?44:33),mobile?34:19,year.startDate+' – '+year.endDate+' · UTC','#cabfba',mobile?'start':'end')}
${animated?snake.join('\n'):''}
</svg>\n`;
}

mkdirSync(outputDir,{recursive:true});
for (const theme of ['dark','light']) {
  for (const animated of [true,false]) {
    for (const mobile of [false,true]) {
      const file = `activity-${theme}${animated?'':'-static'}${mobile?'-mobile':''}.svg`;
      writeFileSync(join(outputDir,file),render(theme,animated,mobile));
    }
  }
}
