# Synthesis, tuning, rooms and loudness for an instrument made of chords

Research notes, 2026-12-09 and 2026-12-10. Each finding carries a tag: [code] read in source code,
[standard] from a standard's own text, [measured] a published or local measurement, [study] a
listening study, [model] the output of a published model, [maker] a maker's or patent's own claim,
[secondary] somebody's summary of a source not opened here, [anecdote], [computed] worked out here
from cited numbers. Nothing in these notes was heard: Claude cannot hear, and every statement about
how a thing sounds is somebody else's report or a bet. "Not checked" means the source was not opened
in this session. The research stopped at a set budget of searches; questions 2 and 9 were researched
least.

## 1. Modal synthesis of bars, bells, bowls and plates: methods, mode data, excitation, and what makes it sound real

### Takeaway

The open state of the art for struck voices is a bank of many resonators (64 per voice in Mutable
Instruments' code, 50 per bell in Faust's) whose frequencies, decays and gains come from a few
physical parameters, driven by a strike that changes with force and place, with split mode pairs
that beat and, for bowed sounds, a friction loop. The one perceptual study read says listeners hear
a struck bar mainly through its pitch and its damping, and sonido's bars today are short on exactly
the damping side: 3 to 5 single modes, a ring about half as long as the one measured vibraphone
found, and no pairs.

### Cited Findings

- [code] sonido's `ModalBank` runs one two-pole resonator per mode, `y[n] = b0·x[n] +
  2r·cos(ω)·y[n−1] − r²·y[n−2]`, in `f32`, in groups of four. Its presets hold 3 modes (marimba 1 :
  3.98 : 9.9 with T60 1.1, 0.45 and 0.18 s; vibraphone 1 : 4 : 10 with 3.2, 1.1 and 0.45 s; celesta;
  kalimba 1 : 6.267 : 17.55; wood block), 5 modes (glockenspiel, the free-free bar's 1 : 2.756 :
  5.404 : 8.933 : 13.344) and 7 partials (the chord bell: 0.5, 1, the chord's third, the fifth, 2,
  twice the fifth, 4). The mallet is a raised-cosine pulse from 1.5 ms (soft) to 0.12 ms (hard)
  whose area is the velocity; hardness is a separate setting and does not follow velocity. —
  [sonido, `crates/sonido-synth/src/modal.rs`, read in the local checkout 2026-12-09; link not
  fetched](https://github.com/ampactor-labs/sonido/blob/main/crates/sonido-synth/src/modal.rs)
- [code] sonido's "CRYSTAL BOWL" patch is the glockenspiel's five free-bar modes excited by white
  noise scaled by an envelope while a note is held; there is no friction model and no bowl mode
  table. Its modal engine gives every pitch the same decay times (the sketch's own vibraphone
  shortens the higher bars). — [sonido, `crates/sonido-synth/src/poly_engine.rs`, read locally
  2026-12-09; link not
  fetched](https://github.com/ampactor-labs/sonido/blob/main/crates/sonido-synth/src/poly_engine.rs);
  [the sketch's page](../../sketches/sonido-alarm/README.md)
- [code] Mutable Instruments Rings: up to 64 modes per voice at 48 kHz, each a band-pass
  state-variable filter. Partial `i` sits at `(i+1)·f0·stretch`, where `stretch` starts at 1 and
  grows by a "stiffness" term each partial (the term itself shrinks by 2 % per partial when positive
  and 7 % when negative, so the partials neither run away nor fold below zero). Q is set as `1 +
  f·q`, proportional to frequency, so with no further loss every mode would ring the same time; a
  per-partial factor `q_loss` (set by "brightness", and relaxed toward 1 at high "structure") then
  makes higher partials die sooner. The strike position is applied as a cosine weighting of the mode
  amplitudes ("we directly apply the comb filter in the frequency domain by adjusting the amplitude
  of each mode"), and odd and even partials go to two outputs. — [pichenettes/eurorack,
  `rings/dsp/resonator.cc`](https://github.com/pichenettes/eurorack/blob/master/rings/dsp/resonator.cc)
- [code] Mutable Instruments Elements: the same 64-mode bank (the first 25 modes retuned every
  block, the rest every other block), plus 8 "bowed modes": for each of the 8 lowest modes a delay
  line one period long in a loop with a normalised band-pass filter (Q = 1 + f·1500) and loop gain
  0.99, all 8 summed into a bow table `x·clamp(0.25/(|6x|+0.75)⁴, 0.0025, 0.245)` with `x =
  0.13·velocity − sum`. That is a banded waveguide with a friction curve. Its exciter has separate
  models named mallet, plectrum, particles, flow, noise, a sample player and a granular sample
  player. — [pichenettes/eurorack,
  `elements/dsp/resonator.cc`](https://github.com/pichenettes/eurorack/blob/master/elements/dsp/resonator.cc);
  [`resonator.h`](https://github.com/pichenettes/eurorack/blob/master/elements/dsp/resonator.h);
  [`exciter.cc`](https://github.com/pichenettes/eurorack/blob/master/elements/dsp/exciter.cc)
- [code] The Synthesis ToolKit's `ModalBar`: four modes per voice, a "direct stick gain" that mixes
  the strike itself into the output, a stick hardness and a strike position per preset. Marimba:
  ratios 1, 3.99, 10.65 and one mode fixed at 2443 Hz whatever the note; pole radii 0.9996, 0.9994,
  0.9994, 0.999. Vibraphone: ratios 1, 2.01, 3.9, 14.37; radii 0.99995, 0.99991, 0.99992, 0.9999;
  the vibraphone alone gets a "vibrato gain" of 0.2. Other presets include "Beats" (1, 1.004, 1.013,
  2.377: three modes within 1.3 % of each other, there to beat). — [thestk/stk,
  `src/ModalBar.cpp`](https://github.com/thestk/stk/blob/master/src/ModalBar.cpp)
- [computed] At 44.1 kHz those radii are T60s of 0.39, 0.26, 0.26 and 0.16 s (STK marimba) and 3.13,
  1.74, 1.96 and 1.57 s (STK vibraphone), by T60 = −6.908 / (fs · ln r). sonido's vibraphone
  fundamental (3.2 s) matches STK's; its marimba fundamental (1.1 s) rings about three times as long
  as STK's.
- [code] STK's `BandedWG` mode tables: uniform bar 1, 2.756, 5.404, 8.933; tuned bar 1, 4.0198,
  10.7185, 18.0697; glass harmonica 1, 2.32, 4.25, 6.63, 9.38; "Tibetan Prayer Bowl (ICMC'02)" with
  twelve modes in near pairs: 0.9961 and 1.0039, 2.9792 and 2.9933, 5.7045 twice, 8.9982 and 9.0155,
  12.833 and 12.807, 17.281, 21.976. — [thestk/stk,
  `src/BandedWG.cpp`](https://github.com/thestk/stk/blob/master/src/BandedWG.cpp)
- [computed] The pairs in STK's bowl table are 13.5, 8.2 and 3.3 cents apart (lowest, second,
  fourth). On a bowl whose lowest mode is 200 Hz the lowest pair beats at about 1.6 Hz.
- [measured] Tibetan singing bowls (Terwagne and Bush, 2011): the (n,0) modes follow f ∝
  (a/R²)·√[(n²−1)² / (1+1/n²)], roughly as n² (a is the rim thickness, R the radius); the lowest,
  (2,0), mode of four bowls measured 236, 187, 347 and 428 Hz. Tapping excites several modes;
  rubbing excites mainly the (2,0) mode, and a leather mallet makes it sound with its harmonics
  ("lock in"). "Due to the bowl asymmetry, two peaks separated by several Hz arise and a beating
  mode is heard" (on one bowl). The paper reports no decay times. — [Terwagne and Bush, "Tibetan
  singing bowls", arXiv 1106.6348](https://ar5iv.labs.arxiv.org/html/1106.6348)
- [computed] That formula gives mode ratios 1 : 2.83 : 5.42 : 8.77 : 12.87 : 17.71 : 23.30 for n = 2
  to 8. STK's measured bowl has 1 : 2.99 : 5.70 : 9.0 : 12.8 : 17.3 : 22.0. The free-free bar has 1
  : 2.756 : 5.404 : 8.933 : 13.344.
- [secondary] Tibetan singing bowls (Inácio, Henrique and Antunes, Acta Acustica united with
  Acustica 92(4), 2006, 637–653): modes of three bowls identified and striking and rubbing modelled;
  what matters most is whether the bowl is struck, rubbed or both, where, and the hardness and
  friction of the stick. A bowl is a nearly axisymmetric shell, so its modes come in pairs of nearly
  equal frequency, and the pair beats as heard from a fixed place. — [Southampton record of the
  paper](https://eprints.soton.ac.uk/43451)
- [secondary] Banded waveguides (Essl and Cook, ICMC 1999) were invented for bowed bar percussion:
  propagation is split into frequency bands, one band-limited waveguide per mode, which suits stiff,
  strongly inharmonic objects that a single delay line cannot model. Later work extends them to
  rubbed glasses and singing bowls, including beating modes on circular objects (ICMC 2002) and a
  two-part account in Computer Music Journal (Essl, Serafin, Cook, Smith, 2004). — [Essl's thesis
  record, Princeton TR-659-02](https://www.cs.princeton.edu/research/techreps/TR-659-02); [ICMC 2002
  paper](https://quod.lib.umich.edu/i/icmc/bbp2372.2002.010/--banded-waveguides-on-circular-topologies-and-of-beating?view=image);
  [CMJ 2004, "Musical Applications of Banded Waveguides"](https://muse.jhu.edu/article/53790?ref=rc)
- [code] Faust's physical-modelling library builds its church bell from a strike model into a bell
  model called with 50, the strike position, 30, 1 and 2.5; by the library's conventions these are
  50 modes, a 30 s decay time and two numbers that shorten the decay of higher modes (the meaning of
  the arguments was not checked in the source). — [grame-cncm/faustlibraries,
  `physmodels.lib`](https://github.com/grame-cncm/faustlibraries/blob/master/physmodels.lib)
- [secondary] Chaigne and Doutaut, "Numerical simulations of xylophones. I. Time-domain modeling of
  the vibrating bars", JASA 101(1), 1997, 539–557: a one-dimensional Euler-Bernoulli beam with a
  non-uniform cross-section (the undercut), two damping terms, a restoring force for the suspending
  cord, the mallet through Hertz's contact law, solved by an implicit finite-difference scheme, with
  parameters fitted to measurements on real xylophones and mallets. Part II (Doutaut, Matignon and
  Chaigne, JASA 103(3), 1998, 1633–1647) adds the resonator tube and the radiated pressure. Read
  here only as abstract and citation; the damping values and contact times were not checked. — [J.
  O. Smith's reading list
  entry](https://ccrma.stanford.edu/~jos/mus423h/Numerical_experiments_piano_xylophone.html)
- [study] McAdams, Chaigne and Roussarie, "The psychomechanics of simulated sound sources: Material
  properties of impacted bars", JASA 115, 2004, 1306–1320 (DOI 10.1121/1.1645855). Bars with a tube
  resonator were synthesized with a physical model, varying mass density and viscoelastic damping
  (experiment 1, 19 listeners) and bar length and damping (experiment 2, 21 listeners aged 22 to
  40). Listeners rated how different pairs of sounds were, and the ratings were turned into a
  perceptual space by multidimensional scaling. Two dimensions came out both times: one followed the
  frequency of the lowest partial (pitch), the other the damping coefficient, whose best signal
  correlate was "a linear combination of a decay constant derived from the temporal envelope and the
  spectral center of gravity". In low bars the coupling to the tube changed the decay. The authors'
  conclusion: the results "attest to the perceptual salience of energy-loss phenomena in sound
  source behavior". It does not show which model sounds real: every sound was synthetic, and the
  task was difference, not realism or liking. — [McAdams, Chaigne and Roussarie
  2004](https://www.mcgill.ca/mpcl/files/mpcl/mcadams_2004_jasa_0.pdf)
- [measured] One vibraphone, measured with an FFT analyser (Wang, Wu, Hsu and Kao, 19th
  International Congress on Sound and Vibration, 2012; the instrument, the mallets and the state of
  pedal and motor are not stated): every bar had its second mode at four times the fundamental (C4:
  262.5 and 1050 Hz; B4: 496.88 and 1984.38 Hz, on a 6.25 Hz grid), and "some may also have the
  second, third, fifth, or ninth harmonics". The decay rate σ of the sound pressure, defined as the
  slope of ln(amplitude) against time, was 1.204 per second for C4, 0.819 for E4, and "between 0.4
  and 1.4" over all notes. — [Wang et al.,
  ICSV19](https://val.npust.edu.tw/wp-content/uploads/2021/11/259-ICSV-Discussions-of-Sound-Characteristics-of-Vibraphone-by-Different-Playing-Techniques.pdf)
- [computed] As T60 = 6.908/σ those are 5.7 s (C4), 8.4 s (E4) and from 17.3 s down to 4.9 s over
  the instrument.
- [maker] A patent states vibraphone bars ring for roughly 30 s at the low end and 6 s at the high
  end of a three-octave instrument (what "ring" means there is not defined). A conference paper on
  bar and resonator coupling notes that more radiated sound comes with a shorter decay. — [US patent
  4,411,187](https://patents.google.com/patent/US4411187); [Sociedad Española de Acústica, 2022,
  ID-187](https://documentacion.sea-acustica.es/publicaciones/Elche22/ID-187.pdf)
- [secondary] Marimba bars are undercut so that the first overtone is the fourth harmonic (two
  octaves up); the next is "close to the 10th harmonic". Xylophone bars are cut shallower, first
  overtone on the third harmonic. The tube under a bar is tuned to the bar's fundamental; a closed
  tube resonates at odd harmonics only, so it reinforces a xylophone's third harmonic and not a
  marimba's fourth. — [HyperPhysics, "Xylophone and
  Marimba"](https://hyperphysics.gsu.edu/hbase/Music/xylo.html). The same page gives the upper
  overtone as "48/5 if just intervals are used" and as three octaves plus a minor third (9.6), which
  disagrees with its own "10th harmonic" (three octaves plus a major third).
- [maker] Yamaha: the low end of a concert marimba is tuned so that the first overtone is four times
  the fundamental and the next ten times. — [Yamaha, "The Structure of the
  Marimba"](https://www.yamaha.com/en/musical_instrument_guide/marimba/mechanism/mechanism003.html)
- [secondary] Church bells: the five lowest partials are the hum, prime, tierce, quint and nominal;
  in "true-harmonic" tuning the hum is two octaves below the nominal, the prime one octave below,
  the tierce a minor third and the quint a fifth above the prime. The strike note is a virtual
  pitch: it is set mainly by the nominal, superquint and octave nominal, which stand close to 2 : 3
  : 4 of a missing fundamental, and only slightly by the low partials. Terhardt and Seewann compared
  listening tests on 137 bells with a virtual-pitch algorithm and concluded that pitch could not be
  predicted better than about 15 cents. In small bells the hum sets the pitch; in large bells a
  "secondary strike" a fourth or a major third above can dominate. One measured bell (Great Bede):
  hum 102.5 Hz, prime 205.5, tierce 246, quint 306, nominal 409.5, octave nominal 836 Hz. The page
  gives no listener counts. — [W. Hibbert, "The musical pitch of
  bells"](https://www.hibberts.co.uk/?p=665); [Hibbert, "The musical sound quality of church
  bells"](https://www.hibberts.co.uk/the-musical-sound-quality-of-church-bells/)
- [secondary] Bell doublets: a bell that is not perfectly symmetrical sounds some modes at two close
  frequencies, and the pair beats (Hibbert's example: 440 and 445 Hz, five beats a second); striking
  on a node of one of the pair silences it. Hibbert's sound examples with doublets on the prime and
  nominal are described as giving a "medieval" sound. Bells ring longest on the hum, and higher
  partials decay faster. — [Hibbert, "Doublets or warble in
  bells"](https://www.hibberts.co.uk/doublets-or-warble-in-bells/)
- [secondary] Tubular bells: the strike note is a virtual pitch made by modes 4, 5 and 6, whose
  frequencies stand as 9² : 11² : 13² = 81 : 121 : 169, near enough to 2 : 3 : 4; the heard pitch is
  an octave below mode 4 and no mode vibrates there. — [HyperPhysics, "Tubular
  Bells"](https://hyperphysics.gsu.edu/hbase/Music/tbell.html); [Hibbert, "Tubular
  bells"](https://www.hibberts.co.uk/tubular-bells/)
- [measured] Kalimba tines: Chapman measured a strong fundamental and one dominant inharmonic
  overtone, at about 5.3 to 5.9 times the fundamental on one small kalimba (2006), "sensitive to the
  details of the mounting geometry", and about 5.9 to 6.8 on a Hugh Tracey kalimba (ASA, 2008). The
  ideal clamped-free beam gives 6.267. Later JASA abstracts note quickly decaying harmonic content
  in recordings that the simple beam model does not predict. — [Chapman, Canadian Acoustics,
  2006](https://jcaa.caa-aca.ca/index.php/jcaa/article/view/1805); [Chapman, ASA 155th meeting lay
  paper](https://acoustics.org/pressroom/httpdocs/155th/chapman.htm)
- [maker] Vibraphone motor: Yamaha describes the rotating discs at the top of each resonator as
  causing "a small fluctuation in pitch" along with the change in volume. A patent's inventors claim
  the discs never fully close the tube, so the swing is less than from full resonance to none. No
  measurement of modulation depth was found. — [Yamaha, "Anatomy of a
  vibraphone"](https://hub.yamaha.com/anatomy-of-a-vibraphone); [US patent
  7,732,691](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/7732691)
- [study] Traer, Cusimano and McDermott (DAFx 2019) build impact and scraping sounds from
  distributions fitted to measured object acoustics and report, in the abstract, that "perceptual
  experiments show" the sounds are realistic and convey material, mass and motion. The design and
  listener counts were not read. — [DAFx paper
  archive](https://dafx.de/paper-archive/details/MitGzTkeKmKIhQw6HybCxg)
- [computed] `f32` rounding of sonido's resonator coefficients alone moves a mode's pitch by up to
  about 0.04 cents at 262 Hz, 0.3 cents at 98 Hz, 0.7 cents at 65 Hz, 1.3 cents at 49 Hz and 5 cents
  at 24.5 Hz (half a unit in the last place of `2r·cos ω` at 48 kHz, T60 5 s; the code's own `f32`
  arithmetic can add as much again). Rings uses state-variable filters instead of this direct form.

### Inferences

- Damping is where the evidence points. The one study read found listeners sort bar sounds by pitch
  and by damping, heard as decay time together with brightness. sonido's decay times are hand-set
  per preset, the same at every pitch in the engine, with one value per mode. A decay law per
  material (how fast loss grows with frequency) and per pitch would move all the modes of a voice
  together the way a material does. Rings gets this from two numbers (a base Q and a per-partial
  loss); Chaigne and Doutaut get it from two damping terms.
- sonido's vibraphone rings 3.2 s on its fundamental, like STK's 3.1 s. The one measured vibraphone
  found rings 5 to 17 s, and a patent says 6 to 30 s. A real bar with the pedal down seems to ring
  about two to five times longer than either code. Whether the measured instrument was freely
  ringing is not stated, so this is a lead to check against a recording, not a correction.
- Sources disagree on the marimba's third mode (9.6, 9.9, 10, 10.65). It is a voicing choice. STK's
  vibraphone (1, 2.01, 3.9, 14.37) is not the 1 : 4 : 10 of the makers and of the one measurement;
  nobody here has heard which reads as a vibraphone.
- sonido's crystal bowl borrows the free bar's ratios (2.756, 5.404, 8.933, 13.344), which lie close
  to a bowl's (theory 2.83, 5.42, 8.77, 12.87; STK's measured 2.99, 5.70, 9.0, 12.8). The ratios are
  defensible. What a bowl has and the patch lacks is the split pairs, 3 to 14 cents apart in STK's
  table, and friction that locks onto the lowest mode.
- Single resonators cannot beat. One extra resonator per audible mode, a few cents away, is what
  both the bowl and the bell literature name as the source of the warble.
- "Bowed" in sonido is noise into the bank. Elements' eight banded waveguides with a friction table
  are a small, MIT-licensed step up that self-oscillates on chosen modes, which is what rubbing a
  bowl does.
- Brightness should follow force. With Hertz's contact law a harder blow is a shorter one, so a
  louder note is a brighter one (a textbook consequence of the law that Chaigne and Doutaut use; its
  numbers were not checked here). sonido's pulse length is fixed per patch; tying part of the
  hardness to velocity is the cheap form of this.
- STK mixes some of the strike itself into the output, and has one mode that does not move with the
  note (2443 Hz in the marimba): a body or mallet sound that stays put while the bars change. sonido
  has neither.
- sonido's kalimba at 6.267 and 17.55 is the ideal beam; measured tines range from 5.3 to 6.8 and
  differ from tine to tine. A small spread per note is a candidate for "real".
- The chord bell has partials at 2, 3 (as twice the tempered fifth, 2.997) and 4 times its root: the
  same 2 : 3 : 4 that gives real bells and chimes their strike note. By the virtual-pitch account
  its pitch should read as the root. That is a prediction, not a hearing.
- The direct-form resonator in `f32` is accurate to under a cent down to about 55 Hz, and drifts
  below that. The chord bell's hum under a low root is the first place it would show. A test that
  measures each mode's pitch in cents at the lowest notes would guard it.

### Gaps

- Mallet contact times and force-pulse shapes from measurement: searched, not found.
- Decay times per mode for marimba, glockenspiel and celesta bars, and for bell partials: not found.
  For the vibraphone there is one conference paper with the playing conditions unstated.
- Depth and rate of the vibraphone motor's tremolo, measured: not found.
- Whether listeners can tell a modal bank from a recording, and which ingredient matters most
  (number of modes, pairs, strike noise, body): the one study that seems to test realism (Traer et
  al.) was read only as an abstract.
- Adrien's 1991 chapter, IRCAM's Modalys, Bilbao's finite-difference book and his plate and gong
  models, Pianoteq's modelled mallet instruments: not checked.
- Celesta: no acoustic source was found; sonido's table (a free bar with fast-dying overtones) is
  unverified.

## 2. FM bells and electric pianos, plucked strings, efficient alternatives, anti-aliasing

### Takeaway

sonido's FM engine is plain phase modulation with no operator feedback and no band-limiting, and its
plucked string is the basic Karplus-Strong loop with linear interpolation; Mutable Instruments' open
code goes further on the string, and has a six-operator FM engine and a chord engine to compare
with. The literature on this question was not opened in this session.

### Cited Findings

- [code] sonido's `Fm4Op` computes `sin(phase + modulation)` with `libm::sinf` per operator, six
  routings, and no feedback path, oversampling or limit on the index by pitch (a search of the file
  for those words finds none). Its factory bell uses ratios 1 : 3.5 : 2 : 1.414; its glass electric
  piano puts one modulator at ratio 14. — [sonido, `crates/sonido-synth/src/fm.rs` and
  `poly_engine.rs`, read locally 2026-12-09; link not
  fetched](https://github.com/ampactor-labs/sonido/blob/main/crates/sonido-synth/src/fm.rs)
- [code] sonido's `PluckVoice`: one period of noise, low-passed and combed for pick position; a
  delay line read with linear interpolation; a one-pole low-pass in the loop; half a sample
  subtracted from the delay to allow for the filter; loop gain set from a decay time. — [sonido,
  `crates/sonido-synth/src/pluck.rs`, read locally 2026-12-09; link not
  fetched](https://github.com/ampactor-labs/sonido/blob/main/crates/sonido-synth/src/pluck.rs)
- [code] Mutable Instruments Rings' string, for comparison: a delay line read with Hermite
  interpolation, a FIR damping filter plus a second-order low-pass whose own delay is compensated in
  the loop length, an all-pass "stretch" section for stiffness, a curved-bridge non-linearity for
  sitar-like buzz, and noise modulation of the delay at extreme settings. — [pichenettes/eurorack,
  `rings/dsp/string.cc`](https://github.com/pichenettes/eurorack/blob/master/rings/dsp/string.cc)
- [code] Mutable Instruments Plaits ships, as separate engines in MIT-licensed code, a two-operator
  FM engine, a six-operator FM engine, a modal engine, a string engine, a wavetable engine, an
  additive engine and a chord engine, among others. — [pichenettes/eurorack,
  `plaits/dsp/engine`](https://github.com/pichenettes/eurorack/tree/master/plaits/dsp/engine) and
  [`engine2`](https://github.com/pichenettes/eurorack/tree/master/plaits/dsp/engine2)
- [code] Dexed is a DX7 companion whose sound engine is Google's music-synthesizer-for-android
  ("msfa"). — [asb2m10/dexed README](https://github.com/asb2m10/dexed)
- [measured] Local, by the sketch: the plucked string's chords had peaks about 27 dB above their RMS
  over 1.6 s, and were 13 dB under their own average after the first half second; it could not be
  mastered to −11 LUFS. — [the sketch's page](../../sketches/sonido-alarm/README.md)

### Inferences

- A linear interpolator inside a string loop is itself a low-pass whose strength depends on the
  fractional part of the delay, so sonido's string will decay at different rates on neighbouring
  pitches, and its half-sample correction is exact only at low frequencies. The usual cures are an
  all-pass or a higher-order interpolator; Rings uses Hermite. This is standard signal-processing
  reasoning, not a measurement of sonido.
- sonido's FM voices have no guard against sidebands above half the sample rate. The 14× modulator
  of the glass electric piano on a high note is the case to measure first.
- The plucked string's 27 dB between peak and RMS says its tone dies too fast for a loud master. A
  string with a longer, two-stage decay (the stiffness and damping controls Rings has) is the
  direction, before any limiter.

### Gaps

- Chowning's 1973 paper and his bell recipe, the DX7's algorithms and famous patches, Jaffe and
  Smith's extensions to Karplus-Strong, commuted synthesis, modern alternatives, and the measured
  audibility of aliasing in FM and wavetables: not checked in this session.

## 3. Timbre matched to tuning: chords of struck inharmonic voices

### Takeaway

Sethares' model says consonance follows the partials, and a large study (4,272 people) confirms that
changing the spectrum moves the intervals people like, and adds that people like slow beats and so
prefer slight mistuning to exact just ratios. Run on sonido's own mode tables, the model says just
tuning buys a tuned-bar voice (1 : 4 : 10) under 5 % less roughness on the alarm's chords, that the
gain sits in one collision between two weak partials, and that free-bar voices (glockenspiel,
celesta, crystal bowl) are out of tune with themselves whatever the tuning. No listening study on
struck, decaying chords was found.

### Cited Findings

- [model] Sethares: the dissonance of two partials follows Plomp and Levelt's curve (zero at unison,
  a maximum at a small separation, falling beyond), summed over all pairs of partials. For a
  harmonic timbre with six partials the minima fall at 1:1, 2:1, 3:2, 4:3, 5:4 and 5:3. A timbre and
  a scale are "related" when the timbre's dissonance curve has its minima at the scale's steps; "up
  to half of the local minima occur at intervals" that are ratios of two partials. For a stretched
  spectrum the minima follow the stretched octave. The page reports no formal listening test of the
  model. — [Sethares, "Relating Tuning and Timbre"](https://sethares.engr.wisc.edu/consemi.html)
- [model] The published code: `d = min(a1, a2)·(5·e^(−3.51·s·Δf) − 5·e^(−5.75·s·Δf))` with `s = 0.24
  / (0.0207·f_low + 18.96)`, so the amplitude of a pair is the smaller of the two. — [Sethares,
  "Computer programs"](https://sethares.engr.wisc.edu/comprog.html)
- [study] Marjieh, Harrison, Lee, Deligiannaki and Jacoby, Nature Communications 15, 2024, article
  1482: 23 online experiments, 4,272 participants from the United States and South Korea, 235,440
  judgments of how pleasant two-tone (and some three-tone) sounds are. Stretching or compressing the
  harmonic series stretched or compressed the pattern of liked intervals. A synthetic bonang tone (a
  Javanese gong, four partials) over a harmonic tone gave a pattern "that aligns with the slendro
  scale", "even for participants with little or no prior experience with this scale" (170
  participants). Listeners preferred "slight deviations from just intonation"; with the upper
  harmonics removed (pure tones) that preference was "eliminated, resulting in relatively flat
  consonance curves", which the authors take as liking of slow beats. Their model combines "liking
  of harmonicity, disliking of fast beats (roughness), and liking of slow beats". Participants with
  more than two years of music-making gave more differentiated ratings (198 participants). It does
  not show: anything about struck, decaying tones, about chords of four or five notes in a
  progression, or about learning; the tones were synthetic and steady, the listeners online, the
  judgment pleasantness of an isolated sound. The authors name as the model's main limit that it
  under-predicts how much removing harmonics flattens the octave. — [Marjieh et al.
  2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11258268)
- [secondary] A church bell's tierce is a minor third above the prime, and carillon founders usually
  tune it as an equal-tempered major sixth below the nominal. — [Hibbert, "The musical sound quality
  of church bells"](https://www.hibberts.co.uk/the-musical-sound-quality-of-church-bells/)
- [secondary] The major-third bell: Lehr and Schoofs (Eindhoven) with the Eijsbouts foundry made the
  first bell with a major-third tierce in 1985; Lehr and others, "A carillon of major-third bells",
  Music Perception 4, 1987, 243–280. The paper was not read. — [The Diapason, carillon
  news](https://thediapason.com/content/carillon-news-26); [a reference list citing the 1987
  paper](https://link.springer.com/doi/10.1007/978-3-319-47292-8_9)
- [anecdote] A 2005 post to a bell historians' list says the major-third carillon was a commercial
  failure: music written for minor-third bells "yielded an unpleasant sound" on major-third bells,
  and only three were made. — [bell-historians list, November
  2005](https://lists.ringingworld.co.uk/pipermail/bell-historians/2005-November/009572.html)
- [measured] On the one measured vibraphone, C4 and E4 struck together showed a beat that the
  authors give as 12.5 Hz and a slower decay rate (0.489 per second) than either note alone (1.204
  and 0.819); the triad C4 E4 G4 showed 6.25 Hz. Their frequency grid was 6.25 Hz, and their
  explanation is arithmetic on grid frequencies, so the rates are coarse. — [Wang et al.,
  ICSV19](https://val.npust.edu.tw/wp-content/uploads/2021/11/259-ICSV-Discussions-of-Sound-Characteristics-of-Vibraphone-by-Different-Playing-Techniques.pdf)
- [computed] Sethares' measure, with his constants, on the sketch's chords built from sonido's mode
  tables and gains (steady partials; decay ignored). Just tuning (5-limit: major third 5/4, fifth
  3/2, minor seventh 16/9, flat ninth 16/15 above the octave) against equal temperament:

| Chord, as the sketch voices it | Vibraphone table (1 : 4 : 10) | Free-bar table (glockenspiel) | Harmonic tone, 6 partials at 1/n |
|--------------------------------|-------------------------------|-------------------------------|----------------------------------|
| G7: G2 B3 D4 F4                | just is 3.7 % lower           | 1.1 % lower                   | 3.5 % lower                      |
| G7♭9: G2 B3 D4 F4 A♭4          | 4.6 % lower                   | 1.4 % lower                   | 3.0 % lower                      |
| C: C3 C4 E4 G4                 | 4.4 % lower                   | 1.3 % lower                   | 10.7 % lower                     |

- [computed] With the seventh as 7/4 (the chord as 4 : 5 : 6 : 7 over G) the model's dissonance of
  G7 is 1.9 % higher than equal temperament in the vibraphone table and 4.3 % higher in the free-bar
  table.
- [computed] Minima of the model's two-note curve between a unison and 2.6 (lower note C4). Harmonic
  tone: 316, 386, 498, 702, 884, 1200 and 1586 cents, the just intervals. Vibraphone table: none
  inside the octave; a shallow one at 1203 cents and a sharp one at 2.5 (1586 cents, the just major
  tenth, where the lower bar's 10× meets the upper bar's 4×). Free-bar table: 594, 695, 870, 987,
  1166, 1388 and 1565 cents, so its smoothest "octave" is 34 cents narrow and the true octave is not
  a minimum.
- [computed] The one tuning-sensitive collision in a tuned-bar major chord: the root bar's third
  mode (10 f) against the second mode of a third placed a tenth above (4 × 2^(16/12) f = 10.079 f in
  equal temperament). They beat at 0.0794 × f_root: 7.8 Hz under G2, 10.4 Hz under C3. In just
  tuning they coincide. In sonido's table these two partials have gains 0.07 and 0.22 and T60s of
  0.45 and 1.1 s.
- [computed] The flat ninth in the sketch's rung 3: the G2 bar's second mode is 392.0 Hz and A♭4 is
  415.3 Hz, 23.3 Hz apart. Sethares' curve at 392 Hz peaks at 24.9 Hz apart, so that pair sits at
  the model's maximum of roughness. In rung 4 the A♭ is an octave higher (830.6 Hz); the nearest
  partials of the other bars are 980.0 and 987.8 Hz, about 150 Hz away, where the model gives 15 %
  of the peak value.

### Inferences

- For a tuned bar (1 : 4 : 10) the partials are so sparse that, inside an octave, the model sees no
  difference between just and tempered intervals: roughness comes from fundamentals that are close
  together, and from a bar's 4× and 10× partials landing near another bar's. Just tuning matters by
  voicing. In the sketch's voicings its whole modelled gain is under 5 %, and most of it is the 7.8
  or 10.4 Hz beat between two weak, short partials. So equal temperament costs a tuned-bar voice
  little in roughness. The model ignores decay, and nobody has listened.
- The large study says people like slow beats and dislike fast ones. Beats of 8 to 10 Hz on partials
  that last under a second are neither clearly slow nor long. Whether that collision reads as
  shimmer, as roughness or not at all is for ears; a pair of files, just and tempered, would settle
  it.
- The same study argues against treating exact just intonation as the most beautiful: listeners
  preferred slight deviations when the tones had harmonics. That supports a little deliberate
  beating (split pairs, a detuned double) as richness.
- Free-bar spectra (sonido's glockenspiel, celesta and crystal bowl tables) have their smooth
  intervals at 695, 870 and 1166 cents, not at the fifth, sixth and octave. Octaves and chords in
  those voices carry roughness that no tuning of the fundamentals removes. This is Sethares' own
  example, and it is why makers undercut marimba and vibraphone bars to 1 : 4 : 10. For teaching
  harmony the tuned-bar tables are the right family; a glockenspiel-like voice is better kept to
  single lines or to a high register where its upper partials die fast.
- The chord bell's design (every partial a chord tone) is the reverse of what a real bell does: a
  real bell carries a minor third whatever is played. The anecdote about major-third carillons is a
  warning in the other direction: a voice that carries a major third sounds wrong when the music is
  minor. sonido's chord bell takes the third as an argument, which avoids both; on a dominant
  seventh or a flat ninth the question of which third the bell should carry is open.
- The flat ninth's bite in rung 3 comes, in the model, from the root bar's own second mode sitting a
  semitone under the A♭. Moving the A♭ up an octave (rung 4) removes most of that roughness, so rung
  4 may be smoother than rung 3 although the ladder means it to pull harder. The ladder's rise then
  rests on rhythm and register, not roughness. A bet from a model, not a hearing.

### Gaps

- No listening study was found that compares just and tempered chords in struck, decaying or
  inharmonic voices.
- Plomp and Levelt's 1965 paper, Sethares' book, Lehr's 1987 paper and the older studies of tuning
  preference (for example on beating major thirds) were not read.
- Roughness and clarity of chords by register and spacing: only the model above; no study was
  checked (see question 4 for Huron).

## 4. Hearing the voices of a chord

### Takeaway

In one timbre listeners follow about three voices; at four, errors rise to about half, and inner
voices are the hardest. The evidence read supports four levers: fewer voices at once, a different
timbre for the voice that matters, the top position, and onsets that are not together. One finding
fits a ringing instrument closely: people hear which way one note of a chord moved by a step even
when they cannot pick that note out.

### Cited Findings

- [secondary] Huron, "Voice denumerability in polyphonic music of homogeneous timbres", Music
  Perception 6(4), 1989, 361–382, as reported by a later paper: with Bach's polyphony in one timbre,
  errors in counting the voices and in recognising the entry of a single voice rose "from around ten
  percent for three-voice mixtures to around 50 percent for four-voice mixtures". Huron's later
  "limited density" principle: tracking becomes hard when more than three voices sound at once.
  Huron's paper and its listeners were not read. — [Siedenburg, Goldmann and van de Par
  2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8079728)
- [study] Siedenburg, Goldmann and van de Par, Frontiers in Psychology 12, 2021: 19 younger
  normal-hearing listeners and 8 older hearing-aid users heard a cue from an inner voice (alto or
  tenor) of Bach's Art of the Fugue, then 5 s of 2, 3 or 4 voices, and judged whether a half-second
  tremolo fell on the cued voice or another. Correct answers fell with the number of voices (0.83,
  0.72, 0.63). Four different instruments (flute, violin, horn, bassoon) in place of a string
  quartet helped the younger listeners at three and four voices and not at two: about 72 % correct
  against about 56 % at four voices. The older listeners gained little. A measure of musical
  training did not improve the fit. It does not show: anything for upper or lower voices (only inner
  voices were targets), for struck sounds (the instruments were sustained), or for one loudspeaker
  (each voice had its own). — [Siedenburg, Goldmann and van de Par
  2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC8079728)
- [study] Trainor, Marie, Bruce and Bidelman, Hearing Research, 2014: in adults, and in infants, the
  brain's response to a wrong note is larger when it falls in the higher of two simultaneous voices;
  a model of the auditory nerve predicts this "across a wide range of interval spacings and
  registers", so the authors place the effect's origin in the ear itself. They cite earlier
  behavioural studies in which changes were detected best in the highest of several voices. —
  [Trainor et al.
  2014](https://trainorlab.mcmaster.ca/publications/pdfs/High%20voice%20superiority%20effect%20Hearing%20Research%202014.pdf)
- [secondary] Onset asynchrony: reviews place the asynchrony needed for two sounds to be heard as
  separate events at roughly 20 to 40 ms, citing Rasch (1978) and Dannenbring and Bregman (1978).
  Rasch (Acustica 40, 1978) also studied how asynchrony lowers the masking of one note by another. —
  [Turgeon, Bregman and Roberts
  2005](https://webpages.mcgill.ca/staff/Group2/abregm1/web/pdf/2005_Turgeon_Bregman_Roberts.pdf);
  [Bregman, Ahad and Kim
  1994](https://webpages.mcgill.ca/staff/Group2/abregm1/web/pdf/1994_Bregman_Ahad_Kim.pdf)
- [secondary] Demany and Ramos, "On the binding of successive sounds: Perceiving shifts in
  nonperceived pitches", JASA 117, 2005, 833–841, as its abstract was returned by search: the
  components of a 300 ms chord of equal pure tones with the same onset are hard to hear out
  (listeners could not tell whether a following tone had been in the chord or halfway between two of
  its tones), yet when the following tone was about a twelfth of an octave above or below one
  component they could tell the direction: "it is possible to perceive a shift in a nonperceived
  frequency/pitch". A follow-up (Demany, Pressnitzer and Semal, 2009) found the shift detected best
  at about 120 cents. Listener counts were not read; the tones were pure and steady. — [author page
  listing the paper](https://scite.ai/authors/christophe-ramos-ajz0wx)
- [study] Marjieh and others (see question 3): listeners with more than two years of music-making
  gave more differentiated consonance judgments than those with less. — [Marjieh et al.
  2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11258268)

### Inferences

- The sketch's dominant chords have four and five notes in one voice, struck together. By Huron's
  figure, as reported, a listener will not follow five voices and will miss about half the time at
  four. The lesson cannot rest on hearing each voice inside a struck block chord.
- Hold the common tone and move one voice. If the ear detects the direction of a step in one note of
  a chord without hearing the note itself, best near 120 cents, then the semitone and whole-tone
  steps of voice leading (B to C, F to E, A♭ to G) are the right size, provided the other notes do
  not restrike at the same moment. A ringing instrument can do this: let G ring through from G7 to
  C, and strike only what moves. That inference stretches a result on steady pure tones to decaying
  bars; it is untested.
- Give the voice being taught a different timbre. The only measured gain read is 56 % to 72 % at
  four voices for young listeners, with sustained instruments. The chord bell against the bars, or
  one FM voice among bars, is this lever.
- Put the voice being taught on top when it can be. The high-voice advantage is the most solid
  finding here (adults, infants and a model of the ear). Revoicing so that the leading tone or the
  seventh is the top note costs nothing in harmony.
- Stagger the onsets. 20 to 40 ms makes separate events, and the same strum lowers the peak of the
  chord (question 8). The moving voice can come first or last.
- Fewer notes: three or fewer sounding voices per chord while a voice leading is being shown, with
  the root an octave below as colour and not as a voice to follow.
- More differentiated judgments from trained listeners suggest that beginners need the cue made
  larger, not subtler.

### Gaps

- Huron's 1989 and 2001 papers, Rasch's own figures, Bregman's book, and studies of vibrato and of
  level differences for bringing out a voice were not read. (Huron's 2001 paper refused the
  connection. Search summaries speak of 10 ms of asynchrony beginning to help and 30 ms making notes
  clearly separate, but the page was not identified.)
- How arrangers, organ builders and synthesizer designers make inner voices audible: not checked.
  Nothing above comes from their practice.
- Spatial separation: the one study read gave every voice its own loudspeaker in all conditions, so
  it says nothing on the effect; a phone has one speaker.
- No study was found on hearing voice leading in struck, decaying chords, or over small speakers.

## 5. Small speakers

### Takeaway

Patent texts agree that a phone's speaker resonates near 800 to 1000 Hz and falls at 12 dB per
octave below, so every fundamental in the sketch's chords (98 to 415 Hz) is mostly lost and the
chord is carried by the bars' 4× and 10× partials. No measured response curve and no designer's
guidance for alarms was found; the one hard finding on waking favours a low, harmonically rich tone
over a high pure one.

### Cited Findings

- [maker] Patent texts, as summarised by search (which patent says which was not checked): a
  microspeaker's resonance is "typically around 1000 Hz" (about 800 Hz for a sealed 1 cm³
  enclosure); below it "the sound output of the micro-speaker falls at the rate of 12 dB per
  octave"; one says a smartphone speaker's output "drops by about 40-50 dB below 1000 Hz (e.g.,
  between 100-1000 Hz)"; designers often add a high-pass filter near 1 kHz to protect the driver. —
  [US patent 9,118,992](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9118992);
  [US patent 9,699,548](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9699548);
  [US patent 11,443,725](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/11443725)
- [measured] One journal study reports extending a tablet's response from 630 Hz down to 300 Hz with
  a ported design (abstract only). — [Journal of Mechanics, "Bass extension of microspeaker system
  on mobile
  device"](https://www.cambridge.org/core/journals/journal-of-mechanics/article/bass-extension-of-microspeaker-system-on-mobile-device/2F765A1986D3D93F3D8A365ACC4C8A7A)
- [secondary] Virtual bass systems add harmonics above a missing low note so that the ear supplies
  the pitch; they work either with a non-linear device in the time domain or with a phase vocoder;
  they are judged by listening tests, and simple objective scores were found to correlate weakly
  with those tests. A patent adds that virtual bass "cannot always adequately replace real bass". —
  [Moliner et al., DAFx
  2020](https://acris.aalto.fi/ws/portalfiles/portal/51973173/Eloi2020_Virtual_bass_DAFx2020.pdf);
  [a thesis on virtual bass systems](https://core.ac.uk/works/108090091)
- [secondary] The pitch of bells and chimes is itself a missing fundamental: partials near 2 : 3 : 4
  give a strike note an octave below the lowest of them, where nothing vibrates (see question 1). —
  [Hibbert, "The musical pitch of bells"](https://www.hibberts.co.uk/?p=665)
- [study] Waking: Bruck and Thomas compared a 520 Hz square wave with the usual 3100 Hz smoke alarm
  tone. In hard-of-hearing adults at 75 dBA the 520 Hz square wave woke 92 % and the 3100 Hz tone 56
  %. In 24 sober young adults, 31 % slept through the 3100 Hz alarm and none through the 520 Hz
  square wave. A review by the same group: "in all groups tested the high-pitched sound was the
  worst". It does not show: anything about music, pleasantness or mood on waking; the groups were
  small, the signals were fire alarms at fixed levels, and the work comes from one research group. —
  [Bruck and Thomas, Victoria University record](https://vuir.vu.edu.au/2059/); [Fire Safety Science
  9](https://publications.iafss.org/publications/fss/9/403); [SFPE, "The Basis for Recommending the
  520 Hz Fire Alarm
  Signal"](https://sfpe.connectedcommunity.org/publications/fpeextra/etarchives3/fpeetissue96)
- [computed] The sketch's dominant chord, in sonido's vibraphone table: fundamentals at 98, 247,
  294, 349 and 415 Hz; second modes at 392, 988, 1175, 1397 and 1661 Hz; third modes at 980, 2469,
  2937, 3492 and 4153 Hz.

### Inferences

- With a speaker that falls away below 800 to 1000 Hz, what a phone plays of a vibraphone chord is
  mostly the 4× partials (two octaves up, the same note name) and the 10× partials (three octaves
  and a just major third up, a different note name). The root G2 would be carried by a G at 392 Hz,
  still under the speaker's corner, and a B at 980 Hz. The bass of the harmony is the first thing a
  phone loses, and a tuned bar's upper partials do not rebuild it: 4 f and 10 f are the second and
  fifth harmonics of 2 f, a thin basis for a virtual pitch.
- To make a bass note read on a phone, give the ear what bells give it: partials at 2, 3 and 4 times
  the wanted pitch, or play the root one or two octaves up. The chord bell's layout (1, 1.26 or
  1.19, 1.5, 2, 3, 4 times the root) is nearer to this than a bar's 1 : 4 : 10. For G2 the partials
  2, 3 and 4 are 196, 294 and 392 Hz, still low for a phone; for G3 they are 392, 588 and 784 Hz.
  Not heard, not measured on a phone.
- The waking evidence and the speaker point the same way for register: energy around 500 Hz to 2.5
  kHz, in a tone with harmonics. A struck chord centred on the octave above middle C with strong
  second modes puts its energy there. This is a reading across from fire alarms; the adjacent
  research on melodic alarms was not part of this question.
- A phone may process the alarm itself (speaker protection, its own limiter). What that does to a
  struck chord at high volume is unknown here and can only be measured on the phone.

### Gaps

- Measured frequency responses and distortion of real phone speakers: not found (patent claims
  only).
- How ringtone and alarm designers voice chords and bass, and platform guidance on sound for small
  speakers: not checked.
- The region of harmonics that sets pitch most strongly, and how many are needed: not checked.

## 6. Rooms and reverberation

### Takeaway

sonido already has the two standard structures (an 8-line feedback delay network with a Hadamard
matrix, and a Dattorro plate). What the sources read add is a recipe for smoother density (diffusion
steps before the network, a gentler feedback matrix) and a caution: sonido's delay modulation moves
pitch by 1 to 4 cents on each pass, which is the size of the tuning differences this product
teaches. Nothing was found on which room keeps struck chords clear.

### Cited Findings

- [code] sonido's reverb: stereo pre-delay, a tapped delay for early reflections, eight delay lines
  (Freeverb's lengths, 1116 to 1617 samples at 44.1 kHz) mixed by a Hadamard matrix with a one-pole
  low-pass each, then all-pass diffusion. Each of the eight lines is modulated by a sine of depth
  0.3 ms at 0.3 to 1.3 Hz, "breaking metallic resonances"; the all-passes by 0.15 ms. Its plate
  reverb follows Dattorro (1997): four input all-passes and a figure-of-eight tank with modulated
  all-passes. — [sonido, `crates/sonido-effects/src/kernels/reverb.rs` and `plate_reverb.rs`, read
  locally 2026-12-09; link not
  fetched](https://github.com/ampactor-labs/sonido/blob/main/crates/sonido-effects/src/kernels/reverb.rs)
- [computed] A delay swept by a sine of depth A samples at rate f shifts pitch by up to 1200·log2(1
  + 2π·f·A/fs) cents. For sonido's 0.3 ms (14.4 samples at 48 kHz) that is ±4.2 cents at 1.3 Hz and
  ±1.0 cents at 0.3 Hz, on every pass through a line.
- [maker] Signalsmith's "Let's write a reverb" (2021, a designer's own account): several "diffusion
  steps", each a set of delays, a shuffle with polarity flips and a Hadamard matrix, feeding a
  feedback delay network mixed by a Householder matrix; at least 8 channels "for a high-quality
  output"; an example with four steps of 20, 40, 80 and 160 ms and feedback delays of 100 to 200 ms.
  Echoes blend into a continuous sound at "2000-4000 echoes/second". Too much mixing in the feedback
  "can lock the delays together", and "can move the eigentones of your reverb closer together,
  leaving gaps which colour the sound for longer decays". A chain of ten Schroeder all-passes has "a
  slight metallic edge". Modulating only some channels is enough, because the matrix spreads the
  detuned echoes to the rest. The article does not discuss the pitch change that modulation causes.
  — [Signalsmith Audio, "Let's write a
  reverb"](https://signalsmith-audio.co.uk/writing/2021/lets-write-a-reverb/)
- [secondary] The research line, by title and abstract only: Schlecht's feedback delay network
  toolbox (FDNTB, DAFx 2020), a collection of MATLAB functions with special feedback matrices,
  topologies and attenuation filters; Schlecht and Habets, "Feedback delay networks: echo density
  and mixing time" (IEEE/ACM TASLP 25(2), 2017, 374–383) and "Scattering in feedback delay
  networks"; the velvet-noise feedback delay network (DAFx 2020), which names as a known limit of
  these networks "the initial slow build-up of echoes", usually cured by more delay lines; Dal Santo
  and others, "Differentiable feedback delay network for colorless reverberation" (2023). — [FDNTB,
  DAFx 2020](https://dafx.de/paper-archive/details/JflJT6v2y-EDEwg9S4tJ7g); [Scattering in Feedback
  Delay Networks, arXiv 1912.08888](https://arxiv.org/pdf/1912.08888); [Velvet-noise feedback delay
  network](https://cris.fau.de/publications/313583863)
- [secondary] Clarity (C80, early against late energy with the line at 80 ms): one scheme calls C80
  below −1.6 dB bad clarity, −1.6 to +1.6 borderline and above +1.6 good, and notes that the
  relation to heard clarity is not linear; another source gives −2 to +2 dB as the usual target for
  symphonic music. A 2022 JASA study (Hidaka and Nishihara) found preferred ranges of reverberation
  time and clarity for piano and violin solos; its values were not read. Listeners divide: Barron
  (1988) found one group preferring intimacy and one reverberance, and a later study a split between
  definition and reverberance. — [Archives of Acoustics,
  2012](https://journals.pan.pl//Content/101570/PDF/06_paper.pdf); [AIP Scilight on Hidaka and
  Nishihara](https://www.aip.org/scilights/listening-for-favorable-concert-hall-conditions);
  [Haapaniemi and Lokki 2015](https://mediatech.aalto.fi/~ktlokki/Publs/Haapaniemi_pmmb_2015.pdf)
- [study] Stecker and Hafter (see question 7) suggest that the ear's discounting of a decaying tail
  "may be related to the parsing of auditory input into direct and reverberant sound". — [Stecker
  and Hafter 2000](https://spatialhearing.org/spacelab/reprints/stecker_hafter_2000.pdf)

### Inferences

- The lesson is a dominant that resolves. Whatever of G7♭9 still rings when C arrives puts B against
  C, F against E and A♭ against G, three semitones. The sketch damps the old bars over 150 ms, but a
  reverb tail is not damped with them. A room for this instrument wants a short decay, or a tail
  that is turned down when the harmony changes, and early reflections more than late reverberation.
  No study was found; this is reasoning from the harmony.
- Modulated delays of ±1 to ±4 cents per pass, piling up over a tail, are of the size of what the
  product teaches (a just fifth is 2 cents from a tempered one, a just major third 14). On long pure
  tones the wobble may be heard as chorus, and it blurs any comparison of tunings. Less modulation
  and more density by other means (diffusion steps, more lines) is the direction the sources point;
  whether sonido's present depth is audible on bars is for ears.
- sonido's reverb mixes its lines with a Hadamard matrix in the feedback, which Signalsmith's
  account warns can colour long decays; a Householder matrix in the loop with Hadamard diffusion
  before it is that author's recipe. It is one designer's claim, with code to compare against.
- A room adds energy after the strike and none to the peak, so some reverberation lowers the
  peak-to-loudness gap (question 8). The sketch's figures include its room; the room's share was not
  measured separately.
- On a phone's one small speaker in a bedroom the real room does the reverberating. Synthetic
  reverberation is for headphones and good speakers, and may be worth less on the alarm stream than
  its cost in clarity.

### Gaps

- Dattorro's, Jot's and Schlecht's papers were not read; delay-length rules, mixing-time figures and
  velvet-noise methods are known here only by title.
- No study was found on reverberation and the clarity of harmony in struck or ringing music, or on
  pre-delay for it.
- Whether sonido's modulation is audible on a held bar or bell: not measured, not heard.

## 7. Loudness of short sounds: what the standards measure, and how well they track struck, decaying sounds

### Takeaway

BS.1770 is a frequency-weighted mean square over 400 ms blocks with two gates, validated by loudness
matching on broadcast programme material; it has no model of how the ear weighs an attack against a
decay, and the one relevant study found a decaying sound is heard as quieter than the same energy
rising. No service normalises an alarm, and Android's own open-source alarm sounds, measured here,
sit around −14.5 LUFS with peaks at full scale: about where an unlimited struck chord sits when its
peak is at full scale.

### Cited Findings

- [standard] Recommendation ITU-R BS.1770-5 (11/2023) is the current revision (2006, 2007, 2011,
  2012, 2015, 2023). Annex 1: K-weighting in two stages (a shelving filter for the head, then the
  "RLB" high-pass), mean square, gating of 400 ms blocks overlapping by 75 %, an absolute threshold
  at −70 LKFS and a relative one 10 LU below the absolute-gated level. Annex 2: true peak. Annexes 3
  and 4 cover advanced sound systems and object-based audio (which parts are new in 2023 was not
  checked). Its own Note 1: "measured loudness is an estimation of subjective loudness and involves
  some degree of uncertainty depending on listeners, audio material and listening conditions". —
  [ITU-R BS.1770-5](https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.1770-5-202311-I!!PDF-E.pdf)
- [standard] What it was validated on (BS.1770-5, attachment to Annex 1): listeners matched the
  loudness of each sequence to a reference. First dataset: 96 monophonic sequences from "actual
  broadcast material" (music, speech in several languages and more), five sites, 97 listeners, one
  loudspeaker in front; the mono measure Leq(RLB) correlated with the matches at r = 0.982. Second
  dataset, after proponents objected that the signals were not broad enough: 96 more mono sequences,
  20 listeners. Third: 144 sequences (48 mono, 48 stereo, 48 multichannel), 20 listeners, the
  reference "English female speech with stereo ambience and low-level background music". Nothing in
  the attachment speaks of isolated struck or impulsive sounds. — [ITU-R
  BS.1770-5](https://www.itu.int/dms_pubrec/itu-r/rec/bs/R-REC-BS.1770-5-202311-I!!PDF-E.pdf);
  [Soulodre, "Evaluation of Objective Loudness Meters", AES 116th Convention,
  2004](https://aes2.org/publications/elibrary-page/?id=12790)
- [computed] K-weighting from the standard's 48 kHz coefficients, relative to 1 kHz: −4.8 dB at 49
  Hz, −1.9 at 98 Hz, −1.4 at 131 Hz, −0.8 at 262 Hz, −0.6 at 523 Hz, +1.3 at 1.5 kHz, +2.4 at 2 kHz,
  +3.1 at 3 kHz, +3.3 from 4 kHz up. Energy above 2 kHz counts about 3 dB more than the same energy
  at 300 Hz.
- [standard] EBU Tech 3341 version 4 (November 2023; "editorial and formatting changes" over version
  3 of 2016): momentary loudness is a sliding rectangular 0.4 s window, not gated; short-term is a
  sliding 3 s window, not gated; integrated uses the BS.1770 gate; "If the end of an integrated
  loudness measurement lies within a gating block, the incomplete gating block shall be discarded."
  A meter must show the maximum momentary and maximum short-term values. Version 2 (2011) moved the
  relative gate from −8 to −10 LU. Table 1 lists 23 minimum-requirement test signals with ±0.1 LU
  tolerance on loudness: cases 1 to 6 are steady and stepped 1 kHz tones, 7 and 8 real programme, 9
  to 13 the short-term and momentary windows (case 14 was not read), 15 to 23 true peak. — [EBU Tech
  3341](https://tech.ebu.ch/docs/tech/tech3341.pdf)
- [standard] EBU R 128 is at version 5 (November 2023), with supplements s1 (short-form content such
  as adverts), s2 (streaming), s3 (radio) and s4 (cinematic content). — [EBU R 128
  v5](https://tech-qual.ebu.ch/files/live/sites/tech/files/shared/r/r128v5_0.pdf); [EBU loudness
  publications](https://tech.ebu.ch/loudness)
- [standard] ISO 532-3:2023 (first edition, July 2023), the Moore-Glasberg-Schlittenlacher method,
  calculates loudness of stationary and time-varying sounds, and names "impact sounds such as
  gunshots and sonic booms" among them; a single overall loudness for a time-varying signal longer
  than 5 s is outside its scope. A second edition was in draft when the ISO page was read. — [ISO
  532-3:2023](https://www.iso.org/standard/69856.html)
- [study] Stecker and Hafter, "An effect of temporal asymmetry on loudness", JASA 107, 2000,
  3358–3368: sounds with a fast attack and slow decay were compared with the same sounds reversed in
  time. "For sinusoidal (330–6000 Hz) and broadband noise carriers," the slow-attack, fast-decay
  sounds "were louder than" the fast-attack, slow-decay sounds "of equal energy"; the difference was
  largest just after hearing a decaying sound. The authors say this is "not compatible with
  automatic gain control, power-spectrum models of loudness", and relate it to hearing a decay as
  the room's and not the source's. Three listeners in the paired-comparison experiment; eight in the
  pure-tone condition of the magnitude-estimation experiment. The size in dB was not extracted. It
  does not show how large the effect is for musical strikes several seconds long, or for chords. —
  [Stecker and Hafter 2000](https://spatialhearing.org/spacelab/reprints/stecker_hafter_2000.pdf)
- [study] Pestana, Reiss and Barbosa, AES 134th Convention, 2013, paper 8813: on single tracks of
  multitrack music, BS.1770 "often underestimated" the loudness of percussive material with limited
  high-range bandwidth (hi-hats, shakers, tambourines); the authors call this an initial finding
  from informal observation, and propose changed parameters that an expert panel preferred for
  equal-loudness mixes. Listener count not read. — [Pestana, Reiss and Barbosa
  2013](https://repositorio.ucp.pt/bitstreams/1c9322a9-804b-4997-a250-b83a271d47bb/download)
- [secondary] Sottek and Moll (Euronoise 2015, abstract): loudness predictions "for some impulsive
  sounds do not match the ratings" of normal-hearing listeners. This concerns loudness models for
  noise, not BS.1770 and not music. — [Sottek and Moll, Euronoise
  2015](https://cdn.head-acoustics.com/fileadmin/data/global/Abstracts/Abstract-Euronoise-2015-Loudness-perception-and-modeling-of-impulsive-sounds.pdf)
- [maker] Spotify (its page for artists, read 2026-12-09): "We adjust tracks to −14 dB LUFS,
  according to the ITU 1770 standard"; keep true peak below −1 dBTP, and "If your master is louder
  than −14dB integrated LUFS, keep True Peak below −2dB"; Premium listeners can choose Loud (−11),
  Normal (−14) or Quiet (−19); only Loud uses a limiter, "set to engage at −1 dB (sample values),
  with a 5 ms attack time and a 100 ms decay time"; quiet tracks are raised only as far as their
  peaks allow, leaving 1 dB "for lossy encodings". — [Spotify for Artists, "Loudness
  normalization"](https://support.spotify.com/us/artists/article/loudness-normalization/)
- [secondary] Apple Music's Sound Check is commonly given as about −16 LUFS and YouTube as about −14
  LUFS; no official page was found in this session, and third-party pages disagree on whether
  YouTube turns quiet material up. — [MeterPlugs on Apple's change to LUFS,
  2022](https://www.meterplugs.com/blog/2022/03/23/apple-switch-to-lufs.html); [iZotope, "Mastering
  for streaming platforms"](https://www.izotope.com/en/learn/mastering-for-streaming-platforms.html)
- [standard] AES77-2023 is the AES recommended practice for loudness of internet streaming and
  on-demand audio and replaces technical document TD1008 (2021), whose targets third parties report
  as −16 to −20 LKFS. The text of AES77 was not read (the page refused the request). — [AES
  standards news, AES77-2023](https://www.aes.org/standards/blog/2023/7/aes77-2023); [Telos Alliance
  summary](https://docs.telosalliance.com/docs/understanding-loudness-for-streaming-audio)
- [measured] Android's open-source stock alarm sounds, measured here on 2026-12-10: the 23 Ogg files
  in `data/sounds/alarms/ogg` of the Android Open Source Project's base framework, from its GitHub
  mirror, each streamed into ffmpeg 9.0.2 (`-af ebur128=peak=true`) without being saved. They are 12
  distinct recordings (several files measure alike):

| Recording (file names)            | Integrated, LUFS | True peak, dBTP | Peak over loudness, dB | Length, s | Channels |
|-----------------------------------|------------------|-----------------|------------------------|-----------|----------|
| Curium                            | −7.6             | +0.3            | 7.9                    | 8.4       | stereo   |
| Copernicium                       | −10.6            | 0.0             | 10.6                   | 8.8       | stereo   |
| Scandium, Timing                  | −12.4            | +0.4            | 12.8                   | 3.9       | stereo   |
| FireDrill, Krypton, Plutonium     | −13.8            | 0.0 to +0.2     | 13.8 to 14.0           | 5.0       | stereo   |
| Analysis, Barium                  | −14.4            | +0.1            | 14.5                   | 2.0       | stereo   |
| Neon, Nobelium                    | −14.8            | −0.1            | 14.7                   | 20.4      | stereo   |
| Platinum, Promethium              | −15.8            | −3.9            | 11.9                   | 6.7       | mono     |
| Cesium, Departure, Oxygen         | −16.5            | −2.4            | 14.1                   | 2.1       | stereo   |
| Carbon, Neptunium                 | −17.5            | −1.8            | 15.7                   | 6.0       | mono     |
| Hassium, Helium                   | −17.6            | +0.3            | 17.9                   | 8.8       | mono     |
| Osmium                            | −18.5            | −3.5            | 15.0                   | 2.4       | mono     |
| Argon, Fermium                    | −25.0            | −13.6           | 11.4                   | 7.0       | mono     |

- [measured] Read from that table: integrated loudness from −25.0 to −7.6 LUFS, median −15.3; seven
  of the twelve have a true peak at or above −0.1 dBTP; the peak stands 7.9 to 17.9 dB over the
  loudness, median 14.0 dB. A mono file reads 3 dB lower than the same sound in both channels of a
  stereo file; counting the five mono recordings as played through both channels, the median is
  −14.5 LUFS. The two-second files are loops, measured over one pass. These are the sounds in the
  open-source tree as mirrored on the day; what current Pixel, Samsung or Apple phones ship was not
  measured. — [aosp-mirror/platform_frameworks_base,
  `data/sounds/alarms/ogg`](https://github.com/aosp-mirror/platform_frameworks_base/tree/master/data/sounds/alarms/ogg)
- [measured] Local, by the sketch (2026-12-09): struck vibraphone chords mastered at −16 LUFS had
  their loudest strike 16.4 dB above the integrated loudness before limiting; at −11 LUFS with true
  peak at −2.5 dBTP the limiter took up to 16.4 dB off and more than 3 dB off 29 % of the sound; FM
  voices lost more than 3 dB on 8 to 10 % of the sound; the plucked string could not be levelled at
  −11 at all. Nobody has heard these recordings. — [the sketch's
  page](../../sketches/sonido-alarm/README.md)

### Inferences

- Integrated loudness is an average of energy over the blocks that pass the gates. A struck chord
  puts most of its energy in the first few hundred milliseconds, so its integrated loudness is set
  by the early ring, while its peak is set by the first millisecond. In the model of question 8 the
  peak of a four-note vibraphone chord stands 9.5 dB over its loudest 400 ms and 14.6 dB over its
  integrated loudness: the gap the sketch measured (16.4 dB) is what the physics of a decaying chord
  gives.
- Stecker and Hafter's result runs against struck sounds: for equal energy, a sound that decays is
  heard as quieter than one that swells. A meter that counts energy will then rate a ringing strike
  louder than it is heard, compared with a sustained or swelling sound. Pestana's informal finding
  (percussion underestimated) points the other way for dry, bright percussion. The evidence is thin
  and mixed, and none of it is on ringing chords. Equal LUFS across the ladder's rungs, as the
  sketch enforces, is a sound first step and not proof of equal loudness as heard, least of all
  between a struck voice and a sustained one.
- For strikes, maximum momentary loudness (the loudest 400 ms) describes "how loud the hit is"
  better than integrated loudness, which also depends on how long the ring is left before the next
  strike. It is in sonido's meter already.
- No service normalises an app's alarm. −11 LUFS is Spotify's "Loud" setting, where Spotify itself
  drops the true-peak rule and adds a limiter. The −2 dBTP ceiling the sketch borrows is Spotify's
  advice for lossy encoding of loud masters; an alarm played as PCM does not go through that
  encoder.
- Measured against Android's own alarms, −11 LUFS is louder than ten of the twelve recordings, and
  holding the peak 9 dB over the loudness is tighter than eleven of the twelve. Most of those alarms
  are peak-normalised to full scale with a gap near 14 dB, which an unlimited struck chord has by
  nature. An alarm at about −14.5 LUFS with its peaks near full scale would stand level with the
  median Android alarm at the same volume setting, with little or no limiting. This is evidence for
  the builder's choice of level, not a decision.
- K-weighting gives up to 3 dB to energy above 2 kHz. Two voices with the same peak can differ by a
  few LU by spectrum alone; a voice with strong second and third modes measures louder, and reads
  better on a phone (question 5).
- sonido's meter was checked on Tech 3341 cases 1 to 5; cases 9 to 23 (short-term, momentary and
  true peak) bear on short sounds and are still to run.

### Gaps

- The size of the ramped-against-damped effect in dB, and any study comparing BS.1770 with heard
  loudness for ringing struck sounds: not found.
- The time-varying loudness models (Glasberg and Moore; Zwicker; ISO 532-1 and 532-3) were not read
  or run; whether they rate a ringing chord differently from BS.1770 is unknown.
- What current phones' alarm sounds measure, and what a phone's own output processing does at alarm
  volume: not measured.
- Apple's and YouTube's official figures: not found.

## 8. Mastering struck sounds loud without killing the strike

### Takeaway

The gap between peak and loudness can be cut before any limiter: in a model of sonido's vibraphone,
a longer ring and a strummed onset take off 2 to 4 dB together, and a published phase-only filter
takes off up to 3.5 dB that sixteen trained listeners could not hear when its smear stayed under 4
ms. The evidence on limiting itself is thin (mild is harmless at equal loudness, heavier is
disliked), and on clipping against limiting only anecdote was found.

### Cited Findings

- [measured] The sketch at −11 LUFS: gain into the limiter +18 dB, up to 16.4 dB taken off, more
  than 3 dB off 29 % of the vibraphone's sound, and the windows' gains had to be 7.2 dB apart to
  come out level; at −16 LUFS the limiter took at most 2.9 dB and more than 3 dB off none of the
  sound. Sustained and FM voices needed much less. Not heard. — [the sketch's
  page](../../sketches/sonido-alarm/README.md)
- [computed] A model of one strike: sonido's resonator and mallet equations and its vibraphone
  table, G2 B3 D4 F4 at velocity 0.8, dry, 48 kHz, 1.6 s, measured with BS.1770 K-weighting and
  gating as the same signal in both channels. Struck together: the peak is 9.5 dB over the maximum
  momentary loudness and 14.6 dB over the integrated loudness. A single note: 9.7 dB (F4) to 11.4 dB
  (G2) over integrated.
- [computed] The same chord with each note delayed after the one below: 2 ms per note 14.4 dB, 5 ms
  13.4, 10 ms 13.3, 20 ms 12.7, 30 ms 13.0. With every decay time doubled: 12.4 dB. Halved: 16.5 dB.
  Softest mallet: 14.2 dB; hard mallet (0.9): 14.9 dB.
- [study] Välimäki, Fierro, Schlecht and Backman, "Audio Peak Reduction Using Ultra-Short Chirps",
  JAES 70(6), 2022, 485–494: two filters that change only the phase of a signal, so its spectrum is
  untouched: a short wideband chirp (Lynch, 1988) and the "phase rotator", a cascade of second-order
  all-passes (Orban and Foti, 2001, who reported 3 to 4 dB on speech). A blind test with 16
  experienced listeners (2 discarded on screening) rating similarity to a reference from 0 to 100
  "shows that the chirp must not be longer than 4 ms, so as not to cause any audible change in
  timbre". "The practical peak reduction obtained with the proposed methods spans from 0 to about
  3.5 dB", on a collection of short audio signals; the extended phase rotator did best. An earlier
  method (Parker and Välimäki, 2013; three Schroeder all-passes) averaged 2.5 dB on a small
  selection of instrument sounds, with a search over 100 settings per segment. It does not show what
  the reduction would be on a struck modal chord. — [Välimäki et al.
  2022](https://acris.aalto.fi/ws/portalfiles/portal/86964673/Audio_Peak_Reduction_Using_Ultra_Short_Chirps.pdf)
- [secondary] Croghan, Arehart and Kates, "Quality and loudness judgments for music subjected to
  compression limiting", JASA 132(2), 2012, 1177–1188, as summarised with Croghan's thesis: when
  loudness was left to vary with the processing, normal-hearing listeners on average preferred mild
  limiting; with loudness equalised, mild compression did not change judged quality and heavier
  compression was liked less; listeners differed. Listener count, material and thresholds were not
  read. — [University of Colorado record](https://www.colorado.edu/slhs/media/230)
- [anecdote] One engineer's informal ABX trial on drum-heavy music: limiting the peaks by 3 dB and
  by 6 dB was "hard to detect reliably", with the 6 dB version's loudest hits "slightly flatter".
  Uncontrolled, one listener. — [Kvålsvoll, "Audibility of peak limiting",
  2014](https://kvalsvoll.blogspot.com/2014/03/audibility-of-peak-limiting.html)
- [maker] Spotify's own limiter for its Loud setting: 5 ms attack, 100 ms decay, engaging at −1 dB.
  — [Spotify for Artists, "Loudness
  normalization"](https://support.spotify.com/us/artists/article/loudness-normalization/)
- [code] sonido's limiter is a look-ahead brickwall with instant attack and one exponential release;
  sonido also has a transient shaper (fast and slow envelope followers), a compressor and a
  multiband compressor. — [sonido, `crates/sonido-effects/src/kernels/limiter.rs` and
  `transient_shaper.rs`, headers read locally 2026-12-09; link not
  fetched](https://github.com/ampactor-labs/sonido/blob/main/crates/sonido-effects/src/kernels/limiter.rs)
- [measured] On the one measured vibraphone, bars ring 5 to 17 s (question 1), two to five times
  sonido's 3.2 s. — [Wang et al.,
  ICSV19](https://val.npust.edu.tw/wp-content/uploads/2021/11/259-ICSV-Discussions-of-Sound-Characteristics-of-Vibraphone-by-Different-Playing-Techniques.pdf)

### Inferences

- At −11 LUFS with peaks at −2.5 dBTP the master allows 8.5 dB between peak and loudness; the struck
  chord has 14.6 dB (model) to 16.4 dB (sketch). Six to eight decibels must come from somewhere.
  Levers, in the order the evidence supports them:
- The ring. Doubling the decay times takes 2.2 dB off the gap in the model, and the one measured
  vibraphone rings longer still. A longer ring is also closer to the real instrument (question 1).
  It costs overlap between chords, which the damping at each chord change and a short room have to
  pay back (question 6).
- The strum. 5 to 20 ms between notes takes 1.2 to 1.9 dB off in the model, and the same delay helps
  the ear separate the notes (question 4). Past 20 ms the model gives nothing more.
- Phase. A phase rotator or short chirp before the limiter gives 0 to 3.5 dB with nothing heard by
  trained listeners under 4 ms. In a modal bank the same thing can be done at the source, by
  starting modes at different phases so their first peaks do not coincide; that follows from the
  principle and is not in the paper.
- The ceiling. −2 dBTP is advice for a lossy encoder that an alarm does not pass through; −1 dBTP
  gives 1 dB back.
- The spectrum. Energy above 2 kHz counts up to 3 dB more in LUFS for the same peak; a brighter
  balance of modes raises loudness per peak. Mallet hardness alone does not (0.7 dB across its whole
  range in the model).
- A sustained layer. The sketch's own figures show held FM and bowed voices reach −11 with far less
  squeezing. A quiet sustained voice under the strike (the chord bell, a bowed bowl) raises the
  loudness between strikes and leaves the strike alone.
- These add up to roughly the 6 to 8 dB needed only if their gains add, which nobody has tested: the
  phase figure in particular comes from other signals. It is a bet to measure with the sketch's own
  tools.
- What is left after that is limiting of a few decibels, where the evidence read (mild limiting
  harmless at equal loudness; 3 dB hard to detect in one informal trial) is reassuring but weak. 16
  dB of limiting has no support anywhere.
- The level itself is the largest lever: at about −14.5 LUFS with peaks near full scale, where
  Android's own alarms sit, an unlimited struck chord needs almost none of this (question 7). The
  sketch's page already says how to compare −11 and −16 fairly by ear.

### Gaps

- Clipping against limiting, soft clipping before a limiter, release shaping, upward and parallel
  compression, multiband limiting: no controlled evidence was found; makers' and forum claims only,
  and these were not gathered.
- How much limiting of a struck, ringing sound is audible: no study found. Croghan's paper itself
  was not read.
- Whether the levers above add up on sonido's voices: not measured.

## 9. Evaluation: judging synthesized instruments and keeping voices from regressing

### Takeaway

The studies read give three working methods (difference ratings with multidimensional scaling, a
multi-stimulus rating against a reference, and large online pleasantness ratings) and a short list
of measurable quantities that tracked what listeners heard: the pitch of the lowest partial, the
decay of the envelope and the spectral centre of gravity. The standards for listening tests and the
objective quality measures were not opened.

### Cited Findings

- [standard] EBU Tech 3341's 23 test signals, with the tests of Report ITU-R BS.2217, are the
  published minimum check for a loudness meter; passing them "does not imply that the meter is
  sufficiently accurate in all respects". — [EBU Tech
  3341](https://tech.ebu.ch/docs/tech/tech3341.pdf)
- [study] Difference ratings and multidimensional scaling on synthesized bars, 19 and 21 listeners:
  the perceptual dimensions matched the frequency of the lowest partial and a mix of the envelope's
  decay constant and the spectral centre of gravity. — [McAdams, Chaigne and Roussarie
  2004](https://www.mcgill.ca/mpcl/files/mpcl/mcadams_2004_jasa_0.pdf)
- [study] A multi-stimulus test with a reference: each trial offered six processed versions to rate
  from 0 to 100 for similarity to the reference, each trial repeated for reliability, 16 experienced
  listeners with a training phase, 2 discarded after screening. — [Välimäki et al.
  2022](https://acris.aalto.fi/ws/portalfiles/portal/86964673/Audio_Peak_Reduction_Using_Ultra_Short_Chirps.pdf)
- [study] Large online rating: 4,272 participants and 235,440 pleasantness judgments across 23
  experiments, with musicians and non-musicians analysed apart. — [Marjieh et al.
  2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC11258268)
- [code] sonido's own tests today: for the modal bank, that a mode rings at its frequency with its
  gain, that the decay matches T60 within 1.5 dB, that the grouped bank equals a plain resonator per
  mode, that modes above the limit are dropped, that a bank goes silent, that harder mallets are
  brighter, and that the chord bell's partials are chord tones within 0.01 semitone. The sketch pins
  its recordings by SHA-256 sums and checks loudness and true peak against ffmpeg. — [sonido,
  `crates/sonido-synth/src/modal.rs`, read locally; link not
  fetched](https://github.com/ampactor-labs/sonido/blob/main/crates/sonido-synth/src/modal.rs); [the
  sketch's page](../../sketches/sonido-alarm/README.md)
- [code] libebur128 is an MIT-licensed implementation of EBU R 128 loudness, usable as a second
  reference for a meter beside ffmpeg. — [jiixyj/libebur128](https://github.com/jiixyj/libebur128)

### Inferences

- A regression suite for a voice can be built from what the studies found listeners use, measured on
  a fixed set of notes and velocities: each partial's frequency in cents (including the lowest
  notes, where `f32` rounding reaches a cent), each partial's decay time, the spectral centre of
  gravity against velocity, and the frequency of the lowest partial. To these the product adds: the
  gap between peak and loudness of a reference chord (14.6 dB today in the model), maximum momentary
  loudness per unit velocity across the keyboard, and energy at frequencies that are not partials
  (an aliasing check for FM on high notes).
- Bit-exact sums catch any change; they cannot say whether a change matters. A tolerance on the
  quantities above says whether a voice moved in a way a listener could notice.
- The mode tables of STK, Rings and Faust, and the measured figures gathered in question 1, give
  outside values to check sonido's presets against, with the differences written down as choices.
- For the builder's ears, the cheapest reliable form is the one the sketch already proposes: two
  files at one measured loudness, differing in one thing.
- The meter's own suite: Tech 3341 cases 1 to 23, and libebur128 or ffmpeg as a second opinion on
  real recordings.

### Gaps

- ITU-R BS.1534 (MUSHRA) and BS.1116, tools such as webMUSHRA, objective measures (PEAQ, ViSQOL,
  spectral distances, timbre descriptor toolboxes), and the measured audibility of aliasing: not
  checked.
- How makers of physical-modelling instruments test their voices: not checked.

## 10. Open implementations and their licences

### Takeaway

The code most worth learning from for struck and ringing voices is permissively licensed: Mutable
Instruments (MIT), STK (MIT-style), DaisySP (MIT), libebur128 (MIT) and Dexed's FM engine (Apache
2.0). Surge XT and Dexed as a whole are GPL-3, and Faust's library is LGPL with an exception for
compiled Faust code; for a library that is also sold under a commercial licence those are to study
and test against, not to copy, unless someone qualified says otherwise.

### Cited Findings

- [code] Mutable Instruments' Eurorack repository: "Code (AVR projects): GPL3.0. Code (STM32F
  projects): MIT license. Hardware: cc-by-sa-3.0." Rings, Elements, Plaits and Clouds are STM32
  projects, and each source file read carries the MIT text. "Mutable Instruments is a registered
  trademark", and the names of the company and its modules are not to be used for derivative works.
  — [pichenettes/eurorack README](https://github.com/pichenettes/eurorack/blob/master/README.md)
- [code] The Synthesis ToolKit (copyright 1995–2023 Perry R. Cook and Gary P. Scavone): the MIT
  permission text, plus a request to send modifications back to the developers that is "not a
  binding provision of this license". It holds the modal bar and banded-waveguide instruments cited
  in question 1. — [thestk/stk LICENSE](https://github.com/thestk/stk/blob/master/LICENSE)
- [code] Faust's `physmodels.lib`: "Except where noted otherwise", copyright GRAME, under the GNU
  Lesser General Public License 2.1 or later, with an exception: "you may create a larger FAUST
  program which directly or indirectly imports this library file and still distribute the compiled
  code generated by the FAUST compiler, or a modified version of this compiled code, under your own"
  copyright and licence. Sections by other authors carry their own terms, which were not read
  through. — [grame-cncm/faustlibraries,
  `physmodels.lib`](https://github.com/grame-cncm/faustlibraries/blob/master/physmodels.lib)
- [code] Surge XT is licensed under GPL-3. —
  [surge-synthesizer/surge](https://github.com/surge-synthesizer/surge)
- [code] "Dexed is licensed on the GPL v3. The msfa component (acronym for music synthesizer for
  android ...) stays on the Apache 2.0 license". — [asb2m10/dexed
  README](https://github.com/asb2m10/dexed)
- [code] DaisySP, the DSP library for the Daisy boards that sonido also targets, shows an MIT
  licence badge. — [electro-smith/DaisySP](https://github.com/electro-smith/DaisySP)
- [code] libebur128: "All source code is licensed under the MIT license." —
  [jiixyj/libebur128](https://github.com/jiixyj/libebur128)
- [secondary] Schlecht's feedback delay network toolbox is on GitHub as MATLAB code; its licence was
  not checked. Signalsmith's article links example reverb code and does not state its licence. —
  [FDNTB, DAFx 2020](https://dafx.de/paper-archive/details/JflJT6v2y-EDEwg9S4tJ7g); [Signalsmith
  Audio, "Let's write a reverb"](https://signalsmith-audio.co.uk/writing/2021/lets-write-a-reverb/)
- [code] sonido is offered under AGPL-3.0-or-later or a commercial licence. — [this repository's
  `CLAUDE.md`](../../CLAUDE.md)

### Inferences

- MIT and Apache 2.0 code can be ported into a library that is sold under two licences, with the
  notices kept (Apache 2.0 also asks for its notice file and carries patent terms). That covers
  Rings' and Elements' resonators, bow and string, Plaits' engines, STK's tables and the msfa FM
  engine.
- GPL-3 code (Surge XT, Dexed's own parts) could be combined with the AGPL side of sonido but not
  with the commercial side unless its authors agree. Reading it for ideas and testing sonido's
  output against its output is a different thing from copying it. Where that line falls in a given
  case is a legal question that these notes do not settle.
- Faust's exception speaks of code generated by the Faust compiler. A hand port of a Faust model to
  Rust is not obviously covered; treat it as study material until checked.
- For checking and not copying, the useful targets are: STK's and Rings' mode tables against
  sonido's presets; Rings' string against sonido's pluck for decay evenness across pitch; msfa or
  Dexed against sonido's FM for aliasing on high notes; libebur128 and ffmpeg against sonido's
  meter.
- Mutable Instruments' names are a trademark: a voice built on that code needs its own name.

### Gaps

- The licences of Schlecht's toolbox, Signalsmith's example code, Airwindows, Vital, the individual
  sections of Faust's libraries and the separate LGPL part of DaisySP: not checked.
- Whether each cited repository is still maintained, and its latest release: not checked.
- No legal review; the inferences above are a reading of licence texts by a non-lawyer.
