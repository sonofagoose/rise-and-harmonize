(function (root) {
  'use strict';

  const RH = root.RiseAndHarmonize;
  if (!RH) return;

  const dialMount = document.getElementById('dial-mount');
  const pullCard = document.getElementById('pull-detail');
  const pullPrimary = document.getElementById('pull-primary');
  const pullSecondary = document.getElementById('pull-secondary');
  const controls = document.getElementById('ring-controls');

  if (!dialMount) return;

  const synth = RH.createSynth();
  const dial = RH.createDial(dialMount);

  const activePointers = new Map(); // pointerId -> { chordId, handle }
  const activeKeys = new Map(); // key -> { chordId, handle }
  let lastPlayedChordId = null;
  let pullDepth = 0; // 0 = hidden (default at rest), 1 = chord + notes, 2 = harmonic relation
  // What a tap on the centre tells: the chord last played, the chord the ring is sounding, or
  // what the last ring did (how it resolved, or how it snoozed).
  let pullSource = 'chord';
  let ringView = null; // the ring's latest snapshot
  let choosing = false; // the row of times to ring in is open

  const HOLD_TO_STOP_MS = 2000; // the plain stop: hold anywhere this long while it rings (a guess)
  const RING_IN_MINUTES = [0, 1, 5, 10, 20, 30, 45, 60, 90];

  function pullText() {
    if (pullSource === 'move' && ringView && ringView.lastMove) {
      return ringView.lastMove;
    }
    if (pullSource === 'sounding' && ringView && ringView.sounding) {
      const s = ringView.sounding;
      return { primary: `${s.symbol}  ·  ${s.notes.join('  ')}`, secondary: s.relation };
    }
    const chord = lastPlayedChordId === null ? null : RH.getChord(lastPlayedChordId);
    if (!chord) return null;
    return { primary: `${chord.name}  ·  ${chord.notes.join('  ')}`, secondary: chord.relation };
  }

  function renderPullDetail() {
    if (!pullCard || !pullPrimary || !pullSecondary) return;

    const text = pullDepth === 0 ? null : pullText();
    if (!text) {
      pullCard.classList.remove('pull-detail--visible');
      pullCard.setAttribute('aria-hidden', 'true');
      pullPrimary.textContent = '';
      pullSecondary.textContent = '';
      return;
    }

    pullPrimary.textContent = text.primary;
    pullSecondary.textContent = pullDepth >= 2 ? text.secondary : '';
    pullCard.classList.add('pull-detail--visible');
    pullCard.setAttribute('aria-hidden', 'false');
  }

  function triggerChord(chordId) {
    const chord = RH.getChord(chordId);
    if (!chord) return null;

    const polygonPlaces = RH.getPolygonPlacesForChord(chord);
    const velocity = chord.inKey ? 1.0 : 0.82;

    const handle = synth.playChord(chord.midi, {
      velocity,
      minHoldSec: 0.56,
      releaseSec: 1.25,
      crossfadePrevious: true,
    });

    lastPlayedChordId = chord.id;
    pullSource = 'chord';
    dial.setTouched(null);
    dial.setActiveChord(chord.id);
    dial.showChordPolygon(polygonPlaces, {
      rootPlace: chord.rootPlace,
      accentColor: chord.fillLit,
      outsideKey: !chord.inKey,
    });

    if (pullDepth > 0) {
      renderPullDetail();
    }

    return handle;
  }

  function releaseTrigger(entry) {
    if (!entry) return;
    entry.handle.release();
    if (activePointers.size === 0 && activeKeys.size === 0) {
      dial.setActiveChord(null);
    }
  }

  // ---- the ring

  const ring = RH.createRing({
    synth,
    dial,
    onChange(view) {
      const before = ringView;
      ringView = view;
      if (view.state === 'ringing') {
        pullSource = 'sounding';
      } else if (view.lastMove && (!before || before.lastMove !== view.lastMove)) {
        // What the ring did is told only when asked: the detail closes, and a tap opens it.
        pullSource = 'move';
        pullDepth = 0;
      }
      if (pullDepth > 0 || view.state !== 'ringing') renderPullDetail();
      renderControls();
    },
  });

  const params = new URLSearchParams(root.location ? root.location.search : '');
  const snoozeParam = Number(params.get('snooze'));
  if (Number.isFinite(snoozeParam) && snoozeParam > 0) ring.setSnoozeSeconds(snoozeParam);

  function clockTime(ms) {
    const d = new Date(ms);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function controlButton(label, action, extraClass) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `ring-button${extraClass ? ` ${extraClass}` : ''}`;
    b.textContent = label;
    b.dataset.action = action;
    return b;
  }

  function controlText(text) {
    const s = document.createElement('span');
    s.className = 'ring-text';
    s.textContent = text;
    return s;
  }

  // The quiet line under the dial: set the alarm, see when it rings, snooze, stop. It is drawn
  // again only when what it shows changes, so that a press is never lost to a redraw.
  let controlsKey = '';
  function renderControls() {
    if (!controls) return;
    const state = ringView ? ringView.state : 'idle';
    const key = `${state}|${choosing}|${ringView ? ringView.ringAtMs : 0}`;
    if (key === controlsKey) return;
    controlsKey = key;
    controls.textContent = '';
    controls.dataset.state = state;

    if (state === 'idle' && !choosing) {
      controls.append(controlButton('alarm', 'open'));
    } else if (state === 'idle') {
      controls.append(controlText('ring'));
      for (const m of RING_IN_MINUTES) {
        const b = controlButton(m === 0 ? 'now' : String(m), 'arm');
        b.dataset.minutes = String(m);
        b.setAttribute('aria-label', m === 0 ? 'ring now' : `ring in ${m} minutes`);
        controls.append(b);
      }
      controls.append(controlText('min'));
      controls.append(controlButton('close', 'close', 'ring-button--quiet'));
      const note = document.createElement('div');
      note.className = 'ring-note';
      note.textContent = 'keep this page open; it rings at the media volume';
      controls.append(note);
    } else if (state === 'armed') {
      controls.append(controlText(`rings at ${clockTime(ringView.ringAtMs)}`));
      controls.append(controlButton('cancel', 'stop', 'ring-button--quiet'));
    } else if (state === 'snoozed') {
      controls.append(controlText(`again at ${clockTime(ringView.ringAtMs)}`));
      controls.append(controlButton('stop', 'stop', 'ring-button--quiet'));
    } else if (state === 'ringing') {
      controls.append(controlButton('snooze', 'snooze'));
      controls.append(controlButton('stop', 'stop'));
    }
  }

  if (controls) {
    controls.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const action = button.dataset.action;
      if (action === 'open') {
        choosing = true;
        renderControls();
      } else if (action === 'close') {
        choosing = false;
        renderControls();
      } else if (action === 'arm') {
        choosing = false;
        synth.ensureReady().catch(() => {});
        ring.arm(Number(button.dataset.minutes) * 60);
      } else if (action === 'snooze') {
        ring.snooze();
      } else if (action === 'stop') {
        ring.stop();
      }
    });
  }

  // The plain stop: while it rings, hold anywhere for two seconds.
  let holdTimer = null;
  function clearHold() {
    if (holdTimer) clearTimeout(holdTimer);
    holdTimer = null;
  }
  root.addEventListener(
    'pointerdown',
    () => {
      clearHold();
      if (!ring.isRinging()) return;
      holdTimer = setTimeout(() => {
        holdTimer = null;
        if (ring.isRinging()) ring.stop();
      }, HOLD_TO_STOP_MS);
    },
    true
  );
  root.addEventListener('pointerup', clearHold, true);
  root.addEventListener('pointercancel', clearHold, true);

  // ---- touch and keys on the wheel

  // Bind pointer and keyboard interactions across all 36 chords on the full Circle of Fifths.
  for (const [chordId, wedgeEl] of dial.wedgeNodes.entries()) {
    wedgeEl.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (ring.isRinging()) {
        lastPlayedChordId = chordId;
        ring.touch(chordId);
        return;
      }
      if (wedgeEl.setPointerCapture) {
        try {
          wedgeEl.setPointerCapture(event.pointerId);
        } catch (_) {}
      }
      const handle = triggerChord(chordId);
      if (handle) {
        activePointers.set(event.pointerId, { chordId, handle });
      }
    });

    const onPointerEnd = (event) => {
      const entry = activePointers.get(event.pointerId);
      if (!entry) return;
      activePointers.delete(event.pointerId);
      releaseTrigger(entry);
    };

    wedgeEl.addEventListener('pointerup', onPointerEnd);
    wedgeEl.addEventListener('pointercancel', onPointerEnd);

    wedgeEl.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        if (ring.isRinging()) {
          ring.touch(chordId);
          return;
        }
        const keyId = `wedge-${chordId}`;
        const handle = triggerChord(chordId);
        if (handle) activeKeys.set(keyId, { chordId, handle });
      }
    });

    wedgeEl.addEventListener('keyup', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const keyId = `wedge-${chordId}`;
        const entry = activeKeys.get(keyId);
        if (!entry) return;
        activeKeys.delete(keyId);
        releaseTrigger(entry);
      }
    });
  }

  // Pull-only detail toggle on centre tap (silent at rest; nothing explained unless asked).
  function cyclePullDetail() {
    const available =
      lastPlayedChordId !== null ||
      (ringView && (ringView.lastMove || ringView.sounding));
    if (!available) return;
    pullDepth = (pullDepth + 1) % 3;
    renderPullDetail();
  }

  dial.centreHit.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    cyclePullDetail();
  });

  dial.centreHit.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      cyclePullDetail();
    }
  });

  // Quick desktop auditioning: keys 1–7 play the C major neighbourhood (F, C, G, Dm, Am, Em, B°).
  const KEY_TO_CHORD = {
    1: 'major-11', // F
    2: 'major-0',  // C (home)
    3: 'major-1',  // G
    4: 'minor-11', // Dm
    5: 'minor-0',  // Am
    6: 'minor-1',  // Em
    7: 'dim-0',    // B°
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === 'Escape') {
      if (!ring.isIdle()) {
        ring.stop();
        return;
      }
      pullDepth = 0;
      renderPullDetail();
      synth.stopAll(0.3);
      dial.clearVisuals();
      return;
    }
    if (Object.prototype.hasOwnProperty.call(KEY_TO_CHORD, event.key)) {
      const chordId = KEY_TO_CHORD[event.key];
      if (ring.isRinging()) {
        ring.touch(chordId);
        return;
      }
      const handle = triggerChord(chordId);
      if (handle) activeKeys.set(event.key, { chordId, handle });
    }
  });

  window.addEventListener('keyup', (event) => {
    const entry = activeKeys.get(event.key);
    if (!entry) return;
    activeKeys.delete(event.key);
    releaseTrigger(entry);
  });

  window.addEventListener('blur', () => {
    for (const entry of activePointers.values()) entry.handle.release(0.3, true);
    for (const entry of activeKeys.values()) entry.handle.release(0.3, true);
    activePointers.clear();
    activeKeys.clear();
    dial.setActiveChord(null);
  });

  renderControls();

  // Read-only diagnostics hook for automated browser verification.
  root.__RH_DEBUG__ = {
    getState() {
      return {
        lastPlayedChordId,
        pullDepth,
        pullSource,
        dial: dial.getState(),
        audio: synth.getDiagnostics(),
        ring: ring.snapshot(),
      };
    },
    ensureAudioReady() {
      return synth.ensureReady();
    },
    ring: {
      setSnoozeSeconds: (s) => ring.setSnoozeSeconds(s),
      measure: (options) => RH.measureRing(options),
      level: (rounds) => RH.levelRungs(rounds),
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
