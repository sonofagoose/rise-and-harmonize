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

  // C major lit fan: places 11 through 5 clockwise (F, C, G, Dm, Am, Em, B°).
  const FAN_C_MAJOR = Object.freeze([11, 0, 1, 2, 3, 4, 5]);

  // Twelve places clockwise by fifths (Call 8 recommendation).
  // Colours adapt the warm palette from art/time-is-a-chord.png, grouping
  // 3 majors (11, 0, 1), 3 minors (2, 3, 4), and 1 diminished (5).
  const PLACES = Object.freeze([
    Object.freeze({
      place: 0,
      hour: 12,
      note: 'C',
      pitchClass: 0,
      inFan: true,
      isHome: true,
      chordSymbol: 'C',
      chordName: 'C major',
      quality: 'major',
      roman: 'I',
      notes: Object.freeze(['C', 'E', 'G']),
      midi: Object.freeze([48, 60, 64, 67]),
      relation: 'I in C major · home',
      fill: '#f4945e',
      ink: '#221c18',
    }),
    Object.freeze({
      place: 1,
      hour: 1,
      note: 'G',
      pitchClass: 7,
      inFan: true,
      isHome: false,
      chordSymbol: 'G',
      chordName: 'G major',
      quality: 'major',
      roman: 'V',
      notes: Object.freeze(['G', 'B', 'D']),
      midi: Object.freeze([55, 59, 62, 67]),
      relation: 'V in C major · dominant, one fifth clockwise of home',
      fill: '#f3cb55',
      ink: '#221c18',
    }),
    Object.freeze({
      place: 2,
      hour: 2,
      note: 'D',
      pitchClass: 2,
      inFan: true,
      isHome: false,
      chordSymbol: 'Dm',
      chordName: 'D minor',
      quality: 'minor',
      roman: 'ii',
      notes: Object.freeze(['D', 'F', 'A']),
      midi: Object.freeze([50, 57, 62, 65]),
      relation: 'ii in C major · relative minor of F',
      fill: '#f4dc8c',
      ink: '#221c18',
    }),
    Object.freeze({
      place: 3,
      hour: 3,
      note: 'A',
      pitchClass: 9,
      inFan: true,
      isHome: false,
      chordSymbol: 'Am',
      chordName: 'A minor',
      quality: 'minor',
      roman: 'vi',
      notes: Object.freeze(['A', 'C', 'E']),
      midi: Object.freeze([45, 57, 60, 64]),
      relation: 'vi in C major · relative minor of C',
      fill: '#f4e6b4',
      ink: '#221c18',
    }),
    Object.freeze({
      place: 4,
      hour: 4,
      note: 'E',
      pitchClass: 4,
      inFan: true,
      isHome: false,
      chordSymbol: 'Em',
      chordName: 'E minor',
      quality: 'minor',
      roman: 'iii',
      notes: Object.freeze(['E', 'G', 'B']),
      midi: Object.freeze([52, 59, 64, 67]),
      relation: 'iii in C major · relative minor of G',
      fill: '#f6eed2',
      ink: '#221c18',
    }),
    Object.freeze({
      place: 5,
      hour: 5,
      note: 'B',
      pitchClass: 11,
      inFan: true,
      isHome: false,
      chordSymbol: 'B°',
      chordName: 'B diminished',
      quality: 'diminished',
      roman: 'vii°',
      notes: Object.freeze(['B', 'D', 'F']),
      midi: Object.freeze([47, 59, 62, 65]),
      relation: 'vii° in C major · spans the F–B tritone',
      fill: '#faf5e6',
      ink: '#221c18',
    }),
    Object.freeze({
      place: 6,
      hour: 6,
      note: 'F♯',
      pitchClass: 6,
      inFan: false,
      isHome: false,
      chordSymbol: 'F♯',
      chordName: 'F♯ major',
      quality: 'major',
      roman: '♯IV',
      notes: Object.freeze(['F♯', 'A♯', 'C♯']),
      midi: Object.freeze([54, 58, 61, 66]),
      relation: 'outside the C fan · tritone across from home',
      fill: '#2a2927',
      ink: '#7f7a73',
    }),
    Object.freeze({
      place: 7,
      hour: 7,
      note: 'D♭',
      pitchClass: 1,
      inFan: false,
      isHome: false,
      chordSymbol: 'D♭',
      chordName: 'D♭ major',
      quality: 'major',
      roman: '♭II',
      notes: Object.freeze(['D♭', 'F', 'A♭']),
      midi: Object.freeze([49, 56, 61, 65]),
      relation: 'outside the C fan · tritone across from G',
      fill: '#2a2927',
      ink: '#7f7a73',
    }),
    Object.freeze({
      place: 8,
      hour: 8,
      note: 'A♭',
      pitchClass: 8,
      inFan: false,
      isHome: false,
      chordSymbol: 'A♭',
      chordName: 'A♭ major',
      quality: 'major',
      roman: '♭VI',
      notes: Object.freeze(['A♭', 'C', 'E♭']),
      midi: Object.freeze([56, 60, 63, 68]),
      relation: 'outside the C fan · flat sixth from home',
      fill: '#2a2927',
      ink: '#7f7a73',
    }),
    Object.freeze({
      place: 9,
      hour: 9,
      note: 'E♭',
      pitchClass: 3,
      inFan: false,
      isHome: false,
      chordSymbol: 'E♭',
      chordName: 'E♭ major',
      quality: 'major',
      roman: '♭III',
      notes: Object.freeze(['E♭', 'G', 'B♭']),
      midi: Object.freeze([51, 58, 63, 67]),
      relation: 'outside the C fan · minor third mirror of E',
      fill: '#2a2927',
      ink: '#7f7a73',
    }),
    Object.freeze({
      place: 10,
      hour: 10,
      note: 'B♭',
      pitchClass: 10,
      inFan: false,
      isHome: false,
      chordSymbol: 'B♭',
      chordName: 'B♭ major',
      quality: 'major',
      roman: '♭VII',
      notes: Object.freeze(['B♭', 'D', 'F']),
      midi: Object.freeze([46, 58, 62, 65]),
      relation: 'outside the C fan · flat seventh from home',
      fill: '#2a2927',
      ink: '#7f7a73',
    }),
    Object.freeze({
      place: 11,
      hour: 11,
      note: 'F',
      pitchClass: 5,
      inFan: true,
      isHome: false,
      chordSymbol: 'F',
      chordName: 'F major',
      quality: 'major',
      roman: 'IV',
      notes: Object.freeze(['F', 'A', 'C']),
      midi: Object.freeze([53, 57, 60, 65]),
      relation: 'IV in C major · subdominant, one fifth before home',
      fill: '#f07a80',
      ink: '#221c18',
    }),
  ]);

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

  function getPlace(place) {
    return PLACES[normalizePlace(place)];
  }

  function getFanPlaces() {
    return FAN_C_MAJOR.map((p) => PLACES[p]);
  }

  // Unique dial places sounded by a MIDI chord, ordered with root first.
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

  function getPolygonPlacesForPlace(place) {
    return midiToPolygonPlaces(getPlace(place).midi);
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

  // Center angle in degrees for a place on the clock dial (-90° = 12 o'clock).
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
    normalizePlace,
    pitchClassToPlace,
    placeToPitchClass,
    midiToFreq,
    getPlace,
    getFanPlaces,
    midiToPolygonPlaces,
    getPolygonPlacesForPlace,
    findTritonePairs,
    placeToAngleDeg,
    placeToPoint,
  };
});
