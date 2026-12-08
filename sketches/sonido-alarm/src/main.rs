//! The alarm's core gesture, rendered with sonido. A sketch, not the product: nobody has heard it
//! yet. Equal temperament, A4 = 440 Hz.
//!
//!   cargo run --release --manifest-path sketches/sonido-alarm/Cargo.toml -- OUT_DIR
//!
//! writes two files to OUT_DIR:
//!   ring-and-resolve.wav     the ladder of pull on G (triad, seventh, flat ninth, then quicker and
//!                            higher), a breath where the touch would be, then home
//!   snooze-and-walk-home.wav G7, snooze as the deceptive cadence (V to vi), then the walk home ii-V-I
//!
//! Every chord is calibrated with sonido's loudness meter to one loudness (TARGET_LUFS, dry), so
//! the ladder escalates in harmony and rhythm and not in level: "it gets more dominant before it
//! gets louder" (DESIGN.md). Home lands as a vibraphone chord plus sonido's chord bell, whose
//! partials are C, E and G. The voices are sonido's modal vibraphone; the room is sonido's reverb.

use sonido_analysis::LufsMeter;
use sonido_registry::EffectRegistry;
use sonido_synth::modal::{presets, Mallet, ModalBank};

const FS: f32 = 48_000.0;
const TARGET_LUFS: f32 = -20.0; // every chord, dry, before the reverb and the master gain
const MASTER_LUFS: f32 = -16.0; // the whole file

fn hz(midi: f32) -> f32 {
    440.0 * 2f32.powf((midi - 69.0) / 12.0)
}

#[derive(Clone, Copy, PartialEq)]
enum Timbre {
    Vibraphone,
    ChordBell, // root = the note given; third major
}

struct Voice {
    bank: ModalBank<2>,
    mallet: Mallet,
    gain: f32,
    pan: f32,       // -1 left .. 1 right
    damp_from: Option<usize>,
    started: usize,
}

struct Strike {
    at_s: f32,
    notes: Vec<(f32, Timbre)>, // midi, timbre
    label: &'static str,
    velocity: f32,
}

fn make_voice(midi: f32, timbre: Timbre, velocity: f32, gain: f32, pan: f32, started: usize) -> Voice {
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
    let hardness = if timbre == Timbre::ChordBell { 0.25 } else { 0.35 };
    mallet.strike(velocity, hardness);
    Voice { bank, mallet, gain, pan, damp_from: None, started }
}

/// Render strikes dry, in stereo. A new chord damps the previous one over 150 ms (a damper pedal);
/// a repeated strike of the same chord lets it ring.
fn render(strikes: &[Strike], gains: &[f32], total_s: f32) -> (Vec<f32>, Vec<f32>) {
    let n = (total_s * FS) as usize;
    let (mut l, mut r) = (vec![0.0f32; n], vec![0.0f32; n]);
    let mut voices: Vec<Voice> = Vec::new();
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
            }
            let count = s.notes.len() as f32;
            for (k, &(midi, timbre)) in s.notes.iter().enumerate() {
                let pan = if count > 1.0 { -0.5 + k as f32 / (count - 1.0) } else { 0.0 };
                voices.push(make_voice(midi, timbre, s.velocity, gains[next], pan * 0.6, i));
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
        voices.retain(|v| match v.damp_from {
            Some(d) => i < d + damp_len,
            None => i < v.started + (14.0 * FS) as usize,
        });
        l[i] = sl;
        r[i] = sr;
    }
    (l, r)
}

fn lufs(l: &[f32], r: &[f32]) -> f32 {
    let mut m = LufsMeter::new(FS);
    m.push_samples(l, r);
    m.integrated()
}

/// Calibrate each strike's gain so its chord, struck alone and dry, measures TARGET_LUFS over 1.6 s.
fn calibrate(strikes: &[Strike]) -> Vec<f32> {
    strikes
        .iter()
        .map(|s| {
            let alone = [Strike { at_s: 0.0, notes: s.notes.clone(), label: s.label, velocity: s.velocity }];
            let (l, r) = render(&alone, &[1.0], 1.6);
            let measured = lufs(&l, &r);
            10f32.powf((TARGET_LUFS - measured) / 20.0)
        })
        .collect()
}

fn reverb_and_master(l: &mut [f32], r: &mut [f32]) -> (f32, f32) {
    let registry = EffectRegistry::new();
    let mut rev = registry.create("reverb", FS).expect("reverb");
    // Room 55 %, decay 45 %, damping 55 %, pre-delay 18 ms, mix 24 %, width 80 %.
    for (i, v) in [(0, 55.0), (1, 45.0), (2, 55.0), (3, 18.0), (4, 24.0), (5, 80.0)] {
        rev.effect_set_param(i, v);
    }
    for i in 0..l.len() {
        let (a, b) = rev.process_stereo(l[i], r[i]);
        l[i] = a;
        r[i] = b;
    }
    let before = lufs(l, r);
    let g = 10f32.powf((MASTER_LUFS - before) / 20.0);
    for i in 0..l.len() {
        l[i] *= g;
        r[i] *= g;
    }
    let mut m = LufsMeter::new(FS);
    m.push_samples(l, r);
    (m.integrated(), m.true_peak_dbtp())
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

fn piece(name: &str, strikes: Vec<Strike>, total_s: f32, windows: &[(&str, f32, f32)]) {
    let gains = calibrate(&strikes);
    let (mut l, mut r) = render(&strikes, &gains, total_s);
    let dry_windows: Vec<(String, f32)> =
        windows.iter().map(|(w, a, b)| (w.to_string(), window_lufs(&l, &r, *a, *b))).collect();
    let (whole, tp) = reverb_and_master(&mut l, &mut r);
    write_wav(name, &l, &r);
    println!("{name}: {total_s:.1} s, {whole:.1} LUFS integrated, true peak {tp:.1} dBTP");
    for (w, v) in dry_windows {
        println!("    {w:<40} {v:6.1} LUFS (dry, before the reverb and master gain)");
    }
}

fn v(midis: &[f32]) -> Vec<(f32, Timbre)> {
    midis.iter().map(|&m| (m, Timbre::Vibraphone)).collect()
}

fn main() {
    let out = std::env::args().nth(1).unwrap_or_else(|| ".".into());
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
            s.push(Strike { at_s: t, notes: notes.clone(), label, velocity: 0.8 });
            t += 1.6;
        }
    }
    for _ in 0..4 {
        s.push(Strike { at_s: t, notes: g7b9_high.clone(), label: "V7b9 quicker, higher", velocity: 0.85 });
        t += 0.8;
    }
    t += 0.6; // the breath before the touch
    s.push(Strike { at_s: t, notes: home.clone(), label: "I", velocity: 0.75 });
    let home_at = t;
    piece(
        &format!("{out}/ring-and-resolve.wav"),
        s,
        home_at + 6.5,
        &[
            ("rung 1: V, the triad", 0.3, 3.5),
            ("rung 2: V7, the tritone B-F", 3.5, 6.7),
            ("rung 3: V7b9, two tritones", 6.7, 9.9),
            ("rung 4: quicker, flat ninth an octave up", 9.9, 13.1),
            ("home: I, vibraphone and chord bell", home_at, home_at + 3.2),
        ],
    );

    let am = v(&[45.0, 60.0, 64.0]);
    let dm = v(&[50.0, 57.0, 62.0, 65.0]);
    let mut s = Vec::new();
    s.push(Strike { at_s: 0.3, notes: g7.clone(), label: "V7", velocity: 0.8 });
    s.push(Strike { at_s: 1.9, notes: g7.clone(), label: "V7", velocity: 0.8 });
    s.push(Strike { at_s: 3.5, notes: am, label: "vi (snooze)", velocity: 0.7 });
    let walk = 7.5; // the snooze, compressed to four seconds
    s.push(Strike { at_s: walk, notes: dm, label: "ii", velocity: 0.75 });
    s.push(Strike { at_s: walk + 1.3, notes: g7.clone(), label: "V7", velocity: 0.75 });
    s.push(Strike { at_s: walk + 2.6, notes: home, label: "I", velocity: 0.75 });
    piece(
        &format!("{out}/snooze-and-walk-home.wav"),
        s,
        walk + 2.6 + 6.5,
        &[
            ("V7, hanging", 0.3, 3.5),
            ("vi, the snooze (deceptive cadence)", 3.5, 7.5),
            ("ii, the walk home begins", walk, walk + 1.3),
            ("V7", walk + 1.3, walk + 2.6),
            ("I, home", walk + 2.6, walk + 5.8),
        ],
    );
}
