# A sketch of the alarm in sonido

The alarm's core gesture, rendered offline with sonido, the builder's Rust DSP framework. It is a
sketch, not the product: two short recordings to listen to, made with the voices, room, limiter and
meter that sonido has on GitHub at the pinned commit (`d4b5816`). Claude cannot hear. What is here
is measured; how it sounds is for the builder's ears, and nobody has said yet.

## What it plays

`ring-and-resolve.wav`, 20.2 s: the ladder of pull on G, then home.

| Rung | What is struck                                                                           | How often            |
|------|------------------------------------------------------------------------------------------|----------------------|
| 1    | G, the triad: G2 B3 D4                                                                   | every 1.6 s, twice   |
| 2    | G7: adds F4, and with it the tritone B–F                                                 | every 1.6 s, twice   |
| 3    | G7♭9: adds A♭4, and a second tritone, D–A♭. B D F A♭ is a diminished seventh over G      | every 1.6 s, twice   |
| 4    | The same, with the A♭ an octave higher                                                   | every 0.8 s, 4 times |
| Home | After a 0.6 s breath where the touch would be: C3 C4 E4 G4, and sonido's chord bell on C | once, left to ring   |

`snooze-and-walk-home.wav`, 16.6 s: G7 hanging; the snooze as the deceptive cadence, G7 to A minor
(A2 C4 E4); four seconds standing in for the snooze; then the walk home by falling fifths, D minor
(D3 A3 D4 F4), G7, C.

The voices are sonido's modal vibraphone, the higher bars ringing shorter as on the real instrument.
The chord bell's partials are C, E and G. The room is sonido's reverb. Equal temperament, with A4 at
440 Hz.

## How loud, and how it is held

- **Level as heard.** Each rung of the ladder, and each chord of the snooze, is a window of the
  recording. The sketch gives each window one gain and corrects the gains round by round until every
  window, after the room and the master, measures the same loudness. That holds "more dominant
  before louder" by measurement: the ladder rises in harmony and rhythm, and not in level.
- **The master.** sonido's limiter brings the whole recording to −11 LUFS integrated, the builder's
  level ("when i engineered in a studio i would master tracks at -11  LUFS", 2026-12-08). Its
  brickwall sits 0.5 dB under −2 dBTP: Spotify asks masters louder than −14 LUFS to keep the true
  peak below −2 dB. A second argument masters to any other level.
- **The meter.** sonido's loudness meter measures each 400 ms block, and the sketch starts a block
  every 100 ms, as ITU-R BS.1770-4 asks. It finds the true peak by oversampling four times. Both
  fill gaps in sonido's meter, described below.

## Run it

```
cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR        # -11 LUFS
cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR -16    # any level
```

For each recording it prints the loudness and true peak, what the limiter did, and each window's
loudness dry and mastered. At −11 a run took about 50 s on the machine it was checked on, nearly all
of it levelling (12 rounds for the ladder). At −16 the levelling settles in 3 rounds. If after 30
rounds the windows are still not level, or the whole misses its loudness, it prints "NOT LEVEL",
writes the recording anyway, and exits with an error: the limiter is then working so hard that a
window's level no longer follows its gain. A third argument plays the chords with one of sonido's
newer voices: see "Trying sonido's newer voices", below.

## Measured, 2026-12-08

By the sketch, and checked with ffmpeg's `ebur128` filter:

```
ffmpeg -i FILE -af ebur128=peak=true -f null -
```

|                                                              | Ladder, −11    | Ladder, −16    | Snooze, −11    | Snooze, −16    |
|--------------------------------------------------------------|----------------|----------------|----------------|----------------|
| Integrated loudness, by the sketch and by ffmpeg (LUFS)      | −11.0, −11.0   | −16.0, −16.0   | −11.0, −11.0   | −16.0, −16.0   |
| True peak, by the sketch and by ffmpeg (dBTP)                | −2.5, −2.5     | −2.5, −2.5     | −2.5, −2.5     | −2.5, −2.5     |
| Gain into the limiter                                        | +18.0 dB       | +4.9 dB        | +18.2 dB       | +4.2 dB        |
| The most the limiter took off                                | 16.4 dB        | 2.9 dB         | 15.4 dB        | 2.1 dB         |
| Share of the sound taken down by more than 1 dB              | 38 %           | 1 %            | 35 %           | 1 %            |
| Share of the sound taken down by more than 3 dB              | 29 %           | 0 %            | 29 %           | 0 %            |
| How far apart the windows' gains had to be to come out level | 7.2 dB         | 1.1 dB         | 2.7 dB         | 1.8 dB         |
| How level the windows came out                               | within 0.14 dB | within 0.03 dB | within 0.14 dB | within 0.04 dB |

"The sound" is every moment above −40 dBFS after the gain and before the limiter. The ladder's five
windows at −11, by ffmpeg: −10.7, −10.8, −10.8, −10.7 and −10.7 LUFS.

What the numbers say. With the whole at −11 LUFS and no peak above −2.5 dBTP, no peak can stand more
than 8.5 dB above the loudness of the whole. Struck chords that ring and fade stand further apart
than that: at −16, before the limiter, the loudest strike would have reached +0.4 dBFS, 16.4 dB
above the whole. So at −11 about 8 dB comes off the strikes, and the limiter works so hard that a
window's level as heard hardly follows its own gain: to come out level, the ladder's windows had to
go in 7.2 dB apart. At −16 the limiter barely touches the sound. Whether the strikes keep their snap
at −11 is for ears.

To hear the cost fairly, compare at one loudness: render at −16 and at −11, then turn the −11 down
by 5 dB (`ffmpeg -i IN.wav -af volume=-5dB OUT.wav`). Both then measure −16.0 LUFS, and only the
limiting differs.

Two runs on one machine gave the same recordings, bit for bit. A second machine, the builder's
(Linux, x86-64, rustc 1.99.0), made all four again, bit for bit, and ffmpeg 9.0.2 there read the
same loudness and true peak (2026-12-08). The SHA-256 sums, to compare against:

```
9ff254eff54c1560c626f64de5147bc93b85c22bd99ace3d287ec547c2c8a402  ring-and-resolve.wav at -11
46e0e392c61d70df28ac1263c0c832b1b1e0ff2821cdba75d8953e0207244371  snooze-and-walk-home.wav at -11
379056fd77a09dcf0f604bbb37f57cf48e65e43afeeea9e2e890317492d7310f  ring-and-resolve.wav at -16
67cc2701d37b589c2ab25db4dea001d16d8002ae7499d2a75fdf0d28c84c30fd  snooze-and-walk-home.wav at -16
```

## What sonido lacks here, at d4b5816

Three things the sketch works around. Each fix belongs in sonido, and only with the builder's word.
The sonido on the builder's machine still has all three (checked 2026-12-08): its newer work, not
yet on GitHub, leaves the meter and the limiter as they are at d4b5816.

1. **The loudness meter's blocks do not overlap.** `LufsMeter::integrated`
   (`crates/sonido-analysis/src/loudness.rs`) gates 400 ms blocks laid end to end. BS.1770-4 starts
   a block every 100 ms, so that they overlap by 75 %. On steady tones the two ways agree: three
   test tones after EBU Tech 3341 read −23.0 LUFS either way. On struck chords that ring and fade
   they part. The first −11 master read −11.0 LUFS on sonido's meter and −10.7 on ffmpeg's. A
   reference meter written for the check read it at −10.71 with the standard's filter and
   overlapping blocks, and −11.01 with the blocks end to end; swapping in sonido's filter moved
   either by 0.04 dB. So the blocks are the cause. The fix: form a 400 ms block every 100 ms. The
   sketch does the same by running four meters with their block edges 100 ms apart (`lufs` in
   `src/main.rs`).
2. **The true peak is the sample peak.** `LufsMeter::true_peak_dbtp` puts four points on a straight
   line between each pair of samples. A point on a straight line between two samples is never
   further from zero than the further of the two, so the meter reads the sample peak and cannot see
   a peak between samples, which is what a true-peak meter is for. BS.1770-4, Annex 2, oversamples
   with an interpolating filter. The sketch oversamples with a windowed sinc (`true_peak_db`), and
   on these recordings it agrees with ffmpeg. The fix: an interpolating filter in place of the
   straight lines.
3. **The limiter's delay is not what it reports.** `latency_samples()` reports the lookahead, but
   the output comes out (479 − lookahead) samples late, 480 samples (10 ms at 48 kHz) being the
   length of its delay line. Measured with an impulse:

| Lookahead         | Reported, in samples | Measured delay, in samples |
|-------------------|----------------------|----------------------------|
| 0 ms              | 0                    | 479                        |
| 1 ms              | 48                   | 431                        |
| 2 ms              | 96                   | 383                        |
| 4 ms              | 192                  | 287                        |
| 5 ms, the default | 240                  | 239                        |
| 6 ms              | 288                  | 191                        |
| 8 ms              | 384                  | 95                         |
| 10 ms             | 479                  | 0                          |

The brickwall held at every setting, to within 0.04 dB, on a 997 Hz tone at +6 dBFS into a −2.5 dBFS
brickwall. The likely cause is in `crates/sonido-effects/src/kernels/limiter.rs`, near line 477,
which reads the delay line at `(write_pos + lookahead_samples + 1) % len`. Reading at `(write_pos +
len - lookahead_samples) % len` would delay by exactly the lookahead. Before making that change,
check that the window the limiter takes its peak over still covers the sample going out, and expect
the limiter's golden file to move. Until it is fixed, a host that lines tracks up by the reported
latency would put the limiter one sample early at the default, and hundreds of samples off at other
settings. The sketch measures the delay with an impulse (`limit`).

One more, small: sonido's K-weighting is made from textbook filters at 1500 Hz and 38 Hz, not the
standard's own coefficients. On these recordings that moved the reading by 0.04 dB.

## Against a sonido checkout on disk

The builder's newest sonido work may not be on GitHub yet (call 13 in `DECISIONS.md`). To build the
sketch against a checkout on disk without changing anything that is committed, put this in
`sketches/sonido-alarm/.cargo/config.toml`, with absolute paths:

```toml
[patch."https://github.com/ampactor-labs/sonido"]
sonido-core = { path = "/ABSOLUTE/PATH/TO/sonido/crates/sonido-core" }
sonido-effects = { path = "/ABSOLUTE/PATH/TO/sonido/crates/sonido-effects" }
sonido-registry = { path = "/ABSOLUTE/PATH/TO/sonido/crates/sonido-registry" }
sonido-synth = { path = "/ABSOLUTE/PATH/TO/sonido/crates/sonido-synth" }
sonido-analysis = { path = "/ABSOLUTE/PATH/TO/sonido/crates/sonido-analysis" }
```

Then run cargo from `sketches/sonido-alarm/`: `cargo run --release -- OUT_DIR`. Cargo reads
`.cargo/config.toml` from the directory it runs in, not from `--manifest-path`, so from the
repository's root the patch is silently left out. Git ignores `.cargo/` here. The patch rewrites
`Cargo.lock`: put it back before committing (`git restore sketches/sonido-alarm/Cargo.lock`). If
cargo reports a sonido crate twice, add that crate to the list. Checked on 2026-12-08 against a copy
of sonido at the pinned commit, and against one at 06dc48c, which has the newer engines.

Where another session may be working in the checkout, build from a copy of one commit instead, and
point the paths at the copy: `git -C /PATH/TO/sonido archive COMMIT | tar -x -C /PATH/TO/COPY`. It
only reads the repository, and a recording made from it is tied to a commit and not to whatever the
working tree held at the time. Uncommitted work has no commit to copy; there, the paths point at
the checkout itself.

Building this way only reads the checkout; the build goes into the sketch's own `target/`. When the
builder's work is on GitHub, move the pin instead: the new commit for all three crates in
`Cargo.toml`, then one build so that `Cargo.lock` follows, and commit both.

## Trying sonido's newer voices

Handy, the builder's pocket synth, plays sonido's newer synth engines: `MultiSynth`, five engines
behind one way of playing (analog, four-operator FM, modal, wavetable and plucked string), with
twelve factory patches. They are not on GitHub yet (2026-12-08), so the sketch cannot pin them.
Built with the `engines` feature against a sonido that has them (the section above), the sketch
plays its chords with any factory patch, named as the third argument:

```
cd sketches/sonido-alarm
cargo run --release --features engines -- OUT_DIR -11 iron-bell
```

The recordings are named after the voice, such as `ring-and-resolve-iron-bell.wav`. An unknown name
lists the twelve. Without a voice nothing changes, and without the feature the build at the pin is
as before: after the feature was added, its four recordings still matched the sums above, bit for
bit (2026-12-08).

What a patch changes, and what it does not:

- Each strike is its own `MultiSynth`, so a strike rings on under its own gain while the next one
  sounds, as the sketch's bars do. It holds its notes until the next strike and then lets them go;
  the last strike holds for 1.6 s. A new chord damps the old one over 150 ms, as before.
- The patch plays as the factory bank has it, with its own brightness, envelope and gain. Velocity
  is the sketch's, scaled to MIDI (0.8 is 102).
- The modal engine is not the sketch's own vibraphone. Its bars ring the same length at every pitch,
  where the sketch's higher bars ring shorter, and its VIBRAPHONE strikes with a harder mallet (0.48
  against the sketch's 0.35). Its bars ring out whether or not a note is held. Its CRYSTAL BOWL is
  the glockenspiel's modes, bowed with noise for as long as a note is held.
- Home still ends with sonido's chord bell, and the room, levelling, master and meters are the same.

### Six candidates, measured 2026-12-08

Built against sonido at 06dc48c, a commit on the builder's machine that holds the newer engines and
is not on GitHub. Nobody has heard these recordings. The voices are the six that the handoff named:
the modal engine's VIBRAPHONE, KALIMBA and CRYSTAL BOWL, the FM engine's IRON BELL and DX GLASS EP,
and the plucked string's SILK HARP. The first row is the sketch's own vibraphone at the pin, for
comparison.

The ladder, `ring-and-resolve`:

| Voice                     | Engine | Most the limiter took off, −11 | Share down by over 3 dB, −11 | Gains apart, −11 | Most taken off, −16 | Share down by over 3 dB, −16 | Gains apart, −16 |
|---------------------------|--------|--------------------------------|------------------------------|------------------|---------------------|------------------------------|------------------|
| The sketch's vibraphone   | modal  | 16.4 dB                        | 29 %                         | 7.2 dB           | 2.9 dB              | 0 %                          | 1.1 dB           |
| VIBRAPHONE                | modal  | 15.1 dB                        | 22 %                         | 5.2 dB           | 4.8 dB              | 1 %                          | 1.9 dB           |
| KALIMBA                   | modal  | 32.8 dB                        | 42 %                         | 12.1 dB          | 8.7 dB              | 3 %                          | 3.0 dB           |
| CRYSTAL BOWL              | modal  | 14.1 dB                        | 18 %                         | 3.4 dB           | 5.4 dB              | 1 %                          | 1.8 dB           |
| IRON BELL                 | FM     | 20.4 dB                        | 8 %                          | 11.4 dB          | 4.6 dB              | 1 %                          | 1.6 dB           |
| DX GLASS EP               | FM     | 14.8 dB                        | 10 %                         | 6.8 dB           | 3.1 dB              | 0 %                          | 1.6 dB           |
| SILK HARP                 | pluck  | not level at −11               |                              |                  | 16.7 dB             | 13 %                         | 8.0 dB           |

The snooze, `snooze-and-walk-home`:

| Voice                     | Most the limiter took off, −11 | Share down by over 3 dB, −11 | Gains apart, −11 | Most taken off, −16 | Share down by over 3 dB, −16 | Gains apart, −16 |
|---------------------------|--------------------------------|------------------------------|------------------|---------------------|------------------------------|------------------|
| The sketch's vibraphone   | 15.4 dB                        | 29 %                         | 2.7 dB           | 2.1 dB              | 0 %                          | 1.8 dB           |
| VIBRAPHONE                | 17.3 dB                        | 25 %                         | 5.9 dB           | 3.8 dB              | 0 %                          | 1.2 dB           |
| KALIMBA                   | 27.7 dB                        | 38 %                         | 6.1 dB           | 4.5 dB              | 2 %                          | 1.5 dB           |
| CRYSTAL BOWL              | 14.1 dB                        | 14 %                         | 4.4 dB           | 4.7 dB              | 1 %                          | 1.5 dB           |
| IRON BELL                 | 17.3 dB                        | 9 %                          | 9.0 dB           | 4.7 dB              | 1 %                          | 1.5 dB           |
| DX GLASS EP               | 13.3 dB                        | 9 %                          | 6.3 dB           | 2.6 dB              | 0 %                          | 1.3 dB           |
| SILK HARP                 | not level at −11               |                              |                  | 16.6 dB             | 12 %                         | 7.4 dB           |

"Gains apart" is how far apart the windows' gains had to be for them to come out level, as in the
table above: the further, the less a window's level follows its gain. Every recording but SILK
HARP's at −11 measures −11.0 or −16.0 LUFS integrated by the sketch and by ffmpeg, to within 0.1,
with its windows level to within 0.17 dB and its true peak between −2.5 and −2.1 dBTP.

What the numbers say, and what they do not:

- At −11 the limiter squeezes the held voices least. The FM voices sustain under a held note, and
  the limiter takes more than 3 dB off only 8 to 10 % of their sound, against 29 % for the sketch's
  vibraphone. The bowed CRYSTAL BOWL comes next. Their strikes still lose up to 13 to 20 dB at the
  peak. This is call 14's bet, measured and not heard: a denser voice reaches −11 with less
  squeezing.
- The struck voices are squeezed most, KALIMBA the most of the five that level: up to 33 dB at the
  peak, and over 3 dB off 42 % of its sound.
- SILK HARP cannot be levelled at −11 with its true peak held at −2 dBTP. Plucked alone, each of its
  chords measures −35.3 to −35.9 dB RMS over 1.6 s, with peaks of −5.9 to −9.6 dB: its peaks stand
  about 27 dB above its RMS, and after the first half second it is 13 dB under its own average. At
  −11, with the true peak at −2.5, the master leaves 8.5 dB between the loudness of the whole and
  the peaks, so the limiter has to take roughly the difference off every pluck, and the windows'
  levels stopped following their gains. After 30 rounds they were still 1.0 and 1.7 dB apart, and
  the snooze measured −12.6 LUFS. The sketch now says so ("NOT LEVEL") and exits with an error. At
  −16 it levels, with up to 16.7 dB taken off.
- At −16 every voice levels, within seven rounds, and the limiter takes more than 3 dB off at most 3
  % of any voice's sound but SILK HARP's. That is the fairer place to compare the voices themselves.
- How any of them sounds, and which wakes a person kindly, is for ears.
