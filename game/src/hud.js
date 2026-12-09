// LANTERN MARKET HUD. Score, ball, multiplier, lanterns, the tour ladder,
// the fairness pill, the banner, and the bonus line — all painted on the
// top bar and the lower edge, never over the playfield.
import { GAME_W, HUD_H } from './constants.js';
import { PALETTE as P } from './palette.js';

export function drawHud(ctx, game) {
  ctx.fillStyle = '#160818';
  ctx.fillRect(0, 0, GAME_W, HUD_H);
  ctx.fillStyle = P.gold;
  ctx.fillRect(0, HUD_H - 2, GAME_W, 2);
  // Score, left.
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 16, 22);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(game.scoring.score.toLocaleString('en-US'), 16, 56);
  // Ball, centre-left.
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('BALL', 330, 22);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillText(`${game.ballNumber} / ${game.ballsPerGame}`, 330, 54);
  if (game.extraBall.lit) {
    ctx.fillStyle = P.teal;
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText('EXTRA LIT', 330, 70);
    ctx.fillStyle = P.cream;
  }
  // Multiplier.
  ctx.fillText('MULTIPLIER', 470, 22);
  ctx.font = 'bold 24px sans-serif';
  ctx.fillStyle = game.scoring.multiplier >= 5 ? P.gold : P.cream;
  ctx.fillText(`x${game.scoring.multiplier}`, 470, 54);
  ctx.fillStyle = P.cream;
  // Lanterns, right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LANTERNS', GAME_W - 16, 22);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = P.gold;
  ctx.fillText(`${game.lanterns}`, GAME_W - 16, 56);
  ctx.fillStyle = P.cream;
  ctx.font = '12px sans-serif';
  const next = game.tour.next < 5 ? game.tourDef[game.tour.next] : null;
  ctx.fillText(next ? `NEXT STOP ${next.name} — ${next.cost} LANTERNS` : 'TOUR COMPLETE', GAME_W - 16, 72);
  // Ball save.
  if (game.ballSave.lit) {
    ctx.textAlign = 'center';
    ctx.fillStyle = P.teal;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText('BALL SAVE', 705, 22);
  }
  // Tour ladder: five stops along the top edge of the playfield.
  game.tourDef.forEach((stop, i) => {
    const x = 120 + i * 60;
    const y = 96;
    ctx.save();
    ctx.fillStyle = game.tour.lit[i] ? P.gold : 'rgba(255,201,60,0.25)';
    ctx.beginPath();
    ctx.ellipse(x, y, 9, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = game.tour.lit[i] ? P.goldDeep : 'rgba(255,201,60,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = game.tour.lit[i] ? P.cream : 'rgba(255,243,214,0.5)';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(stop.name.split(' ')[0], x, y + 24);
  });
  // Fairness pill, bottom centre above the apron text.
  ctx.save();
  ctx.fillStyle = 'rgba(20,6,15,0.75)';
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 1.5;
  const pill = 'ORDERS KEEP THEIR PROGRESS ACROSS A DRAIN';
  ctx.font = 'bold 13px sans-serif';
  const w = ctx.measureText(pill).width + 28;
  const x = (GAME_W - w) / 2;
  const y = 1150;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 13);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = P.gold;
  ctx.textAlign = 'center';
  ctx.fillText(pill, GAME_W / 2, y + 18);
  ctx.restore();
}

export function drawBanner(ctx, game) {
  if (!game.banner.text || game.time > game.banner.until) return;
  // A slim pill on the apron: one line, text + sub joined, never a band
  // across the table and never covering the lower half.
  const line = game.banner.sub ? `${game.banner.text} — ${game.banner.sub}` : game.banner.text;
  ctx.save();
  ctx.font = 'bold 15px sans-serif';
  const w = Math.min(GAME_W - 32, ctx.measureText(line).width + 36);
  const x = (GAME_W - w) / 2;
  const y = 1186;
  ctx.fillStyle = 'rgba(20,6,15,0.88)';
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 28, 14);
  ctx.fill();
  ctx.stroke();
  // Clip the text to the pill so a long line never spills past its ends.
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x + 4, y, w - 8, 28, 12);
  ctx.clip();
  ctx.fillStyle = P.gold;
  ctx.textAlign = 'center';
  ctx.fillText(line, GAME_W / 2, y + 19);
  ctx.restore();
  ctx.restore();
}

export function drawBonusLine(ctx, game) {
  if (game.phase !== 'bonus') return;
  ctx.save();
  ctx.fillStyle = 'rgba(20,6,15,0.85)';
  ctx.fillRect(180, 420, 600, 60 + game.bonus.lines.length * 30);
  ctx.strokeStyle = P.gold;
  ctx.lineWidth = 2;
  ctx.strokeRect(180, 420, 600, 60 + game.bonus.lines.length * 30);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('BALL BONUS', 480, 452);
  ctx.font = '16px sans-serif';
  game.bonus.lines.forEach((l, i) => {
    ctx.textAlign = 'left';
    ctx.fillText(l.label, 210, 486 + i * 30);
    ctx.textAlign = 'right';
    ctx.fillText(l.value.toLocaleString('en-US'), 750, 486 + i * 30);
  });
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = P.gold;
  ctx.fillText(`TOTAL ${game.bonus.total.toLocaleString('en-US')}`, 480, 486 + game.bonus.lines.length * 30);
  ctx.restore();
}
