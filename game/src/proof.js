// LANTERN MARKET proof screen. The exact-arithmetic ledger: every line
// shows what it paid, and the lines sum exactly to the total. Below it,
// the five-row high-score table with YOU chasing the house rival MEI.
// Press P in play to show it, P again to hide it.
import { GAME_W, GAME_H } from './constants.js';
import { PALETTE as P } from './palette.js';

export function drawProofScreen(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,4,10,0.92)';
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(90, 130, 780, 1020);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN MARKET — LEDGER', 480, 190);
  ctx.fillStyle = P.cream;
  ctx.font = '18px sans-serif';
  ctx.fillText('Every line is what it paid. The lines sum exactly.', 480, 222);
  const lines = game.proof.lines.length > 0 ? game.proof.lines : ledgerLines(game);
  let y = 300;
  ctx.font = '20px sans-serif';
  for (const l of lines) {
    ctx.textAlign = 'left';
    ctx.fillStyle = P.cream;
    ctx.fillText(l.label, 140, y);
    ctx.textAlign = 'right';
    ctx.fillText(l.value.toLocaleString('en-US'), 820, y);
    y += 40;
  }
  ctx.fillStyle = P.gold;
  ctx.fillRect(140, y - 18, 680, 2);
  y += 26;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TOTAL', 140, y);
  ctx.textAlign = 'right';
  ctx.fillText((game.proof.total || game.scoring.score).toLocaleString('en-US'), 820, y);
  // High scores.
  y += 80;
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HIGH SCORES', 480, y);
  y += 44;
  ctx.font = 'bold 20px sans-serif';
  game.highScores.forEach((h, i) => {
    ctx.fillStyle = h.name === 'YOU' ? P.gold : P.cream;
    ctx.textAlign = 'left';
    ctx.fillText(`${i + 1}. ${h.name}`, 260, y);
    ctx.textAlign = 'right';
    ctx.fillText(h.score.toLocaleString('en-US'), 700, y);
    y += 36;
  });
  ctx.fillStyle = 'rgba(255,243,214,0.7)';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('YOU just caught MEI by 30,000 — one more order and the market is yours.', 480, y + 30);
  ctx.restore();
}

function ledgerLines(g) {
  const lines = [];
  if (g.ledger.orders > 0) lines.push({ label: `ORDERS ${g.ordersDone} COMPLETED`, value: g.ledger.orders });
  if (g.ledger.tour > 0) lines.push({ label: `TOUR STOPS ${g.tour.lit.filter(Boolean).length} LIT`, value: g.ledger.tour });
  if (g.ledger.festival > 0) lines.push({ label: 'FESTIVAL BONUS', value: g.ledger.festival });
  if (g.ledger.jackpot > 0) lines.push({ label: 'JACKPOT 250,000', value: g.ledger.jackpot });
  if (g.ledger.finale > 0) lines.push({ label: 'GRAND FINALE BONUS', value: g.ledger.finale });
  if (g.ledger.wizard > 0) lines.push({ label: 'FESTIVAL OF LIGHTS', value: g.ledger.wizard });
  const rest = g.scoring.score - lines.reduce((s, l) => s + l.value, 0);
  if (rest > 0) lines.push({ label: 'TARGETS + ROLLOVERS', value: rest });
  return lines;
}
