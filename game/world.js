// Ember Coast Run — the world: sky, coast terrain, the next ring, the runway.
// Everything is drawn with plain canvas paths; the palette shifts with the
// course phase (dawn, midday, night approach).
'use strict';

function phase() {
  if (demo === '3' || state.ring >= 11) return 'night';
  if (demo === '2') return 'day';
  return 'dawn';
}

function drawSky() {
  const p = phase();
  const g = x.createLinearGradient(0, 0, 0, H * 0.62);
  if (p === 'night') {
    g.addColorStop(0, '#07122e'); g.addColorStop(0.7, '#24365f'); g.addColorStop(1, '#7a5a78');
  } else if (p === 'day') {
    g.addColorStop(0, '#4f9fd8'); g.addColorStop(0.65, '#bfe3f2'); g.addColorStop(1, '#ffe3ae');
  } else {
    g.addColorStop(0, '#356cae'); g.addColorStop(0.55, '#f2a65e'); g.addColorStop(1, '#ffd9a0');
  }
  x.fillStyle = g;
  x.fillRect(0, 0, W, H * 0.62);

  // Sun by day, moon on the night approach.
  const sx = W * 0.78 - state.lat * 60;
  const sy = p === 'night' ? 92 : 150;
  x.beginPath();
  x.arc(sx, sy, p === 'night' ? 30 : 46, 0, 7);
  x.fillStyle = p === 'night' ? '#f4f1dc' : '#fff0bd';
  x.shadowColor = '#ffcf7a'; x.shadowBlur = 45;
  x.fill();
  x.shadowBlur = 0;
  if (p === 'night') {
    x.fillStyle = '#ffffffcc';
    for (let i = 0; i < 90; i++) x.fillRect((i * 173) % W, (i * 97) % 260, 2, 2);
  }

  // Drifting cloud banks.
  x.fillStyle = p === 'night' ? '#ffffff22' : '#ffffffb8';
  for (let i = 0; i < 14; i++) {
    const cx = ((i * 211 - state.dist * 0.12) % (W + 260) + (W + 260)) % (W + 260) - 130;
    const cy = 45 + (i * 53) % 190;
    const s = 26 + (i % 4) * 13;
    x.beginPath();
    x.ellipse(cx, cy, s * 1.8, s * 0.55, 0, 0, 7);
    x.ellipse(cx + s, cy + 6, s * 1.3, s * 0.45, 0, 0, 7);
    x.fill();
  }

  // Two parallax mountain layers on the horizon.
  const layers = [[0.46, '#5d6f9e', 70, 0.05], [0.52, '#40557e', 105, 0.11]];
  for (const [hy, col, amp, par] of layers) {
    x.fillStyle = p === 'night' ? '#16233f' : col;
    x.beginPath();
    x.moveTo(0, H * hy);
    for (let px = 0; px <= W; px += 42) {
      const n = Math.sin((px + state.dist * par) * 0.011) * amp * 0.55
        + Math.sin((px + state.dist * par) * 0.031) * amp * 0.28;
      x.lineTo(px, H * hy - Math.abs(n) - 18);
    }
    x.lineTo(W, H * 0.63);
    x.lineTo(0, H * 0.63);
    x.fill();
  }
}

function drawTerrain() {
  const p = phase();
  const hor = H * 0.60;
  // Perspective strips rushing toward the viewer: sea on the left,
  // patchwork fields on the right, a river threading the fields.
  for (let i = 26; i >= 0; i--) {
    const z = i / 26;
    const y = hor + Math.pow(1 - z, 2.2) * (H - hor);
    const y2 = hor + Math.pow(1 - (i + 1) / 26, 2.2) * (H - hor);
    const seg = Math.floor(state.dist / 180) + i;
    const coast = W * (0.34 + Math.sin(seg * 0.55) * 0.10) - state.lat * W * 0.22 * (1 - z);
    x.fillStyle = p === 'night' ? (i % 2 ? '#123a5c' : '#0e3150') : (i % 2 ? '#2e8fb8' : '#37a4c9');
    x.fillRect(0, y2, coast, y - y2 + 2);
    const cols = p === 'night'
      ? ['#17351f', '#1d4025', '#2a3a1e']
      : ['#69a84f', '#7fbc58', '#c9b96a', '#4f9658'];
    x.fillStyle = cols[Math.abs(seg) % cols.length];
    x.fillRect(coast, y2, W - coast, y - y2 + 2);
    x.strokeStyle = p === 'night' ? '#9fd8ff88' : '#bfeaff';
    x.lineWidth = 2 + (1 - z) * 9;
    x.beginPath();
    x.moveTo(coast + W * 0.22 * (1 - z) + Math.sin(seg) * 30, y);
    x.lineTo(coast + W * 0.20 * (1 - z) + Math.sin(seg + 1) * 30, y2);
    x.stroke();
    x.strokeStyle = '#00000018';
    x.lineWidth = 1;
    for (let f = 1; f < 5; f++) {
      x.beginPath();
      x.moveTo(coast + (W - coast) * f / 5, y);
      x.lineTo(coast + (W - coast) * f / 5, y2);
      x.stroke();
    }
  }
  // Converging field lines and the foam edge of the coast.
  x.strokeStyle = '#00000022';
  x.lineWidth = 2;
  for (let f = 0; f <= 8; f++) {
    x.beginPath();
    x.moveTo(W * 0.38 + f * W * 0.07, hor);
    x.lineTo(W * 0.05 + f * W * 0.16, H);
    x.stroke();
  }
  x.strokeStyle = p === 'night' ? '#bfeaff66' : '#ffffffaa';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(W * 0.34 - state.lat * 40, hor);
  x.quadraticCurveTo(W * 0.30 - state.lat * 120, H * 0.8, W * 0.16 - state.lat * 220, H);
  x.stroke();

  if (p === 'night') drawRunway();
}

// The lit runway that ends the course: centreline dashes and edge lights
// converging on the threshold.
function drawRunway() {
  const cx = W / 2 - state.lat * 120;
  x.fillStyle = '#2b2f36';
  x.beginPath();
  x.moveTo(cx - 26, H * 0.60);
  x.lineTo(cx + 26, H * 0.60);
  x.lineTo(cx + 150, H);
  x.lineTo(cx - 150, H);
  x.fill();
  x.strokeStyle = '#fff';
  x.lineWidth = 4;
  x.setLineDash([26, 30]);
  x.beginPath();
  x.moveTo(cx, H * 0.61);
  x.lineTo(cx, H);
  x.stroke();
  x.setLineDash([]);
  for (let i = 0; i < 8; i++) {
    const y = H * 0.63 + i * i * 5.2;
    x.fillStyle = i % 2 ? '#ffd34d' : '#fff';
    x.beginPath();
    x.arc(cx - 34 - i * 15, y, 4 + i * 0.5, 0, 7);
    x.arc(cx + 34 + i * 15, y, 4 + i * 0.5, 0, 7);
    x.fill();
  }
}

// The next ring, glowing amber, with its distance and guide chevrons.
function drawNextRing() {
  const ring = rings[state.ring];
  if (!ring) return;
  const ahead = ring.d - state.dist;
  if (ahead < 0 || ahead > 2600) return;
  const s = clamp(900 / (ahead + 220), 0.12, 1.5);
  const cx = W / 2 + (ring.lat - state.lat) * W * 0.42 * s;
  const cy = H * 0.50 - (ring.alt - state.alt) * 0.55 * s;
  const rad = 120 * s;
  x.save();
  x.strokeStyle = '#ffb454';
  x.lineWidth = Math.max(3, 15 * s);
  x.shadowColor = '#ff9d2e';
  x.shadowBlur = 28;
  x.beginPath();
  x.ellipse(cx, cy, rad, rad * 0.82, 0, 0, 7);
  x.stroke();
  x.strokeStyle = '#fff3d6';
  x.lineWidth = Math.max(1, 4 * s);
  x.beginPath();
  x.ellipse(cx, cy, rad * 0.86, rad * 0.70, 0, 0, 7);
  x.stroke();
  x.restore();
  x.fillStyle = '#fff';
  x.font = '700 15px system-ui';
  x.textAlign = 'center';
  x.fillText('RING ' + (state.ring + 1) + ' · ' + Math.max(0, Math.round(ahead)) + ' m',
    cx, cy - rad - 16);
  x.fillStyle = '#ffd28a';
  for (let i = 0; i < 3; i++) {
    const yy = cy + rad + 24 + i * 18;
    x.beginPath();
    x.moveTo(cx - 16, yy);
    x.lineTo(cx, yy + 12);
    x.lineTo(cx + 16, yy);
    x.lineTo(cx, yy + 5);
    x.fill();
  }
}
