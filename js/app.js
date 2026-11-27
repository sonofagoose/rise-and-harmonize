(function (root) {
  'use strict';

  const RH = root.RiseAndHarmonize;
  if (!RH) return;

  const dialMount = document.getElementById('dial-mount');
  const pullCard = document.getElementById('pull-detail');
  const pullPrimary = document.getElementById('pull-primary');
  const pullSecondary = document.getElementById('pull-secondary');

  if (!dialMount) return;

  const synth = RH.createSynth();
  const dial = RH.createDial(dialMount);

  const activePointers = new Map(); // pointerId -> { chordId, handle }
  const activeKeys = new Map(); // key -> { chordId, handle }
  let lastPlayedChordId = null;
  let pullDepth = 0; // 0 = hidden (default at rest), 1 = chord + notes, 2 = harmonic relation

  function renderPullDetail() {
    if (!pullCard || !pullPrimary || !pullSecondary) return;

    if (pullDepth === 0 || lastPlayedChordId === null) {
      pullCard.classList.remove('pull-detail--visible');
      pullCard.setAttribute('aria-hidden', 'true');
      pullPrimary.textContent = '';
      pullSecondary.textContent = '';
      return;
    }

    const chord = RH.getChord(lastPlayedChordId);
    if (!chord) return;

    pullPrimary.textContent = `${chord.name}  ·  ${chord.notes.join('  ')}`;
    pullSecondary.textContent = pullDepth >= 2 ? chord.relation : '';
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

  // Bind pointer and keyboard interactions across all 36 chords on the full Circle of Fifths.
  for (const [chordId, wedgeEl] of dial.wedgeNodes.entries()) {
    wedgeEl.addEventListener('pointerdown', (event) => {
      event.preventDefault();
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
    if (lastPlayedChordId === null) return;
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
      pullDepth = 0;
      renderPullDetail();
      synth.stopAll(0.3);
      dial.clearVisuals();
      return;
    }
    if (Object.prototype.hasOwnProperty.call(KEY_TO_CHORD, event.key)) {
      const chordId = KEY_TO_CHORD[event.key];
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

  // Read-only diagnostics hook for automated browser verification.
  root.__RH_DEBUG__ = {
    getState() {
      return {
        lastPlayedChordId,
        pullDepth,
        dial: dial.getState(),
        audio: synth.getDiagnostics(),
      };
    },
    ensureAudioReady() {
      return synth.ensureReady();
    },
  };
})(typeof globalThis !== 'undefined' ? globalThis : window);
