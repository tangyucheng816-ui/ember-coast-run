// Ember Coast Run — boot: set the opening scene and start the loop.
// The ?demo= scenes freeze one moment of the course for screenshots:
// 1 dawn after ring one, 2 midday coast, 3 night final approach.
'use strict';

resetFlight();
if (demo) {
  state.msg = demo === '3' ? 'FINAL APPROACH — RUNWAY AHEAD'
    : demo === '2' ? 'CANYON COAST · RING 6'
    : 'RING 1 CLEAN  +120';
  state.msgT = 9;
  state.wind = demo === '3' ? -14 : demo === '2' ? 9 : 3;
  state.bank = demo === '2' ? -0.35 : 0.22;
  state.pitch = 0.18;
  state.t = demo === '3' ? 118 : demo === '2' ? 54 : 9;
}
requestAnimationFrame(frame);
window.__state = () => state;
