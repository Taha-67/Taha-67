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
  .shine{animation:sheen 8s ease-in-out infinite}
  .flow{stroke-dasharray:15 560;opacity:.9;animation:flow 6s linear infinite}
  .glint{animation:glint 4s ease-in-out infinite alternate}
  .trace{opacity:.7;stroke-dasharray:65 3400;animation:trace 19s linear infinite}
  .ember{animation:rise 10s linear infinite}
  .orbit{animation:turn 36s linear infinite}
  .orbit.reverse{animation-duration:54s;animation-direction:reverse}
  @keyframes turn{to{transform:rotate(360deg)}}
  .orb{animation:drift 16s ease-in-out infinite alternate}
  .scan{animation:scan 13s ease-in-out infinite}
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

function hero() {
  const s=phone?260:328, x=phone?170:794, y=phone?48:76;
  const portraitPanel = group(x,y,`
    <defs><clipPath id="portrait"><rect width="${s}" height="${s}" rx="${s/2}"/></clipPath></defs>
    ${group(s/2,s/2,[0,1].map(i=>{
      const r=s/2+(i?37:17);
      return `<g class="orbit${i?' reverse':''}"><circle r="${r}" fill="none" stroke="#ccb191" stroke-opacity="${i ? .25 : .5}"/>${dot(r,0,3,brass)}${dot(-r,0,2,linen)}</g>`;
    }).join('')+`<circle r="${s/2+5}" fill="#140c10" stroke="url(#edge)" stroke-width="2"/>`)}
    <image width="${s}" height="${s}" clip-path="url(#portrait)" xlink:href="data:image/webp;base64,${portrait}"/>`);
  const role='Software Developer & Creative Technologist';
  const type = phone ?
    center(414,77,'Mohammed')+sheen(300,516,91,'Taha','middle')+
    center(574,33,'Software Developer')+center(614,33,'& Creative Technologist')+
    center(677,23,'BCA · THIRD YEAR',linen,'mono')+center(714,24,'Bhawanipur Global Campus',soft) :
    mono(58,73,18,'GITHUB  /  TAHA-67',linen)+
    text(52,174,104,'Mohammed')+sheen(54,305,120,'Taha')+
    text(58,366,32,role)+mono(60,418,19,'BCA · Bhawanipur Global Campus · Third Year',soft);
  save('hero-mt','Mohammed Taha — '+role,phone?758:480,type+portraitPanel,true);
}

function heading(i,a,b) {
  const n='0'+i, h=phone?124:112;
  const label = n+' '+a+b;
  const size=phone?45:46;
  const t = a? `<text x="26" y="${h-32}" font-size="${size}" fill="#f4efe6">${esc(a)}<tspan class="italic" fill="#d3bda1">${esc(b)}</tspan></text>` : '';
  const accent = a ? t+t.replace('fill="#f4efe6"','class="shine" fill="none"').replace('#d3bda1','url(#sweep)') : sheen(26,h-32,size,b);
  const rule = path(`M26 ${h-16}H${W-26}`,'url(#rule)',2,'class="draw"')+
    dot(28,h-16,9,'url(#spark)','class="pulse"');
  save('title-'+n,label,h,mono(28,phone?36:31,phone?20:16,n,brass)+accent+rule);
}

function about(){
  const w=phone?560:696;
  const rows=[
    ['whoami','Mohammed Taha · Taha-67'],
    ['cat education.txt','BCA · Bhawanipur Global Campus','Third Year'],
    ['ls ./shipped','GymStack   ThreadHub'],
    ['ls ./contributions','GymMane · PR #590','Optional muscle tracking'],
  ];
  let y=phone?108:88;
  const terminal=rect(0,0,w,phone?542:412,18,'#190d10',line)+
    path('M0 55H'+w,line)+[brass,'#764039',edge].map((c,i)=>dot(26+22*i,28,7,c)).join('')+
    mono(w-24,36,phone?21:17,'taha@portfolio  ~',soft,'end')+
    rows.map(([cmd,...output],i)=>{
      const size=phone?25:21;
      let row=mono(26,y,size,'$',linen)+mono(56,y,size,cmd);
      const parts=phone?output:[output.join(i===1?' · ':' ')];
      for(const part of parts) row+=mono(26,y+=phone?37:34,phone?24:19,part,soft);
      y+=phone?53:48;
      return row;
    }).join('')+rect(26,phone?498:374,13,20,1,brass,'none','class="cursor"');
  const cards=[
    ['Primary Languages','Java · PHP · Dart','Desktop, web and mobile'],
    ['Creative Media','Photography & video','Lightroom · DaVinci Resolve'],
    ['Engineering Focus','Offline data & reply trees','SQLite · Nested discussions']
  ].map(([label,name,desc],i)=>{
    const width=phone?560:430,h=phone?152:128;
    return group(phone?20:744,phone?582+i*166:24+i*142,
      rect(0,0,width,h,16,'url(#wine)',line)+spark(27,27,i)+
      mono(48,34,phone?21:16,label.toUpperCase(),linen)+
      text(24,phone?84:75,phone?37:30,name)+
      text(24,h-22,phone?25:22,desc,soft));
  }).join('');
  save('about-intro','About Mohammed Taha',phone?1086:460,group(phone?20:24,24,terminal)+cards);
}

// Component diagrams use a common coordinate space on both layouts.
function workspace(){
  const node=(x,label,icon)=>group(x,84,
    rect(0,0,142,146,14,'#190d10',line)+group(71,54,icon)+mono(71,120,19,label,ivory,'middle'));
  return trace('M160 146H362')+
    node(14,'JavaFX',rect(-30,-21,60,39,4,'none',linen,'stroke-width="3"')+path('M0 18V29M-16 29H16M-22 -12H12M-22 -2H-6',brass,3))+
    node(189,'Key',path('M-16 -2V-14A16 16 0 0 1 16 -14V-2',linen,3)+rect(-24,-2,48,35,7,'#35171d',brass,'stroke-width="3"')+dot(0,14,4))+
    node(364,'SQLite',path('M-27 -19V20C-27 34 27 34 27 20V-19M-27 -19C-27 -33 27 -33 27 -19S-27 -5 -27 -19M-27 0C-27 14 27 14 27 0',linen,3))+
    spark(172,146)+spark(348,146,2)+mono(260,280,20,'Encrypted local workspace',soft,'middle');
}
function tree(){
  const entries=[[37,69,'Discussion'],[85,132,'Removed comment'],[132,195,'Reply still visible'],[85,258,'Sibling reply']];
  return trace('M52 94V251Q52 269 70 269H86M52 127Q52 145 70 145H86M100 156V188Q100 207 120 207H132')+
    entries.map(([x,y,s],i)=>rect(x,y-10,481-x,48,10,i===1?'#190d10':'#30141b',i===1?line:edge,i===1?'stroke-dasharray="6 6"':'')+
      spark(x+19,y+14,i)+text(x+39,y+22,24,s,i===1?soft:ivory)).join('');
}
function upstream(){
  return trace('M52 109H462M122 109C200 109 147 60 226 60H318Q368 60 368 109')+
    [[60,109,'#442'],[270,60,'#590'],[446,109,'v2.9.0']].map(([x,y,label],i)=>
      dot(x,y,10,card,'stroke="#d3bda1" stroke-width="2"')+spark(x,y,i)+mono(x,y+41,21,label,ivory,'middle')).join('')+
    path('M24 174H496',line)+
    [[133,'154','targets'],[386,'419','defaults']].map(([x,n,label])=>text(x,229,48,n,linen,'','middle')+mono(x,260,20,label,soft,'middle')).join('');
}
function project(name,version,role,description,stack,caption,diagram) {
  const d = rect(0,0,520,316,18,'url(#wine)',line)+mono(26,36,18,caption,linen)+diagram();
  const body=mono(0,0,phone?21:17,role,brass)+text(0,80,phone?66:68,name)+
    mono(520,74,phone?23:21,version,linen,'end')+
    lines(0,137,phone?28:27,38,description)+path('M0 249H520',line)+
    mono(0,291,phone?22:20,stack,ivory);
  save('project-'+name.toLowerCase(),name+' '+version+' — '+role,phone?740:402,
    group(40,phone?54:58,body)+group(phone?40:638,phone?390:43,d));
}

const skills=[
  ['Programming Languages','Java · PHP · Dart','TypeScript · Python','M-11 -10L-21 0L-11 10M11 -10L21 0L11 10M4 -16L-4 16'],
  ['Web Development','HTML · CSS · JavaScript','Astro · Node.js','M-20 -15H20V15H-20ZM-20 -6H20M-14 -11H-9'],
  ['Software Development','JavaFX · Flutter','Maven','M0 -20L22 -8L0 4L-22 -8ZM-22 0L0 12L22 0M-22 8L0 20L22 8'],
  ['Databases','SQLite · MariaDB','SQL','M-18 -12V12C-18 22 18 22 18 12V-12M-18 -12C-18 -22 18 -22 18 -12S-18 -2 -18 -12M-18 0C-18 10 18 10 18 0'],
  ['Design & Creative Software','Lightroom','DaVinci Resolve','M-18 17L-13 3L8 -18L18 -8L-3 13ZM2 -12L12 -2M-13 3L-3 13'],
  ['AI & Automation','Codex · Antigravity','MCP','M0 -21Q2 -2 20 0Q2 2 0 21Q-2 2 -20 0Q-2 -2 0 -21Z'],
  ['Development Tools','Git · GitHub · GitHub Actions','VS Code · Playwright','M-10 -13V14M-10 7C-10 -5 11 6 11 -12M-15 -17H-5V-8H-15ZM6 -17H16V-8H6ZM-15 10H-5V19H-15Z'],
  ['Computer Science','OOP · Data structures','','M-7 -18H7V-5H-7ZM0 -5V3M-15 9V3H15V9M-21 9H-9V20H-21ZM9 9H21V20H9Z']
];
function toolkit(){
  const step=phone?162:164;
  const panels=skills.map(([label,a,b,icon],i)=>{
    const x=phone?66:(i%2?674:28), y=26+step*(phone?i:Math.floor(i/2));
    const slug=['java','javascript','flutter','sqlite','lightroom','mcp','git'][i];
    const glyph=slug ? `<image x="20" y="23" width="44" height="44" style="filter:brightness(0) invert(.88)" xlink:href="data:image/svg+xml;base64,${readFileSync(new URL('../site/public/marks/'+slug+'.svg',import.meta.url)).toString('base64')}"/>` : group(42,45,path(icon,linen,2.3));
    return group(x,y,rect(0,0,phone?508:498,142,18,'url(#wine)',line)+glyph+
      text(82,49,phone?29:28,label)+
      mono(82,b?88:97,phone?23:22,a,soft)+mono(82,119,phone?23:22,b,soft));
  }).join('');
  const network=phone?trace('M30 97V1231')+skills.map((_,i)=>path('M30 '+(97+step*i)+'h36',brass)+spark(30,97+step*i,i)).join(''):
    trace('M600 97V589')+[0,1,2,3].map(i=>group(600,97+step*i,
      trace('M-74 0H74')+spark(0,0,i)+dot(-74,0,4,brass)+dot(74,0,4,brass))).join('')+
      group(600,343,rect(-45,-39,90,78,22,'#30141b',brass)+text(0,12,35,'MT',ivory,'italic','middle'));
  save('tech-constellation','Skills & Technologies',phone?1328:686,network+panels);
}
function education(){
  const rows=[
    ['Study','BCA · Third Year','Bhawanipur Global Campus'],
    ['Independent development','GymStack & ThreadHub','Desktop and web applications'],
    ['Open source','GymMane','Issue #442 · Merged PR #590']
  ];
  save('education','Education & Experience',phone?558:252,
    trace(phone?'M44 46V398':'M55 51H843')+
    rows.map(([label,name,detail],i)=>group(phone?44:55+394*i,phone?46+176*i:51,
      spark(0,0,i)+mono(phone?24:0,phone?7:38,phone?22:17,label.toUpperCase(),linen)+
      text(phone?24:0,phone?73:96,phone?42:32,name)+
      text(phone?24:0,phone?117:143,phone?27:24,detail,soft))).join(''));
}

for(phone of [false,true]){
  W=phone?600:1200;
  hero();
  heading(1,'','About');
  heading(2,'','Projects');
  heading(3,'','Activity');
  heading(4,'Skills & ','Technologies');
  heading(5,'Education & ','Experience');
  heading(6,'','Connect');
  about();
  project('GymStack','v2.0.0','01  /  DESKTOP',
    ['Gym staff can renew memberships','and record fees offline. Each gym keeps','its records in a local workspace.'],
    'Java · JavaFX · SQLite','OFFLINE WRITE PATH',workspace);
  project('ThreadHub','v2.0.0','02  /  WEB',
    ['Forum replies stay in context.','If a moderator removes a comment,','the rest of the branch stays readable.'],
    'PHP 8.3 · PDO · MariaDB · JavaScript','NESTED REPLIES',tree);
  project('GymMane','v2.9.0','03  /  UPSTREAM CONTRIBUTION',
    ['I added optional muscle tags without','changing past workout totals. Device','sync and TalkBack remain unverified.'],
    'PR tests · 1,502 passed / 6 skipped','ISSUE  /  MERGED PR  /  RELEASE',upstream);
  toolkit();
  education();
  save('footer-mt','Mohammed Taha — Software Developer & Creative Technologist',phone?258:220,
    sheen(W/2,phone?105:103,phone?60:68,'Mohammed Taha','middle')+
    (phone?center(164,29,'Software Developer',soft)+center(201,29,'& Creative Technologist',soft):
      center(158,21,'Software Developer & Creative Technologist',soft,'mono')),true);
}
