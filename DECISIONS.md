# Decisions

What is settled, what is open, and why. The builder decides what this is. A decision lands here with
the builder's words quoted and dated. Until then a recommendation is only a recommendation.

Brought up to date: 2026-12-08.

## Settled: what the builder has said

The words in full are in `material/the-builders-words.md`.

| What is settled                                              | The builder's words                                                                   | When       |
|--------------------------------------------------------------|---------------------------------------------------------------------------------------|------------|
| It is an alarm clock that teaches music theory and harmony.  | "an alarm clock that taught you music theory and Harmony and like all the stuff"      | 2026-11-26 |
| It is ambitious.                                             | "be ambitious"                                                                        | 2026-11-26 |
| It is fun, it holds together, and it is not overwhelming.    | "go wild and have fun - and maintain coherence it shouldn't be overwhelming"          | 2026-11-26 |
| The design is kept in this repository, as documents.         | "hold essence of this conversation so far in the repo"                                | 2026-11-27 |

The name of the repository, rise-and-harmonize, is the builder's.

**Taken up, and not yet a yes to any detail.** Part one proposed a clock face that is the circle of
fifths. The builder then asked how far the concept goes "in the mesh with like the clock that is the
circle of fifths as well". That is taking the idea up. It is not a yes to anything in part two.

Nothing else is settled in the builder's words, as far as this repository shows. A comment in the
code says one call was settled; see call 7.

## What has been built

Piece 1, a chord wheel, was built in another agent's session and committed under the builder's name
on 2026-11-27 (`9e2b50e`, `7dce2e2`). `README.md` says what it does and what it does not do yet.
Building it answered call 1 in practice, and it chose a face (call 12) and a tuning (call 7) that
the documents had left open.

The code names further pieces: Piece 4 brings the clock hands (`js/dial.js`). The plan those pieces
come from is not in this repository.

## Open: the calls

Calls 1 to 7 are stated in full at the end of `DESIGN.md`, and calls 8 to 11 at the end of
`THE-DIAL.md`. Calls 12 to 14 came up after the two parts were written, and are stated in full here.
This is the ledger. None has been answered in full in the builder's words; call 14 has his words for
part of it.

1. **The first build.** A web toy for feel, or straight to a native alarm?
   - Answered in practice: the web toy came first (Piece 1). The native alarm is still ahead.
   - Recommended next: make the toy answer the question it was for. Does resolving the hanging chord
     feel good enough to want it tomorrow morning? Piece 1 cannot answer that yet, because nothing
     in it hangs or resolves.
2. **Strict mode.** May the alarm ever insist on being resolved?
   - Recommended: the plain stop is always there. A stricter setting for heavy sleepers would be a
     choice and never the default.
   - Until the builder says: the plain stop is always there.
3. **What picks the key.** The month, the hour, or the person?
   - Recommended: the month. With the hour, an alarm set for the same time every day would always be
     in the same key.
   - Until the builder says: the month. Part two is written on that.
4. **One person or two from the start?**
   - No recommendation yet.
   - Until the builder says: the design is written for one person, and the ideas for two are kept in
     part one, "Two people".
5. **Noodles.** A separate thing that shares a synth and theory code, or a door into noodles?
   - No recommendation yet. Part one proposes the door: a morning's phrase opens as a clip.
   - Until the builder says: nothing is tied to noodles.
6. **The microphone.** In the first version, or later?
   - Recommended: later. Touch is the floor, and the first toy is touch only.
   - Until the builder says: touch only.
7. **Tuning.** Equal temperament, or just intonation over the drone?
   - The code says the builder settled it as equal temperament with A4 at 440 Hz. The comment above
     `midiToFreq` in `js/theory.js` reads "Call 7 settled by Morgan". The builder's words are not in
     this repository. To confirm, and then quote here.
   - Until then: equal temperament, as built. The sonido sketch uses it too.
8. **Which way round.** Fifths clockwise, or the mirror?
   - Recommended: fifths clockwise, as every textbook and the circle-of-fifths app draw it. The cost
     is that resolving runs anticlockwise.
   - Until the builder says: fifths clockwise. Piece 1 is built this way.
9. **The hands over a fixed home.** Does home stay at the top all month while the hands move?
   - Recommended: yes. It follows from call 3.
   - Until the builder says: yes. Part two is written on it.
10. **What the drift of modes is pinned to.** The clock, the real sun, or the alarm?
    - No recommendation yet.
    - Until the builder says: the clock, changing on the odd hours, as part two describes it.
11. **Whether the face sounds unasked.**
    - Recommended: silent until touched, with hour chimes as a choice.
    - Until the builder says: silent until touched. Piece 1 is.
12. **The face.** Piece 1 shows the whole wheel of the circle-of-fifths app: 36 chords in three
    rings (12 major, 12 relative minor, 12 diminished), every one labelled, the seven of C major
    lit, and the hour numerals around the outside. Part two proposed a quieter face: the fan, home
    and two hands, and nothing else.
    - Recommended: both, at different moments. The wheel is the face when you are awake and playing.
      When the alarm rings, everything outside the key's seven chords dims away and home glows, so a
      half-asleep thumb meets one obvious touch.
    - Until the builder says: the wheel, as built.
13. **Sonido as the sound engine.** Raised by the builder on 2026-12-08: "btw I was thinking about
    utilizing my repo "sonido"".
    - Recommended: yes, as one engine under every surface: the web toy (compiled to WebAssembly, run
      in an AudioWorklet), the native alarm, and later a bedside object. Sonido already runs one
      kernel on several targets, and the alarm's sound and timing would work the same way.
    - Why it fits: the alarm must be native to ring reliably, and so needs an engine that is not the
      browser's. Sonido's modal voices (vibraphone, celesta, kalimba, glockenspiel, and a chord bell
      whose partials are the chord's tones) are struck, ringing sounds of the kind an alarm wakes
      you with. And sonido measures loudness, so "more dominant before louder" can be held by
      measurement, as the sketch in `sketches/sonido-alarm/` does.
    - In what order: the resolve loop first, on the toy's current Web Audio synth, then the sound
      moves into sonido. The loop answers the question everything else waits on, and it needs no new
      engine to do it.
    - What it needs: sonido's newer synth engines, which Handy uses (`MultiSynth`, twelve factory
      patches, an arpeggiator). On 2026-12-08 they were on no branch of sonido on GitHub, and work
      here can only build on what is pushed.
    - Found on the builder's machine, 2026-12-08: the engines were in the sonido checkout there, all
      of them, and not yet pushed. Built against them, the sketch played the ladder with any of
      their twelve factory patches.
    - Whether they go to GitHub, answered 2026-12-08: "I want all of sonido's work to be solid and
      on main and prune any branches." Another session of the builder's did that work in sonido.
    - Done, 2026-12-08: all of sonido's work is on its `main` on GitHub, engines included, and every
      other branch is pruned (sonido's PR #11, merged as `d02504e`). The sketch's pin moved to
      `d02504e`, and it plays any factory patch with no special build (its page, "Other voices").
      Checked here, 2026-12-09: four runs made the same recordings bit for bit, and `sonido-synth`,
      engines included, still builds without the standard library, for the browser and for the Daisy
      Seed's chip. The same merge brought `sonido-theory`, music theory in exact numbers from the
      builder's game Treaty, with its own wheel of fifths. Whether this project's theory should come
      from it has not been asked.
    - Found while mastering the sketch, 2026-12-08: at the commit then pinned, `d4b5816`, sonido's
      loudness meter gated blocks that did not overlap, so on struck, ringing chords it read 0.3 dB
      low; its true peak read only the sample peak; and its limiter's delay was not what the limiter
      reported. The sketch worked around all three. The same PR #11 fixed them, and the sketch now
      uses sonido's meter and limiter as they are. Checked here, 2026-12-09, against ffmpeg and
      against the sketch's own workarounds; its page, `sketches/sonido-alarm/README.md`, has the
      measurements, in "What sonido lacked". One small gap is left: after its lookahead changes, the
      limiter reports its old latency until it has processed a sample. Its fix, like any change to
      sonido, waits for the builder's word.
    - License: sonido is AGPL-3.0-or-later, or a commercial license. Anything that ships with sonido
      inside is under the AGPL unless sonido's owner licenses it otherwise.
    - Until the builder says: the toy keeps its Web Audio synth, and sonido appears only in the
      sketch.
14. **How loud.** Raised by the builder on 2026-12-08: "Not sure about standards but when i
    engineered in a studio i would master tracks at -11  LUFS."
    - Done on those words: the sketch masters both its recordings to −11 LUFS integrated, with the
      true peak at −2.5 dBTP. ffmpeg's meter reads the same.
    - The standards, since he asked: Spotify plays music at −14 LUFS, or at −11 or −19 if the
      listener picks Loud or Quiet. It recommends mastering to −14, and asks a master louder than
      that to keep its true peak below −2 dB (its loudness normalization page, read 2026-12-08). So
      −11 is the level of Spotify's Loud setting.
    - The cost, measured: with the whole at −11 LUFS and no peak above −2.5 dBTP, no peak can stand
      more than 8.5 dB above the loudness of the whole. Unlimited, the loudest strike of these
      chords stands about 16 dB above the loudness of the whole, so about 8 dB has to come off the
      strikes. The limiter takes up to 16.4 dB off the loudest strike, and more than 3 dB off 29 %
      of the sound. It works so hard that the rungs' levels hardly follow their gains: to come out
      level, the rungs and home had to go in 7.2 dB apart. At −16 the limiter takes off at most 2.9
      dB, and they go in 1.1 dB apart. These figures held at both pins, `d4b5816` and `d02504e`.
      Whether the strikes keep their snap at −11 is for the builder's ears, with a pair at one
      loudness that differs only in the limiting (the sketch's page says how to make it).
    - Open: the alarm's own levels. On a phone, how loud the alarm is comes from the phone's alarm
      volume and from the app's own gain, and the ladder ends in "only then volume", which needs
      room above the rungs before it. Proposed: the master level is the top of the ladder, where it
      ends if nobody touches it, and the rungs before it play at one lower level, to be set by ear
      on the phone.
    - Also proposed, and a bet until heard: a voice that reaches −11 without being squeezed is a
      denser one. A sustained sound under the strikes, or bars struck more often, has less between
      its peaks and its loudness than struck bars ringing out.
    - Measured, not heard, with six of sonido's newer voices on the ladder at −11 (2026-12-08, and
      again at `d02504e` on 2026-12-09, with the same result): the limiter takes more than 3 dB off
      8 to 10 % of the FM voices' sound (IRON BELL, DX GLASS EP), whose held notes sustain, against
      29 % of the sketch's vibraphone's and 42 % of KALIMBA's. The sketch could not level the
      plucked SILK HARP at −11 with its true peak held under −2 dBTP; at −16 it could. The sketch's
      page, "Other voices", has the tables.
    - Until the builder says: the sketch masters to −11 LUFS, his level, with the true peak at −2
      dBTP or below. It renders at any other level for comparison (`-- OUT_DIR -16`).

## Proposed to set aside

The builder has not ruled on these. The parts argue against them, and say why.

- **A quiz to stop the alarm.** A half-asleep person is bad at naming things and resents being
  asked. It also exists already: Music Theory Alarm, on iOS. (Part one, "What it is not".)
- **A web page as the product.** A web page cannot promise to ring with the phone locked. The web is
  for the toy only. (Part one, "What must be true".)
- **The hour as the key.** See call 3.
- **The mirrored dial.** It would make every hour resolve into the next, and it would match no
  diagram anyone will meet elsewhere. See call 8.

## The bets, to be tested by ear and by mornings

The theory in the parts is arithmetic and has been checked. Each of these is a guess about people
until it is tried.

- Resolving the hanging chord feels good enough to want again. This is the first question, and the
  rest waits on it.
- Each rung of the ladder of pull (triad, seventh, flat ninth) is felt as more urgent than the last,
  at the same loudness. The sonido sketch holds the loudness level as heard: mastered to −11 LUFS,
  the four rungs and home measure within 0.14 dB of one another (sonido's meter, with its blocks
  overlapping as the standard asks), and between −10.7 and −10.8 LUFS by ffmpeg's (2026-12-08, and
  again at sonido `d02504e`, 2026-12-09). Whether the urgency rises is for ears.
  - Corrected 2026-12-08: this line said that each rung measured −20.0 LUFS dry, and the quicker
    rung −20.3. That was sonido's meter with its blocks end to end, and the sketch then levelled
    each chord struck alone. Measured as the standard asks, levelling each chord alone leaves the
    quicker rung 1.3 dB louder than the third. The sketch now levels each rung whole, as heard.
- One idea for about a week of mornings is the right pace.
- A month on one home pitch leaves a memory of that pitch.
- After some weeks a person can tell the time by ear from the hour's note.
- Pre-dominant, dominant and tonic come to be felt as "coming", "nearly" and "now".
- The drift of modes through the day is pleasant to live in, and resolving a morning alarm to a
  major home in a dim hour feels like bringing up the sun. This is the one place where part two
  corrects part one.
- A phrase heard whole at bedtime is half familiar in the morning.
- Far off: replaying the phrase quietly in deep sleep helps, and costs no sleep.
