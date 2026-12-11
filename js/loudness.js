(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.RiseAndHarmonize = Object.assign(root.RiseAndHarmonize || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Loudness by ITU-R BS.1770-4: K-weighting, 400 ms blocks starting every 100 ms, an absolute gate
  // at −70 LUFS and a relative gate 10 LU under the mean of the blocks that pass it. Used to hold
  // "more dominant before louder" by measurement: the browser check renders the ring offline and
  // meters it rung by rung. Not loaded by the page itself.

  // The K-weighting filters for any sample rate, from their analogue design (as libebur128 builds
  // them). At 48 kHz they match the coefficients printed in BS.1770 to within 1e-6.
  function kWeightingCoefficients(sampleRate) {
    let f0 = 1681.974450955533;
    const G = 3.999843853973347;
    let Q = 0.7071752369554196;
    let K = Math.tan((Math.PI * f0) / sampleRate);
    const Vh = Math.pow(10, G / 20);
    const Vb = Math.pow(Vh, 0.4996667741545416);
    let a0 = 1 + K / Q + K * K;
    const shelf = {
      b: [(Vh + (Vb * K) / Q + K * K) / a0, (2 * (K * K - Vh)) / a0, (Vh - (Vb * K) / Q + K * K) / a0],
      a: [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0],
    };
    f0 = 38.13547087602444;
    Q = 0.5003270373238773;
    K = Math.tan((Math.PI * f0) / sampleRate);
    a0 = 1 + K / Q + K * K;
    const highpass = {
      b: [1, -2, 1],
      a: [1, (2 * (K * K - 1)) / a0, (1 - K / Q + K * K) / a0],
    };
    return [shelf, highpass];
  }

  function biquad(input, c) {
    const out = new Float64Array(input.length);
    let x1 = 0;
    let x2 = 0;
    let y1 = 0;
    let y2 = 0;
    const [b0, b1, b2] = c.b;
    const [, a1, a2] = c.a;
    for (let i = 0; i < input.length; i++) {
      const x = input[i];
      const y = b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
      x2 = x1;
      x1 = x;
      y2 = y1;
      y1 = y;
      out[i] = y;
    }
    return out;
  }

  // The K-weighted squares of a set of channels, summed across channels (left and right weigh 1).
  function weightedPower(channels, sampleRate) {
    const [shelf, highpass] = kWeightingCoefficients(sampleRate);
    const n = channels[0].length;
    const power = new Float64Array(n);
    for (const ch of channels) {
      const k = biquad(biquad(ch, shelf), highpass);
      for (let i = 0; i < n; i++) power[i] += k[i] * k[i];
    }
    return power;
  }

  // Integrated loudness, in LUFS, of the samples from `from` to `to` (indices) of a K-weighted
  // power signal. Blocks lie wholly inside the window.
  function gatedLoudness(power, sampleRate, from, to) {
    const block = Math.round(0.4 * sampleRate);
    const hop = Math.round(0.1 * sampleRate);
    const start = Math.max(0, from || 0);
    const end = Math.min(power.length, typeof to === 'number' ? to : power.length);
    const means = [];
    for (let s = start; s + block <= end; s += hop) {
      let sum = 0;
      for (let i = s; i < s + block; i++) sum += power[i];
      means.push(sum / block);
    }
    const lufs = (ms) => -0.691 + 10 * Math.log10(ms);
    const absolute = means.filter((ms) => ms > 0 && lufs(ms) > -70);
    if (absolute.length === 0) return -Infinity;
    const relativeGate = lufs(absolute.reduce((a, b) => a + b, 0) / absolute.length) - 10;
    const kept = absolute.filter((ms) => lufs(ms) > relativeGate);
    return lufs(kept.reduce((a, b) => a + b, 0) / kept.length);
  }

  function integratedLoudness(channels, sampleRate) {
    return gatedLoudness(weightedPower(channels, sampleRate), sampleRate);
  }

  function samplePeakDb(channels) {
    let peak = 0;
    for (const ch of channels) {
      for (let i = 0; i < ch.length; i++) {
        const a = Math.abs(ch[i]);
        if (a > peak) peak = a;
      }
    }
    return 20 * Math.log10(peak);
  }

  return {
    kWeightingCoefficients,
    weightedPower,
    gatedLoudness,
    integratedLoudness,
    samplePeakDb,
  };
});
