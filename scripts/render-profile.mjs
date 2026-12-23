import './profile-scenes.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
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
  const w=mobile?600:1200, box=mobile?552:566, size=mobile?44:34;
  const columns=mobile?[24]:[24,24];
  const body=groups.map(([title,names,note],index)=>{
    const col=mobile?0:[0,1,1,0,1,0,1,0,1,1,0][index];
    const rows=Math.ceil(names.length/2);
    const stride=mobile?76:55;
    const h=(mobile?88:77)+stride*rows+(note?38:0);
    let content=frame(0,0,box,h,index*1.29)+dust(box,h,9)+
      text(23,mobile?49:43,mobile?36:33,title)+
      signal(`M24 ${mobile?66:58}H${box-24}`,index*.67,4);
    let start=0;
    for(let row=0;row<rows;row++){
      const count=Math.ceil((names.length-start)/(rows-row));
      const pitch=(box-36)/count;
      names.slice(start,start+count).forEach((name,i)=>{
        const offset=slugs[name]?size+12:0;
        const words=name.split(' '),max=(pitch-offset-16)/(mobile?13:11);
        const lines=name.length>max&&words.length>1?[words.slice(0,-1).join(' '),words.at(-1)]:[name];
        if(name==='Adobe Premiere Pro')lines.splice(0,lines.length,'Adobe','Premiere Pro');
        if(name==='Adobe After Effects')lines.splice(0,lines.length,'Adobe','After Effects');
        if(name==='Google AI Studio')lines.splice(0,lines.length,'Google','AI Studio');
        const labels=lines.map((s,j)=>text(offset,size/2+8+(j-(lines.length-1)/2)*(mobile?28:23),mobile?25:22,s,'body',ink)).join('');
        content+=group(23+pitch*i,(mobile?85:75)+row*stride,mark(name,size)+labels);
      });
      start+=count;
    }
    if(note)content+=text(24,h-24,mobile?23:22,note,'body',soft);
    const result=group(24+586*col,columns[col],content);
    columns[col]+=h+18;
    return result;
  }).join('');
  writeFileSync(new URL('../assets/tech-constellation'+(mobile?'-mobile':'')+'.svg',import.meta.url),
    scene(w,Math.max(...columns)+6,'Skills and technologies · Projects, coursework and exploration',body,'tc-bg'));
}

for (const [id,name,value,width,path] of [
  ['gmail','Gmail','07md.taha07@gmail.com',494],
  ['github','GitHub','Taha-67',292],
  ['instagram','Instagram','@__taha88__',330],
  ['portfolio','Portfolio','View work',286,'M4 6H44V40H4ZM4 16H44M11 11h1M17 11h1M13 24h22M13 31h13'],
  ['resume','Résumé','Read or print',322,'M9 3H30L40 14V45H9ZM30 4V15H39M17 24H32M17 31H32M17 38H25']
]){
  const icon=path?`<path d="${path}" stroke="${ink}" stroke-width="2.6" stroke-linejoin="round" fill="none"/>`:mark(name,48);
  const body=group(22,32,icon)+label(90,40,name.toUpperCase(),20)+text(90,81,29,value,'body');
  writeFileSync(new URL('../assets/connect-'+id+'.svg',import.meta.url),scene(width,112,name+' · '+value,body));
}
