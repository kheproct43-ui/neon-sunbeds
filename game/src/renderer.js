// Botanical courtyard renderer: cedar raised beds, brass watering can in hand, calendar, and inventory.

import { CROP_ORDER, CROPS, GARDEN_PALETTE, HEIGHT, SEASON_DAYS, SPRING_CALENDAR, WIDTH } from './crops.js';
import { BEDS_LAYOUT, getCropStage, getSellPrice, isCropRipe } from './garden.js';
import { drawPlantSprite } from './plants.js';

export const UI_HITBOXES = [];

export function renderGarden(ctx, state) {
  UI_HITBOXES.length = 0;

  drawCourtyardPatio(ctx, state);
  drawStoneWell(ctx, state);
  drawRaisedBeds(ctx, state);
  drawSplashesAndNotes(ctx, state);
  drawTopCalendarBar(ctx, state);
  drawRightInventoryDock(ctx, state);

  if (state.mode === 'playing') {
    drawToolInHand(ctx, state);
  } else if (state.mode === 'ledger' || state.mode === 'season_end') {
    drawDayLedgerOverlay(ctx, state);
  } else if (state.mode === 'title') {
    drawTitleOverlay(ctx, state);
  }
}

function drawCourtyardPatio(ctx, state) {
  ctx.fillStyle = GARDEN_PALETTE.patioLight;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Flagstone limestone tiles
  ctx.strokeStyle = GARDEN_PALETTE.patioGrout;
  ctx.lineWidth = 1.2;
  const tile = 64;
  for (let y = 72; y < HEIGHT; y += tile) {
    for (let x = 0; x < 880; x += tile) {
      ctx.fillStyle = ((x / tile + y / tile) % 2 === 0) ? GARDEN_PALETTE.patioLight : GARDEN_PALETTE.patioTile;
      ctx.fillRect(x, y, tile, tile);
      ctx.strokeRect(x, y, tile, tile);
    }
  }

  // Warm diagonal morning sunbeam wash
  const sunGrad = ctx.createLinearGradient(0, 72, 760, HEIGHT);
  sunGrad.addColorStop(0, 'rgba(255, 240, 190, 0.24)');
  sunGrad.addColorStop(1, 'rgba(255, 240, 190, 0.0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 72, 880, HEIGHT - 72);

  // Subtle courtyard hedge border on far left
  ctx.fillStyle = '#4c7748';
  ctx.fillRect(0, 72, 42, HEIGHT - 72);
  for (let y = 96; y < HEIGHT; y += 52) {
    ctx.fillStyle = y % 104 === 0 ? '#5c8c54' : '#3f683d';
    ctx.beginPath();
    ctx.arc(36, y, 22, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawStoneWell(ctx, state) {
  // Refillable courtyard water well at bottom-left
  const wx = 442;
  const wy = 646;
  ctx.save();
  ctx.fillStyle = '#b9ab94';
  ctx.strokeStyle = '#756854';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(wx, wy, 52, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GARDEN_PALETTE.water;
  ctx.beginPath();
  ctx.ellipse(wx, wy, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = GARDEN_PALETTE.inkDark;
  ctx.font = '700 12px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WELL [F] REFILL CAN', wx, wy + 40);
  ctx.restore();

  UI_HITBOXES.push({ id: 'refill_well', x: wx - 56, y: wy - 30, w: 112, h: 72 });
}

function drawRaisedBeds(ctx, state) {
  for (const bed of BEDS_LAYOUT) {
    const bw = bed.cols * bed.tile;
    const bh = bed.rows * bed.tile;
    const pad = 12;

    // Ground drop shadow
    ctx.fillStyle = 'rgba(43, 32, 22, 0.22)';
    roundRect(ctx, bed.x - pad + 6, bed.y - pad + 8, bw + pad * 2, bh + pad * 2, 10);
    ctx.fill();

    // Cedar wood frame
    ctx.fillStyle = GARDEN_PALETTE.cedarOuter;
    roundRect(ctx, bed.x - pad, bed.y - pad, bw + pad * 2, bh + pad * 2, 10);
    ctx.fill();
    ctx.strokeStyle = GARDEN_PALETTE.cedarHighlight;
    ctx.lineWidth = 3;
    roundRect(ctx, bed.x - pad + 3, bed.y - pad + 3, bw + pad * 2 - 6, bh + pad * 2 - 6, 8);
    ctx.stroke();
  }

  for (const plot of state.plots) {
    // Soil color reflects persistent moisture & fertility
    let soil = GARDEN_PALETTE.soilDry;
    if (plot.moisture >= 2) soil = GARDEN_PALETTE.soilRich;
    else if (plot.moisture === 1) soil = GARDEN_PALETTE.soilMoist;

    ctx.fillStyle = soil;
    ctx.fillRect(plot.x + 2, plot.y + 2, plot.size - 4, plot.size - 4);

    // Subtle tilled soil furrows
    ctx.strokeStyle = 'rgba(255, 235, 205, 0.08)';
    ctx.lineWidth = 2;
    for (let fy = 18; fy < plot.size - 12; fy += 20) {
      ctx.beginPath();
      ctx.moveTo(plot.x + 10, plot.y + fy);
      ctx.lineTo(plot.x + plot.size - 10, plot.y + fy);
      ctx.stroke();
    }

    // Rich compost fertility corner badge
    if (plot.fertility >= 2) {
      ctx.fillStyle = 'rgba(217, 150, 38, 0.85)';
      ctx.font = '700 10px ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('x2', plot.x + 7, plot.y + 15);
    }

    // Moisture droplet badge
    if (plot.moisture > 0) {
      ctx.fillStyle = plot.moisture >= 2 ? GARDEN_PALETTE.waterGlow : GARDEN_PALETTE.water;
      ctx.beginPath();
      ctx.arc(plot.x + plot.size - 12, plot.y + 12, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Botanical plant illustration
    const stage = getCropStage(plot);
    drawPlantSprite(ctx, plot, stage, state.time);

    // Hover highlight
    if (state.hoverPlot === plot && state.mode === 'playing') {
      ctx.strokeStyle = isCropRipe(plot) ? '#ffe066' : '#ffffff';
      ctx.lineWidth = 3;
      ctx.strokeRect(plot.x + 3, plot.y + 3, plot.size - 6, plot.size - 6);
    }

    // Subtle growth progress bar at bottom of occupied plot
    if (plot.cropId) {
      const maxD = CROPS[plot.cropId].daysToGrow;
      const pct = Math.min(1, plot.growth / maxD);
      ctx.fillStyle = 'rgba(20, 14, 10, 0.45)';
      ctx.fillRect(plot.x + 14, plot.y + plot.size - 11, plot.size - 28, 5);
      ctx.fillStyle = pct >= 1 ? '#ffd166' : '#7cb06f';
      ctx.fillRect(plot.x + 14, plot.y + plot.size - 11, (plot.size - 28) * pct, 5);
    }
  }
}

function drawToolInHand(ctx, state) {
  const x = state.cursorX;
  const y = state.cursorY;
  ctx.save();
  ctx.translate(x + 22, y - 10);

  if (state.activeTool === 'water') {
    const tilt = state.pouringTimer > 0 ? -0.42 : -0.16;
    ctx.rotate(tilt);

    // Brass watering can body
    ctx.fillStyle = '#d49a38';
    ctx.strokeStyle = '#5c3c10';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -18, -14, 34, 28, 5);
    ctx.fill();
    ctx.stroke();

    // Brass highlight stripe
    ctx.fillStyle = '#f5cf78';
    ctx.fillRect(-13, -10, 8, 20);

    // Curved handle
    ctx.strokeStyle = '#7c5318';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(16, 0, 11, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();

    // Spout & rose sprinkler head
    ctx.fillStyle = '#c2892c';
    ctx.beginPath();
    ctx.moveTo(-18, 4);
    ctx.lineTo(-42, -12);
    ctx.lineTo(-37, -18);
    ctx.lineTo(-18, -4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sparkling water droplets pouring from rose!
    if (state.pouringTimer > 0) {
      ctx.fillStyle = GARDEN_PALETTE.waterGlow;
      for (let i = 0; i < 7; i++) {
        const dx = -44 - (i % 3) * 7;
        const dy = -8 + i * 7 + Math.sin(state.time * 18 + i) * 2;
        ctx.beginPath();
        ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (state.activeTool === 'harvest') {
    // Wicker harvest basket icon
    ctx.fillStyle = '#b88346';
    ctx.strokeStyle = '#5c3a18';
    ctx.lineWidth = 2.2;
    roundRect(ctx, -18, -10, 36, 22, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -10, 14, Math.PI, 0);
    ctx.stroke();
  } else if (state.activeTool === 'compost') {
    // Garden trowel
    ctx.fillStyle = '#7c5032';
    ctx.fillRect(0, -4, 18, 8);
    ctx.fillStyle = '#8b959e';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-22, 0);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
  } else if (state.activeTool.startsWith('seed:')) {
    const crop = CROPS[state.activeTool.slice(5)];
    ctx.fillStyle = '#f8efe0';
    ctx.strokeStyle = crop.color;
    ctx.lineWidth = 2.5;
    roundRect(ctx, -14, -18, 28, 34, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawTopCalendarBar(ctx, state) {
  ctx.fillStyle = GARDEN_PALETTE.creamCard;
  ctx.fillRect(0, 0, WIDTH, 72);
  ctx.strokeStyle = GARDEN_PALETTE.creamBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 72);
  ctx.lineTo(WIDTH, 72);
  ctx.stroke();

  // Brand + Day Title
  ctx.textAlign = 'left';
  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  ctx.font = '900 22px Georgia, serif';
  ctx.fillText('SUNBEDS', 22, 32);
  ctx.fillStyle = GARDEN_PALETTE.inkMuted;
  ctx.font = '700 12px ui-monospace, monospace';
  ctx.fillText(`SPRING · DAY ${String(state.day).padStart(2, '0')} OF ${SEASON_DAYS}`, 22, 54);

  // 12-Day Season Calendar Strip
  const calX = 212;
  const cellW = 48;
  for (let i = 0; i < SEASON_DAYS; i++) {
    const info = SPRING_CALENDAR[i];
    const x = calX + i * (cellW + 4);
    const isToday = info.day === state.day;
    const isPast = info.day < state.day;

    ctx.fillStyle = isToday ? '#4f7a52' : info.weather === 'festival' || info.weather === 'fair' ? '#f5e1b5' : isPast ? '#e7dcc8' : '#fffdf8';
    ctx.strokeStyle = isToday ? '#2b472d' : GARDEN_PALETTE.creamBorder;
    ctx.lineWidth = isToday ? 2.4 : 1.2;
    roundRect(ctx, x, 10, cellW, 52, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = isToday ? '#ffffff' : GARDEN_PALETTE.inkDark;
    ctx.font = '800 13px ui-monospace, monospace';
    ctx.fillText(`D${info.day}`, x + cellW * 0.5, 27);

    const icon = info.weather === 'rain' ? 'RAIN' : info.weather === 'festival' ? 'MKT' : info.weather === 'fair' ? 'FAIR' : 'SUN';
    ctx.fillStyle = isToday ? '#d7f7d4' : info.weather === 'rain' ? GARDEN_PALETTE.water : info.weather === 'sun' ? '#c2821c' : GARDEN_PALETTE.terracotta;
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.fillText(icon, x + cellW * 0.5, 48);
  }

  // Gold purse & Watering Can gauge
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a86b11';
  ctx.font = '900 22px ui-monospace, monospace';
  ctx.fillText(`${state.gold}g`, 995, 34);
  ctx.fillStyle = GARDEN_PALETTE.water;
  ctx.font = '700 12px ui-monospace, monospace';
  ctx.fillText(`CAN ${state.waterLevel}/${state.waterMax}`, 995, 55);

  // END DAY button
  const btnX = 1026;
  const btnY = 14;
  const btnW = 232;
  const btnH = 44;
  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  roundRect(ctx, btnX, btnY, btnW, btnH, 8);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffdf8';
  ctx.font = '800 14px ui-monospace, monospace';
  ctx.fillText('END DAY [SPACE]', btnX + btnW * 0.5, btnY + 27);
  UI_HITBOXES.push({ id: 'end_day', x: btnX, y: btnY, w: btnW, h: btnH });
}

function drawRightInventoryDock(ctx, state) {
  const x = 882;
  const y = 72;
  const w = WIDTH - x;
  const h = HEIGHT - y;

  ctx.fillStyle = GARDEN_PALETTE.creamCard;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = GARDEN_PALETTE.creamBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, HEIGHT);
  ctx.stroke();

  // Section 1: Tools
  ctx.textAlign = 'left';
  ctx.fillStyle = GARDEN_PALETTE.inkMuted;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.fillText('TOOLS (KEYS 1–3)', x + 18, y + 26);

  const tools = [
    { id: 'water', label: '[1] Water Can', sub: `${state.waterLevel}/${state.waterMax} drops` },
    { id: 'harvest', label: '[2] Harvest', sub: 'Pick ripe' },
    { id: 'compost', label: '[3] Compost', sub: `${state.compostCharges} left (x2)` },
  ];
  tools.forEach((t, idx) => {
    const bx = x + 16 + idx * 124;
    const by = y + 36;
    const active = state.activeTool === t.id;
    ctx.fillStyle = active ? '#4f7a52' : '#efe6d4';
    ctx.strokeStyle = active ? '#2b472d' : GARDEN_PALETTE.creamBorder;
    ctx.lineWidth = active ? 2.2 : 1.2;
    roundRect(ctx, bx, by, 118, 52, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = active ? '#ffffff' : GARDEN_PALETTE.inkDark;
    ctx.font = '800 11px ui-monospace, monospace';
    ctx.fillText(t.label, bx + 8, by + 22);
    ctx.fillStyle = active ? '#d7f7d4' : GARDEN_PALETTE.inkMuted;
    ctx.font = '600 10px ui-monospace, monospace';
    ctx.fillText(t.sub, bx + 8, by + 40);
    UI_HITBOXES.push({ id: `tool:${t.id}`, x: bx, y: by, w: 118, h: 52 });
  });

  // Section 2: Seed Satchel (click to equip, +Buy button)
  ctx.fillStyle = GARDEN_PALETTE.inkMuted;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.fillText('SEEDS & SCHEDULES (KEYS 4–8)', x + 18, y + 114);

  CROP_ORDER.forEach((id, idx) => {
    const crop = CROPS[id];
    const ry = y + 124 + idx * 62;
    const active = state.activeTool === `seed:${id}`;

    ctx.fillStyle = active ? '#e7f2e3' : '#fffdf8';
    ctx.strokeStyle = active ? '#4f7a52' : GARDEN_PALETTE.creamBorder;
    ctx.lineWidth = active ? 2.4 : 1.2;
    roundRect(ctx, x + 16, ry, 286, 54, 7);
    ctx.fill();
    ctx.stroke();

    // Swatch dot
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(x + 34, ry + 27, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '800 13px ui-monospace, monospace';
    ctx.fillText(`[${crop.key}] ${crop.name}`, x + 52, ry + 22);
    ctx.fillStyle = GARDEN_PALETTE.inkMuted;
    ctx.font = '600 11px ui-monospace, monospace';
    ctx.fillText(`${crop.daysToGrow}d · ${crop.note}`, x + 52, ry + 41);

    ctx.textAlign = 'right';
    ctx.fillStyle = GARDEN_PALETTE.sage;
    ctx.font = '900 14px ui-monospace, monospace';
    ctx.fillText(`x${state.seeds[id]}`, x + 292, ry + 31);
    ctx.textAlign = 'left';
    UI_HITBOXES.push({ id: `tool:seed:${id}`, x: x + 16, y: ry, w: 286, h: 54 });

    // Buy +1 seed button
    const buyX = x + 308;
    ctx.fillStyle = state.gold >= crop.seedCost ? '#d99626' : '#d6cbb8';
    roundRect(ctx, buyX, ry + 4, 74, 46, 7);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.font = '800 11px ui-monospace, monospace';
    ctx.fillText('+1 SEED', buyX + 37, ry + 23);
    ctx.fillText(`${crop.seedCost}g`, buyX + 37, ry + 39);
    ctx.textAlign = 'left';
    UI_HITBOXES.push({ id: `buy:${id}`, x: buyX, y: ry + 4, w: 74, h: 46 });
  });

  // Section 3: Harvest Crate & Market Sell
  const crateY = y + 446;
  ctx.fillStyle = GARDEN_PALETTE.inkMuted;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.fillText('HARVEST CRATE & MARKET VALUE', x + 18, crateY);

  let crateValue = 0;
  CROP_ORDER.forEach((id, idx) => {
    const qty = state.harvest[id];
    const price = getSellPrice(id, state.day);
    crateValue += qty * price;
    const cx = x + 16 + idx * 74;
    const cy = crateY + 10;

    ctx.fillStyle = qty > 0 ? '#f6ebd5' : '#f1e9da';
    ctx.strokeStyle = GARDEN_PALETTE.creamBorder;
    ctx.lineWidth = 1.2;
    roundRect(ctx, cx, cy, 68, 64, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = CROPS[id].color;
    ctx.beginPath();
    ctx.arc(cx + 34, cy + 20, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '800 13px ui-monospace, monospace';
    ctx.fillText(`x${qty}`, cx + 34, cy + 44);
    ctx.fillStyle = '#a86b11';
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.fillText(`${price}g`, cx + 34, cy + 57);
  });

  const sellY = crateY + 86;
  ctx.fillStyle = crateValue > 0 ? '#4f7a52' : '#b8b0a0';
  roundRect(ctx, x + 16, sellY, 366, 46, 8);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 15px ui-monospace, monospace';
  ctx.fillText(crateValue > 0 ? `SELL HARVEST CRATE (+${crateValue}g)` : 'HARVEST RIPE CROPS TO SELL', x + 199, sellY + 29);
  UI_HITBOXES.push({ id: 'sell_crate', x: x + 16, y: sellY, w: 366, h: 46 });
}

function drawSplashesAndNotes(ctx, state) {
  for (const pt of state.splashParticles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  ctx.textAlign = 'center';
  for (const n of state.floatingNotes) {
    ctx.globalAlpha = Math.max(0, 1 - n.age / n.duration);
    ctx.font = '800 13px ui-monospace, monospace';
    ctx.fillStyle = '#faf4e6';
    ctx.fillText(n.text, n.x + 1, n.y + 1);
    ctx.fillStyle = n.color;
    ctx.fillText(n.text, n.x, n.y);
  }
  ctx.globalAlpha = 1;
}

function drawDayLedgerOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(32, 24, 17, 0.62)';
  ctx.fillRect(0, 72, WIDTH, HEIGHT - 72);

  const cw = 540;
  const ch = 360;
  const cx = WIDTH * 0.5;
  const cy = 72 + (HEIGHT - 72) * 0.5;

  ctx.fillStyle = GARDEN_PALETTE.creamCard;
  ctx.strokeStyle = GARDEN_PALETTE.cedarRim;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - cw * 0.5, cy - ch * 0.5, cw, ch, 12);
  ctx.fill();
  ctx.stroke();

  const sum = state.lastDaySummary || {
    finishedDay: state.day,
    nextDay: state.day + 1,
    grownCount: 0,
    ripeCount: 0,
    moistCarried: 0,
    richSoilPlots: 0,
    nextEvent: 'Clear Spring Sun',
  };

  ctx.textAlign = 'center';
  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  ctx.font = '900 32px Georgia, serif';
  ctx.fillText(
    state.mode === 'season_end' ? 'SPRING HARVEST COMPLETE!' : `END OF DAY ${String(sum.finishedDay).padStart(2, '0')} LEDGER`,
    cx,
    cy - 118,
  );

  const rows = [
    ['Crops Grown Overnight', `${sum.grownCount} plots advanced`],
    ['Ripe & Ready to Pick', `${sum.ripeCount} harvests ready`],
    ['Soil Moisture Carried Over', `${sum.moistCarried} damp beds`],
    ['Enriched x2 Fertility Plots', `${sum.richSoilPlots} beds active`],
    ['Tomorrow Forecast', sum.nextEvent],
    ['Current Purse', `${state.gold}g`],
  ];

  rows.forEach(([k, v], i) => {
    const ry = cy - 68 + i * 32;
    ctx.textAlign = 'left';
    ctx.fillStyle = GARDEN_PALETTE.inkMuted;
    ctx.font = '700 14px ui-monospace, monospace';
    ctx.fillText(k, cx - 220, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '800 14px ui-monospace, monospace';
    ctx.fillText(v, cx + 220, ry);
  });

  const bx = cx - 165;
  const by = cy + 114;
  ctx.fillStyle = GARDEN_PALETTE.sage;
  roundRect(ctx, bx, by, 330, 46, 8);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px ui-monospace, monospace';
  ctx.fillText(state.mode === 'season_end' ? 'START NEW SPRING' : `BEGIN DAY ${String(sum.nextDay).padStart(2, '0')} [SPACE]`, cx, by + 29);
  UI_HITBOXES.push({ id: 'next_morning', x: bx, y: by, w: 330, h: 46 });
}

function drawTitleOverlay(ctx) {
  ctx.fillStyle = 'rgba(38, 28, 19, 0.56)';
  ctx.fillRect(0, 72, WIDTH, HEIGHT - 72);

  const cw = 660;
  const ch = 350;
  const cx = WIDTH * 0.5;
  const cy = 72 + (HEIGHT - 72) * 0.5;

  ctx.fillStyle = GARDEN_PALETTE.creamCard;
  ctx.strokeStyle = GARDEN_PALETTE.cedarRim;
  ctx.lineWidth = 3;
  roundRect(ctx, cx - cw * 0.5, cy - ch * 0.5, cw, ch, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  ctx.font = '900 56px Georgia, serif';
  ctx.fillText('SUNBEDS', cx, cy - 86);

  ctx.fillStyle = GARDEN_PALETTE.sage;
  ctx.font = '800 15px ui-monospace, monospace';
  ctx.fillText('A 12-DAY MEDITERRANEAN KITCHEN GARDEN', cx, cy - 50);

  const tips = [
    '• Plant 5 crops on varied schedules across 4 cedar raised beds.',
    '• Soil moisture & compost carry between days — time Saffron for Day 8!',
    '• Click plots to plant, water with your brass can, harvest & sell.',
  ];
  tips.forEach((line, idx) => {
    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '600 13px ui-monospace, monospace';
    ctx.fillText(line, cx, cy - 2 + idx * 28);
  });

  const bx = cx - 160;
  const by = cy + 96;
  ctx.fillStyle = GARDEN_PALETTE.sage;
  roundRect(ctx, bx, by, 320, 48, 8);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px ui-monospace, monospace';
  ctx.fillText('START SPRING GARDEN', cx, by + 30);
  UI_HITBOXES.push({ id: 'start_game', x: bx, y: by, w: 320, h: 48 });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
