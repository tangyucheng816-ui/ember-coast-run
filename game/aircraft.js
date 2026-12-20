// Ember Coast Run — the aircraft and its lit instruments.
// Chase view from behind and above: red-and-white wings, glass canopy with
// the pilot inside, prop blur at the nose, nav lights on the wingtips.
'use strict';

function drawAircraft() {
  const cx = W / 2;
  const cy = H * 0.70 + Math.sin(state.t * 2) * 4;
  x.save();
  x.translate(cx, cy);
  x.rotate(state.bank * 0.55);

  // Speed lines streaming past the wings.
  x.strokeStyle = '#ffffff55';
  x.lineWidth = 3;
  for (let i = 0; i < 10; i++) {
    const yy = -120 + ((i * 67 + state.dist * 2) % 300);
    const xx = (i % 2 ? 1 : -1) * (190 + (i * 37) % 260);
    x.beginPath();
    x.moveTo(xx, yy);
    x.lineTo(xx + (i % 2 ? 70 : -70), yy + 18);
    x.stroke();
  }

  // Wings with amber tips.
  const wg = x.createLinearGradient(-330, 0, 330, 0);
  wg.addColorStop(0, '#b33a2b');
  wg.addColorStop(0.5, '#e8eef7');
  wg.addColorStop(1, '#b33a2b');
  x.fillStyle = wg;
  x.beginPath();
  x.moveTo(-28, 18); x.lineTo(-335, 86); x.lineTo(-318, 112); x.lineTo(-30, 58);
  x.closePath(); x.fill();
  x.beginPath();
  x.moveTo(28, 18); x.lineTo(335, 86); x.lineTo(318, 112); x.lineTo(30, 58);
  x.closePath(); x.fill();
  x.fillStyle = '#ffb454';
  x.fillRect(-335, 82, 54, 12);
  x.fillRect(281, 82, 54, 12);

  // Tailplane and fin.
  x.fillStyle = '#c8452f';
  x.beginPath();
  x.moveTo(-12, 58); x.lineTo(-92, 118); x.lineTo(-70, 132);
  x.lineTo(0, 84); x.lineTo(70, 132); x.lineTo(92, 118); x.lineTo(12, 58);
  x.fill();
  x.beginPath();
  x.moveTo(0, 38); x.lineTo(-16, 104); x.lineTo(16, 104);
  x.closePath();
  x.fillStyle = '#8f2d20';
  x.fill();

  // Fuselage with a red tail cone.
  const fg = x.createLinearGradient(0, -120, 0, 120);
  fg.addColorStop(0, '#ffffff');
  fg.addColorStop(0.55, '#cfd9e8');
  fg.addColorStop(1, '#7e8fae');
  x.fillStyle = fg;
  x.beginPath();
  x.ellipse(0, 0, 52, 128, 0, 0, 7);
  x.fill();
  x.fillStyle = '#d94f35';
  x.beginPath();
  x.ellipse(0, 86, 40, 34, 0, 0, 7);
  x.fill();

  // Canopy glass, pilot, and a highlight streak.
  const cg = x.createLinearGradient(0, -95, 0, 10);
  cg.addColorStop(0, '#bfeaff');
  cg.addColorStop(1, '#1d4e79');
  x.fillStyle = cg;
  x.beginPath();
  x.ellipse(0, -42, 34, 58, 0, 0, 7);
  x.fill();
  x.strokeStyle = '#ffffffaa';
  x.lineWidth = 3;
  x.stroke();
  x.fillStyle = '#f2c49b';
  x.beginPath(); x.arc(0, -48, 15, 0, 7); x.fill();
  x.fillStyle = '#20304d';
  x.beginPath(); x.arc(0, -56, 16, Math.PI, 0); x.fill();
  x.fillStyle = '#ffffff88';
  x.beginPath(); x.ellipse(-13, -70, 8, 24, -0.4, 0, 7); x.fill();

  // Propeller blur and spinner at the nose.
  x.fillStyle = '#ffffff2e';
  x.beginPath(); x.ellipse(0, -128, 86, 17, 0, 0, 7); x.fill();
  x.fillStyle = '#39445c';
  x.beginPath(); x.arc(0, -128, 13, 0, 7); x.fill();

  // Navigation lights: red port, green starboard.
  x.fillStyle = '#ff4444';
  x.shadowColor = '#f00'; x.shadowBlur = 16;
  x.beginPath(); x.arc(-326, 96, 7, 0, 7); x.fill();
  x.fillStyle = '#38ff88';
  x.shadowColor = '#0f0';
  x.beginPath(); x.arc(326, 96, 7, 0, 7); x.fill();
  x.restore();
}

// One round dial: ticks, an amber needle, the value and its label.
function drawGauge(cx, cy, r, label, val, min, max, unit) {
  x.save();
  x.beginPath();
  x.arc(cx, cy, r, 0, 7);
  x.fillStyle = '#101a30ee';
  x.fill();
  x.strokeStyle = '#5f76a8';
  x.lineWidth = 2;
  x.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.5;
    x.strokeStyle = '#cfe0ff';
    x.beginPath();
    x.moveTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
    x.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    x.stroke();
  }
  const a = Math.PI * 0.75 + clamp((val - min) / (max - min), 0, 1) * Math.PI * 1.5;
  x.strokeStyle = '#ffb454';
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(cx, cy);
  x.lineTo(cx + Math.cos(a) * (r - 12), cy + Math.sin(a) * (r - 12));
  x.stroke();
  x.fillStyle = '#fff';
  x.font = '800 17px system-ui';
  x.textAlign = 'center';
  x.fillText(Math.round(val) + unit, cx, cy + r * 0.55);
  x.fillStyle = '#9fb0d8';
  x.font = '700 10px system-ui';
  x.fillText(label, cx, cy - r * 0.42);
  x.restore();
}

function drawInstruments() {
  // Flight-data block, top left: altitude, airspeed, heading, next ring.
  x.fillStyle = '#0d1730d9';
  x.beginPath(); x.roundRect(18, 18, 248, 118, 14); x.fill();
  x.strokeStyle = '#41598c'; x.stroke();
  x.textAlign = 'left';
  x.font = '700 12px system-ui';
  x.fillStyle = '#9fb0d8';
  x.fillText('ALTITUDE', 34, 44);
  x.fillText('AIRSPEED', 150, 44);
  x.fillText('HEADING', 34, 96);
  x.fillText('NEXT RING', 150, 96);
  x.font = '800 27px system-ui';
  x.fillStyle = '#fff';
  x.fillText(Math.round(state.alt) + ' m', 34, 74);
  x.fillText(Math.round(state.speed) + ' kt', 150, 74);
  x.fillText(String(Math.round((state.heading % 360 + 360) % 360)).padStart(3, '0') + '°', 34, 124);
  const ring = rings[state.ring];
  x.fillText(ring ? Math.max(0, Math.round(ring.d - state.dist)) + ' m' : 'RUNWAY', 150, 124);
  // Crosswind readout under the data block.
  x.font = '700 13px system-ui';
  x.fillStyle = '#ffd28a';
  const windArrow = state.wind >= 0 ? '→' : '←';
  x.fillText('WIND ' + windArrow + ' ' + Math.abs(Math.round(state.wind)) + ' kt', 34, 158);

  // Compass tape across the top centre.
  x.fillStyle = '#0d1730cc';
  x.beginPath(); x.roundRect(W / 2 - 190, 16, 380, 42, 12); x.fill();
  x.strokeStyle = '#41598c'; x.stroke();
  x.font = '700 14px system-ui';
  x.textAlign = 'center';
  for (let d = -60; d <= 60; d += 15) {
    const hd = Math.round(((state.heading + d) % 360 + 360) % 360);
    const px = W / 2 + d * 3;
    x.fillStyle = d === 0 ? '#ffb454' : '#cfe0ff';
    x.fillText(hd % 90 === 0 ? ['N', 'E', 'S', 'W'][hd / 90] : hd, px, 43);
  }
  x.fillStyle = '#ffb454';
  x.beginPath();
  x.moveTo(W / 2 - 8, 58); x.lineTo(W / 2 + 8, 58); x.lineTo(W / 2, 68);
  x.fill();

  // Dials in the bottom corners.
  drawGauge(92, H - 86, 62, 'ALT', state.alt, 0, 1000, 'm');
  drawGauge(224, H - 86, 62, 'SPEED', state.speed, 40, 220, 'kt');
  drawGauge(W - 92, H - 86, 62, 'BOOST', state.boost, 0, 100, '%');

  // Artificial horizon with the amber aircraft symbol.
  x.save();
  x.beginPath(); x.arc(W - 224, H - 86, 62, 0, 7); x.clip();
  x.translate(W - 224, H - 86);
  x.rotate(-state.bank * 0.6);
  x.fillStyle = '#3d8fd1';
  x.fillRect(-70, -70 + state.pitch * 40, 140, 70);
  x.fillStyle = '#8a6238';
  x.fillRect(-70, state.pitch * 40, 140, 70);
  x.strokeStyle = '#fff';
  x.lineWidth = 3;
  x.beginPath();
  x.moveTo(-70, state.pitch * 40);
  x.lineTo(70, state.pitch * 40);
  x.stroke();
  x.restore();
  x.beginPath(); x.arc(W - 224, H - 86, 62, 0, 7);
  x.strokeStyle = '#5f76a8'; x.lineWidth = 2; x.stroke();
  x.strokeStyle = '#ffb454';
  x.lineWidth = 4;
  x.beginPath();
  x.moveTo(W - 258, H - 86); x.lineTo(W - 238, H - 86);
  x.lineTo(W - 224, H - 74); x.lineTo(W - 210, H - 86); x.lineTo(W - 190, H - 86);
  x.stroke();

  // Ring verdict banner.
  if (state.msgT > 0) {
    x.fillStyle = '#0d1730e6';
    x.beginPath(); x.roundRect(W / 2 - 250, 86, 500, 54, 14); x.fill();
    x.strokeStyle = '#ffb454'; x.stroke();
    x.fillStyle = '#ffd28a';
    x.font = '800 24px system-ui';
    x.textAlign = 'center';
    x.fillText(state.msg, W / 2, 121);
  }

  // Pause and course-complete overlays.
  if (state.paused || state.done) {
    x.fillStyle = '#081020b8';
    x.fillRect(0, 0, W, H);
    x.fillStyle = '#fff';
    x.textAlign = 'center';
    x.font = '900 52px system-ui';
    x.fillText(state.done ? 'COURSE COMPLETE' : 'PAUSED', W / 2, H / 2 - 10);
    x.font = '600 21px system-ui';
    x.fillStyle = '#cfe0ff';
    x.fillText(
      state.done
        ? 'Score ' + state.score + ' · Time ' + fmtTime(state.t) + ' · Press Restart to fly again'
        : 'Press P to resume',
      W / 2, H / 2 + 34);
  }
}
