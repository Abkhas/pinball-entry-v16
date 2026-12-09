// LANTERN MARKET input. Keyboard and pointer state, kept apart from what
// the keys DO — controls.js decides the actions.
export function makeInput() {
  return {
    leftDown: false, rightDown: false, spaceDown: false,
    enterDown: false, nudgeDown: false, proofDown: false,
  };
}

export function bindInput(input, canvas) {
  const down = (e) => {
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') input.leftDown = true;
    if (e.code === 'Slash' || e.code === 'ArrowRight') input.rightDown = true;
    if (e.code === 'Space') { input.spaceDown = true; e.preventDefault(); }
    if (e.code === 'Enter') input.enterDown = true;
    if (e.code === 'KeyN') input.nudgeDown = true;
    if (e.code === 'KeyP') input.proofDown = true;
  };
  const up = (e) => {
    if (e.code === 'KeyZ' || e.code === 'ArrowLeft') input.leftDown = false;
    if (e.code === 'Slash' || e.code === 'ArrowRight') input.rightDown = false;
    if (e.code === 'Space') input.spaceDown = false;
    if (e.code === 'Enter') input.enterDown = false;
    if (e.code === 'KeyN') input.nudgeDown = false;
    if (e.code === 'KeyP') input.proofDown = false;
  };
  window.addEventListener('keydown', down);
  window.addEventListener('keyup', up);
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * 960;
    if (x < 480) input.leftDown = true; else input.rightDown = true;
  });
  canvas.addEventListener('pointerup', () => {
    input.leftDown = false;
    input.rightDown = false;
  });
}
