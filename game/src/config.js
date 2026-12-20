// FOLD & GLIDE tuning: three paper folds, three genuinely different aircraft.
export const W = 1280, H = 720;
export const HORIZON = 318;

// Each fold trades speed, sink, turn authority and ring affinity.
// dart:   fast, sinks hard, stiff in a turn — built for the dive gate.
// glider: slow, floats forever, wide lazy turns — built for the long reach.
// stunt:  knife-edge turns, bleeds height doing it — built for the slot.
export const FORMS = [
  { id:'dart',   name:'DART',   key:'1', color:'#ffd166', cruise:118, sink:9.5,  turn:0.55, climb:0.55, drag:0.16,
    wing:0.52, sweep:0.95, blurb:'FAST · SINKS HARD · STIFF TURN' },
  { id:'glider', name:'GLIDER', key:'2', color:'#7bf1d3', cruise:62,  sink:2.1,  turn:0.85, climb:1.0,  drag:0.05,
    wing:1.35, sweep:0.25, blurb:'SLOW · FLOATS FAR · WIDE TURN' },
  { id:'stunt',  name:'STUNT',  key:'3', color:'#ff7ab6', cruise:86,  sink:6.2,  turn:1.9,  climb:0.8,  drag:0.30,
    wing:0.85, sweep:0.55, blurb:'KNIFE TURN · BLEEDS HEIGHT' },
];

// Ring kinds: each is comfortable in one fold and awkward in the others.
export const RING_KINDS = [
  { form:0, label:'DIVE GATE',  color:'#ffd166', radius:34, points:300 },
  { form:1, label:'LONG REACH', color:'#7bf1d3', radius:46, points:250 },
  { form:2, label:'SLOT',       color:'#ff7ab6', radius:24, points:400 },
];

export const CITY = {
  roofA:'#6b4a8f', roofB:'#54397a', wallA:'#3a2766', wallB:'#2c1e52',
  window:'#ffd98a', street:'#170f31',
};
export const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
export const lerp = (a,b,t)=>a+(b-a)*t;
export function mulberry(seed){
  let s = seed>>>0;
  return ()=>{ s=(s+0x6d2b79f5)>>>0; let t=s; t=Math.imul(t^(t>>>15),t|1);
    t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; };
}
