// LANTERN MARKET controls. Enter starts, P toggles the proof ledger, N
// nudges (three quick nudges tilt and freeze the flippers for a while).
// Actions are handled on the keydown event itself, never polled — a quick
// key press must not fall between polls.
import { startGame } from './gameflow.js';
import { armBallSave } from './ballsave.js';

const TILT_WINDOW = 2.0;
const TILT_MS = 4000;

export function tilted(g) {
  return g.time < g.nudge.tiltUntil;
}

export function bindControls(g, input, announce) {
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    if (e.code === 'Enter' && g.phase !== 'playing' && g.phase !== 'bonus') {
      startGame(g);
      armBallSave(g);
      announce('LANTERN MARKET — ball one. Good luck at the stalls.');
    }
    if (e.code === 'KeyP') g.showProof = !g.showProof;
    if (e.code === 'KeyN' && g.phase === 'playing' && !tilted(g)) {
      g.nudge.count += 1;
      if (g.time - g.nudge.lastAt > TILT_WINDOW) g.nudge.count = 1;
      g.nudge.lastAt = g.time;
      const dir = g.nudge.count % 2 === 0 ? -1 : 1;
      for (const b of g.balls) { b.vx += dir * 180; b.vy -= 60; }
      if (g.nudge.count >= 3) {
        g.nudge.tiltUntil = g.time + TILT_MS / 1000;
        g.nudge.count = 0;
        announce('Tilt! Flippers frozen.');
      }
    }
  });
  void input;
}
