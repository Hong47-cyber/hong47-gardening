// Tiny sounds, all made with the Web Audio API — no sound files, nothing over the network.
// Every call is safe when audio is off or the browser has no AudioContext.
export function createAudio() {
  let context = null;

  function ensure() {
    if (context !== null) return context;
    try {
      const Ctor = window.AudioContext ?? window.webkitAudioContext;
      if (!Ctor) return null;
      context = new Ctor();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freq, dur, type, gain, when = 0, slideTo = 0) {
    const ctx = ensure();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const amp = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime + when);
      if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + when + dur);
      amp.gain.setValueAtTime(0.0001, ctx.currentTime + when);
      amp.gain.exponentialRampToValueAtTime(gain, ctx.currentTime + when + 0.01);
      amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + when + dur);
      osc.connect(amp);
      amp.connect(ctx.destination);
      osc.start(ctx.currentTime + when);
      osc.stop(ctx.currentTime + when + dur + 0.05);
    } catch {
      // A sound that cannot play is never worth stopping the game for.
    }
  }

  return {
    unlock() { ensure(); },
    plant() { tone(520, 0.09, 'sine', 0.12, 0, 340); tone(780, 0.08, 'sine', 0.08, 0.06); },
    water() { tone(900, 0.28, 'sine', 0.07, 0, 300); tone(1200, 0.2, 'sine', 0.05, 0.08, 500); },
    harvest() { tone(660, 0.1, 'triangle', 0.12); tone(880, 0.1, 'triangle', 0.12, 0.08); tone(1320, 0.14, 'triangle', 0.1, 0.16); },
    coin() { tone(1240, 0.12, 'sine', 0.1); tone(1660, 0.18, 'sine', 0.09, 0.07); },
    weed() { tone(300, 0.1, 'square', 0.06, 0, 180); },
    error() { tone(180, 0.14, 'square', 0.07, 0, 120); },
    day() { tone(523, 0.12, 'sine', 0.09); tone(659, 0.12, 'sine', 0.09, 0.1); tone(784, 0.2, 'sine', 0.09, 0.2); },
    rain() { tone(1400, 0.4, 'sine', 0.04, 0, 700); },
  };
}
