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
of it levelling (12 rounds for the ladder). At −16 the levelling settles in 3 rounds.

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

Two runs on one machine gave the same recordings, bit for bit. Whether another machine does is not
checked. The SHA-256 sums of the recordings this page's code made, to compare against:

```
9ff254eff54c1560c626f64de5147bc93b85c22bd99ace3d287ec547c2c8a402  ring-and-resolve.wav at -11
46e0e392c61d70df28ac1263c0c832b1b1e0ff2821cdba75d8953e0207244371  snooze-and-walk-home.wav at -11
379056fd77a09dcf0f604bbb37f57cf48e65e43afeeea9e2e890317492d7310f  ring-and-resolve.wav at -16
67cc2701d37b589c2ab25db4dea001d16d8002ae7499d2a75fdf0d28c84c30fd  snooze-and-walk-home.wav at -16
```

## What sonido lacks here, at d4b5816

Three things the sketch works around. Each fix belongs in sonido, and only with the builder's word.
His own sonido checkout may already differ.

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
of sonido at the pinned commit.

Building this way only reads the checkout; the build goes into the sketch's own `target/`. When the
builder's work is on GitHub, move the pin instead: the new commit for all three crates in
`Cargo.toml`, then one build so that `Cargo.lock` follows, and commit both.
