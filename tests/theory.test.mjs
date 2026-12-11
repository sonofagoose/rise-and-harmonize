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

  for (let i = 0; i < 12; i++) {
    assert.equal(theory.PLACES[i].pitchClass, (i * 7) % 12);
    assert.equal(theory.pitchClassToPlace(theory.PLACES[i].pitchClass), i);
    assert.equal(theory.placeToPitchClass(i), theory.PLACES[i].pitchClass);
  }
});

test('full 3-ring Circle of Fifths contains all 36 chords with exact relative-minor & vii° alignments', () => {
  assert.equal(theory.CHORDS.length, 36);

  for (let slice = 0; slice < 12; slice++) {
    const maj = theory.getChord(`major-${slice}`);
    const min = theory.getChord(`minor-${slice}`);
    const dim = theory.getChord(`dim-${slice}`);

    assert.ok(maj && min && dim, `Slice ${slice} must have major, minor, and dim chords`);
    assert.equal(maj.rootPlace, slice);
    assert.equal(min.rootPlace, (slice + 3) % 12, `Slice ${slice} relative minor must sit +3 fifths`);
    assert.equal(dim.rootPlace, (slice + 5) % 12, `Slice ${slice} vii° must sit +5 fifths`);

    // Verify triad pitch-class formulas (major 0-4-7, minor 0-3-7, dim 0-3-6).
    const checkTriad = (chord, intervals) => {
      assert.equal(chord.midi.length, 4);
      assert.equal(chord.midi[0] % 12, chord.pitchClass, `${chord.symbol} bass must be root`);
      const pcs = new Set(chord.midi.map((m) => m % 12));
      const expected = new Set(intervals.map((iv) => (chord.pitchClass + iv) % 12));
      assert.deepEqual(pcs, expected, `${chord.symbol} triad pitch classes mismatch`);
    };

    checkTriad(maj, [0, 4, 7]);
    checkTriad(min, [0, 3, 7]);
    checkTriad(dim, [0, 3, 6]);
  }
});

test('C major lit neighbourhood has exact 7 chords: F, C, G outside; Dm, Am, Em inside; B° at centre', () => {
  const litChords = theory.CHORDS.filter((c) => c.inKey);
  assert.equal(litChords.length, 7);

  const keyC = theory.getKeyCChords();
  assert.deepEqual(
    keyC.map((c) => c.symbol),
    ['F', 'C', 'G', 'Dm', 'Am', 'Em', 'B°']
  );

  // Outer majors sit at slices 11, 0, 1; relative minors sit right inside them at 11, 0, 1; B° at 0.
  assert.deepEqual(
    keyC.map((c) => `${c.ring}-${c.slice}`),
    ['major-11', 'major-0', 'major-1', 'minor-11', 'minor-0', 'minor-1', 'dim-0']
  );
});

test('12-TET tuning math (Call 7) uses A4 = 440 Hz accurately', () => {
  assert.equal(theory.CONCERT_A4_HZ, 440);
  assert.ok(Math.abs(theory.midiToFreq(69) - 440) < 1e-9);
  assert.ok(Math.abs(theory.midiToFreq(60) - 261.6255653) < 1e-5);
  assert.ok(Math.abs(theory.midiToFreq(48) - 130.81278265) < 1e-5);
  assert.ok(Math.abs(theory.midiToFreq(55) - 195.99771799) < 1e-5);
  assert.ok(Math.abs(theory.midiToFreq(67) / theory.midiToFreq(60) - Math.pow(2, 7 / 12)) < 1e-9);
});

test('all 7 C-major chords stay strictly inside C major and map to exact clock-hour polygons', () => {
  const cMajorPitchClasses = new Set([0, 2, 4, 5, 7, 9, 11]);
  const expectedPolygons = {
    'major-11': [0, 3, 11], // F:  F, A, C
    'major-0': [0, 1, 4],   // C:  C, E, G
    'major-1': [1, 2, 5],   // G:  G, B, D
    'minor-11': [2, 3, 11], // Dm: D, F, A
    'minor-0': [0, 3, 4],   // Am: A, C, E
    'minor-1': [1, 4, 5],   // Em: E, G, B
    'dim-0': [2, 5, 11],    // B°: B, D, F
  };

  for (const chord of theory.getKeyCChords()) {
    for (const m of chord.midi) {
      assert.ok(cMajorPitchClasses.has(m % 12), `${chord.symbol} has non-diatonic MIDI ${m}`);
    }

    const poly = theory.getPolygonPlacesForChord(chord).slice().sort((a, b) => a - b);
    assert.deepEqual(poly, expectedPolygons[chord.id], `${chord.symbol} polygon mismatch`);

    for (const v of poly) {
      assert.ok(theory.FAN_C_MAJOR.includes(v), `${chord.symbol} vertex ${v} outside C scale fan`);
    }
  }
});

test('every diminished chord spans an exact tritone diameter (6 places apart)', () => {
  for (let slice = 0; slice < 12; slice++) {
    const dim = theory.getChord(`dim-${slice}`);
    const poly = theory.getPolygonPlacesForChord(dim).slice().sort((a, b) => a - b);
    const tritones = theory.findTritonePairs(poly);
    assert.equal(tritones.length, 1, `${dim.symbol} must contain exactly one tritone pair`);
  }

  // B° specifically spans F (11) to B (5).
  assert.deepEqual(
    theory.findTritonePairs(theory.getPolygonPlacesForChord('dim-0').slice().sort((a, b) => a - b)),
    [[5, 11]]
  );
  assert.deepEqual(theory.findTritonePairs(theory.getPolygonPlacesForChord('major-0')), []);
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
  const files = ['index.html', 'styles.css', 'js/theory.js', 'js/app.js', 'js/dial.js', 'js/alarm.js', 'js/ring.js', 'js/loudness.js'];
  const gamification = /\b(streak|score|badge|leaderboard|buzzer|wrong)\b/i;

  for (const rel of files) {
    const src = fs.readFileSync(path.join(rootDir, rel), 'utf8');
    assert.equal(gamification.test(src), false, `Forbidden term found in ${rel}`);
    if (rel !== 'js/dial.js') {
      assert.equal(/\bpoints\b/i.test(src), false, `Forbidden term "points" found in ${rel}`);
    }
  }
});
