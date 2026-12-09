// LANTERN MARKET scoring. addScore pays points after the multiplier, logs
// the event, drops a floating popup, and keeps the exact-arithmetic ledger
// in sync so the proof screen always sums exactly.
import { MULTIPLIER_MAX } from './constants.js';

export function addScore(g, base, label, x, y, ledgerKey) {
  const paid = base * g.scoring.multiplier;
  g.scoring.score += paid;
  if (ledgerKey) g.ledger[ledgerKey] = (g.ledger[ledgerKey] || 0) + paid;
  g.scoring.log.push({ label, value: paid });
  if (g.scoring.log.length > 40) g.scoring.log.shift();
  if (x !== undefined && y !== undefined) {
    g.scoring.popups.push({ x, y, text: `+${paid.toLocaleString('en-US')}`, t: 0, ttl: 1.1 });
  }
  return paid;
}

export function addLanterns(g, n, x, y) {
  g.lanterns += n;
  g.lanternsEarned += n;
  if (x !== undefined && y !== undefined) {
    g.scoring.popups.push({ x, y, text: `+${n} LANTERN${n === 1 ? '' : 'S'}`, t: 0, ttl: 1.3 });
  }
}

export function bumpCombo(g) {
  g.scoring.combo += 1;
  if (g.scoring.combo > g.scoring.bestCombo) g.scoring.bestCombo = g.scoring.combo;
  g.stats.bestCombo = g.scoring.bestCombo;
}

export function resetCombo(g) {
  g.scoring.combo = 0;
}

// Per-frame: age popups, decay the combo clock is handled by callers.
export function tickScoring(g, dt) {
  for (const p of g.scoring.popups) p.t += dt;
  g.scoring.popups = g.scoring.popups.filter((p) => p.t < p.ttl);
  void MULTIPLIER_MAX;
}
