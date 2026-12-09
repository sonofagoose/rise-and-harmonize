# Handoff: picking this up on the builder's machine

Written on 2026-12-08 by a cloud session, for a Claude Code session on the builder's own machine.
The cloud session could see sonido only as it is on GitHub; sonido's newest work is on the builder's
machine. This file is a handoff, not a plan: the order of work stays in `README.md`, "The next
step", and in `DECISIONS.md`. When everything below is done, and what it found is in those files,
delete this file in a commit.

**Where this stands, 2026-12-09.** Sections 1 to 3 are done, and section 4 but for the builder's
answer on voices. What they found is in `CLAUDE.md`, in `DECISIONS.md` (call 13) and on the sketch's
page. Section 4 describes sonido as it was on 2026-12-08: since then all of sonido's work is on its
`main` on GitHub, every other branch pruned, and the sketch pins that `main`. What is left is the
builder's: which voices to try, and the calls in section 5.

The prompt that starts it:

> Pull github.com/sonofagoose/rise-and-harmonize (default branch `ccr-334068b6-o8y9ag`; if it is not
> on this machine yet, clone it beside sonido) and follow HANDOFF.md at its root. Sonido's newest
> synth work is only on this machine, and another session may be working in that checkout: look,
> don't touch, until I say.

## 1. The repository

- The default branch is `ccr-334068b6-o8y9ag`, a name a cloud session gave it. Renaming it `main` is
  the builder's call.
- If a clone is already on this machine, look before pulling. Piece 1 was built in another agent's
  session and committed under the builder's name, and that session may have left work in a clone
  here. Run `git status`, `git branch -vv`, `git stash list` and `git log --oneline @{u}..` in it,
  and discard nothing without the builder's word.
- If there is none: `git clone https://github.com/sonofagoose/rise-and-harmonize.git` beside sonido,
  then `git checkout ccr-334068b6-o8y9ag`.

## 2. Read

`CLAUDE.md`, then what it lists, in its order. Then `sketches/sonido-alarm/README.md`, the sketch's
own page.

## 3. Check that it runs here

- `node --test tests/theory.test.mjs`: 9 tests, all passing.
- `node tests/verify-browser.mjs` drives the page in headless Chrome. It launches `google-chrome`;
  where there is none on the path, name a Chrome or Chromium in `CHROME`, as on a Mac:
  `CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"`.
- `python3 -m http.server 8000` from the root serves the toy, for this machine or a phone on the
  same network.
- `cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR` renders the
  sketch at −11 LUFS. Compare what it prints with the sketch's page, and the SHA-256 sums of the two
  recordings with the ones there. Whether they match across machines has not been checked; write
  down in `CLAUDE.md` what this machine gives.

## 4. Sonido as it is here

**What GitHub has** (`ampactor-labs/sonido`, checked 2026-12-08): `main` at `d4b5816`, the commit
the sketch pins. Its synth crate has the modal voices and `chord_bell`, its analysis crate the
loudness meter, and its registry the reverb and the limiter.

**What GitHub does not have**: the newer synth engines that Handy (`sonofagoose/sonido-r36s`) uses.
They are `MultiSynth`, `FACTORY_PATCHES`, `SynthPatch` and `EngineKind`, and the arpeggiator:
`Arpeggiator`, `ArpPattern`, `ArpDivision`, `ArpEvent`. None of the four branches of sonido on
GitHub had any of them on 2026-12-08. Handy builds against `../sonido` by path, so they are most
likely in the builder's sonido checkout on this machine and not yet pushed. Handy's README names
five engines (analog, four-operator FM, modal, wavetable, plucked string) and twelve factory
patches, among them Vibraphone, Kalimba, Crystal Bowl, Iron Bell, DX Glass EP and Silk Harp.

**Look, don't touch.** Another session, Handy's for one, may be working in that checkout. Without
the builder's word, do nothing that changes it: no commit, push, stash, reset, clean, or checkout of
another branch. Only reading:

```
cd ~/Projects/sonido          # or wherever it is: Handy expects it beside sonido-r36s
git status --short
git branch -vv
git log --oneline origin/main..HEAD
git stash list
git worktree list
grep -rln -e MultiSynth -e FACTORY_PATCHES -e Arpeggiator -e EngineKind crates/
```

`git fetch origin` brings `origin/main` up to date if it is stale; it changes no branch and no file.

Then tell the builder what is there: which of those engines, on which branch, how many commits ahead
of GitHub, and what is not committed. And ask him two things:

1. Will the new engines go to GitHub? Work in this repository can pin only what is pushed. That is
   his call, in his repository.
2. Which voices should the alarm try? Candidates: the modal engine's Vibraphone, Kalimba and Crystal
   Bowl, the FM engine's Iron Bell and DX Glass EP, and Silk Harp. Render the ladder with each and
   let him listen.

To try them before they are pushed, build the sketch against the checkout without committing
anything: "Against a sonido checkout on disk", in the sketch's page. Once they are pushed, move the
pin, as that section says.

**Three things in sonido the sketch works around**, written up in the sketch's page with the
measurements and the likely fixes: the loudness meter's blocks do not overlap, its true peak reads
the sample peak, and the limiter's delay is not what it reports. Check whether the checkout here
still has them (`crates/sonido-analysis/src/loudness.rs`,
`crates/sonido-effects/src/kernels/limiter.rs`), tell the builder, and change sonido only with his
word.

## 5. Then

- Ask the builder the calls that wait on him, beginning with 12, 13 and 14 in `DECISIONS.md`. For
  14, how loud: he has the two recordings at −11, and a pair at one loudness, −16 LUFS, one mastered
  at −16 and one mastered at −11 and turned down 5 dB, so that only the limiting differs. The
  sketch's page says how to make the pair again.
- Record his words, verbatim and dated, in `material/the-builders-words.md`, and at the call they
  answer.
- Then the next step as `README.md` gives it: the resolve loop on Piece 1, then the sound into
  sonido, then a native shell.

## 6. Easy to forget

- Claude cannot hear. Render, measure (sonido's meter as the sketch uses it, and ffmpeg's `ebur128`
  filter as a check), and ask the builder to listen.
- The repository is public. Nothing personal about the builder goes into it, and the screenshot
  stays out.
- Commit and push each finished step to `ccr-334068b6-o8y9ag`, and keep `README.md` and
  `DECISIONS.md` true.
- Sonido is AGPL-3.0-or-later, or a commercial license (call 13).
