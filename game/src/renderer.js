// Mediterranean botanical courtyard renderer: travertine flagstones, cedar beds, masonry well, pollinators & almanac UI.

import {
  CROP_ORDER,
  CROPS,
  GARDEN_PALETTE,
  HEIGHT,
  SEASON_DAYS,
  SEASON_TIERS,
  SPRING_CALENDAR,
  WIDTH,
} from './crops.js';
import {
  BEDS_LAYOUT,
  describePlot,
  getCrateValue,
  getCropStage,
  getLavenderSynergyLinks,
  getSeasonProgress,
  getSellPrice,
  isCropRipe,
} from './garden.js';
import { drawMiniCropIcon, drawPlantSprite } from './plants.js';

export const UI_HITBOXES = [];

export function renderGarden(ctx, state) {
  UI_HITBOXES.length = 0;

  drawCourtyardPatio(ctx, state);
  drawStoneWell(ctx, state);
  drawPlotInspectorStrip(ctx, state);
  drawRaisedBeds(ctx, state);
  drawLavenderSynergies(ctx, state);
  drawPollinators(ctx, state);
  drawWeatherAtmosphere(ctx, state);
  drawTopCalendarBar(ctx, state);
  drawRightInventoryDock(ctx, state);

  if (state.mode === 'playing') {
    drawToolInHand(ctx, state);
    drawSplashesAndNotes(ctx, state);
  } else if (state.mode === 'ledger' || state.mode === 'season_end') {
    drawSplashesAndNotes(ctx, state);
    drawDayLedgerOverlay(ctx, state);
  } else if (state.mode === 'title') {
    drawTitleOverlay(ctx, state);
  }
}

function drawCourtyardPatio(ctx, state) {
  ctx.fillStyle = GARDEN_PALETTE.patioLight;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // Travertine limestone flagstone tiles with subtle alternating warm tones & mortar
  const tile = 64;
  for (let row = 0; row < 11; row++) {
    const y = 72 + row * tile;
    const offset = (row % 2) * 32;
    for (let col = -1; col < 15; col++) {
      const x = col * tile + offset;
      if (x > 882) continue;
      const hash = (row * 7 + col * 13 + 31) % 3;
      ctx.fillStyle = hash === 0 ? GARDEN_PALETTE.patioLight : hash === 1 ? GARDEN_PALETTE.patioTile : GARDEN_PALETTE.patioWarm;
      ctx.fillRect(x, y, tile, tile);

      // Subtle inner stone bevel highlight
      ctx.strokeStyle = 'rgba(255, 250, 238, 0.32)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, tile - 3, tile - 3);

      ctx.strokeStyle = GARDEN_PALETTE.patioGrout;
      ctx.lineWidth = 1.4;
      ctx.strokeRect(x, y, tile, tile);
    }
  }

  // Subtle terracotta path strips between beds
  ctx.fillStyle = 'rgba(186, 124, 86, 0.14)';
  ctx.fillRect(434, 96, 28, 512);
  ctx.fillRect(88, 336, 734, 18);

  // Warm diagonal Mediterranean sunlight rays from upper-left
  const cal = SPRING_CALENDAR[Math.min(SEASON_DAYS - 1, state.day - 1)];
  if (cal.weather !== 'rain') {
    const sunGrad = ctx.createLinearGradient(0, 72, 780, HEIGHT);
    sunGrad.addColorStop(0, 'rgba(255, 240, 182, 0.30)');
    sunGrad.addColorStop(0.55, 'rgba(255, 236, 175, 0.10)');
    sunGrad.addColorStop(1, 'rgba(255, 236, 175, 0.0)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 72, 882, HEIGHT - 72);
  }

  // Lush layered Mediterranean rosemary & cypress hedge border on far left
  ctx.fillStyle = 'rgba(38, 28, 18, 0.18)';
  ctx.fillRect(44, 72, 14, HEIGHT - 72);
  ctx.fillStyle = '#315731';
  ctx.fillRect(0, 72, 46, HEIGHT - 72);

  for (let y = 84; y < HEIGHT + 20; y += 36) {
    const r = 20 + ((y * 3) % 7);
    ctx.fillStyle = '#3b6a3a';
    ctx.beginPath();
    ctx.arc(38, y, r, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = y % 72 === 0 ? '#558c4d' : '#4a7d44';
    ctx.beginPath();
    ctx.arc(28, y - 4, r * 0.78, 0, Math.PI * 2);
    ctx.fill();

    // Tiny rosemary & chamomile blossoms along the hedge
    if (y % 72 === 12) {
      ctx.fillStyle = '#d7c4ff';
      ctx.beginPath();
      ctx.arc(40, y - 6, 3.2, 0, Math.PI * 2);
      ctx.arc(32, y + 7, 2.6, 0, Math.PI * 2);
      ctx.fill();
    } else if (y % 108 === 48) {
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(36, y + 3, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Decorative terracotta corner planters on courtyard right edge
  drawTerracottaPot(ctx, 848, 114);
  drawTerracottaPot(ctx, 848, 650);
}

function drawTerracottaPot(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  // Shadow
  ctx.fillStyle = 'rgba(43, 32, 22, 0.22)';
  ctx.beginPath();
  ctx.ellipse(4, 6, 20, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Terracotta rim
  ctx.fillStyle = '#c85a32';
  ctx.strokeStyle = '#7e3319';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Soil inside
  ctx.fillStyle = '#4c301c';
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  // Olive/rosemary rosette
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI * 2 * i) / 6;
    ctx.fillStyle = i % 2 === 0 ? '#5c9152' : '#74aa66';
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 8, Math.sin(a) * 8, 7, 3.6, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f2d98a';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStoneWell(ctx, state) {
  // Carved Mediterranean masonry well at bottom-right of courtyard
  const wx = 720;
  const wy = 648;
  ctx.save();

  // Cast shadow
  ctx.fillStyle = 'rgba(43, 32, 22, 0.24)';
  ctx.beginPath();
  ctx.ellipse(wx + 6, wy + 7, 56, 29, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer carved stone rim
  ctx.fillStyle = '#c4b69e';
  ctx.strokeStyle = '#6f624e';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(wx, wy, 54, 27, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Individual radial masonry joints on the stone rim
  ctx.strokeStyle = '#8b7d66';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI * 2 * i) / 10;
    ctx.beginPath();
    ctx.moveTo(wx + Math.cos(a) * 38, wy + Math.sin(a) * 18);
    ctx.lineTo(wx + Math.cos(a) * 53, wy + Math.sin(a) * 26);
    ctx.stroke();
  }

  // Deep shimmering spring water
  const waterGrad = ctx.createRadialGradient(wx - 8, wy - 4, 4, wx, wy, 38);
  waterGrad.addColorStop(0, '#6bc8f5');
  waterGrad.addColorStop(0.65, GARDEN_PALETTE.water);
  waterGrad.addColorStop(1, '#1e6699');
  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.ellipse(wx, wy, 38, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Animated concentric water ripple
  const rip = (state.time * 0.7) % 1;
  ctx.strokeStyle = `rgba(220, 248, 255, ${(0.55 * (1 - rip)).toFixed(2)})`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(wx, wy, 8 + rip * 24, 4 + rip * 10, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Wooden crossbeam & brass bucket winch
  ctx.fillStyle = '#6b4226';
  ctx.fillRect(wx - 46, wy - 14, 92, 5);
  ctx.fillStyle = GARDEN_PALETTE.brass;
  ctx.fillRect(wx - 8, wy - 16, 16, 9);

  // Brass-framed pill label
  ctx.fillStyle = GARDEN_PALETTE.creamCard;
  ctx.strokeStyle = GARDEN_PALETTE.cedarRim;
  ctx.lineWidth = 1.4;
  roundRect(ctx, wx - 76, wy + 29, 152, 22, 11);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = GARDEN_PALETTE.inkDark;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WELL [F] REFILL CAN', wx, wy + 44);
  ctx.restore();

  UI_HITBOXES.push({ id: 'refill_well', x: wx - 76, y: wy - 30, w: 152, h: 84 });
}

function drawPlotInspectorStrip(ctx, state) {
  // Bottom-left botanical plot inspector card (leaves well plenty of room!)
  const ix = 96;
  const iy = 626;
  const iw = 516;
  const ih = 66;

  ctx.save();
  ctx.fillStyle = 'rgba(251, 245, 232, 0.94)';
  ctx.strokeStyle = GARDEN_PALETTE.creamBorder;
  ctx.lineWidth = 1.8;
  roundRect(ctx, ix, iy, iw, ih, 10);
  ctx.fill();
  ctx.stroke();

  const info = describePlot(state.hoverPlot, state.day);
  if (info) {
    // Accent bar on left
    ctx.fillStyle = info.accent;
    roundRect(ctx, ix + 10, iy + 12, 6, ih - 24, 3);
    ctx.fill();

    if (state.hoverPlot && state.hoverPlot.cropId) {
      drawMiniCropIcon(ctx, state.hoverPlot.cropId, ix + 38, iy + 33, 13);
    } else {
      ctx.fillStyle = GARDEN_PALETTE.soilMoist;
      ctx.beginPath();
      ctx.arc(ix + 38, iy + 33, 11, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.textAlign = 'left';
    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '800 14px Georgia, serif';
    ctx.fillText(info.title, ix + 62, iy + 27);

    ctx.fillStyle = GARDEN_PALETTE.inkMuted;
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillText(info.detail, ix + 62, iy + 48);
  } else {
    ctx.textAlign = 'left';
    ctx.fillStyle = GARDEN_PALETTE.sageDark;
    ctx.font = '800 13px Georgia, serif';
    ctx.fillText('Botanical Field Guide · Hover any plot to inspect', ix + 18, iy + 27);
    ctx.fillStyle = GARDEN_PALETTE.inkMuted;
    ctx.font = '700 11px ui-monospace, monospace';
    ctx.fillText('Tip: Moon Lavender enriches adjacent soil (x2 yield) overnight!', ix + 18, iy + 48);
  }
  ctx.restore();
}

function drawRaisedBeds(ctx, state) {
  for (const bed of BEDS_LAYOUT) {
    const bw = bed.cols * bed.tile;
    const bh = bed.rows * bed.tile;
    const pad = 14;

    // Soft ground drop shadow
    ctx.fillStyle = 'rgba(43, 32, 22, 0.24)';
    roundRect(ctx, bed.x - pad + 7, bed.y - pad + 9, bw + pad * 2, bh + pad * 2, 10);
    ctx.fill();

    // Outer cedar timber frame
    ctx.fillStyle = GARDEN_PALETTE.cedarOuter;
    roundRect(ctx, bed.x - pad, bed.y - pad, bw + pad * 2, bh + pad * 2, 10);
    ctx.fill();

    // Mid bevel plank
    ctx.fillStyle = GARDEN_PALETTE.cedarMid;
    roundRect(ctx, bed.x - pad + 3, bed.y - pad + 3, bw + pad * 2 - 6, bh + pad * 2 - 6, 8);
    ctx.fill();

    // Warm sunlit upper-left highlight border
    ctx.strokeStyle = GARDEN_PALETTE.cedarHighlight;
    ctx.lineWidth = 2.2;
    roundRect(ctx, bed.x - pad + 4, bed.y - pad + 4, bw + pad * 2 - 8, bh + pad * 2 - 8, 7);
    ctx.stroke();

    // Corner brass corner brackets/nails
    const corners = [
      [bed.x - pad + 8, bed.y - pad + 8],
      [bed.x + bw + pad - 8, bed.y - pad + 8],
      [bed.x - pad + 8, bed.y + bh + pad - 8],
      [bed.x + bw + pad - 8, bed.y + bh + pad - 8],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = GARDEN_PALETTE.brass;
      ctx.beginPath();
      ctx.arc(cx, cy, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = GARDEN_PALETTE.brassLight;
      ctx.beginPath();
      ctx.arc(cx - 0.8, cy - 0.8, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Engraved brass bed plaque centered on top timber rail
    const pw = 132;
    const px = bed.x + bw * 0.5 - pw * 0.5;
    const py = bed.y - pad - 5;
    ctx.fillStyle = '#3d2413';
    roundRect(ctx, px - 1, py - 1, pw + 2, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#d49a38';
    roundRect(ctx, px, py, pw, 14, 3);
    ctx.fill();
    ctx.fillStyle = '#2d1a0a';
    ctx.font = '800 9px ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(bed.name, bed.x + bw * 0.5, py + 10);
  }

  for (const plot of state.plots) {
    // Soil color reflects persistent moisture & fertility
    let soil = GARDEN_PALETTE.soilDry;
    if (plot.moisture >= 2) soil = GARDEN_PALETTE.soilRich;
    else if (plot.moisture === 1) soil = GARDEN_PALETTE.soilMoist;

    ctx.fillStyle = soil;
    ctx.fillRect(plot.x + 2, plot.y + 2, plot.size - 4, plot.size - 4);

    // Subtle inner soil shadow
    ctx.strokeStyle = 'rgba(20, 10, 4, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(plot.x + 2.5, plot.y + 2.5, plot.size - 5, plot.size - 5);

    // Tilled soil furrows
    ctx.strokeStyle = plot.moisture >= 2 ? 'rgba(158, 226, 255, 0.10)' : 'rgba(255, 235, 205, 0.09)';
    ctx.lineWidth = 2;
    for (let fy = 18; fy < plot.size - 12; fy += 20) {
      ctx.beginPath();
      ctx.moveTo(plot.x + 10, plot.y + fy);
      ctx.lineTo(plot.x + plot.size - 10, plot.y + fy);
      ctx.stroke();
    }

    // Rich compost fertility corner badge + golden compost flecks
    if (plot.fertility >= 2) {
      ctx.fillStyle = 'rgba(217, 150, 38, 0.22)';
      roundRect(ctx, plot.x + 5, plot.y + 5, 24, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#f6c85f';
      ctx.font = '800 10px ui-monospace, monospace';
      ctx.textAlign = 'left';
      ctx.fillText('x2', plot.x + 10, plot.y + 16);
    }

    // Moisture teardrop badge (top-right)
    if (plot.moisture > 0) {
      const dx = plot.x + plot.size - 13;
      const dy = plot.y + 13;
      ctx.fillStyle = plot.moisture >= 2 ? GARDEN_PALETTE.waterGlow : GARDEN_PALETTE.water;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 6);
      ctx.quadraticCurveTo(dx + 5, dy + 1, dx, dy + 5);
      ctx.quadraticCurveTo(dx - 5, dy + 1, dx, dy - 6);
      ctx.fill();
    }

    // Botanical plant illustration
    const stage = getCropStage(plot);
    drawPlantSprite(ctx, plot, stage, state.time);

    // Hover highlight
    if (state.hoverPlot === plot && state.mode === 'playing') {
      ctx.strokeStyle = isCropRipe(plot) ? '#ffe066' : '#ffffff';
      ctx.lineWidth = 3;
      roundRect(ctx, plot.x + 3, plot.y + 3, plot.size - 6, plot.size - 6, 4);
      ctx.stroke();
    }

    // Growth progress bar at bottom of occupied plot
    if (plot.cropId) {
      const maxD = CROPS[plot.cropId].daysToGrow;
      const pct = Math.min(1, plot.growth / maxD);
      ctx.fillStyle = 'rgba(20, 14, 10, 0.52)';
      roundRect(ctx, plot.x + 14, plot.y + plot.size - 11, plot.size - 28, 5, 2.5);
      ctx.fill();
      ctx.fillStyle = pct >= 1 ? '#ffd166' : '#7cb06f';
      roundRect(ctx, plot.x + 14, plot.y + plot.size - 11, Math.max(5, (plot.size - 28) * pct), 5, 2.5);
      ctx.fill();
    }
  }
}

function drawLavenderSynergies(ctx, state) {
  // Soft lavender-gold pollen arcs showing Moon Lavender enriching adjacent plots!
  const links = getLavenderSynergyLinks(state);
  if (!links.length) return;
  ctx.save();
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.8;
  for (const { from, to } of links) {
    const x1 = from.x + from.size * 0.5;
    const y1 = from.y + from.size * 0.42;
    const x2 = to.x + to.size * 0.5;
    const y2 = to.y + to.size * 0.42;
    const mx = (x1 + x2) * 0.5;
    const my = (y1 + y2) * 0.5 - 12;
    ctx.strokeStyle = 'rgba(218, 196, 255, 0.52)';
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawPollinators(ctx, state) {
  // Golden honeybees & cream butterfly drifting over blooming Lavender/Saffron
  const anchors = state.plots.filter((p) => (p.cropId === 'lavender' || p.cropId === 'saffron') && p.growth >= 2);
  const count = Math.min(3, anchors.length);
  for (let i = 0; i < count; i++) {
    const p = anchors[i * 2 % anchors.length];
    const t = state.time * 1.6 + i * 2.1;
    const bx = p.x + p.size * 0.5 + Math.cos(t) * 26;
    const by = p.y + p.size * 0.35 + Math.sin(t * 2) * 12;
    ctx.save();
    ctx.translate(bx, by);
    // Wings
    const flap = Math.sin(state.time * 24 + i) * 2.5;
    ctx.fillStyle = 'rgba(255, 252, 238, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-2, -4 + flap * 0.3, 4.5, 2.6, -0.4, 0, Math.PI * 2);
    ctx.ellipse(2, -4 - flap * 0.3, 4.5, 2.6, 0.4, 0, Math.PI * 2);
    ctx.fill();
    // Striped bee body
    ctx.fillStyle = '#f5b82e';
    ctx.beginPath();
    ctx.ellipse(0, 0, 5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2016';
    ctx.fillRect(-2, -3, 1.5, 6);
    ctx.fillRect(1, -3, 1.5, 6);
    ctx.restore();
  }
}

function drawWeatherAtmosphere(ctx, state) {
  const cal = SPRING_CALENDAR[Math.min(SEASON_DAYS - 1, state.day - 1)];
  if (cal.weather === 'rain') {
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 198, 240, 0.38)';
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 48; i++) {
      const rx = ((i * 73 + state.time * 90) % 880);
      const ry = 72 + ((i * 59 + state.time * 280) % (HEIGHT - 72));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5, ry + 14);
      ctx.stroke();
    }
    ctx.restore();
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
    ctx.fillStyle = GARDEN_PALETTE.brass;
    ctx.strokeStyle = '#5c3c10';
    ctx.lineWidth = 2.4;
    roundRect(ctx, -18, -14, 34, 28, 5);
    ctx.fill();
    ctx.stroke();

    // Gleaming brass highlight stripe
    ctx.fillStyle = GARDEN_PALETTE.brassLight;
    ctx.fillRect(-13, -10, 8, 20);

    // Top arched & rear handles
    ctx.strokeStyle = GARDEN_PALETTE.brassDark;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(16, 0, 11, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -14, 12, Math.PI, 0);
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

    // Rose head cap
    ctx.fillStyle = GARDEN_PALETTE.brassLight;
    ctx.beginPath();
    ctx.ellipse(-41, -15, 4.5, 7, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sparkling water streams & droplets pouring from rose!
    if (state.pouringTimer > 0) {
      ctx.fillStyle = GARDEN_PALETTE.waterGlow;
      for (let i = 0; i < 9; i++) {
        const dx = -45 - (i % 3) * 7;
        const dy = -8 + i * 6.5 + Math.sin(state.time * 18 + i) * 2;
        ctx.beginPath();
        ctx.arc(dx, dy, 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (state.activeTool === 'harvest') {
    // Detailed woven wicker harvest basket
    ctx.fillStyle = '#c99352';
    ctx.strokeStyle = '#5c3a18';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-19, -6);
    ctx.lineTo(-14, 14);
    ctx.lineTo(14, 14);
    ctx.lineTo(19, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wicker cross-weave lines
    ctx.strokeStyle = '#8a5b28';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-16, 1);
    ctx.lineTo(16, 1);
    ctx.moveTo(-15, 8);
    ctx.lineTo(15, 8);
    ctx.moveTo(-6, -6);
    ctx.lineTo(-5, 14);
    ctx.moveTo(6, -6);
    ctx.lineTo(5, 14);
    ctx.stroke();

    // Braided rim & arched handle
    ctx.fillStyle = '#ddb072';
    roundRect(ctx, -21, -10, 42, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#6b421c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, -10, 14, Math.PI, 0);
    ctx.stroke();
  } else if (state.activeTool === 'compost') {
    // Garden trowel with wooden grip
    ctx.fillStyle = '#7c5032';
    ctx.strokeStyle = '#3d2413';
    ctx.lineWidth = 1.6;
    roundRect(ctx, 0, -4, 18, 8, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#9aa5ae';
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-22, 0);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (state.activeTool.startsWith('seed:')) {
    const cropId = state.activeTool.slice(5);
    const crop = CROPS[cropId];
    ctx.fillStyle = '#faf2e1';
    ctx.strokeStyle = crop.color;
    ctx.lineWidth = 2.4;
    roundRect(ctx, -15, -19, 30, 36, 4);
    ctx.fill();
    ctx.stroke();
    drawMiniCropIcon(ctx, cropId, 0, 0, 9);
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

  // Brand + Day Title + Season Tier badge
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

    ctx.fillStyle = isToday ? GARDEN_PALETTE.sage
      : info.weather === 'festival' || info.weather === 'fair' ? '#f5e1b5'
      : isPast ? '#e7dcc8' : '#fffdf8';
    ctx.strokeStyle = isToday ? GARDEN_PALETTE.sageDark : GARDEN_PALETTE.creamBorder;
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
    ctx.font = '800 10px ui-monospace, monospace';
    ctx.fillText(icon, x + cellW * 0.5, 48);
  }

  // Gold purse & Watering Can gauge
  ctx.textAlign = 'right';
  ctx.fillStyle = '#a86b11';
  ctx.font = '900 22px ui-monospace, monospace';
  ctx.fillText(`${state.gold}g`, 1002, 34);
  ctx.fillStyle = GARDEN_PALETTE.water;
  ctx.font = '700 12px ui-monospace, monospace';
  ctx.fillText(`CAN ${state.waterLevel}/${state.waterMax}`, 1002, 55);

  // END DAY button
  const btnX = 1026;
  const btnY = 14;
  const btnW = 232;
  const btnH = 44;
  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  roundRect(ctx, btnX, btnY, btnW, btnH, 8);
  ctx.fill();
  ctx.strokeStyle = GARDEN_PALETTE.terracottaDark;
  ctx.lineWidth = 1.6;
  roundRect(ctx, btnX, btnY, btnW, btnH, 8);
  ctx.stroke();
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
    ctx.fillStyle = active ? GARDEN_PALETTE.sage : '#efe6d4';
    ctx.strokeStyle = active ? GARDEN_PALETTE.sageDark : GARDEN_PALETTE.creamBorder;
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

  // Section 2: Seed Satchel (with bespoke mini crop illustrations!)
  ctx.fillStyle = GARDEN_PALETTE.inkMuted;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.fillText('SEEDS & SCHEDULES (KEYS 4–8)', x + 18, y + 114);

  CROP_ORDER.forEach((id, idx) => {
    const crop = CROPS[id];
    const ry = y + 124 + idx * 62;
    const active = state.activeTool === `seed:${id}`;

    ctx.fillStyle = active ? '#e7f2e3' : '#fffdf8';
    ctx.strokeStyle = active ? GARDEN_PALETTE.sage : GARDEN_PALETTE.creamBorder;
    ctx.lineWidth = active ? 2.4 : 1.2;
    roundRect(ctx, x + 16, ry, 286, 54, 7);
    ctx.fill();
    ctx.stroke();

    // Mini botanical icon inside cream medallion
    ctx.fillStyle = '#f5ebd8';
    ctx.beginPath();
    ctx.arc(x + 35, ry + 27, 14, 0, Math.PI * 2);
    ctx.fill();
    drawMiniCropIcon(ctx, id, x + 35, ry + 27, 11);

    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '800 13px ui-monospace, monospace';
    ctx.fillText(`[${crop.key}] ${crop.name}`, x + 56, ry + 22);
    ctx.fillStyle = GARDEN_PALETTE.inkMuted;
    ctx.font = '600 11px ui-monospace, monospace';
    ctx.fillText(`${crop.daysToGrow}d · ${crop.note}`, x + 56, ry + 41);

    ctx.textAlign = 'right';
    ctx.fillStyle = GARDEN_PALETTE.sage;
    ctx.font = '900 14px ui-monospace, monospace';
    ctx.fillText(`x${state.seeds[id]}`, x + 292, ry + 31);
    ctx.textAlign = 'left';
    UI_HITBOXES.push({ id: `tool:seed:${id}`, x: x + 16, y: ry, w: 286, h: 54 });

    // Buy +1 seed button
    const buyX = x + 308;
    ctx.fillStyle = state.gold >= crop.seedCost ? GARDEN_PALETTE.gold : '#d6cbb8';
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

  // Section 3: Harvest Crate & Market Sell (with mini crop icons!)
  const crateY = y + 446;
  ctx.fillStyle = GARDEN_PALETTE.inkMuted;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.fillText('HARVEST CRATE & MARKET VALUE', x + 18, crateY);

  const crateValue = getCrateValue(state);
  CROP_ORDER.forEach((id, idx) => {
    const qty = state.harvest[id];
    const price = getSellPrice(id, state.day);
    const cx = x + 16 + idx * 74;
    const cy = crateY + 10;

    ctx.fillStyle = qty > 0 ? '#f6ebd5' : '#f1e9da';
    ctx.strokeStyle = qty > 0 ? GARDEN_PALETTE.gold : GARDEN_PALETTE.creamBorder;
    ctx.lineWidth = qty > 0 ? 1.6 : 1.2;
    roundRect(ctx, cx, cy, 68, 64, 6);
    ctx.fill();
    ctx.stroke();

    drawMiniCropIcon(ctx, id, cx + 34, cy + 20, 10);

    ctx.textAlign = 'center';
    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '800 13px ui-monospace, monospace';
    ctx.fillText(`x${qty}`, cx + 34, cy + 44);
    ctx.fillStyle = '#a86b11';
    ctx.font = '700 10px ui-monospace, monospace';
    ctx.fillText(`${price}g`, cx + 34, cy + 57);
  });

  const sellY = crateY + 86;
  ctx.fillStyle = crateValue > 0 ? GARDEN_PALETTE.sage : '#b8b0a0';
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

  // Crisp pill-badged floating toasts (zero overlap with bed borders!)
  ctx.textAlign = 'center';
  for (const n of state.floatingNotes) {
    ctx.globalAlpha = Math.max(0, 1 - n.age / n.duration);
    ctx.font = '800 11px ui-monospace, monospace';
    const tw = ctx.measureText(n.text).width + 18;
    const pillX = n.x - tw * 0.5;
    const pillY = n.y - 13;

    ctx.fillStyle = 'rgba(251, 245, 232, 0.96)';
    ctx.strokeStyle = n.color;
    ctx.lineWidth = 1.8;
    roundRect(ctx, pillX, pillY, tw, 20, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = n.color;
    ctx.fillText(n.text, n.x, n.y + 1);
  }
  ctx.globalAlpha = 1;
}

function drawDayLedgerOverlay(ctx, state) {
  ctx.fillStyle = 'rgba(32, 24, 17, 0.64)';
  ctx.fillRect(0, 72, WIDTH, HEIGHT - 72);

  const cw = 580;
  const ch = 420;
  const cx = WIDTH * 0.5;
  const cy = 72 + (HEIGHT - 72) * 0.5;

  // Almanac card with double botanical border
  ctx.fillStyle = GARDEN_PALETTE.creamCard;
  ctx.strokeStyle = GARDEN_PALETTE.cedarRim;
  ctx.lineWidth = 3.5;
  roundRect(ctx, cx - cw * 0.5, cy - ch * 0.5, cw, ch, 14);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = GARDEN_PALETTE.brass;
  ctx.lineWidth = 1.2;
  roundRect(ctx, cx - cw * 0.5 + 8, cy - ch * 0.5 + 8, cw - 16, ch - 16, 10);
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
  ctx.fillStyle = GARDEN_PALETTE.sage;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.fillText('MEDITERRANEAN BOTANICAL ALMANAC', cx, cy - 168);

  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  ctx.font = '900 32px Georgia, serif';
  ctx.fillText(
    state.mode === 'season_end' ? 'SPRING HARVEST COMPLETE!' : `END OF DAY ${String(sum.finishedDay).padStart(2, '0')} LEDGER`,
    cx,
    cy - 134,
  );

  // Decorative rule
  ctx.strokeStyle = GARDEN_PALETTE.creamBorder;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(cx - 220, cy - 116);
  ctx.lineTo(cx + 220, cy - 116);
  ctx.stroke();

  const crateVal = getCrateValue(state);
  const rows = [
    ['Crops Grown Overnight', `${sum.grownCount} plots advanced`, GARDEN_PALETTE.sageDark],
    ['Ripe & Ready to Pick', `${sum.ripeCount} harvests ready`, GARDEN_PALETTE.terracotta],
    ['Soil Moisture Carried Over', `${sum.moistCarried} damp beds`, GARDEN_PALETTE.water],
    ['Enriched x2 Fertility Plots', `${sum.richSoilPlots} beds active`, '#9c6812'],
    ['Tomorrow Forecast', sum.nextEvent, '#6b3fa0'],
    ['Purse + Unsold Crate', `${state.gold}g (+${crateVal}g crate)`, '#a86b11'],
  ];

  rows.forEach(([k, v, col], i) => {
    const ry = cy - 86 + i * 32;
    ctx.textAlign = 'left';
    ctx.fillStyle = GARDEN_PALETTE.inkMuted;
    ctx.font = '700 14px ui-monospace, monospace';
    ctx.fillText(k, cx - 234, ry);
    ctx.textAlign = 'right';
    ctx.fillStyle = col;
    ctx.font = '800 14px ui-monospace, monospace';
    ctx.fillText(v, cx + 234, ry);
  });

  // Season Fair Wealth Goal progress bar
  const prog = getSeasonProgress(state);
  const barX = cx - 234;
  const barY = cy + 104;
  const barW = 468;
  const pct = Math.min(1, prog.wealth / SEASON_TIERS[SEASON_TIERS.length - 1].target);
  ctx.textAlign = 'left';
  ctx.fillStyle = GARDEN_PALETTE.inkMuted;
  ctx.font = '800 11px ui-monospace, monospace';
  ctx.fillText(`SEASON FAIR STANDING: ${prog.wealth}g (Next: ${prog.next.name} ${prog.next.target}g)`, barX, barY - 8);

  ctx.fillStyle = '#e7dcc8';
  roundRect(ctx, barX, barY, barW, 12, 6);
  ctx.fill();
  ctx.fillStyle = GARDEN_PALETTE.gold;
  roundRect(ctx, barX, barY, Math.max(12, barW * pct), 12, 6);
  ctx.fill();

  const bx = cx - 165;
  const by = cy + 136;
  ctx.fillStyle = GARDEN_PALETTE.sage;
  roundRect(ctx, bx, by, 330, 48, 8);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px ui-monospace, monospace';
  ctx.fillText(state.mode === 'season_end' ? 'START NEW SPRING' : `BEGIN DAY ${String(sum.nextDay).padStart(2, '0')} [SPACE]`, cx, by + 30);
  UI_HITBOXES.push({ id: 'next_morning', x: bx, y: by, w: 330, h: 48 });
}

function drawTitleOverlay(ctx) {
  ctx.fillStyle = 'rgba(38, 28, 19, 0.56)';
  ctx.fillRect(0, 72, WIDTH, HEIGHT - 72);

  const cw = 680;
  const ch = 408;
  const cx = WIDTH * 0.5;
  const cy = 72 + (HEIGHT - 72) * 0.5;

  // Double-framed Mediterranean botanical title plaque
  ctx.fillStyle = GARDEN_PALETTE.creamCard;
  ctx.strokeStyle = GARDEN_PALETTE.cedarRim;
  ctx.lineWidth = 3.5;
  roundRect(ctx, cx - cw * 0.5, cy - ch * 0.5, cw, ch, 16);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = GARDEN_PALETTE.brass;
  ctx.lineWidth = 1.4;
  roundRect(ctx, cx - cw * 0.5 + 9, cy - ch * 0.5 + 9, cw - 18, ch - 18, 11);
  ctx.stroke();

  // Solar-Botanical Crest Emblem at top
  ctx.save();
  ctx.translate(cx, cy - 144);
  ctx.fillStyle = '#f5d27a';
  for (let i = 0; i < 12; i++) {
    const a = (Math.PI * 2 * i) / 12;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
    ctx.lineTo(Math.cos(a - 0.14) * 26, Math.sin(a - 0.14) * 26);
    ctx.lineTo(Math.cos(a + 0.14) * 26, Math.sin(a + 0.14) * 26);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff5d6';
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();
  // Olive sprigs flanking the sun
  for (const dir of [-1, 1]) {
    ctx.strokeStyle = GARDEN_PALETTE.sage;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(dir * 28, 6);
    ctx.quadraticCurveTo(dir * 52, 2, dir * 74, -8);
    ctx.stroke();
    for (const [lx, ly] of [[38, 1], [52, -3], [66, -7]]) {
      ctx.fillStyle = GARDEN_PALETTE.sageLight;
      ctx.beginPath();
      ctx.ellipse(dir * lx, ly, 7, 3.2, dir * -0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = GARDEN_PALETTE.terracotta;
  ctx.font = '900 58px Georgia, serif';
  ctx.fillText('SUNBEDS', cx, cy - 64);

  ctx.fillStyle = GARDEN_PALETTE.sage;
  ctx.font = '800 14px ui-monospace, monospace';
  ctx.fillText('A 12-DAY MEDITERRANEAN KITCHEN GARDEN', cx, cy - 30);

  // 5 mini crop icons strip
  CROP_ORDER.forEach((id, idx) => {
    const ix = cx - 96 + idx * 48;
    drawMiniCropIcon(ctx, id, ix, cy + 4, 12);
  });

  const tips = [
    '• Grow 5 botanical crops on varied schedules across 4 cedar raised beds.',
    '• Persistent soil moisture & Moon Lavender companion synergies carry overnight.',
    '• Time Saffron for the Day 8 Market (+50%) & Pumpkins for the Day 12 Fair (+40%).',
  ];
  tips.forEach((line, idx) => {
    ctx.fillStyle = GARDEN_PALETTE.inkDark;
    ctx.font = '600 12.5px ui-monospace, monospace';
    ctx.fillText(line, cx, cy + 44 + idx * 24);
  });

  const bx = cx - 165;
  const by = cy + 124;
  ctx.fillStyle = GARDEN_PALETTE.sage;
  roundRect(ctx, bx, by, 330, 50, 9);
  ctx.fill();
  ctx.strokeStyle = GARDEN_PALETTE.sageDark;
  ctx.lineWidth = 2;
  roundRect(ctx, bx, by, 330, 50, 9);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 17px ui-monospace, monospace';
  ctx.fillText('START SPRING GARDEN', cx, by + 31);
  UI_HITBOXES.push({ id: 'start_game', x: bx, y: by, w: 330, h: 50 });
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
