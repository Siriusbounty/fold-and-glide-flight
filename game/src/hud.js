// Lit instruments: altitude, speed, heading, the active fold huge in frame,
// plus score, combo, paper integrity and the next ring's demand.
import { W, H, FORMS, clamp } from './config.js';
import { nextRing, ringSpec } from './world.js';

function panel(ctx, x, y, w, h, r=14){
  ctx.fillStyle = 'rgba(16,8,38,0.62)';
  ctx.strokeStyle = 'rgba(255,210,160,0.35)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.roundRect(x,y,w,h,r); ctx.fill(); ctx.stroke();
}
function gauge(ctx, x, y, label, value, unit, frac, color){
  panel(ctx, x, y, 168, 74);
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,235,210,0.75)';
  ctx.font = '700 13px system-ui, sans-serif'; ctx.fillText(label, x+16, y+24);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 34px system-ui, sans-serif';
  ctx.fillText(value, x+16, y+58);
  ctx.font = '700 14px system-ui, sans-serif'; ctx.fillStyle = color;
  ctx.fillText(unit, x+16+ctx.measureText(value).width+34, y+58);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(x+16, y+64, 136, 5);
  ctx.fillStyle = color; ctx.fillRect(x+16, y+64, 136*clamp(frac,0,1), 5);
}

export function drawHud(ctx, f, world){
  const spec = FORMS[f.form];
  gauge(ctx, 26, 24, 'ALTITUDE', String(Math.max(0,Math.round(f.alt*3))), 'ft', f.alt/320, '#7bf1d3');
  gauge(ctx, 26, 110, 'SPEED', String(Math.round(f.speed*1.9)), 'kt', f.speed/175, '#ffd166');
  gauge(ctx, W-194, 24, 'HEADING', String(Math.round(f.heading)).padStart(3,'0')+'°', 'HDG',
        f.heading/360, '#9ad7ff');
  // score + combo, top centre
  panel(ctx, W/2-150, 24, 300, 74);
  ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,235,210,0.75)';
  ctx.font = '700 13px system-ui, sans-serif';
  ctx.fillText(`SCORE · RINGS ${f.ringsHit} · ${(f.dist/1000).toFixed(1)} km`, W/2, 48);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 36px system-ui, sans-serif';
  ctx.fillText(String(Math.floor(f.score)).padStart(6,'0'), W/2, 86);
  if (f.combo > 1){
    ctx.fillStyle = spec.color; ctx.font = '800 20px system-ui, sans-serif';
    ctx.fillText(`COMBO ×${f.combo}`, W/2+196, 70);
  }
  // THE FOLD — the whole game in one readout, bottom centre, readable at a glance
  panel(ctx, W/2-330, H-118, 660, 94, 18);
  FORMS.forEach((fm, i)=>{
    const x = W/2-330 + i*220, active = i === f.form;
    if (active){
      ctx.fillStyle = fm.color;
      ctx.beginPath(); ctx.roundRect(x+10, H-108, 200, 74, 14); ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? '#1c0f3d' : 'rgba(255,240,220,0.88)';
    ctx.font = `800 ${active?34:26}px system-ui, sans-serif`;
    ctx.fillText(`${fm.key} ${fm.name}`, x+110, H-66);
    ctx.font = '700 12.5px system-ui, sans-serif';
    ctx.fillStyle = active ? 'rgba(28,15,61,0.85)' : 'rgba(255,240,220,0.55)';
    ctx.fillText(fm.blurb, x+110, H-42);
  });
  // paper integrity, bottom left
  panel(ctx, 26, H-118, 210, 94);
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,235,210,0.75)';
  ctx.font = '700 13px system-ui, sans-serif'; ctx.fillText('PAPER', 44, H-88);
  ctx.fillStyle = f.integrity > 45 ? '#7bf1d3' : '#ff8a7a';
  ctx.font = '800 32px system-ui, sans-serif';
  ctx.fillText(`${Math.max(0,Math.round(f.integrity))}%`, 44, H-52);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fillRect(44, H-42, 174, 6);
  ctx.fillStyle = f.integrity > 45 ? '#7bf1d3' : '#ff8a7a';
  ctx.fillRect(44, H-42, 174*clamp(f.integrity/100,0,1), 6);
  // next ring demand, bottom right
  const nxt = nextRing(world, f.dist);
  panel(ctx, W-236, H-118, 210, 94);
  ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,235,210,0.75)';
  ctx.font = '700 13px system-ui, sans-serif'; ctx.fillText('NEXT RING', W-218, H-88);
  if (nxt){
    const rs = ringSpec(nxt);
    ctx.fillStyle = rs.color; ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText(rs.label, W-218, H-56);
    ctx.fillStyle = rs.form === f.form ? '#7bf1d3' : '#ffb3a7';
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(rs.form === f.form ? `in ${spec.name} fold ✓` : `wants ${FORMS[rs.form].name} — press ${rs.form+1}`,
                 W-218, H-34);
  }
  if (f.messageT > 0){
    ctx.textAlign = 'center';
    ctx.font = '800 27px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(16,8,38,0.55)';
    const w = ctx.measureText(f.message).width + 44;
    ctx.beginPath(); ctx.roundRect(W/2-w/2, 118, w, 46, 23); ctx.fill();
    ctx.fillStyle = f.messageColor || '#ffffff';
    ctx.fillText(f.message, W/2, 150);
  }
  if (f.speed < 36 && f.mode === 'flying'){
    ctx.textAlign = 'center'; ctx.fillStyle = '#ff8a7a';
    ctx.font = '800 24px system-ui, sans-serif';
    ctx.fillText('STALL — nose down or refold to DART', W/2, 196);
  }
}

export function drawTitle(ctx, f){
  ctx.fillStyle = 'rgba(14,6,34,0.34)'; ctx.fillRect(0,0,W,H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff'; ctx.font = '900 92px system-ui, sans-serif';
  ctx.fillText('FOLD & GLIDE', W/2, 190);
  ctx.fillStyle = '#ffd9a8'; ctx.font = '700 25px system-ui, sans-serif';
  ctx.fillText('One sheet of paper. Three folds. Refold mid-air or meet the rooftops.', W/2, 234);
  FORMS.forEach((fm,i)=>{
    const x = W/2-330+i*220;
    ctx.fillStyle = 'rgba(16,8,38,0.66)';
    ctx.beginPath(); ctx.roundRect(x+8, 268, 204, 96, 16); ctx.fill();
    ctx.strokeStyle = fm.color; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = fm.color; ctx.font = '800 30px system-ui, sans-serif';
    ctx.fillText(`${fm.key} ${fm.name}`, x+110, 308);
    ctx.fillStyle = 'rgba(255,240,220,0.9)'; ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(fm.blurb, x+110, 338);
  });
  ctx.fillStyle = '#ffffff'; ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText('← → bank · ↑ ↓ pitch · 1/2/3 refold · click = next fold · hold mouse = climb', W/2, 420);
  ctx.fillText('Thread each ring in the fold it asks for. Thermals lift a GLIDER best.', W/2, 452);
  ctx.fillStyle = '#7bf1d3'; ctx.font = '800 30px system-ui, sans-serif';
  ctx.fillText('PRESS SPACE OR CLICK TO LAUNCH', W/2, 516);
}

export function drawEnd(ctx, f){
  ctx.fillStyle = 'rgba(14,6,34,0.52)'; ctx.fillRect(0,0,W,H);
  ctx.textAlign = 'center';
  ctx.fillStyle = f.mode === 'landed' ? '#7bf1d3' : '#ff8a7a';
  ctx.font = '900 76px system-ui, sans-serif';
  ctx.fillText(f.mode === 'landed' ? 'SOFT LANDING' : 'PAPER DOWN', W/2, 250);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 27px system-ui, sans-serif';
  ctx.fillText(`Score ${Math.floor(f.score)} · ${(f.dist/1000).toFixed(2)} km · ${f.ringsHit} rings · best combo ×${f.bestCombo}`,
               W/2, 312);
  ctx.fillStyle = '#ffd9a8'; ctx.font = '700 21px system-ui, sans-serif';
  ctx.fillText(f.mode === 'landed'
    ? 'You brought the sheet home. Fold a fresh one and chase the combo.'
    : 'The rooftops win this round. A GLIDER floats, a DART dives, a STUNT turns.', W/2, 356);
  ctx.fillStyle = '#7bf1d3'; ctx.font = '800 28px system-ui, sans-serif';
  ctx.fillText('PRESS SPACE TO FOLD AGAIN', W/2, 436);
}
