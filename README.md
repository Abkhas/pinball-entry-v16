# LANTERN MARKET — a night market at festival hour

[![make.fun](https://make.fun/badge/competition/best-pinball-game-20261208-1600)](https://make.fun/c/best-pinball-game-20261208-1600)
[![make.fun](https://make.fun/badge/entry/best-pinball-game-20261208-1600)](https://make.fun/c/best-pinball-game-20261208-1600)
[![make.fun](https://make.fun/badge/round/best-pinball-game-20261208-1600)](https://make.fun/c/best-pinball-game-20261208-1600)

A pinball game for the [best-pinball-game-20261208-1600](https://make.fun/c/best-pinball-game-20261208-1600) bounty.

Two systems feed each other from the first ball. **The Stall Economy:** four
stalls (NOODLE, DUMPLING, TEA, SWEETS) take orders — light a stall's three
targets to complete an order, which pays LANTERNS, and every completed order
raises the next payout. **The Festival Tour:** LANTERNS light five festival
stops (GATE, STALL ROW, LANTERN TREE, DRAGON DANCE, GRAND FINALE); each lit
stop changes a rule and raises order payouts. The **SKY LANTERN ramp** is a
real rail ride — the ball rides the golden rail past the lantern strings,
banks a LANTERN each pass, and the third ride pays the Festival Bonus. Lock
three festival lanterns for **LANTERN LIGHT multiball** with a 250,000
JACKPOT on the main stage.

Orders keep their progress across a drain — the fairness rule printed on
the table.

## Play

- `Z` / `←` left flipper, `/` / `→` right flipper
- `SPACE` plunger (hold to charge, release to launch)
- `N` nudge, `P` proof ledger, `ENTER` start

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
