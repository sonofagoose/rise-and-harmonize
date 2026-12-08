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
`THE-DIAL.md`. Calls 12 and 13 came up after the two parts were written, and are stated in full
here. This is the ledger. None has been answered in the builder's words.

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
      patches, an arpeggiator), are not on any branch of sonido on GitHub as of 2026-12-08. Work
      here can only build on what is pushed.
    - License: sonido is AGPL-3.0-or-later, or a commercial license. Anything that ships with sonido
      inside is under the AGPL unless sonido's owner licenses it otherwise.
    - Until the builder says: the toy keeps its Web Audio synth, and sonido appears only in the
      sketch.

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
  at the same loudness. The sonido sketch holds the loudness level: each rung measures −20.0 LUFS
  dry, and the quicker, higher rung −20.3 LUFS (sonido's meter, 2026-12-08). Whether the urgency
  rises is for ears.
- One idea for about a week of mornings is the right pace.
- A month on one home pitch leaves a memory of that pitch.
- After some weeks a person can tell the time by ear from the hour's note.
- Pre-dominant, dominant and tonic come to be felt as "coming", "nearly" and "now".
- The drift of modes through the day is pleasant to live in, and resolving a morning alarm to a
  major home in a dim hour feels like bringing up the sun. This is the one place where part two
  corrects part one.
- A phrase heard whole at bedtime is half familiar in the morning.
- Far off: replaying the phrase quietly in deep sleep helps, and costs no sleep.
