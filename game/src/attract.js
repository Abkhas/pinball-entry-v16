// LANTERN MARKET attract and game-over screens. The attract screen is a
// quiet market street, never the cover shot: the cover is live play.
import { GAME_W, GAME_H } from './constants.js';
import { PALETTE as P } from './palette.js';

export function drawAttract(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,4,10,0.72)';
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 52px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN MARKET', GAME_W / 2, 420);
  ctx.fillStyle = P.cream;
  ctx.font = '22px sans-serif';
  ctx.fillText('A night market at festival hour', GAME_W / 2, 462);
  ctx.font = '18px sans-serif';
  ctx.fillText('Serve the stalls. Earn lanterns. Light the five festival stops.', GAME_W / 2, 540);
  ctx.fillText('Ride the SKY LANTERN ramp three times for the Festival Bonus.', GAME_W / 2, 572);
  ctx.fillText('Finish the tour and serve every stall to open the FESTIVAL OF LIGHTS.', GAME_W / 2, 604);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('PRESS ENTER TO PLAY', GAME_W / 2, 660);
  ctx.fillStyle = P.cream;
  ctx.font = '16px sans-serif';
  ctx.fillText('Z / Left — left flipper      / / Right — right flipper', GAME_W / 2, 720);
  ctx.fillText('SPACE — plunger      N — nudge      P — ledger', GAME_W / 2, 748);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('ORDERS KEEP THEIR PROGRESS ACROSS A DRAIN', GAME_W / 2, 820);
  ctx.restore();
  void game;
}

export function drawGameOver(ctx, game) {
  ctx.save();
  ctx.fillStyle = 'rgba(12,4,10,0.78)';
  ctx.fillRect(0, 0, GAME_W, GAME_H);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 44px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('THE MARKET CLOSES', GAME_W / 2, 460);
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(`FINAL SCORE ${game.scoring.score.toLocaleString('en-US')}`, GAME_W / 2, 520);
  ctx.font = '18px sans-serif';
  ctx.fillText(`Orders completed: ${game.ordersDone}   Lanterns earned: ${game.lanternsEarned}`, GAME_W / 2, 566);
  ctx.fillText(`Festival stops lit: ${game.tour.lit.filter(Boolean).length} of 5`, GAME_W / 2, 596);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('PRESS ENTER TO PLAY AGAIN', GAME_W / 2, 680);
  ctx.restore();
}
