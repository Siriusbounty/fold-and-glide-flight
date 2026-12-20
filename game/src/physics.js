// Flight model: energy is everything. Height buys speed, speed buys turns,
// and the fold you are wearing decides the exchange rate.
import { FORMS, clamp, lerp } from './config.js';
import { ringSpec } from './world.js';

export function newFlight(){
  return {
    mode:'title',            // title | flying | crashed | landed
    form:1, morph:1, morphFrom:1,
    dist:0, lane:0, alt:210, speed:64, heading:358, bank:0, pitch:-0.04,
    vy:0, score:0, ringsHit:0, combo:1, bestCombo:1, integrity:100,
    time:0, message:'', messageT:0, shake:0, trail:[], events:[],
  };
}

export function setForm(f, idx, say){
  if (idx === f.form || f.mode !== 'flying') return;
  f.morphFrom = f.form; f.form = idx; f.morph = 0;
  f.speed *= 0.94;                                   // refolding mid-air costs a little speed
  say(`${FORMS[idx].name} FOLD — ${FORMS[idx].blurb}`, FORMS[idx].color);
  f.events.push('fold');
}

export function stepFlight(f, world, input, dt, say){
  if (f.mode !== 'flying') return;
  const spec = FORMS[f.form];
  f.time += dt;
  f.morph = Math.min(1, f.morph + dt*2.6);

  // Steering: bank first, heading follows, lane drifts with the bank.
  const turnIn = (input.right?1:0) - (input.left?1:0);
  const authority = spec.turn * clamp(f.speed/70, 0.45, 1.35);
  f.bank = lerp(f.bank, turnIn * 0.95, Math.min(1, dt*5));
  f.heading = (f.heading + f.bank * authority * 34 * dt + 360) % 360;
  f.lane += f.bank * authority * f.speed * 0.62 * dt;
  f.lane = clamp(f.lane, -330, 330);
  if (Math.abs(f.lane) >= 329) f.integrity -= dt*4;   // scraping the canyon wall frays the paper

  // Pitch trades height for speed and back; each fold sinks at its own rate.
  const pitchIn = (input.up?1:0) - (input.down?1:0) + (input.hold?0.7:0);
  f.pitch = lerp(f.pitch, clamp(pitchIn, -1, 1) * 0.5, Math.min(1, dt*4));
  const stall = f.speed < 34;
  let lift = f.pitch * spec.climb * f.speed * 0.34 - spec.sink;
  if (stall) lift -= 16;                              // too slow: the nose drops, paper or not
  for (const th of world.thermals)                    // rising air over sun-warmed roofs
    if (Math.abs(th.dist - f.dist) < 90 && Math.abs(th.lane - f.lane) < 80)
      lift += th.strength * (f.form === 1 ? 1.5 : 0.7);
  f.vy = lerp(f.vy, lift, Math.min(1, dt*2.2));
  f.alt += f.vy * dt;

  // Speed settles toward the fold's cruise, fed by dives, taxed by climbs and hard turns.
  const target = spec.cruise - f.pitch*46 - Math.abs(f.bank)*spec.drag*60;
  f.speed = clamp(lerp(f.speed, target, Math.min(1, dt*0.55)), 18, 175);
  f.dist += f.speed * dt * 2.6;
  f.score += f.speed * dt * 0.35;

  f.trail.push({ lane:f.lane, alt:f.alt, dist:f.dist });
  if (f.trail.length > 90) f.trail.shift();

  // Rings: crossing the plane of the ring inside its radius scores,
  // and threading it in its own fold pays the combo.
  for (const ring of world.rings){
    if (ring.taken || ring.missed || ring.dist > f.dist) continue;
    if (ring.dist < f.dist - 60){ ring.missed = true; continue; }
    const spec2 = ringSpec(ring);
    const dLane = f.lane - ring.lane, dAlt = f.alt - ring.alt;
    if (Math.hypot(dLane, dAlt) <= spec2.radius + 14){
      ring.taken = true; f.ringsHit++;
      const matched = spec2.form === f.form;
      f.combo = matched ? Math.min(8, f.combo + 1) : 1;
      f.bestCombo = Math.max(f.bestCombo, f.combo);
      const pts = spec2.points * f.combo;
      f.score += pts;
      f.integrity = Math.min(100, f.integrity + 4);
      say(matched ? `${spec2.label} IN ${spec.name} FOLD  +${pts}  ×${f.combo}`
                  : `${spec2.label} +${pts} — wrong fold, combo lost`, spec2.color);
      f.events.push(matched ? 'ringMatch' : 'ring');
    } else {
      ring.missed = true; f.combo = 1;
      say(`${spec2.label} MISSED — it wanted ${FORMS[spec2.form].name}`, '#ffb3a7');
      f.events.push('miss');
    }
  }

  // Rooftops and towers are solid; the street ends the flight.
  for (const b of world.buildings){
    if (Math.abs(b.dist - f.dist) > 34) continue;
    if (Math.abs(b.lane - f.lane) < b.width/2 && f.alt < b.height + 6){
      f.integrity -= 46; f.shake = 1; f.alt = b.height + 26; f.vy = 12; f.speed *= 0.72;
      say('CLIPPED A ROOFTOP — paper torn', '#ff8a7a'); f.events.push('hit');
      b.dist -= 400;                                  // do not re-hit the same roof next frame
    }
  }
  if (f.alt <= 4){
    f.mode = f.speed < 78 && Math.abs(f.bank) < 0.35 ? 'landed' : 'crashed';
    f.alt = 4; f.events.push(f.mode);
  }
  if (f.integrity <= 0){ f.mode = 'crashed'; f.events.push('crashed'); }
  f.shake = Math.max(0, f.shake - dt*2.4);
  if (f.messageT > 0) f.messageT -= dt;
}
