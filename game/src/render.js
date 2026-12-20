// Chase-view renderer: a paper plane over a dusk rooftop canyon.
// Everything is drawn from the flight state — no images, no network.
import { W, H, FORMS, CITY, clamp, lerp } from './config.js';
import { ringSpec, nextRing } from './world.js';

const VX = W/2, VY = 428;                       // vanishing point
export function project(f, lane, alt, dz){
  const s = 540 / (540 + Math.max(0, dz));
  return { x: VX + (lane - f.lane) * s * 1.6, y: VY + (f.alt - alt) * s * 1.6, s };
}
const hash = n => { const x = Math.sin(n*127.1)*43758.5453; return x - Math.floor(x); };

function sky(ctx, f, world, t){
  const g = ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#24104d'); g.addColorStop(0.34,'#5b2a72');
  g.addColorStop(0.55,'#c94f6d'); g.addColorStop(0.68,'#ff9e5e'); g.addColorStop(1,'#2a1745');
  ctx.fillStyle = g; ctx.fillRect(0,0,W,H);
  for (const st of world.stars){                // first stars over the rooftops
    ctx.globalAlpha = 0.35 + 0.5*Math.abs(Math.sin(t*0.7 + st.tw));
    ctx.fillStyle = '#fff4e0';
    ctx.beginPath(); ctx.arc(st.x*W, st.y*H, st.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const sun = ctx.createRadialGradient(VX-300,392,10,VX-300,392,210);
  sun.addColorStop(0,'rgba(255,214,140,0.95)'); sun.addColorStop(0.25,'rgba(255,160,90,0.55)');
  sun.addColorStop(1,'rgba(255,140,80,0)');
  ctx.fillStyle = sun; ctx.fillRect(VX-530,160,460,460);
  ctx.fillStyle = '#ffe3a3';
  ctx.beginPath(); ctx.arc(VX-300,392,44,0,6.29); ctx.fill();
  ctx.fillStyle = 'rgba(91,42,114,0.85)';       // ridge line behind the city
  ctx.beginPath(); ctx.moveTo(0,VY+6);
  for (let x=0;x<=W;x+=64) ctx.lineTo(x, VY-38-Math.abs(Math.sin(x*0.011+2))*86-hash(x)*22);
  ctx.lineTo(W,VY+6); ctx.closePath(); ctx.fill();
  for (const c of world.clouds){                // dusk clouds, slow parallax
    const cx = ((c.x + t*0.002*c.drift - f.lane*0.00012) % 1.15) * W - 60;
    const cy = c.y*H, s = c.s;
    ctx.fillStyle = 'rgba(255,183,165,0.17)';
    for (const [ox,oy,r] of [[0,0,46],[42,8,34],[-44,10,30],[12,-14,30]]){
      ctx.beginPath(); ctx.ellipse(cx+ox*s, cy+oy*s, r*s, r*0.36*s, 0, 0, 6.29); ctx.fill();
    }
  }
}

function building(ctx, f, b, t){
  const dz = b.dist - f.dist;
  const tl = project(f, b.lane-b.width/2, b.height, dz);
  const tr = project(f, b.lane+b.width/2, b.height, dz);
  const bl = project(f, b.lane-b.width/2, 0, dz);
  const br = project(f, b.lane+b.width/2, 0, dz);
  const back = project(f, b.lane, b.height, dz + b.depth);
  const roofLift = (tl.y - back.y) * 0.9;
  ctx.fillStyle = b.tone > 0.5 ? CITY.wallA : CITY.wallB;
  ctx.fillRect(tl.x, tl.y, tr.x-tl.x, bl.y-tl.y);
  ctx.fillStyle = b.tone > 0.5 ? CITY.roofA : CITY.roofB;   // roof slab toward the vanishing point
  ctx.beginPath();
  ctx.moveTo(tl.x,tl.y); ctx.lineTo(tr.x,tr.y);
  ctx.lineTo(lerp(tr.x,VX,0.16), tr.y-roofLift); ctx.lineTo(lerp(tl.x,VX,0.16), tl.y-roofLift);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,190,130,0.35)'; ctx.lineWidth = Math.max(1, 2*tl.s);
  ctx.beginPath(); ctx.moveTo(tl.x,tl.y); ctx.lineTo(tr.x,tr.y); ctx.stroke();
  const cols = Math.max(2, Math.floor((tr.x-tl.x)/26)), rows = Math.max(2, Math.floor((bl.y-tl.y)/30));
  if (tl.s > 0.16) for (let i=0;i<cols;i++) for (let j=0;j<rows;j++){
    if (hash(b.dist + i*17 + j*131) < 0.22) continue;
    ctx.fillStyle = hash(b.dist+i+j*7) > 0.25 ? CITY.window : '#9ad7ff';
    ctx.globalAlpha = 0.55 + hash(i*3+j)*0.45;
    const wx = tl.x + (i+0.5)*(tr.x-tl.x)/cols, wy = tl.y + (j+0.5)*(bl.y-tl.y)/rows;
    ctx.fillRect(wx-3*tl.s, wy-4*tl.s, 6*tl.s, 8*tl.s);
  }
  ctx.globalAlpha = 1;
  if (b.antenna){
    const ax = (tl.x+tr.x)/2;
    ctx.strokeStyle = '#120a26'; ctx.lineWidth = Math.max(1,3*tl.s);
    ctx.beginPath(); ctx.moveTo(ax,tl.y-roofLift*0.4); ctx.lineTo(ax,tl.y-46*tl.s); ctx.stroke();
    if (b.beacon && Math.sin(t*3+b.dist) > 0){
      ctx.fillStyle = '#ff5a5a'; ctx.beginPath();
      ctx.arc(ax, tl.y-48*tl.s, Math.max(1.6,4*tl.s), 0, 6.29); ctx.fill();
    }
  }
}

function ring(ctx, f, r, t, isNext){
  const dz = r.dist - f.dist; if (dz < -40 || dz > 3000) return;
  const spec = ringSpec(r), p = project(f, r.lane, r.alt, dz);
  const rx = Math.max(3, spec.radius * p.s * 1.6), ry = rx * 0.92;
  const matched = spec.form === f.form;
  ctx.save();
  ctx.shadowColor = spec.color; ctx.shadowBlur = isNext ? 26 : 10;
  ctx.strokeStyle = spec.color; ctx.lineWidth = Math.max(2, 9*p.s);
  ctx.globalAlpha = r.taken ? 0.25 : 0.95;
  ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, 6.29); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = Math.max(1, 2.5*p.s);
  ctx.setLineDash([10*p.s+3, 8*p.s+3]); ctx.lineDashOffset = -t*40;
  ctx.beginPath(); ctx.ellipse(p.x, p.y, rx*0.88, ry*0.88, 0, 0, 6.29); ctx.stroke();
  ctx.setLineDash([]);
  if (isNext && dz > 60){                        // name the fold it wants, while there is time
    ctx.globalAlpha = 1; ctx.textAlign = 'center';
    ctx.font = `800 ${clamp(30*p.s+9,13,30)}px system-ui, sans-serif`;
    ctx.fillStyle = matched ? '#eafff5' : spec.color;
    ctx.fillText(`${spec.label} · ${FORMS[spec.form].name}`, p.x, p.y - ry - 14);
    ctx.font = `700 ${clamp(20*p.s+8,11,19)}px system-ui, sans-serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText(matched ? 'fold matches — combo pays' : `press ${spec.form+1} to refold`, p.x, p.y + ry + 24);
  }
  ctx.restore();
}

function thermal(ctx, f, th, t){
  const dz = th.dist - f.dist; if (dz < 0 || dz > 2200) return;
  const p = project(f, th.lane, 0, dz), top = project(f, th.lane, 300, dz);
  ctx.save(); ctx.strokeStyle = 'rgba(123,241,211,0.35)'; ctx.lineWidth = Math.max(1,3*p.s);
  for (let i=0;i<3;i++){
    ctx.beginPath();
    for (let k=0;k<=20;k++){
      const u = k/20, y = lerp(p.y, top.y, u);
      const x = p.x + Math.sin(u*9 + t*2.4 + i*2.1) * 34*p.s*(1-u*0.4);
      k ? ctx.lineTo(x,y) : ctx.moveTo(x,y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// The aircraft: one sheet of paper, three silhouettes, morphing between them.
export function paperPlane(ctx, f, t){
  const a = FORMS[f.morphFrom], b = FORMS[f.form], m = f.morph;
  const wing = lerp(a.wing, b.wing, m), sweep = lerp(a.sweep, b.sweep, m);
  const flap = Math.sin(m*Math.PI) * 0.35;       // wings fold through the morph
  const cx = VX, cy = 478 - f.pitch*46 + Math.sin(t*2.1)*3;
  const S = 108;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(f.bank*0.62);
  // wingtips, nose, tail — a dart is a needle, a glider is a wing, a stunt is a claw
  const nose = [0, -S*0.62], tailL = [-S*0.20, S*0.52], tailR = [S*0.20, S*0.52];
  const tipL = [-S*wing, S*(0.30 - sweep*0.42) - flap*S*0.4];
  const tipR = [ S*wing, S*(0.30 - sweep*0.42) - flap*S*0.4];
  const keel = [0, S*0.30];
  const poly = (pts, fill)=>{ ctx.fillStyle = fill; ctx.beginPath();
    pts.forEach(([x,y],i)=> i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath(); ctx.fill(); };
  poly([nose, tipL, tailL], '#f4f1ff');           // left wing, lit
  poly([nose, tailR, tipR], '#cfc8ee');           // right wing, shaded
  poly([nose, tailL, keel], '#ffffff');           // fuselage fold
  poly([nose, keel, tailR], '#e3def7');
  poly([tailL, tailR, keel], b.color);            // tail stripe wears the fold's colour
  ctx.strokeStyle = 'rgba(70,50,120,0.55)'; ctx.lineWidth = 2;
  for (const [x,y] of [tipL, tipR, tailL, tailR]){
    ctx.beginPath(); ctx.moveTo(nose[0], nose[1]); ctx.lineTo(x,y); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0,-S*0.62); ctx.lineTo(0,S*0.52); ctx.stroke();
  ctx.fillStyle = b.color;
  ctx.beginPath(); ctx.arc(0,-S*0.10,7,0,6.29); ctx.fill();   // lit instrument dot on the spine
  ctx.restore();
  return { cx, cy };
}

export function drawScene(ctx, f, world, t){
  ctx.save();
  if (f.shake > 0) ctx.translate((hash(t*60)-0.5)*16*f.shake, (hash(t*47)-0.5)*12*f.shake);
  sky(ctx, f, world, t);
  // street canyon floor
  const g = ctx.createLinearGradient(0,VY,0,H);
  g.addColorStop(0,'#3a2260'); g.addColorStop(1,'#140b2c');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(VX-90,VY); ctx.lineTo(VX+90,VY); ctx.lineTo(W,H);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,210,140,0.5)'; ctx.lineWidth = 2;
  for (let i=0;i<14;i++){                          // streetlights streaming past = speed you can feel
    const dz = ((i*180 - (f.dist % 180) + 2520) % 2520);
    for (const side of [-1,1]){
      const p = project(f, side*150, 0, dz);
      ctx.fillStyle = '#ffd98a'; ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(1,4.5*p.s), 0, 6.29); ctx.fill();
    }
  }
  const ahead = world.buildings.filter(b => b.dist > f.dist-80 && b.dist < f.dist+2800)
    .sort((x,y)=>y.dist-x.dist);
  for (const th of world.thermals) thermal(ctx, f, th, t);
  const nxt = nextRing(world, f.dist);
  for (const r of [...world.rings].reverse()) ring(ctx, f, r, t, r === nxt);
  for (const b of ahead) building(ctx, f, b, t);
  // flight trail: where the paper has been
  ctx.save(); ctx.lineCap = 'round';
  for (let i=1;i<f.trail.length;i++){
    const p0 = f.trail[i-1], p1 = f.trail[i];
    const a = project(f, p0.lane, p0.alt, f.dist-p0.dist);
    const c = project(f, p1.lane, p1.alt, f.dist-p1.dist);
    ctx.strokeStyle = `rgba(255,255,255,${0.05+0.4*i/f.trail.length})`;
    ctx.lineWidth = 1 + 3*i/f.trail.length;
    ctx.beginPath(); ctx.moveTo(a.x,a.y+34); ctx.lineTo(c.x,c.y+34); ctx.stroke();
  }
  ctx.restore();
  paperPlane(ctx, f, t);
  ctx.restore();
}
