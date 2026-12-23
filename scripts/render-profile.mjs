import './profile-scenes.mjs';
import {readFileSync,writeFileSync} from 'node:fs';
import {frame,signal,dust,group,scene,text,label,ink,soft,rose} from './bordeaux.mjs';

const {slugs,files}=JSON.parse(readFileSync(new URL('./profile-marks.json',import.meta.url)));
const inventory=JSON.parse(readFileSync(new URL('../site/src/data/skills.json',import.meta.url)));
const items=i=>inventory[i].items;
const groups=[
  ['Programming languages',items(0),'Coursework: Python, C and C++'],
  ['Web development',items(2)],
  ['Software & databases',[...items(4),...items(6)]],
  ['Development & testing',[...items(8),...items(12)]],
  ['Video & photography',[...items(1),...items(3)]],
  ['UI/UX, motion & 3D',[...items(5),...items(7)]],
  ['Creative AI',items(9),'Exploring video, voice and media tools'],
  ['AI & automation',[...items(13),...items(15)]],
  ['Productivity & collaboration',items(11)],
  ['Computer science',items(10)],
  ['Open-source collaboration',items(14),'GymMane · Issue #442 and PR #590']
];

function mark(name,size){
  const slug=slugs[name];
  if(!slug)return '';
  const back=['JavaFX','GitHub','MariaDB','Framer','MCP','OpenCode','ChatGPT','ElevenLabs','Astro','NotebookLM'].includes(name);
  const inset=back?4:0;
  return (back?`<rect width="${size}" height="${size}" rx="8" fill="#F3ECEE"/>`:'')+
    `<image x="${inset}" y="${inset}" width="${size-inset*2}" height="${size-inset*2}" xlink:href="${files[slug]}"/>`;
}

for(const mobile of [false,true]){
  const w=mobile?600:1200, box=w-48, size=mobile?42:38;
  let y=30;
  const body=groups.map(([title,names,note],index)=>{
    const rows=Math.ceil(names.length/(mobile?2:4));
    const stride=mobile?85:72;
    const h=90+stride*rows+(note?46:0);
    let content=frame(0,0,box,h,index*1.29)+dust(box,h,7)+
      text(24,52,mobile?36:40,title)+
      signal(`M24 72H${box-24}`,index*.67,4);
    let start=0;
    for(let row=0;row<rows;row++){
      const count=Math.ceil((names.length-start)/(rows-row));
      const pitch=(box-36)/count;
      names.slice(start,start+count).forEach((name,i)=>{
        const offset=slugs[name]?size+12:0;
        const words=name.split(' '),max=(pitch-offset-16)/(mobile?13:12);
        const lines=name.length>max&&words.length>1?[words.slice(0,-1).join(' '),words.at(-1)]:[name];
        if(mobile&&name==='Adobe Premiere Pro')lines.splice(0,lines.length,'Adobe','Premiere Pro');
        if(mobile&&name==='Adobe After Effects')lines.splice(0,lines.length,'Adobe','After Effects');
        if(mobile&&name==='Google AI Studio')lines.splice(0,lines.length,'Google','AI Studio');
        const labels=lines.map((s,j)=>text(offset,size/2+8+(j-(lines.length-1)/2)*28,mobile?24:23,s,'body',ink)).join('');
        content+=group(23+pitch*i,94+row*stride,mark(name,size)+labels);
      });
      start+=count;
    }
    if(note)content+=text(24,h-24,mobile?23:22,note,'body',soft);
    const result=group(24,y,content);
    y+=h+18;
    return result;
  }).join('');
  writeFileSync(new URL('../assets/tech-constellation'+(mobile?'-mobile':'')+'.svg',import.meta.url),
    scene(w,y+12,'Skills and technologies · Toolkit and coursework',body,'tc-bg'));
}
