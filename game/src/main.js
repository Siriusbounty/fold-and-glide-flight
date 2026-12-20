// FOLD & GLIDE — a paper plane that refolds itself mid-flight.
// DART dives, GLIDER floats, STUNT turns on a wingtip; every ring asks for one.
import { makeWorld } from './world.js';
import { newFlight, setForm, stepFlight } from './physics.js';
import { drawScene } from './render.js';
import { drawHud, drawTitle, drawEnd } from './hud.js';
import { makeInput } from './input.js';
import { playEvent, toggleMute } from './audio.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
let world = makeWorld(7);
let flight = newFlight();
const say = (text, color)=>{ flight.message = text; flight.messageColor = color; flight.messageT = 2.6; };

function launch(){
  if (flight.mode === 'flying') return;
  world = makeWorld(7 + Math.floor(Math.random()*1000));
  flight = newFlight(); flight.mode = 'flying';
  say('GLIDER FOLD — press 1 DART · 2 GLIDER · 3 STUNT', '#7bf1d3');
}
const input = makeInput(canvas, {
  fold: i => setForm(flight, i, say),
  launch,
  press: ()=>{ if (flight.mode !== 'flying') launch(); },
  tap: ()=>{ if (flight.mode === 'flying') setForm(flight, (flight.form+1)%3, say); },
  mute: ()=> say(toggleMute() ? 'SOUND OFF' : 'SOUND ON', '#ffffff'),
});

// Deterministic staged frames for the entry screenshots (?shot=...): the real
// renderer and HUD, posed mid-flight in each fold so the silhouettes read.
function stageShot(name){
  world = makeWorld(7);
  flight = newFlight(); flight.mode = 'flying';
  const poses = {
    glider:{ form:1, dist:900,  lane:-30, alt:225, speed:63,  bank:-0.28, pitch:0.10,
             score:1840, ringsHit:3, combo:3, heading:352 },
    dart:  { form:0, dist:2350, lane:24,  alt:128, speed:141, bank:0.22,  pitch:-0.34,
             score:3920, ringsHit:6, combo:4, heading:14 },
    stunt: { form:2, dist:3900, lane:-88, alt:168, speed:92,  bank:0.88,  pitch:0.05,
             score:6180, ringsHit:9, combo:5, heading:327 },
  };
  if (name === 'title'){ flight.mode = 'title'; Object.assign(flight, poses.glider); }
  else if (name === 'end'){
    Object.assign(flight, poses.glider, { mode:'landed', alt:6, speed:52, score:9240, ringsHit:14, bestCombo:6, dist:12400 });
  } else Object.assign(flight, poses[name] || poses.glider);
  flight.morph = 1; flight.morphFrom = flight.form;
  for (let i=0;i<70;i++)                               // a believable trail behind the plane
    flight.trail.push({ lane: flight.lane + Math.sin(i*0.16)*36*(i/70),
                        alt: flight.alt + i*0.55, dist: flight.dist - i*9 });
  const ring = world.rings.find(r => r.dist > flight.dist + 240);
  if (ring){ ring.dist = flight.dist + 400; ring.lane = flight.lane + 55; ring.alt = flight.alt + 16;
             ring.kind = flight.form; ring.taken = false; ring.missed = false; }
  say(name === 'dart' ? 'DIVE GATE IN DART FOLD +1200 ×4'
    : name === 'stunt' ? 'SLOT AHEAD — STUNT TURNS ON A WINGTIP'
    : 'LONG REACH IN GLIDER FOLD +750 ×3', '#ffffff');
}
const shot = new URLSearchParams(location.search).get('shot');
if (shot) stageShot(shot);

let last = performance.now();
function frame(now){
  const dt = Math.min(0.05, (now-last)/1000); last = now;
  if (!shot){
    if (flight.mode === 'title'){ flight.dist += dt*40; flight.alt = 215 + Math.sin(now*0.0006)*14; }
    stepFlight(flight, world, input, dt, say);
    for (const ev of flight.events.splice(0)) playEvent(ev);
  }
  drawScene(ctx, flight, world, now/1000);
  if (flight.mode === 'flying' || shot) drawHud(ctx, flight, world);
  if (flight.mode === 'title') drawTitle(ctx, flight);
  if (flight.mode === 'landed' || flight.mode === 'crashed') drawEnd(ctx, flight);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
