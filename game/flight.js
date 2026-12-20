// Ember Coast Run — flight model, input and the main loop.
// A chase-view arcade flight: thread 12 sky-rings over a coast, then the
// runway lights come up for the final approach. Keyboard and mouse both steer.
'use strict';

const cv = document.getElementById('c');
const x = cv.getContext('2d');
const W = cv.width;
const H = cv.height;

const query = new URLSearchParams(location.search);
const demo = query.get('demo'); // 1 dawn start, 2 midday coast, 3 night approach

const keys = {};
let mouse = null;
let state = null;

// The course: twelve rings strung down the coast, alternating sides and heights.
const rings = Array.from({ length: 12 }, (_, i) => ({
  d: 1100 + i * 950,
  lat: Math.sin(i * 1.7) * 0.55,
  alt: 380 + ((i * 137) % 340),
}));

function resetFlight() {
  state = {
    t: 0, dist: 0, lat: 0, alt: 420, speed: 118, heading: 42,
    bank: 0, pitch: 0, ring: 0, score: 0, wind: 0,
    paused: false, done: false, msg: '', msgT: 0, boost: 100,
  };
  if (demo === '1') { state.dist = 900; state.ring = 1; state.score = 120; }
  if (demo === '2') {
    state.dist = 5200; state.ring = 5; state.score = 640;
    state.alt = 610; state.speed = 146; state.heading = 118; state.lat = -0.25;
  }
  if (demo === '3') {
    state.dist = 11200; state.ring = 11; state.score = 1580;
    state.alt = 260; state.speed = 104; state.heading = 355; state.lat = 0.1;
  }
}

function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function fmtTime(t) {
  return Math.floor(t / 60) + ':' + (t % 60).toFixed(1).padStart(4, '0');
}

addEventListener('keydown', (e) => {
  keys[e.key.toLowerCase()] = true;
  if (e.key === ' ') e.preventDefault();
  if (e.key.toLowerCase() === 'p') state.paused = !state.paused;
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
cv.addEventListener('mousemove', (e) => {
  const r = cv.getBoundingClientRect();
  mouse = {
    x: (e.clientX - r.left) / r.width * 2 - 1,
    y: (e.clientY - r.top) / r.height * 2 - 1,
  };
});
document.getElementById('restart').onclick = resetFlight;

// One physics step: bank and pitch ease toward the pilot's input, speed
// answers throttle, boost and climb, and crossing a ring plane scores by
// how close to its centre the aircraft passed.
function stepFlight(dt) {
  state.t += dt;
  let bankIn = (keys.arrowright ? 1 : 0) - (keys.arrowleft ? 1 : 0);
  let pitchIn = (keys.arrowup ? 1 : 0) - (keys.arrowdown ? 1 : 0);
  if (mouse && !bankIn && !pitchIn) {
    bankIn = clamp(mouse.x * 1.4, -1, 1);
    pitchIn = clamp(-mouse.y * 1.2, -1, 1);
  }
  state.bank = lerp(state.bank, bankIn, dt * 5);
  state.pitch = lerp(state.pitch, pitchIn, dt * 5);
  // A coastal crosswind builds down the course and pushes the aircraft
  // sideways; crabbing into it is part of threading the late rings.
  state.wind = Math.sin(state.dist * 0.00045) * (4 + state.ring * 1.6);
  state.lat = clamp(state.lat + (state.bank * 0.55 + state.wind * 0.006) * dt, -1.15, 1.15);
  state.alt = clamp(state.alt + state.pitch * dt * 150, 90, 980);
  state.heading = (state.heading + state.bank * dt * 26 + 360) % 360;
  if (keys.w) state.speed += dt * 34;
  if (keys.s) state.speed -= dt * 40;
  if (keys[' '] && state.boost > 0) {
    state.speed += dt * 55;
    state.boost = Math.max(0, state.boost - dt * 26);
  } else {
    state.boost = Math.min(100, state.boost + dt * 7);
  }
  state.speed = clamp(state.speed - state.pitch * dt * 9, 62, 215);
  state.dist += state.speed * dt * 2.1;

  const ring = rings[state.ring];
  if (ring && state.dist >= ring.d) {
    const off = Math.hypot(state.lat - ring.lat, (state.alt - ring.alt) / 520);
    if (off < 0.42) {
      const pts = Math.round(160 - off * 180);
      state.score += pts;
      state.msg = 'RING ' + (state.ring + 1) + ' CLEAN  +' + pts;
    } else {
      state.score += 25;
      state.msg = 'RING MISSED  +25';
    }
    state.msgT = 2.2;
    state.ring++;
    if (state.ring >= 12) {
      state.done = true;
      state.score += Math.max(0, 600 - Math.round(state.t * 4));
    }
  }
  if (state.msgT > 0) state.msgT -= dt;
}

function syncHud() {
  document.getElementById('rings').textContent = state.ring + ' / 12';
  document.getElementById('time').textContent = fmtTime(state.t);
  document.getElementById('score').textContent = state.score;
  const dots = document.querySelectorAll('#dots i');
  dots.forEach((d, i) => d.classList.toggle('on', i < state.ring));
}

let lastFrame = performance.now();
function frame(now) {
  const dt = demo ? 0 : Math.min(0.033, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!state.paused && !state.done && dt > 0) stepFlight(dt);
  drawSky();
  drawTerrain();
  drawNextRing();
  drawAircraft();
  drawInstruments();
  syncHud();
  requestAnimationFrame(frame);
}
