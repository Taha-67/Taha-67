import {readFileSync, writeFileSync} from 'node:fs';
import {text,label,ink,white,rose,soft,dust,signal,group,dot,frame,beacon,scene} from './bordeaux.mjs';

const art = file=>readFileSync(new URL('../site/public/art/'+file,import.meta.url)).toString('base64');
const image=(x,y,w,h,file)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="data:image/${file.endsWith('svg')?'svg+xml':'webp'};base64,${art(file)}"/>`;
const role='Software Developer & Creative Technologist';
const portrait=art('mt.webp');

for (const mobile of [false,true]){
  const w=mobile?600:1200, mid=w/2;
  const save=(file,title,h,body,bg,outer)=>writeFileSync(
    new URL('../assets/'+file+(mobile?'-mobile':'')+'.svg',import.meta.url),
    scene(w,h,title,body,bg,outer));
  const center=(y,size,value,cls='serif',color=white)=>text(mid,y,size,value,cls,color,'middle');
  const orbit=(radius,seconds,reverse)=>`<circle r="${radius}" fill="none" stroke="#D45B72" stroke-opacity=".44" stroke-width="1.5"/>
    <g style="animation:spin ${seconds}s linear infinite ${reverse?'reverse':''}">
      <circle r="${radius}" fill="none" stroke="#F3ECEE" stroke-width="2" stroke-dasharray="62 ${2*Math.PI*radius-62}"/>
      ${beacon(radius,0)}${dot(-radius,0,4,rose)}</g>`;
  const tags=[['Java',-151,-122],['PHP',146,-128],['DaVinci Resolve',0,195],['Flutter',180,73]];
  const nodes=tags.map(([name,x,y],i)=>{
    const width=name.length*(mobile?14:12)+46;
    return group(x,y,`<g style="animation:float ${2.3+i*.35}s ease-in-out -${i}s infinite alternate">
      <rect x="${-width/2}" y="-20" width="${width}" height="40" rx="20" stroke="#8E1F36" fill="#0B0407"/>
      ${dot(17-width/2,0,4,rose)}${label(7,7,name,mobile?23:19,ink,'middle')}</g>`);
  }).join('');
  const link=mobile?'M405 612C598 590 544 432 419 361':'M335 300C452 350 578 217 660 242S736 285 810 276';
  const name=mobile?center(555,83,'Mohammed')+center(648,98,'Taha','italic',rose)+
    center(708,34,'Software Developer')+center(750,34,'& Creative Technologist')+
    center(810,24,'BCA · Bhawanipur Global Campus','mono',soft)+center(846,23,'Third Year','mono',soft):
    label(60,76,'GITHUB   /   TAHA-67',19,ink)+text(54,203,109,'Mohammed')+
    text(52,323,130,'Taha','italic',rose)+text(60,409,34,role)+
    label(62,464,'BCA · Bhawanipur Global Campus · Third Year',21,soft);
  save('hero-mt','Mohammed Taha — '+role,mobile?894:526,
    signal(link,.2,2.45)+signal(link,1.43,2.45)+
    group(mobile?300:916,mobile?248:254,orbit(194,15,false)+orbit(161,10,true)+
      '<clipPath id="portrait"><circle r="139"/></clipPath>'+
      `<image x="-139" y="-139" width="278" height="278" clip-path="url(#portrait)" xlink:href="data:image/webp;base64,${portrait}"/>`+
      '<circle r="140" stroke="#D45B72" stroke-opacity=".7" fill="none"/>'+nodes)+name,'h-bg');

  const headings=[
    ['ABOUT','Hello, I\'m ','Taha.'],['PROJECTS','Selected ','projects.'],['ACTIVITY','A year ','of code.'],
    ['TOOLKIT','Skills & ','Technologies'],['BACKGROUND','Education & ','Experience'],['CONNECT',"Let's work ",'together.']
  ];
  headings.forEach(([tag,first,last],i)=>{
    const closing=i===5, h=closing&&mobile?274:mobile?162:164;
    const size=closing?mobile?80:98:mobile?[62,57,61,53,47][i]:74;
    const left=mobile?24:44;
    const words=closing&&mobile?text(left,129,size,first)+text(left,204,86,last,'italic',rose):
      `<text x="${left}" y="${h-44}" class="serif" font-size="${size}" fill="#FFFFFF">${first.replace('&','&amp;')}<tspan class="italic" fill="#D45B72">${last}</tspan></text>`;
    save('title-0'+(i+1),first+last,h,label(left,39,'0'+(i+1)+'   /   '+tag,mobile?21:18,ink)+words+
      signal(`M${left} ${h-15}H${w-left}`,i*.49,3.1),closing?'h-bg':'ft-bg',false);
  });

  function panel(x,y,width,height,i,body){
    return group(x,y,frame(0,0,width,height,1.29*i+.5)+dust(width,height,7)+body);
  }
  const intro=mobile?['I build desktop and web software.','GymStack helps gym staff work','offline. ThreadHub keeps replies','connected in long discussions.']:
    ['I build desktop and web software.','GymStack helps gym staff work offline.','ThreadHub keeps replies connected','in long discussions.'];
  save('about-intro','Development, creative work and open source',mobile?716:386,
    panel(26,26,mobile?548:620,mobile?251:334,0,
      label(26,46,'01   /   DEVELOPMENT',21,rose)+intro.map((s,i)=>text(26,(mobile?96:102)+i*42,mobile?29:27,s,'body',ink)).join('')+
      (mobile?'':signal('M28 284H585',1,3.2)))+
    panel(mobile?26:668,mobile?300:26,mobile?548:506,mobile?184:157,1,
      label(24,42,'02   /   CREATIVE WORK',20,rose)+text(24,88,27,'I edit video in DaVinci Resolve','body',ink)+text(24,125,27,'and photos in Adobe Lightroom.','body',ink))+
    panel(mobile?26:668,mobile?506:203,mobile?548:506,mobile?184:157,2,
      label(24,42,'03   /   OPEN SOURCE',20,rose)+text(24,88,27,'I contributed detailed muscle','body',ink)+text(24,125,27,'tracking to GymMane.','body',ink)));

  const path=mobile?'M39 97V494':'M196 42H1004';
  const milestones=[['STUDY','BCA · Third Year','Bhawanipur Global Campus'],['INDEPENDENT WORK','GymStack & ThreadHub','Desktop and web development'],['OPEN SOURCE','GymMane v2.9.0','Issue #442 · Merged PR #590']];
  save('education','Education and experience',mobile?600:264,signal(path,1.2,2.7)+
    milestones.map(([tag,name,note],i)=>beacon(mobile?39:196+i*404,mobile?97+i*198:42)+
      panel(mobile?76:22+i*389,mobile?22+i*198:78,mobile?500:376,mobile?164:160,i,
        label(18,39,tag,mobile?21:17,rose)+text(18,93,mobile?39:33,name)+text(18,133,mobile?24:21,note,'body',soft))).join(''));
  const rule=mobile?151:158;
  save('footer-mt','Mohammed Taha · '+role,mobile?298:269,
    center(111,mobile?65:92,'Mohammed Taha','italic')+
    signal(`M${mid} ${rule}H40`,0,2.6)+signal(`M${mid} ${rule}H${w-40}`,0,2.6)+
    dot(mid,rule,29,'url(#pulse)')+beacon(mid,rule)+
    (mobile?center(215,28,'Software Developer','body',ink)+center(250,28,'& Creative Technologist','body',ink):
      center(218,27,role,'body',ink)),'ft-bg',false);
}
