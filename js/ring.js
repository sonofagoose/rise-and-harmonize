(function (root) {
  'use strict';

  // The ring: the alarm as it happens in the page. It arms, rings, listens to touches, walks home,
  // snoozes and stops. What it plays is `js/alarm.js`; how it sounds is `js/synth.js`.
  //
  // Strikes go onto the audio clock well ahead of time, so the ring keeps time even when the
  // page's timers are slowed. A touch cancels the strikes not yet sounded and puts the ladder back
  // where it was.

  const RH = root.RiseAndHarmonize;
  if (!RH) return;

  const LOOKAHEAD_SEC = 30;
  const TICK_MS = 120;
  const DRONE_LEAD_SEC = 45; // the drone fades in this long before the ring (a guess)
  const DRONE_LEVEL = 0.03;
  const DAMP_SEC = 0.15; // a new chord damps the old one, as a damper pedal
  const RELEASE_SEC = 0.9; // a strike lets go over this once the next one sounds
  const DEFAULT_SNOOZE_SEC = 300; // a guess, for naps; ?snooze=SECONDS sets another

  function* ringStrikes(standIndex, options) {
    const opts = options || {};
    if (opts.withLeadIn) yield* RH.leadIn(opts.trims);
    yield* RH.hang(standIndex, { fromRung: opts.fromRung || 0, trims: opts.trims });
  }

  function strikeVelocity(strike) {
    return RH.dbToGain(strike.levelDb + strike.trimDb);
  }

  function pathEntry(strike) {
    return { symbol: strike.symbol, roman: strike.roman, voicing: strike.voicing };
  }

  function createRing(options) {
    const synth = options.synth;
    const dial = options.dial;
    const onChange = options.onChange || function () {};

    let state = 'idle'; // idle | armed | ringing | snoozed
    let snoozes = 0;
    let standIndex = 0;
    let factory = null; // makes the current stand's strikes afresh
    let strikes = null;
    let position = 0; // strikes taken from `strikes`, all of them scheduled
    let nextAt = 0; // audio-clock time of the next strike
    let pending = []; // { index, at, handle, strike }, in time order
    let ringCtxTime = 0;
    let ringAtMs = 0;
    let shownStrike = null;
    let heldFaceUntil = 0; // while a chord touched off the walk sounds, the face shows it
    let path = [];
    let drone = null;
    let ticker = null;
    let wakeLock = null;
    let snoozeSec = DEFAULT_SNOOZE_SEC;
    let lastMove = null;
    let lastEvent = null;
    let faceTimer = null;

    function now() {
      return synth.currentTime();
    }

    function snapshot() {
      const stand = RH.WALK[standIndex];
      return {
        state,
        snoozes,
        standIndex,
        stand: stand.symbol,
        next: RH.nextStep(standIndex).symbol,
        nextChordId: RH.nextStep(standIndex).chordId,
        ringAtMs,
        snoozeSec,
        sounding: shownStrike
          ? {
              key: shownStrike.key,
              stage: shownStrike.stage,
              symbol: shownStrike.symbol,
              roman: shownStrike.roman,
              notes: shownStrike.notes ? shownStrike.notes.slice() : [],
              relation: shownStrike.relation || '',
              levelDb: shownStrike.levelDb,
            }
          : null,
        lastMove,
        lastEvent,
        wakeLock: Boolean(wakeLock),
      };
    }

    function notify() {
      onChange(snapshot());
    }

    // ---- the schedule

    function useStrikes(makeStrikes) {
      factory = makeStrikes;
      strikes = factory();
      position = 0;
    }

    function topUp(horizon) {
      while (strikes && nextAt < horizon) {
        const strike = strikes.next().value;
        const handle = synth.playChord(strike.voicing, {
          when: nextAt,
          velocity: strikeVelocity(strike),
          durationSec: strike.gapSec + 0.05,
          releaseSec: RELEASE_SEC,
          crossfadePrevious: false,
        });
        pending.push({ index: position, at: nextAt, handle, strike });
        position += 1;
        nextAt += strike.gapSec;
      }
      const t = now();
      pending = pending.filter((p) => p.at + p.strike.gapSec + RELEASE_SEC + 1 > t);
    }

    // Strikes not yet begun never sound, and the ladder is put back to the first of them; strikes
    // sounding are damped.
    function silenceFrom(t, dampSec) {
      let firstUnplayed = null;
      for (const p of pending) {
        if (p.at > t) {
          if (firstUnplayed === null) firstUnplayed = p.index;
          p.handle.fadeOutNow(0.02);
        } else {
          p.handle.fadeOutNow(dampSec);
        }
      }
      pending = [];
      if (factory && firstUnplayed !== null) {
        strikes = factory();
        for (let i = 0; i < firstUnplayed; i++) strikes.next();
        position = firstUnplayed;
      }
    }

    function soundingAt(t) {
      let found = null;
      for (const p of pending) {
        if (p.at <= t + 0.001) found = p.strike;
      }
      return found || shownStrike;
    }

    // ---- the face

    function showChord(chordId, voicing) {
      const chord = RH.getChord(chordId);
      dial.setActiveChord(chordId);
      dial.showChordPolygon(RH.midiToPolygonPlaces(voicing), {
        rootPlace: chord ? chord.rootPlace : undefined,
        accentColor: chord ? chord.fillLit : undefined,
        outsideKey: false,
      });
    }

    function followSound(t) {
      if (t < heldFaceUntil) return;
      const strike = soundingAt(t);
      if (!strike || strike === shownStrike) return;
      shownStrike = strike;
      showChord(strike.chordId, strike.voicing);
      notify();
    }

    // ---- wake lock: the screen stays on while the alarm is set, where the browser allows it

    async function requestWakeLock() {
      try {
        if (!wakeLock && typeof navigator !== 'undefined' && navigator.wakeLock) {
          wakeLock = await navigator.wakeLock.request('screen');
          wakeLock.addEventListener('release', () => {
            wakeLock = null;
          });
        }
      } catch (_) {
        wakeLock = null;
      }
    }

    function releaseWakeLock() {
      if (wakeLock) {
        wakeLock.release().catch(() => {});
        wakeLock = null;
      }
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible' && state !== 'idle') requestWakeLock();
      });
    }

    // ---- the clock

    function tick() {
      const t = now();
      if (state === 'armed' || state === 'snoozed') {
        if (t >= ringCtxTime - 0.02) {
          enterRinging();
        } else if (Date.now() >= ringAtMs + 1500 && t < ringCtxTime - 1) {
          // The wall clock says it is time, and the audio clock has not got there: it stalled
          // while the page slept. Ring from now.
          silenceFrom(t, 0.05);
          useStrikes(factory);
          nextAt = t + 0.05;
          ringCtxTime = nextAt;
          enterRinging();
        }
      }
      if (state !== 'idle') topUp(t + LOOKAHEAD_SEC);
      if (state === 'ringing') followSound(t);
    }

    function startTicker() {
      if (!ticker) ticker = setInterval(tick, TICK_MS);
    }

    function stopTicker() {
      if (ticker) clearInterval(ticker);
      ticker = null;
    }

    // ---- the states

    // Put the next ring on the clock, `delaySec` from now.
    function prepareRing(delaySec, opts) {
      const o = opts || {};
      const t = now();
      const delay = Math.max(0, delaySec);
      ringCtxTime = t + delay + 0.05;
      ringAtMs = Date.now() + delay * 1000;
      standIndex = RH.standForSnoozes(snoozes);
      path = [];
      shownStrike = null;
      const index = standIndex;
      const withLeadIn = snoozes === 0;
      useStrikes(() => ringStrikes(index, { withLeadIn }));
      nextAt = ringCtxTime;
      topUp(ringCtxTime + LOOKAHEAD_SEC);
      if (o.drone && delay >= DRONE_LEAD_SEC + 5) {
        drone = synth.startDrone([48, 55], {
          when: ringCtxTime - DRONE_LEAD_SEC,
          fadeInSec: DRONE_LEAD_SEC,
          level: DRONE_LEVEL,
        });
        drone.stop(2.0, ringCtxTime + 0.3); // it gives way to the phrase
      }
      startTicker();
      requestWakeLock();
      if (delay === 0) {
        enterRinging();
      } else {
        state = o.snoozed ? 'snoozed' : 'armed';
        notify();
      }
    }

    function enterRinging() {
      state = 'ringing';
      lastEvent = 'ringing';
      dial.setTouched(null);
      dial.setAlarmMode(true);
      dial.setGlow(RH.nextStep(standIndex).chordId);
      followSound(now());
      notify();
    }

    function finish(reason) {
      state = 'idle';
      lastEvent = reason;
      snoozes = 0;
      factory = null;
      strikes = null;
      pending = [];
      shownStrike = null;
      if (drone) {
        drone.stop(1.2);
        drone = null;
      }
      stopTicker();
      releaseWakeLock();
      dial.setAlarmMode(false);
      dial.setGlow(null);
      notify();
    }

    // Arm from rest: ring in `delaySec` (0 rings now).
    function arm(delaySec) {
      if (state !== 'idle') stop();
      snoozes = 0;
      lastMove = null;
      if (faceTimer) clearTimeout(faceTimer);
      dial.setTouched(null);
      prepareRing(delaySec, { drone: true });
    }

    function resolve(sounding) {
      const t = now();
      silenceFrom(t, DAMP_SEC);
      const from = sounding && sounding.key !== 'leadIn' ? sounding : null;
      const landing = RH.homeVoicingFrom(from ? from.voicing : RH.VOICINGS.V);
      const levelDb = from ? from.levelDb : RH.LEVELS.rungDb;
      synth.playChord(landing, {
        velocity: RH.dbToGain(levelDb),
        durationSec: 3.5,
        releaseSec: 3.0,
        crossfadePrevious: false,
      });
      path.push({ symbol: RH.HOME.symbol, roman: RH.HOME.roman, voicing: landing });
      lastMove = RH.describeResolution(path);
      finish('resolved');
      showChord(RH.HOME.chordId, landing);
      dial.setTouched(RH.HOME.chordId);
      if (faceTimer) clearTimeout(faceTimer);
      faceTimer = setTimeout(() => dial.setActiveChord(null), 3500);
    }

    function walkTo(index) {
      const t = now();
      silenceFrom(t, DAMP_SEC);
      standIndex = index;
      // On the walk the dominant arrives as V7, and its ladder goes on from there.
      useStrikes(() => ringStrikes(index, { fromRung: index === 0 ? 1 : 0 }));
      nextAt = t + 0.02;
      shownStrike = null;
      heldFaceUntil = 0;
      topUp(t + LOOKAHEAD_SEC);
      dial.setGlow(RH.nextStep(index).chordId);
      followSound(nextAt);
      notify();
    }

    function offWalk(chordId, sounding) {
      const chord = RH.getChord(chordId);
      if (!chord) return;
      const t = now();
      silenceFrom(t, DAMP_SEC);
      const levelDb = sounding ? sounding.levelDb : RH.LEVELS.rungDb;
      const back = RH.TIMING.returnAfterTouchSec;
      synth.playChord(chord.midi, {
        velocity: RH.dbToGain(levelDb),
        durationSec: back,
        releaseSec: 1.0,
        crossfadePrevious: false,
      });
      heldFaceUntil = t + back;
      shownStrike = null;
      showChord(chordId, chord.midi);
      nextAt = t + back; // then the stand returns, its ladder where it was
      topUp(t + LOOKAHEAD_SEC);
      notify();
    }

    // A touch while it rings. The next chord on the walk moves it (home resolves it); any other
    // chord is heard, and then the stand returns. Nothing is a mistake.
    function touch(chordId) {
      if (state !== 'ringing') return false;
      const t = now();
      const sounding = soundingAt(t);
      const step = RH.nextStep(standIndex);
      if (chordId === step.chordId) {
        const from = sounding && sounding.key !== 'leadIn' ? sounding : null;
        path.push(pathEntry(from || RH.LADDER[0]));
        if (step === RH.HOME) resolve(from);
        else walkTo(standIndex - 1);
      } else {
        offWalk(chordId, sounding);
      }
      return true;
    }

    // Snooze: it lands, but not at home, and the next ring stands one fifth further out.
    function snooze() {
      if (state !== 'ringing') return;
      const t = now();
      const sounding = soundingAt(t);
      const from = sounding && sounding.key !== 'leadIn' ? sounding : RH.LADDER[0];
      const levelDb = sounding ? sounding.levelDb : RH.LEVELS.rungDb;
      silenceFrom(t, DAMP_SEC);
      const landing = RH.snoozeLanding(standIndex);
      synth.playChord(landing.voicing, {
        velocity: RH.dbToGain(levelDb),
        durationSec: 2.5,
        releaseSec: 2.5,
        crossfadePrevious: false,
      });
      lastMove = RH.describeSnooze(pathEntry(from), landing);
      lastEvent = 'snoozed';
      snoozes += 1;
      dial.setAlarmMode(false);
      dial.setGlow(null);
      showChord(landing.chordId, landing.voicing);
      if (faceTimer) clearTimeout(faceTimer);
      faceTimer = setTimeout(() => {
        if (state === 'snoozed') dial.setActiveChord(null);
      }, 2500);
      prepareRing(snoozeSec, { snoozed: true, drone: false });
    }

    // The plain stop, from any state.
    function stop() {
      if (state === 'idle') return;
      silenceFrom(now(), 1.2);
      synth.stopAll(1.2);
      if (faceTimer) clearTimeout(faceTimer);
      dial.clearVisuals();
      dial.setTouched(null);
      finish('stopped');
    }

    function setSnoozeSeconds(seconds) {
      if (Number.isFinite(seconds) && seconds > 0) snoozeSec = seconds;
    }

    return {
      arm,
      touch,
      snooze,
      stop,
      setSnoozeSeconds,
      snapshot,
      isRinging: () => state === 'ringing',
      isIdle: () => state === 'idle',
    };
  }

  // Render the first ring offline, as it would sound with nobody touching it, and say where each
  // stage of the ladder lies in it. For measuring, not for the page.
  async function renderRingOffline(options) {
    const opts = options || {};
    const seconds = opts.seconds || 70;
    const sampleRate = opts.sampleRate || 48000;
    const ctx = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate);
    const synth = RH.createSynth({ context: ctx });
    const gen = ringStrikes(0, { withLeadIn: true, trims: opts.trims });
    const windows = [];
    let t = 0.05;
    while (t < seconds - 1) {
      const strike = gen.next().value;
      synth.playChord(strike.voicing, {
        when: t,
        velocity: strikeVelocity(strike),
        durationSec: strike.gapSec + 0.05,
        releaseSec: RELEASE_SEC,
        crossfadePrevious: false,
      });
      const last = windows[windows.length - 1];
      if (!last || last.stage !== strike.stage) {
        if (last) last.end = t;
        windows.push({ stage: strike.stage, symbol: strike.symbol, start: t, end: null });
      }
      t += strike.gapSec;
    }
    windows[windows.length - 1].end = Math.min(t, seconds);
    const buffer = await ctx.startRendering();
    return { buffer, windows };
  }

  // Meter each stage of the rendered ring (needs `js/loudness.js` loaded).
  async function measureRing(options) {
    const { buffer, windows } = await renderRingOffline(options);
    const sr = buffer.sampleRate;
    const channels = [buffer.getChannelData(0), buffer.getChannelData(1)];
    const power = RH.weightedPower(channels, sr);
    const rows = windows.map((w) => ({
      stage: w.stage,
      symbol: w.symbol,
      start: Number(w.start.toFixed(2)),
      end: Number(w.end.toFixed(2)),
      lufs: RH.gatedLoudness(power, sr, Math.round(w.start * sr), Math.round(w.end * sr)),
    }));
    return {
      sampleRate: sr,
      rows,
      integrated: RH.gatedLoudness(power, sr),
      peakDb: RH.samplePeakDb(channels),
    };
  }

  // Find trims that bring the lead-in and the four rungs to one loudness, starting from the ones
  // in use. The triad is the reference and keeps its trim.
  async function levelRungs(rounds) {
    const keys = ['leadIn', 'triad', 'seventh', 'flatNinth', 'quicker'];
    const trims = Object.assign({}, RH.RUNG_TRIM_DB);
    let result = null;
    for (let round = 0; round < (rounds || 4); round++) {
      result = await measureRing({ seconds: 36, trims });
      const lufs = {};
      for (const row of result.rows) if (keys.includes(row.stage)) lufs[row.stage] = row.lufs;
      for (const k of keys) trims[k] = Number((trims[k] + (lufs.triad - lufs[k])).toFixed(2));
    }
    const final = await measureRing({ seconds: 36, trims });
    const levels = final.rows.filter((r) => keys.includes(r.stage)).map((r) => r.lufs);
    return { trims, spreadDb: Math.max(...levels) - Math.min(...levels), rows: final.rows };
  }

  root.RiseAndHarmonize = Object.assign(root.RiseAndHarmonize || {}, {
    createRing,
    renderRingOffline,
    measureRing,
    levelRungs,
  });
})(typeof globalThis !== 'undefined' ? globalThis : window);
