# A sketch of the alarm in sonido

The alarm's core gesture, rendered offline with sonido, the builder's Rust DSP framework. It is a
sketch, not the product: two short recordings to listen to, made with the voices, room, limiter and
meter that sonido has on GitHub at the pinned commit (`d02504e`, its `main` on 2026-12-08). Claude
cannot hear. What is here is measured; how it sounds is for the builder's ears, and nobody has said
yet.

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
- **The meter.** sonido's own. It starts a 400 ms block every 100 ms, as ITU-R BS.1770-4 asks, and
  finds the true peak by oversampling four times. At the first pin it did neither, and the sketch
  did both itself: "What sonido lacked", below, says what changed and how it was checked.

## Run it

```
cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR        # -11 LUFS
cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR -16    # any level
cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR -11 iron-bell
```

For each recording it prints the loudness and true peak, what the limiter did, and each window's
loudness dry and mastered. At −11 a run took about a minute on the builder's machine, nearly all of
it levelling (12 rounds for the ladder). At −16 the levelling settles in 3 rounds. If after 30
rounds the windows are still not level, or the whole misses its loudness, it prints "NOT LEVEL",
writes the recording anyway, and exits with an error: the limiter is then working so hard that a
window's level no longer follows its gain. A third argument, as in the last line above, plays the
chords with one of sonido's twelve factory patches in place of the sketch's own vibraphone: see
"Other voices", below.

## Measured, at d02504e, 2026-12-09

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
windows at −11, by ffmpeg: −10.7, −10.8, −10.8, −10.7 and −10.7 LUFS. Each window is measured with
the gates of integrated loudness, and in a window this short one 400 ms block near the relative gate
can move the reading by 0.2 dB. At −16, rung 3 reads −16.4 LUFS over the sketch's own window, by
sonido's meter and by ffmpeg's, and −16.6 by ffmpeg over a window one sample longer: that sample
completes one more block, which lowers the gate under a block it had shut out. So "within 0.03 dB"
is true of the windows as the sketch cuts them, not of every way to cut the recording.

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

At d02504e, four runs on the builder's machine (Linux, x86-64, rustc 1.99.0), on 2026-12-08 and
2026-12-09, made the same recordings, bit for bit, and ffmpeg 9.0.2 there read the loudness and true
peak in the table. At the first pin, d4b5816, a second machine had made all four bit for bit the
same as the first; at d02504e no other machine has made them yet. The SHA-256 sums, to compare
against:

```
2a2bb6820a8d9f00c3b1a1707144a3386c0bb84f884a2f58a34923137098a17b  ring-and-resolve.wav at -11
d39fc12af11325f9304cfc73ba1d96aeb6087ff983649e6be131d5c83888a954  snooze-and-walk-home.wav at -11
c66ea4af7a8a5a04b36cda51fcbf25da2a1eb7e5ed2082b33f752bde896bc2eb  ring-and-resolve.wav at -16
1f4e6edb44f8c3fb4546e8c159c389bd6190034efcc41bf2e91eaf526e3ab8aa  snooze-and-walk-home.wav at -16
```

Moving the pin from d4b5816 changed the recordings' bits and none of the figures above. Of what
makes the sketch's own sound, only the limiter changed between the two commits: at d4b5816 it went
on holding a peak down for two samples after the peak had gone out. The sketch's old code,
workarounds and all, built against d02504e, shows that change alone. Sample for sample, its −11
recordings moved by at most 474 steps of the 16-bit scale (−36.8 dBFS), the difference as a whole 62
to 64 dB under the recording, and its −16 ones by at most 23 steps (−63.1 dBFS), 84 to 86 dB under.
Measuring with sonido's meter in place of the workarounds then moves fewer than 0.05 % of the
samples, by one step each: the two agree to a thousandth of a dB, not to the last bit.

## What sonido lacked, and PR #11 fixed

At the first pin, d4b5816, the sketch worked around three gaps in sonido. The builder's other
session fixed all three in sonido's PR #11, merged on 2026-12-08 (commits `94b7a82`, `88b867c` and
`8114f0e`), and the sketch now uses sonido's meter and limiter as they are. Each fix was checked
here on 2026-12-09, against ffmpeg 9.0.2 and against what the sketch had done itself.

1. **The loudness meter's blocks did not overlap.** `LufsMeter::integrated` gated 400 ms blocks laid
   end to end, where BS.1770-4 starts one every 100 ms. On the 36 recordings made so far, old and
   new, that read from 0.004 to 0.63 dB low, KALIMBA's the lowest. Now a block starts every 100 ms,
   and on those 36 it reads what the sketch's own workaround read on the old meter (four meters,
   their block edges 100 ms apart), to a thousandth of a dB. On five test signals after EBU Tech
   3341 (tests 1 to 5: 1 kHz tones in stereo, steady and in steps) it reads within 0.01 dB of
   ffmpeg's `ebur128`.
2. **The true peak was the sample peak.** `LufsMeter::true_peak_dbtp` drew straight lines between
   samples, which never rise above them: on all 36 recordings it read the sample peak exactly. Now
   it oversamples four times through a windowed-sinc filter, after BS.1770-4, Annex 2. A full-scale
   sine at a quarter of the sample rate, sampled 45° from its peaks so that its samples sit 3 dB
   under them, reads 0.00 dBTP by sonido and 0.0 by ffmpeg. On the recordings it agrees with the
   sketch's own windowed sinc to 0.01 dB. Where a tone starts at full level out of nothing, it reads
   the overshoot that the abrupt start makes, as an ideal reconstruction has it, and ffmpeg and the
   sketch's old true peak do not; the recordings here start from silence, so this does not touch
   them.
3. **The limiter's delay was not what it reported.** It came out (479 − lookahead) samples late: 239
   at its 5 ms default, where it reported 240. Now, through `sonido-registry` as the sketch uses it,
   an impulse comes out exactly the lookahead late, as one sample, at every setting tried (0, 1, 2,
   4, 5, 6, 8 and 10 ms). At each, a 997 Hz tone at +6 dBFS comes out at −2.500 dBFS, the brickwall,
   and so does a lone +6 dBFS sample out of silence, which shows that the window the limiter takes
   its peak over covers the sample going out. The limiter's golden files moved with the fix.

Left, and small:

- After the lookahead is changed, `latency_samples()` reports the old figure until the limiter has
  processed a sample: the limiter takes up a new lookahead as it processes
  (`crates/sonido-effects/src/kernels/limiter.rs`, near line 435). The sketch keeps the default
  lookahead and asks before processing, which is right there. A host that asks after changing the
  lookahead and before processing would line the limiter up wrong. The likely fix: report the
  latency of the lookahead as set, not as last processed. Like any change to sonido, it waits for
  the builder's word.
- sonido's K-weighting is made from textbook filters at 1500 Hz and 38 Hz, not the standard's own
  coefficients. An earlier check found that worth 0.04 dB on these recordings, and sonido reads them
  0.03 dB under ffmpeg.

## Against a sonido checkout on disk

To try sonido work that is not on GitHub yet, build the sketch against a checkout on disk. To do it
without changing anything that is committed, put this in `sketches/sonido-alarm/.cargo/config.toml`,
with absolute paths:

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
cargo reports a sonido crate twice, add that crate to the list. Checked on 2026-12-08 against copies
of sonido at d4b5816 and at 06dc48c.

Where another session may be working in the checkout, build from a copy of one commit instead, and
point the paths at the copy: `git -C /PATH/TO/sonido archive COMMIT | tar -x -C /PATH/TO/COPY`. It
only reads the repository, and a recording made from it is tied to a commit and not to whatever the
working tree held at the time. Uncommitted work has no commit to copy; there, the paths point at the
checkout itself.

Building this way only reads the checkout; the build goes into the sketch's own `target/`. When the
work is on GitHub, move the pin instead: the new commit for all three crates in `Cargo.toml`, then
one build so that `Cargo.lock` follows, and commit both.

## Other voices

Handy, the builder's pocket synth, plays sonido's newer synth engines: `MultiSynth`, five engines
behind one way of playing (analog, four-operator FM, modal, wavetable and plucked string), with
twelve factory patches. They are on sonido's `main` since 2026-12-08, and the sketch plays its
chords with any of the patches, named as the third argument:

```
cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR -11 iron-bell
```

The recordings are named after the voice, such as `ring-and-resolve-iron-bell.wav`. An unknown name
lists the twelve. Without a voice the sketch plays its own vibraphone and makes the recordings whose
sums are above.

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

### Six candidates, measured at d02504e, 2026-12-09

Nobody has heard these recordings. The voices are the six that the handoff of 2026-12-08 named: the
modal engine's VIBRAPHONE, KALIMBA and CRYSTAL BOWL, the FM engine's IRON BELL and DX GLASS EP, and
the plucked string's SILK HARP. The first row is the sketch's own vibraphone, for comparison. They
were first made on 2026-12-08 against sonido at 06dc48c, then only on the builder's machine and now
part of `main`. Made again at the pin, every figure in the tables below moved by at most 0.1 dB, or
one point of a share, but for DX GLASS EP's snooze at −11, whose levelling took another path (11
rounds, not 7) and ended with 0.6 dB more taken off its loudest strike.

The ladder, `ring-and-resolve`:

| Voice                     | Engine | Most the limiter took off, −11 | Share down by over 3 dB, −11 | Gains apart, −11 | Most taken off, −16 | Share down by over 3 dB, −16 | Gains apart, −16 |
|---------------------------|--------|--------------------------------|------------------------------|------------------|---------------------|------------------------------|------------------|
| The sketch's vibraphone   | modal  | 16.4 dB                        | 29 %                         | 7.2 dB           | 2.9 dB              | 0 %                          | 1.1 dB           |
| VIBRAPHONE                | modal  | 15.1 dB                        | 21 %                         | 5.2 dB           | 4.8 dB              | 1 %                          | 1.9 dB           |
| KALIMBA                   | modal  | 32.7 dB                        | 42 %                         | 12.0 dB          | 8.7 dB              | 3 %                          | 3.0 dB           |
| CRYSTAL BOWL              | modal  | 14.1 dB                        | 18 %                         | 3.4 dB           | 5.4 dB              | 1 %                          | 1.8 dB           |
| IRON BELL                 | FM     | 20.4 dB                        | 8 %                          | 11.4 dB          | 4.6 dB              | 1 %                          | 1.6 dB           |
| DX GLASS EP               | FM     | 14.8 dB                        | 10 %                         | 6.8 dB           | 3.1 dB              | 0 %                          | 1.6 dB           |
| SILK HARP                 | pluck  | not level at −11               |                              |                  | 16.7 dB             | 13 %                         | 8.0 dB           |

The snooze, `snooze-and-walk-home`:

| Voice                     | Most the limiter took off, −11 | Share down by over 3 dB, −11 | Gains apart, −11 | Most taken off, −16 | Share down by over 3 dB, −16 | Gains apart, −16 |
|---------------------------|--------------------------------|------------------------------|------------------|---------------------|------------------------------|------------------|
| The sketch's vibraphone   | 15.4 dB                        | 29 %                         | 2.7 dB           | 2.1 dB              | 0 %                          | 1.8 dB           |
| VIBRAPHONE                | 17.2 dB                        | 25 %                         | 5.9 dB           | 3.8 dB              | 0 %                          | 1.2 dB           |
| KALIMBA                   | 27.6 dB                        | 38 %                         | 6.1 dB           | 4.5 dB              | 2 %                          | 1.5 dB           |
| CRYSTAL BOWL              | 14.1 dB                        | 14 %                         | 4.4 dB           | 4.7 dB              | 1 %                          | 1.5 dB           |
| IRON BELL                 | 17.3 dB                        | 9 %                          | 9.0 dB           | 4.7 dB              | 1 %                          | 1.5 dB           |
| DX GLASS EP               | 13.9 dB                        | 10 %                         | 6.9 dB           | 2.6 dB              | 0 %                          | 1.3 dB           |
| SILK HARP                 | not level at −11               |                              |                  | 16.6 dB             | 12 %                         | 7.4 dB           |

"Gains apart" is how far apart the windows' gains had to be for them to come out level, as in the
table above: the further, the less a window's level follows its gain. Every recording but SILK
HARP's at −11 measures −11.0 or −16.0 LUFS integrated by the sketch and by ffmpeg, to within 0.1,
with its windows level to within 0.17 dB and its true peak between −2.5 and −2.1 dBTP.

What the numbers say, and what they do not:

- At −11 the limiter squeezes the held voices least. The FM voices sustain under a held note, and
  the limiter takes more than 3 dB off only 8 to 10 % of their sound, against 29 % for the sketch's
  vibraphone. The bowed CRYSTAL BOWL comes next. Their strikes still lose 14 to 20 dB at the peak.
  This is call 14's bet, measured and not heard: a denser voice reaches −11 with less squeezing.
- The struck voices are squeezed most, KALIMBA the most of the five that level: up to 33 dB at the
  peak, and over 3 dB off 42 % of its sound.
- The sketch could not level SILK HARP at −11 with its true peak held under −2 dBTP. Plucked alone,
  each of its chords measures −35.3 to −35.9 dB RMS over 1.6 s, with peaks of −5.9 to −9.6 dB: its
  peaks stand about 27 dB above its RMS, and after the first half second it is 13 dB under its own
  average. At −11, with the true peak at −2.5, the master leaves 8.5 dB between the loudness of the
  whole and the peaks, so the limiter has to take roughly the difference off every pluck, and the
  windows' levels stopped following their gains. After 30 rounds they were still 1.0 and 1.7 dB
  apart, and the snooze measured −12.5 LUFS. By then the levelling had run away: the windows went in
  48 and 73 dB apart dry, so the limiter figures the sketch prints for these two recordings describe
  the runaway and not the voice. The sketch says so ("NOT LEVEL") and exits with an error. At −16 it
  levels, with up to 16.7 dB taken off.
- At −16 every voice levels, within seven rounds, and the limiter takes more than 3 dB off at most 3
  % of any voice's sound but SILK HARP's. That is the fairer place to compare the voices themselves.
- How any of them sounds, and which wakes a person kindly, is for ears.
