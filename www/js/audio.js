/* ==========================================================================
   AUDIO.JS — Procedural Web Audio API Sound Engine (100% Offline, Zero Assets)
   Includes: keyboard clicks, footsteps, door, notification, chat, phone,
             hire fanfare, drama sting, and gentle ambient lo-fi office BGM.
   ========================================================================== */
window.HRD = window.HRD || {};

HRD.Audio = (function () {
  let ctx = null;
  let bgmTimer = null;
  let bgmStep = 0;

  const settings = {
    muted: false,
    master: 0.7,
    sfx: 0.75,
    bgm: 0.35
  };

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function gainLevel(type) {
    if (settings.muted) return 0;
    const base = type === "bgm" ? settings.bgm : settings.sfx;
    return Math.max(0, Math.min(1, settings.master * base));
  }

  function playTone(freq, duration, wave, vol, slideTo, delay) {
    const c = ensureContext();
    const gVal = gainLevel("sfx") * (vol || 0.25);
    if (!c || gVal <= 0.001) return;

    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = wave || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gVal, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoiseClick(duration, vol, highpassFreq) {
    const c = ensureContext();
    const gVal = gainLevel("sfx") * (vol || 0.08);
    if (!c || gVal <= 0.001) return;

    const sampleCount = Math.max(1, Math.floor(c.sampleRate * duration));
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / sampleCount);
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = "highpass";
    filter.frequency.value = highpassFreq || 1400;

    const gain = c.createGain();
    gain.gain.value = gVal;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();
  }

  // Gentle Warm Ambient Office Chord Progression (Maj7 lo-fi Rhodes feel)
  const BGM_CHORDS = [
    [261.63, 329.63, 392.0, 493.88], // Cmaj7
    [220.0, 261.63, 329.63, 392.0],  // Am7
    [174.61, 220.0, 261.63, 329.63], // Fmaj7
    [196.0, 246.94, 293.66, 392.0]   // G6
  ];

  function playBgmChord() {
    const c = ensureContext();
    const gVal = gainLevel("bgm") * 0.055;
    if (!c || gVal <= 0.0005 || document.hidden) return;

    const chord = BGM_CHORDS[bgmStep % BGM_CHORDS.length];
    bgmStep++;
    const now = c.currentTime;

    chord.forEach(function (freq, idx) {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq, now + idx * 0.06);

      gain.gain.setValueAtTime(0.0001, now + idx * 0.06);
      gain.gain.linearRampToValueAtTime(gVal, now + idx * 0.06 + 0.45);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + 3.5);
    });
  }

  return {
    settings: settings,

    initOnGesture: function () {
      ensureContext();
      if (!bgmTimer) {
        bgmTimer = setInterval(playBgmChord, 3800);
      }
    },

    setSettings: function (next) {
      if (typeof next.muted === "boolean") settings.muted = next.muted;
      if (typeof next.master === "number") settings.master = next.master;
      if (typeof next.sfx === "number") settings.sfx = next.sfx;
      if (typeof next.bgm === "number") settings.bgm = next.bgm;
    },

    toggleMute: function () {
      settings.muted = !settings.muted;
      return settings.muted;
    },

    playClick: function () {
      playTone(540, 0.055, "triangle", 0.14, 420);
    },

    playNotify: function () {
      playTone(659.25, 0.12, "sine", 0.22);
      playTone(880, 0.18, "sine", 0.2, null, 0.09);
    },

    playHire: function () {
      playTone(523.25, 0.14, "triangle", 0.24, null, 0);
      playTone(659.25, 0.14, "triangle", 0.24, null, 0.11);
      playTone(783.99, 0.18, "triangle", 0.24, null, 0.22);
      playTone(1046.5, 0.34, "sine", 0.25, null, 0.34);
    },

    playDrama: function () {
      playTone(311.13, 0.22, "sawtooth", 0.12, 277.18, 0);
      playTone(233.08, 0.35, "triangle", 0.2, 185, 0.16);
    },

    playPhone: function () {
      playTone(840, 0.09, "sine", 0.11, null, 0);
      playTone(1020, 0.09, "sine", 0.11, null, 0.11);
    },

    playDoor: function () {
      playTone(170, 0.09, "sine", 0.12, 110);
    },

    playChat: function () {
      const f = 320 + Math.random() * 140;
      playTone(f, 0.06, "sine", 0.06, f * 1.12);
    },

    playKeyboard: function () {
      playNoiseClick(0.025, 0.05, 2200);
    },

    playFootstep: function () {
      playNoiseClick(0.03, 0.03, 600);
    }
  };
})();
