# The dial

Part two of the design, 2026-11-27. Read `DESIGN.md` first. Where this part corrects part one, the
correction is marked where it stands, in both documents.

**Status: every part of this is a proposal.** Nothing here has been built, heard or tested. The
theory is arithmetic and has been checked. How any of it feels is a bet.

The question, in the builder's words: "how much of music theory could we actually teach and learn
and enjoy using this concept?" And the condition: "maintain coherence it shouldn't be overwhelming".

## The answer

Most of the theory of tonal music, and without adding anything to the clock.

A clock and tonal music are built the same way: twelve places on a circle, a home you leave and come
back to, and cycles nested inside each other by whole-number ratios. So each part of a clock already
is a piece of theory. The work is to notice it and let it sound.

## Five words

The whole clock is said with five words. Nothing gets into the design unless it can be said with
them.

- A **place** is a note. There are twelve, a fifth apart, laid out the way every textbook draws the
  circle of fifths.
- **Home** is the place at the top.
- The **fan** is the run of neighbouring places that are lit: the notes in use.
- A **hand** points at a place. Home and the two hands together make a chord.
- A **turn** is the only way anything changes.

Counting is free. Nine o'clock plus five hours is two o'clock, and the ninth place plus five fifths
is the second place. Anyone who can count hours can already transpose. Music theorists draw the
twelve notes on a clock face for this reason.

## Seven cycles, one lesson each

A clock is cycles inside cycles. Each one teaches one thing, and each arrives at its own speed, so a
person only ever meets the one they are living in.

| The cycle    | What turns                  | What it teaches                              |
|--------------|-----------------------------|----------------------------------------------|
| The tick     | the second hand             | pulse, metre, and why a fifth is a fifth     |
| The hour     | the minute hand             | intervals and chords                         |
| The half-day | the hour hand               | the notes of the scale, by ear               |
| The day      | the fan drifts              | modes                                        |
| The week     | the idea, and the fan opens | cadences and progressions                    |
| The month    | home steps one place        | keys and key signatures                      |
| The year     | one whole lap               | why there are twelve notes at all            |

### The tick: rhythm, and why a fifth is a fifth

- The second hand is a metronome at sixty.
- Twelve ticks round the dial is a bar of twelve. Twelve is three fours and also four threes, so two
  against three lives in it.
- **Wind the clock.** Drag the dial and time runs fast. At about twenty ticks a second (an
  approximate figure) the ticks blur into a tone. Three against two has become the ratio 3:2, which
  is a perfect fifth. Four against five against six has become a major triad. Rhythm and harmony are
  one thing at two speeds.
- A real clock already does it. The minute hand makes twelve laps to the hour hand's one, and 12:1
  is three octaves and a pure fifth. The second hand runs 60:1 against the minute hand, which is
  five octaves and a pure major seventh (15:8).

### The hour: the time is a chord

Home, the hour hand and the minute hand are three notes. So every time of day is a chord, and some
times are famous ones. The hour hand counts as pointing at its hour, and the minute hand at the
nearest five minutes.

![4:05 is C major and 9:05 is C minor, as mirror images on the dial](art/time-is-a-chord.png)

| The time | The places  | With home on C | The chord                      |
|----------|-------------|----------------|--------------------------------|
| 4:05     | 12, 4, 1    | C, E, G        | major triad                    |
| 9:05     | 12, 9, 1    | C, E♭, G       | minor triad                    |
| 4:50     | 12, 4, 10   | C, E, B♭       | dominant seventh, no fifth     |
| 5:20     | 12, 5, 4    | C, B, E        | major seventh, no fifth        |
| 9:50     | 12, 9, 10   | C, E♭, B♭      | minor seventh, no fifth        |
| 6:45     | 12, 6, 9    | C, G♭, E♭      | diminished triad               |
| 4:40     | 12, 4, 8    | C, E, G♯       | augmented triad                |

- **Major and minor are mirror images.** The mirror stands between home and its fifth. Four o'clock,
  the major third, reflects to nine o'clock, the minor third. The fan reflects with it: the key of C
  major (places 11 to 5) becomes C minor (places 8 to 2).
- **The even divisions of the hour are the symmetric chords.** The half hour is a tritone (:00 and
  :30). The thirds are an augmented triad (:00, :20, :40). The quarters are a diminished seventh
  chord (:00, :15, :30, :45). Every ten minutes is the whole-tone scale. These are exactly the ways
  twelve divides evenly, which is why a clock and these chords share them.

### The half-day: the notes of the scale, by ear

Each hour chimes its own note over the home drone.

| Hour | Note, over home     | Hour | Note, over home    |
|------|---------------------|------|--------------------|
| 12   | home                | 6    | the tritone        |
| 1    | the fifth           | 7    | the flat second    |
| 2    | the second          | 8    | the flat sixth     |
| 3    | the sixth           | 9    | the minor third    |
| 4    | the major third     | 10   | the flat seventh   |
| 5    | the leading tone    | 11   | the fourth         |

- **Home's two neighbours are the two cadences.** One o'clock is the dominant: from there home is V
  to I. Eleven o'clock is the subdominant: from there home is IV to I, the "amen". Part one put the
  plagal cadence at bedtime, and eleven is where it lives.
- Five and seven are the two notes a semitone from home, one below and one above. Six is the
  tritone, as far from home as a hand can get.
- Each half-day is a trip out and back: out through the bright side (1 to 5), furthest at six, home
  through the dark side (7 to 11).
- **Telling the time with your eyes shut is relative pitch.** That is the learning this layer is
  after, and nobody has to be told it is ear training.
- Clockwise is later, and further from home. Part one's snooze already works this way: each snooze
  is one place later. A countdown timer runs the other way, so it falls by fifths, and its last four
  places are vi–ii–V–I.

### The day: modes

The fan always holds home. Where home sits inside the fan is the mode.

| The fan covers | The mode   | Centred on            |
|----------------|------------|-----------------------|
| 12 to 6        | Lydian     | noon                  |
| 11 to 5        | Ionian     | 10 a.m. and 2 p.m.    |
| 10 to 4        | Mixolydian | 8 a.m. and 4 p.m.     |
| 9 to 3         | Dorian     | 6 a.m. and 6 p.m.     |
| 8 to 2         | Aeolian    | 4 a.m. and 8 p.m.     |
| 7 to 1         | Phrygian   | 2 a.m. and 10 p.m.    |
| 6 to 12        | Locrian    | midnight              |

- **The fan drifts with the light.** There are six steps up to the brightest mode and six back down,
  and twenty-four hours to do them in. So one note changes every two hours, on the odd hours. The
  third turns major at seven in the morning and minor at five in the evening. At eleven at night the
  fifth above home gives way, and it comes back at one.
- Dorian has home in the exact middle of the fan. It is the one mode that is its own mirror image,
  and it sits on six and six, between dark and light.
- A precedent, with care: Hindustani music assigns ragas to watches of the day. Bhatkhande's scheme
  uses eight watches. Scholars dispute its age and its basis, and players treat it as advice.
- A candidate: pin Dorian to the real sunrise and sunset, so that the modes breathe with the
  seasons.
- **This corrects part one, "Sunrise in six notes" (a candidate, to be heard).** Part one's ramp
  reached major before the alarm. With the drift, a morning alarm sounds in a dim hour, where the
  fan has no leading tone. The alarm's dominant seventh reaches one or two places past the fan's
  bright edge to get it, exactly as a minor key does; that borrowed note is why the harmonic minor
  exists. Resolving to a major home in a minor hour is a Picardy third. So the last step of sunrise
  is the one the person makes. Whether the drift should be pinned to the alarm, so that the third
  turns major at the moment of resolving, is an open call.

### The week: one idea, and the fan opens

- Part one's ladder stands: one cadence or progression for a run of mornings.
- **The fan's width is the zoom.** One lit place is the drone. Two are home and its fifth. Five are
  the pentatonic scale. Seven are the key. Twelve are everything.
- Opening the fan from five to seven adds its two end places, 11 and 5. In C those are F and B: the
  tritone inside the dominant seventh, the engine of part one's alarm. So in the first weeks, with
  five lit, nothing can clash. Tension arrives when the fan opens.

### The month: keys

- Home steps one place on the first of the month, as in part one. The fan turns with it: the note at
  its tail goes dark and the next place past its head lights. From January to February, F goes and
  F♯ comes.
- **A key signature is how far the fan has turned since January.** The order of sharps, F C G D A E
  B, is January's fan read clockwise. The order of flats is the same fan read the other way.
- In January the seven lit places are the piano's white keys and the five dark ones are the black
  keys. The five dark ones are a pentatonic scale of their own.
- The relative minor is the same fan with home three places clockwise. The parallel minor is the
  same home with the fan three places back: the mirror in the picture.

### The year: why there are twelve

- Twelve pure fifths overshoot seven octaves by 531441:524288, which is 23.46 cents: the Pythagorean
  comma. The circle does not truly close. Equal temperament closes it by narrowing every fifth by
  1.955 cents.
- The calendar has the same trouble. A year is 365.2422 days, which is not a whole number, and the
  leap day is the patch. Temperament is music's leap day. **On 29 February the clock plays the
  comma:** twelve pure fifths against seven octaves, beating.
- Morning and afternoon: thirteen o'clock and one o'clock are one place with two names, as B♯ and C
  are one key on the piano. The dial folds an endless line into a circle, for hours and for fifths
  alike.
- Arithmetic, for fun: one day, raised twenty-five octaves, is 388.36 Hz. That is a G about 16 cents
  flat of concert pitch.

## One hidden door: the flip

Swap each odd hour with the hour across from it: 1 with 7, 3 with 9, 5 with 11. The even hours stay
where they are. The circle of fifths has become the circle of semitones, and the same swap turns it
back.

- In the fifths view, near means related. It is harmony's map.
- In the semitone view, near means next door in pitch. It is melody's map, and the fan spreads out
  into the pattern two, two, one, two, two, two, one. Those are the whole and half steps of the
  major scale, and the piano's white keys.
- Let the second hand play those seven places and the pattern is a rhythm: the seven-stroke bell
  pattern of twelve-pulse music from Ghana. The scale and the bell are one shape.
- The six places that never move are the whole-tone scale.

This is a deep layer, reached on purpose and never the default face.

## What keeps it from being too much

- The default face shows the fan, two hands and home. Nothing else.
- Time is the gate. February's key cannot be met in January. Each layer arrives at the speed of its
  own cycle.
- Everything else is pull, as in part one.
- The test for any new idea: can it be said in the five words? If it needs a sixth, it is out.

## What the dial does not teach

- Voice leading past one or two notes that lean, and counterpoint.
- Timbre, orchestration, lyrics, and form beyond leaving home and coming back.
- Fluent reading. A staff in the middle of the dial, as in the circle-of-fifths app, can show what
  is sounding, on a tap. That is recognition and not fluency.
- Tunings with other than twelve notes. A dial of 53 places closes far better (53 pure fifths miss
  31 octaves by 3.6 cents), and that is a different clock.

## Calls this part adds

8. **Which way round.** Fifths clockwise, as every textbook and the circle-of-fifths app draw it
   (recommended). The cost: resolving runs anticlockwise. A mirrored dial would make every hour
   resolve into the next, and would match no diagram anyone will meet elsewhere.
9. **The hands over a fixed home.** This part is built on home staying at the top all month. Part
   one's call 3 is still the builder's.
10. **What the drift is pinned to.** The clock, the real sun, or the alarm.
11. **Whether the face sounds unasked.** Hour chimes are a lot of sound in a home. Recommended:
    silent until touched, with chimes as a choice.

## The first step, updated

Part one's toy stands. This part adds one thing to it: the live face. The dial showing now, with the
fan, home and two hands, and a touch to hear the time.

## Sources

- The scale and the bell pattern as one shape: <https://jyx.jyu.fi/jyx/Record/jyx_123456789_51168>
  and <https://ecommons.cornell.edu/items/fb709c5b-104e-4cf5-9ce9-72fd46eb70f5>. Pressing (1983) is
  named as an early source in <https://forum.ircam.fr/article/isomorphisms-between-time-and-tone/>;
  that paper has not been read here.
- Ragas and the time of day:
  <https://www.sahapedia.org/sites/default/files/An%20Enquiry%20into%20the%20Raga-Time%20Association%20-%20Mukund%20Lath.pdf>
  and <https://hinduismtoday.com/magazine/february-2000/2000-02-testing-the-time-theory/>.
- The ratios, cents and frequencies are computed here. The cents use 1200 times the base-two
  logarithm of the ratio, and concert pitch is A at 440 Hz.
