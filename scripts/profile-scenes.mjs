import {workflow} from './workflow.mjs';
import {readFileSync, writeFileSync} from 'node:fs';
import {text,label,ink,white,rose,soft,dust,signal,group,dot,frame,beacon,scene} from './bordeaux.mjs';

const art = file=>readFileSync(new URL('../site/public/art/'+file,import.meta.url)).toString('base64');
const image=(x,y,w,h,file)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" xlink:href="data:image/${file.endsWith('svg')?'svg+xml':'webp'};base64,${art(file)}"/>`;
const role='Software Developer & Creative Technologist';
const {slugs,files}=JSON.parse(readFileSync(new URL('./profile-marks.json',import.meta.url)));
const portrait=art('mt.webp');
const snapshot=JSON.parse(readFileSync(new URL('../site/data/contributions.json',import.meta.url)));
const yearTotal=snapshot.ranges['1Y'].contributions;

for (const mobile of [false,true]){
  const w=mobile?600:1200, mid=w/2;
  const save=(file,title,h,body,bg,outer,dustCount)=>writeFileSync(
    new URL('../assets/'+file+(mobile?'-mobile':'')+'.svg',import.meta.url),
    scene(w,h,title,body,bg,outer,undefined,dustCount));
  const center=(y,size,value,cls='serif',color=white)=>text(mid,y,size,value,cls,color,'middle');
  const orbit=(radius,seconds,reverse)=>`<circle r="${radius}" fill="none" stroke="#B8334E" stroke-opacity=".44" stroke-width="1.5"/>
    <g style="animation:spin ${seconds}s linear infinite ${reverse?'reverse':''}">
      <circle r="${radius}" fill="none" stroke="#F3ECEE" stroke-width="2" stroke-dasharray="62 ${2*Math.PI*radius-62}"/>
      ${beacon(radius,0)}${dot(-radius,0,4,rose)}</g>`;
  // Brute-forced optimal order over all 6! permutations so short pills (PHP, Java)
  // flank DaVinci Resolve, giving >=33px gap across every degree of the 360° orbit.
  const tags=[['PHP','PHP'],['TypeScript','TypeScript'],['Flutter','Flutter'],['C','C / C++'],['Python','Python'],['Java','Java'],['DaVinci Resolve','DaVinci Resolve']];
  const nodes=tags.map(([key,name],i)=>{
    const angle=i*(360/tags.length);
    const fontSize=mobile?14:14.5;
    const iconSize=20;
    const width=Math.round(name.length*fontSize*0.63+iconSize+24);
    const rad=angle*Math.PI/180, r=mobile?202:208;
    const x=Math.sin(rad)*r, y=-Math.cos(rad)*r;
    const ax=Math.sin(rad)*161, ay=-Math.cos(rad)*161;
    return `<g style="animation:spin 28s linear infinite reverse">`+
      `<path d="M${ax.toFixed(1)} ${ay.toFixed(1)}L${x.toFixed(1)} ${y.toFixed(1)}" stroke="#B8334E" stroke-width="2"/>`+
      dot(ax.toFixed(1),ay.toFixed(1),3)+
      group(x.toFixed(1),y.toFixed(1),`<g style="animation:spin 28s linear infinite">
      <rect x="${-width/2}" y="-18" width="${width}" height="36" rx="18" stroke="#8E1F36" fill="#0B0407"/>
      <image x="${10-width/2}" y="-10" width="${iconSize}" height="${iconSize}" xlink:href="${files[slugs[key]]}"/>${label(13,5,name,fontSize,ink,'middle')}</g>`)+
      `</g>`;
  }).join('');
  const link=mobile?'M406 608C580 587 565 449 407 343':'M331 300C446 354 572 182 681 235Q729 258 776 254';
  const name=mobile?center(555,83,'Mohammed')+center(648,98,'Taha','italic',ink)+
    center(708,34,'Software Developer')+center(750,34,'& Creative Technologist')+
    center(816,24,'BCA · Bhawanipur Global Campus','mono',soft):
    label(60,76,'GITHUB   /   TAHA-67',19,ink)+text(54,203,109,'Mohammed')+
    text(52,323,130,'Taha','italic',ink)+text(60,409,34,role)+
    label(62,464,'BCA · Bhawanipur Global Campus',21,soft);
  save('hero-mt','Mohammed Taha — '+role,mobile?894:526,
    signal(link,.2,2.45)+signal(link,1.43,2.45)+
    group(mobile?300:892,mobile?248:263,orbit(194,15,false)+orbit(161,10,true)+
      '<clipPath id="portrait"><circle r="139"/></clipPath>'+
      `<image x="-139" y="-139" width="278" height="278" clip-path="url(#portrait)" xlink:href="data:image/webp;base64,${portrait}"/>`+
      '<circle r="140" stroke="#D45B72" stroke-opacity=".7" fill="none"/>'+nodes)+name,'h-bg');

  const headings=[
    ['ABOUT','Hello, I\'m ','Taha.'],['PROJECTS','Projects',''],['ACTIVITY','A year ','of code.'],
    ['SKILLS','Skills & ','Technologies'],['BACKGROUND','Education & ','Experience'],['CONNECT',"Let's work ",'together.']
  ];
  headings.forEach(([tag,first,last],i)=>{
    const closing=i===5, h=closing&&mobile?274:mobile?162:164;
    const size=closing?mobile?80:98:mobile?[62,57,61,53,47][i]:74;
    const left=mobile?24:44;
    const words=closing&&mobile?text(left,129,size,first)+text(left,204,86,last,'italic',ink):
      `<text x="${left}" y="${h-44}" class="serif" font-size="${size}" fill="#FFFFFF">${first.replace('&','&amp;')}<tspan class="italic" fill="#F3ECEE">${last}</tspan></text>`;
    save('title-0'+(i+1),first+last,h,label(left,39,'0'+(i+1)+(tag?'   /   '+tag:''),mobile?21:18,ink)+words+
      signal(`M${left} ${h-15}H${w-left}`,i*.49,3.1),'clear',false);
  });

  function panel(x,y,width,height,i,body,showDust=false){
    return group(x,y,frame(0,0,width,height,1.29*i+.5)+(showDust?dust(width,height,7):'')+body);
  }
  const pillar=(x,y,width,height,i,num,title,lines,lineStep=25,fontSize=17.5)=>panel(x,y,width,height,i,
    label(22,40,num,16,rose)+
    text(58,41,mobile?26:28,title,'serif',ink)+
    lines.map((line,j)=>`<text x="58" y="${(mobile?72:72)+j*lineStep}" class="body" font-size="${fontSize}" fill="${soft}">${line}</text>`).join(''));
  const statCard=(x,y,width,height,i,heading,value,suffix='')=>panel(x,y,width,height,i,
    label(22,38,heading,mobile?13:14,soft)+
    `<text x="22" y="${mobile?94:100}" class="serif" font-size="${mobile?46:54}" fill="${ink}">${value}${suffix?`<tspan class="mono" font-size="${mobile?14:15}" fill="${soft}" dx="8">${suffix}</tspan>`:''}</text>`);
  const introDesktop=[
    'I’m Mohammed Taha, a BCA student at',
    'Bhawanipur Global Campus focused on',
    'dependable desktop and web applications.',
    'My work spans offline-first architecture,',
    'relational database design, open-source',
    'engineering, and visual post-production.'
  ];
  const introMobile=[
    'I’m Mohammed Taha, a BCA student at Bhawanipur',
    'Global Campus focused on dependable desktop',
    'and web applications. My work spans offline-first',
    'architecture, relational database design, open-',
    'source engineering, and visual post-production.'
  ];
  const p1Desktop=[
    '<tspan text-decoration="underline" text-decoration-color="#D45B72" fill="#F3ECEE">GymStack</tspan> (Java, SQLite) delivers encrypted local',
    'storage for uninterrupted offline operation. <tspan text-decoration="underline" text-decoration-color="#D45B72" fill="#F3ECEE">ThreadHub</tspan>',
    '(PHP, MariaDB) preserves nested replies after moderation.'
  ];
  const p2Desktop=[
    'Contributed optional muscle tracking to <tspan text-decoration="underline" text-decoration-color="#D45B72" fill="#F3ECEE">InlitX/GymMane</tspan>',
    '(PR #590, v2.9.0), introducing 154 selectable targets,',
    '419 reviewed defaults, and 1,502 passing regression tests.'
  ];
  const p3Desktop=[
    'Video editing and color grading in DaVinci Resolve,',
    'alongside photograph editing and color workflows',
    'in Adobe Lightroom.'
  ];
  const p1Mobile=[
    '<tspan text-decoration="underline" text-decoration-color="#D45B72" fill="#F3ECEE">GymStack</tspan> (Java, SQLite) delivers encrypted',
    'local storage for uninterrupted offline operation.',
    '<tspan text-decoration="underline" text-decoration-color="#D45B72" fill="#F3ECEE">ThreadHub</tspan> (PHP, MariaDB) preserves nested',
    'discussion replies after comment moderation.'
  ];
  const p2Mobile=[
    'Contributed optional muscle tracking to',
    '<tspan text-decoration="underline" text-decoration-color="#D45B72" fill="#F3ECEE">InlitX/GymMane</tspan> (PR #590, v2.9.0), with',
    '154 selectable targets, 419 reviewed defaults,',
    'and 1,502 passing regression tests.'
  ];
  const p3Mobile=[
    'Video editing and color grading in DaVinci',
    'Resolve, alongside photograph editing and',
    'color workflows in Adobe Lightroom.'
  ];
  const aboutBody=mobile
    ? introMobile.map((s,i)=>text(26,48+i*32,20.5,s,'body',soft)).join('')+
      statCard(26,220,267,120,0,'SHIPPED RELEASES','2','v2.0')+
      statCard(307,220,267,120,1,'YEARLY CONTRIBUTIONS',String(yearTotal))+
      pillar(26,362,548,178,2,'01','Software Engineering',p1Mobile,25,17)+
      pillar(26,554,548,178,3,'02','Open Source',p2Mobile,25,17)+
      pillar(26,746,548,154,4,'03','Creative Technology',p3Mobile,25,17)
    : introDesktop.map((s,i)=>text(34,68+i*35,21.5,s,'body',soft)).join('')+
      statCard(30,320,256,134,0,'SHIPPED RELEASES','2','v2.0')+
      statCard(302,320,256,134,1,'YEARLY CONTRIBUTIONS',String(yearTotal))+
      pillar(586,26,586,136,2,'01','Software Engineering',p1Desktop,24,17.2)+
      pillar(586,174,586,136,3,'02','Open Source',p2Desktop,24,17.2)+
      pillar(586,322,586,132,4,'03','Creative Technology',p3Desktop,24,17.2);
  save('about-intro','About Mohammed Taha — Software engineering, open source and creative technology',mobile?926:480,aboutBody,'m2-bg',true,0);

  const path=mobile?'M39 97V494':'M196 42H1004';
  const milestones=[['STUDY','BCA','Bhawanipur Global Campus'],['INDEPENDENT WORK','GymStack & ThreadHub','Desktop and web development'],['OPEN SOURCE','GymMane v2.9.0','Issue #442 · Merged PR #590']];
  save('education','Education and experience',mobile?600:264,signal(path,1.2,2.7)+
    milestones.map(([tag,name,note],i)=>beacon(mobile?39:196+i*404,mobile?97+i*198:42)+
      panel(mobile?76:22+i*389,mobile?22+i*198:78,mobile?500:376,mobile?164:160,i,
        label(18,39,tag,mobile?21:17,rose)+text(18,93,mobile?39:33,name)+text(18,133,mobile?24:21,note,'body',soft))).join(''));
  const rule=mobile?151:158;
  save('footer-mt','Mohammed Taha · '+role,mobile?312:288,
    center(111,mobile?67:96,'Mohammed Taha','italic')+
    signal(`M${mid} ${rule}H40`,0,2.6)+signal(`M${mid} ${rule}H${w-40}`,0,2.6)+
    dot(mid,rule,39,'url(#pulse)')+beacon(mid,rule)+
    (mobile?center(215,28,'Software Developer','body',ink)+center(250,28,'& Creative Technologist','body',ink):
      center(218,27,role,'body',ink)),'ft-bg',false);

  // The sequence below each capture is a diagram, separate from the unaltered UI.
  function showcase(file,name,kind,logo,words,stack,steps){
    const upstream=file==='gymmane', x=mobile?32:44;
    const start=upstream?(mobile?470:275):(mobile?762:474);
    const title=label(x,59,kind,mobile?22:19,rose)+image(x,95,62,62,logo)+
      text(x+82,151,mobile?72:79,name)+
      words.map((line,i)=>text(x,219+41*i,mobile?28:27,line,'body',ink)).join('')+
      label(x,382,stack,mobile?21:19,soft);
    const preview=upstream?'':group(mobile?30:573,mobile?410:32,
      frame(0,0,mobile?540:594,mobile?330:375,1.46)+
      image(10,10,mobile?520:574,mobile?310:355,file==='gymstack'?'gymstack-dashboard.webp':'threadhub.webp'));
    const credits=upstream?
      (mobile?'':group(581,40,frame(0,0,574,343,2.1)+
       label(32,53,'PULL REQUEST CHECKS',19,rose)+text(30,137,65,'1,502 passed')+
       label(32,181,'6 skipped',22)+signal('M32 213H538')+
       text(32,268,25,'Two-device sync, live Wear transfer','body',ink)+
       text(32,306,25,'and spoken TalkBack remain unverified.','body',ink))):'';
    if(!upstream){
      save('project-'+file,name+' · '+kind,start+(mobile?654:287),
        title+preview+group(0,start-(mobile?0:32),workflow(file==='gymstack',mobile)));
      return;
    }
    // Trace above the desktop steps so the panels never eclipse a moving pulse.
    const route=mobile?'M50 63V361':'M54 -27H1146';
    const symbols={
      gymmane:['M1 18l11 11L34 6','M6 1V35M30 2Q30 18 6 22M0 8l6-6 6 6','M18 1l5 11 12 2-9 8 2 13-10-6-10 6 2-13-9-8 12-2Z']
    };
    const flow=group(0,upstream&&!mobile?449:start,signal(route,0,3.6)+
      steps.map(([key,value],i)=>{
        const left=mobile?86:32+i*391, top=mobile?i*147:0;
        const width=mobile?484:354;
        return (mobile?signal(`M50 ${top+63}H86`,i*.5,1.6)+beacon(50,top+63):signal(`M${left+177} -27v27`,i*.72,1.3))+
          panel(left,top,width,126,i+2,
            `<rect width="${width}" height="126" rx="18" fill="#8E1F36" fill-opacity=".46" class="moving" style="animation:stage 4.8s linear -${(3-i)*1.6}s infinite"/>`+
            group(width-61,17,`<path d="${symbols[file][i]}" fill="none" stroke="#D45B72" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`)+label(21,43,key,mobile?21:17,ink)+text(21,94,mobile?37:32,value));
      }).join(''));
    const h=mobile?start+461:upstream?610:638;
    const note=upstream&&mobile?text(x,428,23,'PR tests · 1,502 passed / 6 skipped','body',soft):'';
    save('project-'+file,name+' · '+kind,h,title+preview+credits+note+flow);
  }
  showcase('gymstack','GymStack','01   /   DESKTOP     v2.0.0','gymstack-mark.svg',
    ['Gym staff can renew memberships','and record fees without a connection.','Each gym has its own encrypted','workspace on the desktop.'],
    'Java · JavaFX · SQLite');
  showcase('threadhub','ThreadHub','02   /   WEB     v2.0.0','threadhub-mark.svg',
    ['Search by topic or member, then','follow a thread of nested replies.','If a moderator removes a comment,','its replies stay in the discussion.'],
    'PHP 8.3 · PDO · MariaDB · JavaScript');
  showcase('gymmane','GymMane','03   /   UPSTREAM CONTRIBUTION','gymmane-icon.webp',
    ['I added optional muscle tags without','changing historical workout totals.','The maintainer acknowledged my','contribution in the v2.9.0 release.'],
    '154 targets · 419 reviewed defaults',[['ISSUE #442','Design accepted'],['PULL REQUEST #590','Changes merged'],['RELEASE CREDIT','GymMane v2.9.0']]);
}
