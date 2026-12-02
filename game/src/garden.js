// Garden simulation: 4 cedar raised beds (24 plots), persistent moisture/fertility, companion synergies, and day transitions.

import { CROP_ORDER, CROPS, SEASON_DAYS, SEASON_TIERS, SPRING_CALENDAR } from './crops.js';

export const BEDS_LAYOUT = [
  { id: 0, name: 'BED I · HERB', x: 108, y: 120, cols: 3, rows: 2, tile: 108 },
  { id: 1, name: 'BED II · TERRACE', x: 478, y: 120, cols: 3, rows: 2, tile: 108 },
  { id: 2, name: 'BED III · HEIRLOOM', x: 108, y: 368, cols: 3, rows: 2, tile: 108 },
  { id: 3, name: 'BED IV · KITCHEN', x: 478, y: 368, cols: 3, rows: 2, tile: 108 },
];

export function createGardenState() {
  const plots = [];
  for (const bed of BEDS_LAYOUT) {
    for (let r = 0; r < bed.rows; r++) {
      for (let c = 0; c < bed.cols; c++) {
        plots.push({
          bedId: bed.id,
          row: r,
          col: c,
          x: bed.x + c * bed.tile,
          y: bed.y + r * bed.tile,
          size: bed.tile,
          cropId: null,
          growth: 0,
          moisture: 0, // 0 = dry, 1 = damp, 2 = soaked (carries over!)
          fertility: 1, // 1 = base, 2 = composted/enriched (carries over!)
          wateredToday: false,
        });
      }
    }
  }

  return {
    mode: 'title', // 'title' | 'playing' | 'ledger' | 'season_end'
    day: 1,
    gold: 110,
    totalEarned: 0,
    harvestedCount: 0,
    waterLevel: 12,
    waterMax: 12,
    compostCharges: 4,
    activeTool: 'water', // 'water' | 'harvest' | 'compost' | 'seed:<id>'
    seeds: { radish: 4, saffron: 2, sunberry: 2, lavender: 2, pumpkin: 1 },
    harvest: { radish: 0, saffron: 0, sunberry: 0, lavender: 0, pumpkin: 0 },
    hoverPlot: null,
    cursorX: 390,
    cursorY: 280,
    pouringTimer: 0,
    splashParticles: [],
    floatingNotes: [],
    lastDaySummary: null,
    plots,
    time: 0,
  };
}

export function getPlotAt(state, x, y) {
  for (const p of state.plots) {
    if (x >= p.x && x <= p.x + p.size && y >= p.y && y <= p.y + p.size) {
      return p;
    }
  }
  return null;
}

export function isCropRipe(plot) {
  if (!plot.cropId) return false;
  return plot.growth >= CROPS[plot.cropId].daysToGrow;
}

export function getCropStage(plot) {
  if (!plot.cropId) return 0;
  const maxDays = CROPS[plot.cropId].daysToGrow;
  const pct = plot.growth / maxDays;
  if (pct >= 1) return 4; // ripe
  if (pct >= 0.62) return 3; // budding/flowering
  if (pct >= 0.28) return 2; // leafy sprout
  return 1; // planted seed
}

export function getStageLabel(plot) {
  const stage = getCropStage(plot);
  if (stage === 0) return 'Empty Soil';
  if (stage === 1) return 'Sown Seed';
  if (stage === 2) return 'Tender Sprout';
  if (stage === 3) return 'Budding';
  return 'Ripe & Ready';
}

export function getLavenderSynergyLinks(state) {
  const links = [];
  for (const p of state.plots) {
    if (p.cropId === 'lavender' && p.growth >= 2) {
      for (const other of state.plots) {
        if (other.bedId === p.bedId && Math.abs(other.row - p.row) + Math.abs(other.col - p.col) === 1) {
          if (other.cropId && other.cropId !== 'lavender') {
            links.push({ from: p, to: other });
          }
        }
      }
    }
  }
  return links;
}

export function getSellPrice(cropId, day) {
  const base = CROPS[cropId].sellPrice;
  const cal = SPRING_CALENDAR[Math.min(SEASON_DAYS - 1, day - 1)];
  if (cal.weather === 'festival' && cropId === 'saffron') return Math.round(base * 1.5);
  if (cal.weather === 'fair' && cropId === 'pumpkin') return Math.round(base * 1.4);
  if (cal.weather === 'fair') return Math.round(base * 1.15);
  return base;
}

export function getCrateValue(state) {
  let total = 0;
  for (const id of CROP_ORDER) {
    total += state.harvest[id] * getSellPrice(id, state.day);
  }
  return total;
}

export function getSeasonProgress(state) {
  const wealth = state.gold + getCrateValue(state);
  let current = null;
  let next = SEASON_TIERS[0];
  for (const t of SEASON_TIERS) {
    if (wealth >= t.target) {
      current = t;
    } else {
      next = t;
      break;
    }
  }
  if (current === SEASON_TIERS[SEASON_TIERS.length - 1]) {
    next = current;
  }
  return { wealth, current, next };
}

export function describePlot(plot, day) {
  if (!plot) return null;
  const moistText = plot.moisture >= 2 ? 'Soaked (2d)' : plot.moisture === 1 ? 'Damp (1d)' : 'Dry';
  const fertText = plot.fertility >= 2 ? 'Rich x2 Yield' : 'Base Soil';
  if (!plot.cropId) {
    return {
      title: 'Tilled Cedar Plot',
      detail: `${moistText} · ${fertText} · Select a seed [4–8] to plant`,
      accent: '#7c5032',
    };
  }
  const crop = CROPS[plot.cropId];
  const left = Math.max(0, crop.daysToGrow - plot.growth);
  const price = getSellPrice(plot.cropId, day);
  const status = left === 0 ? `RIPE (+${plot.fertility >= 2 ? 2 : 1} @ ${price}g)` : `${getStageLabel(plot)} (${left}d left)`;
  return {
    title: crop.name,
    detail: `${status} · ${moistText} · ${fertText}`,
    accent: crop.color,
  };
}

export function interactWithPlot(state, plot, audio) {
  if (!plot) return false;
  const cx = plot.x + plot.size * 0.5;
  const cy = plot.y + plot.size * 0.5;

  // Quick harvest if ripe and using harvest tool or clicking ripe plot with water tool
  if (isCropRipe(plot) && (state.activeTool === 'harvest' || state.activeTool === 'water')) {
    const crop = CROPS[plot.cropId];
    const yieldCount = plot.fertility >= 2 ? 2 : 1;
    state.harvest[crop.id] += yieldCount;
    state.harvestedCount += yieldCount;
    if (crop.regrowDays > 0) {
      plot.growth = Math.max(1, crop.daysToGrow - crop.regrowDays);
    } else {
      plot.cropId = null;
      plot.growth = 0;
      plot.fertility = Math.max(1, plot.fertility - 1);
    }
    spawnNote(state, cx, cy - 16, `+${yieldCount} ${crop.short.toUpperCase()}`, '#2f6a3b');
    spawnSplash(state, cx, cy, crop.color, 12);
    if (audio) audio.playHarvest();
    return true;
  }

  if (state.activeTool === 'water') {
    if (state.waterLevel <= 0) {
      spawnNote(state, cx, cy - 16, 'REFILL CAN [F]', '#c85a32');
      return false;
    }
    state.waterLevel -= 1;
    plot.moisture = Math.min(2, plot.moisture + 1);
    plot.wateredToday = true;
    state.pouringTimer = 0.35;
    spawnSplash(state, cx, cy, '#4eb4f0', 12);
    spawnNote(state, cx, cy - 16, plot.moisture >= 2 ? 'SOAKED' : 'WATERED', '#2475b0');
    if (audio) audio.playWater();
    return true;
  }

  if (state.activeTool === 'compost') {
    if (state.compostCharges <= 0) {
      spawnNote(state, cx, cy - 16, 'NO COMPOST', '#c85a32');
      return false;
    }
    if (plot.fertility < 2) {
      state.compostCharges -= 1;
      plot.fertility = 2;
      spawnSplash(state, cx, cy, '#8c5a2b', 10);
      spawnNote(state, cx, cy - 16, 'RICH SOIL (x2)', '#7c5032');
      if (audio) audio.playPlant();
      return true;
    }
    return false;
  }

  if (state.activeTool.startsWith('seed:')) {
    const cropId = state.activeTool.slice(5);
    if (plot.cropId) {
      spawnNote(state, cx, cy - 16, 'PLOT OCCUPIED', '#c85a32');
      return false;
    }
    const crop = CROPS[cropId];
    if (state.seeds[cropId] <= 0) {
      if (state.gold >= crop.seedCost) {
        state.gold -= crop.seedCost;
        state.seeds[cropId] += 1;
      } else {
        spawnNote(state, cx, cy - 16, `NEED ${crop.seedCost}g`, '#c85a32');
        return false;
      }
    }
    state.seeds[cropId] -= 1;
    plot.cropId = cropId;
    plot.growth = 0;
    spawnSplash(state, cx, cy, '#8c6239', 8);
    spawnNote(state, cx, cy - 16, `PLANTED ${crop.short.toUpperCase()}`, '#4b784e');
    if (audio) audio.playPlant();
    return true;
  }

  return false;
}

export function buySeedPack(state, cropId, audio) {
  const crop = CROPS[cropId];
  if (state.gold < crop.seedCost) return false;
  state.gold -= crop.seedCost;
  state.seeds[cropId] += 1;
  state.activeTool = `seed:${cropId}`;
  if (audio) audio.playCoin();
  return true;
}

export function sellHarvestCrate(state, audio) {
  let total = 0;
  for (const id of CROP_ORDER) {
    const qty = state.harvest[id];
    if (qty > 0) {
      total += qty * getSellPrice(id, state.day);
      state.harvest[id] = 0;
    }
  }
  if (total > 0) {
    state.gold += total;
    state.totalEarned += total;
    spawnNote(state, 1060, 440, `SOLD CRATE +${total}g`, '#b87614');
    if (audio) audio.playCoin();
  }
  return total;
}

export function endCurrentDay(state, audio) {
  let grownCount = 0;
  let ripeCount = 0;
  let moistCarried = 0;
  let richSoilPlots = 0;
  let lavenderBoosted = 0;

  // Lavender enriches adjacent plots in same bed
  for (const p of state.plots) {
    if (p.cropId === 'lavender' && p.growth >= 2) {
      for (const other of state.plots) {
        if (other.bedId === p.bedId && Math.abs(other.row - p.row) + Math.abs(other.col - p.col) === 1) {
          if (other.fertility < 2) lavenderBoosted += 1;
          other.fertility = Math.max(other.fertility, 2);
        }
      }
    }
  }

  const nextDay = state.day + 1;
  const nextWeather = SPRING_CALENDAR[Math.min(SEASON_DAYS - 1, nextDay - 1)]?.weather || 'sun';

  for (const p of state.plots) {
    if (p.cropId) {
      const crop = CROPS[p.cropId];
      if (p.moisture > 0 && p.growth < crop.daysToGrow) {
        p.growth = Math.min(crop.daysToGrow, p.growth + 1);
        grownCount += 1;
      }
      if (p.growth >= crop.daysToGrow) ripeCount += 1;
    }
    // Persistent soil moisture carryover: soaked (2) stays damp (1); damp (1) dries to 0; rain hydrates all!
    p.moisture = nextWeather === 'rain' ? 2 : Math.max(0, p.moisture - 1);
    p.wateredToday = false;
    if (p.moisture > 0) moistCarried += 1;
    if (p.fertility >= 2) richSoilPlots += 1;
  }

  state.lastDaySummary = {
    finishedDay: state.day,
    nextDay,
    grownCount,
    ripeCount,
    moistCarried,
    richSoilPlots,
    lavenderBoosted,
    nextWeather,
    nextEvent: SPRING_CALENDAR[Math.min(SEASON_DAYS - 1, nextDay - 1)]?.event || 'Clear Spring Sun',
  };

  if (state.day >= SEASON_DAYS) {
    sellHarvestCrate(state, null);
    state.mode = 'season_end';
  } else {
    state.mode = 'ledger';
  }
  if (audio) audio.playDawn();
}

export function beginNextMorning(state) {
  if (state.day < SEASON_DAYS) {
    state.day += 1;
  }
  state.waterLevel = state.waterMax;
  state.compostCharges = Math.min(6, state.compostCharges + 1);
  state.mode = 'playing';
}

export function spawnSplash(state, x, y, color, count = 8) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (i % 3) * 0.2;
    const sp = 45 + (i % 4) * 28;
    state.splashParticles.push({
      x,
      y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 35,
      color,
      life: 0.45,
      maxLife: 0.45,
      size: 3 + (i % 3),
    });
  }
}

export function spawnNote(state, x, y, text, color) {
  state.floatingNotes.push({ x, y, text, color, age: 0, duration: 1.05 });
}

export function updateGardenFx(state, dt) {
  state.time += dt;
  if (state.pouringTimer > 0) state.pouringTimer = Math.max(0, state.pouringTimer - dt);

  for (let i = state.splashParticles.length - 1; i >= 0; i--) {
    const pt = state.splashParticles[i];
    pt.life -= dt;
    if (pt.life <= 0) {
      state.splashParticles.splice(i, 1);
      continue;
    }
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += 160 * dt;
  }

  for (let i = state.floatingNotes.length - 1; i >= 0; i--) {
    const n = state.floatingNotes[i];
    n.age += dt;
    n.y -= 28 * dt;
    if (n.age >= n.duration) state.floatingNotes.splice(i, 1);
  }
}
