(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.RiseAndHarmonize = Object.assign(root.RiseAndHarmonize || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // The alarm as music: what it plays, in what order, and what a touch does. Pure: no audio and no
  // page here, so that Node can test it and the browser can render it offline and measure it.
  // DESIGN.md, "The morning" and "Snooze is a deceptive cadence", is the source. Where the design
  // is silent, the choices below are guesses, to be set by ear and by mornings.

  // Timing, in seconds. Guesses.
  const TIMING = Object.freeze({
    leadInStepSec: 0.8, // I, then IV, then the dominant begins
    strikeEverySec: 2.0, // the dominant hangs, breathes, and comes again
    quickEverySec: 1.0, // the quicker rung strikes twice as often
    strikesPerRung: 4,
    quickStrikes: 8,
    strikesPerLouderStep: 8,
    returnAfterTouchSec: 1.6, // a chord touched off the walk is heard, then the stand returns
  });

  // Levels, in dB under the top of the ladder. Every rung plays at one level, and only after the
  // last rung does the level rise, in steps, to the top (call 14: "−11 is the top of the ladder,
  // and the steps before it play lower, set by ear"). The rung level is a guess.
  const LEVELS = Object.freeze({
    rungDb: -9,
    louderStepDb: 3,
    louderSteps: 3,
  });

  // Trims, in dB, that bring each rung to one loudness as heard (ITU-R BS.1770, gated, each rung
  // measured whole). Measured by rendering the ring offline in Chrome and metering it:
  // tests/verify-browser.mjs checks them on every run and prints new ones if the sound changes.
  // Measured 2026-12-10 (node tools/level-ring.mjs): the triad, seventh and flat ninth already lay
  // within 0.05 dB of one another; the quicker rung, struck twice as often, measured 1.5 dB louder,
  // and the two chords before the dominant 2.5 dB louder. The lead-in is levelled with the rungs,
  // so that nothing gets quieter when the dominant arrives.
  const RUNG_TRIM_DB = Object.freeze({
    leadIn: -2.5,
    triad: 0,
    seventh: -0.02,
    flatNinth: -0.06,
    quicker: -1.5,
    stand: 0,
  });

  // Voicings, as MIDI notes. The ladder's are the sonido sketch's, so the two sound the same
  // chords. Along the walk, and from I to IV in the lead-in, every upper voice moves by step or
  // holds; from IV to the dominant triad the F has nowhere to go, and comes back as the seventh.
  const VOICINGS = Object.freeze({
    leadInI: Object.freeze([48, 55, 60, 64]), // C3 G3 C4 E4
    leadInIV: Object.freeze([53, 57, 60, 65]), // F3 A3 C4 F4
    V: Object.freeze([43, 59, 62]), // G2 B3 D4
    V7: Object.freeze([43, 59, 62, 65]), // + F4: the tritone B–F
    V7b9: Object.freeze([43, 59, 62, 65, 68]), // + A♭4: a second tritone, D–A♭
    V7b9High: Object.freeze([43, 59, 62, 65, 80]), // the A♭ an octave higher
    home: Object.freeze([48, 60, 64, 67]), // C3 C4 E4 G4: where the alarm lands
    ii: Object.freeze([50, 57, 62, 65]), // D3 A3 D4 F4
    vi: Object.freeze([45, 57, 60, 64]), // A2 A3 C4 E4
    iii: Object.freeze([52, 55, 59, 64]), // E3 G3 B3 E4
    viiDim: Object.freeze([47, 53, 59, 62]), // B2 F3 B3 D4
    IV: Object.freeze([41, 53, 57, 60]), // F2 F3 A3 C4
  });

  // The rungs of the ladder of pull, on the dominant. More dominant before louder.
  const LADDER = Object.freeze([
    Object.freeze({
      key: 'triad',
      symbol: 'G',
      roman: 'V',
      voicing: VOICINGS.V,
      notes: Object.freeze(['G', 'B', 'D']),
      relation: 'V in C major · the dominant, one place clockwise of home',
    }),
    Object.freeze({
      key: 'seventh',
      symbol: 'G7',
      roman: 'V7',
      voicing: VOICINGS.V7,
      notes: Object.freeze(['G', 'B', 'D', 'F']),
      relation: 'V7 in C major · the tritone B–F',
    }),
    Object.freeze({
      key: 'flatNinth',
      symbol: 'G7♭9',
      roman: 'V7♭9',
      voicing: VOICINGS.V7b9,
      notes: Object.freeze(['G', 'B', 'D', 'F', 'A♭']),
      relation: 'V7♭9 in C major · two tritones, B–F and D–A♭',
    }),
    Object.freeze({
      key: 'quicker',
      symbol: 'G7♭9',
      roman: 'V7♭9',
      voicing: VOICINGS.V7b9High,
      notes: Object.freeze(['G', 'B', 'D', 'F', 'A♭']),
      relation: 'V7♭9 in C major · quicker, and the A♭ an octave higher',
    }),
  ]);

  // Home, and the walk. Each snooze leaves the next ring one fifth further from home, and the way
  // back is one touch per chord, every root falling a fifth: index n is where the ring stands
  // after n snoozes. Five snoozes stand on IV, and the walk is the whole key.
  const HOME = Object.freeze({
    roman: 'I',
    symbol: 'C',
    word: 'one',
    chordId: 'major-0',
    voicing: VOICINGS.home,
    notes: Object.freeze(['C', 'E', 'G']),
  });

  const WALK = Object.freeze([
    Object.freeze({ roman: 'V', symbol: 'G', word: 'five', chordId: 'major-1', voicing: VOICINGS.V7,
      notes: Object.freeze(['G', 'B', 'D', 'F']), relation: 'V7 in C major · the tritone B–F' }),
    Object.freeze({ roman: 'ii', symbol: 'Dm', word: 'two', chordId: 'minor-11', voicing: VOICINGS.ii,
      notes: Object.freeze(['D', 'F', 'A']), relation: 'ii in C major · coming' }),
    Object.freeze({ roman: 'vi', symbol: 'Am', word: 'six', chordId: 'minor-0', voicing: VOICINGS.vi,
      notes: Object.freeze(['A', 'C', 'E']), relation: 'vi in C major · the relative minor' }),
    Object.freeze({ roman: 'iii', symbol: 'Em', word: 'three', chordId: 'minor-1', voicing: VOICINGS.iii,
      notes: Object.freeze(['E', 'G', 'B']), relation: 'iii in C major' }),
    Object.freeze({ roman: 'vii°', symbol: 'B°', word: 'seven', chordId: 'dim-0', voicing: VOICINGS.viiDim,
      notes: Object.freeze(['B', 'D', 'F']), relation: 'vii° in C major · the tritone B–F' }),
    Object.freeze({ roman: 'IV', symbol: 'F', word: 'four', chordId: 'major-11', voicing: VOICINGS.IV,
      notes: Object.freeze(['F', 'A', 'C']), relation: 'IV in C major' }),
  ]);

  const MAX_SNOOZES_DEEP = WALK.length - 1;

  function dbToGain(db) {
    return Math.pow(10, db / 20);
  }

  // Where the ring stands after n snoozes.
  function standForSnoozes(snoozes) {
    return Math.max(0, Math.min(MAX_SNOOZES_DEEP, Math.floor(snoozes)));
  }

  // The next step on the walk from a stand: one fifth closer to home.
  function nextStep(standIndex) {
    return standIndex <= 0 ? HOME : WALK[standIndex - 1];
  }

  // What a snooze sounds like from a stand: "it lands, but not at home". From the dominant that is
  // the deceptive cadence, V to vi. From vi itself the landing is iii, one fifth further out.
  function snoozeLanding(standIndex) {
    return WALK[standIndex].roman === 'vi' ? WALK[3] : WALK[2];
  }

  // The chords before the dominant on the first ring: I, then IV. The dominant follows.
  function leadIn(trims) {
    const trimDb = (trims || RUNG_TRIM_DB).leadIn || 0;
    return [
      { key: 'leadIn', stage: 'leadIn', symbol: 'C', roman: 'I', voicing: VOICINGS.leadInI,
        notes: HOME.notes, relation: 'I in C major · home', chordId: HOME.chordId,
        levelDb: LEVELS.rungDb, trimDb, gapSec: TIMING.leadInStepSec },
      { key: 'leadIn', stage: 'leadIn', symbol: 'F', roman: 'IV', voicing: VOICINGS.leadInIV,
        notes: WALK[5].notes, relation: 'IV in C major · coming', chordId: WALK[5].chordId,
        levelDb: LEVELS.rungDb, trimDb, gapSec: TIMING.leadInStepSec },
    ];
  }

  // The strikes of a stand, forever: the ladder of pull (on the dominant) or the stand's own chord,
  // then quicker, then louder in steps, then the top, held. Each strike says when the next one
  // comes (gapSec). `fromRung` starts the dominant's ladder further up, as on the walk, where the
  // dominant arrives as V7. `trims` replaces RUNG_TRIM_DB, for levelling.
  function* hang(standIndex, options) {
    const opts = options || {};
    const trims = opts.trims || RUNG_TRIM_DB;
    const stand = WALK[standIndex];
    const rungs =
      standIndex === 0
        ? LADDER.slice(Math.max(0, Math.min(LADDER.length - 1, opts.fromRung || 0)))
        : [
            Object.freeze({ key: 'stand', symbol: stand.symbol, roman: stand.roman, voicing: stand.voicing,
              notes: stand.notes, relation: stand.relation }),
            Object.freeze({ key: 'quicker', symbol: stand.symbol, roman: stand.roman, voicing: stand.voicing,
              notes: stand.notes, relation: stand.relation }),
          ];

    const strike = (rung, levelDb, every, stage) => ({
      key: rung.key,
      stage,
      symbol: rung.symbol,
      roman: rung.roman,
      voicing: rung.voicing,
      notes: rung.notes,
      relation: rung.relation,
      chordId: stand.chordId,
      levelDb,
      trimDb: trims[rung.key] || 0,
      gapSec: every,
    });

    for (const rung of rungs) {
      const quick = rung.key === 'quicker';
      const count = quick ? TIMING.quickStrikes : TIMING.strikesPerRung;
      const every = quick ? TIMING.quickEverySec : TIMING.strikeEverySec;
      for (let i = 0; i < count; i++) yield strike(rung, LEVELS.rungDb, every, rung.key);
    }

    const last = rungs[rungs.length - 1];
    const lastEvery = last.key === 'quicker' ? TIMING.quickEverySec : TIMING.strikeEverySec;
    for (let step = 1; step <= LEVELS.louderSteps; step++) {
      const levelDb = LEVELS.rungDb + step * LEVELS.louderStepDb;
      for (let i = 0; i < TIMING.strikesPerLouderStep; i++) {
        yield strike(last, levelDb, lastEvery, `louder${step}`);
      }
    }
    const topDb = LEVELS.rungDb + LEVELS.louderSteps * LEVELS.louderStepDb;
    for (;;) yield strike(last, topDb, lastEvery, 'top');
  }

  // Where the alarm lands from a dominant voicing: home, and if the flat ninth sounds an octave up
  // (A♭5), a G5 above home for it to fall to.
  function homeVoicingFrom(voicing) {
    const landing = VOICINGS.home.slice();
    if (voicing && voicing.includes(80)) landing.push(79);
    return landing;
  }

  // Spellings for the alarm's chords, in C major with its flat ninth.
  const SPELLING = Object.freeze({ 0: 'C', 2: 'D', 4: 'E', 5: 'F', 7: 'G', 8: 'A♭', 9: 'A', 11: 'B' });

  function spell(midi) {
    const pc = ((midi % 12) + 12) % 12;
    return SPELLING[pc] || String(pc);
  }

  // The voices that move by a semitone from one voicing to the next: the tendency tones. Each
  // upper voice goes to its nearest note in the next chord; the bass is left out. In G7 to C that
  // is "B rose to C" and "F fell to E", at exactly the size that is true.
  function semitoneMoves(fromVoicing, toVoicing) {
    const from = fromVoicing.slice().sort((a, b) => a - b).slice(1);
    const to = toVoicing.slice().sort((a, b) => a - b);
    const moves = [];
    for (const note of from) {
      let best = null;
      for (const target of to) {
        const d = target - note;
        if (best === null || Math.abs(d) < Math.abs(best) || (Math.abs(d) === Math.abs(best) && d < best)) {
          best = d;
        }
      }
      if (best === 1 || best === -1) {
        moves.push({ from: note, to: note + best, text: `${spell(note)} ${best > 0 ? 'rose' : 'fell'} to ${spell(note + best)}` });
      }
    }
    // The leading tone first, then the voices that fall.
    moves.sort((a, b) => (b.to - b.from) - (a.to - a.from) || a.from - b.from);
    return moves;
  }

  function wordsFor(romans) {
    const words = { I: 'one', ii: 'two', iii: 'three', IV: 'four', V: 'five', vi: 'six', 'vii°': 'seven' };
    return romans.map((r) => words[r] || r);
  }

  // What the pull layer says after the alarm resolves: the path, by name and by number, and the
  // tendency tones of the last step. `path` is the chords sounded on the way, the dominant's
  // last strike included, home last.
  function describeResolution(path) {
    const symbols = path.map((c) => c.symbol);
    const romans = path.map((c) => c.roman.replace(/7.*$/, ''));
    const words = wordsFor(romans);
    const numbers = path.length === 2 ? `${words[0]} to ${words[1]}` : words.join(', ');
    const last = path[path.length - 2];
    const moves = semitoneMoves(last.voicing, path[path.length - 1].voicing);
    return {
      primary: `${symbols.join(' to ')}  ·  ${numbers}`,
      secondary: moves.map((m) => m.text).join('  ·  '),
    };
  }

  function describeSnooze(from, landing) {
    const words = wordsFor([from.roman.replace(/7.*$/, ''), landing.roman]);
    const deceptive = from.roman.startsWith('V') && landing.roman === 'vi';
    return {
      primary: `${from.symbol} to ${landing.symbol}  ·  ${words[0]} to ${words[1]}`,
      secondary: deceptive
        ? 'it lands, but not at home: the deceptive cadence'
        : 'it lands, but not at home: one fifth further out',
    };
  }

  return {
    TIMING,
    LEVELS,
    RUNG_TRIM_DB,
    VOICINGS,
    LADDER,
    HOME,
    WALK,
    MAX_SNOOZES_DEEP,
    dbToGain,
    standForSnoozes,
    nextStep,
    snoozeLanding,
    leadIn,
    hang,
    homeVoicingFrom,
    spell,
    semitoneMoves,
    describeResolution,
    describeSnooze,
  };
});
