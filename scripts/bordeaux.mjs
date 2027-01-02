// ThreadHub docs/readme: original hero, module, constellation and footer paint servers.
// Geometry, timing and responsive compositions belong to this profile.
export const paints = `<radialGradient id="h-bg" cx="72%" cy="34%" r="82%">
      <stop offset="0" stop-color="#220811"/>
      <stop offset=".52" stop-color="#0C0407"/>
      <stop offset="1" stop-color="#020102"/>
    </radialGradient>
<radialGradient id="h-glow-a" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#8E1F36" stop-opacity=".68"/>
      <stop offset="1" stop-color="#3A0B17" stop-opacity="0"/>
    </radialGradient>
<radialGradient id="h-glow-b" cx="50%" cy="50%" r="50%">
      <stop offset="0" stop-color="#B8334E" stop-opacity=".26"/>
      <stop offset="1" stop-color="#8E1F36" stop-opacity="0"/>
    </radialGradient>
<linearGradient id="h-trace" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#FFFFFF"/>
      <stop offset=".35" stop-color="#D45B72"/>
      <stop offset=".75" stop-color="#8E1F36"/>
      <stop offset="1" stop-color="#8E1F36" stop-opacity="0"/>
    </linearGradient>
<filter id="h-bloom" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3.2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
<linearGradient id="ft-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#050203"/><stop offset="1" stop-color="#14060B"/>
    </linearGradient>
<radialGradient id="ft-glow" cx="50%" cy="100%" r="72%">
      <stop offset="0" stop-color="#8E1F36" stop-opacity=".65"/><stop offset="1" stop-color="#3A0B17" stop-opacity="0"/>
    </radialGradient>
<linearGradient id="m2-bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#12050A"/><stop offset=".55" stop-color="#070305"/><stop offset="1" stop-color="#020102"/>
    </linearGradient>
<radialGradient id="m2-glow" cx="82%" cy="28%" r="58%">
      <stop offset="0" stop-color="#8E1F36" stop-opacity=".52"/><stop offset="1" stop-color="#3A0B17" stop-opacity="0"/>
    </radialGradient>
<linearGradient id="tc-bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#12050A"/><stop offset="1" stop-color="#040203"/>
    </linearGradient>
<radialGradient id="pulse"><stop stop-color="#FFFFFF"/><stop offset=".25" stop-color="#D45B72"/><stop offset="1" stop-color="#8E1F36" stop-opacity="0"/></radialGradient>`;

export const white='#FFFFFF', ink='#F3ECEE', rose='#D45B72', soft='#B9ADB1';
export const esc = s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const text=(x,y,size,s,cls='serif',color=white,align='start')=>
  `<text x="${x}" y="${y}" class="${cls}" text-anchor="${align}" font-size="${size}" fill="${color}">${esc(s)}</text>`;
export const label=(x,y,s,size=18,color=soft,align)=>text(x,y,size,s,'mono',color,align);
export const group=(x,y,body)=>`<g transform="translate(${x} ${y})">${body}</g>`;
export const dot=(x,y,r,color=white)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${color}"/>`;
export const beacon=(x,y)=>dot(x,y,16,'url(#pulse)')+dot(x,y,4);

// Normalize to the rounded perimeter using SMIL so all browsers and GitHub Camo animate smoothly.
export function frame(x,y,w,h,phase=0,fill='url(#m2-bg)',r=18,animated=true){
  const box=`x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"`;
  const speed=w>900||h>650?5.8:3.9;
  const lag=Number(phase).toFixed(2);
  return `<rect ${box} fill="${fill}" stroke="#8E1F36" stroke-opacity=".58" stroke-width="1.6"/>`+
    (animated?`<g class="moving">
      ${[180,148,116,83,54,30,15,6].map((arc,i)=>{
        const tail=arc-180;
        const stroke=['#5E1225','#8E1F36','#8E1F36','#B8334E','#B8334E','#D45B72','#F3ECEE','#FFFFFF'][i];
        return `<rect ${box} fill="none" stroke-linecap="round" pathLength="1000" stroke="${stroke}" stroke-opacity="${(.24+i*.08).toFixed(2)}" stroke-width="${(1.6+i*.15).toFixed(2)}" stroke-dasharray="${arc} ${1000-arc}" stroke-dashoffset="${tail}"><animate attributeName="stroke-dashoffset" from="${tail}" to="${tail-1000}" dur="${speed}s" begin="-${lag}s" repeatCount="indefinite"/></rect>`;
      }).join('')}
    </g>`:'');
}
export function signal(d,delay=0,seconds=2.9){
  return `<path d="${d}" stroke="#8E1F36" stroke-width="2" fill="none"/>
    <g class="moving"><g>${beacon(0,0)}<animateMotion path="${d}" dur="${seconds}s" begin="-${Number(delay).toFixed(2)}s" repeatCount="indefinite"/></g></g>`;
}
export function dust(w,h,n=27){
  return '<g class="moving">'+Array.from({length:n},(_,i)=>{
    const x=12+(i*379+19)%(w-24),y=12+(i*i*179+i*89+23)%(h-24);
    return `<g opacity="${[.42,.75,.96,.55][i%4]}"><circle cx="${x}" cy="${y}" r="${1+i%4*.46}" fill="white" style="--dx:${i%2?-26:39}px;--dy:-${31+i%4*16}px;animation:drift ${2.8+i%5*.53}s ease-in-out -${i*.87}s infinite"/></g>`;
  }).join('')+'</g>';
}
export const style=`<style>
.serif,.italic{font-family:Georgia,"Iowan Old Style","Palatino Linotype","Times New Roman",serif;letter-spacing:-.035em}
.italic{font-style:italic}
.body{font-family:"Space Grotesk",Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif}
.mono{font-family:"JetBrains Mono",ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.035em}
.trace{fill:none;stroke-linecap:round}
@media(prefers-color-scheme:light){.editorial text{fill:#220811}.editorial .italic{fill:#8E1F36}}
@keyframes drift{0%,100%{opacity:0}43%,68%{opacity:1}100%{transform:translate(var(--dx),var(--dy))}}
@keyframes glow{to{transform:translate(-70px,34px);opacity:.52}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes float{to{transform:translate(12px,-11px)}}
@keyframes stage{0%,26%{opacity:1}34%,97%{opacity:.12}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}.moving{display:none}}
</style>`;
export function scene(w,h,title,body,bg='m2-bg',outer=true,phase,dustCount){
  const end=bg==='ft-bg',hero=bg==='h-bg', editorial=bg==='clear';
  const count=dustCount ?? (hero?51:end?42:outer?26:0);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="${editorial?'editorial':'art'}" role="img" aria-labelledby="title">
<title id="title">${esc(title)}</title><defs>${paints}</defs>${style}
${editorial?'':`<rect width="${w}" height="${h}" rx="${outer?22:0}" fill="url(#${bg})"/>
<ellipse cx="${end?w/2:w*.63}" cy="${end?h*.61:h*.38}" rx="${w*.78}" ry="${h*1.05}" opacity=".72" fill="url(#${end?'ft-glow':hero?'h-glow-a':'m2-glow'})" style="animation:glow 6s ease-in-out infinite alternate"/>
<ellipse cx="16%" cy="78%" rx="65%" ry="94%" fill="url(#h-glow-b)" opacity=".52"/>`}
${hero?`<ellipse cx="15%" cy="75%" rx="42%" ry="52%" fill="url(#h-glow-b)" style="animation:glow 4.7s ease-in-out infinite alternate-reverse"/>`:''}
${count?dust(w,h,count):''}
${body}
${outer?frame(2,2,w-4,h-4,phase??(title.length%13)*.31,'none',21):''}
</svg>\n`;
}
