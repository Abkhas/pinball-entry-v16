// LANTERN MARKET table art. The table IS the market street: a festival
// gate across the top, six food stalls with striped awnings down the
// whole table, strings of paper lanterns overhead, steam rising from the
// noodle stall, and a warm wooden floor. Every stall target sits under
// its own awning, labelled, so the table reads as a place.
import { GAME_W, GAME_H, TABLE_LEFT, TABLE_RIGHT, LANE_DIVIDER_X, APRON_Y, FLIPPER_Y } from './constants.js';
import { PALETTE as P } from './palette.js';
import { SKY_RAIL } from './walls.js';

function awning(ctx, x, y, w, h) {
  // Striped awning: alternating red and cream bands with a scalloped edge.
  const bands = 6;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = i % 2 === 0 ? P.awningRed : P.awningCream;
    ctx.fillRect(x + (w / bands) * i, y, w / bands + 1, h - 8);
  }
  ctx.fillStyle = P.awningRed;
  for (let i = 0; i < bands; i++) {
    ctx.beginPath();
    ctx.arc(x + (w / bands) * (i + 0.5), y + h - 8, w / bands / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(20,6,15,0.55)';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h - 8);
}

function stall(ctx, x, y, w, name, accent) {
  // Stall counter: warm wood front, a hanging sign with the name.
  ctx.fillStyle = '#4a2418';
  ctx.fillRect(x, y + 58, w, 44);
  ctx.strokeStyle = '#2a120a';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y + 58, w, 44);
  ctx.fillStyle = accent;
  ctx.fillRect(x + 6, y + 64, w - 12, 6);
  // The stall's name lives on the hanging sign above the counter, not on
  // the counter itself: the target circles sit on the counter front and
  // would collide with a second name here.
  // Hanging sign above the counter.
  ctx.fillStyle = '#f7e8c8';
  ctx.fillRect(x + w / 2 - 34, y + 14, 68, 22);
  ctx.strokeStyle = '#8f1d16';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + w / 2 - 34, y + 14, 68, 22);
  ctx.fillStyle = '#8f1d16';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(name, x + w / 2, y + 30);
}

function lanternString(ctx, x1, y1, x2, y2, t, phase) {
  // A sagging string with paper lanterns hanging from it.
  ctx.strokeStyle = 'rgba(20,6,15,0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 26, x2, y2);
  ctx.stroke();
  const n = 7;
  for (let i = 1; i < n; i++) {
    const u = i / n;
    const sx = x1 + (x2 - x1) * u;
    const sy = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + 26) + u * u * y2;
    const sway = Math.sin(t * 1.1 + phase + i) * 3;
    const lit = (i + Math.floor(t)) % 2 === 0;
    ctx.save();
    ctx.fillStyle = lit ? P.gold : (i % 3 === 0 ? P.teal : '#ff8fa3');
    ctx.beginPath();
    ctx.ellipse(sx + sway, sy + 12, 10, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(20,6,15,0.6)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawTable(ctx, game, t) {
  // Table floor.
  ctx.fillStyle = P.table;
  ctx.beginPath();
  ctx.ellipse(480, 640, 432, 556, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.save();
  ctx.clip();
  // Wooden floor planks, warm and dark.
  ctx.fillStyle = 'rgba(255,180,90,0.05)';
  for (let y = 120; y < GAME_H; y += 46) ctx.fillRect(48, y, 864, 3);
  // Warm glow over the lower half, so the bottom reads as the same lit
  // market as the top, not a void.
  const glow = ctx.createRadialGradient(480, 920, 60, 480, 920, 380);
  glow.addColorStop(0, 'rgba(255,180,90,0.12)');
  glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(48, 640, 864, 544);
  // Festival gate across the top: two posts and a curved roof.
  ctx.fillStyle = '#7a1f1a';
  ctx.fillRect(330, 108, 18, 74);
  ctx.fillRect(612, 108, 18, 74);
  ctx.fillStyle = P.red;
  ctx.beginPath();
  ctx.moveTo(300, 116);
  ctx.quadraticCurveTo(480, 62, 660, 116);
  ctx.lineTo(660, 132);
  ctx.quadraticCurveTo(480, 82, 300, 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 18px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN MARKET', 480, 134);
  // Lantern strings across the upper table.
  lanternString(ctx, 70, 210, 470, 190, t, 0);
  lanternString(ctx, 490, 190, 890, 210, t, 2);
  lanternString(ctx, 90, 300, 450, 330, t, 4);
  lanternString(ctx, 510, 330, 870, 300, t, 6);
  // One more string across the lower half, under the dragon floor and
  // between the two lower stalls, so the lower half is dressed too.
  lanternString(ctx, 350, 820, 610, 820, t, 8);
  // The six stalls: three rows, two across. The lower row (SPICE,
  // FLOWER) fills the lower half, so every quadrant holds aimed targets.
  awning(ctx, 130, 480, 230, 46);
  stall(ctx, 130, 480, 230, 'NOODLE', P.red);
  awning(ctx, 600, 480, 230, 46);
  stall(ctx, 600, 480, 230, 'DUMPLING', P.teal);
  awning(ctx, 150, 640, 230, 46);
  stall(ctx, 150, 640, 230, 'TEA', P.jade);
  awning(ctx, 580, 640, 230, 46);
  stall(ctx, 580, 640, 230, 'SWEETS', '#ff8fa3');
  awning(ctx, 110, 800, 230, 46);
  stall(ctx, 110, 800, 230, 'SPICE', '#ffb347');
  awning(ctx, 620, 800, 220, 46);
  stall(ctx, 620, 800, 220, 'FLOWER', '#c084fc');
  // Steam over the noodle stall.
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.1 * Math.sin(t * 2);
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(200, 470);
  ctx.quadraticCurveTo(190, 440, 205, 415);
  ctx.moveTo(280, 470);
  ctx.quadraticCurveTo(290, 438, 275, 412);
  ctx.stroke();
  ctx.restore();
  // The dragon dance floor: a teal circle at the centre.
  ctx.save();
  ctx.strokeStyle = P.teal;
  ctx.lineWidth = 4;
  ctx.globalAlpha = 0.8;
  ctx.beginPath();
  ctx.arc(480, 760, 62, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = P.cream;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DRAGON', 480, 838);
  // Festival tour route: five small lanterns down the left edge, fully
  // inside the dome, with each stop's name BELOW its lantern so no label
  // runs into a stall awning or the dome edge.
  for (let i = 0; i < 5; i++) {
    const y = 430 + i * 44;
    const lit = game.tour.lit[i];
    ctx.save();
    ctx.fillStyle = lit ? P.gold : 'rgba(255,201,60,0.25)';
    ctx.beginPath();
    ctx.ellipse(96, y, 11, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = lit ? P.goldDeep : 'rgba(255,201,60,0.4)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = lit ? P.cream : 'rgba(255,243,214,0.45)';
    ctx.font = 'bold 9px sans-serif';
    ctx.textAlign = 'center';
    // First word only: the full stop names run into the stall awnings.
    ctx.fillText(game.tourDef[i].name.split(' ')[0], 96, y + 28);
  }
  // Plunger lane.
  ctx.fillStyle = '#1c0a12';
  ctx.fillRect(LANE_DIVIDER_X, 460, TABLE_RIGHT - LANE_DIVIDER_X, 724);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('LAUNCH', 880, 1080);
  // Table outline.
  ctx.strokeStyle = P.tableEdge;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(480, 640, 432, 556, 0, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(TABLE_LEFT, 640);
  ctx.lineTo(TABLE_LEFT, APRON_Y);
  ctx.moveTo(TABLE_RIGHT, 640);
  ctx.lineTo(TABLE_RIGHT, APRON_Y);
  ctx.stroke();
  // Sky rail guide: a faint gold line under the ride path.
  ctx.save();
  ctx.strokeStyle = 'rgba(255,209,102,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  SKY_RAIL.forEach((p, i) => { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
  ctx.stroke();
  ctx.restore();
  // Release the table clip: everything after the table (HUD, banner, pill)
  // draws outside the dome ellipse and must not be clipped by it.
  ctx.restore();
  // Apron: warm boards and the drain gap. Painted AFTER the clip release:
  // the apron sits below the dome ellipse's bottom (y1196), so inside the
  // clip only a sliver of it would ever show and the title vanished.
  ctx.fillStyle = '#3a160f';
  ctx.fillRect(TABLE_LEFT, APRON_Y, TABLE_RIGHT - TABLE_LEFT, GAME_H - APRON_Y);
  ctx.fillStyle = P.gold;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LANTERN MARKET', 480, 1232);
  ctx.fillStyle = 'rgba(255,243,214,0.6)';
  ctx.font = '12px sans-serif';
  ctx.fillText('ORDERS KEEP THEIR PROGRESS ACROSS A DRAIN', 480, 1254);
  void FLIPPER_Y;
}
