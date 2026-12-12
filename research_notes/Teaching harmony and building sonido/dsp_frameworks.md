# DSP and synthesis frameworks: the landscape, the bar, and where sonido stands

Status of these notes: complete as far as the budget went (2026-12-10). The local inventory and gap
analysis (the last section) were the first priority and are the fullest part. The outside landscape
was covered with 59 searches and page reads; each section's Gaps list says what was left out, and
the teaching section and the measured-latency question are the thinnest.

How to read the sources. Local facts cite files in the local checkout of sonido
(`~/Projects/sonido`), commit `d02504e` (branch `main`, 2026-12-08), as paths relative to that
checkout. Nothing in the checkout was built, run or changed for these notes: every local fact was
read from a file or from a read-only `git` command, and none was verified by running the code.
Outside facts carry a link and an evidence tag: [docs] official documentation or a standard, [repo]
a repository's own facts, [measured] a measurement, [paper], [vendor] a vendor's claim about its own
product, [anecdote] forum or blog opinion, [search] read from a search-result summary and not from
the page itself. "Not checked" means the status or version comes from the researcher's training data
(to mid-2026) and was not confirmed on the web for these notes.

## The landscape of audio frameworks

### Takeaway

The field splits into plugin frameworks (JUCE, iPlug2, DPF, and in Rust nih-plug, its fork nice-plug
and clack), DSP compilers that reach many targets (Faust, Cmajor, RNBO, the Heavy compiler),
microcontroller libraries (DaisySP, the Teensy Audio Library, Mutable Instruments' firmware),
browser libraries (Tone.js on Web Audio) and Rust building blocks (cpal, FunDSP, Firewheel). Of
those checked for these notes, JUCE, CLAP, Faust, Surge XT and Tone.js were pushed to in the five
days before 2026-12-10; CLAP and VST 3, the two plugin standards the local framework ships, are both
MIT-licensed (VST 3 since October 2025), while JUCE, Cmajor and VCV Rack are copyleft with a paid
alternative.

### Cited Findings

Checked for these notes (read 2026-12-10; "stars" are GitHub stars on that day):

| Framework | Targets | Licence | Strength or weakness, as read | Status | Source |
|---|---|---|---|---|---|
| JUCE | "desktop and mobile applications, including VST, VST3, AU, AUv3, LV2 and AAX audio plug-ins" | AGPLv3 or a paid licence (GitHub lists "Other") | Widest plugin-format list read; paid tiers at launch of JUCE 8: Starter free, Indie $40 a user a month, Pro $175 a user a month [search] | Last push 2026-12-09; 9,221 stars | [repo] [GitHub API](https://api.github.com/repos/juce-framework/JUCE); [search] [Sound on Sound](https://www.soundonsound.com/news/juce-8-development-platform-released) |
| CLAP | A plugin API ("Audio Plugin API") | MIT | An open standard under a permissive licence | Last push 2026-12-05; 2,387 stars | [repo] [GitHub API](https://api.github.com/repos/free-audio/clap) |
| VST 3 SDK | A plugin API and SDK | MIT from version 3.8; GPLv3 and the proprietary licence "no longer available" | 3.8 added MIDI 2.0 interfaces | Press release dated 2025-10-29 | [search] [Sound on Sound](https://www.soundonsound.com/news/steinberg-adopt-mit-license-vst3); [Steinberg: VST 3 licence](https://steinbergmedia.github.io/vst3_dev_portal/pages/VST+3+Licensing/VST3+License) |
| Faust | Plugins, web, Daisy, Teensy, ESP32, Bela, Android, iOS, Rust and more (see next section) | Compiler LGPL; output under the licence of its inputs | Widest target list read | Last push 2026-12-09; 3,241 stars | [repo] [GitHub API](https://api.github.com/repos/grame-cncm/faust); [docs] [FAQ](https://faustdoc.grame.fr/manual/faq/) |
| Cmajor | Not confirmed on a page read | GPLv3 or commercial (Indie under $300k revenue, GBP 2000) | A DSP language with a JIT (per a news item) | Last push 2026-01-07 per an aggregator [search]; 774 stars | [docs] [Licence](https://cmajor.dev/docs/Licence); [repo] [repository](https://github.com/cmajor-lang/cmajor) |
| RNBO | VST/AU, Max external, Raspberry Pi, Ableton Move, web (WASM), C++ source | Proprietary tool; exports under Cycling '74's export licence or GPLv3 [search] | No microcontroller target named | Not checked | [docs] [Export targets](https://rnbo.cycling74.com/learn/export-targets-overview) |
| Heavy compiler (hvcc) | C/C++, Unity, Wwise, JavaScript; Daisy, DPF plugins, OWL; used by plugdata, Bela, MOD | GPL-3.0 | Compiles Pure Data patches; licence of output not stated on the page | Activity not checked; 428 stars | [repo] [repository](https://github.com/Wasted-Audio/hvcc) |
| Elementary | Web, Node.js offline, a native C++ engine | MIT | Maintainers "careful and slow to add new features" | Activity not checked; 526 stars | [repo] [repository](https://github.com/elemaudio/elementary) |
| Surge XT | A synthesizer plugin | GPL-3.0 | "Free and open source hybrid synthesizer" | Last push 2026-12-10; 4,212 stars | [repo] [GitHub API](https://api.github.com/repos/surge-synthesizer/surge) |
| VCV Rack | A modular host with a plugin SDK | GPLv3+, with a non-commercial plugin exception and paid commercial plugin licensing | Ethics guideline against cloning designs | Not checked | [docs] [Plugin licensing](https://vcvrack.com/manual/PluginLicensing) |
| Mutable Instruments (eurorack repository) | Module firmware for STM32 and AVR | "Code (STM32F projects): MIT license"; "Code (AVR projects): GPL3.0"; "Hardware: cc-by-sa-3.0" | The name is a trademark that "should not be used on any of the derivative works" | Not archived; activity not checked; 3.4k stars | [repo] [repository](https://github.com/pichenettes/eurorack) |
| Tone.js | The browser ("A Web Audio framework for making interactive music in the browser") | MIT | Most stars of any audio project read | Last push 2026-12-05; 15,039 stars | [repo] [GitHub API](https://api.github.com/repos/Tonejs/Tone.js) |
| Oboe | Android (AAudio, OpenSL ES) | Apache-2.0 | "Automatic latency tuning", "Workarounds for some known issues" | Activity not checked; 4.1k stars | [repo] [repository](https://github.com/google/oboe) |
| cpal | Linux, BSD, macOS, Windows, Android, iOS, tvOS, visionOS, WebAssembly | Apache-2.0 | Audio I/O only; its AudioWorklet back end needs nightly Rust | 0.18.1 on docs.rs [search]; 4.0k stars | [repo] [repository](https://github.com/RustAudio/cpal) |
| nih-plug | "Rust VST3 and CLAP plugin framework and plugins" | ISC | 130 open issues | Last push 2026-09-03; 3,057 stars | [repo] [GitHub API](https://api.github.com/repos/robbert-vdh/nih-plug) |
| nice-plug | VST3, CLAP, standalone (JACK) | ISC | "Optional sample accurate automation support for VST3 and CLAP"; calls itself "now the recommended toolkit for Rust audio plugin developers" [vendor] | 0.4.2, released 2026-09-14 | [docs] [docs.rs](https://docs.rs/crate/nice-plug/latest) |
| clack | CLAP plugins and hosts in Rust | MIT or Apache-2.0 | "fully memory-safe and thread-safe wrappers"; "APIs can still have breaking changes" | "feature-complete … still under active development"; 250 stars | [repo] [repository](https://github.com/prokopyl/clack) |
| FunDSP | A DSP library; `no_std` with `alloc` | MIT or Apache-2.0 | Graph notation, SIMD buffers, 2x oversampling | 0.23.0 in its README; 1.2k stars | [repo] [repository](https://github.com/SamiPerttu/fundsp) |
| Firewheel | A game audio graph: desktop, Android, iOS, WebAssembly | MIT or Apache-2.0 | Does "_NOT_ aim to be a complete DAW … engine" | 0.12.1 on docs.rs [search]; 328 stars | [repo] [repository](https://github.com/BillyDM/firewheel) |

Not checked for these notes. Every cell in this second table is from the researcher's training data
(to mid-2026), was not confirmed on the web, and the link is only where to verify it:

| Framework | Targets | Licence | Strength | Weakness | Where to verify |
|---|---|---|---|---|---|
| iPlug2 | VST3, AU, AUv3 (iOS), AAX, CLAP, standalone, web through Web Audio Modules | Permissive (zlib-style) | Permissive licence with web and iOS targets from one code base | Small core team; thinner documentation than JUCE | [iPlug2](https://github.com/iPlug2/iPlug2) |
| DPF | LADSPA, DSSI, LV2, VST2, VST3, CLAP, JACK; WebAssembly builds | ISC | Tiny and permissive | Minimal GUI layer | [DPF](https://github.com/DISTRHO/DPF) |
| SuperCollider | Desktop, embedded Linux | GPL-3.0-or-later | Live coding, a large unit-generator library, a teaching community | A language and server, not a library to ship inside a product | [SuperCollider](https://github.com/supercollider/supercollider) |
| Csound | Desktop, Android, iOS, web (WASM), Bela | LGPL-2.1-or-later | Decades of opcodes; runs almost anywhere | Its own orchestra language | [Csound](https://github.com/csound/csound) |
| Pure Data with libpd | Desktop; libpd embeds Pd in desktop, iOS and Android apps | BSD-3-Clause | Visual patching many musicians know; shipped inside phone apps | An interpreted graph in 64-sample blocks; not for microcontrollers without hvcc | [libpd](https://github.com/libpd/libpd) |
| plugdata | Pd as a plugin (VST3, AU, LV2, CLAP) and standalone | GPL-3.0 | Friendly editor; compiles patches through hvcc | GPL | [plugdata](https://github.com/plugdata-team/plugdata) |
| Max with gen~ | Max; gen~ exports C++; the Oopsy project targets Daisy | Proprietary | Per-sample DSP inside a familiar tool | Needs Max; export terms apply | [Cycling '74](https://cycling74.com/) |
| STK | C++ classes for synthesis and physical models | Permissive (MIT-style) | A teaching classic | Older designs | [STK](https://github.com/thestk/stk) |
| DaisySP and libDaisy | Daisy boards; DaisySP is portable C++ | MIT (LGPL modules kept apart) | Small readable modules for microcontrollers | Few tests | [DaisySP](https://github.com/electro-smith/DaisySP) |
| Teensy Audio Library | Teensy 3.x and 4.x | MIT-style with an attribution notice | The quickest route to sound on a microcontroller; a graphical design tool | 16-bit samples, 128-sample blocks, Teensy only | [Teensy Audio](https://github.com/PaulStoffregen/Audio) |
| Bela | BeagleBone-based boards; C++, Pd, SuperCollider, Csound, Faust | LGPL-3.0 | Very low action-to-sound latency, with papers behind it | Its own hardware | [Bela](https://github.com/BelaPlatform/Bela) |
| Vital | A wavetable synthesizer plugin | GPL-3.0 source | Sound and interface widely admired | Slow public development | [Vital](https://github.com/mtytel/vital) |
| AudioKit | iOS, macOS, tvOS (Swift) | MIT | Fast route to audio apps on Apple platforms | Apple only | [AudioKit](https://github.com/AudioKit/AudioKit) |
| dasp | Rust sample, frame and signal fundamentals; `no_std` | MIT or Apache-2.0 | Sound foundations | Low level | [dasp](https://github.com/RustAudio/dasp) |
| glicol | A Rust live-coding language and engine; browser | MIT | Runs in the browser | One main author | [glicol](https://github.com/chaosprint/glicol) |
| kira, rodio, oddio | Rust game audio and playback on cpal | MIT or Apache-2.0 | Easy playback and mixing | Not synthesis or plugin frameworks | [kira](https://github.com/tesselode/kira); [rodio](https://github.com/RustAudio/rodio); [oddio](https://github.com/Ralith/oddio) |
| Rust Daisy crates (`daisy`, `daisy_bsp`, `libdaisy`) | Board support for the Daisy Seed | Not checked | Save writing a platform layer | Status unknown | [crates.io](https://crates.io/search?q=daisy) |

Other findings

- [search] The RustAudio organisation's ecosystem notes describe Rust audio as fragmented, with many
  crates pursuing different goals — [RustAudio](https://github.com/rustaudio)
- [repo] The local firmware crate uses none of the Rust Daisy crates: it "owns the full platform
  layer: clock configuration, audio codec, ADC, and LED — no external BSP dependency" —
  `crates/sonido-daisy/src/lib.rs` in the checkout

### Inferences

- By the facts read, sonido is closest to a combination that no single project in the first table
  offers: a `no_std` DSP library (as FunDSP is), a CLAP adapter (on clack, as nice-plug and nih-plug
  have their own), microcontroller firmware (as DaisySP serves in C++) and a browser application,
  all from one kernel model, plus in-repository measurement. The compilers (Faust above all) cover
  more targets, and the plugin frameworks cover more formats and platforms.
- In Rust, the plugin frameworks, the audio I/O layer, the game engines and the DSP libraries read
  here are all MIT, Apache-2.0 or ISC. sonido's AGPL sets it apart from every Rust project in the
  table.
- nih-plug's last push was three months before these notes, and its fork now calls itself the
  recommended toolkit: a reminder that a single-maintainer framework's continuity is itself a
  criterion for anyone choosing what to build on.

### Gaps

- The second table is unverified in full. SuperCollider, Csound, Pure Data, DaisySP, the Teensy
  library, Bela, STK, Vital, AudioKit, iPlug2, DPF and most Rust crates were not checked for
  version, licence or activity in late 2026.
- "How widely used" was captured only as GitHub stars for the first table; no download counts,
  product lists or host-support lists were gathered.
- Release versions and dates were not shown on most repository pages read; only push dates from
  GitHub's API were recorded.

## What makes a framework the best to build on

### Takeaway

Judged by what the leading projects hold up about themselves and by the tools that test them, the
criteria are: provable real-time safety, validated host behaviour, sample-accurate parameters, a
known memory footprint, reach across targets, a licence that lets others ship, continuity of
maintenance, and documentation in all four of its forms. On licensing, the two plugin standards are
now MIT, the Rust ecosystem is permissive throughout, and copyleft with a paid alternative is what
company-backed frameworks and compilers use; no measurement of what that does to adoption was found.

### Cited Findings

Criteria, each as a project or tool states it

- [docs] Real-time safety, as a checkable property: no call to "`malloc`, `free`,
  `pthread_mutex_lock`, or anything else known" to take non-deterministic time inside functions
  marked as real-time — [Clang:
  RealtimeSanitizer](https://clang.llvm.org/docs/RealtimeSanitizer.html)
- [docs] "Even a slight hiccup in the audio processing code can cause glitches" — [Chrome: Audio
  worklet design pattern](https://developer.chrome.com/blog/audio-worklet-design-pattern)
- [repo] Host compatibility as a level to pass: pluginval strictness 5 is "generally recognised as
  the lowest level for host compatibility" — [pluginval](https://github.com/Tracktion/pluginval)
- [repo] Safety of the plugin interface itself: "The #1 goal of this project is to provide the full
  functionality of the CLAP plugin APIs through fully memory-safe and thread-safe wrappers" —
  [clack](https://github.com/prokopyl/clack)
- [docs] Sample-accurate automation as a named feature: "Optional sample accurate automation support
  for VST3 and CLAP" — [nice-plug](https://docs.rs/crate/nice-plug/latest)
- [docs] A memory footprint known before run time: "The DSP memory footprint is perfectly known at
  compile time" — [Faust FAQ](https://faustdoc.grame.fr/manual/faq/)
- [repo] Device-specific latency work done for the developer: "Automatic latency tuning" and
  "Workarounds for some known issues" — [Oboe](https://github.com/google/oboe)
- [repo] Reach stated as a feature list: `no_std` support and SIMD in FunDSP; back ends for
  "Windows, Mac, Linux, Android, iOS, and WebAssembly" in Firewheel —
  [fundsp](https://github.com/SamiPerttu/fundsp); [firewheel](https://github.com/BillyDM/firewheel)
- [repo] A stated scope and non-goals: Firewheel does "_NOT_ aim to be a complete DAW … engine";
  Elementary's maintainers "will likely be careful and slow to add new features" —
  [firewheel](https://github.com/BillyDM/firewheel);
  [elementary](https://github.com/elemaudio/elementary)
- [docs] Documentation in four forms: Diátaxis "identifies four distinct needs, and four
  corresponding forms of documentation" (tutorials, how-to guides, technical reference,
  explanation), and names Gatsby, Cloudflare and Vonage among adopters —
  [Diátaxis](https://diataxis.fr/)

Licensing and adoption

- [search] Steinberg released VST 3.8 under the MIT licence (press release dated 2025-10-29); the
  SDK had been under a dual proprietary and GPLv3 licence, and "licensing under GPLv3 and the
  Steinberg proprietary license is no longer available"; a commentator notes companies no longer
  have to sign an agreement with Steinberg — [Sound on
  Sound](https://www.soundonsound.com/news/steinberg-adopt-mit-license-vst3);
  [CDM](https://cdm.link/open-steinberg-vst3-and-asio/)
- [repo] CLAP is MIT — [GitHub API: free-audio/clap](https://api.github.com/repos/free-audio/clap)
- [search] JUCE 8 is dual-licensed: a paid plan, "otherwise you must use JUCE under the terms of the
  AGPLv3"; its revenue limits count the licensee's revenue over the previous 12 months; the licence
  change drew a long forum thread (the archived JUCE 8 EULA thread runs past 590 posts, by its
  links) — [JUCE forum: licence and open-source
  projects](https://forum.juce.com/t/juce8-license-and-open-source-projects/60987); [JUCE forum:
  archived EULA thread](https://forum.juce.com/t/archived-juce-8-eula/60947)
- [docs] Cmajor: GPLv3 or commercial, with a revenue threshold of $300k between tiers — [Cmajor:
  Licence](https://cmajor.dev/docs/Licence)
- [docs] Faust keeps its compiler's licence off the output: "The LGPL license of the compiler
  _doesn't_ apply to the code generated by the compiler" — [Faust
  FAQ](https://faustdoc.grame.fr/manual/faq/)
- [docs] VCV Rack: GPLv3+ for Rack; plugins may use "any terms of your choice, as long as it is
  offered free of charge" under its non-commercial exception; "VCV offers commercial royalty
  licensing for Rack plugins"; its ethics guideline says developers "may not clone the brand name,
  model name, logo, panel design, or layout of components" of existing products without permission —
  [VCV Rack: Plugin licensing](https://vcvrack.com/manual/PluginLicensing)
- [repo] Mutable Instruments: MIT for the STM32 code, GPL3.0 for AVR code, cc-by-sa-3.0 for
  hardware, with the name reserved as a trademark; 3.4k stars —
  [pichenettes/eurorack](https://github.com/pichenettes/eurorack)
- [repo] Surge XT is GPL-3.0 and active (last push 2026-12-10) — [GitHub API:
  surge](https://api.github.com/repos/surge-synthesizer/surge)
- [repo] The Rust projects read are permissive: cpal Apache-2.0; nih-plug and nice-plug ISC; clack,
  FunDSP and Firewheel MIT or Apache-2.0 — sources in the landscape table
- [repo] The local framework's dependency policy allows only permissive licences plus its own AGPL,
  with the note "No external dependency is AGPL today" — `deny.toml` in the checkout
- [repo] The local wavetable module calls its mip-map strategy "adapted from Surge Synthesizer
  source (open source, MIT)", while GitHub reports Surge's licence as GPL-3.0 —
  `crates/sonido-synth/src/wavetable.rs` in the checkout; [GitHub API:
  surge](https://api.github.com/repos/surge-synthesizer/surge)

### Inferences

- Copyleft with a paid alternative is the model of JUCE, Cmajor and VCV Rack, each a company with a
  product and a sales channel, and each with terms that tell a small developer exactly when payment
  starts (a revenue threshold, a free-of-charge exception). sonido's licence page has the dual model
  but no tiers, threshold or exception; a developer cannot tell from it what a commercial licence
  costs or whether a free closed-source plugin is allowed.
- A Rust crate under AGPL cannot be a dependency of the permissively licensed projects around it
  without changing their users' obligations, so "best to build on" for other Rust developers and
  "AGPL or pay" pull against each other. Mutable Instruments' MIT firmware and Faust's licence-free
  output are the counter-examples in these notes of code written to be built on by anyone; whether
  that produced more adoption than a copyleft choice would have was not measured by any source read.
  This is the builder's call; the notes only show where each model sits.
- The comment about Surge's licence deserves a check of what was adapted and from which file: GPL-3
  code may be combined into an AGPL-3 work, but it could not be offered under a commercial licence.
  The comment may refer to an idea and not to code; the notes do not establish which.
- Sample-accurate automation, a validator in CI and a real-time sanitizer are the three criteria
  above that the local framework does not yet meet and that other Rust plugin work treats as normal.

### Gaps

- No survey of audio developers (with a sample size) was found or read, and no KVR or Audio
  Programmer discussion was gathered, so developer opinion is not represented.
- Not researched within the budget: anti-aliasing and filter literature beyond what the local code
  cites (Parker et al. 2016 for ADAA; Zavalishin for TPT filters), SIMD and performance comparisons,
  GUI approaches, accessibility in JUCE, Surge XT and VCV Rack, and who governs JUCE and CLAP.
- JUCE's current tier prices and revenue limits were not read from juce.com; the figures above are
  launch-era, from a magazine.
- Whether AGPL's network clause adds anything when DSP is shipped to browsers as WebAssembly was not
  researched.

## One kernel, many targets

### Takeaway

The projects that run one DSP description on plugins, the browser and microcontrollers are almost
all languages with a compiler (Faust, the Heavy compiler for Pure Data, RNBO, Cmajor) or a
JavaScript graph over a C++ engine (Elementary); Faust has the widest documented reach, including
Daisy, Teensy, ESP32, Android and iOS. No Rust project was found that documents one kernel shipped
to plugins, the browser, a microcontroller and phones, so a Rust library that does it is in open
ground, with the compilers as the standard to meet on breadth.

### Cited Findings

Faust

- [repo] "Functional programming language for signal processing and sound synthesis"; 3,241 stars;
  last push 2026-12-09; not archived; GitHub classifies the licence only as "Other" (read
  2026-12-10) — [GitHub API: grame-cncm/faust](https://api.github.com/repos/grame-cncm/faust)
- [repo] The compiler targets "various languages (C++, C, JAVA, LLVM IR, WebAssembly etc.)", and the
  README mentions "iOS and Android apps" and a browser playground — [Faust
  repository](https://github.com/grame-cncm/faust)
- [docs] Targets by script: plugins (`faust2clap`, `faust2juce`, `faust2lv2`, `faust2faustvst`,
  `faust2vcvrack`, `faust2dplug`, `faust2ladspa`); embedded (`faust2daisy`: "Compiles Faust programs
  to Daisy boards"; `faust2hothouse`: "Compiles Faust programs to Hothouse Pedals, which use Daisy
  Seeds"; `faust2teensy`; `faust2esp32`: "can be used to fully program the ESP32 microncontroller";
  `faust2bela`; `faust2sam`; `faust2stratus`); phones (`faust2android`: "Compile a Faust program to
  an Android app"; `faust2ios`; `faust2smartkeyb`); game engines (`faust2unity`); other languages
  (`faust2portaudiorust`, `faust2jackrust`, `faust2cmajor`, `faust2rnbo`, `faust2max6`,
  `faust2csound`, `faust2supercollider`) — [Faust manual:
  tools](https://faustdoc.grame.fr/manual/tools/)
- [docs] What changes per target is handled by flags: `faust2daisy` takes `-sdram` and `-mem-thresh`
  to place long delay lines and tables in external RAM; most tools take `-nvoices` for polyphony and
  `-midi`; "CLAP plugins always receive host MIDI" — [Faust manual:
  tools](https://faustdoc.grame.fr/manual/tools/)
- [docs] Licence of the output: "The LGPL license of the compiler _doesn't_ apply to the code
  generated by the compiler." "The license of the code generated by the Faust compiler depends only
  on the licenses of the input files." "Faust libraries and architecture files are compatible with
  proprietary, non-open source use" (when used unmodified). Memory: "The DSP memory footprint is
  perfectly known at compile time" — [Faust manual: FAQ](https://faustdoc.grame.fr/manual/faq/)

Cmajor

- [docs] "Cmajor is available under a dual GPLv3/Commercial licensing scheme." An Indie tier for
  organisations with revenue or funding under $300k, up to 5 seats, at GBP 2000; a Pro tier priced
  on request; the licensor is Cmajor Software Ltd (page dated 2025) — [Cmajor:
  Licence](https://cmajor.dev/docs/Licence)
- [repo] "Cmajor is a programming language for writing fast, portable audio software"; 774 stars; no
  microcontroller target is named on the repository page — [Cmajor
  repository](https://github.com/cmajor-lang/cmajor)
- [search] An aggregator records the repository's last push as 2026-01-07, and a news item dated
  2026-11-10 covers Cmajor at ADC 2026; neither page was read in full — [Sonic
  State](https://sonicstate.com/news/2026/11/10/adc26-c-major-programming-language/)

RNBO (Cycling '74)

- [docs] Export targets: "VST/AudioUnit", "Max External Target", "Raspberry Pi Target", "Ableton
  Move Target", "The Web Export Target", "The C++ Source Code Target"; "Exporting JavaScript using
  WASM is important because it provides much higher-quality audio in the browser"; no
  microcontroller is named — [RNBO: export targets
  overview](https://rnbo.cycling74.com/learn/export-targets-overview)
- [search] Exported code falls under either the "Cycling '74 License for Max-Generated Code for
  Export" or GPLv3, commercial use needs a commercial licence, and Cycling '74 keeps the copyright
  in the exported source; read from a search summary because the page refused the fetch — [RNBO
  Export Licensing FAQ](https://support.cycling74.com/hc/en-us/articles/10730637742483)

The Heavy compiler (hvcc)

- [repo] GPL-3.0; 428 stars; it "generates C/C++ code and a variety of specific framework wrappers";
  generators named on the page: `c`, `unity`, `wwise`, `js`; topics: daisy, dpf, owl, webassembly;
  integrations: plugdata ("Targets Daisy, DPF and PD Externals"), Bela, MOD, Korg logue SDK. The
  page does not state a licence for generated code — [hvcc
  repository](https://github.com/Wasted-Audio/hvcc)

Elementary

- [repo] MIT; 526 stars; "Elementary is a JavaScript library for digital audio signal processing"; a
  web renderer, an offline renderer for Node.js, and "embedding Elementary's C++ engine in your own
  native code"; the engine could run in "an audio plugin, or an embedded device"; the maintainers
  "will likely be careful and slow to add new features" — [Elementary
  repository](https://github.com/elemaudio/elementary)

Rust

- [repo] cpal's platform table: Android through AAudio (minimum Android 8.0, API 26), iOS, tvOS and
  visionOS through CoreAudio, WebAssembly through the Web Audio API by default with an optional
  Audio Worklet back end; Apache-2.0; 4.0k stars — [cpal
  repository](https://github.com/RustAudio/cpal)
- [repo] FunDSP: "FunDSP supports `no_std` environments"; "The `alloc` crate is still needed for
  components that allocate memory"; buffers "explicitly SIMD accelerated"; `oversample` is 2x; MIT
  or Apache-2.0; 1.2k stars; version 0.23.0 in its install line — [fundsp
  repository](https://github.com/SamiPerttu/fundsp)
- [repo] Firewheel: "An open source audio graph engine for games and other applications, written in
  Rust"; "Included backends supporting Windows, Mac, Linux, Android, iOS, and WebAssembly";
  "`no_std` compatibility (some features require the standard library)"; it does "_NOT_ aim to be a
  complete DAW (digital audio workstation) engine"; "planned to be upstreamed into the Bevy game
  engine"; MIT or Apache-2.0; 328 stars — [firewheel
  repository](https://github.com/BillyDM/firewheel)
- [search] The RustAudio organisation's own ecosystem notes call the landscape fragmented and
  limited in capability (last updated April 2025; read from a search summary) —
  [RustAudio](https://github.com/rustaudio)

### Inferences

- Faust, hvcc, RNBO and Cmajor reach many targets because a compiler owns the whole program: memory
  size is known at compile time and per-target wrappers ("architectures") supply parameters, MIDI,
  polyphony and memory placement. A Rust library reaches the same places by another route (`no_std`,
  `alloc`, one adapter per target), and the checkout shows that route working for plugins, the
  browser and a Cortex-M7. What the compilers have and the checkout lacks is the wrapper for each
  remaining target: phones, an AudioWorklet, an instrument plugin.
- The hard problems, and how the checkout answers them today, from its code: sample type (fixed
  `f32`; the Cortex-M7 has an FPU, so no fixed-point path is needed there, and none exists for a
  microcontroller without one); block size (per-sample kernels behind an adapter, so any block size
  works: 32 on the pedal, the host's in plugins; an AudioWorklet's 128 would need no adapter
  change); memory (`alloc` at build time, none while processing, heap in SDRAM on the pedal);
  latency (reported by kernels and compensated in the graph); parameters (stable ids, units,
  normalisation, smoothing tiers); state (versioned patch format; unversioned plugin state);
  determinism (golden files with a tolerance on three desktop systems, none on wasm or ARM).
- Faust's licensing answer (compiler under LGPL, output under the licence of the inputs, libraries
  usable in proprietary products) is the opposite of the AGPL-or-commercial model, and RNBO's and
  Cmajor's sit between; this bears on adoption (see the landscape section).

### Gaps

- Cmajor's export targets and current activity were not confirmed on a page read; RNBO's licence
  terms were read only through a search summary; the licence of hvcc's generated code was not found.
- Fixed-point generation in Faust, the FPGA work, and cross-target floating-point determinism in the
  literature were not researched within the budget.
- No source was found for a Rust project that documents one kernel on plugins, browser, bare metal
  and phones; absence in two searches is weak evidence that none exists.

## Phones

### Takeaway

On Android an alarm app runs its own code when the alarm fires, so it can synthesize its sound live,
and the platform has a purpose-built path for it (`setAlarmClock`, `USE_EXACT_ALARM`, the
`systemExempted` foreground-service type, full-screen intents kept for alarm apps); Android 17 adds
a rule that background audio needs a visible activity or a foreground service, with an exception
written for apps that hold an exact-alarm permission and play on the alarm usage. On iOS, AlarmKit
(iOS 26) makes third-party alarms that break through Silent mode and Focus, but the system plays a
named sound file and the app's code runs only when a button is tapped, so a live or interactive
sound has to start after the user opens the app.

### Cited Findings

Android: alarms

- [docs] "If your app's core functionality depends on a precisely-timed alarm---such as for an alarm
  clock app or a calendar app---then it's OK to use an exact alarm" — [Android: Schedule
  alarms](https://developer.android.com/develop/background-work/services/alarms/schedule)
- [docs] `setAlarmClock()`: "Invoke an alarm at a precise time in the future. Because these alarms
  are highly visible to users, the system never adjusts their delivery time. The system identifies
  these alarms as the most critical ones and leaves low-power modes if necessary to deliver the
  alarms." — [Android: Schedule
  alarms](https://developer.android.com/develop/background-work/services/alarms/schedule)
- [docs] "Android considers exact alarms to be critical, time-sensitive interruptions. For this
  reason, exact alarms aren't affected by foreground service launch restrictions." — [Android:
  Schedule alarms](https://developer.android.com/develop/background-work/services/alarms/schedule)
- [docs] Permissions: an app targeting Android 12 or higher must declare one of the "Alarms &
  reminders" permissions or get a `SecurityException`. `USE_EXACT_ALARM` (Android 13 and higher) is
  "Granted automatically", "Cannot be revoked by the user", and has "Limited use cases";
  `SCHEDULE_EXACT_ALARM` is "Granted by the user" and "is not pre-granted to fresh installs of apps
  targeting Android 13 (API level 33) and higher"; when it is revoked, "your app stops, and all
  future exact alarms are canceled" — [Android: Schedule
  alarms](https://developer.android.com/develop/background-work/services/alarms/schedule)
- [docs] "Calendar or alarm clock apps need to send calendar reminders, wake-up alarms, or alerts
  when the app is no longer running. These apps can request the `USE_EXACT_ALARM` normal
  permission." "Apps will not be able to publish a version of their app with this permission in the
  manifest unless they qualify based on the policy language." — [Android 14: exact alarms denied by
  default](https://developer.android.com/about/versions/14/changes/schedule-exact-alarms)
- [docs] Reboot: "By default, all alarms are canceled when a device shuts down"; a boot receiver
  must set them again, and `BOOT_COMPLETED` "only works if the app has already been launched by the
  user at least once" — [Android: Schedule
  alarms](https://developer.android.com/develop/background-work/services/alarms/schedule)
- [docs] Doze: "Alarms don't fire when the device is in Doze mode. Any scheduled alarms are deferred
  until the device exits Doze", with an exact alarm as the first listed way round it — [Android:
  Schedule alarms](https://developer.android.com/develop/background-work/services/alarms/schedule)
- [docs] Foreground-service types: `systemExempted` may be used by "Apps holding
  `SCHEDULE_EXACT_ALARM` or `USE_EXACT_ALARM` permission"; `mediaPlayback` is to "Continue audio or
  video playback from the background", and apps targeting Android 15 or higher "are not allowed to
  launch a media playback foreground service from a `BOOT_COMPLETED` broadcast receiver";
  `shortService` runs "about 3 minutes"; `specialUse` is reviewed in the Play Console — [Android:
  Foreground service
  types](https://developer.android.com/develop/background-work/services/fgs/service-types)
- [search] Full-screen intents: "upon installation, the Google Play Store revokes the full-screen
  intent (FSI) permission for apps that don't have calling or alarm functionalities"; from
  2025-01-22, for apps targeting Android 14 or higher, only apps with calling or alarm functions
  have it by default; `NotificationManager#canUseFullScreenIntent()` checks it (read from search
  summaries of the two pages) — [AOSP: Full-screen intent
  limits](https://source.android.com/docs/core/permissions/fsi-limits); [Play Console
  help](https://support.google.com/googleplay/android-developer/answer/13392821)
- [search] Android 17 (API level 37) hardens background audio. Quoted by the search summary from the
  platform page: "Starting in Android 17, the audio framework enforces restrictions on background
  audio interactions including audio playback, audio focus requests, and volume change APIs to
  ensure that these changes are started intentionally by the user. All apps running on Android 17
  that have these background audio interactions must have a visible activity or must be running a
  foreground service that is not of type SHORT_SERVICE." For apps targeting API 37: "A foreground
  service alone is not sufficient for an application targeting API 37. It must also have the
  required while-in-use capability unless the alarm exception applies", and "the requirement for WIU
  capabilities is waived if the app has been granted the exact alarm permission, and it is making
  changes to audio streams that have the USAGE_ALARM attribute." Failures can be silent, depending
  on the audio API. The page itself was not fetched — [Android 17: Background audio
  hardening](https://developer.android.com/about/versions/17/changes/bg-audio)
- [search] Android 17's features page mentions a new `setExactAndAllowWhileIdle` variant with
  listener support (search summary, cut off) — [Android 17
  summary](https://developer.android.com/about/versions/17/summary)
- [search] Latency requirements in the Compatibility Definition, from older versions of its
  professional-audio section (Android 8 and 9 era): a continuous round-trip latency of 20 ms or less
  as a MUST over at least one path, 10 ms or less recommended, and touch-to-audio latency of 40 ms
  or less as a SHOULD; the developer guide says there is no run-time API to measure latency on a
  path. The current Android 17 document was not read — [CDD 5.10 Professional Audio (Android 9
  branch)](https://android.googlesource.com/platform/compatibility/cdd/+/android-cts-9.0_r3/5_multimedia/5_10_professional-audio.md);
  [Android NDK: Audio latency](https://developer.android.com/ndk/guides/audio/audio-latency)

Android: audio

- [repo] Oboe is "a C++ library which makes it easy to build high-performance audio apps on
  Android"; it chooses "OpenSL ES on API 16+ or AAudio on API 27+", with "Automatic latency tuning"
  and "Workarounds for some known issues"; Apache-2.0; 4.1k stars — [Oboe
  repository](https://github.com/google/oboe)
- [repo] cpal uses AAudio on Android (minimum Android 8.0, API 26). Embedding it through JNI or
  another harness requires setting the `JavaVM` and `Activity` context before any cpal call, or it
  panics — [cpal repository](https://github.com/RustAudio/cpal)
- [search] The `oboe` Rust crate's latest release is 0.6.1 (March 2024); older cpal releases (0.14,
  0.15.3) had an Oboe host, and current cpal lists AAudio — [oboe on
  docs.rs](https://docs.rs/crate/oboe/latest); [cpal 0.18.1 on
  docs.rs](https://docs.rs/crate/cpal/0.18.1)
- [docs] UniFFI is "a tool that automatically generates foreign-language bindings targeting Rust
  libraries", with Kotlin, Swift and Python fully supported, interfaces defined by proc-macros or a
  UDL file, and callback interfaces, foreign traits and async among its features; it does not help
  ship the library to the target platforms (documentation for the 0.29 line) — [UniFFI user
  guide](https://mozilla.github.io/uniffi-rs/latest/)
- [anecdote] One tooling project notes that UniFFI's Kotlin bindings use JNA, which does not call
  `JNI_OnLoad`, so the Android context that audio libraries need is not set; a Flutter audio plugin
  on rodio and cpal reports a panic of the same class when the library is loaded only through
  `dlopen` (read from a search summary) — [jffi on docs.rs](https://docs.rs/crate/jffi/0.4.25);
  [xue_hua_audio on pub.dev](https://pub.dev/documentation/xue_hua_audio/1.0.9/)

iOS: AlarmKit

- [docs] AlarmKit: "Schedule prominent alarms and countdowns to help people manage their time."
  Available from iOS 26.0, iPadOS 26.0 and Mac Catalyst 26.0. "It supports one-time and repeating
  alarms, with the option for countdown durations and snooze functionality." — [Apple:
  AlarmKit](https://developer.apple.com/documentation/alarmkit)
- [docs] "When it fires, the alert breaks through the silent mode and the current focus." — [WWDC25
  session 230](https://developer.apple.com/videos/play/wwdc2025/230/)
- [docs] Authorization: "Before your app can schedule alarms, people will need to consent by
  providing authorization"; the app adds `NSAlarmKitUsageDescription` to its Info.plist; "People opt
  in to enable alarm functionality for each app on their device." — [WWDC25 session
  230](https://developer.apple.com/videos/play/wwdc2025/230/)
- [docs] Sound: "If you don't specify a sound parameter, your alarm will use a default system sound.
  You can also provide a custom sound for your alarm." "Because AlarmKit uses ActivityKit for alarm
  presentation, you can define a custom sound by using its AlertSound struct." "You will need to
  specify the name of the sound file, which should be either in your app's main bundle or
  Library/Sounds folder of your app's data container." The code shown is
  `AlertConfiguration.AlertSound.named("Chime")`. The session states no length or format limit —
  [WWDC25 session 230](https://developer.apple.com/videos/play/wwdc2025/230/)
- [docs] Interaction: "People have the option of stopping the alert or snoozing it with an optional
  snooze button. Alternatively, an alarm can have a custom button whose action is defined by an app
  intent." "AlarmKit gives you the ability to run your own code when someone taps an alarm button."
  An intent with `openAppWhenRun = true` opens the app, where it "can do additional tasks" — [WWDC25
  session 230](https://developer.apple.com/videos/play/wwdc2025/230/)
- [docs] Presentation: the Lock Screen, the Dynamic Island, StandBy, "and right on Apple Watch, if
  it's paired to iPhone when the alarm fires" — [WWDC25 session
  230](https://developer.apple.com/videos/play/wwdc2025/230/)
- [docs] Scope: alarms "are not a replacement for other prominent notifications, like critical
  alerts or time-sensitive notifications" — [WWDC25 session
  230](https://developer.apple.com/videos/play/wwdc2025/230/)
- [anecdote] On iOS 27, a search found no announced change to AlarmKit's sound; developer-forum
  threads report that no public setting limits or sets how long the alert sounds, and one open bug
  report describes a state transition reaching the app only when it next runs (search summaries of
  forum posts) — [Apple forums 852856](https://developer.apple.com/forums/thread/852856); [Apple
  forums 844479](https://developer.apple.com/forums/thread/844479)

### Inferences

- Android gives an alarm app everything a live-synthesized alarm needs, in the platform's own words:
  exact delivery that leaves low-power modes, exemption from foreground-service launch limits, a
  foreground-service type open to holders of the exact-alarm permissions, and a full-screen intent
  that alarm apps keep. The engine is ordinary native code under a Kotlin shell. On Android 17 the
  shell must also meet the background-audio rule: hold an exact-alarm permission, play with the
  `USAGE_ALARM` attribute, and run a foreground service that is not a short service (as the search
  summary of the platform page puts it). What can still stop the sound is outside these pages:
  manufacturer battery managers and the user's alarm volume (not researched).
- On iOS, the documented path plays a file. The same kernel can render that file ahead of time (the
  app may write into `Library/Sounds` of its container and schedule with that name), which would let
  the sound differ each morning, but whether AlarmKit picks up a file written at run time was not
  confirmed here. Live or touch-responsive sound begins only once the person taps a button whose
  intent opens the app; the session describes no app code running at the moment the alarm fires.
- For the local framework this means two wrappers and one extra tool: an Android library (AAudio
  through cpal or Oboe, with the JNI context trap handled), an iOS library (CoreAudio), and an
  offline renderer that writes the alarm sound to a file at the loudness the product wants. Its
  true-peak limiter and loudness meter already exist for the last.
- UniFFI fits the control side (set the alarm, choose the chord, load a patch), not the audio
  callback: the callback should stay inside Rust on a platform audio thread. That is this
  researcher's reading; the UniFFI pages read say nothing about real-time use.

### Gaps

- Measured latency on current phones (round-trip and touch-to-sound, Android and iOS, Bluetooth
  included) was not obtained: the AOSP measurements page returned only its introduction, the
  Compatibility Definition figures above are from old versions, and no Apple figure was read.
- No shipping phone app with a Rust audio engine was confirmed by a vendor's own writing or a
  repository in the searches made.
- Android 17's background-audio page was read only through a search summary; an alarm app should
  confirm on the page itself that a ringing alarm needs an exact-alarm permission, the `USAGE_ALARM`
  attribute and a foreground service that is not a short service. Do Not Disturb behaviour for the
  alarm stream, manufacturer battery killers, the iOS sound file's length and format limits, the
  number of alarms an app may schedule, and whether a web page can ring an alarm on a phone were not
  researched.
- Apple's AlarmKit reference was read through its JSON form and the WWDC25 transcript, not the full
  reference for `AlarmManager.AlarmConfiguration`.

## The browser

### Takeaway

Production-grade browser synthesis means WebAssembly inside an AudioWorklet, which runs on the audio
rendering thread in 128-frame quanta; the module is compiled on the main thread and handed to the
processor, and a synth can take parameters and notes by message without SharedArrayBuffer, which
needs cross-origin isolation headers. The local editor instead uses cpal's default Web Audio back
end; cpal's AudioWorklet back end needs nightly Rust, atomics and those headers.

### Cited Findings

- [docs] Two ways to get WebAssembly into the worklet: load the glue code in the worklet scope with
  synchronous compilation, or "transfer the WASM module via the constructor of AudioWorkletNode"
  after compiling on the main thread — [Chrome: Audio worklet design
  pattern](https://developer.chrome.com/blog/audio-worklet-design-pattern)
- [docs] The processor is called with 128 frames; code that needs another size uses "a ring buffer,
  also known as a circular buffer or a FIFO", which "does not give more time to run the given script
  code" — [Chrome: Audio worklet design
  pattern](https://developer.chrome.com/blog/audio-worklet-design-pattern)
- [docs] "Even a slight hiccup in the audio processing code can cause glitches"; developers "must
  optimize the code for faster processing, but also minimize the amount of JS garbage being
  generated"; repeated messaging is "suboptimal for real-time audio processing because of repetitive
  memory allocation and messaging latency"; a Worker with a SharedArrayBuffer and Atomics is the
  pattern for heavy processing — [Chrome: Audio worklet design
  pattern](https://developer.chrome.com/blog/audio-worklet-design-pattern)
- [docs] SharedArrayBuffer needs cross-origin isolation: "`Cross-Origin-Opener-Policy: same-origin`"
  and "`Cross-Origin-Embedder-Policy: require-corp`" on the top-level document; isolation will
  "block the loading of cross-origin resources that you don't explicitly opt-in" and "will break
  integrations that require cross-origin window interactions such as OAuth and payments"; check
  `self.crossOriginIsolated` — [web.dev: cross-origin isolation
  guide](https://web.dev/articles/cross-origin-isolation-guide)
- [docs] wasm-bindgen's own AudioWorklet example needs threads: "recompile the standard library with
  the appropriate rustc flags, namely `-C target-feature=+atomics,+bulk-memory,+mutable-globals`";
  "This requires a nightly Rust toolchain"; it "requires HTTP headers to be set"; "This demo should
  work in the latest Chrome, Firefox and Safari versions at this time" — [wasm-bindgen:
  wasm-audio-worklet
  example](https://rustwasm.github.io/docs/wasm-bindgen/examples/wasm-audio-worklet.html)
- [repo] cpal: its `wasm-bindgen` feature is the Web Audio API back end, "required for any
  WebAssembly audio support"; its `audioworklet` feature is a lower-latency alternative that runs
  audio "on a dedicated thread" and requires atomics, cross-origin headers for `SharedArrayBuffer`,
  and nightly Rust with `-Zbuild-std`; the README does not say which thread the default back end's
  callback runs on — [cpal repository](https://github.com/RustAudio/cpal)
- [docs] Autoplay in Chrome: an AudioContext created before a user gesture "will be created in the
  "suspended" state" and is resumed with `resume()` after an interaction; Web Audio has been under
  the autoplay policy since Chrome 71; sites added to the home screen or installed as a PWA may
  autoplay with sound — [Chrome: Autoplay policy](https://developer.chrome.com/blog/autoplay)
- [search] iOS Safari: the default audio session is ambient, so Web Audio is muted by the
  ring/silent switch; setting `navigator.audioSession.type = "playback"` keeps it sounding; only
  Safari implements the Audio Session API (as of November 2025); WebKit bug reports say an
  AudioContext is still suspended when the page goes to the background (search summaries of MDN, the
  W3C draft and WebKit bugs) — [MDN: Audio Session
  API](https://developer.mozilla.org/en-US/docs/Web/API/Audio_Session_API); [WebKit bug
  237322](https://bugs.webkit.org/show_bug.cgi?id=237322); [WebKit bug
  261554](https://bugs.webkit.org/show_bug.cgi?id=261554)
- [search] A configurable render quantum (`renderSizeHint`, `renderQuantumSize`) is in the Web Audio
  specification's newer work and marked experimental on MDN; Chromium has an intent to ship and
  caniuse lists Chromium 153 and later, Safari on iOS 26.6 and 27.0 as not supporting it, and
  Firefox as unknown (search summaries) — [MDN:
  renderQuantumSize](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/renderQuantumSize);
  [blink-dev: Intent to Ship](https://groups.google.com/a/chromium.org/g/blink-dev/c/i4c1unRSmcE)

### Inferences

- A synth for a web page does not need shared memory: compile the module on the main thread, pass it
  to the processor, keep one instance with pre-allocated buffers in the worklet, and send notes and
  parameter changes over the port (or as AudioParams). That avoids the cross-origin isolation
  headers, which GitHub Pages cannot set and which break third-party embeds; this is the pattern the
  Chrome article calls transferring the module, and it works with plain `extern "C"` exports from a
  `wasm32-unknown-unknown` build without wasm-bindgen in the worklet.
- The local framework's `no_std` synth, which keeps `unsafe` out and already uses `simd128` in its
  modal bank, is well suited to that pattern; the missing piece is the small worklet wrapper and its
  message protocol, not DSP.
- For an alarm, the browser is a place to play and learn, not to ring: audio starts only after a
  gesture, and a hidden or backgrounded page is not a dependable sound source on phones.

### Gaps

- What production web synths do (Tone.js, Faust's and RNBO's web exports, Web Audio Modules, CLAP in
  the browser, Strudel, Glicol) was not researched within the budget, nor were measured output
  latencies by browser and device.
- The Chrome pattern article and the web.dev guide carry no visible date in the text read; details
  such as `credentialless` support outside Chrome may have moved since they were written.
- Which thread cpal's default Web Audio back end calls back on was not confirmed from its source.

## Teaching as a differentiator

### Takeaway

The teaching resources read here each do one thing: Ableton's Learning Synths teaches by sound in
the page (short lessons, then a playground), Julius O. Smith's four free online textbooks teach the
mathematics, and Diátaxis names the four forms a project's documentation needs. No framework read
here combines them, and the local framework already holds the parts (kernels that compile to
WebAssembly, measured explanations beside code, a theory crate whose statements are exact), so
documentation that plays the real kernels in the page is open ground. This section is the thinnest
of the notes: most of the resources the question names were not researched.

### Cited Findings

- [docs] Diátaxis is "a way of thinking about and doing documentation" that "identifies four
  distinct needs, and four corresponding forms of documentation": tutorials, how-to guides,
  technical reference and explanation; its page names Gatsby, Cloudflare's developer docs and Vonage
  as adopters and says its principles have been adopted in "hundreds of documentation projects" —
  [Diátaxis](https://diataxis.fr/)
- [search] Ableton's Learning Synths launched in 2019, after Learning Music in 2017: a free site
  built around a browser-based two-oscillator synth, with lessons that start from the basics
  (amplitude, envelopes, LFO modulation, filters) and end in a "playground"; it works on phones,
  tablets and computers. How it is built is not documented in the results; a course instructor
  guesses at the Web Audio API and is unsure whether Tone.js is used (search summary) — [Ableton:
  Learn Synthesis in Your
  Browser](https://www.ableton.com/en/blog/learn-synthesis-in-your-browser/);
  [MusicRadar](https://www.musicradar.com/news/abletons-free-learning-synths-website-could-be-the-easiest-way-to-learn-the-basics-of-sound-design)
- [docs] Julius O. Smith's CCRMA page lists four online textbooks, each tied to a Stanford course:
  "Mathematics of the Discrete Fourier Transform (DFT)", "Introduction to Digital Filters",
  "Physical Audio Signal Processing" and "Spectral Audio Signal Processing", and says "each of the
  four textbooks below now has a free, self-paced course with an AI tutor"; a fifth text, "Audio
  Signal Processing in Faust", is listed with them — [Julius O. Smith at
  CCRMA](https://ccrma.stanford.edu/~jos/)
- [repo] Faust's README points to a playground "to compile and use Faust code directly in a web
  browser" — [Faust repository](https://github.com/grame-cncm/faust)
- [repo] The local framework's guides already explain technique beside code with citations
  (`docs/DSP_FUNDAMENTALS.md`, 58 KB; module headers that state the mathematics and cite Zavalishin,
  Chowning, Fletcher and Rossing, Adrien), it has one tutorial ("Your First Sonido Effect in 30
  Minutes"), and its theory crate's opening example is a test that checks itself: G under C at
  196.2225 Hz from the ratio 3/4 of 261.63 — `docs/DSP_FUNDAMENTALS.md`, `docs/EFFECT_SDK.md`,
  `crates/sonido-theory/src/lib.rs` in the checkout
- [repo] The same checkout publishes no documentation site, has no guide for its newer synth
  engines, arpeggiator or theory crate, and marks 89 documentation examples `rust,ignore` — see the
  local section

### Inferences

- Sorted by Diátaxis, the checkout is strong on explanation (fundamentals, decision records, the
  write-up) and has reference in its rustdoc comments, one how-to for effects, and almost no
  tutorials; nothing is published where a learner would find it.
- What would make it the place people learn from, on the evidence here: every explanation with a
  sound you can play in the page, produced by the same kernel a product ships (the wasm build
  exists; an AudioWorklet wrapper is the missing piece); lessons that go ear first and then show the
  mathematics, in the order Learning Synths uses; theory pages whose numbers are doctests, so that a
  statement such as "a pure major third is 13.69 cents below the equal-tempered one" (computed for
  these notes: 1200·log2(5/4) = 386.31) is checked by the build; and measurements beside claims,
  which the level contract and the measurement report already model.
- Teaching also argues for the tuning interface: a theory crate in exact ratios can only be heard if
  the synth can play a frequency that is not on the 12-tone grid.

### Gaps

- Not researched within the budget: Syntorial, VCV Rack's manual (the address tried for its DSP page
  returned 404), Mutable Instruments' manuals, Will Pirkle's books, musicdsp.org, the Audio
  Developer Conference's talks, The Audio Programmer, Puckette's book, Bela's course, the Teensy
  tutorial, Strudel's and Sonic Pi's runnable documentation, explorable explanations, Chrome Music
  Lab, and music-theory libraries such as Tonal.js and music21.
- No study of whether any of these resources works (with a sample size) was found or read; the claim
  that ear-first, in-page sound teaches better is this researcher's bet, not a finding.
- The Rust ecosystem's documentation models (the Rust book, Rust by Example, mdBook, docs.rs, egui's
  web demo) were not researched.

## Measurement and quality tooling

### Takeaway

The tools that define the bar are few and concrete: plugin validators (pluginval for VST and AU at
strictness 5 or higher, clap-validator for CLAP), a run-time real-time-safety sanitizer
(RealtimeSanitizer in Clang, with a Rust wrapper), loudness meters that pass the EBU Tech 3341 and
3342 test signals (the Rust `ebur128` crate says it passes all of them), and stored reference
renders compared in CI. The local framework already has the reference renders, clap-validator and an
allocation check, but runs the last two by hand or not at all, and its loudness meter is checked
against one EBU signal.

### Cited Findings

- [docs] RealtimeSanitizer is "a real-time safety testing tool for C and C++ projects": at run time
  it reports calls to "`malloc`, `free`, `pthread_mutex_lock`, or anything else known" to have
  non-deterministic execution time, inside functions marked `[[clang::nonblocking]]`, in code built
  with `-fsanitize=realtime`; "The runtime slowdown introduced by RealtimeSanitizer is negligible";
  a compile-time function-effect analysis complements it, and "it is recommended to use both systems
  together" — [Clang: RealtimeSanitizer](https://clang.llvm.org/docs/RealtimeSanitizer.html)
- [repo] For Rust, `rtsan-standalone` is "a wrapper for the standalone version of
  RealtimeSanitizer": functions are marked `#[nonblocking]` and checking is switched on with
  `RTSAN_ENABLE=1`; "Currently, this sanitizer only works on Linux, macOS and iOS"; Apache-2.0; 105
  stars; its README pins 0.3.0 and does not mention support in rustc itself —
  [rtsan-standalone-rs](https://github.com/realtime-sanitizer/rtsan-standalone-rs)
- [repo] pluginval is "a cross-platform plugin validator and tester application" for VST, AU and
  VST3 (no CLAP or LV2 named); strictness "can be between 1 & 10 with 5 being generally recognised
  as the lowest level for host compatibility"; higher levels add "parameter fuzz tests and multiple
  state restoration"; it returns a failing exit code for CI; GPL-3.0; 628 stars — [pluginval
  repository](https://github.com/Tracktion/pluginval)
- [repo] clap-validator is "A validator and automatic test suite for CLAP plugins"; it "runs tests
  in separate processes by default so plugin crashes can be treated as such"; it has a state
  reproducibility test and an experimental fuzzer of random parameter changes, notes and transport;
  MIT; 113 stars — [clap-validator repository](https://github.com/free-audio/clap-validator)
- [search] EBU Tech 3341 is at version 4.0 (November 2023); its minimum-requirement test signals run
  to number 23, with signals 9 to 23 and the true-peak tolerances for 15 to 23 added in version 3.0
  (2016); a trade article gives the meter tolerance as ±0.1 LU, and the EBU publishes a loudness
  test set (currently v5.0); Tech 3342 covers loudness range (search summary; the specification
  itself was not read) — [EBU Tech 3341](https://tech.ebu.ch/docs/tech/tech3341.pdf); [EBU
  loudness](https://tech.ebu.ch/loudness)
- [repo] The Rust `ebur128` crate is "a Rust port of the libebur128 C library"; it "Implements M, S
  and I modes", "loudness range measurement" and "True peak scanning"; "the implementation passes
  all tests defined in" EBU Tech 3341 and 3342 and "produces the same results as the C library";
  MIT; 137 stars — [ebur128 repository](https://github.com/sdroege/ebur128)
- [anecdote] Reference-render ("snapshot" or "golden") testing is described for audio by a
  JUCE-forum thread that renders a REAPER project and compares it with a stored WAV, by a write-up
  of AudioKit's AudioSnapshotTesting ("sample-by-sample comparison is the source of truth"), and by
  a commercial command-line checker that validates rendered WAVs for loudness, THD, aliasing and
  spectral masks (search summaries) — [Infinum: Snapshot Testing for Audio
  DSP](https://infinum.com/blog/snapshot-testing-for-audio-dsp/); [JUCE
  forum](https://forum.juce.com/t/automated-testing-with-reaper-on-macos/65905)
- [repo] cargo-deny, criterion with critcmp, llvm-cov, proptest and clap-validator 0.3.2 are already
  wired into the local framework's manual workflow — `.github/workflows/ci-manual.yml` in the
  checkout

### Inferences

- Measured against these tools, the local framework's standing is: reference renders, yes, with
  written thresholds, for effects only; plugin validation, CLAP only and by hand, VST3 by hand once;
  real-time safety, an allocation assertion around one function behind a feature that nothing
  enables, and no sanitizer; loudness, an in-house BS.1770 meter with one EBU-derived test at twice
  the tolerance the trade press reports for the specification; aliasing, a test for three kernels
  (and a weaker check for the amp) and none for the oscillators or the FM, wavetable and pluck
  engines; fuzzing, property tests on parameters and on the patch decoder but no coverage-guided
  fuzzer; performance, benchmarks with no failing threshold.
- Two cheap, high-value moves follow from the sources: run the EBU Tech 3341 and 3342 signals
  through `LufsMeter` (or check it against the `ebur128` crate, which claims conformance, as a
  dev-dependency oracle), and mark `process` paths `#[nonblocking]` under `rtsan-standalone` in a
  Linux CI job. The local K-weighting is built from generic shelf and highpass formulas at 1500 Hz
  and 38 Hz; whether that meets the specification's tolerance at every test signal is exactly what
  the EBU set would show. This is a question raised by reading the code, not a measured defect.

### Gaps

- The EBU documents were not read directly, so the test signals' definitions and exact tolerances
  are not quoted. BS.1770's current revision number and Annex 2 text were not checked.
- Ross Bencina's "Real-time audio programming 101: time waits for nothing", the usual reference for
  the no-locks, no-allocation rule, could not be fetched (connection refused), so it is not quoted —
  [rossbencina.com](http://www.rossbencina.com/code/real-time-audio-programming-101-time-waits-for-nothing)
- How Surge XT, VCV Rack, Faust or JUCE test their own DSP in CI was not found; whether rustc has
  first-party realtime-sanitizer support by late 2026 was not confirmed; Steinberg's validator and
  `auval` were not researched.

## The local framework: what it has, from its code, and the gaps

### Takeaway

sonido is a 17-crate Rust codebase (about 144,000 lines under `crates/`) whose 36 effect kernels are
built by one registry and wrapped by one adapter on every target it has today: CLAP plugins (VST3
through clap-wrapper), a native and WebAssembly editor, a command line, and Daisy Seed firmware,
with an unusually measured test culture around the effects (golden files, a loudness-based level
contract, on-device cycle tables). Its synth and theory crates are newer and stand apart: the
synth's five engines play MIDI note numbers in 12-tone equal temperament, no crate depends on the
theory crate, the synth ships on none of the framework's own targets, and there is no phone target,
no binding layer and no AudioWorklet path.

### Cited Findings

Shape and status

- Workspace of 16 member crates plus `sonido-daisy`, which is excluded because it pins the ARM
  target; version 0.2.0, edition 2024, licence `AGPL-3.0-or-later`; workspace lints deny
  `unsafe_code` and warn on `missing_docs`, and CI runs with `RUSTFLAGS=-D warnings` — `Cargo.toml`,
  `.github/workflows/ci.yml`
- `default-members` leaves out `sonido-plugin`, so a bare `cargo build` at the root does not build
  the plugin bundle — `Cargo.toml`
- Rust lines per crate (`wc -l` over `*.rs`, 2026-12-10): effects 33,658; core 26,549; analysis
  11,808; synth 11,108; gui 10,839; daisy 8,052; gui-core 7,993; cli 5,531; plugin 5,014; patch
  4,850; config 3,993; theory 3,541; graph-dsl 2,755; io 2,529; rigs 2,502; platform 1,781; registry
  1,526; total 144,029 — `crates/*`
- History: 505 commits from 2026-01-25 to 2026-12-08, most of them in February (188) and March
  (159); tags `v0.1.0` and `v0.2.0`; one branch, `main` — `git log`, `git tag`, `git branch -a`
- The README gives the status as "working", says the API may change, "nothing is published to
  crates.io", and "It is one person's DSP framework with an unstable API, and it does not try to be
  a finished plugin suite" — `README.md`
- No `rust-version` in any manifest and no `rust-toolchain` file; the README says "no pinned MSRV" —
  `Cargo.toml`, `crates/*/Cargo.toml`, `README.md`
- The README's dated facts are from 2026-10-22 and 2026-10-29 and predate the December work: its
  project layout lists sixteen crates without `sonido-theory`, and describes `sonido-synth` as
  "PolyBLEP (band-limited) oscillators, envelopes, voices, modal banks" — `README.md`

Crates and their purposes

- `sonido-core` (`no_std` + `alloc`): `Effect`, `DspKernel`, `KernelParams`, `Adapter`, parameter
  metadata, smoothing, biquad (RBJ), TPT state-variable and four-pole filters (after Zavalishin),
  comb and allpass, delay lines, LFO, envelope follower, DC blocker, first-order ADAA, `Oversampled`
  (2x, 4x, 8x), true-peak detector and limiter, a DAG `ProcessingGraph` with a compiled schedule and
  latency compensation, tempo, macro maps, preset morphing, a counter-based RNG, and a partitioned
  convolver behind the `spectral` feature — `crates/sonido-core/src/lib.rs`,
  `crates/sonido-core/src/svf.rs`
- `sonido-effects` (`no_std`): 36 kernels in `src/kernels/` (amp, bitcrusher, cabinet, chorus,
  compressor, deesser, delay, distortion, drone, eq, filter, flanger, gate, glitch,
  harmonic_habitat, limiter, looper, multiband_comp, phaser, pitch_shift, plate_reverb, preamp,
  reverb, ringmod, shelving_eq, spring_reverb, stage, stereo_widener, tape, texture, time_stretch,
  transient_shaper, tremolo, tuner, vibrato, wah), plus the generated level table `calibration.rs` —
  `crates/sonido-effects/src/kernels/`, `crates/sonido-effects/src/lib.rs`
- `sonido-registry` (`no_std`): create-by-id factory that wraps each kernel in an adapter; stable
  effect UIDs; the list of eight effects in the pedal's jam — `crates/sonido-registry/src/lib.rs`
- `sonido-synth` (`no_std`): oscillators (PolyBLEP), ADSR, voices and voice manager, modulation
  matrix, mono and poly synths, `SynthNode` (a synth as a graph node), FM (2-op and 4-op), modal
  bank and mallet, wavetable (mip-mapped, morphing), Karplus-Strong pluck, `MultiSynth` and
  `FACTORY_PATCHES`, an arpeggiator with Euclidean patterns — `crates/sonido-synth/src/lib.rs`
- `sonido-theory` (`no_std` outside tests; depends on `libm` only): notes as exact ratios on the
  lattice of 2, 3, 5 and 7, the wheel of fifths, chords, keys, chord changes and cadences, and tempo
  derived from pitch — `crates/sonido-theory/src/lib.rs`, `crates/sonido-theory/Cargo.toml`
- `sonido-analysis` (std): FFT, spectrum and Welch PSD, THD/THD+N/IMD, sine-sweep impulse responses
  and RT60, transfer functions, spectrogram, constant-Q, filter bank, Hilbert, cross-frequency
  coupling, LMS/NLMS, cross-correlation and GCC-PHAT, down-conversion, phase unwrapping, polyphase
  resampling, BS.1770 loudness (`LufsMeter`), YIN pitch, stereo correlation, export to FRD/CSV/PGM —
  `crates/sonido-analysis/src/lib.rs`
- `sonido-platform` (`no_std`): control ids and mapping for knobs, toggles, footswitches, MIDI and
  automation namespaces; the pedal's knob mapping and measured cycle table —
  `crates/sonido-platform/src/lib.rs`
- `sonido-patch` (`no_std` + `alloc`): one `Patch` model (graph, A/B snapshots, six macros, two
  toggles, morph) with three projections: JSON, a 4 KB binary flash sector, and the runtime
  `PatchPlayer`; the pedal's USB link protocol and DFU client — `crates/sonido-patch/src/lib.rs`
- `sonido-rigs`: six factory rigs shared by the pedal, the graph-player plugin and the editor, with
  generated level trims — `crates/sonido-rigs/src/lib.rs`
- `sonido-io`: WAV files (hound), cpal streams behind an `AudioBackend` trait, a file-processing
  graph engine — `crates/sonido-io/src/lib.rs`
- `sonido-config`: TOML presets, effect chains, validation, platform paths, eight factory presets —
  `crates/sonido-config/src/lib.rs`, `README.md`
- `sonido-graph-dsl`: a text format for rigs (`split(...)`, `|`) with parser, builder and serialiser
  — `crates/sonido-graph-dsl/src/lib.rs`
- `sonido-gui-core`: shared egui widgets, theme, per-effect panels, the `ParamBridge` trait, and an
  `accessibility` module — `crates/sonido-gui-core/src/lib.rs`
- `sonido-gui`: the node-graph editor on eframe/egui 0.31, native and `wasm32` (trunk), with Web
  Serial to the pedal — `crates/sonido-gui/Cargo.toml`, `crates/sonido-gui/src/lib.rs`
- `sonido-cli`: the `sonido` command with 12 subcommands — `README.md`,
  `crates/sonido-cli/src/commands/`
- `sonido-plugin`: the CLAP adapter on `clack`, one bundle holding 37 plugins (36 effects and a
  graph player), an egui editor through `baseview` and `egui_glow`, a preview binary —
  `crates/sonido-plugin/src/lib.rs`, `crates/sonido-plugin/Cargo.toml`
- `sonido-daisy` (`#![no_std]`, outside the workspace): Daisy Seed firmware on embassy
  (`embassy-stm32` 0.5 for `stm32h750ib`), its own clock, codec, ADC, SDRAM, QSPI and MIDI modules,
  20 examples from `blinky` to `sonido_pedal` — `crates/sonido-daisy/Cargo.toml`,
  `crates/sonido-daisy/src/lib.rs`, `crates/sonido-daisy/examples/`

The kernel and parameter model

- `DspKernel` has an associated `Params: KernelParams` and is "a pure function: `(audio_in, params,
  state) → audio_out`"; it processes `f32` samples one at a time (`process`, `process_stereo`), with
  block methods that take one parameter snapshot per block; it reports `latency_samples` and
  `tail_samples`, takes a `TempoContext`, has a sidechain entry point and a diagnostics hook —
  `crates/sonido-core/src/kernel/traits.rs`
- The sample type is fixed at `f32` and the widest signal is a stereo pair; there is no generic
  sample type, no fixed-point path and no multichannel bus in the traits —
  `crates/sonido-core/src/kernel/traits.rs`, `crates/sonido-core/src/effect.rs`
- Neither `DspKernel` nor `Effect` has a method that takes note or MIDI events; `MidiEvent` exists
  only in the firmware crate — `crates/sonido-core/src/kernel/traits.rs`,
  `crates/sonido-core/src/effect.rs`, `crates/sonido-daisy/src/midi.rs`
- `KernelParams` is "the params struct is everything": processing input, preset format, morph target
  (`lerp`, with stepped parameters snapping at 0.5 and logarithmic ones interpolated geometrically),
  serialisation source, hardware mapping (`from_knobs`) and host bridge (`from_normalized`) —
  `crates/sonido-core/src/kernel/traits.rs`
- `SmoothingStyle` gives each parameter a tier: none, 5 ms, 10 ms, 20 ms, 50 ms, or a custom time —
  `crates/sonido-core/src/kernel/traits.rs`
- `ParamDescriptor` carries a stable `ParamId(u32)` and string id, unit, scale (linear, logarithmic,
  power), flags (AUTOMATABLE, STEPPED, HIDDEN, READ_ONLY, MODULATABLE, MACRO_EXCLUDE), step labels,
  groups, a modulation id, `normalize`/`denormalize`, `format_value`/`parse_value` —
  `crates/sonido-core/src/param_info.rs`
- `Adapter<K, SmoothedPolicy>` is what every target runs; it calls the kernel per sample because it
  advances the smoothers each sample; `DirectPolicy` is for single-kernel firmware examples and
  tests — `crates/sonido-core/src/kernel/mod.rs`, `crates/sonido-core/src/kernel/traits.rs`
- Every kernel declares a measured level (`const LEVEL: Level`); mixing goes through a
  constant-power law normalised for the measured wet/dry correlation; the table is regenerated by an
  example that measures integrated loudness, and a test fails when it is stale —
  `crates/sonido-core/src/kernel/traits.rs`, `crates/sonido-effects/src/calibration.rs`, `README.md`
- A `#[repr(C)]` effect descriptor and vtable (`create`, `destroy`, `process_stereo`, `set_param`,
  `get_param`, `reset` as `extern "C"` function pointers) are defined for loading effects from
  shared libraries; the module says "Types and ABI are defined. Runtime loading is not yet
  implemented" — `crates/sonido-core/src/plugin_host.rs`

Sound quality choices the code documents

- Anti-aliasing: first-order ADAA in the distortion, tape and amp kernels (Parker et al.,
  DAFx-2016); `Oversampled<N>` exists with a 48-tap Kaiser-windowed sinc filter, "but no shipping
  path applies it" — `README.md`, `docs/DSP_MEASUREMENTS.md`
- Oscillators use a fourth-order PolyBLEP; the wavetable oscillator uses 256-sample frames, 8 mip
  levels and linear interpolation — `crates/sonido-synth/src/oscillator.rs`,
  `crates/sonido-synth/src/wavetable.rs`, `docs/DSP_FUNDAMENTALS.md`
- The wavetable module's header says its mip-map strategy is "adapted from Surge Synthesizer source
  (open source, MIT)" — `crates/sonido-synth/src/wavetable.rs`
- Denormals: a `flush_denormal` helper in core, and the firmware sets flush-to-zero on the FPU
  (`enable_fpu_ftz`); no code sets FTZ/DAZ on x86 (a search for `MXCSR`, `FPCR`, `ftz`, `daz` finds
  only the firmware) — `crates/sonido-core/src/math.rs`, `crates/sonido-daisy/src/lib.rs`
- SIMD: only the modal bank, which uses `core::arch::wasm32` `v128` lanes under `simd128` and plain
  `[f32; 4]` groups elsewhere — `crates/sonido-synth/src/modal.rs`
- `unsafe`: none in synth, theory, analysis, registry, patch, platform, config, io, rigs, gui,
  gui-core or graph-dsl; 1 occurrence in core (a volatile read of the ARM cycle counter in the
  graph), 1 in the command line, 6 in effects (all in one test's tracking allocator), 22 in plugin,
  66 in the firmware crate (word count of `unsafe`, 2026-12-10) — `crates/*`

The synth

- `MultiSynth<const N>` puts five engines behind one interface: `Analog` (PolyBLEP subtractive with
  stereo unison), `Fm4Op`, `Modal` (struck and bowed bars and bells), `Wavetable` (stereo morphing
  wavetable through an SVF) and `Pluck` (Karplus-Strong); the interface is `note_on(note: u8,
  velocity: u8)`, `note_off(note)`, `all_notes_off`, `set_timbre`, `set_motion`, `set_attack_ms`,
  `set_release_ms`, `set_pitch_bend(semitones)`, `load_patch`, `process_stereo() -> (f32, f32)` —
  `crates/sonido-synth/src/poly_engine.rs`
- `FACTORY_PATCHES` holds twelve: JUNO WARM, ACID SQUELCH, SUPERSAW, SUB VELVET, DX GLASS EP, IRON
  BELL, FM PLUCK BASS, VIBRAPHONE, CRYSTAL BOWL, KALIMBA, VOCAL MORPH, SILK HARP; a `SynthPatch` is
  a `Copy` struct of `&'static str` name, engine, macro defaults, envelope times, a gain trim and an
  engine-specific `PatchConfig` — `crates/sonido-synth/src/poly_engine.rs`
- Pitch comes from `midi_to_freq(note: u8) = 440 * 2^((note - 69) / 12)`: the polyphonic interface
  is 12-tone equal temperament at A4 = 440 Hz, with no reference-pitch setting and no tuning table —
  `crates/sonido-synth/src/voice.rs`
- The lower blocks take hertz: `Oscillator::set_frequency`, `Fm2Op::set_base_frequency`,
  `WavetableOscillator::set_frequency`, `ModalBank::set_modes(fundamental_hz, ..)` and
  `set_partials`; `modal::presets::chord_bell(root_hz, third_ratio, ..)` builds a bell from a
  chord's tones — `crates/sonido-synth/src/lib.rs`, `crates/sonido-synth/src/modal.rs`
- `MultiSynth::set_pitch_bend` forwards the bend to the analog engine and the pluck voices only;
  `set_timbre` and `set_motion` act at once on the analog and pluck engines only (`_ => {}` for the
  rest) — `crates/sonido-synth/src/poly_engine.rs`
- The analog `Voice` has MPE-style per-note fields with setters (`set_mpe_pitch_bend` in semitones,
  `set_mpe_pressure`, `set_mpe_slide`, `set_mpe_channel`) that feed its modulation matrix; nothing
  in the repository parses MPE or sends these from a host — `crates/sonido-synth/src/voice.rs`
- The arpeggiator is `no_std`, allocation-free, takes `key_down`/`key_up` and emits `ArpEvent`s per
  block (`advance_block(frames, out)`), with up, down, up-down, random, chord-pulse and Euclidean
  patterns, four divisions, latch, gate, swing and octave span — `crates/sonido-synth/src/arp.rs`
- The modal module states its physics and sources: bar overtone ratios 2.756, 5.404, 8.933, 13.344;
  Fletcher and Rossing (1998); Adrien (1991) — `crates/sonido-synth/src/modal.rs`
- Where the synth runs: only the command line depends on `sonido-synth` (its `generate` command uses
  `Oscillator`, `AdsrEnvelope` and `PolyphonicSynth`); the plugin, editor and firmware crates do not
  depend on it, so `MultiSynth` ships on none of the framework's own targets —
  `crates/sonido-cli/Cargo.toml`, `crates/sonido-cli/src/commands/generate.rs`,
  `crates/sonido-plugin/Cargo.toml`, `crates/sonido-gui/Cargo.toml`,
  `crates/sonido-daisy/Cargo.toml`
- The December synth work arrived in one commit of 2,460 added lines ("the work in progress from
  main, as it stood on 2026-12-06"); `poly_engine.rs` has one test (all twelve patches render finite
  stereo audio with a peak between 0.01 and 4.0), `arp.rs` two, `pluck.rs` two, `wavetable.rs` five,
  `modal.rs` seven, `fm.rs` seven — `git show --stat 06dc48c`, `crates/sonido-synth/src/*.rs`
- `MultiSynth`, `FACTORY_PATCHES`, the FM engines, the modal bank and the arpeggiator are named in
  no Markdown file in the repository; `docs/SYNTHESIS.md` covers oscillators, envelopes, voices, the
  modulation matrix and the mono and poly synths, and `docs/CHANGELOG.md` has no entry for them —
  `docs/SYNTHESIS.md`, `docs/CHANGELOG.md` (searched 2026-12-10)
- The synth benchmarks cover the oscillator, the envelope and the mono and poly analog synths, not
  `MultiSynth`, FM, modal, wavetable or pluck — `crates/sonido-synth/benches/synth_bench.rs`

The theory crate

- A `Note` is "four small whole numbers: the powers of 3, 5, 7 and 2 in its ratio. Nothing is hertz
  until an instrument asks for it"; it gives `ratio()`, `cents()`, `hz(c_hz)` (all `f64`),
  `equal_cents()` and `off_equal()` (its distance from equal temperament), and constants including
  the fifth 3/2, the syntonic comma 81/80 and the Pythagorean comma 531441/524288 —
  `crates/sonido-theory/src/lib.rs`, `crates/sonido-theory/src/note.rs`
- `REFERENCE_C_HZ` is 261.63 — `crates/sonido-theory/src/note.rs`
- It "asks for no memory and keeps no state, so any of it may run on a sound thread" —
  `crates/sonido-theory/src/lib.rs`
- It has 81 tests, 34 of them in `tests/direction.rs`, which keeps the arithmetic of another
  project's design documents as tests; the crate is carried over from that project's music module —
  `crates/sonido-theory/src/lib.rs`, `crates/sonido-theory/tests/direction.rs`
- No crate depends on it: the only mentions of `sonido-theory` outside the crate are the two
  workspace member lists — `Cargo.toml` (searched across `*.rs`, `*.toml`, `*.md`, `*.yml`,
  2026-12-10)

Analysis and measurement

- `LufsMeter` documents itself as ITU-R BS.1770-4: K-weighting, 400 ms blocks, an absolute gate at
  −70 LUFS and a relative gate 10 dB down, momentary, short-term and integrated loudness, and true
  peak by 4x oversampling; its K-weighting is built as a high shelf of +4 dB at 1500 Hz and a
  highpass at 38 Hz from textbook biquad formulas (`Biquad64::high_shelf(sample_rate, 1500.0, 4.0)`,
  `Biquad64::highpass(sample_rate, 38.0)`), computed in `f64` —
  `crates/sonido-analysis/src/loudness.rs`
- Its ten tests include one tied to an EBU signal: a stereo 1 kHz sine at −23 dBFS must read −23.0
  LUFS within 0.2 LU ("EBU Tech 3341 test 1"); there is no loudness-range (LRA) measurement and no
  other EBU Tech 3341 or 3342 test signal in the repository —
  `crates/sonido-analysis/src/loudness.rs` (searched for `3341`, `3342`, `LRA`, 2026-12-10)
- Three fixes landed on 2026-12-08: gating blocks now overlap every 100 ms, true peak uses a 4x
  interpolating FIR, and the limiter's delay matches its reported lookahead — `git log` (`94b7a82`,
  `88b867c`, `8114f0e`)
- `TruePeakDetector` is a streaming 4x detector with a 48-tap Kaiser-windowed sinc (12 taps per
  phase), and `TruePeakLimiter` a lookahead limiter with a true-peak ceiling, both `no_std` in core
  — `crates/sonido-core/src/true_peak.rs`
- `dsp_report` regenerates `docs/DSP_MEASUREMENTS.md` (THD against drive, harmonic structure, reverb
  RT60) from in-repo analysis code — `docs/DSP_MEASUREMENTS.md`,
  `crates/sonido-effects/examples/dsp_report.rs`

Targets

- CLAP: one bundle, 37 plugins, extensions audio-ports, gui, latency, params, state, tail and
  track-info; one stereo main port each way; `f64`-only ports are skipped —
  `crates/sonido-plugin/src/lib.rs`, `crates/sonido-plugin/src/main_thread.rs`,
  `crates/sonido-plugin/src/audio.rs`
- The plugin applies all of a block's parameter events before processing the block
  (`handle_events(events.input)` runs first, then `process_audio`); event time offsets are not used,
  so automation is block-accurate and then smoothed, not sample-accurate —
  `crates/sonido-plugin/src/audio.rs`
- Plugin state is a JSON object from stable `ParamId` to value, with no version field; unknown ids
  are skipped on load — `crates/sonido-plugin/src/main_thread.rs`
- The plugin crate handles no note events (a search for `NoteOn`, `note_on`, `midi` in
  `crates/sonido-plugin/src` finds nothing), so no instrument plugin exists —
  `crates/sonido-plugin/src/`
- VST3 is clap-wrapper v0.15.1 loading the CLAP by name; "VST3 is unvalidated in CI" — `README.md`
- The patch format is versioned: magic `SNDP`, `PATCH_FORMAT_VERSION = 1`, and a decoder that
  rejects newer versions; the USB link has `PROTOCOL_VERSION = 3` —
  `crates/sonido-patch/src/lib.rs`, `crates/sonido-patch/src/binary.rs`,
  `crates/sonido-patch/src/link.rs`
- Browser: the editor uses `cpal` 0.17 with its `wasm-bindgen` feature, described as "cpal's wasm
  backend (WebAudio API)", with "Threads: Not used (wasm is single-threaded)"; the word AudioWorklet
  appears nowhere in the code (one illustrative function name in a guide); the page pauses its
  transport when hidden — `crates/sonido-gui/Cargo.toml`, `docs/GETTING_STARTED.md`,
  `crates/sonido-gui/src/app.rs`
- The web editor is deployed by `trunk build --release` to GitHub Pages on pushes to `main` —
  `.github/workflows/pages.yml`
- Firmware: STM32H750 at 480 MHz, 48 kHz in 32-sample blocks (a budget of 320,000 cycles a block),
  heap in the 64 MB SDRAM, image limited to 480 KB; every effect measured on the device, with the
  reverb at 62% and the tuner at 64% of a block alone — `README.md`,
  `crates/sonido-daisy/src/lib.rs`, `crates/sonido-platform/src/cycle_table.rs`
- The roadmap's platform table lists Linux, macOS, Windows, `wasm32-unknown-unknown` and Cortex-M7;
  no Android or iOS — `docs/ROADMAP.md`
- Phones and bindings: no Android or iOS target, and no UniFFI, JNI, Swift, Kotlin or cbindgen
  anywhere; the only mentions are a comment listing cpal's own back ends ("CoreAudio (macOS/iOS) …
  Oboe (Android)"), a future-direction bullet ("Android AAudio backend: Direct AAudio/Oboe
  integration for lower latency than cpal's Android backend") and the licence page's "proprietary
  desktop or mobile application" — `crates/sonido-io/src/cpal_backend.rs`,
  `docs/DESIGN_DECISIONS.md`, `LICENSING.md` (searched 2026-12-10)
- Per-note expression is on the roadmap for "v0.4+" as "Per-Note Expression (CLAP + MPE) … Status:
  Not started" — `docs/ROADMAP.md`

Tests

- 2,104 `#[test]` functions (counted 2026-12-10; the README counted 2,011 on 2026-10-29), none
  ignored: core 555, effects 492, analysis 177, synth 140, config 117, graph-dsl 103, theory 81,
  gui-core 79, patch 62, gui 61, cli 48, io 44, platform 38, registry 38, plugin 31, firmware 28,
  rigs 10 — `crates/*`
- Golden files: 75 `.golden` files (about 4.9 MB) of 100 ms renders at 48 kHz covering 32 of the 36
  effects; a run fails on MSE above 1e-6, SNR below 60 dB or spectral correlation below 0.9999, each
  threshold explained beside its constant; `REGENERATE_GOLDEN=1` rewrites them; the same files serve
  Linux, macOS and Windows (no per-platform variants) — `crates/sonido-effects/tests/regression.rs`,
  `crates/sonido-effects/tests/golden/`, `README.md`
- No golden files for the synth, and none compared on `wasm32` or on the ARM target —
  `crates/sonido-synth/tests/integration.rs`, `.github/workflows/ci.yml`
- Aliasing suite: a 200 Hz sine at high gain; the README says it fails the distortion, preamp or
  tape kernel when inharmonic energy is above 5% of the total and above a plain tanh clipper's, that
  the amp's test only checks its output is not noise, and that the preamp clips without ADAA —
  `crates/sonido-effects/tests/aliasing.rs`
- Registry-wide suites: a written quality standard of eight rules with tests for rules 1 to 7
  (`quality_standard.rs`), compliance checks (finite output, DC offset, reset, sample-rate change,
  clamping), property tests with random parameters for every effect, extreme parameters and 8 kHz
  and 192 kHz sample rates for 19 effects, parameter contracts, default parity, noon mapping, and
  the loudness level contract — `crates/sonido-effects/tests/`, `docs/DSP_QUALITY_STANDARD.md`
- A stress test rebuilds the graph under a tracking global allocator to catch leaks on the host that
  had shown up on the pedal — `crates/sonido-effects/tests/dag_rebuild_stress.rs`
- The patch format has lossless round-trip property tests and a decoder fuzzed with random bytes
  through proptest — `crates/sonido-patch/tests/roundtrip.rs`, `README.md`
- Real-time-safety check: `assert_no_alloc` wraps the graph's `execute` only under
  `debug_assertions` with the `debug-alloc` feature; no workflow, Makefile target or document
  enables that feature — `crates/sonido-core/src/graph/processing.rs`,
  `crates/sonido-core/Cargo.toml` (searched 2026-12-10)
- Doctests: 472 plain Rust doc blocks against 89 marked `rust,ignore` and 6 `no_run` (counted
  2026-12-10); the README's two usage blocks are not compiled by CI — `crates/*`, `README.md`
- No `wasm-bindgen-test`, no Miri, no sanitizer, no `cargo fuzz` target and no RealtimeSanitizer in
  any workflow — `.github/workflows/`

CI and tooling

- On every push and pull request: rustfmt, clippy with warnings denied, `cargo test --workspace` on
  Ubuntu, macOS and Windows, a `wasm32-unknown-unknown` build and clippy of the editor, a firmware
  job (clippy over every example, docs, build, a 480 KB size check, the binary as an artifact), and
  a Windows release build of the editor pinned to Rust 1.97.0 — `.github/workflows/ci.yml`
- By hand only (`workflow_dispatch`): `--no-default-features` tests for six crates, `cargo doc` with
  warnings denied, cargo-deny, criterion benches compared with critcmp (no failing threshold),
  llvm-cov, and clap-validator 0.3.2 over the bundle — `.github/workflows/ci-manual.yml`
- cargo-deny allows only permissive licences plus the workspace's own AGPL, and git sources only
  from clack and baseview — `deny.toml`
- Releases: CLI, editor, CLAP bundle and VST3 shim for linux-x64, macos-x64, macos-arm64 and
  windows-x64, plus the firmware binary with a SHA-256 — `.github/workflows/release.yml`,
  `README.md`
- Benchmarks: six criterion benches (core, graph, effects, all effects, synth, analysis) and an
  on-device benchmark reading the Cortex-M7 cycle counter — `crates/*/benches/`,
  `crates/sonido-daisy/examples/bench_kernels.rs`
- Ten host examples and twenty firmware examples — `crates/*/examples/`

Documentation

- About 780 KB of Markdown under `docs/`: architecture, kernel architecture, 32 design decision
  records, DSP fundamentals, synthesis, effects reference, an effect SDK tutorial ("Your First
  Sonido Effect in 30 Minutes"), embedded guide, getting started, CLI guide, GUI, design system,
  testing, benchmarks, a quality standard, roadmap, changelog, contributing, a doc-to-code mapping
  table, and a three-reader write-up with a build log — `docs/`
- `docs/DSP_FUNDAMENTALS.md` explains each technique beside the code that implements it (for example
  the PolyBLEP polynomial with its constants) and cites sources — `docs/DSP_FUNDAMENTALS.md`
- Module headers state the mathematics and cite the literature (Zavalishin for the SVF, Chowning for
  FM, Fletcher and Rossing and Adrien for modal synthesis, Horner and Beauchamp for wavetables,
  BS.1770-4 for loudness) — `crates/sonido-core/src/svf.rs`, `crates/sonido-synth/src/fm.rs`,
  `crates/sonido-synth/src/modal.rs`, `crates/sonido-synth/src/wavetable.rs`,
  `crates/sonido-analysis/src/loudness.rs`
- No rustdoc site, book or tutorial site is published: the only Pages deployment is the editor —
  `.github/workflows/pages.yml`
- Accessibility: `sonido-gui-core` has an `Accessible` trait and a high-contrast option, with the
  note "Types and trait defined. AccessKit integration planned for post-demo phase" —
  `crates/sonido-gui-core/src/accessibility.rs`

Licence

- AGPL-3.0-or-later, or a commercial licence "for organizations that need to integrate Sonido into
  proprietary products"; the licence page lists closed-source plugins, commercial hardware,
  proprietary desktop or mobile applications and closed-source SaaS as needing it, and says
  contributions are taken under terms that let the owner also offer them commercially —
  `LICENSING.md`, `LICENSE`

Further synth facts

- These bear on the gaps: the synth and theory crates contain no `serde` (a `SynthPatch` is a `Copy`
  struct with a `&'static str` name and cannot be saved or loaded as data without new code);
  `MultiSynth<N>` holds the voice arrays of all five engines at once; each pluck voice owns a
  2,048-sample delay line (8,192 bytes of `f32`) and a pluck note-on builds another 2,048-sample
  array on the stack — `crates/sonido-synth/Cargo.toml`, `crates/sonido-theory/Cargo.toml`,
  `crates/sonido-synth/src/poly_engine.rs`, `crates/sonido-synth/src/pluck.rs`

### Inferences

The gap analysis. Everything in this block is the researcher's reading of the code against the
sections above; where it suggests work, that is a proposal for the builder, not a decision.

What it already does unusually well

- One kernel on three kinds of target, with more than the kernel shared: the pedal builds its
  effects through the same registry and adapter as the plugins and plays rigs through the same
  runtime as the graph-player plugin. Among the Rust projects read, none documents plugin, browser
  and bare-metal targets from one library; the projects with wider reach are compilers (Faust, hvcc,
  RNBO).
- It measures where others tune. The level contract (every effect at its input's loudness, checked
  by integrated loudness), the generated calibration table, the on-device cycle table with one CPU
  rule shared by the editor's export check and the pedal, and a regenerated measurement report have
  no counterpart in any README read for these notes. That is not proof that other projects lack
  them.
- The parameter model is one struct doing five jobs (processing input, preset, morph target, knob
  mapping, host bridge), with stable ids and smoothing declared per parameter and applied outside
  the kernel. This is the answer to "parameter and preset models" that the multi-target compilers
  reach through generated wrappers.
- Discipline that is checked by the build: `no_std` for the DSP crates, `unsafe` denied and absent
  from the DSP crates, pedantic lints, documentation warnings as errors, a dependency licence
  policy.
- An analysis toolkit inside the framework (THD, RT60, loudness, true peak, constant-Q, pitch) that
  its own tests use. A framework that ships its own instruments of measurement is rare in the
  landscape read.
- Candour: a README that dates its claims and lists what is untested, decision records, and a guide
  that explains each technique beside the code with its source.
- A theory crate in exact ratios, stateless and `no_std`. No framework in the landscape tables was
  seen to ship a theory layer; theory libraries were not researched, so this is a weak comparison.

Gaps: targets and bindings

- Phones. There is no Android or iOS crate, no audio back end beyond cpal, no JNI, UniFFI or Swift
  package, and no CI build for a phone target. cpal lists AAudio and CoreAudio, and its README warns
  that embedding through JNI needs the Java VM and activity context set first. The alarm needs an
  Android library and shell, an iOS library, and (for AlarmKit) a way to hand the system a sound
  file.
- The browser. The editor makes sound through cpal's default Web Audio back end on a single wasm
  thread. There is no AudioWorklet wrapper, no raw-export build of a kernel or the synth for a
  worklet, and no test that runs on wasm. The synth is the easy part: it is `no_std`, has no
  `unsafe`, and already uses `simd128`.
- No instrument target at all. The plugin crate handles no notes, and no plugin, editor or firmware
  crate depends on the synth, so `MultiSynth`, the patches and the arpeggiator run on none of the
  framework's own targets. "One kernel, many targets" is true of the effects and not yet of the
  synth.
- No event model in the core traits. Notes reach the synth through inherent methods; `Effect` and
  `DspKernel` carry audio and parameters only. An instrument plugin, a worklet message protocol, a
  phone binding and the firmware would each need the same note and parameter events, with sample
  offsets, and there is nowhere shared to define them.
- A C interface exists only as an unimplemented effect vtable; nothing covers the synth.
- Formats: CLAP, and VST3 through a wrapper that nothing validates in CI; no AU, AUv3, AAX or LV2.
- No offline renderer for the synth inside the framework (the command line's `generate` uses the
  older synth types), although the pieces to render a file at a target loudness with a true-peak
  ceiling exist.

Gaps: synth, theory and tuning

- Pitch is MIDI note numbers in 12-tone equal temperament at A = 440 Hz. There is no way to start a
  note at a frequency, no reference pitch, no tuning table, and no per-note pitch after note-on
  outside the analog voice. A pure major third (5/4) is 13.69 cents below the equal-tempered one and
  a harmonic seventh (7/4) is 31.17 cents below (computed for these notes), so the theory crate's
  notes cannot be played by the synth as it stands.
- Nothing connects the two crates. The theory crate ends at `Note::hz(c_hz) -> f64`; the synth
  begins at `note_on(u8, u8)`. A frequency-based note entry on every engine (the lower blocks
  already take hertz), or a small tuning trait both crates know, would be the joint. The theory
  crate's reference C of 261.63 Hz and the synth's A = 440 Hz differ by 0.03 cents (computed), which
  is harmless but shows two references where one is wanted.
- Expression is uneven across engines: pitch bend reaches two of five, the two macros act at once on
  two of five, MPE fields exist on the analog voice only, and nothing parses MPE or CLAP note
  expressions ("Not started" on the roadmap).
- Patches are compiled-in constants with static names and no serialisation, so a product cannot
  store or exchange a sound as data.
- Cost on small targets is unmeasured: every engine's voices are allocated together, each pluck
  voice carries an 8 KB delay line, and a pluck note-on uses another 8 KB of stack. There is no
  cycle table for the synth as there is for every effect.

Gaps: quality and tests

- The newest synth code has the thinnest tests: one smoke test for `MultiSynth` and all twelve
  patches, two tests each for the arpeggiator and the pluck engine, no reference renders, no
  aliasing test for the oscillators or the FM, wavetable and pluck engines, and no benchmark for any
  of them. The effects' standard (golden files, level contract, property tests) has not been
  extended to it.
- Real-time safety is asserted in one place behind a feature that no workflow enables, and there is
  no real-time sanitizer; flush-to-zero is set on the pedal and nowhere on desktop.
- The loudness meter has one EBU-derived test at ±0.2 LU, no loudness range, and K-weighting built
  from generic formulas; it has not been run against the EBU test set or against a conforming meter.
  The alarm's rule about dominance before loudness rests on this meter.
- Reference renders are compared on three desktop systems only. Nothing checks that the wasm build
  or the ARM build makes the same samples, which is the claim the alarm needs ("the same sound in a
  web page, a phone app and a bedside object").
- Plugin automation is block-accurate; plugin state has no version field; the VST3 shim is validated
  by hand; pluginval is not used.
- The `no_std` tests, the documentation build, cargo-deny, coverage and clap-validator run only when
  someone starts them; benchmarks cannot fail a build; firmware tests never run; there is no Miri,
  no sanitizer, no coverage-guided fuzzing and no minimum Rust version; the Windows release is
  pinned to an older compiler.

Gaps: documentation and community

- The synth engines, the factory patches, the arpeggiator and the theory crate are in no guide and
  no changelog entry, and the README still counts sixteen crates.
- Nothing is published: no crates.io release (so no docs.rs), no rustdoc or book site, no tutorial a
  newcomer can follow for a synth, and no example that plays in the page even though the editor
  shows the wasm toolchain works. 89 documentation examples are not compiled.
- One author, an unstable API, a git-only dependency, contribution terms that reserve commercial
  relicensing, and a licence unlike the rest of the Rust audio ecosystem: each lowers the chance
  that others build on it, whatever its quality.
- The licence page offers a commercial licence without terms, tiers or a free-use exception.
- Accessibility is a trait and a plan; AccessKit is not integrated.
- A licence label to check: the wavetable module calls Surge's source MIT; GitHub reports GPL-3.0.

What the alarm clock needs first, in the order the code suggests (a proposal)

- A frequency-based note interface on `MultiSynth` and a bridge from the theory crate, because the
  product teaches harmony in pure ratios and the synth cannot yet sound them.
- Shared note and parameter events with sample offsets, then three thin wrappers over them: an
  AudioWorklet module for the web page, an Android library (exact alarm, alarm-usage audio, a
  foreground service) and an iOS library (live engine in the app; a rendered file for AlarmKit).
- An offline renderer that writes the morning's sound at a measured loudness and true peak, with the
  meter first checked against the EBU signals.
- Reference renders for the synth, compared across desktop, wasm and ARM, so that "the same sound"
  is a tested statement. For a bedside object, a synth cycle and memory table on the Daisy Seed.

### Gaps

- Nothing here was run. Whether the tests pass, whether the wasm and firmware builds succeed today,
  and how any of it sounds are not established by these notes; no one's ears were involved.
- Counts (lines, tests, `unsafe`, doctest blocks) come from text searches on 2026-12-10 and can be
  off by a few where a pattern matches a comment.
- The framework's public repository, its issue tracker, its releases page and its live web editor
  were deliberately not opened, so nothing is said about stars, users, issues or how the editor
  behaves in a browser.
- The docs were read by their headings and selected passages, not in full (about 780 KB); a planned
  item buried in a design record may have been missed.
- Whether cpal's Web Audio back end runs the callback on the main thread was not confirmed from
  cpal's source, so the notes say only that the editor does not use an AudioWorklet.
