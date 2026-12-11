import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const alarm = require('../js/alarm.js');

const pcs = (voicing) => new Set(voicing.map((m) => ((m % 12) + 12) % 12));

function take(gen, n) {
  const out = [];
  for (let i = 0; i < n; i++) out.push(gen.next().value);
  return out;
}

test('the ladder of pull: triad, then the seventh, then the flat ninth, then quicker with the A♭ an octave up', () => {
  const [triad, seventh, ninth, quicker] = alarm.LADDER;
  assert.deepEqual(pcs(triad.voicing), new Set([7, 11, 2]), 'G B D');
  assert.deepEqual(pcs(seventh.voicing), new Set([7, 11, 2, 5]), 'G B D F');
  assert.deepEqual(pcs(ninth.voicing), new Set([7, 11, 2, 5, 8]), 'G B D F A♭');
  assert.deepEqual(pcs(quicker.voicing), pcs(ninth.voicing));
  // The engine of the pull: B–F is a tritone (six semitones); the flat ninth adds D–A♭.
  assert.equal((65 - 59 + 12) % 12, 6);
  assert.equal((68 - 62 + 12) % 12, 6);
  assert.ok(quicker.voicing.includes(80) && !quicker.voicing.includes(68), 'A♭5 in place of A♭4');
  // Each rung keeps every note of the one before (the quicker rung moves its A♭ up an octave).
  for (const m of triad.voicing) assert.ok(seventh.voicing.includes(m));
  for (const m of seventh.voicing) assert.ok(ninth.voicing.includes(m));
});

test('more dominant before louder: the level does not rise until the last rung has sounded', () => {
  const strikes = take(alarm.hang(0), 60);
  const keys = strikes.map((s) => s.key);
  const firstLouder = strikes.findIndex((s) => s.stage === 'louder1');
  assert.deepEqual(
    keys.slice(0, firstLouder),
    [
      ...Array(alarm.TIMING.strikesPerRung).fill('triad'),
      ...Array(alarm.TIMING.strikesPerRung).fill('seventh'),
      ...Array(alarm.TIMING.strikesPerRung).fill('flatNinth'),
      ...Array(alarm.TIMING.quickStrikes).fill('quicker'),
    ]
  );
  for (const s of strikes.slice(0, firstLouder)) assert.equal(s.levelDb, alarm.LEVELS.rungDb);
  const quickGap = strikes.find((s) => s.key === 'quicker').gapSec;
  assert.equal(quickGap * 2, alarm.TIMING.strikeEverySec, 'the quicker rung strikes twice as often');

  // Then louder, in steps, to the top, and the top holds.
  const levels = [...new Set(strikes.slice(firstLouder).map((s) => s.levelDb))];
  const top = alarm.LEVELS.rungDb + alarm.LEVELS.louderSteps * alarm.LEVELS.louderStepDb;
  assert.deepEqual(levels, [
    alarm.LEVELS.rungDb + alarm.LEVELS.louderStepDb,
    alarm.LEVELS.rungDb + 2 * alarm.LEVELS.louderStepDb,
    top,
  ]);
  assert.equal(top, 0, 'the top of the ladder is the full level');
  const later = take(alarm.hang(0), 200).slice(-20);
  for (const s of later) assert.equal(s.levelDb, top);
});

test('the lead-in is I then IV, and on the walk the dominant arrives as V7', () => {
  const lead = alarm.leadIn();
  assert.deepEqual(lead.map((s) => s.roman), ['I', 'IV']);
  assert.deepEqual(pcs(lead[0].voicing), new Set([0, 4, 7]));
  assert.deepEqual(pcs(lead[1].voicing), new Set([5, 9, 0]));
  assert.equal(alarm.hang(0, { fromRung: 1 }).next().value.key, 'seventh');
});

test('each snooze leaves the next ring one fifth further out; the walk home falls by fifths (DESIGN.md table)', () => {
  const walkFrom = (n) => {
    const path = [];
    let i = alarm.standForSnoozes(n);
    path.push(alarm.WALK[i].symbol);
    while (i > 0) {
      i -= 1;
      path.push(alarm.WALK[i].symbol);
    }
    path.push(alarm.HOME.symbol);
    return path;
  };
  assert.deepEqual(walkFrom(0), ['G', 'C']);
  assert.deepEqual(walkFrom(1), ['Dm', 'G', 'C']);
  assert.deepEqual(walkFrom(2), ['Am', 'Dm', 'G', 'C']);
  assert.deepEqual(walkFrom(3), ['Em', 'Am', 'Dm', 'G', 'C']);
  assert.deepEqual(walkFrom(5), ['F', 'B°', 'Em', 'Am', 'Dm', 'G', 'C'], 'IV–vii°–iii–vi–ii–V–I');
  assert.equal(alarm.standForSnoozes(9), 5, 'five snoozes deep is as far as it goes');

  // Every root falls a fifth, except F to B, a diminished fifth, which keeps the walk in the key.
  const roots = [...alarm.WALK.map((w) => w.voicing[0] % 12), alarm.HOME.voicing[0] % 12];
  for (let i = alarm.WALK.length - 1; i >= 0; i--) {
    const from = roots[i];
    const to = i === 0 ? roots[roots.length - 1] : roots[i - 1];
    const fall = (from - to + 12) % 12;
    if (alarm.WALK[i].roman === 'IV') assert.equal(fall, 6, 'F down to B: a diminished fifth');
    else assert.equal(fall, 7, `${alarm.WALK[i].symbol}: down a perfect fifth`);
  }
  assert.equal(alarm.nextStep(0), alarm.HOME);
  assert.equal(alarm.nextStep(1), alarm.WALK[0]);
});

test('every walk chord is the chord it names, and its upper voices move by step or hold', () => {
  const expected = { V: [7, 11, 2, 5], ii: [2, 5, 9], vi: [9, 0, 4], iii: [4, 7, 11], 'vii°': [11, 2, 5], IV: [5, 9, 0] };
  for (const w of alarm.WALK) assert.deepEqual(pcs(w.voicing), new Set(expected[w.roman]), w.symbol);

  // From the lead-in only I to IV is checked: from IV to the dominant triad the F has nowhere to go.
  const pairs = [[alarm.VOICINGS.leadInI, alarm.VOICINGS.leadInIV]];
  const walk = [...alarm.WALK.slice().reverse().map((w) => w.voicing), alarm.VOICINGS.home];
  for (let i = 0; i + 1 < walk.length; i++) pairs.push([walk[i], walk[i + 1]]);
  for (const [from, to] of pairs) {
    for (const note of from.slice().sort((a, b) => a - b).slice(1)) {
      const nearest = Math.min(...to.map((t) => Math.abs(t - note)));
      assert.ok(nearest <= 2, `${note} in ${from} has no step in ${to}`);
    }
  }
});

test('a snooze lands, but not at home: V to vi, the deceptive cadence', () => {
  assert.equal(alarm.snoozeLanding(0).roman, 'vi');
  assert.equal(alarm.snoozeLanding(1).roman, 'vi');
  assert.equal(alarm.snoozeLanding(2).roman, 'iii', 'from vi itself, one fifth further out');
  const told = alarm.describeSnooze({ symbol: 'G7', roman: 'V7' }, alarm.snoozeLanding(0));
  assert.equal(told.primary, 'G7 to Am  ·  five to six');
  assert.ok(told.secondary.includes('deceptive cadence'));
});

test('the pull layer tells the tendency tones at exactly the size that is true', () => {
  const home = alarm.VOICINGS.home;
  assert.deepEqual(alarm.semitoneMoves(alarm.VOICINGS.V7, home).map((m) => m.text), ['B rose to C', 'F fell to E']);
  assert.deepEqual(
    alarm.semitoneMoves(alarm.VOICINGS.V7b9, home).map((m) => m.text),
    ['B rose to C', 'F fell to E', 'A♭ fell to G']
  );
  const high = alarm.homeVoicingFrom(alarm.VOICINGS.V7b9High);
  assert.ok(high.includes(79), 'a G5 for the high A♭ to fall to');
  assert.ok(alarm.semitoneMoves(alarm.VOICINGS.V7b9High, high).some((m) => m.text === 'A♭ fell to G'));

  const direct = alarm.describeResolution([
    { symbol: 'G7', roman: 'V7', voicing: alarm.VOICINGS.V7 },
    { symbol: 'C', roman: 'I', voicing: home },
  ]);
  assert.equal(direct.primary, 'G7 to C  ·  five to one');
  assert.equal(direct.secondary, 'B rose to C  ·  F fell to E');

  const walked = alarm.describeResolution([
    { symbol: 'Dm', roman: 'ii', voicing: alarm.VOICINGS.ii },
    { symbol: 'G7', roman: 'V7', voicing: alarm.VOICINGS.V7 },
    { symbol: 'C', roman: 'I', voicing: home },
  ]);
  assert.equal(walked.primary, 'Dm to G7 to C  ·  two, five, one');
});

test('levels and trims are finite, and the rung level sits under the top', () => {
  assert.ok(alarm.LEVELS.rungDb < 0);
  for (const v of Object.values(alarm.RUNG_TRIM_DB)) assert.ok(Number.isFinite(v) && Math.abs(v) < 6);
  assert.ok(Math.abs(alarm.dbToGain(-6) - 0.501187) < 1e-6);
});
