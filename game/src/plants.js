// Bespoke botanical plant sprite renderer: recognizable silhouettes at every growth stage (1..4).

import { CROPS } from './crops.js';

export function drawPlantSprite(ctx, plot, stage, time) {
  if (!plot.cropId || stage <= 0) return;
  const cx = plot.x + plot.size * 0.5;
  const cy = plot.y + plot.size * 0.56;
  const sway = Math.sin(time * 2.2 + plot.bedId * 1.7 + plot.col) * (stage >= 3 ? 2.2 : 1.0);

  ctx.save();
  ctx.translate(cx, cy);

  // Stage 1: Freshly sown seeds nestled in soil mounds
  if (stage === 1) {
    ctx.fillStyle = '#3b2414';
    for (const [ox, oy] of [[-14, 8], [0, 12], [14, 7]]) {
      ctx.beginPath();
      ctx.ellipse(ox, oy, 7, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e8cf9d';
      ctx.beginPath();
      ctx.ellipse(ox, oy - 1, 3.2, 2, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3b2414';
    }
    ctx.restore();
    return;
  }

  // Stage 2: Tender twin-leaf botanical sprout
  if (stage === 2) {
    ctx.strokeStyle = '#538d42';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.quadraticCurveTo(sway * 0.5, 2, sway, -8);
    ctx.stroke();

    drawLeaf(ctx, sway - 2, -4, -0.65, 13, 6, '#74b857');
    drawLeaf(ctx, sway + 2, -6, 0.6, 13, 6, '#87cc68');
    ctx.restore();
    return;
  }

  // Stage 3 (budding) & Stage 4 (ripe harvestable)
  const ripe = stage === 4;
  const crop = CROPS[plot.cropId];

  if (plot.cropId === 'radish') {
    // Leafy crown
    drawLeaf(ctx, -6 + sway, -12, -0.8, 22, 9, '#4c8e43');
    drawLeaf(ctx, 6 + sway, -12, 0.8, 22, 9, '#5ca34f');
    drawLeaf(ctx, sway, -16, 0, 20, 8, '#72b85f');
    if (ripe) {
      // Plump ruby radish peeking from soil
      ctx.fillStyle = crop.color;
      ctx.strokeStyle = '#6b1424';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(0, 8, 17, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = crop.accent;
      ctx.beginPath();
      ctx.ellipse(-5, 3, 5, 3.5, -0.4, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#b9384f';
      ctx.beginPath();
      ctx.ellipse(0, 11, 9, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.cropId === 'saffron') {
    // Slender grass blades
    ctx.strokeStyle = '#4e8a48';
    ctx.lineWidth = 2.6;
    for (const dx of [-12, -5, 4, 12]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.4, 16);
      ctx.quadraticCurveTo(dx + sway, -2, dx * 1.2 + sway, -18);
      ctx.stroke();
    }
    if (ripe) {
      // Violet crocus cup with golden saffron stigmas
      for (const a of [-0.55, 0, 0.55]) {
        drawLeaf(ctx, sway, -8, a, 19, 8, '#9556d6');
      }
      ctx.strokeStyle = '#ff9f1c';
      ctx.lineWidth = 2.5;
      for (const dx of [-4, 0, 4]) {
        ctx.beginPath();
        ctx.moveTo(sway, -8);
        ctx.lineTo(sway + dx, -23);
        ctx.stroke();
      }
    } else {
      drawLeaf(ctx, sway, -10, 0, 11, 5, '#7e48b5');
    }
  } else if (plot.cropId === 'sunberry') {
    // Rounded lush bush
    ctx.fillStyle = '#3c7a3b';
    for (const [bx, by, br] of [[-12, 2, 16], [12, 2, 16], [0, -8, 19]]) {
      ctx.beginPath();
      ctx.arc(bx + sway * 0.5, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5fa455';
    ctx.beginPath();
    ctx.arc(-4 + sway * 0.5, -10, 11, 0, Math.PI * 2);
    ctx.fill();
    if (ripe) {
      for (const [fx, fy] of [[-14, 0], [0, -13], [13, -1], [-4, 8], [10, 9]]) {
        ctx.fillStyle = crop.color;
        ctx.beginPath();
        ctx.arc(fx + sway * 0.5, fy, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.accent;
        ctx.beginPath();
        ctx.arc(fx - 1.8 + sway * 0.5, fy - 1.8, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (plot.cropId === 'lavender') {
    // Fragrant silver-sage stems with violet flower spikes
    for (const [dx, h] of [[-14, 30], [-5, 36], [5, 35], [14, 29]]) {
      ctx.strokeStyle = '#6c9170';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(dx * 0.4, 16);
      ctx.lineTo(dx + sway, 16 - h);
      ctx.stroke();
      const buds = ripe ? 5 : 2;
      for (let b = 0; b < buds; b++) {
        ctx.fillStyle = b % 2 === 0 ? crop.color : crop.accent;
        ctx.beginPath();
        ctx.ellipse(dx + sway, 16 - h + b * 4.5, 4.2, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (plot.cropId === 'pumpkin') {
    // Broad curling vine leaves
    drawLeaf(ctx, -18, 6, -1.1, 22, 12, '#417d3b');
    drawLeaf(ctx, 18, 6, 1.1, 22, 12, '#4c8e43');
    if (ripe) {
      // Ribbed heirloom pumpkin
      ctx.fillStyle = '#c85a17';
      ctx.beginPath();
      ctx.ellipse(-10, 4, 14, 17, 0, 0, Math.PI * 2);
      ctx.ellipse(10, 4, 14, 17, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(0, 5, 14, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.beginPath();
      ctx.ellipse(-3, -1, 5, 9, -0.15, 0, Math.PI * 2);
      ctx.fill();
      // Curly stem
      ctx.strokeStyle = '#4e6e2c';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(4, -22, 10, -20);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#7ea84c';
      ctx.beginPath();
      ctx.arc(0, 6, 11, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle golden harvest-ready glint
  if (ripe) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 5 + plot.col * 1.4);
    ctx.fillStyle = `rgba(255, 241, 168, ${pulse.toFixed(2)})`;
    drawStar(ctx, 20, -20, 6, 2.4);
  }

  ctx.restore();
}

function drawLeaf(ctx, x, y, angle, rx, ry, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -rx * 0.45, ry, rx * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStar(ctx, x, y, outerR, innerR) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (Math.PI * i) / 4;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}
