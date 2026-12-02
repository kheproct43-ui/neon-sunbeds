// Bespoke hand-illustrated botanical plant sprites across 4 growth stages + mini icons for seed/harvest UI.

import { CROPS } from './crops.js';

export function drawPlantSprite(ctx, plot, stage, time) {
  if (!plot.cropId || stage <= 0) return;
  const cx = plot.x + plot.size * 0.5;
  const cy = plot.y + plot.size * 0.56;
  const sway = Math.sin(time * 2.1 + plot.bedId * 1.7 + plot.col * 1.1) * (stage >= 3 ? 2.2 : 1.0);

  ctx.save();
  ctx.translate(cx, cy);

  // Soft cast soil shadow beneath plant
  ctx.fillStyle = 'rgba(20, 11, 5, 0.28)';
  ctx.beginPath();
  ctx.ellipse(2, 16, stage === 1 ? 20 : stage === 2 ? 12 : 24, stage === 1 ? 6 : 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stage 1: Freshly sown seeds nestled in tilled soil mounds (distinct seed shape per crop)
  if (stage === 1) {
    const seedColor = plot.cropId === 'pumpkin' ? '#f4e0b2'
      : plot.cropId === 'radish' ? '#b86c58'
      : plot.cropId === 'saffron' ? '#c99f6d'
      : plot.cropId === 'lavender' ? '#9e88c2'
      : '#d99e4e';
    for (const [ox, oy] of [[-15, 9], [0, 13], [15, 8]]) {
      ctx.fillStyle = '#361f10';
      ctx.beginPath();
      ctx.ellipse(ox, oy, 7.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = seedColor;
      ctx.beginPath();
      ctx.ellipse(ox, oy - 1.2, plot.cropId === 'pumpkin' ? 4.4 : 3.2, 2.2, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // Stage 2: Tender twin-leaf botanical sprout with midribs & dew glint
  if (stage === 2) {
    ctx.strokeStyle = '#4c863e';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 15);
    ctx.quadraticCurveTo(sway * 0.4, 3, sway, -8);
    ctx.stroke();

    drawVeinedLeaf(ctx, sway - 2, -4, -0.68, 15, 6.8, '#6fb553', '#96d978');
    drawVeinedLeaf(ctx, sway + 2, -6, 0.64, 15, 6.8, '#7fc760', '#a9e68b');

    // Tiny morning dew drop
    ctx.fillStyle = 'rgba(220, 248, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(sway + 7, -11, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // Stage 3 (budding) & Stage 4 (ripe harvestable)
  const ripe = stage === 4;
  const crop = CROPS[plot.cropId];

  if (plot.cropId === 'radish') {
    // Lush radish leaf rosette
    drawVeinedLeaf(ctx, -10 + sway, -9, -0.95, 22, 9.5, '#3e7d38', '#68ad5b');
    drawVeinedLeaf(ctx, 10 + sway, -9, 0.95, 22, 9.5, '#4c8e43', '#77bd69');
    drawVeinedLeaf(ctx, -4 + sway, -14, -0.35, 24, 9.5, '#599e4d', '#86cc76');
    drawVeinedLeaf(ctx, 4 + sway, -14, 0.35, 24, 9.5, '#68b058', '#95da84');
    if (ripe) {
      // Plump ruby radish peeking from soil with white root tip
      ctx.fillStyle = '#f5e8d8';
      ctx.beginPath();
      ctx.moveTo(-6, 17);
      ctx.lineTo(0, 26);
      ctx.lineTo(6, 17);
      ctx.closePath();
      ctx.fill();

      const grad = ctx.createRadialGradient(-5, 3, 2, 0, 8, 19);
      grad.addColorStop(0, '#ff6982');
      grad.addColorStop(0.55, crop.color);
      grad.addColorStop(1, '#8c172c');
      ctx.fillStyle = grad;
      ctx.strokeStyle = '#631020';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 8, 17.5, 15.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Specular sheen
      ctx.fillStyle = 'rgba(255, 220, 228, 0.65)';
      ctx.beginPath();
      ctx.ellipse(-6, 2.5, 5.2, 3.2, -0.45, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = '#ba354d';
      ctx.beginPath();
      ctx.ellipse(0, 12, 10, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (plot.cropId === 'saffron') {
    // Graceful grass blades with pale center stripe
    for (const dx of [-14, -7, 0, 7, 14]) {
      ctx.strokeStyle = dx % 2 === 0 ? '#3f783b' : '#53944c';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(dx * 0.32, 16);
      ctx.quadraticCurveTo(dx + sway * 0.8, -1, dx * 1.25 + sway, -19);
      ctx.stroke();
    }
    if (ripe) {
      // Layered violet crocus chalice + crimson-gold saffron threads
      for (const [a, col] of [[-0.65, '#7c3fb8'], [0.65, '#7c3fb8'], [-0.28, '#9c5ce0'], [0.28, '#9c5ce0'], [0, '#b57bf0']]) {
        drawVeinedLeaf(ctx, sway, -6, a, 21, 7.2, col, '#d8b7ff');
      }
      ctx.strokeStyle = '#ff6d00';
      ctx.lineWidth = 2.4;
      for (const dx of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.moveTo(sway, -8);
        ctx.quadraticCurveTo(sway + dx * 0.6, -18, sway + dx * 1.3, -25);
        ctx.stroke();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(sway + dx * 1.3, -25, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      drawVeinedLeaf(ctx, sway, -9, -0.15, 13, 5, '#7e48b5', '#b98be8');
      drawVeinedLeaf(ctx, sway, -9, 0.15, 13, 5, '#9158cc', '#c79ef0');
    }
  } else if (plot.cropId === 'sunberry') {
    // Layered Mediterranean sunberry shrub
    const tufts = [[-14, 4, 15, '#2f6530'], [14, 4, 15, '#2f6530'], [0, 6, 17, '#387638'], [-10, -4, 14, '#458a43'], [10, -4, 14, '#458a43'], [0, -10, 17, '#549d4e']];
    for (const [bx, by, br, col] of tufts) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx + sway * 0.45, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#73be66';
    ctx.beginPath();
    ctx.arc(-5 + sway * 0.45, -13, 8.5, 0, Math.PI * 2);
    ctx.fill();

    if (ripe) {
      for (const [fx, fy] of [[-14, 1], [0, -14], [14, -1], [-5, 8], [9, 9], [1, -2]]) {
        ctx.fillStyle = '#b34d0e';
        ctx.beginPath();
        ctx.arc(fx + sway * 0.45, fy + 1, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.color;
        ctx.beginPath();
        ctx.arc(fx + sway * 0.45, fy, 5.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = crop.accent;
        ctx.beginPath();
        ctx.arc(fx - 1.8 + sway * 0.45, fy - 1.8, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      // Unripe green berries
      for (const [fx, fy] of [[-10, 2], [0, -8], [10, 3]]) {
        ctx.fillStyle = '#a4d468';
        ctx.beginPath();
        ctx.arc(fx + sway * 0.45, fy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (plot.cropId === 'lavender') {
    // Silver-sage botanical stems with dense aromatic violet spikes
    for (const [dx, h] of [[-16, 29], [-8, 36], [0, 40], [8, 36], [16, 28]]) {
      ctx.strokeStyle = '#6f9674';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(dx * 0.35, 16);
      ctx.quadraticCurveTo(dx * 0.7 + sway * 0.5, 16 - h * 0.5, dx + sway, 16 - h);
      ctx.stroke();

      const buds = ripe ? 6 : 3;
      for (let b = 0; b < buds; b++) {
        const bx = dx + sway * (1 - b * 0.08);
        const by = 16 - h + b * 4.2;
        ctx.fillStyle = b % 2 === 0 ? crop.color : crop.accent;
        ctx.beginPath();
        ctx.ellipse(bx - 1.8, by, 3.2, 2.4, -0.3, 0, Math.PI * 2);
        ctx.ellipse(bx + 1.8, by, 3.2, 2.4, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (plot.cropId === 'pumpkin') {
    // Broad curling vine leaves + tendril
    drawVeinedLeaf(ctx, -20, 6, -1.15, 24, 12.5, '#3b7535', '#65a659');
    drawVeinedLeaf(ctx, 20, 6, 1.15, 24, 12.5, '#488840', '#74b866');
    drawVeinedLeaf(ctx, 0, -6, 0, 20, 11, '#3f7e38', '#6aad5e');

    if (ripe) {
      // Ribbed heirloom pumpkin with deep grooves & curly stem
      ctx.fillStyle = '#b84b10';
      ctx.strokeStyle = '#6e2806';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(-12, 5, 13, 16.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(12, 5, 13, 16.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#de6b1f';
      ctx.beginPath();
      ctx.ellipse(0, 6, 14.5, 18.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = crop.accent;
      ctx.beginPath();
      ctx.ellipse(-4, -1, 4.8, 9.5, -0.15, 0, Math.PI * 2);
      ctx.fill();

      // Curly woody stem
      ctx.strokeStyle = '#486626';
      ctx.lineWidth = 4.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.quadraticCurveTo(3, -23, 11, -21);
      ctx.stroke();
    } else {
      // Stage 3: Green developing gourd + golden squash blossom
      ctx.fillStyle = '#6f9c42';
      ctx.beginPath();
      ctx.ellipse(0, 7, 11, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Golden squash blossom
      ctx.fillStyle = '#ffbe2e';
      for (const a of [-0.5, 0, 0.5]) {
        drawVeinedLeaf(ctx, 10, -4, a + 0.4, 11, 4.5, '#ffbe2e', '#ffe484');
      }
    }
  }

  // Subtle golden harvest-ready glint
  if (ripe) {
    const pulse = 0.6 + 0.4 * Math.sin(time * 5 + plot.col * 1.4);
    ctx.fillStyle = `rgba(255, 244, 178, ${pulse.toFixed(2)})`;
    drawStar(ctx, 22, -21, 6.5, 2.5);
  }

  ctx.restore();
}

export function drawMiniCropIcon(ctx, cropId, x, y, r = 11) {
  const crop = CROPS[cropId];
  ctx.save();
  ctx.translate(x, y);

  if (cropId === 'radish') {
    ctx.fillStyle = '#539448';
    ctx.beginPath();
    ctx.ellipse(-3, -r * 0.55, 3.2, 5.5, -0.4, 0, Math.PI * 2);
    ctx.ellipse(3, -r * 0.55, 3.2, 5.5, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(0, 2, r * 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.accent;
    ctx.beginPath();
    ctx.arc(-2.5, -0.5, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'saffron') {
    for (const a of [-0.55, 0, 0.55]) {
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.ellipse(0, -2, 3.4, r * 0.72, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = crop.accent;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, 2);
    ctx.lineTo(-2.5, -r * 0.85);
    ctx.moveTo(0, 2);
    ctx.lineTo(2.5, -r * 0.85);
    ctx.stroke();
  } else if (cropId === 'sunberry') {
    ctx.fillStyle = '#3f7d3d';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
    ctx.fill();
    for (const [bx, by] of [[-4, -2], [4, -2], [0, 4]]) {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.arc(bx, by, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.beginPath();
      ctx.arc(bx - 1, by - 1, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'lavender') {
    for (const dx of [-4, 0, 4]) {
      ctx.strokeStyle = '#6c9170';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(dx * 0.5, r * 0.75);
      ctx.lineTo(dx, -r * 0.75);
      ctx.stroke();
      ctx.fillStyle = dx === 0 ? crop.accent : crop.color;
      ctx.beginPath();
      ctx.ellipse(dx, -r * 0.35, 2.4, 4.8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (cropId === 'pumpkin') {
    ctx.fillStyle = '#b84b10';
    ctx.beginPath();
    ctx.ellipse(-4, 2, 5.2, 7.2, 0, 0, Math.PI * 2);
    ctx.ellipse(4, 2, 5.2, 7.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.ellipse(0, 2, 5.5, 7.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#486626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(2, -10, 5, -9);
    ctx.stroke();
  }

  ctx.restore();
}

function drawVeinedLeaf(ctx, x, y, angle, len, wid, color, veinColor) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len * 0.45, wid, len * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = veinColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, -len * 0.8);
  ctx.stroke();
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
