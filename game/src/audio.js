// Gentle botanical Web Audio synth for watering splashes, planting thuds, harvests, and dawn bells.

export function createGardenAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (muted) return null;
    if (!ctx && typeof window !== 'undefined') {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) ctx = new AC();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function chime(freq, endFreq, dur, gain = 0.09, type = 'sine', delay = 0) {
    const a = ensure();
    if (!a) return;
    const t = a.currentTime + delay;
    const osc = a.createOscillator();
    const env = a.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + dur);
    env.gain.setValueAtTime(0.0001, t);
    env.gain.exponentialRampToValueAtTime(gain, t + 0.01);
    env.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(env);
    env.connect(a.destination);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  return {
    isMuted: () => muted,
    toggleMute: () => {
      muted = !muted;
      return muted;
    },
    playWater() {
      chime(520, 740, 0.08, 0.07, 'sine', 0);
      chime(660, 920, 0.09, 0.06, 'sine', 0.045);
    },
    playPlant() {
      chime(190, 110, 0.09, 0.1, 'triangle', 0);
    },
    playHarvest() {
      chime(440, 660, 0.11, 0.09, 'triangle', 0);
      chime(660, 880, 0.12, 0.08, 'sine', 0.06);
    },
    playCoin() {
      chime(784, 1046, 0.1, 0.08, 'sine', 0);
      chime(1046, 1318, 0.12, 0.08, 'sine', 0.05);
    },
    playDawn() {
      [392, 494, 587, 784].forEach((f, idx) => chime(f, f * 1.01, 0.16, 0.07, 'triangle', idx * 0.08));
    },
  };
}
