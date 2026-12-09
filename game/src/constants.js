// LANTERN MARKET — a night market at festival hour. Shared constants.
// Two systems feed each other from the first ball: the STALL ECONOMY (six
// stalls take orders and pay LANTERNS, and every completed order raises the
// next payout) and the FESTIVAL TOUR (five stops lit by earned LANTERNS,
// each lit stop changes a rule and raises order payouts). The five stops
// are the five-rung ladder. The SKY LANTERN ramp is a real rail ride.
export const GAME_W = 960;
export const GAME_H = 1280;
export const HUD_H = 76;

// Table geometry (logical pixels, y down).
export const TABLE_LEFT = 48;
export const TABLE_RIGHT = 912;
export const TABLE_TOP = 84;
export const LANE_DIVIDER_X = 848; // plunger lane starts here
export const DRAIN_Y = 1204;
export const APRON_Y = 1184;
export const FLIPPER_Y = 1128;

// Physics.
export const GRAVITY = 1500;
export const RESTITUTION = 0.42;
export const BALL_RADIUS = 11;
export const SUBSTEPS = 4;
export const FIXED_DT = 1 / 120;
export const MAX_BALL_SPEED = 2100;
export const AIR_DRAG = 0.12;

// Scoring.
export const JACKPOT = 250000;
export const WIZARD_JACKPOT = 750000;
export const LIGHTS_BONUS = 400000;
export const WIZARD_SECONDS = 45;
export const FESTIVAL_BONUS = 50000;
export const FINALE_BONUS = 300000;
export const DRAGON_BONUS = 150000;
export const TREE_BONUS = 100000;
export const GATE_BONUS = 75000;
export const BALL_SAVE_MS = 5000;
export const BUMPER_VALUE = 250;
export const RIDE_VALUE = 5000;
export const TARGET_VALUE = 1000;
export const ROLLOVER_VALUE = 500;
export const SPINNER_VALUE = 100;
export const SLING_VALUE = 100;
export const SKILL_SHOT_VALUE = 25000;
export const MULTIPLIER_MAX = 5;
export const BALLS_PER_GAME = 3;
export const MULTIBALL_BALLS = 3;
export const RIDES_FOR_FESTIVAL = 3;

// The five festival stops, in tour order — the ladder. Each stop costs
// LANTERNS to light, changes one rule, and raises order payouts.
export const TOUR = [
  { id: 'gate', name: 'GATE', cost: 4, bonus: GATE_BONUS, rule: 'Score multiplier steps to x2' },
  { id: 'stallrow', name: 'STALL ROW', cost: 6, bonus: GATE_BONUS, rule: 'Orders pay +2 LANTERNS each' },
  { id: 'tree', name: 'LANTERN TREE', cost: 8, bonus: TREE_BONUS, rule: 'Ball save +5s, extra ball lit' },
  { id: 'dragon', name: 'DRAGON DANCE', cost: 10, bonus: DRAGON_BONUS, rule: 'Dragon spinner pays double' },
  { id: 'finale', name: 'GRAND FINALE', cost: 12, bonus: FINALE_BONUS, rule: 'Multiplier x5, JACKPOT lit on the main stage' },
];

// The six stalls. Each stall is a bank of three targets; lighting all
// three completes an ORDER, which pays LANTERNS. Orders keep their
// progress across a drain — the fairness rule on the table. The two lower
// stalls (SPICE, FLOWER) fill the lower half, so every quadrant of the
// table holds something to aim at.
export const STALLS = [
  { id: 'noodle', name: 'NOODLE', basePay: 3 },
  { id: 'dumpling', name: 'DUMPLING', basePay: 3 },
  { id: 'tea', name: 'TEA', basePay: 4 },
  { id: 'sweets', name: 'SWEETS', basePay: 4 },
  { id: 'spice', name: 'SPICE', basePay: 3 },
  { id: 'flower', name: 'FLOWER', basePay: 4 },
];

// High-score table: YOU just caught the house rival MEI by 30,000.
export const HIGH_SCORES = [
  { name: 'YOU', score: 2450000 },
  { name: 'MEI', score: 2420000 },
  { name: 'LIN', score: 1100000 },
  { name: 'CHEN', score: 640000 },
  { name: 'BAO', score: 200000 },
];

// The three lock lanes for LANTERN LIGHT multiball.
export const LOCKS = [
  { id: 'left', name: 'LEFT ORBIT', hint: 'Left orbit lane' },
  { id: 'right', name: 'RIGHT ORBIT', hint: 'Right ramp lane' },
  { id: 'centre', name: 'CENTRE', hint: 'Centre dragon spinner' },
];
