// Tiny WebAudio paper sounds: fold rustle, ring chime, rooftop thud. No files.
let ctx = null, muted = false;
export function toggleMute(){ muted = !muted; return muted; }
function ac(){
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type='sine', gain=0.12, slide=0){
  if (muted) return;
  try {
    const a = ac(), o = a.createOscillator(), g = a.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq+slide), a.currentTime+dur);
    g.gain.setValueAtTime(gain, a.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime+dur);
    o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime+dur);
  } catch { /* audio is decoration; never break the flight */ }
}
export function playEvent(name){
  if (name === 'fold') tone(520, 0.16, 'triangle', 0.08, 340);       // paper crease
  else if (name === 'ring') tone(880, 0.22, 'sine', 0.12);
  else if (name === 'ringMatch'){ tone(880,0.2,'sine',0.12); setTimeout(()=>tone(1318,0.3,'sine',0.12),90); }
  else if (name === 'miss') tone(220, 0.25, 'sine', 0.08, -80);
  else if (name === 'hit') tone(120, 0.3, 'square', 0.10, -60);
  else if (name === 'landed'){ tone(659,0.25,'sine',0.12); setTimeout(()=>tone(988,0.4,'sine',0.12),140); }
  else if (name === 'crashed') tone(180, 0.6, 'sawtooth', 0.10, -130);
}
