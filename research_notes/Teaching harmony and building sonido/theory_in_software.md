# Music theory in software: the state of the art, and where sonido-theory stands

Notes for the report writer, written 2026-12-09 and 2026-12-10. How to read them:

- Registry figures (versions, dates, licences, downloads) were read from the registries' own APIs on
  2026-12-09.
- Local code was read from the sonido checkout on this machine, read-only. Local paths are relative
  to that checkout's root. Nothing was built or run there.
- "Computed" means worked out in this session with exact fractions; it is arithmetic, not a source's
  claim.
- "From search summaries" means the page itself was not opened: the claim rests on a search tool's
  summary of it and is weaker than a claim from a page that was read.
- "Not checked" means what it says. Items "from memory" come from the researcher's training, were
  not verified, and appear only in the Gaps lists.
- The research ran to a fixed budget of page reads. The order of priority was: the local crate
  against the leading libraries; voice leading; tuning; how libraries represent function;
  interchange and bindings. Rhythm, corpora, notation systems and several named libraries got the
  least.

## 1. What do the leading libraries provide, and how are they designed?

### Takeaway

Two libraries are built on at scale, music21 in Python and Tonal in JavaScript, and both model pitch
as a spelled name with equal temperament at A4 = 440 Hz underneath. Tuning libraries (tune, the
Scala formats, MTS-ESP) are a separate family with no chords, keys or voice leading; no library read
here joins exact just-intonation ratios to keys, function and voice leading in one data model.

### Cited Findings

Versions, maintenance, licences and use:

- music21 is at 10.5.2, uploaded 2026-10-28; first PyPI release 2010-05-07; licence BSD-3-Clause;
  needs Python 3.11 or later; classified "Production/Stable" —
  [PyPI](https://pypi.org/pypi/music21/json)
- music21 had 1,252,008 downloads in the last month. Download counts include automated installs (CI,
  mirrors), so they are a rough measure of use only —
  [pypistats](https://pypistats.org/api/packages/music21/recent)
- music21's online reference already describes changes "new in v11" while PyPI's latest release is
  10.5.2; whether version 11 is released was not checked — [music21 pitch
  reference](https://www.music21.org/music21docs/moduleReference/modulePitch.html),
  [PyPI](https://pypi.org/pypi/music21/json)
- mingus is at 0.6.1, uploaded 2020-12-31, with no release since; licence GPLv3; 3,141 downloads in
  the last month — [PyPI](https://pypi.org/pypi/mingus/json),
  [pypistats](https://pypistats.org/api/packages/mingus/recent)
- pychord is at 1.5.0, uploaded 2026-12-02; licence MIT; 5,583 downloads in the last month —
  [PyPI](https://pypi.org/pypi/pychord/json),
  [pypistats](https://pypistats.org/api/packages/pychord/recent)
- partitura is at 1.9.1, uploaded 2026-12-07; licence Apache 2.0; 27,845 downloads in the last month
  — [PyPI](https://pypi.org/pypi/partitura/json),
  [pypistats](https://pypistats.org/api/packages/partitura/recent)
- Abjad is at 3.31, uploaded 2025-10-31; its PyPI metadata disagrees with itself about the licence
  (the licence field says MIT, the classifier says GPL); 4,475 downloads in the last month —
  [PyPI](https://pypi.org/pypi/abjad/json),
  [pypistats](https://pypistats.org/api/packages/abjad/recent)
- For scale, on PyPI in the same month: mido (MIDI I/O) 1,824,233; pretty_midi 859,139; pytuning
  240; xenharmlib 103; musicpy 1,285 — [pypistats](https://pypistats.org/api/packages/mido/recent)
- Tonal (npm `tonal`) is at 6.19.1, published 2026-12-01; first published 2015-08-11; licence MIT;
  111 versions. It bundles 26 `@tonaljs/*` packages: key, core, midi, mode, note, time, array,
  chart, chord, pcset, range, scale, pattern, voicing, interval, chord-type, collection, scale-type,
  progression, abc-notation, roman-numeral, voice-leading, duration-value, rhythm-pattern,
  time-signature, voicing-dictionary — [npm registry](https://registry.npmjs.org/tonal)
- npm downloads, 2026-11-09 to 2026-12-08: `tonal` 107,302; `@tonaljs/tonal` 118,867;
  `@tonaljs/chord` 354,166; `@tonaljs/roman-numeral` 205,456; `@tonaljs/voicing` 88,401;
  `@tonaljs/voice-leading` 86,535 — [npm downloads
  API](https://api.npmjs.org/downloads/point/last-month/tonal)
- teoria is at 2.5.0, published 2017-07-02, with no release since; licence MIT; 2,816 downloads in
  the same month — [npm registry](https://registry.npmjs.org/teoria), [npm downloads
  API](https://api.npmjs.org/downloads/point/last-month/teoria)
- Other JavaScript packages, same month: tone (Tone.js, synthesis) 1,651,698; chord-symbol (a
  chord-symbol parser, 4.0.0, 2023-02-14, MIT) 22,182; xen-dev-utils (0.16.0, 2026-08-03, MIT,
  "Utility functions used by the Scale Workshop ecosystem") 2,409; sonic-weave (0.14.1, 2026-04-28,
  MIT, a "DSL for manipulating musical frequencies, ratios and equal temperaments") 841;
  scribbletune 3,953; sharp11 (2.0.2, 2017, BSD-2-Clause) 248 — [npm
  registry](https://registry.npmjs.org/sonic-weave), [npm downloads
  API](https://api.npmjs.org/downloads/point/last-month/tone)

Rust crates (crates.io API, read 2026-12-09; "recent" is crates.io's 90-day count):

| Crate | Version, last update | Licence | Downloads: all, recent | What it says it is |
|---|---|---|---|---|
| rust-music-theory | 0.4.0, 2026-07-12 | MIT | 22,519; 1,456 | "procedurally implements music theory notions like Scale, Chord, Interval, Note" |
| kord | 0.8.1, 2026-07-14 | MIT | 24,342; 180 | "A tool to easily explore music theory principles" |
| tune | 0.37.0, 2026-10-26 | MIT | 52,065; 548 | "Explore musical tunings and create synthesizer tuning files for microtonal scales" |
| chordparser | 4.0.4, 2026-01-04 | MIT | 30,974; 4,783 | "parser library to generate Jazz/Pop/Rock chords from string inputs" |
| music21 (and music21-rs 0.16.0) | 0.22.0, 2026-11-22 | AGPL-3.0-only | 575; 575 | "A Rust port of music21" |
| acorde-core, acorde-analysis | 3.1.0, 2026-12-06 | MIT OR Apache-2.0 | 4,849; 3,520 | "Platform-agnostic music score model and command engine" |
| staff | 0.11.0, 2023-09-18 | MIT | 19,623; 147 | "Music theory library with midi, notes, chords, scales, and more" |
| pitch_calc | 0.12.0, 2020-03-29 | Apache-2.0/MIT | 86,330; 2,634 | conversions between frequency, MIDI step and letter-octave |
| tonality | 0.1.1, 2020-05-19 | MIT OR Apache-2.0 | 7,717; 49 | "Tonal pitch classes with enharmonic distinction" |
| rstmt, rstmt-nrt | 0.1.0, 2026-03-05 | Apache-2.0 | 6,326; 290 | "computational music theory ... topological and categorical methods"; neo-Riemannian triads |
| redact-composer-musical | 0.3.4, 2024-04-28 | MIT | 15,419; 93 | "Music theory domain models and utilities" |
| music-theory | 0.0.0, 2024-08-27 | MIT | 1,002; 1 | "music theory notions permitting no_std usage" (a 0.0.0 placeholder) |
| mts-client-rs | 0.2.0, 2026-09-14 | 0BSD | 39; 28 | "Safe Rust bindings for the ODDSound MTS-ESP microtuning client" |

— [crates.io API](https://crates.io/api/v1/crates/tune) (the same endpoint per crate name),
[crates.io search](https://crates.io/api/v1/crates?q=music-theory&per_page=25&sort=downloads)

- For scale, in Rust: fundsp (synthesis) has 306,548 downloads and midly (MIDI files) 761,802. No
  theory crate found has more than about 90,000 all-time downloads — [crates.io
  API](https://crates.io/api/v1/crates/fundsp)
- Other Rust theory crates found by keyword search, all with small use: music-theory-query
  (GPL-3.0), persichetti, resonata, mumuse (GPL-3.0-only), musicbox, music-comp-mt, scaleless_music
  ("precise harmonies, without the limitations of any musical scale", 2016), johnston-cli ("A
  utility for exploring just intonation", 2021), weresocool (GPL-3.0, a microtonal composition
  language, 2023), temperaments, surge-tuning (GPL-3.0), retune-for-all, ternary-temperament —
  [crates.io search](https://crates.io/api/v1/crates?q=just+intonation&per_page=25&sort=downloads)

Tonal's data model and scope:

- A note is a name in a string. `Note.get("C4")` returns name, pitch class, letter, step (0 to 6),
  accidentals, alteration number, octave, chroma (0 to 11), height, MIDI number and frequency in
  hertz; `Note.freq("A4")` is 440; `Note.enharmonic("C#")` is "Db"; `Note.fromMidi(61)` is "Db4" and
  `Note.fromMidiSharps(61)` is "C#4" — [Tonal note
  README](https://github.com/tonaljs/tonal/blob/main/packages/note/README.md)
- `Key.majorKey("C")` returns, per degree: grades (I to VII), intervals, scale, triads, seventh
  chords ("Cmaj7", "Dm7", "Em7", "Fmaj7", "G7", "Am7", "Bm7b5"), `chordsHarmonicFunction` ("T",
  "SD", "T", "SD", "D", "T", "D"), `chordScales` (the mode on each degree), `secondaryDominants`
  ("", "A7", "B7", "C7", "D7", "E7", ""), `secondaryDominantSupertonics` (the ii of each ii-V),
  `substituteDominants` (tritone substitutes: "Eb7", "F7", "Gb7", "Ab7", "Bb7") and
  `substituteDominantSupertonics`; it also gives the key signature and relative minor — [Tonal key
  README](https://github.com/tonaljs/tonal/blob/main/packages/key/README.md)
- `Key.minorKey("C")` gives the same fields three times over, for the natural, harmonic and melodic
  minor, with chords such as "CmMaj7", "Eb+maj7", "Bo7" and chord scales such as "G phrygian
  dominant" and "B altered". "The chords are the ones used in each key, so they follow jazz
  practice." — [Tonal key README](https://github.com/tonaljs/tonal/blob/main/packages/key/README.md)
- `RomanNumeral.get("bVIIMaj7")` returns the numeral, its interval from the tonic ("7m"),
  accidental, chord type, step, alteration and whether it is major. Applied chords are parsed
  (`V7/V` has `of: "V"` and interval "2M") and can nest (`V/V/V`) — [Tonal roman-numeral
  README](https://github.com/tonaljs/tonal/blob/main/packages/roman-numeral/README.md)
- Tonal's voicing and voice-leading packages are described in section 3.

music21's data model and scope:

- A `Pitch` is a step, an accidental, an octave and an optional microtone in cents; `ps` is a float
  where "60.0 is C4, middle C". "Two Pitches are equal if they represent the same pitch and are
  spelled the same (enharmonics do not count)." "Accidentals up to quadruple-sharp and
  quadruple-flat are allowed." It has `getEnharmonic`, `getHigherEnharmonic`, `simplifyEnharmonic`,
  `isEnharmonic` and `simplifyMultipleEnharmonics` (a greedy choice of spellings for a list of
  pitches, optionally with a key) — [music21 pitch
  reference](https://www.music21.org/music21docs/moduleReference/modulePitch.html)
- Frequency is "computed based on A440Hz and equal temperament" unless overridden; the reference
  notes that `freq440` equals `frequency` because no other temperament objects exist yet. Harmonics
  are arithmetic on pitches (`getHarmonic(n)`, `harmonicFromFundamental`: "G4 is the third harmonic
  of C3, albeit 2 cents flatter than the true 3rd harmonic"), not a tuning system — [music21 pitch
  reference](https://www.music21.org/music21docs/moduleReference/modulePitch.html)
- Its Roman numerals and voice-leading module are described in sections 3 and 4.
- music21's modules, as listed by the Rust port that reproduces them: `pitch`, `interval`, `chord`,
  `chord.tables`, `note`, `duration`, `key`, `scale`, `scale.scala`, `roman`, `harmony`, `serial`,
  `sieve`, `meter`, `beam`, `tie`, `tempo`, `voiceLeading`, `analysis.discrete`,
  `analysis.enharmonics`, `analysis.harmonicFunction`, `analysis.neoRiemannian`,
  `analysis.transposition`, and ten `figuredBass` modules including a realiser — [music21-rs
  README](https://github.com/float3/music21-rs)

The Rust crates:

- rust-music-theory models a `Note` as a pitch (letter and accidental) and an octave, with
  `Scale::new(ScaleType, tonic, octave, Mode, Direction)` and `Chord::new(root, quality, number)`.
  Its master branch (called 0.5 in the README, while crates.io serves 0.4.0) adds a lead-sheet chord
  parser ("Cmaj9#11/G", "C7(b9,#11)", "C7alt", slash basses) that "preserves generic note spelling",
  all seven modes of the harmonic and melodic minor, and MIDI export and playback behind a feature.
  It returns notes in `Vec`s — [rust-music-theory
  README](https://github.com/ozankasikci/rust-music-theory)
- kord is "a music theory binary and library for Rust / JS (via WASM)", with an npm package
  (`kordweb`) and a WASI build. It parses chord symbols ("Bb7#9#11"), names each chord's scale and
  mode, spells with double flats where needed, guesses chords from notes, and can guess notes from
  audio — [kord README](https://github.com/twitchax/kord)
- tune is a tuning library: pitch and ratio conversions, Scala `.scl` and `.kbm` import and export,
  MIDI Tuning Standard messages (single note tuning change, scale/octave tuning), live retuning by
  MTS, channel fine tuning or pitch bend, MOS scales and isomorphic layouts, patent vals and
  tempered-out commas. Its modules are `key`, `layout`, `math`, `midi`, `mts`, `note`, `pergen`,
  `pitch`, `scala`, `temperament`, `tuner`, `tuning`. It has no chords, tonal keys, Roman numerals
  or voice leading — [tune README](https://github.com/Woyten/tune)
- tune's `Ratio` is a "Struct representing the relative distance between two Pitches". Its fields
  are private; its constructors and readouts are floating point (`from_float`, `from_cents`,
  `from_semitones`, `from_octaves`, `as_float`, `as_cents`); `nearest_fraction(odd_limit)`
  approximates it by a fraction with a deviation (a minor seventh at odd limit 9 gives 16/9, about
  3.91 cents off). Nothing in its documentation shows exact integer ratios or prime exponents being
  stored — [docs.rs: tune Ratio](https://docs.rs/tune/latest/tune/pitch/struct.Ratio.html)
- The Rust `music21` crate (repository music21-rs) describes itself as "a rust port of the analysis
  half of music21: pitches, intervals, chords, keys, scales, roman numerals, chord symbols, figured
  bass and its realization, durations, meters, ... tone rows, sieves, tempo marks and voice
  leading", which "keeps music21's data model and answers". Its README claims 92% of the public
  methods of the ported classes, 9,185 of music21's doctests passing across 40 modules, MusicXML
  export equal byte for byte on 41 corpus scores, readers for ABC, MIDI, TinyNotation, Humdrum, MEI,
  RomanText, the DCML tables and the de Clercq-Temperley format, a Python package from the same
  code, and optional `serde`, `musicxml` and `scala-archive` features. These are the project's own
  claims and were not checked. It compares speed "against music21 11", which PyPI does not yet list.
  Licence AGPL-3.0-only — [music21-rs README](https://github.com/float3/music21-rs), [crates.io
  API](https://crates.io/api/v1/crates/music21)
- acorde is "platform-neutral Rust and WebAssembly score infrastructure": a serialisable score model
  with undoable edits, MusicXML and MIDI I/O (optional ABC, MEI, MuseScore, Guitar Pro, Humdrum
  kern), layout, SVG rendering, "deterministic explainable harmony and SATB analysis", and
  JavaScript bindings. It is a score engine more than a theory library — [acorde
  README](https://github.com/kent-tokyo/acorde)
- chordparser parses pop, rock and jazz chord symbols, returns root, bass, intervals and semitones,
  serialises to JSON, gives MIDI codes, and has a voicing generator that "accepts a lead note to
  generate the voicings around it, which allows chaining distinct chords smoothly"; double flats and
  sharps on roots are not supported — [chordparser README](https://github.com/PauSala/chordparser)
- tonality models a tonal pitch class on "the line of fifths" so that enharmonic spellings stay
  distinct, which it says matters for notation and "when using other tunings than twelve tone equal
  temperament ... in which case notes normally considered enharmonic should actually be played at
  different pitches"; its types are "influenced by Musescore's internal library" — [tonality
  README](https://github.com/stigjb/tonality)
- rstmt warns that it "is not yet ready for production use"; its example is a neo-Riemannian `Triad`
  with a `parallel()` transformation; its feature flags include `alloc` and `std` — [rstmt
  README](https://github.com/FL03/rstmt), [crates.io API](https://crates.io/api/v1/crates/rstmt)

The Scala format and MTS-ESP:

- A Scala `.scl` file is plain text, one scale per file. "Lines beginning with an exclamation mark
  are regarded as comments." The first other line is a description, the second the number of notes,
  then one pitch per line. "If the value contains a period, it is a cents value, otherwise a ratio";
  a bare integer is a ratio ("2" is 2/1). "The first note of 1/1 or 0.0 cents is implicit and not in
  the files." Numerators and denominators "should be supported to at least" 2147483647. "Negative
  ratios are meaningless and should give a read error." "Anything after a valid pitch value should
  be ignored." — [Scala scale file format](https://www.huygens-fokker.org/scala/scl_format.html)
- The same page says the scale archive holds "over 4000 scales" and "can be freely downloaded"; it
  states no licence beyond that and carries the notice "© Manuel Op de Coul, 2001-2026". A `.kbm`
  file is "another Scala file type for mapping key/note numbers to scale degrees", described on a
  separate page that was not read — [Scala scale file
  format](https://www.huygens-fokker.org/scala/scl_format.html)
- MTS-ESP is "a simple but versatile C/C++ library for adding microtuning support to audio and MIDI
  plugins": one master plugin sets the tuning and client plugins ask it for each note's frequency,
  or its difference from twelve-tone equal temperament. "Only one master plugin may connect via
  MTS-ESP at any one time." A client should ask "as often as possible whilst a note is playing" so
  that "note frequencies can update in real-time". The client library also parses "all message
  formats defined in the MTS standard". Licence 0BSD. A master needs the `libMTS` dynamic library
  installed. A Python wrapper (mtsespy) exists — [MTS-ESP
  README](https://github.com/ODDSound/MTS-ESP)

### Inferences

- By downloads, the libraries people build on are music21 (about 1.25 million a month) and Tonal
  (its chord package alone about 354,000 a month). Everything else in theory proper is one to three
  orders of magnitude smaller, and Rust has no dominant theory crate.
- The two leaders share a pitch model: a spelled name (letter, accidentals, octave), with a MIDI
  number and an equal-tempered frequency at A4 = 440 derived from it. Spelling is kept; tuning is
  not modelled. The tuning tools are the mirror image: ratios, cents and frequencies with no
  harmony.
- The adopted libraries are permissively licensed (BSD-3-Clause, MIT, Apache-2.0). The copyleft ones
  found (mingus, music-theory-query, mumuse, weresocool, the Rust port of music21) all have small
  use. This is a correlation and not a shown cause: they are also older, newer or narrower.
- Chord-symbol parsing is the most duplicated feature (Tonal, pychord, chord-symbol, chordparser,
  kord, rust-music-theory). Exact tuning joined to harmony is the least.
- Tonal has moved well past a chord dictionary: by late 2026 it has function labels, secondary and
  substitute dominants, three minor forms, and an exact voice-leading search over a progression. It
  is the nearest thing to the harmony half of what a teaching product needs, in equal temperament
  and in JavaScript.

### Gaps

- Not checked in this session; from memory only, so unverified: Euterpea and the Haskell School of
  Music (pitch as pitch class and octave with enharmonic constructors, durations as rationals, music
  as an algebraic type); Humdrum (kern spelled pitch, base-40 arithmetic, `**harm` and `**deg`
  spines); teoria's internals; Sonic Pi's `chord`, `scale`, `chord_degree` and `use_tuning` (equal,
  just, Pythagorean, meantone); Overtone's `overtone.music.pitch`; SuperCollider's `Scale` and
  `Tuning` classes; bach for Max (lllls, rational durations, spelled pitches); OpenMusic (midicents,
  rhythm trees).
- Abjad's licence is inconsistent in its own metadata; the repository's licence file was not
  checked.
- partitura, pychord and mingus were checked only for version, licence and use, not for their data
  models.
- The test suites of music21 and Tonal were not measured.
- Whether any library has Lendvai's axis system was not checked.

## 2. Tuning in practice: just intonation, drift, adaptive tuning, notation and transport, and what listeners prefer

### Takeaway

Pure chords chained by common tones drift (one I-vi-ii-V-I ends a syntonic comma, 21.5 cents, low),
and software answers in one of four ways: fix the scale, retune from a moving centre, pull slowly
back to a reference, or solve a tempered compromise. The small performance studies read here found
trained players and singers close to equal temperament and not drifting as strict just intonation
predicts; evidence on what listeners prefer is mixed and was not read first-hand.

### Cited Findings

Arithmetic (computed in this session):

- I-vi-ii-V-I in C with every common tone held exactly: C major is 1, 5/4, 3/2. A minor keeps C and
  E, so A is 5/3. D minor keeps A, so D is 10/9 and F is 4/3. G major keeps D, so G is 40/27, a
  comma under 3/2. C major keeps G, so C is 80/81. One cycle ends 21.506 cents low.
- The syntonic comma is 81/80, 21.506 cents; the Pythagorean comma is 531441/524288, 23.460 cents;
  their difference, the schisma, is 32805/32768, 1.954 cents; the septimal comma 64/63 is 27.264
  cents.
- If D is kept at 9/8 instead, the fifth from D up to A at 5/3 is 40/27, 680.449 cents, 21.5 cents
  narrow of pure.
- Twelve-tone equal temperament maps the primes 2, 3, 5 and 7 to 12, 19, 28 and 34 steps; under that
  map 81/80 comes to 0 steps (-4·12 + 4·19 - 28) and so does the Pythagorean comma (-19·12 + 12·19).
- A semitone divided into 2^14 parts gives steps of 0.0061 cents; a 14-bit pitch bend over ±2
  semitones steps by 0.024 cents and over ±48 semitones by 0.586 cents.

Comma pumps:

- A comma pump is "a sequence of notes, often a chord progression, where the pitch shifts up or down
  by a comma". "Ascending by two tones and then descending by a major third shifts pitch upwards by
  81:80"; "Going around the circle of fifths with just fifths results in a pump by the Pythagorean
  comma." Study of it "dates back at least to the sixteenth century when the Italian scientist
  Giovanni Battista Benedetti composed a piece of music to illustrate syntonic comma drift"; the
  article's one citation for this is Wild and Schubert (2008). It does not give the I-vi-ii-V-I
  example, which is computed above — [Wikipedia: Comma
  pump](https://en.wikipedia.org/wiki/Comma_pump)

Adaptive just intonation:

- Stange, Wick and Hinrichsen, "Playing Music in Just Intonation: A Dynamically Adaptive Tuning
  Scheme", Computer Music Journal 42(3), 2018, pp. 47-62 (preprint arXiv 1706.04338): the method
  "continually solves a system of linear equations without making explicit decisions". It minimises
  a sum of squared deviations of every pairwise interval from its just size, weighted so that
  simpler ratios pull harder (a spring or resistor-network picture); where a chord cannot be tuned
  exactly the answer is a tempered compromise — [arXiv 1706.04338](https://arxiv.org/abs/1706.04338)
- The same scheme tunes across time by keeping recently played keys in a decaying memory (about 3
  seconds) that adds terms to the same sum, and it handles drift by slowly shifting all sounding
  pitches so that their average approaches a reference set from 440 Hz, plus a weak coupling to that
  reference. The paper says pitch drift "meanders in positive and negative direction, depending on
  the actual harmonic progression" — [arXiv 1706.04338](https://arxiv.org/abs/1706.04338)
- Its interval table is five-limit, with 7/4 offered as an alternative minor seventh. Its software,
  "Just Intonation" (C++ and Qt, desktop and mobile, open source), retunes an external MIDI device
  by spreading notes over 15 channels with a pitch bend on each, so it is limited to 15 voices; the
  paper names MIDI Polyphonic Expression as a later fix — [arXiv
  1706.04338](https://arxiv.org/abs/1706.04338)
- It reports no listening test: "A systematic evaluation of the tuning method is beyond the scope of
  this article" — [arXiv 1706.04338](https://arxiv.org/abs/1706.04338)
- The same paper's account of earlier systems: Groven's 1936 organ with three sets of pipes a
  syntonic comma apart; the Justonic Pitch Palette, where the player changes the keynote by hand;
  Mutabor, which detects the chord's root and tunes pure fifths, fourths and thirds, which "leads to
  audible frequency shifts between subsequent chords"; Hermode Tuning, which tunes to just ratios
  and adjusts the global pitch to stay close to equal temperament; Sethares' approach, which changes
  the partials of the sound to fit the scale; and John de Laubenfels' unpublished spring model of
  2000, which the paper credits as the origin of its method — [arXiv
  1706.04338](https://arxiv.org/abs/1706.04338)
- Hermode Tuning in Logic Pro is a project tuning setting with modes (Classic, "3/5-all", pure
  fifths and thirds; Pop/Jazz, "3/5/7-all", which also changes sevenths) and a Depth from 0% to
  100%. Apple's guide says it keeps compatibility with twelve notes to the octave while making up to
  50 finely graded frequencies available per note. From search summaries of Apple's guides; the
  pages were not opened — [Logic Pro User
  Guide](https://support.apple.com/guide/logicpro/lgcp452f2693/mac), [Logic Pro 9
  manual](https://help.apple.com/logicpro/mac/9.1.6/en/logicpro/usermanual/chapter_43_section_6.html)
- Pivotuner (Volkov; a VST3 and AU MIDI effect; paper arXiv 2306.03873, 2023) tunes each chord's
  notes as pure intervals from a pivot note, the "key". When the key moves, the other notes retune
  round it, a "microtonal modulation". The user can lock the key or lock the pitch centre, choose
  the intervals used, and blend between equal temperament and pure tuning. MTS-ESP and MIDI 2.0
  support were listed as plans, not as shipped. From search summaries of the paper and the MIDI
  Association's pages; not opened — [arXiv 2306.03873](https://arxiv.org/abs/2306.03873), [MIDI
  Association](https://midi.org/innovation-award/pivotuner)

Transport of tuning to a synth:

- MTS-ESP and the Scala formats are described in section 1.
- The MIDI 2.0 protocol specification has a per-note pitch bend message and per-note controllers,
  registered and assignable; a registered controller sets the sensitivity of per-note pitch bend. In
  MPE the per-note bend defaults to ±48 semitones and the master bend to ±2. From search summaries
  of the specification's contents and of MIDI Association forum posts; the specification text was
  not read — [MIDI 2.0 protocol specification (AMEI
  copy)](https://amei.or.jp/midistandardcommittee/MIDI2.0/MIDI2.0-DOCS/M2-104-UM_v1-0_UMP_and_MIDI_2-0_Protocol_Specification.pdf),
  [MIDI Association
  forum](https://midi.org/community/midi-specifications/midi-2-per-note-pitch-bend-range)
- tune exports tunings as MIDI Tuning Standard messages (single note tuning change; scale/octave
  tuning in one-byte and two-byte forms), as channel fine tuning, or as pitch bend, and can retune
  live — [tune README](https://github.com/Woyten/tune)

What players and singers do:

- Kopiez, "Intonation of Harmonic Intervals: Adaptability of Expert Musicians to Equal Temperament
  and Just Intonation", Music Perception 20(4), 2003, pp. 383-410: two professional trumpet players
  played the missing upper voice of a four-part example against the other three parts, heard in
  adaptive five-limit just intonation or in equal temperament. Mean deviation was 4.9 cents (SD 6.5)
  in the equal-tempered condition and 6.7 cents (SD 8.1) in the just condition; the analysis of
  variance found no significant difference between the systems; Kopiez read the pattern as players
  staying with equal temperament from long practice. It measured what two players did, not what
  anyone prefers to hear. From the abstract as given in search summaries; the paper was not read
  (the author's site refused the connection twice) — [Semantic Scholar
  record](https://www.semanticscholar.org/paper/Intonation-of-Harmonic-Intervals:-Adaptability-of-Kopiez/3f9d74e1e08ed70ac35119963d9fe999bc4f79b1),
  [DOI](https://doi.org/10.1525/mp.2003.20.4.383)
- Devaney, Mandel and Fujinaga, ISMIR 2012 (paper read): four three-part vocal ensembles (one
  semi-professional pilot group and three professional groups) sang a progression by Benedetti built
  so that tuning justly to the sustained note would raise the pitch a syntonic comma (21.5 cents)
  with each two-bar seed, 86 cents over its four repetitions (the paper also says 88). Measured: "a
  slight drift upwards of 8 cents in the lower voice, 10 cents in the middle voice, and 13 cents in
  the upper voice". "Overall the singers tended towards equal temperament", though ensembles
  differed. It shows what four ensembles did on one exercise; it is not a preference study, and the
  paper's main subject is its analysis toolkit — [ISMIR 2012
  paper](https://ismir2012.ismir.net/event/papers/511_ISMIR_2012.pdf)
- The same paper summarises Howard (2007): two a cappella SATB quartets "used non-equal temperament
  with a tendency towards, though not full compliance with, Just-Intonation", and Howard argued that
  in pieces with modulation, drift is needed for a choir to stay in tune. This is Devaney's summary;
  Howard's papers were not read — [ISMIR 2012
  paper](https://ismir2012.ismir.net/event/papers/511_ISMIR_2012.pdf)
- Mauch, Frieler and Dixon, "Intonation in unaccompanied singing: Accuracy, drift, and a model of
  reference pitch memory", Journal of the Acoustical Society of America, 2014: 24 singers of varying
  ability under three conditions; "neither a static intonation memory model nor a memoryless
  interval-based intonation model can account for the accuracy and drift behavior observed". From
  the abstract in search summaries; the size of the drift was not read — [QMUL
  record](https://qmro.qmul.ac.uk/xmlui/handle/123456789/6063)
- Dai and Dixon, Journal of the Acoustical Society of America, 2019 (accepted version read): five
  SATB quartets, two pieces, three listening conditions; among the findings, "a tendency to expand
  harmonic intervals (by about 8 cents between adjacent voices)". The paper is about pitch within
  notes, not about tuning systems — [accepted
  version](https://webspace.eecs.qmul.ac.uk/s.e.dixon/pub/2019/DaiDixon-JASA-Quartet-AcceptedVersion.pdf)

What listeners prefer (all from search summaries; none of these was opened):

- A 2024 study in Nature Communications, "Timbral effects on consonance disentangle psychoacoustic
  mechanisms and suggest perceptual origins for musical scales", reports that "listeners prefer
  slight deviations from exact just intonation", which it ties to beating between upper harmonics.
  Its sample and design were not read (two attempts to open it were refused) —
  [DOI](https://doi.org/10.1038/s41467-024-45812-z)
- O'Keeffe (1975), on harmonised passages in the just and equal-tempered systems: untrained and
  experienced listeners both "showed a significant preference for Just intonation". Sample size not
  read — [DOI](https://doi.org/10.2466/pms.1975.40.1.192)
- A thesis on barbershop singers reports a slight (56%) preference for just intonation over equal
  temperament, and that people could not reliably tell melodic phrases in the two tunings apart
  unless the differences were large. Not opened —
  [thesis](https://digitalcommons.ncf.edu/cgi/viewcontent.cgi?article=7132&context=theses_etds)

### Inferences

- The drift is in the ratios; better arithmetic does not remove it. A library must choose a policy
  and say it: where the comma goes, and whether a held note may move.
- The four policies, with one example each: a fixed scale with one movable note (sonido-theory,
  section 7); a moving centre that can be locked (Pivotuner); a slow pull back to a reference
  (Stange and others; Hermode, as they describe it); a tempered least-squares compromise (Stange and
  others). A library that wants to be built on should offer the policy as a named, testable choice
  and report the drift it causes or avoids, in cents and as a ratio.
- For a product in which home is held as a drone, the fixed-tonic policy fits by construction: home
  never moves, and the comma shows up as one voice shifting 21.5 cents between ii and V. Whether
  that shift is pleasant, hidden or a lesson is a question for ears. No source read here settles it.
- The evidence does not support "just is what people prefer" at any strength. Performance studies
  are small (two players; four ensembles; two quartets; 24 singers) and measure production. The one
  large listening study is reported as favouring slight departures from exact ratios, and was not
  read first-hand. The honest statement for the product is that pure chords beat less, and whether
  that sounds better on a phone speaker in the morning is a bet.
- Transport is solved in more than one way: per-note pitch bend over MPE or MIDI 2.0, MTS messages,
  or MTS-ESP between plugins. A theory library needs only to emit a frequency or a cents offset per
  note; the synth side of the local framework already takes per-note bend in semitones (section 7).

### Gaps

- Notation for extended just intonation (Helmholtz-Ellis, Sagittal, the Functional Just System) was
  not checked: the one page tried refused automated reading. From memory, unverified: all three
  write a note as its Pythagorean letter name plus a mark for each higher prime's comma (5/4 over C
  is an E lowered by 81/80; 7/4 is a B flat lowered by 64/63).
- Regular temperament theory (monzos, vals, tempered commas) was not read from a source beyond
  tune's feature list; the arithmetic above is computed.
- Sethares' adaptive tuning, Mutabor and Hermode were read only as Stange and others describe them.
  Hermode's own documents were not read.
- Howard (2007), Roberts and Mathews (1984), Vos (1986), Nordmark and Ternström (1996) and Schlemmer
  and Vitouch (2002) were not read.
- The Kopiez figures should be checked against the paper before they are quoted in anything public.

## 3. Voice leading: models, algorithms, and what a small engine should expose

### Takeaway

The best-founded small engine is Tymoczko's: measure a voice leading by how far the voices move, use
the fact that the smallest one never needs a crossing, and search exactly; at three to five voices
the search is tiny. Tonal already ships this for whole progressions in equal temperament, and
music21 only analyses voice leading that already exists, so the open ground is an engine that
explains itself (roles, tendency tones, reasons) and knows tuning.

### Cited Findings

The model:

- Tymoczko, "The Geometry of Musical Chords", Science 313 (2006), pp. 72-74, with its supplement
  (author's copy read): chords "are usually connected so that these lines (or voices) move
  independently ..., efficiently (by short distances), and without voice crossings". Size can be
  measured as the sum of the moves ("smoothness", the taxicab norm), by the Lp norms including the
  Euclidean, or by the largest move; all satisfy his "distribution constraint" — [author's
  PDF](https://dmitri.mycpanel.princeton.edu/voiceleading.pdf)
- Theorem 1 there: "Let P and Q be any two n-note multisets of pitches, and let our method of
  comparing voice leadings be a total preorder satisfying the distribution constraint. Then there
  will exist a minimal bijective voice leading from P to Q that is crossing free." — [author's
  PDF](https://dmitri.mycpanel.princeton.edu/voiceleading.pdf)
- Section 8 there: a minimal voice leading "need not be bijective": (0, 0, 4, 6) to (10, 0, 6, 6) is
  smaller than any one-to-one voice leading between {0, 4, 6} and {6, 10, 0} (checked here: 4 half
  steps against 6). Because exhaustive search over doublings "may be impractical, particularly in
  time-critical applications such as interactive computer music", he gives a dynamic-programming
  algorithm that finds a minimal voice leading between arbitrary chords in polynomial time (the
  extracted text reads "order n2m", that is, n squared times m): order each chord's notes round the
  pitch-class circle, fix the first pair, and fill a matrix in which each entry adds one pair to the
  smallest of its upper, left and upper-left neighbours — [author's
  PDF](https://dmitri.mycpanel.princeton.edu/voiceleading.pdf)
- The abstract: efficient voice leadings between structurally similar chords "exist only when chords
  are nearly symmetrical under translation, reflection, or permutation" — [author's
  PDF](https://dmitri.mycpanel.princeton.edu/voiceleading.pdf)
- Callender, Quinn and Tymoczko, "Generalized Voice-Leading Spaces", Science 320 (2008), pp.
  346-348: five equivalences (octave, permutation, transposition, inversion, cardinality, "OPTIC")
  combine to give quotient spaces of chords. From the publication record and search summaries; the
  paper was not read — [Princeton
  record](https://collaborate.princeton.edu/en/publications/generalized-voice-leading-spaces/)
- Huron, "Tone and Voice: A Derivation of the Rules of Voice-Leading from Perceptual Principles",
  Music Perception 19(1), 2001, pp. 1-64: six perceptual principles (toneness, temporal continuity,
  minimum masking, tonal fusion, pitch proximity, pitch co-modulation) "account for the majority of
  voice-leading rules", with four more that are sometimes linked to the practice; expanded in his
  book Voice Leading: The Science Behind a Musical Art (MIT Press, 2016). From the abstract and an
  encyclopaedia entry in search summaries; the paper was not read —
  [DOI](https://doi.org/10.1525/mp.2001.19.1.1), [Sage encyclopaedia
  entry](https://sk.sagepub.com/ency/edvol/embed/music-in-the-social-and-behavioral-sciences/chpt/voice-leading-rules)

Libraries:

- Tonal's `VoiceLeading.get(from, to)` returns "the smallest voice leading between two voicings ...
  its size and where each voice goes", for example `{ distance: 3, moves:
  [["C4","B3"],["E4","D4"],["G4","G4"]] }`. "Each voice goes to the voice in the same position,
  counting from the bottom"; when one voicing has fewer notes, "some of its notes are doubled, as
  few as needed". Metrics: L1 (the default, the sum of semitones), L2, and Linf (the largest move).
  `pcDistance` does the same between pitch-class sets: "The neo-Riemannian moves P (C to Cm) and L
  (C to Em) have size 1, and R (C to Am) has size 2." — [Tonal voice-leading
  README](https://github.com/tonaljs/tonal/blob/main/packages/voice-leading/README.md)
- Tonal's `VoiceLeading.path(candidates)` chooses one voicing per chord "so the total voice-leading
  distance is the smallest possible. The path is exact (dynamic programming), not greedy: an early
  choice that would force large moves later is avoided." A tie goes to the first candidate. Options:
  `metric`, `previous`, `maxLeap`, and a cost per candidate. Its stated sources are Tymoczko's A
  Geometry of Music (sections 2.5, 2.7, 2.8, 4.9) and Viterbi (1967). The older `topNoteDiff`, which
  "only looks at the top note", is deprecated since 6.10 — [Tonal voice-leading
  README](https://github.com/tonaljs/tonal/blob/main/packages/voice-leading/README.md)
- Tonal's `Voicing.get(chord, options)` builds a voicing (notes with octaves, from the bottom) with
  options for the number of voices or a range for each voice, added tensions ("available" adds "the
  tensions that suit each chord"), who plays the bass, range, a fixed top note, exact degrees, the
  previous voicing ("choose the closest"), low-interval limits, spacing (close, open, drop 2, drop
  3, drop 2 and 4, spread, block) and named templates ("rootless", "so-what").
  `Voicing.sequence(chords, options)` gives "the smoothest path through the voicings" of a
  progression, each step costing the voice-leading distance plus the voicing's own cost for register
  and spacing, "so the progression doesn't drift away from the range" — [Tonal voicing
  README](https://github.com/tonaljs/tonal/blob/main/packages/voicing/README.md)
- music21's `voiceLeading` module is for analysis: "Objects to represent unique elements in a score
  that contain special analysis routines". `VoiceLeadingQuartet` (two voices, two notes each) tests
  parallel and hidden fifths and octaves, voice crossing and overlap, contrary, oblique, similar and
  parallel motion, and `isProperResolution` (how a fourth, a tritone or a seventh resolves). In the
  part of the page read (its first 100,000 characters), nothing searches for or generates a voice
  leading between two chords — [music21 voiceLeading
  reference](https://www.music21.org/music21docs/moduleReference/moduleVoiceLeading.html)
- music21 does have a figured-bass realiser (modules `figuredBass.realizer`, `rules`, `possibility`,
  `resolution`, `segment`, `checker`), as listed by the Rust port that reproduces them; the modules
  were not read — [music21-rs README](https://github.com/float3/music21-rs)
- chordparser's voicing generator takes a lead note to chain chords smoothly — [chordparser
  README](https://github.com/PauSala/chordparser)

Rule systems and search:

- Pachet and Roy, "Musical Harmonization with Constraints: A Survey", Constraints 6(1), 2001, pp.
  7-19: surveys automatic harmonisation and "focuses on the most widely used techniques to do so:
  constraints", for tonal music. Ebcioglu's CHORAL is described in secondary sources as logical
  rules at several levels with backtracking and heuristics; the often-quoted figure of about 350
  rules was not confirmed. From search summaries — [authors'
  PDF](https://www.francoispachet.fr/wp-content/uploads/2021/01/pachet-01-Musical_Harmonization_with_Constraints.pdf)
- A 2026 preprint (one author, not peer-reviewed as far as its arXiv page shows) models
  examination-style four-part figured-bass realisation as a path through a layered graph of voicing
  states. Rules inside one chord: spelling, range, chord membership, doubling, omission, spacing,
  crossing, overlap. Rules between neighbours: melodic motion, consecutive perfect intervals,
  selected resolutions. Hard rules must hold and preference costs are minimised. "We prove that
  feasibility and minimum-cost realization are polynomial-time problems for a fixed number of
  voices", linear in the number of events. It shows a worked case where a greedy choice fails,
  reports no empirical evaluation, and says "it is not a claim that every musical judgment is
  captured by local predicates" — [arXiv 2609.19397](https://arxiv.org/abs/2609.19397)

Learned models:

- DeepBach (Hadjeres, Pachet and Nielsen, ICML 2017, PMLR 70, pp. 1362-1371) generates chorales by
  pseudo-Gibbs sampling. Its listening test had 1,272 people (261, 646 and 365 at three levels of
  musical expertise) answering "Bach or computer" on short extracts. A press report says about half
  the votes took DeepBach's harmonisations for Bach, and real Bach was judged Bach about 75% of the
  time; the per-model figures in the paper were not read. The test measures whether short extracts
  pass for Bach, not whether the voice leading is correct. From search summaries — [arXiv
  1612.01010](https://arxiv.org/abs/1612.01010),
  [PMLR](https://proceedings.mlr.press/v70/hadjeres17a.html), [MIT Technology
  Review](https://www.technologyreview.com/2016/12/14/155416/deep-learning-machine-listens-to-bach-then-writes-its-own-music-in-the-same-style/)
- Coconet (Huang, Cooijmans, Roberts, Courville and Eck, ISMIR 2017) is trained to fill in erased
  notes of Bach chorales and samples by blocked Gibbs. In the Bach Doodle built on it (2019), 53.8%
  of harmonisations were rated positive by users, and across 21.8 million harmonisations parallel
  fifths and octaves "occur on average 0.365/measure and 0.391/measure". From search summaries —
  [Magenta: Coconet](https://magenta.tensorflow.org/coconet), [arXiv
  1907.06637](https://arxiv.org/abs/1907.06637)

### Inferences

- Sizes, computed here: one-to-one pairings of 3, 4 and 5 voices number 6, 24 and 120. Ways for 4
  voices to cover 3 chord tones number 36; for 5 voices to cover 3 or 4 tones, 150 and 240. At these
  sizes an exhaustive search is exact and small. A product-sized engine needs no heuristics and no
  memory allocation; Tymoczko's algorithm matters for larger chords.
- Checked here against the local crate's rule (least total half steps over pitch classes): C major
  to A minor costs 2, to E minor 1, to C minor 1, to F major 3, to G major 3. These agree with the
  sizes Tonal documents for R, L and P.
- A learned model does not guarantee the rules (the Bach Doodle's count of parallels shows it) and
  cannot say why. A rule-and-search engine is deterministic and can. For teaching, the search engine
  is the fit.

A proposal, not a finding: what a small, deterministic, allocation-free engine could look like.

- It takes the voices as they stand now (a fixed array of up to five or so notes in their registers,
  each with its role in the old chord), the new chord (its tones with roles; which must sound, which
  may be doubled or left out), and limits (a range per voice, which tone must be lowest if any, the
  largest leap).
- It tries every assignment of voices to tones that covers the required tones, each voice taking the
  nearest octave inside its range. Hard rules prune (range, crossing, forbidden parallels if
  wanted). Soft costs rank: total motion, largest move, a tendency tone left unresolved, spacing.
  Ties fall by a fixed order, so the same input always gives the same answer, as both Tonal and the
  local crate already do.
- For a phrase known in advance it finds the exact best path by dynamic programming over a few
  candidates per chord, as Tonal's `path` does and the 2026 preprint formalises; a bounded phrase
  needs only a fixed table. For an alarm that does not know when it will be stopped, chord-to-chord
  search is the honest mode.
- Motion can be costed in cents of the actual tuning, not only in half steps, so that a pure-tuned
  engine can tell a 16/15 step from a 25/24 step and can see a comma shift on a held note. No
  library read here does this.

What it should give back, so that a product can show and teach:

- For each voice: where it was, where it went, up, down or held, how far in half steps and in cents,
  the exact interval when tuned pure, its role before and after ("the third became the root"),
  whether it is a tendency tone (the leading tone, a chordal seventh, a flat ninth) and whether it
  resolved as expected.
- For the change: the tones held, and whether a held tone shifted by a comma; tones that arrived
  with no voice leading to them; voices that merged; the count of common tones; the total and the
  largest motion; the kind of motion between each pair of voices (contrary, oblique, similar,
  parallel); the neo-Riemannian name when the change is P, L or R; any rule broken, and by which
  voices.
- For the reason: the cost of the answer chosen and of the runner-up, so that the product can say
  why this one.

### Gaps

- Neo-Riemannian theory's own literature (Cohn and others), Strasheela, optimal-transport and
  assignment formulations beyond Tymoczko's, and the smooth-voicing features of arrangers and chord
  plugins were not checked.
- Huron's ten principles were not read in his words, so the proposal above does not claim to
  implement them.
- music21's figured-bass realiser was not read; how it searches is not known here.

## 4. Harmony models, how libraries write function and chromatic chords, analysis formats and corpora

### Takeaway

Libraries write function in three ways: a label per degree (Tonal's T, SD, D), a score or a parse
(music21's functionality score; grammars such as Rohrmeier's and HarmTrace), or a geometric system
(Lendvai's axes in the local crate); they do not agree on every chord, the mediant first among them.
Secondary dominants, mixture, altered tones, inversions and key changes all have settled text
notations (music21's figures, RomanText, the DCML standard) that a new library can adopt whole.

### Cited Findings

Function:

- Tonal labels the seven chords of a major key "T", "SD", "T", "SD", "D", "T", "D": the mediant
  (iii) is tonic. For the natural minor it gives "T", "SD", "T", "SD", "D", "SD", "SD" — [Tonal key
  README](https://github.com/tonaljs/tonal/blob/main/packages/key/README.md)
- `Key.majorKeyChords("C")` lists each chord with its roles, for example `{ name: "Am7", roles:
  ["T", "ii/V"] }`: a chord can carry more than one function — [Tonal key
  README](https://github.com/tonaljs/tonal/blob/main/packages/key/README.md)
- music21's `RomanNumeral` has a `functionalityScore` (`V7` gives 80, `vi6` gives 10; an applied
  chord's score is multiplied down, `V/vi` giving 28), and music21 has an
  `analysis.harmonicFunction` module (listed by the Rust port; not read) — [music21 roman
  reference](https://www.music21.org/music21docs/moduleReference/moduleRoman.html), [music21-rs
  README](https://github.com/float3/music21-rs)
- The local crate puts each chord on one of Lendvai's three axes; in a major key the mediant is on
  the dominant axis and the submediant on the tonic axis — local file
  `crates/sonido-theory/src/key.rs:215-225`
- Rohrmeier, "Towards a generative syntax of tonal harmony", Journal of Mathematics and Music 5(1),
  2011: a hierarchical, generative account of diatonic progressions as phrase-structure rules,
  covering key structure and modulation, aiming to reconcile Riemannian functional theory with
  recursive approaches. From search summaries — [DOI](https://doi.org/10.1080/17459737.2011.573676)
- HarmTrace (de Haas, Magalhães, Wiering and Veltkamp; Computer Music Journal 37(4), 2013; earlier a
  Utrecht technical report) is "a functional model of Western tonal harmony" implemented in Haskell
  which, given chord labels, derives a functional analysis; it draws on Rohrmeier. From search
  summaries — [Utrecht technical
  report](https://ics-archive.science.uu.nl/research/techreps/repo/CS-2011/2011-023.pdf), [Crossref
  record](https://api.crossref.org/works/10.1162%2FCOMJ_A_00209)
- Lerdahl and Krumhansl, "Modeling Tonal Tension", Music Perception 24(4), 2007, pp. 329-366, test a
  theory of tension built on Lerdahl's tonal pitch space with four parts: a prolongational
  structure, a pitch-space model, a surface-tension model and an attraction model, against
  listeners' tension ratings. A later computational paper calls it one of the most influential and
  validated theories of tonal tension and "notoriously difficult to implement computationally". From
  search summaries; the fit statistics were not read —
  [DOI](https://doi.org/10.1525/MP.2007.24.4.329), [Navarro-Cáceres et al.
  2020](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7712964/)

Secondary dominants, mixture, altered chords, inversions:

- Tonal gives per-degree tables of secondary dominants, their ii chords, tritone-substitute
  dominants and their ii chords, with rules stated in the README: a secondary dominant's ii is
  half-diminished into a minor or diminished target ("Em7b5 A7 Dm") and a minor seventh into a major
  one ("Gm7 C7 F"); a substitute dominant "resolves down a half step" and is spelled a diminished
  fifth above the dominant it replaces unless that needs a double flat — [Tonal key
  README](https://github.com/tonaljs/tonal/blob/main/packages/key/README.md)
- Tonal parses applied Roman numerals (`V7/V`, `viio7/V`, nested `V/V/V`) and states where it
  differs from classical practice: it counts degrees on the major scale of the target, so `VI/ii` is
  B in C, where "classical analysis and music21" read a lower-case target as a minor key and give B
  flat. "The two agree on the usual applied chords." — [Tonal roman-numeral
  README](https://github.com/tonaljs/tonal/blob/main/packages/roman-numeral/README.md)
- music21 builds a chord from a figure and a key: `roman.RomanNumeral('V7', 'c')`. Applied chords:
  `'V7/vi'` in C has a `secondaryRomanNumeral` (vi in C major) and a `secondaryRomanNumeralKey` (a
  minor), and chains are allowed (`'V42/V7/vi'`). Mixture: `RomanNumeral('iv', 'F').isMixture()` is
  true; lowered degrees are written `'bVI'`. Inversions are figured-bass figures: 6, 64, 65, 43, 42
  — [music21 roman reference](https://www.music21.org/music21docs/moduleReference/moduleRoman.html)
- music21 writes changed, added and left-out tones in brackets: `'V7[b5]'`, `'I[add4][no3]'`,
  `'V7[addb6]'`, and `'V9[no1]'`, which the page notes is a diminished seventh chord written as a
  ninth chord without its root. The page read shows no worked flat-ninth dominant. Augmented sixths
  are numerals of their own (`'It6'`, `'Ger65'`, `'Fr43'`); "Neapolitan chords can be written as
  'N6', 'bII6', or simply 'N'" — [music21 roman
  reference](https://www.music21.org/music21docs/moduleReference/moduleRoman.html)
- music21 makes the sixth and seventh degrees of minor an explicit option (`sixthMinor`,
  `seventhMinor`, with the settings QUALITY, CAUTIONARY, SHARP and FLAT), because what "vi" and
  "VII" mean in minor is a convention and not a fact — [music21 roman
  reference](https://www.music21.org/music21docs/moduleReference/moduleRoman.html)
- In chord-symbol terms, altered dominants are plain strings: rust-music-theory's parser accepts
  "C7(b9,#11)" and "C7alt"; kord describes "Bb7#9#11" with its scale names (altered, super locrian)
  — [rust-music-theory README](https://github.com/ozankasikci/rust-music-theory), [kord
  README](https://github.com/twitchax/kord)

Formats for analyses:

- RomanText, "as defined and demonstrated by Dmitri Tymoczko", is a plain-text format read by
  music21: a line per bar with beats and chords, key changes written in line (`m21 b3 V b4 C: IV`),
  fractional beats and repeat letters (`m15a V6 b1.5 V6/5 b2 I b3 viio6`), and tags such as
  `KeySignature: -4` and `SixthMinor: Flat`. music21's example file is a Monteverdi madrigal
  (`monteverdi/madrigal.3.1.rntxt`). The page read does not show pivot chords or copied bars —
  [music21 romanText translate
  reference](https://www.music21.org/music21docs/moduleReference/moduleRomanTextTranslate.html)
- The DCML harmony annotation standard is at version 2.3.0. A label can carry a global key as a note
  name and local keys as Roman numerals (`Ab.vi.i`), an applied root after a slash (`V/bIII`,
  `V7/V/V`), chord forms (`+7`, `+M7`), and changes in parentheses (`i(^2)`, `I(-3)`, `I(v7)`). `V9`
  is not allowed: write `V7(9)` or `V7(+9)`. Phrases are marked with `{` and `}`, and cadences after
  a pipe (`V}|HC`; types PAC, IAC, HC, DC, EC, PC). Labels are entered in MuseScore 3 and parsed by
  `ms3`. The README cites the Annotated Beethoven Corpus (Neuwirth and others, 2018). The full
  specification is on a separate site that was not read — [DCML standards
  README](https://github.com/DCMLab/standards)
- The Rust port of music21 says it reads and writes RomanText, reads and writes the DCML tables "in
  either of its standards", and reads the de Clercq-Temperley rock corpus format (its own claim) —
  [music21-rs README](https://github.com/float3/music21-rs)

### Inferences

- The mediant is the test case for any function model. Tonal calls iii tonic; Lendvai's axes, as the
  local crate applies them, put it with the dominant. Neither is wrong; they are different theories.
  A teaching product that says "iii is tonic" or "iii leans" is taking a side and should know it. By
  the project's own rule, the claim must be stated at exactly the size it is true.
- A chord can hold two functions at once (Tonal's "T" and "ii/V" for Am7 in C). A model with one
  function per chord cannot say "pivot".
- Modulation has a settled notation in both formats: the key is part of the label (`C:` in
  RomanText; a Roman-numeral local key in the DCML standard), and an applied chord (`V7/V`) is a
  one-chord version of the same idea. A library that has keys and chords but no relation "this chord
  is V of that one" cannot write either.
- These notations are close to free to adopt: the grammars are public and small, and corpora in them
  exist to test a parser against.

### Gaps

- Corpora were not checked: the Bach chorales, McGill Billboard, the DCML corpora beyond one
  citation, When in Rome, TAVERN, the Weimar Jazz Database and chord-chart corpora. Their sizes and
  licences are not in these notes.
- Not checked: Temperley's probabilistic models, Lerdahl's chord-distance rule in detail,
  chord-distance measures (tonal pitch step distance, the spiral array, the tonal interval space),
  Harte's chord syntax, and figured bass in MusicXML and MEI.
- From memory, unverified: in Riemann's own system the mediant can be read either as the dominant's
  relative or as the tonic's leading-tone change, which is the same disagreement.

## 5. Rhythm and metre in theory libraries, and precedents for tying pulse to pitch

### Takeaway

This key question got the least research. What was found: the two leading libraries carry rhythm as
durations, metres and patterns beside pitch, with no link between the two, while the idea of one
continuum from pulse to pitch has a clear lineage (Cowell 1930, Stockhausen 1957); no software that
implements that link was checked.

### Cited Findings

- Tonal has packages named `duration-value`, `rhythm-pattern` and `time-signature`. Names only;
  their documentation was not read — [npm registry](https://registry.npmjs.org/tonal)
- music21 has `duration`, `meter`, `beam`, `tie` and `tempo` modules. From the Rust port's list; not
  read — [music21-rs README](https://github.com/float3/music21-rs)
- The local crate has tempo derived from pitch and nothing else of rhythm; the local synth crate has
  an arpeggiator with Euclidean patterns and four fixed subdivisions (see section 7) — local files
  `crates/sonido-theory/src/pulse.rs`, `crates/sonido-synth/src/arp.rs:12-96`
- Cowell's New Musical Resources (1930) drew an analogy between rhythmic ratios and the ratios of
  the overtone series, and observed that rhythms, sped up, become tones. From search summaries of
  the book and of secondary sources — [New Musical Resources
  (scan)](https://monoskop.org/images/9/97/Cowell_Henry_New_Musical_Resources_1969.pdf)
- Stockhausen's "...wie die Zeit vergeht..." (Die Reihe 3, 1957; in English 1959) treats rhythm and
  pitch as one continuum of time, and sought a counterpart for duration to equal temperament: "a
  tempered chromatic scale of metronome settings". From search summaries of encyclopaedia articles;
  the essay was not read — [Wikipedia: Gruppen](https://en.wikipedia.org/wiki/Gruppen), [Wikipedia:
  Duration series](https://en.wikipedia.org/wiki/Duration_series)
- Arithmetic, computed: a pulse eight octaves under a C of 261.63 Hz is 61.32 beats a minute; under
  a C of 256 Hz it would be exactly 60; under equal temperament's C4 at A4 = 440 Hz (261.6256 Hz) it
  is 61.318. A chromatic, equal-tempered scale of tempi over one octave from 60 runs 60, 63.6, 67.3,
  71.4, 75.6, 80.1, 84.9, 89.9, 95.2, 100.9, 106.9, 113.3, 120.

### Inferences

- The local crate's pulse module stands in this lineage, with one difference from Stockhausen's
  scale as described: its tempi are just, not tempered. Each chord's tempo stands to the key's as
  its root stands to the tonic, in ratios of 2, 3, 5 and 7, so two tempi form an exact polyrhythm (3
  against 2 for the fifth). A tempered tempo scale gives no exact polyrhythms; a just one does. That
  fits the product's "three against two, run fast, is a perfect fifth".
- The crate folds every pulse into 60 to 120 beats a minute, one "octave" of tempo, which is the
  range the computed chromatic scale above spans.
- Nothing read here shows a theory library that unifies metre with pitch. The crate's module is a
  start on tempo only: it has no metre, bar, subdivision or pattern.

### Gaps

- Not checked: the Rhythmicon; Nancarrow's tempo canons; software that plays polyrhythm as interval;
  TidalCycles and Strudel; Euclidean rhythm (Toussaint); rhythm trees in Abjad, OpenMusic and bach;
  metre models (Lerdahl and Jackendoff, Temperley, London); the documentation of music21's and
  Tonal's rhythm modules.
- The exact tempi Stockhausen used were not read; the scale above is computed from the description,
  not copied from him.

## 6. What separates the libraries people adopt, and the gaps no library fills

### Takeaway

The adopted libraries speak in names (they parse and print notes, chord symbols and Roman numerals),
are permissively licensed, document every function with an example, and reach more than one runtime;
newer ones test themselves against a reference and ship one core to several targets. The gaps no
library read here fills are exact tuning joined to harmony, voice leading that explains itself, a
named and testable drift policy, and theory that runs without the standard library or allocation.

### Cited Findings

- The two most downloaded libraries are licensed BSD-3-Clause and MIT, have released for 16 and 11
  years (2010 and 2015), and both released within the last six weeks —
  [PyPI](https://pypi.org/pypi/music21/json), [npm registry](https://registry.npmjs.org/tonal)
- Tonal is 26 small packages that can be installed singly (`import { get } from "@tonaljs/note"`),
  and its READMEs give a worked example for each function, including the cases where it returns
  nothing ("It returns `[]` if the chord is not valid or no voicing fits") and where it differs from
  other tools (its applied-chord convention against music21's) — [Tonal note
  README](https://github.com/tonaljs/tonal/blob/main/packages/note/README.md), [Tonal voicing
  README](https://github.com/tonaljs/tonal/blob/main/packages/voicing/README.md), [Tonal
  roman-numeral README](https://github.com/tonaljs/tonal/blob/main/packages/roman-numeral/README.md)
- Tonal names its sources in the documentation (Tymoczko's book by section; Viterbi) and deprecates
  in the open, with the version of removal — [Tonal voice-leading
  README](https://github.com/tonaljs/tonal/blob/main/packages/voice-leading/README.md)
- kord ships one Rust core as a native binary, a library, an npm package through WebAssembly and a
  WASI component — [kord README](https://github.com/twitchax/kord)
- The Rust port of music21 ships one core as a crate and as a Python package, and holds itself to
  the original by running the original's doctests (9,185 by its own count) and by comparing output
  byte for byte — [music21-rs README](https://github.com/float3/music21-rs)
- acorde ships crates, a command-line tool, WebAssembly bindings and a local server for AI
  assistants, and states that its library crates "are synchronous, UI-free, and do not read or write
  files" — [acorde README](https://github.com/kent-tokyo/acorde)
- MTS-ESP, the tuning bridge between plugins, is 0BSD, a small C/C++ client with Python and Rust
  wrappers — [MTS-ESP README](https://github.com/ODDSound/MTS-ESP), [crates.io
  API](https://crates.io/api/v1/crates/mts-client-rs)
- Among the Rust theory crates looked at, two signal use without the standard library in their
  metadata: `music-theory`, a 0.0.0 placeholder, and `rstmt`, which has `alloc` and `std` feature
  flags and calls itself not ready for production. Whether the others build without it was not
  checked — [crates.io API](https://crates.io/api/v1/crates/music-theory), [rstmt
  README](https://github.com/FL03/rstmt)
- Interchange in the leaders: music21 reads and writes MusicXML, MIDI, ABC, Humdrum, MEI, RomanText
  and more (as its port lists them); Tonal has ABC notation and MIDI-number packages; tune has Scala
  files and MTS — [music21-rs README](https://github.com/float3/music21-rs), [npm
  registry](https://registry.npmjs.org/tonal), [tune README](https://github.com/Woyten/tune)

### Inferences

What a best-in-class theory library needs, drawn from the above:

- Correct names both ways. It parses and prints note names with their spelling, chord symbols and
  Roman numerals. Spelling falls out of arithmetic on the line of fifths; it does not need guessing
  when the key is known.
- A pitch model that holds spelling and tuning together. The leaders hold spelling and drop tuning;
  the tuning tools do the reverse. A note that knows both its place on the line of fifths and its
  exact ratio would be new.
- Keys in major and minor (three forms), modes, and a chord vocabulary at least as wide as a lead
  sheet's.
- Function that admits more than one reading, applied chords, mixture, and key changes, in the
  notations analysts already use.
- A voice-leading engine that is exact, deterministic and explains itself (section 3).
- A named tuning policy with measured drift (section 2), and an equal-tempered rendering of anything
  it can render pure.
- Interchange: MIDI numbers with per-note offsets, Scala files and MTS for tunings, RomanText or
  DCML labels for analyses, MusicXML if it ever holds scores.
- Reach: one core for native, the browser and a microcontroller; bindings for JavaScript and Python
  and a C interface; no allocation on the audio path.
- Proof: tests against a reference (another library's answers, a corpus, exact arithmetic), and
  documentation where every function has an example and every claim a source.
- A licence that lets people build on it. This is the builder's call and a business matter; the
  notes only record that the adopted libraries are permissive and that the local framework is AGPL
  or commercial.

Gaps no library read here fills:

- Exact just-intonation ratios carried through keys, function and voice leading.
- Voice leading costed in the actual tuning, which can see a comma shift on a held note.
- A voice-leading result rich enough to teach from: roles, tendency tones, reasons.
- A drift policy as a first-class, testable thing in a library. The adaptive-tuning systems found
  are an application and plugins, not libraries to build on (whether Hermode or Pivotuner offer a
  library was not checked).
- Tempo and pitch in one arithmetic.
- A theory kernel in Rust that needs neither the standard library nor allocation, with tests.

### Gaps

- Bindings and build targets of Tonal (TypeScript types, bundle size) and music21 were not measured.
- No user survey or issue-tracker study was done; "what people adopt" rests on download counts and
  on the projects' own pages.

## 7. The local crate: what it has, and where it stands against the above

### Takeaway

sonido-theory is a small, exact, allocation-free kernel (about 2,900 lines of library code, 82
tests) whose note is the powers of 3, 5, 7 and 2, whose every chord is tuned pure and placed against
a fixed tonic, whose voice-leading function is an exact search that reports each voice's exact
interval, and whose tempo comes from pitch: nothing read does those four things together. Against
music21 and Tonal it lacks names of every kind, minor keys and modes, most chord types (the flat
ninth among them), any way to carry voices from one chord to the next, an equal-tempered or MIDI
output path, interchange and bindings.

### Cited Findings

What it is, from its own files (read 2026-12-09):

- Its stated purpose: "Music theory in exact numbers, for every Sonido instrument and for the game
  Treaty, which plays in it." And: "It asks for no memory and keeps no state, so any of it may run
  on a sound thread." — local file `crates/sonido-theory/src/lib.rs:1-2,18`
- Its origin: "This is Gameguy's music module (`game/src/music/` in the treaty repository), with
  every function, constant and table, and a test on each table that checks every case"; the game's
  names were mapped to music's names, and the map is kept in the crate's docs — local file
  `crates/sonido-theory/src/lib.rs:35-75`
- Manifest: version, edition, licence and authors come from the workspace (0.2.0, edition 2024,
  AGPL-3.0-or-later); one dependency, `libm`; no features; keywords music, tuning, just-intonation,
  no_std — local files `crates/sonido-theory/Cargo.toml:1-15`, `Cargo.toml:42-47,51`
- The framework is dual-licensed: AGPL-3.0-or-later, or a commercial licence for closed plugins,
  hardware and applications — local file `LICENSING.md:1-30`
- It is `no_std` outside tests (`#![cfg_attr(not(test), no_std)]`), and its library code uses no
  `alloc`, no `serde` and no `std` (searched) — local file `crates/sonido-theory/src/lib.rs:76`
- Size: 2,869 lines in `src/` (lib 89, note 741, wheel 431, chord 450, key 709, change 327, pulse
  122) and 672 lines in `tests/direction.rs`. Tests: 47 unit tests (note 17, wheel 6, chord 6, key
  9, change 6, pulse 3), 34 integration tests and one doctest, 82 in all, which matches the count in
  the commit that added them. Public functions: 95 (note 21, wheel 23, chord 17, key 23, change 6,
  pulse 5). Counted with `grep` — local files `crates/sonido-theory/src/*.rs`,
  `crates/sonido-theory/tests/direction.rs`
- History: two commits, both dated 2026-12-06 (`397dda5`, then `443dcd6`, "the whole of Treaty's
  music module, in exact numbers") — read-only `git log -- crates/sonido-theory`
- No other crate in the workspace depends on it: the only mentions outside the crate are the two
  workspace member lists — local file `Cargo.toml:15,36` (searched all `.toml`, `.rs` and `.md`
  files)
- Continuous integration runs the workspace's tests and lints, which cover it, but no job or
  Makefile target names it for a `no_std`, WebAssembly or microcontroller build: the WebAssembly job
  builds the GUI crate, the embedded job builds a pedal example, and the Makefile's `test-nostd`
  list omits it. Whether it builds for those targets was not checked here, since nothing was built —
  local files `.github/workflows/ci.yml:46-133`, `Makefile:63-69`

The note (`crates/sonido-theory/src/note.rs`):

- `Note { fifths: i8, thirds: i8, sevenths: i8, octaves: i8 }`: the powers of 3, 5, 7 and 2 in the
  ratio from a reference C. "An interval is the same four numbers: the note it would be over C." One
  type serves for pitch and for interval — `note.rs:1-6,43-53`
- Thirteen named constants: C, OCTAVE, FIFTH 3/2, FOURTH 4/3, MAJOR_THIRD 5/4, MINOR_THIRD 6/5,
  LOW_SEVENTH 7/4, MAJOR_TONE 9/8, MINOR_TONE 10/9, DIATONIC_SEMITONE 16/15, CHROMATIC_SEMITONE
  25/24, SYNTONIC_COMMA 81/80, PYTHAGOREAN_COMMA 531441/524288 — `note.rs:55-89`
- Construction: `from_ratio(num, den) -> Option<Note>` refuses any ratio with a prime factor other
  than 2, 3, 5 and 7 (11/8 and 13/8 are tested as refused); `Note::of(num, den)` is a `const fn`
  that panics, so a bad ratio in a constant fails the build — `note.rs:91-139,425-438`
- Arithmetic: `up` and `down` add and subtract the four exponents and panic on `i8` overflow in
  every build; `checked_up`, `checked_down`, `inverted`, `in_octave`, `checked_in_octave`,
  `near(centre)` — `note.rs:141-205,273-316`
- Readouts: `fraction() -> Option<(u64, u64)>`, `ratio() -> f64`, `cents()`, `hz(c_hz)`;
  `REFERENCE_C_HZ = 261.63` — `note.rs:34,207-253`
- Equal temperament's view of a note: `semitone()` (0 to 11, computed as 7·fifths + 4·thirds +
  10·sevenths mod 12), `equal_cents()` (its twelve-tone step in the nearest octave, in cents above
  C), `off_equal()` (how many cents the pure note lies above its equal-tempered version) —
  `note.rs:264-271,318-332`
- The wheel's view: `cell()` (0 to 11 clockwise by fifths, computed as fifths + 4·thirds +
  10·sevenths mod 12), `same_cell`, `same_tuning`, `cents_apart` — `note.rs:255-262,334-356`
- Exactness is argued and tested: octave folding is checked against 128-bit integer arithmetic over
  61 × 41 × 23 notes, and a test searches all 2^24 exponent triples to show that no note's odd part
  lies within 3.3e-8 octaves of a power of two — `note.rs:8-22,596-653`

The wheel (`crates/sonido-theory/src/wheel.rs`):

- `Ring { Major, Minor }`; `Cell { ring, at }` for the 24 major and minor chords, with `major`,
  `minor`, `root`, `relative`, `turned`, `name`, `index`, `from_index` — `wheel.rs:14-120`
- `NAMES`: the only names in the crate, 24 fixed ASCII strings: "C", "G", "D", "A", "E", "B", "F#",
  "Db", "Ab", "Eb", "Bb", "F" and "Am", "Em", "Bm", "F#m", "C#m", "G#m", "D#m", "Bbm", "Fm", "Cm",
  "Gm", "Dm" — `wheel.rs:24-34`
- Counting round the wheel: `clockwise`, `steps` (-5 to 6), `apart` (0 to 6), `turned`,
  `semitone_of`, `cell_of` — `wheel.rs:122-161`
- `Axis { Tonic, Dominant, Subdominant }` and `axis(home, at)`: "Ernő Lendvai's axis system. Every
  chord on an axis can stand in for every other on it." — `wheel.rs:163-184`
- `Cells`: a set of the twelve cells in a `u16`, with union, intersection, complement, count and
  iteration — `wheel.rs:186-278`
- A function that spells a note from its place on the line of fifths (a letter, then sharps or
  flats) exists only inside the tests — `wheel.rs:287-298`

The chord (`crates/sonido-theory/src/chord.rs`):

- `Quality { Major, Minor, Diminished }`, tuned 4:5:6, 10:12:15 and 45:54:64 — `chord.rs:30-41`
- `Role { Root, Fifth, Third, Seventh, Ninth }`, in the order of the harmonics; `MOST_NOTES = 5` —
  `chord.rs:19-20,43-67`
- The interval of each role by quality: major 3/2, 5/4, 7/4, 9/4; minor 3/2, 6/5, 9/5, 9/4;
  diminished 64/45, 6/5, 16/9, 32/15 — `chord.rs:8-14,209-226`
- `Voicing { fifth, third, seventh }` with `ROOT_ONLY`, `OPEN_FIFTH`, `TRIAD`, `FULL`; "the seventh
  brings the ninth with it"; a diminished chord "stops at its three" — `chord.rs:69-117,243-247`
- `Chord { root: Note, quality }` with `new`, `interval`, `note`, `members(voicing, most)`, `plain`,
  `triad`, `over_root(held)`, `inversion(lowest)` — `chord.rs:193-293`
- `Members`: up to five notes with their roles in fixed arrays, in harmonic order (root, fifth,
  third, seventh, ninth), each above the root; methods `notes`, `roles`, `len`, `is_empty`, `iter`,
  `cells`, `role_of(cell)`, `note_of(cell)`. Its fields are private and it has no public
  constructor, so only `Chord::members` can make one — `chord.rs:119-183,237-260`
- `Inversion { Root, First, Second, Over }`: it classifies a given lowest note; a seventh or ninth
  in the bass, or a note outside the triad, is `Over` — `chord.rs:282-306`

The key (`crates/sonido-theory/src/key.rs`):

- `Key { fifths: i8 }`: "A major key: its tonic, reached from C by pure fifths ... Its relative
  minor is in it too, as its submediant." There is no minor key type and no mode type —
  `key.rs:301-319`
- `MAJOR_SCALE`: 1/1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8 ("Ptolemy's intense diatonic") — `key.rs:18-39`
- `Degree` (IV, I, V, ii, vi, iii, vii°, held in the order of fifths, -1 to 5) with `fifths`,
  `from_fifths`, `index`, `from_index`, `step`, `relative`, `quality`, `is_minor`, `axis` —
  `key.rs:79-226`
- `TONIC_OVER_ROOT`: for each of the twelve roots, the interval from that root up to the tonic (1/1,
  4/3, 16/9, 6/5, 8/5, 16/15, 45/32, 15/8, 5/4, 5/3, 9/8, 3/2), which places every chord of the
  wheel "under the tonic"; and `TONIC_OVER_SUPERTONIC = 9/5`, the one exception, which puts the
  supertonic's root on 10/9 so that it shares F and A exactly with the subdominant — `key.rs:41-77`
- `ChordTone`: twelve names for what a held note is over a root (Root, Eleventh, FlatSeventh,
  FlatThird, FlatThirteenth, FlatNinth, SharpEleventh, Seventh, Third, Thirteenth, Ninth, Fifth),
  with `for_root` and `semitones` — `key.rs:228-299`
- `Key` methods: `tonic_cell`, `tonic`, `note(degree)`, `cells`, `degree_of(cell)`, `chord_on(cell)`
  (any of the 24 chords, tuned under the tonic), `chord_cell(degree)`, `chord_degree(cell)` (only
  for "the six nearest home"), `chord(degree)`, `chord_tone_on(cell)`, `axis(cell)` —
  `key.rs:311-432`
- Keys six fifths sharpward and six flatward have tonics a Pythagorean comma apart (tested: 23.460
  cents) — `key.rs:666-672`

The change (`crates/sonido-theory/src/change.rs`):

- `between(from: &Members, to: &Members) -> Change`. When both chords sound as many notes, it tries
  every pairing (every permutation, at most 5! = 120) and keeps the one with the least total
  movement, counted in equal-tempered half steps between pitch classes (each from -5 to 6); a tie
  goes to the first pairing found in dictionary order. When the counts differ, each old note goes to
  the nearest new note (the first of any equally near), so two voices may land on one note and a new
  note may be reached by none — `change.rs:1-7,86-146`
- Each `Move` has `from`, `to` (the new note "in the octave nearest where it was"), `motion`
  (`Held`, `Up`, `Down`), `half_steps`, and `by()`, the exact interval moved. `Held` is documented
  as "It may have moved by a comma" — `change.rs:14-50`
- `Change` also gives `shared` (cells in both chords), `arrived` (cells of the new chord that no old
  voice reached), `of(cell)` and `common_tones()` — `change.rs:52-84`
- `Cadence { Authentic, Plagal, Deceptive, Circle }` and `cadence(from: Degree, to: Degree)`: V-I,
  IV-I, V-vi, and any other falling fifth round the key's ring of seven; all 49 pairs are tested (1,
  1, 1 and 6, and 40 with none) — `change.rs:183-210,293-326`

The pulse (`crates/sonido-theory/src/pulse.rs`):

- "A beat is a note slowed down": a note's pulse is its frequency eight octaves down (divided by
  256), in beats a minute; `folded` moves any pulse by octaves into 60 to 120; `against(a, b)` gives
  the ratio of two notes' pulses in lowest terms (the fifth's is 3 against 2) — `pulse.rs:1-72`
- There is no metre, bar, duration, subdivision, swing or pattern type in the crate — `pulse.rs`
  (whole file)

The tests of the design (`crates/sonido-theory/tests/direction.rs`):

- 34 tests in four modules named for the game's design documents (`the_game`, `the_depths`,
  `the_wormhole`, `the_pulse`), each checking a line of arithmetic: the modes of a key from each of
  its notes, shared notes between keys, the three one-note moves from C major (by 10/9, 16/15 and
  25/24), borrowed chords, the tritone-substitution pair, the commas, Lendvai's axes, the two
  resolutions of a dominant seventh, minor eleventh chords, and the tempi of a key's chords —
  `tests/direction.rs:84-672`
- The seven modes (as half-step arrays) and a `mode()` function exist only as test fixtures, not in
  the library — `tests/direction.rs:35-62`

Elsewhere in the framework, pitch is handled without this crate:

- The synth crate converts MIDI notes to hertz in equal temperament at A4 = 440 Hz (`midi_to_freq`,
  `f32`), has `freq_to_midi` and `cents_to_ratio`, and takes MPE per-note pitch bend in semitones —
  local file `crates/sonido-synth/src/voice.rs:228-236,560-566,944-963`
- Its `chord_bell` preset hard-codes the equal-tempered fifth (1.4983071, "2^(7/12)") and takes the
  third as a ratio — local file `crates/sonido-synth/src/modal.rs:451-474`
- Its arpeggiator has Euclidean rhythms (`euclidean_hit`) and four fixed subdivisions (quarter,
  eighth, eighth triplet, sixteenth) — local file `crates/sonido-synth/src/arp.rs:12-96`

The checklist, each answer from the code:

- Spelled pitch names and enharmonics: no. A `Note` has no name. The only names are the 24 chord
  names in `NAMES`, with one fixed spelling each (F♯ major but never G♭ major; D♯ minor but never E♭
  minor). Nothing parses a name. `cell()` and `semitone()` fold enharmonics together; the lattice
  itself keeps them apart as tunings — `wheel.rs:24-34`, `note.rs:255-271`
- Minor keys and modes: no. `Key` is major only; modes are test fixtures — `key.rs:301-309`,
  `tests/direction.rs:35-62`
- Seventh chords, ninths, altered dominants: one seventh and one ninth per quality, fixed. A major
  chord's seventh is always the harmonic seventh 7/4, so every major chord with a seventh is a
  dominant-type chord (4:5:6:7, and with its ninth 4:5:6:7:9); a minor chord's seventh is 9/5. There
  is no major seventh chord (15/8 over the root), no dominant seventh with 16/9 or 9/5, no fully
  diminished seventh, and no flat ninth, sharp ninth, sharp eleventh or flat thirteenth as chord
  members. `ChordTone` names those tensions, but only as what the held tonic is over a root —
  `chord.rs:209-226`, `key.rs:228-255`
- Diminished and augmented chords: the diminished triad only (45:54:64), on any root through
  `Chord::new`. It is not on the wheel: `Cell` has two rings, and `chord_cell(LeadingTone)` is
  `None`. No augmented triad — `chord.rs:38-40`, `wheel.rs:14-22`, `key.rs:382-396`
- Inversions and figured bass: it can name the inversion of a triad from a given lowest note (third
  inversion is not told apart); it cannot produce an inverted or spread voicing; no figured bass —
  `chord.rs:282-306`
- Roman numerals: in comments only; no type, parser or formatter — `key.rs:84-110`
- Secondary dominants: no concept. A chord outside the key can be built with `chord_on(cell)` and is
  tuned under the tonic, but `chord_degree` gives `None` for it and nothing relates it to the chord
  it leads to — `key.rs:363-409`
- Modulation between keys: a key can be made on any tonic, and `chord_degree` answers what a chord
  is in each key (tested for one chord in three keys); there is no pivot or modulation function.
  Tonics chain by pure fifths, so a tour of twelve keys ends a Pythagorean comma away —
  `key.rs:315-336,649-672`
- Equal-tempered output beside pure tuning: per note, in cents relative to its own C (`equal_cents`,
  `off_equal`, `semitone`), and `half_steps` on moves. No equal-tempered hertz, no MIDI number, no
  A4 reference. The reference is C = 261.63 Hz, which is 0.029 cents above equal temperament's C4 at
  A4 = 440 Hz (261.6256 Hz; computed) — `note.rs:31-34,264-332`
- A policy for comma drift: not a named policy but a structure. Every chord is placed against the
  fixed tonic, so nothing accumulates within a key. Computed from the tables: in I-vi-ii-V-I in C
  the tonic returns exactly; the common tone D is 10/9 in ii and 9/8 in V, so it moves by 81/80
  (21.5 cents) while counted as `Held` — `key.rs:41-77`, `change.rs:16-18`
- A voice-leading search: yes, for one change at a time, as described above. It has no registers or
  ranges, no doubling rule, no check for parallels or crossing and no tendency-tone model. It cannot
  be chained: its output is not a `Members`, and a `Members` is the only thing it accepts —
  `change.rs:86-140`, `chord.rs:119-126`
- Tension or distance measures: distance round the wheel (`apart`, `steps`), the count of common
  tones, Lendvai's axis, the kind of cadence, and cents from equal temperament. No tension value, no
  consonance or roughness measure, no chord-distance metric; the cost the search minimises is not
  returned — `wheel.rs:122-141`, `change.rs:79-83,105-120`
- Interchange formats: none. No MIDI, MusicXML, Scala, RomanText, or serialisation.
- Bindings: none. No WebAssembly glue, C interface or Python module; `Note` has no `repr(C)` —
  `note.rs:43-53`

Numbers the product will meet, computed from the crate's tables:

- The dominant seventh as the crate builds it in C is G 3/4, D 9/8, B 15/16, F 21/16. Its F (470.8
  cents above C) is 27.3 cents (64/63) under the scale's F at 4/3. It resolves to E by 21/20 (84.5
  cents), where the scale's F falls by 16/15 (111.7 cents). From `chord.rs:209-226` and
  `key.rs:58-71`.
- The ninth the crate adds to that chord is A at 27/16, a comma above the scale's A at 5/3.
- The leading-tone triad is the scale's own B, D, F (45:54:64, with F at 4/3). So it is not the
  upper three notes of the crate's own dominant seventh (5:6:7, with F at 21/16), though the docs
  give it the dominant's function "being the dominant's seventh chord without its root" —
  `key.rs:215-225`, `chord.rs:38-40`
- By the crate's rule, G7 to C sends G to G (held), D down to C, B up to C and F down to E: the
  tritone resolves inward and two voices meet on C. Worked by hand from `change.rs:124-132`; the
  crate's own test checks the B and the F — `tests/direction.rs:434-449`
- A flat ninth over the dominant has these candidates on the crate's lattice: 32/15 over the root
  (the key's lowered sixth, 8/5 over the tonic; 111.7 cents above the root's octave), 15/7 (119.4),
  21/10 (84.5) and 135/64 (92.2). The reading from the harmonic series, 8:10:12:14:17, needs the
  prime 17, which `Note` cannot hold (17/16 is 105.0 cents). Which is right for the ear is not
  settled by any source read.

### Inferences

What it already does that the libraries read here do not:

- One exact type for pitch and interval on the lattice of 2, 3, 5 and 7, used all the way through
  chords, keys, voice leading and tempo, with construction checked when the program is built and
  exactness tested exhaustively. music21 and Tonal compute in equal temperament; tune, the nearest
  in Rust, is a tuning tool with floating-point ratios and no chords or keys.
- Voice leading that reports the exact interval each voice moves (10/9, 16/15, 25/24). Tonal reports
  semitones and note names; music21 reports kinds of motion.
- A fixed-tonic tuning of all 24 major and minor chords, with one stated exception for the
  supertonic: a complete, drift-free answer to the comma pump inside one key, with the comma placed
  on one note and written down.
- The wheel of fifths as its native coordinate (cells, a bit-set of cells), which fits a clock face
  directly, and Lendvai's axes as functions. (Whether any other library has the axes was not
  checked.)
- Tempo as pitch: each chord's tempo stands to the key's as its root stands to the tonic.
- No allocation and no state, and by its source no need of the standard library. No other theory
  crate found offers that with tests.
- The bridge to equal temperament is already inside it. `semitone()` is exactly twelve-tone equal
  temperament's map of 3, 5 and 7 (19, 28 and 34 steps) taken mod 12. And the sum fifths + 4·thirds
  - 2·sevenths, before it is folded mod 12, is the note's place on the line of fifths, which is what
  a spelled name is computed from. So spelling could be added as a function on data the crate
  already holds, with no change to `Note`. This follows from the arithmetic; how to name the
  comma-shifted notes (plain letters, or with comma marks) is a design choice not made here.

Where it stands against the two leaders, feature by feature (sources in sections 1, 3 and 4, and
above):

| | sonido-theory | Tonal 6.19 | music21 10.5 |
|---|---|---|---|
| Pitch model | exact ratio as powers of 2, 3, 5, 7; no name | spelled name; MIDI number; hertz at A4 = 440 | spelled pitch with cents; equal temperament at A440 |
| Just intonation | native, exact | none seen | harmonics as arithmetic; no temperament objects yet |
| Keys | major | major; minor in three forms; a mode per degree | major and minor (key and scale modules; not read) |
| Chord types | major, minor, diminished; one fixed seventh and ninth | a chord-type dictionary and symbols | chords, chord symbols, Roman numerals |
| Roman numerals | no | yes, with applied chords | yes, with applied chords, mixture, figures |
| Secondary dominants | no | per-degree tables, substitutes, ii-V | `V7/vi`; found from a chord on request |
| Function | Lendvai's axes; four cadence kinds | T, SD, D per degree | a functionality score; a module not read |
| Voice leading | exact search for one change over pitch classes; exact intervals | exact search over registers and a whole progression; ranges, spacing, bass | analysis of existing motion; a figured-bass realiser |
| Drift policy | fixed tonic, one movable note | not applicable | not applicable |
| Rhythm | tempo from pitch | duration, pattern and time-signature packages | duration and metre modules |
| Interchange | none | ABC, MIDI numbers | MusicXML, MIDI, ABC, Humdrum, MEI, RomanText |
| Runtime | Rust without the standard library; no allocation | JavaScript and TypeScript | Python (a Rust port exists) |
| Licence | AGPL-3.0-or-later or commercial | MIT | BSD-3-Clause |

Its voice-leading function against the theory:

- For chords of equal size it finds the smallest one-to-one voice leading under Tymoczko's
  "smoothness" measure in pitch-class space, by trying every pairing. At five notes that is exact
  and needs no cleverness.
- For chords of unequal size its rule (each voice to its nearest note) can leave a new note
  unreached, which it reports as `arrived`. In Tymoczko's definition every note of both chords must
  be in some pair, so in those cases the result is a smallest motion of the old voices, not a voice
  leading between the two chords. Tonal doubles notes to cover the gap.
- It works on pitch classes and then picks octaves, so it has no notion of register, range, bass or
  spacing, which are what Tonal's voicing options are about.

What it lacks for the first product (an alarm that hangs on a dominant growing from triad to seventh
to flat ninth, snoozes by V-vi, walks home by falling fifths, shows modes, and moves its key by a
fifth):

- The flat ninth, and any choice of seventh other than 7/4. This is the product's own ladder.
- A voicing type that persists, so that "which voice moved, by how much, and which were held" can be
  followed from chord to chord and not only for one isolated change.
- Roles on both ends of a move, tendency tones, and the reason one voice leading was chosen over
  another.
- Minor keys and modes as library types (the tests already hold the arithmetic).
- Names: note names with spelling, chord symbols, Roman numerals with applied chords.
- An equal-tempered rendering of the same chord beside the pure one, in hertz or as a MIDI note with
  an offset in cents, so that the two can be compared, taught, or sent to the framework's own synth,
  which today takes MIDI notes at A4 = 440 with per-note bend.
- A relation between chords across keys (V of V; a pivot), without which a key change by a fifth can
  be played but not named.
- Metre and subdivision beyond a bare tempo.
- A diminished ring on the wheel, if the product keeps its 36 wedges: the crate's wheel has 24
  cells.

Tensions to settle, none of them decided here:

- Two sevenths. The crate's dominant seventh uses 7/4, whose F is 27 cents under the key's own F;
  its leading-tone triad uses the key's F. A voice that holds F from vii° to V7, or from IV to V7,
  would shift by 64/63. That may be a feature to hear or a seam to hide.
- Function. The crate's axes put iii with the dominant; Tonal calls it tonic. The product's
  "function is anticipation" will have to say which, or say both.
- The reference pitch. The crate counts from C at 261.63 Hz; the toy and the synth count from A4 =
  440. They differ by 0.029 cents, which is nothing to hear but is two sources of truth.

### Gaps

- Nothing was built or run. Every statement about behaviour is from reading the code and from
  arithmetic done here, not from running the tests.
- Whether the crate builds for the browser and for a microcontroller was not checked, and no CI job
  that names it was found.
- The crate uses `f64` for cents, hertz and octave folding. On a microcontroller whose
  floating-point unit is single-precision these would run in software. This was not measured, and
  the functions are not called per sample.
- Whether the crate is published on crates.io was not checked: by the task's privacy rule its name
  was put into no outside request.
- The comparison table's music21 cells for keys and scales rest on module names, not on those
  modules' documentation.
