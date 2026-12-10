# Rise and Harmonize

An alarm clock that teaches music theory and harmony by being music. Its face is a clock that is the
circle of fifths.

**Status, 2026-12-08: a design, and the first piece of a web toy.** The piece is a playable chord
wheel. The alarm itself is not built: nothing in the toy hangs, resolves or tells the time yet.
Nothing has been tested on mornings. The builder set the direction in a few sentences, kept word for
word in `material/the-builders-words.md`. Everything past those sentences is a proposal that waits
on the builder's yes.

## Where it came from

The builder had been playing with a circle-of-fifths app, woke to an alarm that "sucks", and asked:
"what if there was a like an alarm clock that taught you music theory and Harmony". Then: "be
ambitious". Then, of the clock that is the circle of fifths: "go wild and have fun - and maintain
coherence it shouldn't be overwhelming".

## What is built

**Piece 1, the chord wheel** (`index.html`, `styles.css`, `js/`). Built in another agent's session
and committed under the builder's name on 2026-11-27.

- The whole circle of fifths in three rings: 12 major chords outside, their 12 relative minors
  inside them, and 12 diminished chords innermost. All 36 play. The seven chords of C major are lit;
  the rest are dim.
- Touch a wedge and its chord sounds, through a synth built on the browser's Web Audio. The notes
  sounding are drawn as a shape on the clock's hours in the centre, and any tritone in the chord is
  drawn as a line straight across.
- Tap the centre for the chord's name and notes. Tap again for its relation to home, such as "V in C
  major". Nothing is shown unless asked.
- On a keyboard, 1 to 7 play the seven chords of C major.

It is not yet an alarm. There is no time and no clock hands, no hanging dominant, no resolving, no
snooze.

To try it: there is no build step. Serve the folder (`python3 -m http.server 8000` from the
repository's root) and open the page, on the same computer or from a phone on the same network.

Checked on 2026-12-08: `node --test tests/theory.test.mjs` passes 9 tests, the spellings and
voicings of all 36 chords among them. `node tests/verify-browser.mjs` opens the page in headless
Chrome, plays chords and measures the sound; it passed five runs in a row.

**A sketch of the alarm in sonido** (`sketches/sonido-alarm/`). The builder's Rust DSP framework,
sonido, renders the alarm's core gesture to two short recordings: the ladder of pull on the dominant
and the landing on home, and a snooze with its walk home. Each rung of the ladder is levelled to one
loudness as heard, by sonido's own meter, and both recordings are mastered to −11 LUFS, the
builder's level, with the true peak at −2.5 dBTP; ffmpeg's meter agrees. Nobody has said how they
sound yet. The sketch plays the same with any of sonido's twelve factory patches, and six were
rendered as candidate voices for the alarm (2026-12-08, and again at the current pin on 2026-12-09).
The sketch's page, `sketches/sonido-alarm/README.md`, has the measurements, and three gaps in sonido
that the sketch worked around until sonido fixed them. See calls 13 and 14 in `DECISIONS.md`.

## The design on one page

### The alarm

**The alarm is a phrase that stops on the dominant and hangs. You stop it by resolving it.**

An alarm is tension that ends when you act, and harmony is the craft of tension and release. So the
alarm is the lesson, and nothing is added to it.

- Before the time, a quiet drone fades in on home, and light rises with it.
- At the time, a phrase stops on the dominant. It gets more dominant before it gets louder: the
  triad, then the seventh, then the flat ninth, then rhythm and register, and only then volume.
- You touch home and the chord resolves. On the first mornings home glows. The glow fades as it
  stops being needed.
- Snooze is a deceptive cadence, V to vi: it lands, but not at home. Each snooze leaves you one
  fifth further out, and you walk back by falling fifths. One snooze is ii–V–I. Two is vi–ii–V–I.
- A plain stop is always there. There is no quiz, no score and no streak.
- Each morning's phrase is new, but one idea stays for a run of mornings and is heard before it is
  named: V to I, then IV–V–I, ii–V–I, the deceptive cadence, the relative minor, and on from there.

### The face

**The clock is the circle of fifths.** Twelve hours, twelve notes, laid out the way every textbook
draws them. The whole face is said with five words:

- A **place** is a note.
- **Home** is the place at the top.
- The **fan** is the run of neighbouring places that are lit: the notes in use.
- A **hand** points at a place. Home and the two hands together make a chord.
- A **turn** is the only way anything changes.

Piece 1 draws a fuller face than this: the whole wheel of chords. Which face, and when, was call 12
in `DECISIONS.md`. The builder's answer, given in passing on 2026-12-09, is both: the wheel while
you are awake, and when the alarm rings everything outside the key dims and home glows.

Each cycle of the clock teaches one thing, and arrives at its own speed:

| The cycle    | What turns                  | What it teaches                          | One thing it holds                                  |
|--------------|-----------------------------|------------------------------------------|-----------------------------------------------------|
| The tick     | the second hand             | pulse, metre, why a fifth is a fifth     | three against two, run fast, is a perfect fifth     |
| The hour     | the minute hand             | intervals and chords                     | 4:05 is major and 9:05 is minor                     |
| The half-day | the hour hand               | the notes of the scale, by ear           | telling the time with eyes shut is relative pitch   |
| The day      | the fan drifts              | modes                                    | Dorian, its own mirror, sits on six and six         |
| The week     | the idea, and the fan opens | cadences and progressions                | five notes open to seven, and the tritone arrives   |
| The month    | home steps one place        | keys and key signatures                  | the order of sharps is the fan read clockwise       |
| The year     | one whole lap               | why there are twelve notes at all        | on 29 February the clock plays the comma            |

![4:05 is C major and 9:05 is C minor, as mirror images on the dial](art/time-is-a-chord.png)

### Around those

- **Names are pull.** After the alarm, nothing is said. Tap the wedge you touched and it tells you
  what you did, at exactly the size that is true.
- **Function is anticipation.** Pre-dominant is "coming", dominant is "nearly", tonic is "now".
  Every reminder and timer speaks that way.
- **Night and morning are one phrase.** At bedtime tomorrow's phrase plays once, whole. In the
  morning it stops short, and the end is yours.
- **More ways to resolve.** Hum the missing note, play it on a real instrument, or tap the pulse
  back.
- **Two people.** Two phones in one room each carry part of the chord.
- **The flip.** Swap each odd hour with the one across from it and the circle of fifths becomes the
  circle of semitones. A deep layer, never the default face.
- **A bedside object,** far off: a ring of twelve lit wedges that turns as a dial.

### What must be true

- It rings, always. That needs a native shell, because a web page cannot promise it.
- If the synth fails, a plain alarm sounds in its place.
- Anyone can stop it.
- It sounds good on a phone speaker.
- A new idea can be said in the five words, or it is out.

## What is in here

| Path                              | What it holds                                                          |
|-----------------------------------|------------------------------------------------------------------------|
| `material/the-builders-words.md`  | What the builder said, word for word. The highest source.              |
| `DECISIONS.md`                    | What is settled, what was built, the open calls, and the bets.         |
| `DESIGN.md`                       | Part one: the alarm.                                                   |
| `THE-DIAL.md`                     | Part two: the clock face, and how much theory it carries.              |
| `index.html`, `styles.css`, `js/` | Piece 1, the chord wheel.                                              |
| `tests/`                          | The theory tests, and the check that drives the page in Chrome.        |
| `sketches/sonido-alarm/`          | The alarm's core gesture rendered with sonido, and what was measured.  |
| `art/`                            | The drawing of the time as a chord.                                    |
| `tools/`                          | Wrapping a document, and redrawing the picture.                        |
| `CLAUDE.md`                       | How to work in this repository.                                        |

Read the builder's words first, then part one, then part two. A later part corrects an earlier one,
and each correction is marked where it stands.

## What is decided

The direction, and three calls. The direction, in the builder's words of 2026-12-09: "I want this
thing to actually teach Harmony theory and music theory and voice leading and everything over time".
On the same day the builder answered three of the fifteen calls: sonido is the sound engine (13),
the master is −11 LUFS on the builder's ears (14), and the face is the wheel while awake and a
quieter one when the alarm rings (12, a yes in passing to the recommendation). On 2026-12-10 the
builder answered the tuning (7): equal temperament by default, with other tunings easy to bring in.
Calls 1 to 6 and 8 to 11 are open, though Piece 1 answered some in practice, and so is call 15, the
alarm's voice. All of it is in `DECISIONS.md`.

## The next step

A session on the builder's machine picked this up on 2026-12-08: everything here runs there as it
did before. At the builder's word, all of sonido's work is now on its `main`, with three gaps the
sketch had worked around fixed, and the sketch's pin has moved there (2026-12-09). The builder has
answered calls 12 to 14. One thing still waits on the builder's ears: which voice the alarm should
try (call 15).

Next, as recommended, and agreed to in passing on 2026-12-09: make the toy answer the question it
was for. Does resolving the hanging chord feel good enough to want it tomorrow morning?

On top of Piece 1, that means a phrase that stops on the dominant and climbs the ladder of pull, a
touch on home to resolve it, snooze as the deceptive cadence with its walk home, and "ring in N
minutes", so a nap can test it. Then the sound moves into sonido, and then a native shell makes it a
real alarm. Calls 1, 12 and 13 in `DECISIONS.md` say why, in that order.
