import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const loudness = require('../js/loudness.js');

const FS = 48000;

// A 1 kHz sine at `db` dBFS for `secs` seconds, its phase computed in double precision.
function sine(db, secs) {
  const a = Math.pow(10, db / 20);
  const n = Math.round(secs * FS);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = a * Math.sin((2 * Math.PI * ((1000 * i) % FS)) / FS);
  return x;
}

function concat(...parts) {
  const out = new Float32Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
}

test('the K-weighting at 48 kHz is the one printed in ITU-R BS.1770', () => {
  const [shelf, highpass] = loudness.kWeightingCoefficients(48000);
  const expectShelf = { b: [1.53512485958697, -2.69169618940638, 1.19839281085285], a: [1, -1.69065929318241, 0.73248077421585] };
  const expectHighpass = { b: [1, -2, 1], a: [1, -1.99004745483398, 0.99007225036621] };
  for (let i = 0; i < 3; i++) {
    assert.ok(Math.abs(shelf.b[i] - expectShelf.b[i]) < 1e-9);
    assert.ok(Math.abs(shelf.a[i] - expectShelf.a[i]) < 1e-9);
    assert.ok(Math.abs(highpass.b[i] - expectHighpass.b[i]) < 1e-9);
    assert.ok(Math.abs(highpass.a[i] - expectHighpass.a[i]) < 1e-9);
  }
});

test('EBU Tech 3341 tests 1 to 5 (stereo 1 kHz tones) read within 0.1 LU', () => {
  const cases = [
    ['test 1: −23 dBFS', sine(-23, 20), -23],
    ['test 2: −33 dBFS', sine(-33, 20), -33],
    ['test 3: −36, −23, −36', concat(sine(-36, 10), sine(-23, 60), sine(-36, 10)), -23],
    ['test 4: −72, −36, −23, −36, −72', concat(sine(-72, 10), sine(-36, 10), sine(-23, 60), sine(-36, 10), sine(-72, 10)), -23],
    ['test 5: −26, −20, −26', concat(sine(-26, 20), sine(-20, 20.1), sine(-26, 20)), -23],
  ];
  for (const [name, x, expected] of cases) {
    const lufs = loudness.integratedLoudness([x, x], FS);
    assert.ok(Math.abs(lufs - expected) <= 0.1, `${name}: read ${lufs.toFixed(3)} LUFS, expected ${expected}`);
  }
});

test('silence is −∞, and a window is measured on its own blocks', () => {
  assert.equal(loudness.integratedLoudness([new Float32Array(FS), new Float32Array(FS)], FS), -Infinity);
  const x = concat(sine(-30, 5), sine(-20, 5));
  const power = loudness.weightedPower([x, x], FS);
  const first = loudness.gatedLoudness(power, FS, 0, 5 * FS);
  const second = loudness.gatedLoudness(power, FS, 5 * FS, 10 * FS);
  assert.ok(Math.abs(first - -30) < 0.15, `first half ${first}`);
  assert.ok(Math.abs(second - -20) < 0.15, `second half ${second}`);
});
