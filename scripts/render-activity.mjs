import { paints, frame, style, signal, dust } from './bordeaux.mjs';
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
const palette = ['#1F0911','#3A0B17','#5E1225','#8E1F36','#B8334E','#D45B72'];
const scales = ['#FFFFFF','#F3ECEE','#D45B72','#D45B72','#B8334E','#B8334E','#8E1F36','#8E1F36','#6B152B'];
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
  const h = mobile ? 1190 : 644;
  const top = mobile ? 730 : 341;
  const x = col => 112 + col * 19.8;
  const y = row => top + row * 19.8;
  const label = (cx,cy,size,s,fill='#B9ADB1',anchor='start',font=mono) =>
    `<text x="${cx}" y="${cy}" fill="${fill}" text-anchor="${anchor}" font-size="${size}" font-family="${font}">${s}</text>`;
  const intro = label(56,mobile?78:78,mobile?46:32,'Public contributions', '#FFFFFF','start',serif)+
    label(56,mobile?146:126,mobile?33:20,'Each square is one day.')+
    label(56,mobile?194:159,mobile?33:20,'Brightness tracks the count.');
  const stats = metrics.map(([name,value],i)=>{
    const left = mobile ? 54+558*(i%2) : 473+350*(i%2);
    const base = mobile ? 237+190*Math.floor(i/2) : 34+110*Math.floor(i/2);
    return frame(left,base,mobile?533:328,mobile?170:98,i*.97,'#0B0407',16,animated)+
      label(left+21,base+(mobile?52:34),mobile?37:21,name.toUpperCase(),'#F3ECEE')+
      label(left+21,base+(mobile?136:79),mobile?77:43,value,'#FFFFFF','start',serif)+
      (i===3&&year.busiestDay ? label(left+(mobile?500:304),base+(mobile?130:76),mobile?34:19,fmt(year.busiestDay.date),'#D45B72','end'):'');
  });
  const months = [];
  let previous = '', lastX = -Infinity;
  for (const p of [...route].sort((a,b)=>a.index-b.index)) {
    const month = days[p.index].date.slice(5,7);
    if (month === previous) continue;
    previous = month;
    if (p.index===0 && days[mobile?40:18].date.slice(5,7)!==month) continue;
    const left = x(p.column)-8;
    if (left-lastX < (mobile?145:64) || left > (mobile?1080:1110)) continue;
    months.push(label(left,top-32,mobile?33:19,fmt(days[p.index].date).split(' ')[0]));
    lastX = left;
  }
  const weekdays=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>
    (mobile ? i%2===0 : i%2===1) ? label(91,y(i)+(mobile?10:6),mobile?28:18,d,'#B9ADB1','end') : '').join('');
  const active=[], rules=[], grid=[];
  for (const [i,p] of route.entries()) {
    const cx=x(p.column)-8, cy=y(p.row)-8;
    grid.push(`M${cx} ${cy+8}h16`);
    const n=days[p.index].count;
    if (!n) continue;
    const fill=palette[n<=2?1:n<=5?2:n<=9?3:n<=25?4:5];
    active.push(`<rect class="day${i}" x="${cx}" y="${cy}" width="16" height="16" rx="2" fill="${fill}"/>`);
    const hit=entry.length+i;
    rules.push(`@keyframes eat${i}{0%,${pct(hit)}{opacity:1}${pct(hit+1)},${pct(steps-5)}{opacity:0}100%{opacity:1}} .day${i}{animation:eat${i} ${duration}ms linear infinite}`);
  }
  const frames=travel.map(({column,row},i)=>
    `${pct(i)}{transform:translate(${x(column)}px,${y(row)}px);opacity:${i===0 || i===travel.length-1?0:1}}`);
  const snake = Array.from({length:segments},(_,i)=>{
    const r=9.5-i*.43;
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
  const marker = best ? `<path d="M${x(col(a))-8} ${top+140}v9H${x(col(end))+8}v-9" fill="none" stroke="#F3ECEE" stroke-width="3"/>`+
    label(56,top+(mobile?218:210),mobile?34:22,
      `Longest streak · ${best} ${best===1?'day':'days'} · ${fmt(days[a].date)} – ${fmt(days[end].date)}`,'#F3ECEE') : '';
  const ly = top+(mobile?290:210), lx=mobile?56:810, step=mobile?52:32;
  const legend=label(lx,ly,mobile?34:21,'Less')+palette.map((color,i)=>
    `<rect x="${lx+(mobile?110:68)+step*i}" y="${ly-(mobile?30:18)}" width="${step-9}" height="${step-9}" rx="4" fill="${color}" stroke="#8C7E83" stroke-opacity=".4"/>`).join('')+
    label(lx+(mobile?443:275),ly,mobile?34:21,'More');
  const matte = theme==='dark'?'#050304':'#FAF7F2';
  const stamp=snapshot.fetchedAt.replace('T',' ').slice(0,16)+' UTC';
  const source='GitHub GraphQL · '+snapshot.login;
  const rule=`M55 ${top-(mobile?90:80)}H1145`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 ${h}" width="1200" height="${h}" role="img" aria-labelledby="title">
<title id="title">Public activity · ${year.contributions} contributions from ${year.startDate} to ${year.endDate}</title>
<desc>${year.activeDays} active days. Longest streak: ${best} days. Busiest day: ${metrics[3][1]} contributions.</desc>
<defs>${paints}</defs>
${animated?style:''}${motion}
<rect width="1200" height="${h}" rx="20" fill="${matte}"/>
${frame(3,3,1194,h-6,2.3,'url(#m2-bg)',20,animated)}
<rect x="5" y="5" width="1190" height="${h-10}" rx="19" fill="url(#m2-glow)"/>
${animated?dust(1200,216,12)+signal(rule,1,3.8):`<path d="${rule}" stroke="#8E1F36" stroke-width="2"/>`}
${intro}${stats.join('\n')}
${months.join('\n')}${weekdays}
<path d="${grid.join('')}" stroke="#1F0911" stroke-width="16"/>
${active.join('\n')}
${marker}${legend}
${label(56,mobile?1090:207,mobile?33:19,year.startDate+' – '+year.endDate+' · UTC','#F3ECEE')}
${label(56,h-42,mobile?29:20,source)}
${label(1144,h-42,mobile?29:20,'Updated '+stamp,'#B9ADB1','end')}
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
