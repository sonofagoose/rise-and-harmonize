(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
  root.RiseAndHarmonize = Object.assign(root.RiseAndHarmonize || {}, api);
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const CONCERT_A4_HZ = 440;
  const HOME_PLACE = 0; // 12 o'clock = C

  // The five words of THE-DIAL.md: place, home, fan, hand, turn.
  const FIVE_WORDS = Object.freeze(['place', 'home', 'fan', 'hand', 'turn']);

  // The 7 pitch-class places of the C major scale on the 12-hour circle (11 to 5).
  const FAN_C_MAJOR = Object.freeze([11, 0, 1, 2, 3, 4, 5]);

  // Twelve places clockwise by fifths (Call 8 recommendation).
  // Each pitch class owns one consistent studio hue around the Circle of Fifths,
  // whether appearing as Major, Relative Minor, or Diminished.
  const PLACES = Object.freeze([
    Object.freeze({ place: 0, hour: 12, note: 'C', pitchClass: 0, inScale: true, isHome: true, hue: '#f2846b', dimFill: '#4d2b24' }),
    Object.freeze({ place: 1, hour: 1, note: 'G', pitchClass: 7, inScale: true, isHome: false, hue: '#f3a75e', dimFill: '#4e3722' }),
    Object.freeze({ place: 2, hour: 2, note: 'D', pitchClass: 2, inScale: true, isHome: false, hue: '#f2c864', dimFill: '#4d4023' }),
    Object.freeze({ place: 3, hour: 3, note: 'A', pitchClass: 9, inScale: true, isHome: false, hue: '#ede07b', dimFill: '#4a4729' }),
    Object.freeze({ place: 4, hour: 4, note: 'E', pitchClass: 4, inScale: true, isHome: false, hue: '#b5d97e', dimFill: '#3a462a' }),
    Object.freeze({ place: 5, hour: 5, note: 'B', pitchClass: 11, inScale: true, isHome: false, hue: '#7fd1a2', dimFill: '#294435' }),
    Object.freeze({ place: 6, hour: 6, note: 'F♯', altNote: 'G♭', pitchClass: 6, inScale: false, isHome: false, hue: '#68c7c4', dimFill: '#244140' }),
    Object.freeze({ place: 7, hour: 7, note: 'D♭', altNote: 'C♯', pitchClass: 1, inScale: false, isHome: false, hue: '#6bb0e3', dimFill: '#243a4b' }),
    Object.freeze({ place: 8, hour: 8, note: 'A♭', pitchClass: 8, inScale: false, isHome: false, hue: '#8295e0', dimFill: '#2b324a' }),
    Object.freeze({ place: 9, hour: 9, note: 'E♭', pitchClass: 3, inScale: false, isHome: false, hue: '#a689d9', dimFill: '#372e48' }),
    Object.freeze({ place: 10, hour: 10, note: 'B♭', pitchClass: 10, inScale: false, isHome: false, hue: '#cb83c4', dimFill: '#432c41' }),
    Object.freeze({ place: 11, hour: 11, note: 'F', pitchClass: 5, inScale: true, isHome: false, hue: '#ec7c97', dimFill: '#4c2932' }),
  ]);

  // Proper enharmonic spellings & curated voicings for all 36 chords
  // (12 major outer, 12 relative minor middle, 12 leading-tone diminished inner).
  // Slice p (0..11) pairs:
  //   major: root at place p
  //   minor: relative minor, root at place (p + 3) % 12
  //   dim:   leading-tone diminished, root at place (p + 5) % 12
  const MAJOR_SPECS = [
    { slice: 0, symbol: 'C', name: 'C major', notes: ['C', 'E', 'G'], midi: [48, 60, 64, 67], inKey: true, isHome: true, roman: 'I', relation: 'I in C major · home' },
    { slice: 1, symbol: 'G', name: 'G major', notes: ['G', 'B', 'D'], midi: [55, 59, 62, 67], inKey: true, isHome: false, roman: 'V', relation: 'V in C major · dominant, one fifth clockwise of home' },
    { slice: 2, symbol: 'D', name: 'D major', notes: ['D', 'F♯', 'A'], midi: [50, 57, 62, 66], inKey: false, isHome: false, roman: 'II', relation: 'dominant of G (V/V) · two fifths clockwise' },
    { slice: 3, symbol: 'A', name: 'A major', notes: ['A', 'C♯', 'E'], midi: [45, 57, 61, 64], inKey: false, isHome: false, roman: 'VI', relation: 'dominant of Dm (V/ii) · three fifths clockwise' },
    { slice: 4, symbol: 'E', name: 'E major', notes: ['E', 'G♯', 'B'], midi: [52, 59, 64, 68], inKey: false, isHome: false, roman: 'III', relation: 'dominant of Am (V/vi) · four fifths clockwise' },
    { slice: 5, symbol: 'B', name: 'B major', notes: ['B', 'D♯', 'F♯'], midi: [47, 59, 63, 66], inKey: false, isHome: false, roman: 'VII', relation: 'dominant of Em (V/iii) · five fifths clockwise' },
    { slice: 6, symbol: 'F♯', subSymbol: 'G♭', name: 'F♯ / G♭ major', notes: ['F♯', 'A♯', 'C♯'], midi: [54, 58, 61, 66], inKey: false, isHome: false, roman: '♯IV', relation: 'tritone across the circle from home' },
    { slice: 7, symbol: 'D♭', subSymbol: 'C♯', name: 'D♭ major', notes: ['D♭', 'F', 'A♭'], midi: [49, 56, 61, 65], inKey: false, isHome: false, roman: '♭II', relation: 'Neapolitan · tritone across from G' },
    { slice: 8, symbol: 'A♭', name: 'A♭ major', notes: ['A♭', 'C', 'E♭'], midi: [56, 60, 63, 68], inKey: false, isHome: false, roman: '♭VI', relation: 'borrowed from C minor · flat sixth' },
    { slice: 9, symbol: 'E♭', name: 'E♭ major', notes: ['E♭', 'G', 'B♭'], midi: [51, 58, 63, 67], inKey: false, isHome: false, roman: '♭III', relation: 'borrowed from C minor · flat third' },
    { slice: 10, symbol: 'B♭', name: 'B♭ major', notes: ['B♭', 'D', 'F'], midi: [46, 58, 62, 65], inKey: false, isHome: false, roman: '♭VII', relation: 'Mixolydian neighbour · flat seventh' },
    { slice: 11, symbol: 'F', name: 'F major', notes: ['F', 'A', 'C'], midi: [53, 57, 60, 65], inKey: true, isHome: false, roman: 'IV', relation: 'IV in C major · subdominant, one fifth before home' },
  ];

  const MINOR_SPECS = [
    { slice: 0, symbol: 'Am', name: 'A minor', notes: ['A', 'C', 'E'], midi: [45, 57, 60, 64], inKey: true, roman: 'vi', relation: 'vi in C major · relative minor of C' },
    { slice: 1, symbol: 'Em', name: 'E minor', notes: ['E', 'G', 'B'], midi: [52, 59, 64, 67], inKey: true, roman: 'iii', relation: 'iii in C major · relative minor of G' },
    { slice: 2, symbol: 'Bm', name: 'B minor', notes: ['B', 'D', 'F♯'], midi: [47, 59, 62, 66], inKey: false, roman: 'vii', relation: 'relative minor of D · introduces F♯' },
    { slice: 3, symbol: 'F♯m', name: 'F♯ minor', notes: ['F♯', 'A', 'C♯'], midi: [54, 57, 61, 66], inKey: false, roman: '♯iv', relation: 'relative minor of A' },
    { slice: 4, symbol: 'C♯m', name: 'C♯ minor', notes: ['C♯', 'E', 'G♯'], midi: [49, 56, 61, 64], inKey: false, roman: '♯i', relation: 'relative minor of E' },
    { slice: 5, symbol: 'G♯m', name: 'G♯ minor', notes: ['G♯', 'B', 'D♯'], midi: [56, 59, 63, 68], inKey: false, roman: '♯v', relation: 'relative minor of B' },
    { slice: 6, symbol: 'E♭m', name: 'E♭ / D♯ minor', notes: ['E♭', 'G♭', 'B♭'], midi: [51, 58, 63, 66], inKey: false, roman: '♭iii', relation: 'relative minor of G♭ / F♯' },
    { slice: 7, symbol: 'B♭m', name: 'B♭ minor', notes: ['B♭', 'D♭', 'F'], midi: [46, 58, 61, 65], inKey: false, roman: '♭vii', relation: 'relative minor of D♭' },
    { slice: 8, symbol: 'Fm', name: 'F minor', notes: ['F', 'A♭', 'C'], midi: [53, 56, 60, 65], inKey: false, roman: 'iv', relation: 'borrowed minor subdominant · relative minor of A♭' },
    { slice: 9, symbol: 'Cm', name: 'C minor', notes: ['C', 'E♭', 'G'], midi: [48, 60, 63, 67], inKey: false, roman: 'i', relation: 'parallel minor of C · mirror image on the dial' },
    { slice: 10, symbol: 'Gm', name: 'G minor', notes: ['G', 'B♭', 'D'], midi: [55, 58, 62, 67], inKey: false, roman: 'v', relation: 'minor dominant · relative minor of B♭' },
    { slice: 11, symbol: 'Dm', name: 'D minor', notes: ['D', 'F', 'A'], midi: [50, 57, 62, 65], inKey: true, roman: 'ii', relation: 'ii in C major · relative minor of F' },
  ];

  const DIM_SPECS = [
    { slice: 0, symbol: 'B°', name: 'B diminished', notes: ['B', 'D', 'F'], midi: [47, 59, 62, 65], inKey: true, roman: 'vii°', relation: 'vii° in C major · spans the F–B tritone' },
    { slice: 1, symbol: 'F♯°', name: 'F♯ diminished', notes: ['F♯', 'A', 'C'], midi: [54, 57, 60, 66], inKey: false, roman: 'vii°/V', relation: 'leading-tone triad of G · spans C–F♯ tritone' },
    { slice: 2, symbol: 'C♯°', name: 'C♯ diminished', notes: ['C♯', 'E', 'G'], midi: [49, 55, 61, 64], inKey: false, roman: 'vii°/II', relation: 'leading-tone triad of D · spans G–C♯ tritone' },
    { slice: 3, symbol: 'G♯°', name: 'G♯ diminished', notes: ['G♯', 'B', 'D'], midi: [56, 59, 62, 68], inKey: false, roman: 'vii°/vi', relation: 'leading-tone triad of A · spans D–G♯ tritone' },
    { slice: 4, symbol: 'D♯°', name: 'D♯ diminished', notes: ['D♯', 'F♯', 'A'], midi: [51, 57, 63, 66], inKey: false, roman: 'vii°/iii', relation: 'leading-tone triad of E · spans A–D♯ tritone' },
    { slice: 5, symbol: 'A♯°', name: 'A♯ diminished', notes: ['A♯', 'C♯', 'E'], midi: [46, 58, 61, 64], inKey: false, roman: 'vii°/VII', relation: 'leading-tone triad of B · spans E–A♯ tritone' },
    { slice: 6, symbol: 'F°', name: 'F diminished', notes: ['F', 'A♭', 'C♭'], midi: [53, 56, 59, 65], inKey: false, roman: 'vii°/G♭', relation: 'leading-tone triad of G♭ · spans B–F tritone' },
    { slice: 7, symbol: 'C°', name: 'C diminished', notes: ['C', 'E♭', 'G♭'], midi: [48, 60, 63, 66], inKey: false, roman: 'vii°/D♭', relation: 'leading-tone triad of D♭ · spans C–G♭ tritone' },
    { slice: 8, symbol: 'G°', name: 'G diminished', notes: ['G', 'B♭', 'D♭'], midi: [55, 58, 61, 67], inKey: false, roman: 'vii°/A♭', relation: 'leading-tone triad of A♭ · spans G–D♭ tritone' },
    { slice: 9, symbol: 'D°', name: 'D diminished', notes: ['D', 'F', 'A♭'], midi: [50, 56, 62, 65], inKey: false, roman: 'vii°/E♭', relation: 'leading-tone triad of E♭ · spans D–A♭ tritone' },
    { slice: 10, symbol: 'A°', name: 'A diminished', notes: ['A', 'C', 'E♭'], midi: [45, 57, 60, 63], inKey: false, roman: 'vii°/B♭', relation: 'leading-tone triad of B♭ · spans A–E♭ tritone' },
    { slice: 11, symbol: 'E°', name: 'E diminished', notes: ['E', 'G', 'B♭'], midi: [52, 58, 64, 67], inKey: false, roman: 'vii°/IV', relation: 'leading-tone triad of F · spans E–B♭ tritone' },
  ];

  function normalizePlace(place) {
    return ((place % 12) + 12) % 12;
  }

  function pitchClassToPlace(pc) {
    return ((((pc % 12) + 12) % 12) * 7) % 12;
  }

  function placeToPitchClass(place) {
    return (normalizePlace(place) * 7) % 12;
  }

  // 12-TET equal temperament (Call 7 settled by Morgan), A4 = 440 Hz.
  function midiToFreq(midi) {
    return CONCERT_A4_HZ * Math.pow(2, (midi - 69) / 12);
  }

  function buildChordRecord(spec, ring, rootOffset) {
    const rootPlace = normalizePlace(spec.slice + rootOffset);
    const rootInfo = PLACES[rootPlace];
    return Object.freeze({
      id: `${ring}-${spec.slice}`,
      ring,
      slice: spec.slice,
      hour: PLACES[spec.slice].hour,
      rootPlace,
      pitchClass: rootInfo.pitchClass,
      symbol: spec.symbol,
      subSymbol: spec.subSymbol || '',
      name: spec.name,
      quality: ring === 'major' ? 'major' : ring === 'minor' ? 'minor' : 'diminished',
      inKey: Boolean(spec.inKey),
      isHome: Boolean(spec.isHome),
      roman: spec.roman,
      notes: Object.freeze(spec.notes.slice()),
      midi: Object.freeze(spec.midi.slice()),
      relation: spec.relation,
      fillLit: rootInfo.hue,
      fillDim: rootInfo.dimFill,
      inkLit: '#1e1916',
      inkDim: ring === 'dim' ? '#8f8880' : '#cdc7be',
    });
  }

  const CHORDS = Object.freeze([
    ...MAJOR_SPECS.map((s) => buildChordRecord(s, 'major', 0)),
    ...MINOR_SPECS.map((s) => buildChordRecord(s, 'minor', 3)),
    ...DIM_SPECS.map((s) => buildChordRecord(s, 'dim', 5)),
  ]);

  const CHORD_BY_ID = new Map(CHORDS.map((c) => [c.id, c]));

  // The seven diatonic chords of C major in canonical circle-of-fifths order.
  const KEY_C_CHORD_IDS = Object.freeze([
    'major-11', // F  (IV)
    'major-0',  // C  (I, home)
    'major-1',  // G  (V)
    'minor-11', // Dm (ii)
    'minor-0',  // Am (vi)
    'minor-1',  // Em (iii)
    'dim-0',    // B° (vii°)
  ]);

  function getPlace(place) {
    return PLACES[normalizePlace(place)];
  }

  function getChord(id) {
    return CHORD_BY_ID.get(id) || null;
  }

  function getKeyCChords() {
    return KEY_C_CHORD_IDS.map((id) => CHORD_BY_ID.get(id));
  }

  // Unique outer clock places sounded by a MIDI chord, root first.
  function midiToPolygonPlaces(midiNotes) {
    const seen = new Set();
    const result = [];
    for (const m of midiNotes) {
      const p = pitchClassToPlace(m % 12);
      if (!seen.has(p)) {
        seen.add(p);
        result.push(p);
      }
    }
    return result;
  }

  function getPolygonPlacesForChord(chordOrId) {
    const chord = typeof chordOrId === 'string' ? getChord(chordOrId) : chordOrId;
    if (!chord) return [];
    return midiToPolygonPlaces(chord.midi);
  }

  // Returns pairs [a, b] of sounding places sitting 6 places (180° / tritone) apart.
  function findTritonePairs(places) {
    const pairs = [];
    for (let i = 0; i < places.length; i++) {
      for (let j = i + 1; j < places.length; j++) {
        if (Math.abs(places[i] - places[j]) === 6) {
          pairs.push([places[i], places[j]]);
        }
      }
    }
    return pairs;
  }

  // Center angle in degrees for a place/slice on the clock dial (-90° = 12 o'clock).
  function placeToAngleDeg(place) {
    return normalizePlace(place) * 30 - 90;
  }

  function placeToPoint(place, radius) {
    const rad = (placeToAngleDeg(place) * Math.PI) / 180;
    return {
      x: radius * Math.cos(rad),
      y: radius * Math.sin(rad),
    };
  }

  return {
    CONCERT_A4_HZ,
    HOME_PLACE,
    FIVE_WORDS,
    FAN_C_MAJOR,
    PLACES,
    CHORDS,
    KEY_C_CHORD_IDS,
    normalizePlace,
    pitchClassToPlace,
    placeToPitchClass,
    midiToFreq,
    getPlace,
    getChord,
    getKeyCChords,
    midiToPolygonPlaces,
    getPolygonPlacesForChord,
    findTritonePairs,
    placeToAngleDeg,
    placeToPoint,
  };
});
