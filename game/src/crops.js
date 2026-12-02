// Every plant, drawn by code — no image files. One function per crop, one shape per growth
// stage, so each plant is recognisable from a sprout to its fruit. `cx` is the plant's centre,
// `baseY` the soil line it grows from, `s` its size, `time` the clock that makes it sway.
function leaf(ctx, x, y, angle, len, wid, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, wid / 2, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y0, y1, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, y0);
  ctx.lineTo(x, y1);
  ctx.stroke();
}

function fruit(ctx, x, y, r, color, dark) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.25, 0, Math.PI * 2);
  ctx.fill();
}

function seeds(ctx, cx, baseY, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy] of [[-0.16, -0.02], [0, -0.06], [0.16, -0.02]]) {
    ctx.beginPath();
    ctx.arc(cx + dx * s, baseY + dy * s, s * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sprout(ctx, cx, baseY, s, time, phase, color) {
  const sway = Math.sin(time * 1.4 + phase) * 0.06;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway);
  stem(ctx, 0, 0, -s * 0.22, color, Math.max(2, s * 0.03));
  leaf(ctx, 0, -s * 0.2, -0.7, s * 0.2, s * 0.11, color);
  leaf(ctx, 0, -s * 0.2, 0.7, s * 0.2, s * 0.11, color);
  ctx.restore();
}

function drawLettuce(ctx, stage, cx, baseY, s, time, phase) {
  if (stage === 0) return seeds(ctx, cx, baseY, s, '#5c4a33');
  if (stage === 1) return sprout(ctx, cx, baseY, s, time, phase, '#7dc242');
  const sway = Math.sin(time * 1.2 + phase) * 0.04;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway);
  if (stage === 2) {
    for (const [dx, dy, r] of [[-0.2, -0.1, 0.16], [0.2, -0.1, 0.16], [0, -0.2, 0.2], [-0.1, -0.05, 0.14], [0.12, -0.04, 0.14]]) {
      ctx.fillStyle = '#7dc242';
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#4e8f2a';
    ctx.beginPath();
    ctx.arc(0, -s * 0.16, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8d94e';
    ctx.beginPath();
    ctx.arc(0, -s * 0.2, s * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c9ec7a';
    ctx.beginPath();
    ctx.arc(-s * 0.05, -s * 0.24, s * 0.12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCarrot(ctx, stage, cx, baseY, s, time, phase) {
  if (stage === 0) return seeds(ctx, cx, baseY, s, '#5c4a33');
  if (stage === 1) return sprout(ctx, cx, baseY, s, time, phase, '#5aa844');
  const sway = Math.sin(time * 1.5 + phase) * 0.05;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway);
  for (const angle of [-0.9, -0.45, 0, 0.45, 0.9]) {
    leaf(ctx, 0, -s * 0.1, angle, s * (stage === 2 ? 0.34 : 0.4), s * 0.09, stage === 2 ? '#5aa844' : '#3f8f33');
  }
  if (stage === 3) {
    ctx.fillStyle = '#e8823a';
    ctx.beginPath();
    ctx.moveTo(-s * 0.1, -s * 0.02);
    ctx.lineTo(s * 0.1, -s * 0.02);
    ctx.lineTo(0, s * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f49a4b';
    ctx.beginPath();
    ctx.moveTo(-s * 0.07, -s * 0.02);
    ctx.lineTo(s * 0.07, -s * 0.02);
    ctx.lineTo(0, s * 0.1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSunflower(ctx, stage, cx, baseY, s, time, phase) {
  if (stage === 0) return seeds(ctx, cx, baseY, s, '#5c4a33');
  if (stage === 1) return sprout(ctx, cx, baseY, s, time, phase, '#5aa844');
  const sway = Math.sin(time * 1.1 + phase) * 0.05;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway);
  const h = stage === 2 ? s * 0.55 : s * 0.72;
  stem(ctx, 0, 0, -h, '#4e8f2a', Math.max(3, s * 0.045));
  leaf(ctx, 0, -h * 0.45, -0.8, s * 0.24, s * 0.13, '#5aa844');
  leaf(ctx, 0, -h * 0.65, 0.8, s * 0.24, s * 0.13, '#5aa844');
  if (stage === 3) {
    ctx.fillStyle = '#f2c230';
    for (let i = 0; i < 10; i += 1) {
      const a = (i / 10) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * s * 0.2, -h - s * 0.02 + Math.sin(a) * s * 0.2, s * 0.09, s * 0.05, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.arc(0, -h - s * 0.02, s * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d3d22';
    for (const [dx, dy] of [[-0.05, -0.05], [0.05, -0.02], [0, 0.05], [-0.02, 0.06]]) {
      ctx.beginPath();
      ctx.arc(dx * s, -h - s * 0.02 + dy * s, s * 0.02, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    leaf(ctx, 0, -h, -0.5, s * 0.16, s * 0.1, '#5aa844');
    leaf(ctx, 0, -h, 0.5, s * 0.16, s * 0.1, '#5aa844');
  }
  ctx.restore();
}

function drawTomato(ctx, stage, cx, baseY, s, time, phase) {
  if (stage === 0) return seeds(ctx, cx, baseY, s, '#5c4a33');
  if (stage === 1) return sprout(ctx, cx, baseY, s, time, phase, '#5aa844');
  const sway = Math.sin(time * 1.3 + phase) * 0.04;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway);
  stem(ctx, 0, 0, -s * 0.34, '#4e8f2a', Math.max(3, s * 0.04));
  for (const [dx, dy, a] of [[-0.16, -0.14, -0.8], [0.16, -0.16, 0.8], [-0.1, -0.28, -0.5], [0.12, -0.3, 0.5], [0, -0.2, 0]]) {
    leaf(ctx, dx * s, dy * s, a, s * 0.22, s * 0.12, stage === 2 ? '#5aa844' : '#3f8f33');
  }
  if (stage === 3) {
    fruit(ctx, -s * 0.18, -s * 0.16, s * 0.1, '#d94f3d', '#e8604a');
    fruit(ctx, s * 0.18, -s * 0.22, s * 0.11, '#e8604a', '#d94f3d');
    fruit(ctx, s * 0.02, -s * 0.34, s * 0.1, '#d94f3d', '#e8604a');
  }
  ctx.restore();
}

function drawStrawberry(ctx, stage, cx, baseY, s, time, phase) {
  if (stage === 0) return seeds(ctx, cx, baseY, s, '#5c4a33');
  if (stage === 1) return sprout(ctx, cx, baseY, s, time, phase, '#5aa844');
  const sway = Math.sin(time * 1.6 + phase) * 0.05;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway);
  for (const [dx, dy, a] of [[-0.18, -0.08, -0.9], [0.18, -0.08, 0.9], [-0.08, -0.18, -0.4], [0.1, -0.18, 0.4], [0, -0.1, 0]]) {
    leaf(ctx, dx * s, dy * s, a, s * (stage === 2 ? 0.2 : 0.24), s * 0.11, '#4e8f2a');
  }
  if (stage === 3) {
    for (const [dx, dy] of [[-0.16, -0.04], [0.16, -0.06], [0, -0.1]]) {
      ctx.fillStyle = '#e84a6f';
      ctx.beginPath();
      ctx.moveTo(dx * s, dy * s - s * 0.09);
      ctx.quadraticCurveTo(dx * s + s * 0.09, dy * s - s * 0.02, dx * s, dy * s + s * 0.08);
      ctx.quadraticCurveTo(dx * s - s * 0.09, dy * s - s * 0.02, dx * s, dy * s - s * 0.09);
      ctx.fill();
      ctx.fillStyle = '#ff8ba0';
      ctx.beginPath();
      ctx.arc(dx * s - s * 0.02, dy * s - s * 0.03, s * 0.018, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawPumpkin(ctx, stage, cx, baseY, s, time, phase) {
  if (stage === 0) return seeds(ctx, cx, baseY, s, '#5c4a33');
  if (stage === 1) return sprout(ctx, cx, baseY, s, time, phase, '#5aa844');
  const sway = Math.sin(time * 1.0 + phase) * 0.03;
  ctx.save();
  ctx.translate(cx, baseY);
  ctx.rotate(sway);
  for (const [dx, dy, r] of [[-0.24, -0.1, 0.2], [0.24, -0.12, 0.2], [0, -0.2, 0.22], [-0.12, -0.05, 0.16], [0.14, -0.06, 0.16]]) {
    ctx.fillStyle = stage === 2 ? '#5aa844' : '#3f8f33';
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 3) {
    ctx.fillStyle = '#e87a24';
    ctx.beginPath();
    ctx.ellipse(0, -s * 0.1, s * 0.3, s * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85f14';
    ctx.lineWidth = Math.max(2, s * 0.02);
    for (const dx of [-0.14, 0, 0.14]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, -s * 0.1, s * 0.05, s * 0.22, 0, -Math.PI / 2.4, Math.PI / 2.4);
      ctx.stroke();
    }
    ctx.fillStyle = '#f08c30';
    ctx.beginPath();
    ctx.arc(-s * 0.08, -s * 0.18, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
    stem(ctx, 0, -s * 0.32, -s * 0.42, '#4e8f2a', Math.max(2, s * 0.03));
  }
  ctx.restore();
}

const DRAWERS = {
  lettuce: drawLettuce,
  carrot: drawCarrot,
  sunflower: drawSunflower,
  tomato: drawTomato,
  strawberry: drawStrawberry,
  pumpkin: drawPumpkin,
};

/** Draw one crop at its growth stage. A tiny sparkle marks a ripe crop. */
export function drawCrop(ctx, crop, stage, cx, baseY, s, time, phase) {
  const draw = DRAWERS[crop.id];
  if (draw) draw(ctx, stage, cx, baseY, s, time, phase);
  if (stage === 3) {
    const tw = 0.5 + 0.5 * Math.sin(time * 3 + phase * 2);
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.45 * tw;
    ctx.fillStyle = '#fff6b0';
    ctx.beginPath();
    ctx.arc(cx + s * 0.28, baseY - s * 0.5, s * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

/** A small icon of a crop (its ripe fruit) for shop rows and the basket. */
export function drawCropIcon(ctx, crop, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  if (crop.id === 'lettuce') {
    ctx.fillStyle = '#a8d94e';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7dc242';
    ctx.beginPath();
    ctx.arc(0, r * 0.25, r * 0.7, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.fillStyle = '#e8823a';
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.2);
    ctx.lineTo(r * 0.6, -r * 0.2);
    ctx.lineTo(0, r);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#5aa844';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.5, r * 0.5, r * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'sunflower') {
    ctx.fillStyle = '#f2c230';
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6, r * 0.45, r * 0.22, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a5230';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'tomato') {
    fruit(ctx, 0, 0, r * 0.85, '#d94f3d', '#e8604a');
  } else if (crop.id === 'strawberry') {
    ctx.fillStyle = '#e84a6f';
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.8);
    ctx.quadraticCurveTo(r * 0.9, -r * 0.1, 0, r * 0.9);
    ctx.quadraticCurveTo(-r * 0.9, -r * 0.1, 0, -r * 0.8);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e87a24';
    ctx.beginPath();
    ctx.ellipse(0, 0, r, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
