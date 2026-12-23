import { paints, frame, style, signal, dust } from './bordeaux.mjs';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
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
const preview = join(defaultOut, 'preview-contributions.json');
const inputPath = resolve(getFlagValue('--in') ?? (existsSync(preview) ? preview : defaultIn));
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
const straight = [...entry, ...route, ...padding, exit];
// Fold at the bottom of week 27. Keep Sunday at the top of both bands.
// Reverse traversal within each lower week, including the blank end padding.
const folded = straight.filter(p=>p.column<27);
for(let i=1;i<5;i++) folded.push({column:26,row:6+i});
for(let col=27;col<=tail.column;col++) folded.push(...straight.filter(p=>p.column===col).reverse());
folded.push({...exit,row:folded.at(-1).row});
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
  const travel=mobile?folded:straight;
  const steps=travel.length+recoverySteps, duration=steps*stepMs;
  const pct=n=>(100*n/steps).toFixed(5)+'%';
  const w=mobile?720:1200, h=mobile?1038:644;
  const top=mobile?410:341;
  const x=col=>mobile?92+(col>=27?53-col:col)*22:112+col*19.8;
  const y=(row,col=0)=>top+(mobile&&col>=27?242:0)+row*(mobile?22:19.8);
  const label = (cx,cy,size,s,fill='#B9ADB1',anchor='start',font=mono) =>
    `<text x="${cx}" y="${cy}" fill="${fill}" text-anchor="${anchor}" font-size="${size}" font-family="${font}">${s}</text>`;
  const intro = mobile?label(32,58,37,'Public contributions','#FFFFFF','start',serif):label(56,mobile?78:78,mobile?46:32,'Public contributions', '#FFFFFF','start',serif)+
    label(56,mobile?146:126,mobile?33:20,'Each square is one day.')+
    label(56,mobile?194:159,mobile?33:20,'Brightness tracks the count.');
  const stats = metrics.map(([name,value],i)=>{
    const left = mobile ? 31+336*(i%2) : 473+350*(i%2);
    const base = mobile ? 86+122*Math.floor(i/2) : 34+110*Math.floor(i/2);
    return frame(left,base,mobile?321:328,mobile?108:98,i*.97,'#0B0407',16,animated)+
      label(left+21,base+(mobile?37:34),mobile?25:21,name.toUpperCase(),'#F3ECEE')+
      label(left+21,base+(mobile?88:79),mobile?48:43,value,'#FFFFFF','start',serif)+
      (i===3&&year.busiestDay ? label(left+(mobile?299:304),base+(mobile?85:76),mobile?22:19,fmt(year.busiestDay.date),'#D45B72','end'):'');
  });
  const months = [];
  let previous = '', lastX = -Infinity, lower = false;
  for (const p of [...route].sort((a,b)=>a.index-b.index)) {
    const month = days[p.index].date.slice(5,7);
    if (month === previous) continue;
    previous = month;
    if(p.index===0 && days[18].date.slice(5,7)!==month) continue;
    const right=mobile&&p.column>=27;
    if(right && !lower){ lastX=Infinity; lower=true; }
    const left=right?Math.min(652,x(p.column)+8):x(p.column)-8;
    if(Math.abs(left-lastX)<(right?51:62) || left>(mobile?655:1110) || (right&&left<156)) continue;
    months.push(label(left,y(0,p.column)-30,mobile?23:19,fmt(days[p.index].date).split(' ')[0],'#B9ADB1',right?'end':'start'));
    lastX=left;
  }
  const weekdays=(mobile?[0,27]:[0]).map(col=>
    ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d,i)=>
      i%2===1 ? label(mobile?73:91,y(i,col)+6,mobile?21:18,d,'#B9ADB1','end') : '').join('')).join('');
  const active=[], rules=[], grid=[];
  for (const [i,p] of route.entries()) {
    const cx=x(p.column)-8, cy=y(p.row,p.column)-8;
    grid.push(`M${cx} ${cy+8}h16`);
    const n=days[p.index].count;
    if (!n) continue;
    const fill=palette[n<=2?1:n<=5?2:n<=9?3:n<=25?4:5];
    active.push(`<rect class="day${i}" x="${cx}" y="${cy}" width="16" height="16" rx="2" fill="${fill}"/>`);
    const hit=travel.findIndex(point=>point.index===p.index);
    if(hit<0) throw Error('Missing day in calendar traversal');
    rules.push(`@keyframes eat${i}{0%,${pct(hit)}{opacity:1}${pct(hit+1)},${pct(steps-5)}{opacity:0}100%{opacity:1}} .day${i}{animation:eat${i} ${duration}ms linear infinite}`);
  }
  const frames=travel.map(({column,row},i)=>
    `${pct(i)}{transform:translate(${x(column)}px,${y(row,column)}px);opacity:${i===0 || i===travel.length-1?0:1}}`);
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
  const brackets=(mobile?[[0,26],[27,52]]:[[0,52]]).map(([lo,hi])=>{
    const first=Math.max(lo,col(a)),last=Math.min(hi,col(end));
    if(first>last) return '';
    return `<path d="M${Math.min(x(first),x(last))-8} ${y(6,first)+18}v9H${Math.max(x(first),x(last))+8}v-9" fill="none" stroke="#F3ECEE" stroke-width="3"/>`;
  });
  const marker = best ? brackets.join('')+
    label(mobile?32:56,mobile?858:top+210,mobile?23:22,
      `Longest streak · ${best} ${best===1?'day':'days'} · ${fmt(days[a].date)} – ${fmt(days[end].date)}`,'#F3ECEE') : '';
  const ly = mobile?904:top+210, lx=mobile?32:810, step=mobile?35:32;
  const legend=label(lx,ly,mobile?23:21,'Less')+palette.map((color,i)=>
    `<rect x="${lx+(mobile?77:68)+step*i}" y="${ly-(mobile?22:18)}" width="${step-9}" height="${step-9}" rx="4" fill="${color}" stroke="#8C7E83" stroke-opacity=".4"/>`).join('')+
    label(lx+(mobile?299:275),ly,mobile?23:21,'More');
  const matte = theme==='dark'?'#050304':'#FAF7F2';
  const stamp=snapshot.fetchedAt.replace('T',' ').slice(0,16)+' UTC';
  const source='GitHub GraphQL · '+snapshot.login;
  const rule=mobile?'M32 336H688':`M55 ${top-(mobile?90:80)}H1145`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="title">
<title id="title">Public activity · ${year.contributions} contributions from ${year.startDate} to ${year.endDate}</title>
<desc>${year.activeDays} active days. Longest streak: ${best} days. Busiest day: ${metrics[3][1]} contributions.</desc>
<defs>${paints}</defs>
${animated?style:''}${motion}
<rect width="${w}" height="${h}" rx="20" fill="${matte}"/>
${frame(3,3,w-6,h-6,2.3,'url(#m2-bg)',20,animated)}
<rect x="5" y="5" width="${w-10}" height="${h-10}" rx="19" fill="url(#m2-glow)"/>
${animated?dust(w,216,12)+signal(rule,1,3.8):`<path d="${rule}" stroke="#8E1F36" stroke-width="2"/>`}
${intro}${stats.join('\n')}
${mobile?'<path d="M664 554v84M635 376h25l-8 -8m8 8l-8 8M130 615h-28l8 -8m-8 8l8 8" stroke="#B9ADB1" stroke-width="2" fill="none" opacity=".74"/>':''}
${months.join('\n')}${weekdays}
<path d="${grid.join('')}" stroke="#1F0911" stroke-width="16"/>
${active.join('\n')}
${marker}${legend}
${label(mobile?32:56,mobile?955:207,mobile?23:19,year.startDate+' – '+year.endDate+' · UTC','#F3ECEE')}
${label(mobile?688:56,mobile?904:h-42,20,mobile?'GitHub · Taha-67':source,'#B9ADB1',mobile?'end':'start')}
${label(mobile?32:1144,h-42,mobile?22:20,'Updated '+stamp,'#B9ADB1',mobile?'start':'end')}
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
