import './profile-scenes.mjs';
import { readFileSync, writeFileSync } from 'node:fs';

// Regenerate the two layouts together. No runtime imports, external fonts or image requests.
const assets = new URL('../assets/', import.meta.url);
const portrait = readFileSync(new URL('../site/public/art/mt.webp', import.meta.url)).toString('base64');
const ivory = '#f4efe6', soft = '#cabfba', linen = '#ede1cc', brass = '#d3bda1';
const edge = '#50232a', card = '#170c10', line = 'rgba(246,236,218,0.13)';
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const rect = (x,y,w,h,r=16,fill=card,stroke=edge,extra='') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
const path = (d,stroke=edge,width=2,extra='') =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const dot = (x,y,r=4,fill=linen,extra='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const group = (x,y,s,scale=1) => `<g transform="translate(${x} ${y}) scale(${scale})">${s}</g>`;
const text = (x,y,size,value,fill=ivory,cls='',anchor='start') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" class="${cls}" text-anchor="${anchor}">${esc(value)}</text>\n`;
const mono = (x,y,size,value,fill=soft,anchor) => text(x,y,size,value,fill,'mono',anchor);
const center = (y,size,value,fill=ivory,cls='') => text(W/2,y,size,value,fill,cls,'middle');
const lines = (x,y,size,gap,items,color=soft) => items.map((v,i)=>text(x,y+i*gap,size,v,color)).join('');
const spark = (x,y,i=0) => dot(x,y,11,'url(#spark)',`class="glint" style="animation-delay:-${i}s"`)+dot(x,y,3);
const trace = d => path(d,edge,2)+path(d,brass,2,'class="flow"');
const sheen = (x,y,size,value,anchor='start') =>
  text(x,y,size,value,brass,'italic',anchor)+text(x,y,size,value,'url(#sweep)','italic shine',anchor);
let W, phone;
function save(name, title, h, content, atmosphere=false) {
  const frame = 'url(#wine)';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" role="img" aria-labelledby="title">
<title id="title">${esc(title)}</title>
<defs>
  <radialGradient id="wine" cx=".75" cy=".22" r=".97"><stop stop-color="#35181f"/><stop offset=".6" stop-color="#241015"/><stop offset="1" stop-color="#13090c"/></radialGradient>
  <radialGradient id="spark"><stop stop-color="#ede1cc"/><stop offset="1" stop-color="#764039" stop-opacity="0"/></radialGradient>
  <linearGradient id="edge" x2="1" y2="1"><stop stop-color="#50232a"/><stop offset=".48" stop-color="#d3bda1"/><stop offset="1" stop-color="#50232a"/></linearGradient>
  <linearGradient id="sweep"><stop stop-color="#d3bda1"/><stop offset=".52" stop-color="#f4efe6"/><stop offset="1" stop-color="#d3bda1"/></linearGradient>
  <linearGradient id="rule" gradientUnits="userSpaceOnUse" x1="26" x2="${W-26}" y1="0" y2="0"><stop stop-color="#d3bda1"/><stop offset="1" stop-color="#35171d"/></linearGradient>
</defs>
<style>
text{font-family:Georgia,"Iowan Old Style","Palatino Linotype",serif}
.mono{font-family:'JetBrains Mono',ui-monospace,Consolas,monospace}
.italic{font-style:italic}
.shine,.flow,.scan,.ember,.trace{opacity:0}
@media (prefers-reduced-motion:no-preference){
  .shine{animation:sheen 5.6s ease-in-out infinite}
  .flow{stroke-dasharray:15 560;opacity:.9;animation:flow 3.4s linear infinite}
  .glint{animation:glint 4s ease-in-out infinite alternate}
  .trace{opacity:.7;stroke-dasharray:65 3400;animation:trace 9s linear infinite}
  .ember{animation:rise 10s linear infinite}
  .orbit{animation:turn 23s linear infinite}
  .orbit.reverse{animation-duration:34s;animation-direction:reverse}
  @keyframes turn{to{transform:rotate(360deg)}}
  .orb{animation:drift 10s ease-in-out infinite alternate}
  .scan{animation:scan 8s ease-in-out infinite}
  .draw{stroke-dasharray:1200;animation:draw 1.6s ease-out}
  .cursor{animation:blink 1.6s steps(2) infinite}
  .pulse{animation:pulse 7s ease-in-out infinite}
}
@keyframes sheen{0%,55%,100%{opacity:0;clip-path:inset(0 100% 0 0) fill-box}62%{opacity:.85;clip-path:inset(0 70% 0 0) fill-box}80%{opacity:.85;clip-path:inset(0 0 0 70%) fill-box}87%{opacity:0;clip-path:inset(0 0 0 100%) fill-box}}

@keyframes flow{to{stroke-dashoffset:-575}}
@keyframes trace{to{stroke-dashoffset:-3465}}
@keyframes draw{from{stroke-dashoffset:1200}}
@keyframes glint{from{opacity:.18}to{opacity:.95}}
@keyframes blink{50%{opacity:.15}}
@keyframes pulse{0%,20%{opacity:0}28%{opacity:1}95%,100%{opacity:0;transform:translateX(${W-62}px)}}
@keyframes rise{0%,100%{opacity:0}40%{opacity:.6}to{transform:translate(12px,-58px)}}
@keyframes drift{to{transform:translate(-68px,30px)}}
@keyframes scan{0%,100%{opacity:0}50%{opacity:.16}to{transform:translateY(${h-24}px)}}
</style>
${rect(0,0,W,h,0,'#10090b','none')}
${rect(1,1,W-2,h-2,18,frame,edge)}
${atmosphere ? ambient(h) : ''}
${content}
</svg>\n`;
  writeFileSync(new URL(name+(phone?'-mobile':'')+'.svg',assets), svg);
}

function ambient(h) {
  return `<defs>
    <pattern id="mesh" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M0 40V0H40" fill="none" stroke="#d3bda1" stroke-opacity=".15"/></pattern>
    <radialGradient id="fade"><stop stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient>
    <mask id="field"><ellipse cx="${W*.65}" cy="${h/2}" rx="${W*.62}" ry="${h*.72}" fill="url(#fade)"/></mask>
  </defs>
  <g mask="url(#field)">
    ${rect(2,2,W-4,h-4,16,'url(#mesh)','none')}
    <g opacity=".12">${dot(W*.86,h*.3,230,'url(#spark)','class="orb"')}${dot(W*.35,h*.9,170,'url(#spark)','class="orb" style="animation-delay:-12s"')}</g>
    ${path('M20 12H'+(W-20),brass,1,'class="scan"')}
  </g>
  ${[.06,.24,.54,.63,.93,.97].map((p,i)=>dot(W*p,h*(.32+(i%3)*.27),2.4,linen,`class="ember" style="animation-delay:-${i*1.7}s"`)).join('')}
  ${rect(2,2,W-4,h-4,18,'none',brass,'class="trace" stroke-width="2"')}`;
}

const skills = JSON.parse(readFileSync(new URL('../site/src/data/skills.json',import.meta.url)));
function toolkit(){
  const marks = ['java','davinci-resolve','javascript','lightroom','flutter','figma','sqlite','blender',
    'git','elevenlabs','cplusplus','notion','playwright','openai','github','opencode'];
  const cols = phone ? 1 : 2, width = phone ? 516 : 540;
  const wrap = items => items.reduce((rows,item)=>{
    const next = [rows.at(-1),item].filter(Boolean).join(' · ');
    if(next.length > 35) rows.push(item);
    else rows[rows.length-1] = next;
    return rows;
  },['']);
  let body='', rail='', y=22;
  for(let i=0;i<skills.length;i+=cols){
    const row = skills.slice(i,i+cols);
    const height = 83 + 31*Math.max(...row.map(g=>wrap(g.items).length));
    const middle = y+height/2, axis=phone?30:600;
    rail+=trace('M'+axis+' '+y+'v'+(height+16))+spark(axis,middle,i);
    row.forEach(({title,items},j)=>{
      const icon=readFileSync(new URL('../site/public/marks/'+marks[i+j]+'.svg',import.meta.url)).toString('base64');
      const glyph=`<image x="22" y="17" width="35" height="35" style="filter:brightness(0) invert(.88)" xlink:href="data:image/svg+xml;base64,${icon}"/>`;
      const x=phone?60:(j?636:24);
      rail+=path('M'+axis+' '+middle+'H'+(j||phone?x:x+width),brass);
      body+=group(x,y,rect(0,0,width,height,16,'url(#wine)',line)+glyph+
        text(72,44,title.length>26?26:29,title)+
        wrap(items).map((line,k)=>mono(22,83+31*k,21,line)).join(''));
    });
    y+=height+16;
  }
  save('tech-constellation','Skills & Technologies',y+8,rail+body);
}
for(phone of [false,true]){
  W=phone?600:1200;
  toolkit();
}
