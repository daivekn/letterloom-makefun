// Small WebAudio sounds, made in code (no files): a soft tick as a path grows, a bright chime
// for a woven word (higher as the chain grows), a low buzz for a word the dictionary refuses,
// and a little fanfare for a quest or a level. Sound starts on the first input, as browsers ask.

export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context === null) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      context = new AudioCtor();
    }
    if (context.state === 'suspended') context.resume();
    return context;
  }

  function tone(frequency, seconds, type, gainValue, delay) {
    const ctx = ensure();
    if (ctx === null || muted) return;
    const start = ctx.currentTime + (delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(gainValue || 0.08, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds);
  }

  return {
    /** A tile joined the path; the pitch climbs with the path's length. */
    tick(length) {
      tone(440 + length * 40, 0.07, 'triangle', 0.05);
    },
    /** A word was woven; the chime climbs with the chain. */
    word(chain) {
      const base = 523 * Math.pow(1.059, Math.min(chain, 8));
      tone(base, 0.16, 'sine', 0.09);
      tone(base * 1.5, 0.2, 'sine', 0.07, 0.05);
    },
    /** The dictionary refused the path. */
    refuse() {
      tone(160, 0.18, 'square', 0.05);
    },
    /** A quest finished or a level was reached. */
    fanfare() {
      tone(523, 0.14, 'triangle', 0.08);
      tone(659, 0.14, 'triangle', 0.08, 0.1);
      tone(784, 0.22, 'triangle', 0.09, 0.2);
    },
    /** The round ended. */
    over() {
      tone(392, 0.2, 'sine', 0.08);
      tone(330, 0.2, 'sine', 0.08, 0.16);
      tone(262, 0.34, 'sine', 0.08, 0.32);
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() {
      return muted;
    },
  };
}
