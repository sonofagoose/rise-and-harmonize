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

  const activePointers = new Map(); // pointerId -> { place, handle }
  const activeKeys = new Map(); // key -> { place, handle }
  let lastPlayedPlace = null;
  let pullDepth = 0; // 0 = hidden (default at rest), 1 = chord + notes, 2 = harmonic relation

  function renderPullDetail() {
    if (!pullCard || !pullPrimary || !pullSecondary) return;

    if (pullDepth === 0 || lastPlayedPlace === null) {
      pullCard.classList.remove('pull-detail--visible');
      pullCard.setAttribute('aria-hidden', 'true');
      pullPrimary.textContent = '';
      pullSecondary.textContent = '';
      return;
    }

    const info = RH.getPlace(lastPlayedPlace);
    pullPrimary.textContent = `${info.chordName}  ·  ${info.notes.join('  ')}`;
    pullSecondary.textContent = pullDepth >= 2 ? info.relation : '';
    pullCard.classList.add('pull-detail--visible');
    pullCard.setAttribute('aria-hidden', 'false');
  }

  function triggerPlace(place) {
    const info = RH.getPlace(place);
    const polygonPlaces = RH.getPolygonPlacesForPlace(info.place);
    const velocity = info.inFan ? 1.0 : 0.68;

    const handle = synth.playChord(info.midi, {
      velocity,
      minHoldSec: 0.52,
      releaseSec: 1.15,
      crossfadePrevious: true,
    });

    lastPlayedPlace = info.place;
    dial.setActivePlace(info.place);
    dial.showChordPolygon(polygonPlaces, {
      rootPlace: info.place,
      accentColor: info.inFan ? info.fill : '#b8b0a4',
      outsideFan: !info.inFan,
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
      dial.setActivePlace(null);
    }
  }

  // Bind pointer interactions on all 12 wedges (lit fan + softly playable dark wedges).
  for (const [place, wedgeEl] of dial.wedgeNodes.entries()) {
    wedgeEl.addEventListener('pointerdown', (event) => {
      event.preventDefault();
      if (wedgeEl.setPointerCapture) {
        try {
          wedgeEl.setPointerCapture(event.pointerId);
        } catch (_) {}
      }
      const handle = triggerPlace(place);
      activePointers.set(event.pointerId, { place, handle });
    });

    const onPointerEnd = (event) => {
      const entry = activePointers.get(event.pointerId);
      if (!entry) return;
      activePointers.delete(event.pointerId);
      releaseTrigger(entry);
    };

    wedgeEl.addEventListener('pointerup', onPointerEnd);
    wedgeEl.addEventListener('pointercancel', onPointerEnd);

    // Keyboard accessibility on focused wedges.
    wedgeEl.addEventListener('keydown', (event) => {
      if (event.repeat) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        const keyId = `wedge-${place}`;
        const handle = triggerPlace(place);
        activeKeys.set(keyId, { place, handle });
      }
    });

    wedgeEl.addEventListener('keyup', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        const keyId = `wedge-${place}`;
        const entry = activeKeys.get(keyId);
        if (!entry) return;
        activeKeys.delete(keyId);
        releaseTrigger(entry);
      }
    });
  }

  // Pull-only detail toggle on centre tap (silent at rest; nothing explained unless asked).
  function cyclePullDetail() {
    if (lastPlayedPlace === null) return;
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

  // Quick desktop auditioning: keys 1–7 play the C major fan clockwise (F, C, G, Dm, Am, Em, B°).
  const KEY_TO_PLACE = {
    1: 11, // F
    2: 0,  // C (home)
    3: 1,  // G
    4: 2,  // Dm
    5: 3,  // Am
    6: 4,  // Em
    7: 5,  // B°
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
    if (Object.prototype.hasOwnProperty.call(KEY_TO_PLACE, event.key)) {
      const place = KEY_TO_PLACE[event.key];
      const handle = triggerPlace(place);
      activeKeys.set(event.key, { place, handle });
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
    dial.setActivePlace(null);
  });

  // Read-only diagnostics hook for automated browser verification.
  root.__RH_DEBUG__ = {
    getState() {
      return {
        lastPlayedPlace,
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
