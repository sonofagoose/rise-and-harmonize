# rise-and-harmonize

An alarm clock that teaches music theory and harmony by being music, on a clock face that is the
circle of fifths. This repository holds the design, the first piece of a web toy (a playable chord
wheel), and a sketch of the alarm's sound in sonido. The alarm itself is not built yet.

## Read in this order

If `HANDOFF.md` is at the root, read it first: it is for a session on the builder's own machine.

1. `README.md`: the whole design on one page, and what is built.
2. `material/the-builders-words.md`: what the builder said, word for word.
3. `DESIGN.md` (part one, the alarm), then `THE-DIAL.md` (part two, the clock face). A later part
   corrects an earlier one, and each correction is marked where it stands, in both documents.
4. `DECISIONS.md`: what is settled, what was built, the open calls, and what stands in for each
   until it is answered.

## Which source wins

1. The builder, in the session.
2. The builder's words in `material/`, and the settled part of `DECISIONS.md`.
3. Checked facts: the arithmetic in the two parts, measurements with their source and date, and the
   papers the parts cite, at the strength the parts give them and no stronger.
4. The two parts. Everything in them is a proposal until the builder says yes.
5. The code says what the build does today. It is not a decision, and neither are its comments:
   `js/theory.js` calls call 7 "settled by Morgan", and `DECISIONS.md` does not yet have his words
   for it.

## What is and is not decided

- The builder decides what this is. So far the builder has given the direction and no more.
- Never present a proposal as decided. Never call a thing built, heard or tested that isn't.
- Open means not decided: ask the builder. `DECISIONS.md` says what stands in until then.
- When the builder answers a call, quote the words, with the date, in `DECISIONS.md` and at the
  place in the part where the call stands.
- **One plan, kept in this repository.** Piece 1 was built in another agent's session to a plan of
  numbered pieces that never reached the repository (the code mentions a Piece 4). The order of work
  lives in `README.md`, "The next step", and in `DECISIONS.md`. Change it there, not in a session.

## Rules that are easy to break

From the builder:

- "be ambitious". Never present smallness as a virtue.
- "maintain coherence it shouldn't be overwhelming". Ambition goes into depth that is reached on
  purpose, and never into a busier face.
- "go wild and have fun".

Proposed, and what the design rests on until the builder says otherwise:

- The five words: place, home, fan, hand, turn. A new idea that cannot be said with them is out.
- Learning is pull. Nothing is explained unless it is tapped. No quiz, no score, no streak.
- A plain stop is always there. The alarm always rings.
- At alarm time the face offers one obvious touch. Which face shows when (Piece 1's full wheel, or
  part two's fan, home and two hands) is call 12.
- The alarm gets more dominant before it gets louder. Hold that by measuring loudness, not by ear
  alone.

Working rules:

- **Music theory must be right,** with ratios or cents shown when it matters, and stated at exactly
  the size it is true. Compute a number before writing it down.
- **Claude cannot hear.** Anything about how a thing sounds or feels is a bet until the builder's
  ears and mornings say so. Measure what can be measured, and say what was not heard.
- **A paper is cited at the strength it has.** Say what it measured, on how many people, and what it
  does not show.
- **This repository is public.** Nothing personal about the builder goes into it.

Needs the builder's word first: changing the repository's visibility; putting the builder's
screenshot into the repository; treating any open call as answered; publishing the toy anywhere
(GitHub Pages included); changing sonido, or anything in a sonido checkout on his machine, where
other sessions work.

## Working

- Documents are in plain words, wrapped at 100 columns.
- A number is either computed or measured, with its source, or marked as a guess.
- A new idea goes into a part marked as a proposal. A correction to a part is marked where it
  stands.
- Commit and push each finished step. Keep `README.md` and `DECISIONS.md` true.

## Commands

```
python3 -m http.server 8000                           # serve the toy; no build step
node --test tests/theory.test.mjs                     # the theory tests
node tests/verify-browser.mjs                         # drive the page in headless Chrome
SHOT_DIR=DIR node tests/verify-browser.mjs            # the same, saving screenshots to DIR
cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR  # the sketch
python3 tools/wrapmd.py FILE FILE                     # wrap a document to 100 columns
python3 tools/dial.py art/time-is-a-chord.svg         # redraw the picture
node tools/shot.js art/time-is-a-chord.svg art/time-is-a-chord.png 2   # render it at double size
```

- `verify-browser.mjs` launches `google-chrome`, or the Chrome or Chromium named in `CHROME`. It
  measures the sound through the page's own analyser, so it needs no sound card, and it passes
  `--autoplay-policy=no-user-gesture-required` so the page may start audio without a touch.
- The sonido sketch fetches sonido from GitHub at a pinned commit. It masters to −11 LUFS, the
  builder's level; a second argument masters to another (`-- OUT_DIR -16`). Two runs on one machine
  gave the same recordings, bit for bit (2026-12-08). On a second machine, the builder's (Linux,
  x86-64, rustc 1.99.0), all four recordings at −11 and −16 matched the sums on the sketch's page
  bit for bit, and ffmpeg 9.0.2 read the same loudness and true peak (2026-12-08). The sketch's
  page, `sketches/sonido-alarm/README.md`, also says how to build against a sonido checkout on disk:
  from `sketches/sonido-alarm/`, with a `.cargo/config.toml` that git ignores, and never committing
  the `Cargo.lock` it rewrites. Built that way with `--features engines`, a third argument plays the
  chords with one of sonido's newer factory patches (`-- OUT_DIR -11 iron-bell`).
- `wrapmd.py` expects each paragraph and each list item on one long line. Tables, headings, images
  and code pass through. It is copied from gameguy, `spec/tools/wrapmd.py`.
- `shot.js` needs Node with Playwright and a Chromium it can launch.

## Neighbours

- **sonido** (`ampactor-labs/sonido`, public; AGPL-3.0-or-later or a commercial license): the
  builder's Rust DSP framework. One kernel runs unchanged in CLAP and VST3 plugins, a browser editor
  and Daisy Seed pedal firmware. Its synth crate, `sonido-synth`, builds without the standard
  library and builds for the browser (`wasm32-unknown-unknown`, checked 2026-12-08). It has modal
  voices (vibraphone, celesta, kalimba, glockenspiel, marimba) and `chord_bell`, a bell whose
  partials are a chord's tones. Its analysis crate measures loudness (LUFS) and true peak. Whether
  it becomes this project's engine is call 13.
- At the pinned commit, sonido's loudness meter gates blocks that do not overlap, its true peak
  reads the sample peak, and its limiter's delay is not what it reports. The sketch works around all
  three, and its page says how and what the likely fixes are. Fix them in sonido only with the
  builder's word.
- **Handy** (`sonofagoose/sonido-r36s`): the builder's pocket synth on sonido for the R36S handheld.
  It uses newer sonido synth engines (`MultiSynth`, twelve factory patches, an arpeggiator) that
  were on no branch of sonido on GitHub on 2026-12-08. They are in the sonido checkout on the
  builder's own machine, not yet pushed (checked 2026-12-08).
- **noodles**: the builder's phone-first music sketchpad, Vite and Tone.js. Part one proposes
  carrying over its four rules, and asks whether a morning's phrase should open in it (call 5).
- The builder's phone, from the screenshot, is an Android phone (inferred). A real alarm needs a
  native shell there.
