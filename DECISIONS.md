# Decisions

What is settled, what is open, and why. The builder decides what this is. A decision lands here with
the builder's words quoted and dated. Until then a recommendation is only a recommendation.

Brought up to date: 2026-12-10.

## Settled: what the builder has said

The words in full are in `material/the-builders-words.md`.

| What is settled                                                                | The builder's words                                                                                              | When       |
|--------------------------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------|------------|
| It is an alarm clock that teaches music theory and harmony.                    | "an alarm clock that taught you music theory and Harmony and like all the stuff"                                 | 2026-11-26 |
| It is ambitious.                                                               | "be ambitious"                                                                                                   | 2026-11-26 |
| It is fun, it holds together, and it is not overwhelming.                      | "go wild and have fun - and maintain coherence it shouldn't be overwhelming"                                     | 2026-11-26 |
| The design is kept in this repository, as documents.                           | "hold essence of this conversation so far in the repo"                                                           | 2026-11-27 |
| It really teaches: harmony, theory and voice leading, over time.               | "I want this thing to actually teach Harmony theory and music theory and voice leading and everything over time" | 2026-12-09 |
| Sonido is the sound engine (call 13).                                          | "Sonido fs the engine."                                                                                          | 2026-12-09 |
| The master is −11 LUFS, on the builder's ears (call 14).                       | "Master things to -11 and that's trusting my ears"                                                               | 2026-12-09 |
| What was recommended on calls 12, 13 and 14 stands.                            | "and yeah all the other suggestions sure why not"                                                                | 2026-12-09 |
| Equal temperament is the default; other tunings are easy to bring in (call 7). | "equal temperament should be the default focus and that different tunings should be easily allowed/worked with"  | 2026-12-10 |

The name of the repository, rise-and-harmonize, is the builder's.

**Taken up, and not yet a yes to any detail.** Part one proposed a clock face that is the circle of
fifths. The builder then asked how far the concept goes "in the mesh with like the clock that is the
circle of fifths as well". That is taking the idea up. It is not a yes to anything in part two.

The last row is a yes given in passing to several recommendations at once. Each is quoted at its
call below, as it was put, so that the yes can be read against it.

**An aim for sonido.** In the same message the builder asked how to "make sonido the best for
anything that has to drop from theory or music or synthesis" ("drop" reads as "draw"; the message
was dictated). That is an aim for sonido, the builder's own repository, and the question behind a
research report. It is not yet a plan, and a change to sonido still waits for the builder's word
each time.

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
`THE-DIAL.md`. Calls 12 to 15 came up after the two parts were written, and are stated in full here.
This is the ledger. The builder answered calls 12, 13 and 14 on 2026-12-09, and call 7 on
2026-12-10. Calls 1 to 6 and 8 to 11 are open, though Piece 1 answered some in practice, and call
15, the alarm's voice, is new and open.

1. **The first build.** A web toy for feel, or straight to a native alarm?
   - Answered in practice: the web toy came first (Piece 1). The native alarm is still ahead.
   - Built 2026-12-10, as recommended and agreed to in passing on 2026-12-09: the resolve loop, on
     top of Piece 1 (`README.md`, "What is built"). The toy can now ask the question it was for, and
     only the builder's naps and mornings can answer it: does resolving the hanging chord feel good
     enough to want it tomorrow morning?
   - Where the design was silent, the toy chose. Each choice is a guess, to be set by ear and by
     mornings:
     - Before the dominant, a lead-in of I, then IV, 0.8 s apart, so that home is heard before the
       dominant hangs over it.
     - The dominant strikes every 2 s, four times on each rung. The quicker rung strikes every
       second, eight times. Then come three steps of 3 dB, eight strikes each, to the top. The
       sonido sketch's ladder is quicker (1.6 s and 0.8 s) to fit a 20-second recording.
     - The rungs play 9 dB under the top. Measured in the page, the lead-in and every rung read
       −24.3 LUFS, within 0.02 dB of one another, and the steps read −21.3, −18.4 and −15.6 (ITU-R
       BS.1770, the ring rendered offline in Chrome; `node tools/level-ring.mjs`). The quicker rung,
       struck twice as often, needed 1.5 dB less gain to read the same, and the lead-in 2.5 dB less.
     - A quiet drone on C and G fades in over the 45 seconds before the time, when the alarm is set
       a minute or more ahead.
     - The snooze is five minutes (`?snooze=SECONDS` sets another). From vi, where two snoozes leave
       the ring, a snooze lands on iii.
     - Home resolves the alarm only from V. After a snooze the way home is the walk, one touch per
       chord, with the next step glowing. Any other chord sounds, and the ring comes back after 1.6
       s.
     - The plain stop works three ways: the word "stop", the Escape key, and holding anywhere for
       two seconds (part one's proposal; the length is a guess).
     - The glow does not yet fade over mornings, and nothing is kept from one morning to the next.
   - Not yet: the top of the ladder measures about −15.6 LUFS in the page, not −11 (call 14). Struck
     chords need a lookahead limiter to reach −11 with the true peak under −2 dBTP (the sketch took
     up to 16 dB off their peaks), and the browser's compressor is not one. The −11 comes with the
     move into sonido.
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
   - The code said so first: the comment above `midiToFreq` in `js/theory.js` reads "Call 7 settled
     by Morgan", for equal temperament with A4 at 440 Hz, before the builder's words were in this
     repository.
   - Answered 2026-12-10: "equal temperament should be the default focus and that different tunings
     should be easily allowed/worked with". It was said of sonido, in reply to the research report's
     finding that sonido's synth plays only equal-tempered notes and so cannot sound the pure
     intervals of its own theory crate. It is taken to cover this project too, which is built in
     equal temperament already.
   - So: equal temperament is the default, here and in sonido, and another tuning should be easy to
     bring in and work with. The toy and the sketch stay as built. Just intonation over the drone,
     as part one put it, becomes something that can be switched in and heard, and no longer a choice
     between the two.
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
    - Answered 2026-12-09: "and yeah all the other suggestions sure why not". What had been put: "I
      recommend both. The wheel is the face while you're awake. When the alarm rings, everything
      outside the key dims and home glows." So both, at different moments. It is a yes in passing to
      the recommendation as a whole; how the alarm-time face looks is still to be drawn and shown to
      the builder.
    - Until that face is built: the wheel, as built.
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
      from it was asked on 2026-12-09, below.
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
    - Answered 2026-12-09: "Sonido fs the engine." So sonido is the sound engine.
    - The order was put with it: "The resolve loop gets built first on the toy's current browser
      sound, then the sound moves into sonido." It got "and yeah all the other suggestions sure why
      not", so the order stands.
    - Whether the theory should come from `sonido-theory` was put as a question in the same message,
      and the answer does not single it out. The builder's aim for sonido, above, points the same
      way. Taken as the direction, to be worked out and put to the builder again as a concrete
      change before the toy's own theory (`js/theory.js`) is replaced.
    - Until the resolve loop is built: the toy keeps its Web Audio synth, and sonido appears only in
      the sketch.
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
    - Answered 2026-12-09: "Yeah dude I told you that Master things to -11 and that's trusting my
      ears and so f*** it it beats everything else". So −11 LUFS is the level, on the builder's
      ears. The message does not say whether the builder has heard the sketch's recordings.
    - The alarm's own levels were put with it: "−11 is the top of the ladder, and the steps before
      it play lower, set by ear." That got "and yeah all the other suggestions sure why not", so the
      proposal above stands, and the lower levels are still to be set by ear on the phone.
    - So: the sketch masters to −11 LUFS with the true peak at −2 dBTP or below. It renders at any
      other level for comparison (`-- OUT_DIR -16`).
15. **The alarm's voice.** Which of sonido's voices should the alarm try? Put to the builder on
    2026-12-09 and not answered yet: it waits for the builder's ears.
    - The candidates: the sketch's own vibraphone, and six of sonido's factory patches, the modal
      VIBRAPHONE, KALIMBA and CRYSTAL BOWL, the FM IRON BELL and DX GLASS EP, and the plucked SILK
      HARP. The sketch renders the ladder and the snooze with each (its page, "Other voices"), and
      the measurements are there. Nobody has heard them.
    - Measured, not heard: at −11 the held voices (the FM pair, and the bowed bowl) are squeezed
      least by the limiter and the struck voices most, and the sketch could not bring SILK HARP
      level at −11. See call 14.
    - Until the builder says: the sketch's own vibraphone, with sonido's chord bell at home.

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
  rest waits on it. The toy can ask it since 2026-12-10.
- Each rung of the ladder of pull (triad, seventh, flat ninth) is felt as more urgent than the last,
  at the same loudness. The sonido sketch holds the loudness level as heard: mastered to −11 LUFS,
  the four rungs and home measure within 0.14 dB of one another (sonido's meter, with its blocks
  overlapping as the standard asks), and between −10.7 and −10.8 LUFS by ffmpeg's (2026-12-08, and
  again at sonido `d02504e`, 2026-12-09). The toy holds it too: in the page, the lead-in and the
  four rungs measure within 0.02 dB of one another (2026-12-10). Whether the urgency rises is for
  ears.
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
