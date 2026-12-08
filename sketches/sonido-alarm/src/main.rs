//! The alarm's core gesture, rendered with sonido. A sketch, not the product: nobody has said how
//! it sounds yet. Equal temperament, A4 = 440 Hz. Its page is `README.md`, beside `Cargo.toml`.
//!
//!   cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR [MASTER_LUFS]
//!
//! or, built with the `engines` feature against a sonido that has the newer engines (README.md),
//!
//!   cargo run --release --features engines -- OUT_DIR MASTER_LUFS VOICE
//!
//! where VOICE is one of sonido's factory patches, such as "iron-bell", and the file names end in
//! it ("ring-and-resolve-iron-bell.wav").
//!
//! writes two files to OUT_DIR, mastered to MASTER_LUFS integrated (default -11, the builder's
//! studio level) by sonido's limiter, with the true peak held at -2 dBTP or below:
//!   ring-and-resolve.wav     the ladder of pull on G (triad, seventh, flat ninth, then quicker and
//!                            higher), a breath where the touch would be, then home
//!   snooze-and-walk-home.wav G7, the snooze as the deceptive cadence (V to vi), then the walk
//!                            home, ii-V-I
//!
//! Every rung of the ladder, and every chord of the snooze, is levelled with sonido's loudness
//! meter to one loudness as heard, after the room and the master, so the ladder escalates in
//! harmony and rhythm and not in level: "it gets more dominant before it gets louder" (DESIGN.md).
//! Home lands as a vibraphone chord plus sonido's chord bell, whose partials are C, E and G. The
//! voices are sonido's modal vibraphone; the room is sonido's reverb.
//!
//! Loudness is sonido's meter, gated over overlapping blocks as ITU-R BS.1770-4 asks, and the true
//! peak is found by oversampling four times. Both fill gaps in sonido's meter at the pinned commit,
//! and `lufs` and `true_peak_db` say what the gaps are.

use sonido_analysis::LufsMeter;
use sonido_registry::EffectRegistry;
use sonido_synth::modal::{Mallet, ModalBank, presets};

const FS: f32 = 48_000.0;
const TARGET_LUFS: f32 = -20.0; // every window, dry, before the reverb and the master
/// The whole file. The builder, 2026-12-08: "when i engineered in a studio i would master tracks
/// at -11 LUFS". The second argument overrides it.
const MASTER_LUFS: f32 = -11.0;
/// Spotify asks masters louder than its -14 LUFS to keep their true peak below -2 dB.
const TRUE_PEAK_MAX: f32 = -2.0;

fn hz(midi: f32) -> f32 {
    440.0 * 2f32.powf((midi - 69.0) / 12.0)
}

#[derive(Clone, Copy, PartialEq)]
enum Timbre {
    Vibraphone,
    ChordBell, // root = the note given; third major
}

/// What plays the chords. The chord bell at home is always sonido's `chord_bell`.
#[derive(Clone, Copy)]
enum Sound {
    /// The sketch's own vibraphone: sonido's modal bars, the higher bars ringing shorter.
    Vibraphone,
    /// One of sonido's newer factory patches, played by `MultiSynth`. Each strike holds its notes
    /// until the next strike, or for 1.6 s if it is the last, then lets them go.
    #[cfg(feature = "engines")]
    Patch(sonido_synth::SynthPatch),
}

/// A strike played by a factory patch: its own `MultiSynth`, so that a strike rings on, under its
/// own gain, while the next one sounds, as the sketch's vibraphone bars do.
#[cfg(feature = "engines")]
struct Held {
    synth: Box<sonido_synth::MultiSynth<8>>,
    notes: Vec<u8>,
    gain: f32,
    damp_from: Option<usize>,
    started: usize,
    release_at: usize,
    released: bool,
}

struct Voice {
    bank: ModalBank<2>,
    mallet: Mallet,
    gain: f32,
    pan: f32, // -1 left .. 1 right
    damp_from: Option<usize>,
    started: usize,
}

struct Strike {
    at_s: f32,
    notes: Vec<(f32, Timbre)>, // midi, timbre
    label: &'static str,
    velocity: f32,
}

fn make_voice(
    midi: f32,
    timbre: Timbre,
    velocity: f32,
    gain: f32,
    pan: f32,
    started: usize,
) -> Voice {
    let mut bank: ModalBank<2> = ModalBank::new(FS);
    match timbre {
        Timbre::Vibraphone => {
            // Higher bars ring shorter, as on a real instrument.
            let decay = (1.0 - (midi - 48.0) / 96.0).clamp(0.55, 1.0);
            bank.set_modes_scaled(hz(midi), presets::VIBRAPHONE, 1.0, decay);
        }
        Timbre::ChordBell => {
            let mut partials = [(0.0f32, 0.0f32, 0.0f32); 8];
            let n = presets::chord_bell(hz(midi), 2f32.powf(4.0 / 12.0), &mut partials);
            bank.set_partials(&partials[..n]);
        }
    }
    let mut mallet = Mallet::new(FS);
    let hardness = if timbre == Timbre::ChordBell {
        0.25
    } else {
        0.35
    };
    mallet.strike(velocity, hardness);
    Voice {
        bank,
        mallet,
        gain,
        pan,
        damp_from: None,
        started,
    }
}

/// Render strikes dry, in stereo. A new chord damps the previous one over 150 ms (a damper pedal);
/// a repeated strike of the same chord lets it ring.
fn render(strikes: &[Strike], gains: &[f32], total_s: f32, sound: Sound) -> (Vec<f32>, Vec<f32>) {
    #[cfg(not(feature = "engines"))]
    let _ = sound; // only the sketch's own vibraphone without the engines
    let n = (total_s * FS) as usize;
    let (mut l, mut r) = (vec![0.0f32; n], vec![0.0f32; n]);
    let mut voices: Vec<Voice> = Vec::new();
    #[cfg(feature = "engines")]
    let mut held: Vec<Held> = Vec::new();
    let mut next = 0usize;
    let mut last_label = "";
    let damp_len = (0.15 * FS) as usize;
    for i in 0..n {
        while next < strikes.len() && i == (strikes[next].at_s * FS) as usize {
            let s = &strikes[next];
            if s.label != last_label {
                for v in voices.iter_mut() {
                    if v.damp_from.is_none() {
                        v.damp_from = Some(i);
                    }
                }
                #[cfg(feature = "engines")]
                for h in held.iter_mut() {
                    if h.damp_from.is_none() {
                        h.damp_from = Some(i);
                    }
                }
            }
            let count = s.notes.len() as f32;
            #[cfg(feature = "engines")]
            let mut patch_notes: Vec<u8> = Vec::new();
            for (k, &(midi, timbre)) in s.notes.iter().enumerate() {
                #[cfg(feature = "engines")]
                if let (Sound::Patch(_), Timbre::Vibraphone) = (sound, timbre) {
                    patch_notes.push(midi as u8);
                    continue;
                }
                let pan = if count > 1.0 {
                    -0.5 + k as f32 / (count - 1.0)
                } else {
                    0.0
                };
                voices.push(make_voice(
                    midi,
                    timbre,
                    s.velocity,
                    gains[next],
                    pan * 0.6,
                    i,
                ));
            }
            #[cfg(feature = "engines")]
            if let Sound::Patch(patch) = sound
                && !patch_notes.is_empty()
            {
                let mut synth = Box::new(sonido_synth::MultiSynth::<8>::new(FS));
                synth.load_patch(patch);
                let velocity = (s.velocity * 127.0).round() as u8;
                for &note in &patch_notes {
                    synth.note_on(note, velocity);
                }
                let release_at = strikes
                    .get(next + 1)
                    .map_or(i + (1.6 * FS) as usize, |t| (t.at_s * FS) as usize);
                held.push(Held {
                    synth,
                    notes: patch_notes,
                    gain: gains[next],
                    damp_from: None,
                    started: i,
                    release_at,
                    released: false,
                });
            }
            last_label = s.label;
            next += 1;
        }
        let (mut sl, mut sr) = (0.0f32, 0.0f32);
        for v in voices.iter_mut() {
            let mut g = v.gain;
            if let Some(d) = v.damp_from {
                let t = (i - d) as f32 / damp_len as f32;
                g *= (1.0 - t).max(0.0);
            }
            let x = v.bank.process(v.mallet.next_sample()) * g;
            let theta = (v.pan + 1.0) * core::f32::consts::FRAC_PI_4;
            sl += x * theta.cos();
            sr += x * theta.sin();
        }
        #[cfg(feature = "engines")]
        for h in held.iter_mut() {
            if !h.released && i >= h.release_at {
                for &note in &h.notes {
                    h.synth.note_off(note);
                }
                h.released = true;
            }
            let mut g = h.gain;
            if let Some(d) = h.damp_from {
                g *= (1.0 - (i - d) as f32 / damp_len as f32).max(0.0);
            }
            let (a, b) = h.synth.process_stereo();
            sl += a * g;
            sr += b * g;
        }
        voices.retain(|v| match v.damp_from {
            Some(d) => i < d + damp_len,
            None => i < v.started + (14.0 * FS) as usize,
        });
        #[cfg(feature = "engines")]
        held.retain(|h| match h.damp_from {
            Some(d) => i < d + damp_len,
            None => {
                i < h.started + (14.0 * FS) as usize
                    && !(h.released && h.synth.active_voice_count() == 0)
            }
        });
        l[i] = sl;
        r[i] = sr;
    }
    (l, r)
}

/// Integrated loudness by ITU-R BS.1770-4. sonido's meter measures each 400 ms block, and the
/// blocks overlap by 75 % (a new one every 100 ms), as the standard asks. At sonido d4b5816,
/// `LufsMeter::integrated` gates blocks that do not overlap, and on these recordings that reads up
/// to 0.3 dB low (checked against ffmpeg's ebur128 filter, 2026-12-08). Four meters, each with its
/// block edges 100 ms later than the last, between them measure every block.
fn lufs(l: &[f32], r: &[f32]) -> f32 {
    const BLOCK: usize = 19_200; // 400 ms at 48 kHz
    const HOP: usize = 4_800; // 100 ms
    let mut blocks: Vec<f64> = Vec::new(); // each block's mean square, the two channels summed
    for k in 0..4 {
        // Silence ahead of the signal moves this meter's block edges k × 100 ms into it. The block
        // that straddles the start is not one of the standard's, and is left out.
        let pad = (BLOCK - k * HOP) % BLOCK;
        let mut pl = vec![0.0f32; pad];
        let mut pr = vec![0.0f32; pad];
        pl.extend_from_slice(l);
        pr.extend_from_slice(r);
        let mut m = LufsMeter::new(FS);
        for (j, (cl, cr)) in pl
            .chunks_exact(BLOCK)
            .zip(pr.chunks_exact(BLOCK))
            .enumerate()
        {
            m.push_samples(cl, cr);
            if k == 0 || j > 0 {
                blocks.push(10f64.powf((f64::from(m.momentary()) + 0.691) / 10.0));
            }
        }
    }
    let absolute = 10f64.powf((-70.0 + 0.691) / 10.0); // -70 LUFS
    let gated: Vec<f64> = blocks.into_iter().filter(|&ms| ms > absolute).collect();
    if gated.is_empty() {
        return f32::NEG_INFINITY;
    }
    let relative = gated.iter().sum::<f64>() / gated.len() as f64 * 0.1; // 10 LU under
    let kept: Vec<f64> = gated.into_iter().filter(|&ms| ms > relative).collect();
    (-0.691 + 10.0 * (kept.iter().sum::<f64>() / kept.len() as f64).log10()) as f32
}

/// True peak in dBTP: the signal oversampled four times by a windowed sinc, after ITU-R BS.1770-4
/// Annex 2. At sonido d4b5816, `LufsMeter::true_peak_dbtp` draws straight lines between samples,
/// which never rise above the samples, so it reads the sample peak.
fn true_peak_db(l: &[f32], r: &[f32]) -> f32 {
    use core::f64::consts::PI;
    const SIDE: usize = 12; // taps each side of the point
    let phases: Vec<Vec<f64>> = (1..4)
        .map(|p| {
            // Tap j weighs x[i + 1 + j - SIDE]; the point is i + p/4.
            let taps: Vec<f64> = (0..2 * SIDE)
                .map(|j| {
                    let d = p as f64 / 4.0 + (SIDE - 1) as f64 - j as f64;
                    (PI * d).sin() / (PI * d) * (0.5 + 0.5 * (PI * d / SIDE as f64).cos())
                })
                .collect();
            let sum: f64 = taps.iter().sum();
            taps.iter().map(|t| t / sum).collect()
        })
        .collect();
    let mut peak = 0.0f64;
    for x in [l, r] {
        for i in 0..x.len() {
            peak = peak.max(f64::from(x[i].abs()));
            if i + 1 < SIDE || i + SIDE >= x.len() {
                continue; // the first and last quarter millisecond: sample peak only
            }
            for taps in &phases {
                let y: f64 = taps
                    .iter()
                    .enumerate()
                    .map(|(j, t)| t * f64::from(x[i + 1 + j - SIDE]))
                    .sum();
                peak = peak.max(y.abs());
            }
        }
    }
    (20.0 * peak.log10()) as f32
}

/// The window each strike falls in.
fn window_of(strikes: &[Strike], windows: &[(&str, f32, f32)]) -> Vec<Option<usize>> {
    strikes
        .iter()
        .map(|s| {
            windows
                .iter()
                .position(|&(_, a, b)| s.at_s >= a && s.at_s < b)
        })
        .collect()
}

/// Level the windows: every strike in a window takes the window's gain, set so that the window,
/// dry, measures TARGET_LUFS. Each rung of the ladder is levelled whole, strikes and ringing
/// together; levelling each chord struck alone leaves the quicker rung louder than the rest.
fn calibrate(
    strikes: &[Strike],
    windows: &[(&str, f32, f32)],
    total_s: f32,
    sound: Sound,
) -> Vec<f32> {
    let window_of = window_of(strikes, windows);
    let mut gains = vec![1.0f32; strikes.len()];
    // A window's level follows its gain dB for dB; only the tail of the chord before it, damped
    // over 150 ms, couples one window to the next. So this settles in a few rounds.
    for _ in 0..10 {
        let (l, r) = render(strikes, &gains, total_s, sound);
        let errors: Vec<f32> = windows
            .iter()
            .map(|&(_, a, b)| TARGET_LUFS - window_lufs(&l, &r, a, b))
            .collect();
        if errors.iter().all(|e| e.abs() < 0.02) {
            break;
        }
        for (g, w) in gains.iter_mut().zip(&window_of) {
            if let Some(w) = *w {
                *g *= 10f32.powf(errors[w] / 20.0);
            }
        }
    }
    gains
}

fn reverb(l: &mut [f32], r: &mut [f32]) {
    let registry = EffectRegistry::new();
    let mut rev = registry.create("reverb", FS).expect("reverb");
    // Room 55 %, decay 45 %, damping 55 %, pre-delay 18 ms, mix 24 %, width 80 %.
    for (i, v) in [
        (0, 55.0),
        (1, 45.0),
        (2, 55.0),
        (3, 18.0),
        (4, 24.0),
        (5, 80.0),
    ] {
        rev.effect_set_param(i, v);
    }
    for i in 0..l.len() {
        let (a, b) = rev.process_stereo(l[i], r[i]);
        l[i] = a;
        r[i] = b;
    }
}

/// sonido's limiter, driven by `pre_gain_db`, with its threshold as the brickwall and its ceiling
/// at 0 dB (release and lookahead at their defaults). Its delay is removed, so the output lines up
/// with the input sample for sample.
fn limit(l: &[f32], r: &[f32], pre_gain_db: f32, brickwall_db: f32) -> (Vec<f32>, Vec<f32>) {
    let registry = EffectRegistry::new();
    let make = || {
        let mut lim = registry.create("limiter", FS).expect("limiter");
        lim.effect_set_param(0, brickwall_db);
        lim.effect_set_param(1, 0.0);
        lim.snap_params();
        lim
    };
    // The delay is measured with an impulse, not read from latency_samples(). At sonido d4b5816
    // the limiter delays by (buffer length - 1 - lookahead) samples: 239 at its 5 ms default,
    // where it reports 240, and the mirror image of the setting everywhere else.
    let delay = {
        let mut probe = make();
        (0..4096)
            .find(|&i| {
                let x = if i == 0 { 0.001 } else { 0.0 };
                probe.process_stereo(x, x).0 != 0.0
            })
            .expect("the limiter passes an impulse")
    };
    let mut lim = make();
    let g = 10f32.powf(pre_gain_db / 20.0);
    let n = l.len();
    let (mut ol, mut or) = (Vec::with_capacity(n), Vec::with_capacity(n));
    for i in 0..n + delay {
        let (a, b) = if i < n {
            (l[i] * g, r[i] * g)
        } else {
            (0.0, 0.0)
        };
        let (x, y) = lim.process_stereo(a, b);
        if i >= delay {
            ol.push(x);
            or.push(y);
        }
    }
    (ol, or)
}

struct Master {
    lufs: f32,
    true_peak: f32,
    pre_gain_db: f32,
    brickwall_db: f32,
    /// The loudest peak after the pre-gain, had nothing limited it.
    unlimited_peak_db: f32,
    most_reduction_db: f32,
    /// Shares of the sound (samples over -40 dBFS before limiting) reduced by over 1 and 3 dB.
    over_1_db: f32,
    over_3_db: f32,
}

/// Raise the mix to `target` LUFS integrated through the limiter, with the true peak at
/// TRUE_PEAK_MAX or below: the brickwall starts 0.5 dB under it and steps down if inter-sample
/// peaks still cross it.
fn master(l: &[f32], r: &[f32], target: f32) -> (Vec<f32>, Vec<f32>, Master) {
    let mut brickwall = TRUE_PEAK_MAX - 0.5;
    loop {
        let mut pre = target - lufs(l, r);
        let (mut ol, mut or) = limit(l, r, pre, brickwall);
        for _ in 0..60 {
            // Limiting gives back less than a dB per dB of pre-gain, so this closes from below.
            let err = target - lufs(&ol, &or);
            if err.abs() < 0.05 {
                break;
            }
            pre += err;
            (ol, or) = limit(l, r, pre, brickwall);
        }
        let true_peak = true_peak_db(&ol, &or);
        if true_peak > TRUE_PEAK_MAX && brickwall > TRUE_PEAK_MAX - 3.0 {
            brickwall -= 0.25;
            continue;
        }
        // The limiter's gain is linked across the channels, so the ratio of the louder channel
        // before and after is its gain reduction.
        let g = 10f32.powf(pre / 20.0);
        let (mut peak, mut most, mut heard, mut over1, mut over3) =
            (0.0f32, 0.0f32, 0u32, 0u32, 0u32);
        for i in 0..l.len() {
            let x = l[i].abs().max(r[i].abs()) * g;
            let y = ol[i].abs().max(or[i].abs());
            peak = peak.max(x);
            if x > 0.01 && y > 0.0 {
                heard += 1;
                let reduction = 20.0 * (x / y).log10();
                most = most.max(reduction);
                over1 += u32::from(reduction > 1.0);
                over3 += u32::from(reduction > 3.0);
            }
        }
        let master = Master {
            lufs: lufs(&ol, &or),
            true_peak,
            pre_gain_db: pre,
            brickwall_db: brickwall,
            unlimited_peak_db: 20.0 * peak.log10(),
            most_reduction_db: most,
            over_1_db: over1 as f32 / heard.max(1) as f32,
            over_3_db: over3 as f32 / heard.max(1) as f32,
        };
        return (ol, or, master);
    }
}

fn write_wav(path: &str, l: &[f32], r: &[f32]) {
    let n = l.len() as u32;
    let data_len = n * 4;
    let mut b: Vec<u8> = Vec::with_capacity(44 + data_len as usize);
    b.extend_from_slice(b"RIFF");
    b.extend_from_slice(&(36 + data_len).to_le_bytes());
    b.extend_from_slice(b"WAVEfmt ");
    b.extend_from_slice(&16u32.to_le_bytes());
    b.extend_from_slice(&1u16.to_le_bytes()); // PCM
    b.extend_from_slice(&2u16.to_le_bytes()); // stereo
    b.extend_from_slice(&48_000u32.to_le_bytes());
    b.extend_from_slice(&(48_000u32 * 4).to_le_bytes());
    b.extend_from_slice(&4u16.to_le_bytes());
    b.extend_from_slice(&16u16.to_le_bytes());
    b.extend_from_slice(b"data");
    b.extend_from_slice(&data_len.to_le_bytes());
    for i in 0..l.len() {
        for s in [l[i], r[i]] {
            let v = (s.clamp(-1.0, 1.0) * 32767.0).round() as i16;
            b.extend_from_slice(&v.to_le_bytes());
        }
    }
    std::fs::write(path, b).expect("write wav");
}

fn window_lufs(l: &[f32], r: &[f32], from_s: f32, to_s: f32) -> f32 {
    let (a, b) = ((from_s * FS) as usize, ((to_s * FS) as usize).min(l.len()));
    lufs(&l[a..b], &r[a..b])
}

fn piece(
    name: &str,
    strikes: Vec<Strike>,
    total_s: f32,
    windows: &[(&str, f32, f32)],
    target: f32,
    sound: Sound,
) -> bool {
    // Level the windows dry, then again as heard: the room and the limiter move them apart, the
    // limiter more the harder it works, so each round corrects every window's gain by how far it
    // lands from the windows' mean after the room and the master.
    let mut gains = calibrate(&strikes, windows, total_s, sound);
    let window_of = window_of(&strikes, windows);
    let mut round = 1;
    let (l, r, m, dry, heard, level) = loop {
        let (mut l, mut r) = render(&strikes, &gains, total_s, sound);
        let dry: Vec<f32> = windows
            .iter()
            .map(|&(_, a, b)| window_lufs(&l, &r, a, b))
            .collect();
        reverb(&mut l, &mut r);
        let (l, r, m) = master(&l, &r, target);
        let heard: Vec<f32> = windows
            .iter()
            .map(|&(_, a, b)| window_lufs(&l, &r, a, b))
            .collect();
        let mean = heard.iter().sum::<f32>() / heard.len() as f32;
        let level = heard.iter().all(|h| (h - mean).abs() < 0.1);
        if level || round == 30 {
            break (l, r, m, dry, heard, level);
        }
        for (g, w) in gains.iter_mut().zip(&window_of) {
            if let Some(w) = *w {
                *g *= 10f32.powf((mean - heard[w]) / 20.0);
            }
        }
        round += 1;
    };
    write_wav(name, &l, &r);
    println!(
        "{name}: {total_s:.1} s, {:.1} LUFS integrated, true peak {:.1} dBTP",
        m.lufs, m.true_peak
    );
    let spread = heard.iter().cloned().fold(f32::MIN, f32::max)
        - heard.iter().cloned().fold(f32::MAX, f32::min);
    println!("    windows level as heard to within {spread:.2} dB, after {round} rounds");
    println!(
        "    limiter: {:+.1} dB of pre-gain into a {:.2} dBFS brickwall. Unlimited, the loudest \
         peak would be {:+.1} dBFS. Most reduction {:.1} dB; {:.0}% of the sound reduced by \
         over 1 dB, {:.0}% by over 3 dB.",
        m.pre_gain_db,
        m.brickwall_db,
        m.unlimited_peak_db,
        m.most_reduction_db,
        100.0 * m.over_1_db,
        100.0 * m.over_3_db
    );
    println!(
        "    {:<40} {:>10} {:>10}",
        "LUFS, window by window", "dry", "mastered"
    );
    for (((w, _, _), d), h) in windows.iter().zip(dry).zip(heard) {
        println!("    {w:<40} {d:>10.1} {h:>10.1}");
    }
    let on_target = (m.lufs - target).abs() < 0.1;
    if !(level && on_target) {
        println!(
            "    NOT LEVEL: after {round} rounds the windows are {spread:.2} dB apart and the whole \
             measures {:.1} LUFS, not {target:.1}. The limiter is working so hard that a window's \
             level no longer follows its gain. This recording does not hold the ladder's \
             loudness; a lower MASTER_LUFS may.",
            m.lufs
        );
    }
    level && on_target
}

/// The voice named by the third argument: none for the sketch's own vibraphone, or a factory
/// patch's name in any case, with spaces, hyphens or underscores ("iron-bell"). Returns the voice,
/// the suffix for the file names, and the name for the printout.
fn choose(name: Option<&str>) -> (Sound, String, String) {
    let Some(name) = name else {
        return (Sound::Vibraphone, String::new(), "vibraphone".into());
    };
    #[cfg(feature = "engines")]
    {
        use sonido_synth::FACTORY_PATCHES;
        let key = |s: &str| s.to_lowercase().replace(['-', '_'], " ");
        if let Some(p) = FACTORY_PATCHES.iter().find(|p| key(p.name) == key(name)) {
            println!(
                "voice: {}, sonido's {} factory patch; the chord bell at home as always",
                p.name,
                p.engine.label()
            );
            return (
                Sound::Patch(*p),
                format!("-{}", key(p.name).replace(' ', "-")),
                key(p.name),
            );
        }
        let names: Vec<&str> = FACTORY_PATCHES.iter().map(|p| p.name).collect();
        eprintln!(
            "No factory patch is called {name:?}. There are: {}.",
            names.join(", ")
        );
        std::process::exit(2);
    }
    #[cfg(not(feature = "engines"))]
    {
        eprintln!(
            "A VOICE ({name:?}) needs the engines feature and a sonido that has them: see \
             \"Trying sonido's newer voices\" in README.md."
        );
        std::process::exit(2);
    }
}

fn v(midis: &[f32]) -> Vec<(f32, Timbre)> {
    midis.iter().map(|&m| (m, Timbre::Vibraphone)).collect()
}

fn main() {
    let out = std::env::args().nth(1).unwrap_or_else(|| ".".into());
    let target: f32 = std::env::args()
        .nth(2)
        .map(|s| s.parse().expect("MASTER_LUFS is a number, such as -11"))
        .unwrap_or(MASTER_LUFS);
    let (sound, suffix, voice) = choose(std::env::args().nth(3).as_deref());
    // MIDI: G2 43, B3 59, D4 62, F4 65, Ab4 68, C3 48, C4 60, E4 64, G4 67, A2 45, D3 50, A3 57.
    let g = v(&[43.0, 59.0, 62.0]);
    let g7 = v(&[43.0, 59.0, 62.0, 65.0]);
    let g7b9 = v(&[43.0, 59.0, 62.0, 65.0, 68.0]);
    let g7b9_high = v(&[43.0, 59.0, 62.0, 65.0, 80.0]); // the flat ninth an octave up
    let mut home = v(&[48.0, 60.0, 64.0, 67.0]);
    home.push((60.0, Timbre::ChordBell));

    let mut s = Vec::new();
    let mut t = 0.3;
    for (notes, label) in [(&g, "V"), (&g7, "V7"), (&g7b9, "V7b9")] {
        for _ in 0..2 {
            s.push(Strike {
                at_s: t,
                notes: notes.clone(),
                label,
                velocity: 0.8,
            });
            t += 1.6;
        }
    }
    for _ in 0..4 {
        s.push(Strike {
            at_s: t,
            notes: g7b9_high.clone(),
            label: "V7b9 quicker, higher",
            velocity: 0.85,
        });
        t += 0.8;
    }
    t += 0.6; // the breath before the touch
    s.push(Strike {
        at_s: t,
        notes: home.clone(),
        label: "I",
        velocity: 0.75,
    });
    let home_at = t;
    let home_label = format!("home: I, {voice} and chord bell");
    let ladder_level = piece(
        &format!("{out}/ring-and-resolve{suffix}.wav"),
        s,
        home_at + 6.5,
        &[
            ("rung 1: V, the triad", 0.3, 3.5),
            ("rung 2: V7, the tritone B-F", 3.5, 6.7),
            ("rung 3: V7b9, two tritones", 6.7, 9.9),
            ("rung 4: quicker, flat ninth an octave up", 9.9, 13.1),
            (home_label.as_str(), home_at, home_at + 3.2),
        ],
        target,
        sound,
    );

    let am = v(&[45.0, 60.0, 64.0]);
    let dm = v(&[50.0, 57.0, 62.0, 65.0]);
    let mut s = Vec::new();
    s.push(Strike {
        at_s: 0.3,
        notes: g7.clone(),
        label: "V7",
        velocity: 0.8,
    });
    s.push(Strike {
        at_s: 1.9,
        notes: g7.clone(),
        label: "V7",
        velocity: 0.8,
    });
    s.push(Strike {
        at_s: 3.5,
        notes: am,
        label: "vi (snooze)",
        velocity: 0.7,
    });
    let walk = 7.5; // the snooze, compressed to four seconds
    s.push(Strike {
        at_s: walk,
        notes: dm,
        label: "ii",
        velocity: 0.75,
    });
    s.push(Strike {
        at_s: walk + 1.3,
        notes: g7.clone(),
        label: "V7",
        velocity: 0.75,
    });
    s.push(Strike {
        at_s: walk + 2.6,
        notes: home,
        label: "I",
        velocity: 0.75,
    });
    let snooze_level = piece(
        &format!("{out}/snooze-and-walk-home{suffix}.wav"),
        s,
        walk + 2.6 + 6.5,
        &[
            ("V7, hanging", 0.3, 3.5),
            ("vi, the snooze (deceptive cadence)", 3.5, 7.5),
            ("ii, the walk home begins", walk, walk + 1.3),
            ("V7", walk + 1.3, walk + 2.6),
            ("I, home", walk + 2.6, walk + 5.8),
        ],
        target,
        sound,
    );
    if !(ladder_level && snooze_level) {
        std::process::exit(1);
    }
}
