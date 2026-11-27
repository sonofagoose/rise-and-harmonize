import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const theory = require('../js/theory.js');
const synth = require('../js/synth.js');

test('five words match THE-DIAL.md verbatim', () => {
  assert.deepEqual(theory.FIVE_WORDS, ['place', 'home', 'fan', 'hand', 'turn']);
});

test('twelve places run clockwise by fifths from home C at 12 o’clock (Call 8)', () => {
  assert.equal(theory.PLACES.length, 12);
  assert.equal(theory.HOME_PLACE, 0);

  const notes = theory.PLACES.map((p) => p.note);
  assert.deepEqual(notes, ['C', 'G', 'D', 'A', 'E', 'B', 'F♯', 'D♭', 'A♭', 'E♭', 'B♭', 'F']);

  const hours = theory.PLACES.map((p) => p.hour);
  assert.deepEqual(hours, [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]);

  // Every step clockwise rises by 7 semitones (a perfect fifth).
  for (let i = 0; i < 12; i++) {
    assert.equal(theory.PLACES[i].pitchClass, (i * 7) % 12);
    assert.equal(theory.pitchClassToPlace(theory.PLACES[i].pitchClass), i);
    assert.equal(theory.placeToPitchClass(i), theory.PLACES[i].pitchClass);
  }
});

test('C major lit fan spans places 11 to 5 with the seven diatonic chords', () => {
  assert.deepEqual(theory.FAN_C_MAJOR, [11, 0, 1, 2, 3, 4, 5]);

  const fan = theory.getFanPlaces();
  assert.deepEqual(
    fan.map((p) => p.chordSymbol),
    ['F', 'C', 'G', 'Dm', 'Am', 'Em', 'B°']
  );
  assert.deepEqual(
    fan.map((p) => p.quality),
    ['major', 'major', 'major', 'minor', 'minor', 'minor', 'diminished']
  );

  // Dark places 6..10 are outside the C major fan.
  for (const place of [6, 7, 8, 9, 10]) {
    assert.equal(theory.getPlace(place).inFan, false);
  }
});

test('12-TET tuning math (Call 7) uses A4 = 440 Hz accurately', () => {
  assert.equal(theory.CONCERT_A4_HZ, 440);
  assert.ok(Math.abs(theory.midiToFreq(69) - 440) < 1e-9);
  assert.ok(Math.abs(theory.midiToFreq(60) - 261.6255653) < 1e-5); // C4
  assert.ok(Math.abs(theory.midiToFreq(48) - 130.81278265) < 1e-5); // C3
  assert.ok(Math.abs(theory.midiToFreq(55) - 195.99771799) < 1e-5); // G3
  assert.ok(Math.abs(theory.midiToFreq(67) / theory.midiToFreq(60) - Math.pow(2, 7 / 12)) < 1e-9);
});

test('all seven diatonic chord voicings stay strictly inside C major and map to exact polygons', () => {
  const cMajorPitchClasses = new Set([0, 2, 4, 5, 7, 9, 11]);
  const expectedPolygons = {
    11: [11, 3, 0], // F: F, A, C
    0: [0, 4, 1],   // C: C, E, G
    1: [1, 5, 2],   // G: G, B, D
    2: [2, 11, 3],  // Dm: D, F, A
    3: [3, 0, 4],   // Am: A, C, E
    4: [4, 1, 5],   // Em: E, G, B
    5: [5, 2, 11],  // B°: B, D, F
  };

  for (const place of theory.FAN_C_MAJOR) {
    const info = theory.getPlace(place);
    assert.equal(info.midi.length, 4, `${info.chordSymbol} should have 4 voices`);

    // Lowest MIDI note must match the chord's root pitch class.
    assert.equal(info.midi[0] % 12, info.pitchClass, `${info.chordSymbol} bass must be root`);

    // Every note must lie inside C major.
    for (const m of info.midi) {
      assert.ok(
        cMajorPitchClasses.has(m % 12),
        `${info.chordSymbol} contains non-diatonic MIDI ${m}`
      );
    }

    // Polygon places must match the exact expected chord vertices.
    const poly = theory.getPolygonPlacesForPlace(place);
    assert.deepEqual(
      poly.slice().sort((a, b) => a - b),
      expectedPolygons[place].slice().sort((a, b) => a - b),
      `${info.chordSymbol} polygon mismatch`
    );

    // Every vertex of a diatonic chord sits inside the lit fan.
    for (const v of poly) {
      assert.ok(theory.FAN_C_MAJOR.includes(v), `${info.chordSymbol} vertex ${v} outside fan`);
    }
  }
});

test('B° spans the exact F–B tritone diameter (places 5 and 11)', () => {
  const bDimPoly = theory.getPolygonPlacesForPlace(5);
  const tritones = theory.findTritonePairs(bDimPoly.slice().sort((a, b) => a - b));
  assert.deepEqual(tritones, [[5, 11]]);

  // C major triad has no tritone.
  assert.deepEqual(theory.findTritonePairs(theory.getPolygonPlacesForPlace(0)), []);
});

test('bass synth harmonics carry strong upper partials for small phone speakers', () => {
  assert.ok(synth.BASS_HARMONICS.length >= 5);
  assert.equal(synth.BASS_HARMONICS[0], 0, 'DC offset must be 0');
  assert.ok(synth.BASS_HARMONICS[2] >= 0.5, '2nd harmonic must be strong for phone speakers');
  assert.ok(synth.BASS_HARMONICS[3] >= 0.3, '3rd harmonic must be audible for phone speakers');
  assert.ok(synth.BASS_HARMONICS[4] >= 0.2, '4th harmonic must contribute presence');
});

test('design laws: no streaks, points, badges, scores, or buzzer copy in static files', () => {
  const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
  const files = ['index.html', 'styles.css', 'js/theory.js', 'js/app.js', 'js/dial.js'];
  const gamification = /\b(streak|score|badge|leaderboard|buzzer|wrong)\b/i;

  for (const rel of files) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.equal(gamification.test(src), false, `Forbidden term found in ${rel}`);
    if (rel !== 'js/dial.js') {
      // SVG <polygon points="..."> uses the geometry attribute name; check all other files for "points".
      assert.equal(/\bpoints\b/i.test(src), false, `Forbidden term "points" found in ${rel}`);
    }
  }
});
