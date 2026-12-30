import './profile-scenes.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {renderConceptIcon, CONCEPT_PATHS} from './concepts.mjs';
import {frame,signal,dust,group,scene,text,label,ink,soft,rose} from './bordeaux.mjs';

const {slugs,files}=JSON.parse(readFileSync(new URL('./profile-marks.json',import.meta.url)));
const inventory=JSON.parse(readFileSync(new URL('../site/src/data/skills.json',import.meta.url)));
import {toolkit} from './toolkit.mjs';
const groups=toolkit(inventory);

function mark(name,size){
  const slug=slugs[name];
  if(!slug)return '';
  const back=['JavaFX','GitHub','MariaDB','Framer','MCP','OpenCode','ChatGPT','ElevenLabs','Astro','NotebookLM'].includes(name);
  const inset=back?4:0;
  return (back?`<rect width="${size}" height="${size}" rx="8" fill="#F3ECEE"/>`:'')+
    `<image x="${inset}" y="${inset}" width="${size-inset*2}" height="${size-inset*2}" xlink:href="${files[slug]}"/>`;
}

for(const mobile of [false,true]){
  const w=mobile?600:1200, box=mobile?552:566, pad=24, size=mobile?38:32, iconGap=12, colGap=mobile?16:18;
  const colW=(box-pad*2-colGap)/2;
  const columns=mobile?[24]:[24,24];
  const body=groups.map(([title,names,note],index)=>{
    const col=mobile?0:[0,1,1,0,1,0,1,0,1,1,0][index];
    const rows=Math.ceil(names.length/2);
    const headerH=mobile?88:78;
    const stride=mobile?68:56;
    const h=headerH+stride*rows+(note?40:14);
    const labelOffset=size+iconGap;
    const maxChars=mobile?13:17;
    const fontSize=mobile?22:20;
    const lineStep=mobile?25:22;
    let content=frame(0,0,box,h,index*1.29)+dust(box,h,9)+
      text(pad,mobile?49:44,mobile?34:31,title)+
      signal(`M${pad} ${mobile?66:59}H${box-pad}`,index*.67,4);
    names.forEach((name,i)=>{
      const cellCol=i%2, cellRow=Math.floor(i/2);
      const cellX=pad+cellCol*(colW+colGap);
      const cellY=headerH+cellRow*stride;
      const words=name.split(' ');
      let lines=[name];
      if(name==='Adobe Premiere Pro') lines=['Adobe','Premiere Pro'];
      else if(name==='Adobe After Effects') lines=['Adobe','After Effects'];
      else if(name==='Adobe Lightroom') lines=['Adobe','Lightroom'];
      else if(name==='Adobe Photoshop') lines=['Adobe','Photoshop'];
      else if(name==='Google AI Studio') lines=['Google','AI Studio'];
      else if(name==='Google Workspace') lines=['Google','Workspace'];
      else if(name==='Chrome DevTools') lines=['Chrome','DevTools'];
      else if(name==='Offline-first architecture') lines=['Offline-first','architecture'];
      else if(name==='Multi-model routing') lines=['Multi-model','routing'];
      else if(name==='Relational schemas') lines=['Relational','schemas'];
      else if(name==='Regression testing') lines=['Regression','testing'];
      else if(name.length>maxChars&&words.length>1){
        lines=[words.slice(0,-1).join(' '),words.at(-1)];
      }
      const centerY=size/2+fontSize*0.34;
      const labels=lines.map((s,j)=>text(labelOffset,centerY+(j-(lines.length-1)/2)*lineStep,fontSize,s,'body',ink)).join('');
      const icon=slugs[name]?mark(name,size):renderConceptIcon(name,size);
      content+=group(cellX,cellY,icon+labels);
    });
    if(note)content+=text(pad,h-20,mobile?21:19,note,'body',soft);
    const result=group(24+586*col,columns[col],content);
    columns[col]+=h+18;
    return result;
  }).join('');
  writeFileSync(new URL('../assets/tech-constellation'+(mobile?'-mobile':'')+'.svg',import.meta.url),
    scene(w,Math.max(...columns)+6,'Skills and technologies · Projects, coursework and exploration',body,'tc-bg'));
}

const portfolioMark = `<g>
  <rect x="0" y="0" width="48" height="48" rx="12" fill="#16050B" stroke="#D45B72" stroke-width="1.8"/>
  <rect x="2.6" y="2.6" width="42.8" height="42.8" rx="9.4" fill="none" stroke="#8E1F36" stroke-opacity=".55" stroke-width="1"/>
  <path d="M10 14C7.7 14 7 15.6 7 18V21.2C7 22.8 6.1 23.6 4.8 24C6.1 24.4 7 25.2 7 26.8V30C7 32.4 7.7 34 10 34" fill="none" stroke="#D45B72" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M38 14C40.3 14 41 15.6 41 18V21.2C41 22.8 41.9 23.6 43.2 24C41.9 24.4 41 25.2 41 26.8V30C41 32.4 40.3 34 38 34" fill="none" stroke="#D45B72" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M12.6 31V17H15.2L18.6 24.3L22 17H24.6V31H22.2V22.1L19.5 27.9H17.7L15 22.1V31H12.6Z" fill="#FFFFFF"/>
  <path d="M26.6 17H35.4V19.6H32.3V31H29.7V19.6H26.6V17Z" fill="#FFFFFF"/>
</g>`;

for (const [id,name,value,width,phase,path] of [
  ['gmail','Gmail','07md.taha07@gmail.com',426,0],
  ['instagram','Instagram','@__taha88__',336,0.98],
  ['portfolio','Portfolio','View work',316,1.95,'__mt__'],
  ['resume','Résumé','Read or print',336,2.93,'M9 3H30L40 14V45H9ZM30 4V15H39M17 24H32M17 31H32M17 38H25']
]){
  const icon=path==='__mt__'
    ? portfolioMark
    : path
      ? `<path d="${path}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" fill="none"/>`
      : mark(name,48);
  const valueSize=id==='gmail'?25:28;
  const body=group(22,32,icon)+label(88,40,name.toUpperCase(),20)+text(88,81,valueSize,value,'body');
  let svg=scene(width,112,name+' · '+value,body,'m2-bg',true,phase,0);
  // Clip glow ellipses to rounded corners and animate numeric stroke-dashoffset via SMIL so all browsers & Camo stagger cleanly.
  const trail=[180,148,116,83,54,30,15,6].map((arc,i)=>{
    const tail=arc-180;
    const stroke=['#5E1225','#8E1F36','#8E1F36','#B8334E','#B8334E','#D45B72','#F3ECEE','#FFFFFF'][i];
    return `<rect x="2" y="2" width="${width-4}" height="108" rx="21" fill="none" stroke-linecap="round" pathLength="1000" stroke="${stroke}" stroke-opacity="${(0.24+i*0.08).toFixed(2)}" stroke-width="${(1.6+i*0.15).toFixed(2)}" stroke-dasharray="${arc} ${1000-arc}" stroke-dashoffset="${tail}"><animate attributeName="stroke-dashoffset" from="${tail}" to="${tail-1000}" dur="3.9s" begin="-${phase}s" repeatCount="indefinite"/></rect>`;
  }).join('');
  svg=svg.replace('</defs>',`<clipPath id="c-clip"><rect width="${width}" height="112" rx="22"/></clipPath></defs>`)
    .replace(`<rect width="${width}" height="112" rx="22" fill="url(#m2-bg)"/>`,`<g clip-path="url(#c-clip)"><rect width="${width}" height="112" rx="22" fill="url(#m2-bg)"/>`)
    .replace(new RegExp(`<rect x="2" y="2" width="${width-4}" height="108" rx="21" fill="none" stroke="#8E1F36"[\\s\\S]*?</g>`),`</g><rect x="2" y="2" width="${width-4}" height="108" rx="21" fill="none" stroke="#8E1F36" stroke-opacity=".58" stroke-width="1.6"/><g class="moving">${trail}</g>`);
  writeFileSync(new URL('../assets/connect-'+id+'.svg',import.meta.url),svg);
}
