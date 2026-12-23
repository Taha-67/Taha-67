// The profile and website share one inventory and the same display order.
export function toolkit(inventory) {
  const items=i=>inventory[i].items;
  return [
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
}
