// The rooftop city the paper plane threads: seeded buildings, rings, thermals.
import { mulberry, RING_KINDS } from './config.js';

export function makeWorld(seed = 7){
  const rnd = mulberry(seed);
  const buildings = [];
  for (let d = 120; d < 26000; d += 90 + rnd()*70){
    for (const side of [-1, 1]){
      if (rnd() < 0.16) continue;                       // a gap in the street canyon
      const lane = side * (205 + rnd()*240);
      buildings.push({
        dist: d + rnd()*40, lane,
        width: 90 + rnd()*110, depth: 70 + rnd()*60,
        height: 55 + rnd()*150, tone: rnd(),
        antenna: rnd() < 0.3, beacon: rnd() < 0.4,
      });
    }
    if (d > 900 && rnd() < 0.34){                        // a tower standing in the flight path
      buildings.push({ dist:d+30, lane:(rnd()*2-1)*120, width:64+rnd()*50,
        depth:60, height:80+rnd()*120, tone:rnd(), antenna:true, beacon:true, tower:true });
    }
  }
  const rings = [];
  let rd = 520;
  for (let i = 0; i < 90; i++){
    const kind = i % 3;
    const base = { dist: rd, kind, taken:false, missed:false };
    if (kind === 0) Object.assign(base, { lane:(rnd()*2-1)*60,  alt: 70 + rnd()*40 });   // low: dive to it
    if (kind === 1) Object.assign(base, { lane:(rnd()*2-1)*170, alt: 190 + rnd()*70 }); // far & high: float
    if (kind === 2) Object.assign(base, { lane:(rnd()*2-1)*150, alt: 110 + rnd()*90 }); // offset slot: snap-turn
    rings.push(base);
    rd += 430 + rnd()*260;
  }
  const thermals = [];
  for (let d = 800; d < 24000; d += 1500 + rnd()*900)
    thermals.push({ dist:d, lane:(rnd()*2-1)*160, strength: 14 + rnd()*10 });
  const stars = Array.from({length:130},()=>({ x:rnd(), y:rnd()*0.42, r:0.6+rnd()*1.6, tw:rnd()*6.28 }));
  const clouds = Array.from({length:26},()=>({ x:rnd(), y:0.06+rnd()*0.34, s:0.5+rnd()*1.3, drift:0.4+rnd() }));
  return { buildings, rings, thermals, stars, clouds };
}

export function nextRing(world, dist){
  return world.rings.find(r => !r.taken && !r.missed && r.dist > dist - 30) || null;
}
export function ringSpec(ring){ return RING_KINDS[ring.kind]; }
