export const SEASONS = [
  { name: 'VƯỜN XUÂN TRÊN MÂY', poem: 'Để những khởi đầu nở hoa.', accent: '#d8adc2', leaf: [219, 151, 180], earth: [106, 156, 141], sky: [160, 193, 181], note: 220 },
  { name: 'MỘT GIẤC MỘNG MÙA HẠ', poem: 'Giữ một chút nắng trong tim.', accent: '#b9d998', leaf: [153, 199, 133], earth: [113, 167, 146], sky: [177, 211, 161], note: 246.94 },
  { name: 'LÁ THƯ TỪ MÙA THU', poem: 'Buông nhẹ, để lòng thảnh thơi.', accent: '#e3ba80', leaf: [226, 155, 91], earth: [154, 145, 110], sky: [218, 192, 155], note: 196 },
  { name: 'KHI THẾ GIỚI NGỦ YÊN', poem: 'Trong tĩnh lặng, vẫn có điều diệu kỳ.', accent: '#b8d4e6', leaf: [189, 218, 230], earth: [125, 159, 173], sky: [177, 203, 227], note: 174.61 },
];

export function randomSource(seed = 819) {
  return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

export function project(point, yaw, width, height) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const x = point.x * c + point.z * s;
  const z = point.z * c - point.x * s;
  const perspective = 7.8 / (7.8 + z);
  const scale = Math.min(width / 6.5, height / 5.7);
  return { x: width * .5 + x * scale * perspective, y: height * .50 + (-point.y * .97 + z * .24) * scale * perspective, depth: z, scale: perspective };
}

export function createWorld(seed = 819) {
  const random = randomSource(seed), points = [], stars = [];
  const add = (x,y,z,kind,shade = .6 + random() * .4) => points.push({x,y,z,kind,shade,phase:random()*Math.PI*2});
  // Elliptical island, a visible carpet of moss over a pointed rocky underside.
  for(let i=0;i<6200;i++) {
    const a=random()*Math.PI*2, r=Math.sqrt(random()), x=Math.cos(a)*r*2, z=Math.sin(a)*r*1.22;
    const y=-.42 + Math.sin(x*3+z*2)*.055 + random()*.045;
    add(x,y,z,'grass',.45+random()*.5);
  }
  for(let i=0;i<4600;i++) {
    const a=random()*Math.PI*2, v=random(), r=Math.pow(1-v,.7)*(1+.06*Math.sin(a*7+v*20));
    add(Math.cos(a)*r*1.98,-.48-v*1.18,Math.sin(a)*r*1.2,'rock',.25+random()*.45+Math.cos(a)*.1);
  }
  // Tapered, curved branches, with leaves collected into separate organic crowns.
  function branch(start, end, thickness, depth) {
    const [sx,sy,sz]=start,[ex,ey,ez]=end;
    for(let i=0;i<140*thickness+35;i++) {
      const t=random(), radius=thickness*(1-t*.65), a=random()*Math.PI*2;
      add(sx+(ex-sx)*t+Math.cos(a)*radius+Math.sin(t*Math.PI)*.07,sy+(ey-sy)*t,sz+(ez-sz)*t+Math.sin(a)*radius,'bark',.55+random()*.4);
    }
    if(depth===0) {
      const radius=.42+random()*.25;
      for(let i=0;i<780;i++) {
        const a=random()*Math.PI*2, yy=random()*2-1, r=Math.cbrt(random()), rr=Math.sqrt(1-yy*yy);
        add(ex+Math.cos(a)*rr*r*radius,ey+yy*r*radius*.50,ez+Math.sin(a)*rr*r*radius*.76,'leaf',.45+random()*.55);
      }
      return;
    }
    for(let i=0;i<3;i++) {
      const a=i*Math.PI*2/3+random()*2+depth, length=.49+depth*.12;
      branch(end,[ex+Math.cos(a)*length,ey+.36+random()*.26,ez+Math.sin(a)*length*.65],thickness*.58,depth-1);
    }
  }
  branch([.05,-.43,0],[-.21,.56,.05],.16,2);
  // Tree roots spread over the island.
  for(let root=0;root<8;root++) {
    const a=root*Math.PI/4;
    for(let i=0;i<55;i++) {
      const t=i/55; add(Math.cos(a)*t*.7,-.38-t*.03,Math.sin(a)*t*.55,'bark');
    }
  }
  // A little swing: a quiet nod to the original reference.
  for(let i=0;i<62;i++) {
    const y=.8-i*.016;
    add(.55,y,.56,'rope');add(.87,y,.56,'rope');
  }
  for(let i=0;i<45;i++) add(.51+random()*.41,-.20+random()*.035,.54+random()*.12,'bark');
  for(let i=0;i<250;i++) stars.push({x:random(),y:random(),size:random(),phase:random()*Math.PI*2});
  return {points,stars};
}

export function createBurst(x,y,time,seed=1) {
  const random=randomSource(seed);
  return Array.from({length:65},()=>{const a=random()*Math.PI*2, speed=20+random()*110;return{x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed-20,born:time,life:1.2+random()*1.8,glyph:random()>.6?'+':'*'};});
}
