import {text,label,ink,dust,signal,group,frame,beacon} from './bordeaux.mjs';

// Schematic walkthroughs, separate from the product screenshots.
export function workflow(gym, mobile) {
  const headers=gym?['Membership renewal','Offline workspace']:['Command search','Branching replies'];
  const rows=gym?[
    [['Find member','Members'],['Renew plan','Membership'],['Record fee','Payment']],
    [['JavaFX','Desktop'],['SQLite','Local data'],['Encrypted files','Native only']]
  ]:[
    [['#topic','Topics'],['@handle','Members'],['C++','Discussions']],
    [['Discussion','Open'],['Removed reply','Moderated'],['Child reply','Still visible']]
  ];
  function panel(k){
    let s=frame(0,0,540,288,0,'url(#m2-bg)',18,false)+text(26,51,36,headers[k])+
      label(514,46,gym?(k?'LOCAL':'DESKTOP'):(k?'THREAD':'CTRL + K'),19,ink,'end');
    s+=`<path d="M28 73H512" stroke="#8E1F36" stroke-width="1.6" stroke-opacity=".75" fill="none"/>`;
    const line=!gym&&k?'M43 112V156Q43 172 59 172H73V216Q73 232 89 232H103':'M43 112V232';
    s+=`<path d="${line}" stroke="#8E1F36" stroke-width="1.8" stroke-opacity=".85" fill="none"/>`;
    rows[k].forEach(([name,detail],i)=>{
      const y=112+i*60,x=!gym&&k?43+30*i:43;
      const delay=-(6-i-k*3)*1.6;
      s+=`<g class="moving" style="animation:step 9.6s ease-in-out ${delay}s infinite">
        <rect x="${x-19}" y="${y-24}" width="${534-x}" height="50" rx="10" fill="#5E1225" fill-opacity=".55"/></g>`+
        `<circle cx="${x}" cy="${y}" r="4.5" fill="#F3ECEE" stroke="#8E1F36" stroke-width="2"/>`+
        text(x+24,y+10,27,name,'body',ink)+label(502,y+8,detail,20,undefined,'end');
    });
    return group(mobile?30:k?629:31,mobile?k?335:0:0,s);
  }
  return `<style>@keyframes step{0%,17%,100%{opacity:0}3%,13%{opacity:.85}}</style>`+
    signal(mobile?'M300 288V335':'M571 144H629',.6,2.2)+panel(0)+panel(1);
}
