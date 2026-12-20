// Keyboard and mouse: arrows/WASD fly, 1/2/3 refold, click cycles the fold,
// holding the mouse climbs. Touch: tap cycles, press-and-hold climbs.
export function makeInput(canvas, hooks){
  const input = { left:false, right:false, up:false, down:false, hold:false };
  const keys = { ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
                 ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down' };
  addEventListener('keydown', e=>{
    if (keys[e.code]){ input[keys[e.code]] = true; e.preventDefault(); }
    if (e.code === 'Digit1') hooks.fold(0);
    if (e.code === 'Digit2') hooks.fold(1);
    if (e.code === 'Digit3') hooks.fold(2);
    if (e.code === 'Space'){ hooks.launch(); e.preventDefault(); }
    if (e.code === 'KeyM') hooks.mute();
  });
  addEventListener('keyup', e=>{ if (keys[e.code]) input[keys[e.code]] = false; });
  let downAt = 0;
  canvas.addEventListener('pointerdown', e=>{ downAt = performance.now(); input.hold = true; hooks.press(); });
  addEventListener('pointerup', ()=>{
    input.hold = false;
    if (performance.now() - downAt < 240) hooks.tap();   // a tap refolds, a hold climbs
  });
  return input;
}
