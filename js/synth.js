(function (root, factory) {
  const theory =
    typeof module === 'object' && module.exports
      ? require('./theory.js')
      : root.RiseAndHarmonize;
  const api = factory(theory);
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.RiseAndHarmonize = Object.assign(root.RiseAndHarmonize || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (theory) {
  'use strict';

  // Strong 2nd, 3rd, and 4th upper partials on bass/root voices ensure
  // roots read clearly on small phone speakers via the missing fundamental.
  const BASS_HARMONICS = Object.freeze([0, 1.0, 0.85, 0.55, 0.35, 0.18, 0.08, 0.04]);

  // Warm felt-piano / celesta-Rhodes hybrid spectrum (rich body, soft upper roll-off).
  const UPPER_HARMONICS = Object.freeze([0, 1.0, 0.52, 0.28, 0.14, 0.065, 0.03, 0.015]);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function createWarmRoomImpulse(ctx, durationSec) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
    const rand = mulberry32(0x52484d32);
    const alpha = 0.15;

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < length; i++) {
        const t = i / length;
        const swell = Math.min(1, i / (ctx.sampleRate * 0.016));
        const decay = Math.pow(1 - t, 2.55);
        const white = rand() * 2 - 1;
        lp = lp + alpha * (white - lp);
        data[i] = lp * swell * decay * 0.7;
      }
    }
    return buffer;
  }

  function createSynth() {
    let ctx = null;
    let bassWave = null;
    let upperWave = null;
    let chordBus = null;
    let analyser = null;
    let masterGain = null;
    let timeData = null;
    let freqData = null;
    const activeHandles = new Set();
    const ringingHandles = new Set();

    function initContext() {
      if (ctx) return ctx;
      const AudioCtx =
        (typeof window !== 'undefined' &&
          (window.AudioContext || window.webkitAudioContext)) ||
        null;
      if (!AudioCtx) {
        throw new Error('Web Audio API is unavailable in this browser.');
      }

      ctx = new AudioCtx();

      bassWave = ctx.createPeriodicWave(
        new Float32Array(BASS_HARMONICS.length),
        new Float32Array(BASS_HARMONICS),
        { disableNormalization: false }
      );
      upperWave = ctx.createPeriodicWave(
        new Float32Array(UPPER_HARMONICS.length),
        new Float32Array(UPPER_HARMONICS),
        { disableNormalization: false }
      );

      chordBus = ctx.createGain();
      chordBus.gain.value = 1.0;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.88;

      const convolver = ctx.createConvolver();
      convolver.buffer = createWarmRoomImpulse(ctx, 1.55);

      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.18;

      const bodyEq = ctx.createBiquadFilter();
      bodyEq.type = 'peaking';
      bodyEq.frequency.value = 340;
      bodyEq.Q.value = 0.9;
      bodyEq.gain.value = 1.6;

      const warmthShelf = ctx.createBiquadFilter();
      warmthShelf.type = 'highshelf';
      warmthShelf.frequency.value = 3900;
      warmthShelf.gain.value = -2.8;

      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.18;

      analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      analyser.smoothingTimeConstant = 0.6;
      timeData = new Float32Array(analyser.fftSize);
      freqData = new Float32Array(analyser.frequencyBinCount);

      masterGain = ctx.createGain();
      masterGain.gain.value = 0.88;

      chordBus.connect(dryGain);
      chordBus.connect(convolver);
      convolver.connect(wetGain);

      dryGain.connect(bodyEq);
      wetGain.connect(bodyEq);
      bodyEq.connect(warmthShelf);
      warmthShelf.connect(compressor);
      compressor.connect(analyser);
      analyser.connect(masterGain);
      masterGain.connect(ctx.destination);

      return ctx;
    }

    async function ensureReady() {
      const audioCtx = initContext();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      return audioCtx.state;
    }

    function playChord(midiNotes, options) {
      const opts = options || {};
      const velocity = typeof opts.velocity === 'number' ? opts.velocity : 1.0;
      const minHoldSec = typeof opts.minHoldSec === 'number' ? opts.minHoldSec : 0.56;
      const releaseSec = typeof opts.releaseSec === 'number' ? opts.releaseSec : 1.25;
      const crossfadePrevious = opts.crossfadePrevious !== false;

      const audioCtx = initContext();
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }

      if (crossfadePrevious) {
        for (const prev of Array.from(ringingHandles)) {
          prev.fadeOutNow(0.26);
        }
      }

      const now = audioCtx.currentTime;
      const sorted = midiNotes.slice().sort((a, b) => a - b);
      const upperCount = Math.max(1, sorted.length - 1);
      const panSpread = [-0.06, -0.22, 0.08, 0.24];

      const chordGain = audioCtx.createGain();
      chordGain.gain.setValueAtTime(1.0, now);
      chordGain.connect(chordBus);

      const oscillators = [];
      const nodesToDisconnect = [chordGain];

      sorted.forEach((midi, idx) => {
        const isBass = idx === 0;
        const freq = theory.midiToFreq(midi);
        const onset = now + idx * 0.0065; // gentle pianist micro-roll

        const filter = audioCtx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = isBass ? 0.72 : 0.65;
        filter.frequency.setValueAtTime(isBass ? 2100 : 3200, onset);
        filter.frequency.exponentialRampToValueAtTime(
          isBass ? 920 : 1180,
          onset + 0.42
        );

        const voiceGain = audioCtx.createGain();
        const peakLevel = isBass
          ? 0.34 * velocity
          : (0.24 / Math.sqrt(upperCount)) * velocity;
        const sustainLevel = Math.max(0.0002, peakLevel * 0.58);

        voiceGain.gain.setValueAtTime(0.0001, now);
        voiceGain.gain.setValueAtTime(0.0001, onset);
        voiceGain.gain.linearRampToValueAtTime(peakLevel, onset + 0.018);
        voiceGain.gain.exponentialRampToValueAtTime(sustainLevel, onset + 0.46);
        voiceGain.gain.exponentialRampToValueAtTime(
          Math.max(0.0002, sustainLevel * 0.5),
          onset + 5.0
        );

        // Gentle stereo placement (folds cleanly to mono on phone speakers).
        let outputTarget = chordGain;
        if (typeof audioCtx.createStereoPanner === 'function') {
          const panner = audioCtx.createStereoPanner();
          panner.pan.value = panSpread[idx % panSpread.length];
          panner.connect(chordGain);
          outputTarget = panner;
          nodesToDisconnect.push(panner);
        }

        filter.connect(voiceGain);
        voiceGain.connect(outputTarget);
        nodesToDisconnect.push(filter, voiceGain);

        if (isBass) {
          const oscMain = audioCtx.createOscillator();
          oscMain.setPeriodicWave(bassWave);
          oscMain.frequency.setValueAtTime(freq, onset);
          oscMain.connect(filter);
          oscMain.start(onset);
          oscillators.push(oscMain);

          const oscBody = audioCtx.createOscillator();
          oscBody.setPeriodicWave(upperWave);
          oscBody.frequency.setValueAtTime(freq, onset);
          oscBody.detune.setValueAtTime(2.0, onset);
          const bodyGain = audioCtx.createGain();
          bodyGain.gain.value = 0.26;
          oscBody.connect(bodyGain);
          bodyGain.connect(filter);
          oscBody.start(onset);
          oscillators.push(oscBody);
          nodesToDisconnect.push(bodyGain);
        } else {
          const detunes = [-2.4, 2.4];
          for (const d of detunes) {
            const osc = audioCtx.createOscillator();
            osc.setPeriodicWave(upperWave);
            osc.frequency.setValueAtTime(freq, onset);
            osc.detune.setValueAtTime(d, onset);
            osc.connect(filter);
            osc.start(onset);
            oscillators.push(osc);
          }

          // Subtle felt-tine onset bloom (2nd harmonic sine fading over 130 ms).
          const tine = audioCtx.createOscillator();
          tine.type = 'sine';
          tine.frequency.setValueAtTime(freq * 2, onset);
          const tineGain = audioCtx.createGain();
          tineGain.gain.setValueAtTime(0.0001, now);
          tineGain.gain.setValueAtTime(0.0001, onset);
          tineGain.gain.linearRampToValueAtTime(0.045 * velocity, onset + 0.009);
          tineGain.gain.exponentialRampToValueAtTime(0.0001, onset + 0.16);
          tine.connect(tineGain);
          tineGain.connect(outputTarget);
          tine.start(onset);
          tine.stop(onset + 0.18);
          nodesToDisconnect.push(tineGain);
        }
      });

      let released = false;
      let stopped = false;
      let cleanupTimer = null;

      function scheduleStop(releaseAt, fade) {
        if (stopped) return;
        const stopAt = releaseAt + fade + 0.08;

        chordGain.gain.cancelScheduledValues(releaseAt);
        chordGain.gain.setValueAtTime(
          Math.max(0.0001, chordGain.gain.value),
          releaseAt
        );
        chordGain.gain.exponentialRampToValueAtTime(0.0001, releaseAt + fade);

        if (cleanupTimer) clearTimeout(cleanupTimer);
        const delayMs = Math.max(50, (stopAt - audioCtx.currentTime + 0.06) * 1000);
        cleanupTimer = setTimeout(() => {
          stopped = true;
          ringingHandles.delete(handle);
          for (const osc of oscillators) {
            try {
              osc.stop();
            } catch (_) {}
          }
          for (const node of nodesToDisconnect) {
            try {
              node.disconnect();
            } catch (_) {}
          }
        }, delayMs);
      }

      const handle = {
        midi: sorted,
        startTime: now,
        release(customFadeSec, immediate) {
          if (released) return;
          released = true;
          activeHandles.delete(handle);

          const fade = typeof customFadeSec === 'number' ? customFadeSec : releaseSec;
          const releaseAt = immediate
            ? audioCtx.currentTime
            : Math.max(audioCtx.currentTime, now + minHoldSec);
          scheduleStop(releaseAt, fade);
        },
        fadeOutNow(fadeSec) {
          released = true;
          activeHandles.delete(handle);
          const fade = typeof fadeSec === 'number' ? fadeSec : 0.26;
          scheduleStop(audioCtx.currentTime, fade);
        },
        dispose() {
          handle.fadeOutNow(0.04);
        },
      };

      activeHandles.add(handle);
      ringingHandles.add(handle);
      return handle;
    }

    function stopAll(fadeSec) {
      const fade = typeof fadeSec === 'number' ? fadeSec : 0.25;
      for (const handle of Array.from(ringingHandles)) {
        handle.fadeOutNow(fade);
      }
    }

    function getDiagnostics() {
      if (!ctx || !analyser) {
        return {
          state: 'uninitialized',
          sampleRate: 0,
          rms: 0,
          peak: 0,
          energyBelow250Hz: 0,
          energyAbove250Hz: 0,
          peakFreqHz: 0,
          activeChords: activeHandles.size,
        };
      }

      analyser.getFloatTimeDomainData(timeData);
      let sumSq = 0;
      let peak = 0;
      for (let i = 0; i < timeData.length; i++) {
        const s = timeData[i];
        sumSq += s * s;
        const abs = Math.abs(s);
        if (abs > peak) peak = abs;
      }
      const rms = Math.sqrt(sumSq / timeData.length);

      analyser.getFloatFrequencyData(freqData);
      const binHz = ctx.sampleRate / analyser.fftSize;
      let energyBelow250Hz = 0;
      let energyAbove250Hz = 0;
      let bestDb = -Infinity;
      let bestBin = 0;

      for (let i = 1; i < freqData.length; i++) {
        const db = freqData[i];
        if (!Number.isFinite(db)) continue;
        const freq = i * binHz;
        const power = Math.pow(10, db / 10);
        if (freq < 250) {
          energyBelow250Hz += power;
        } else if (freq <= 5000) {
          energyAbove250Hz += power;
        }
        if (db > bestDb) {
          bestDb = db;
          bestBin = i;
        }
      }

      return {
        state: ctx.state,
        sampleRate: ctx.sampleRate,
        rms,
        peak,
        energyBelow250Hz,
        energyAbove250Hz,
        peakFreqHz: bestBin * binHz,
        activeChords: activeHandles.size,
      };
    }

    return {
      ensureReady,
      playChord,
      stopAll,
      getDiagnostics,
    };
  }

  return {
    BASS_HARMONICS,
    UPPER_HARMONICS,
    createSynth,
  };
});
