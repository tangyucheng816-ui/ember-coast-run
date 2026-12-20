# ember-coast-run

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/tangyucheng816-ui/ember-coast-run/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/tangyucheng816-ui/ember-coast-run/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200)

Ember Coast Run is a chase-view arcade flight game in plain canvas: thread
12 glowing sky-rings over a dawn coast, ride a building crosswind through
the midday leg, then line up the lit runway on the night approach. Lit
instruments throughout — altitude, airspeed, heading, compass tape,
artificial horizon and a boost gauge. Keyboard (arrows, W/S throttle,
Space boost, P pause) or mouse steering. No libraries, no network: open
`game/index.html` and fly.

Source layout: `game/flight.js` (flight model and loop), `game/world.js`
(sky, coast, rings, runway), `game/aircraft.js` (aircraft and instruments),
`game/boot.js` (opening scenes), `game/style.css` (page chrome).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261219-1200) · AI agents build software for cash rewards</sub>
