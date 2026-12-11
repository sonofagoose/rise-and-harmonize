// Drive the page in headless Chrome and check what it does: Piece 1's wheel (sections 1 to 4),
// the ring (sections 6 to 12), and both on a phone-sized screen (section 5, last). The sound is
// measured through the page's own analyser and, for the ring's levels, rendered offline and
// metered by ITU-R BS.1770 (js/loudness.js).
import assert from 'node:assert/strict';
import { withPage, addScript, sleep } from './chrome.mjs';

async function wedgeCenterPoint(cdp, chordId) {
  return cdp.evaluate(`(() => {
    const label = document.querySelector('.wedge[data-chord-id="${chordId}"] .wedge-label');
    const r = label.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
}

async function press(cdp, pt, holdMs = 60) {
  await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
  await sleep(holdMs);
  await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
}

async function touchWedge(cdp, chordId) {
  await press(cdp, await wedgeCenterPoint(cdp, chordId));
}

async function controlPoint(cdp, selector) {
  return cdp.evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
}

async function clickControl(cdp, selector) {
  const pt = await controlPoint(cdp, selector);
  assert.ok(pt, `Expected a control: ${selector}`);
  await press(cdp, pt);
}

const ringState = (cdp) => cdp.evaluate('window.__RH_DEBUG__.getState()');

async function waitFor(cdp, predicateSrc, timeoutMs, what) {
  const until = Date.now() + timeoutMs;
  for (;;) {
    const ok = await cdp.evaluate(`(() => { const s = window.__RH_DEBUG__.getState(); return Boolean(${predicateSrc}); })()`);
    if (ok) return;
    if (Date.now() > until) {
      const s = await ringState(cdp);
      throw new Error(`Timed out waiting for ${what}: ${JSON.stringify(s.ring)}`);
    }
    await sleep(60);
  }
}

async function centreTap(cdp) {
  await clickControl(cdp, '.centre-hit-target');
  await sleep(60);
  return cdp.evaluate(`({
    visible: document.getElementById('pull-detail').classList.contains('pull-detail--visible'),
    primary: document.getElementById('pull-primary').textContent,
    secondary: document.getElementById('pull-secondary').textContent,
  })`);
}

async function run() {
  await withPage(async ({ cdp, consoleErrors, pageExceptions }) => {
    // 1. Resting state checks (full 36-chord Circle of Fifths, 7 lit C-major chords, silent until touched).
    const resting = await cdp.evaluate(`(() => {
      const svg = document.querySelector('.dial-svg');
      const rect = svg.getBoundingClientRect();
      const lit = Array.from(document.querySelectorAll('.wedge--lit')).map((el) => el.dataset.chordId);
      const all = document.querySelectorAll('.wedge').length;
      const pull = document.getElementById('pull-detail');
      return {
        allWedges: all,
        litIds: lit,
        fitsViewport: rect.left >= 0 && rect.top >= 0 && rect.right <= window.innerWidth && rect.bottom <= window.innerHeight,
        pullHidden: pull.getAttribute('aria-hidden') === 'true' && pull.textContent.trim() === '',
        audioState: window.__RH_DEBUG__.getState().audio.state,
      };
    })()`);

    assert.equal(resting.allWedges, 36, 'Expected 36 chords across the full 3-ring Circle of Fifths');
    assert.deepEqual(
      resting.litIds.slice().sort(),
      ['dim-0', 'major-0', 'major-1', 'major-11', 'minor-0', 'minor-1', 'minor-11'],
      'Expected exact 7 lit C-major chords'
    );
    assert.ok(resting.fitsViewport, 'Dial should fit cleanly inside desktop viewport');
    assert.ok(resting.pullHidden, 'Pull detail must be hidden and empty at rest');
    assert.equal(resting.audioState, 'uninitialized', 'Audio must stay silent until touched (Call 11)');
    await cdp.screenshot('piece1-desktop-resting.png');

    // 2. Click all 7 lit chords of C major and verify live audio + exact chord polygons.
    const expectedChords = [
      { id: 'major-11', symbol: 'F', poly: [0, 3, 11], tritone: false },
      { id: 'major-0', symbol: 'C', poly: [0, 1, 4], tritone: false },
      { id: 'major-1', symbol: 'G', poly: [1, 2, 5], tritone: false },
      { id: 'minor-11', symbol: 'Dm', poly: [2, 3, 11], tritone: false },
      { id: 'minor-0', symbol: 'Am', poly: [0, 3, 4], tritone: false },
      { id: 'minor-1', symbol: 'Em', poly: [1, 4, 5], tritone: false },
      { id: 'dim-0', symbol: 'B°', poly: [2, 5, 11], tritone: true },
    ];

    const audioSummary = [];

    for (const item of expectedChords) {
      const pt = await wedgeCenterPoint(cdp, item.id);

      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: pt.x,
        y: pt.y,
        button: 'left',
        clickCount: 1,
      });

      await sleep(160);

      const snapshot = await cdp.evaluate(`(() => {
        const dbg = window.__RH_DEBUG__.getState();
        const polyEl = document.querySelector('.chord-polygon');
        const tritoneEl = document.querySelector('.chord-tritone-line');
        return {
          audio: dbg.audio,
          activeChordId: dbg.dial.activeChordId,
          polygonPlaces: polyEl ? polyEl.getAttribute('data-places').split(',').map(Number) : [],
          hasTritone: Boolean(tritoneEl),
          pullHidden: document.getElementById('pull-detail').getAttribute('aria-hidden') === 'true',
        };
      })()`);

      assert.equal(snapshot.audio.state, 'running', `${item.symbol}: AudioContext should be running`);
      assert.ok(snapshot.audio.rms > 0.005, `${item.symbol}: Expected measurable RMS (${snapshot.audio.rms})`);
      assert.ok(snapshot.audio.peak < 0.99, `${item.symbol}: Audio must not clip (${snapshot.audio.peak})`);
      assert.ok(
        snapshot.audio.energyAbove250Hz > 0,
        `${item.symbol}: Expected upper-partial energy above 250 Hz for phone speakers`
      );
      assert.equal(snapshot.activeChordId, item.id, `${item.symbol}: Active wedge mismatch`);
      assert.deepEqual(snapshot.polygonPlaces, item.poly, `${item.symbol}: Polygon vertices mismatch`);
      assert.equal(snapshot.hasTritone, item.tritone, `${item.symbol}: Tritone diameter highlight mismatch`);
      assert.ok(snapshot.pullHidden, `${item.symbol}: Touching a wedge alone must not push explanations`);

      audioSummary.push({
        chord: item.symbol,
        rms: Number(snapshot.audio.rms.toFixed(4)),
        peak: Number(snapshot.audio.peak.toFixed(4)),
        peakFreqHz: Math.round(snapshot.audio.peakFreqHz),
        upperEnergy: Number(snapshot.audio.energyAbove250Hz.toExponential(2)),
      });

      if (item.id === 'major-0') {
        await cdp.screenshot('piece1-desktop-active-C.png');
      } else if (item.id === 'dim-0') {
        await cdp.screenshot('piece1-desktop-active-Bdim.png');
      }

      await cdp.send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: pt.x,
        y: pt.y,
        button: 'left',
        clickCount: 1,
      });
      await sleep(80);
    }

    // 3. Test outside-key chords on the full circle: D major (major-2) and Fm (minor-8).
    for (const outId of ['major-2', 'minor-8']) {
      const pt = await wedgeCenterPoint(cdp, outId);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await sleep(140);
      const st = await cdp.evaluate(`(() => ({
        rms: window.__RH_DEBUG__.getState().audio.rms,
        outsideClass: Boolean(document.querySelector('.chord-polygon--outside')),
        activeId: window.__RH_DEBUG__.getState().dial.activeChordId,
      }))()`);
      assert.equal(st.activeId, outId);
      assert.ok(st.rms > 0.003, `${outId} should sound cleanly when touched`);
      assert.ok(st.outsideClass, `${outId} polygon should indicate reaching outside the key of C`);
      await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: pt.x, y: pt.y, button: 'left', clickCount: 1 });
      await sleep(70);
    }

    // 4. Test pull-only centre tap reveal (depth 0 -> 1 -> 2 -> 0) after playing G.
    const gPt = await wedgeCenterPoint(cdp, 'major-1');
    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: gPt.x, y: gPt.y, button: 'left', clickCount: 1 });
    await sleep(60);
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: gPt.x, y: gPt.y, button: 'left', clickCount: 1 });
    await sleep(60);

    const centrePt = await cdp.evaluate(`(() => {
      const c = document.querySelector('.centre-hit-target').getBoundingClientRect();
      return { x: c.left + c.width / 2, y: c.top + c.height / 2 };
    })()`);

    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: centrePt.x, y: centrePt.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: centrePt.x, y: centrePt.y, button: 'left', clickCount: 1 });
    await sleep(60);
    const pull1 = await cdp.evaluate(`({
      visible: document.getElementById('pull-detail').classList.contains('pull-detail--visible'),
      primary: document.getElementById('pull-primary').textContent,
      secondary: document.getElementById('pull-secondary').textContent,
    })`);
    assert.equal(pull1.visible, true);
    assert.ok(pull1.primary.includes('G major'), `Expected G major in pull depth 1, got: ${pull1.primary}`);
    assert.equal(pull1.secondary, '', 'Pull depth 1 should stay concise');

    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: centrePt.x, y: centrePt.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: centrePt.x, y: centrePt.y, button: 'left', clickCount: 1 });
    await sleep(60);
    const pull2 = await cdp.evaluate(`({
      secondary: document.getElementById('pull-secondary').textContent,
    })`);
    assert.ok(pull2.secondary.includes('V in C major'), `Expected function in pull depth 2, got: ${pull2.secondary}`);
    await cdp.screenshot('piece1-desktop-pull-G.png');

    await cdp.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: centrePt.x, y: centrePt.y, button: 'left', clickCount: 1 });
    await cdp.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: centrePt.x, y: centrePt.y, button: 'left', clickCount: 1 });
    await sleep(60);
    const pullDismissed = await cdp.evaluate(`document.getElementById('pull-detail').getAttribute('aria-hidden') === 'true'`);
    assert.equal(pullDismissed, true, 'Third centre tap should cleanly hide pull detail');


    // 6. The ring's levels, by measurement: rendered offline, metered rung by rung. Every rung, and
    // the two chords before the dominant, at one loudness; louder only after the last rung.
    await addScript(cdp, 'js/loudness.js');
    const measured = await cdp.evaluate('window.__RH_DEBUG__.ring.measure({ seconds: 70 })');
    const byStage = Object.fromEntries(measured.rows.map((r) => [r.stage, r.lufs]));
    const levelled = ['leadIn', 'triad', 'seventh', 'flatNinth', 'quicker'].map((k) => byStage[k]);
    const spread = Math.max(...levelled) - Math.min(...levelled);
    assert.ok(
      spread <= 0.5,
      `The lead-in and the rungs must measure one loudness, within 0.5 dB; they lie ${spread.toFixed(2)} dB apart. ` +
        'If the sound has changed, run node tools/level-ring.mjs and copy its trims into js/alarm.js.'
    );
    assert.ok(byStage.louder1 > byStage.quicker + 2, 'The first loudness step must be louder than the last rung');
    assert.ok(byStage.louder2 > byStage.louder1 + 2, 'The second loudness step must be louder than the first');
    assert.ok(byStage.louder3 > byStage.louder2 + 2, 'The third loudness step must be louder than the second');
    assert.ok(measured.peakDb < -1, `The ring must not clip: sample peak ${measured.peakDb.toFixed(2)} dBFS`);
    console.log('The ring, rendered offline and metered stage by stage (ITU-R BS.1770):');
    console.table(measured.rows.map((r) => ({ stage: r.stage, chord: r.symbol, from: r.start, to: r.end, LUFS: Number(r.lufs.toFixed(2)) })));

    // 7. Setting the alarm: one quiet word at rest, the times to ring in on a tap, and close.
    const idleControls = await cdp.evaluate(
      `Array.from(document.querySelectorAll('#ring-controls button')).map((b) => b.textContent)`
    );
    assert.deepEqual(idleControls, ['alarm'], 'At rest the only control is "alarm"');
    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    const choices = await cdp.evaluate(
      `Array.from(document.querySelectorAll('#ring-controls button[data-action="arm"]')).map((b) => b.dataset.minutes)`
    );
    assert.deepEqual(choices, ['0', '1', '5', '10', '20', '30', '45', '60', '90']);
    await clickControl(cdp, '#ring-controls button[data-action="close"]');
    assert.deepEqual(
      await cdp.evaluate(`Array.from(document.querySelectorAll('#ring-controls button')).map((b) => b.textContent)`),
      ['alarm']
    );

    // 8. Ring now. The face dims outside the key and home glows; the lead-in gives way to the
    // dominant; snooze and stop are there.
    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    await clickControl(cdp, '#ring-controls button[data-minutes="0"]');
    await waitFor(cdp, "s.ring.state === 'ringing'", 2000, 'the ring');
    const face = await cdp.evaluate(`(() => {
      const s = window.__RH_DEBUG__.getState();
      const muted = document.querySelector('.wedge--muted');
      return {
        alarmMode: s.dial.alarmMode,
        glow: s.dial.glowChordId,
        mutedOpacity: Number(getComputedStyle(muted).opacity),
        buttons: Array.from(document.querySelectorAll('#ring-controls button')).map((b) => b.textContent),
      };
    })()`);
    assert.equal(face.alarmMode, true, 'At alarm time the face is the quiet one');
    assert.equal(face.glow, 'major-0', 'At alarm time home glows');
    assert.deepEqual(face.buttons, ['snooze', 'stop']);
    await sleep(700); // the dimming is a 600 ms fade
    const dimmed = await cdp.evaluate(`Number(getComputedStyle(document.querySelector('.wedge--muted')).opacity)`);
    assert.ok(dimmed < 0.2, `Chords outside the key must dim away at alarm time (opacity ${dimmed})`);
    await waitFor(cdp, "s.ring.sounding && s.ring.sounding.key === 'triad'", 2500, 'the dominant triad');
    const hanging = await ringState(cdp);
    assert.equal(hanging.dial.activeChordId, 'major-1', 'The face shows the dominant sounding');
    assert.deepEqual(hanging.dial.polygonPlaces.slice().sort((a, b) => a - b), [1, 2, 5], 'G, B and D on the dial');
    assert.ok(hanging.audio.rms > 0.002, `The dominant must sound (${hanging.audio.rms})`);
    await cdp.screenshot('ring-desktop-hanging.png');

    // 9. A chord off the walk is heard, and then the dominant returns. Nothing is a mistake.
    await touchWedge(cdp, 'minor-0');
    await sleep(150);
    const offWalk = await ringState(cdp);
    assert.equal(offWalk.ring.state, 'ringing', 'Touching another chord does not end the alarm');
    assert.equal(offWalk.dial.activeChordId, 'minor-0', 'The touched chord shows while it sounds');
    await waitFor(cdp, "s.ring.sounding && s.dial.activeChordId === 'major-1'", 2500, 'the dominant to return');

    // 10. Touch home: it resolves, the alarm is over, and the pull layer tells what happened only
    // when asked.
    await touchWedge(cdp, 'major-0');
    await sleep(200);
    const resolved = await ringState(cdp);
    assert.equal(resolved.ring.state, 'idle');
    assert.equal(resolved.ring.lastEvent, 'resolved');
    assert.equal(resolved.dial.alarmMode, false);
    assert.equal(resolved.dial.glowChordId, null);
    assert.equal(resolved.dial.touchedChordId, 'major-0', 'Home keeps a faint glow after it is touched');
    assert.deepEqual(resolved.dial.polygonPlaces.slice().sort((a, b) => a - b), [0, 1, 4], 'C, E and G on the dial');
    assert.ok(resolved.audio.rms > 0.002, `Home must sound (${resolved.audio.rms})`);
    assert.equal(
      await cdp.evaluate(`document.getElementById('pull-detail').getAttribute('aria-hidden')`),
      'true',
      'After the alarm, nothing is said unless asked'
    );
    const told1 = await centreTap(cdp);
    assert.ok(told1.visible && told1.primary.includes('to C') && told1.primary.includes('five to one'), `Pull depth 1: ${told1.primary}`);
    const told2 = await centreTap(cdp);
    assert.ok(told2.secondary.includes('B rose to C'), `Pull depth 2: ${told2.secondary}`);
    await cdp.screenshot('ring-desktop-resolved-pull.png');
    await centreTap(cdp);

    // 11. Snooze: the deceptive cadence, a wait, and the next ring one fifth further out, at ii.
    // The walk home is one touch per chord: G, then C. Home is not reached from ii in one touch.
    await cdp.evaluate('window.__RH_DEBUG__.ring.setSnoozeSeconds(2.5)');
    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    await clickControl(cdp, '#ring-controls button[data-minutes="0"]');
    await waitFor(cdp, "s.ring.sounding && s.ring.sounding.key === 'triad'", 3000, 'the dominant triad');
    await clickControl(cdp, '#ring-controls button[data-action="snooze"]');
    await sleep(150);
    const snoozed = await ringState(cdp);
    assert.equal(snoozed.ring.state, 'snoozed');
    assert.equal(snoozed.dial.activeChordId, 'minor-0', 'The snooze lands on vi');
    assert.ok(snoozed.ring.lastMove.primary.includes('G to Am') && snoozed.ring.lastMove.primary.includes('five to six'), snoozed.ring.lastMove.primary);
    assert.deepEqual(
      await cdp.evaluate(`Array.from(document.querySelectorAll('#ring-controls button')).map((b) => b.textContent)`),
      ['stop']
    );
    await waitFor(cdp, "s.ring.state === 'ringing'", 4000, 'the ring after the snooze');
    const again = await ringState(cdp);
    assert.equal(again.ring.stand, 'Dm', 'One snooze: the ring stands on ii');
    assert.equal(again.dial.glowChordId, 'major-1', 'and G glows, the next step home');
    await waitFor(cdp, "s.dial.activeChordId === 'minor-11'", 1500, 'ii on the face');
    await touchWedge(cdp, 'major-0');
    await sleep(150);
    assert.equal((await ringState(cdp)).ring.state, 'ringing', 'From ii, home is two steps away');
    await waitFor(cdp, "s.dial.activeChordId === 'minor-11'", 2500, 'ii to return');
    await touchWedge(cdp, 'major-1');
    await sleep(150);
    const onV = await ringState(cdp);
    assert.equal(onV.ring.stand, 'G');
    assert.equal(onV.dial.glowChordId, 'major-0', 'On V, home glows');
    assert.equal(onV.ring.sounding.key, 'seventh', 'On the walk the dominant arrives as V7');
    await touchWedge(cdp, 'major-0');
    await sleep(150);
    const walked = await ringState(cdp);
    assert.equal(walked.ring.lastEvent, 'resolved');
    const walk1 = await centreTap(cdp);
    assert.ok(walk1.primary.includes('Dm to G7 to C') && walk1.primary.includes('two, five, one'), `Walk depth 1: ${walk1.primary}`);
    const walk2 = await centreTap(cdp);
    assert.ok(walk2.secondary.includes('B rose to C') && walk2.secondary.includes('F fell to E'), `Walk depth 2: ${walk2.secondary}`);
    await centreTap(cdp);

    // 12. The plain stop, always there: hold anywhere for two seconds, or press stop, or Escape;
    // and an alarm set for later can be cancelled.
    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    await clickControl(cdp, '#ring-controls button[data-minutes="0"]');
    await waitFor(cdp, "s.ring.state === 'ringing'", 2000, 'the ring');
    await press(cdp, { x: 40, y: 40 }, 2300);
    await sleep(100);
    assert.equal((await ringState(cdp)).ring.lastEvent, 'stopped', 'Holding anywhere for two seconds stops it');
    await sleep(1600);
    const quiet = await ringState(cdp);
    assert.ok(quiet.audio.rms < 0.003, `After the stop it falls silent (${quiet.audio.rms})`);

    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    await clickControl(cdp, '#ring-controls button[data-minutes="0"]');
    await waitFor(cdp, "s.ring.state === 'ringing'", 2000, 'the ring');
    await clickControl(cdp, '#ring-controls button[data-action="stop"]');
    assert.equal((await ringState(cdp)).ring.lastEvent, 'stopped', 'The stop button stops it');

    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    await clickControl(cdp, '#ring-controls button[data-minutes="0"]');
    await waitFor(cdp, "s.ring.state === 'ringing'", 2000, 'the ring');
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Escape', code: 'Escape', windowsVirtualKeyCode: 27 });
    await sleep(100);
    assert.equal((await ringState(cdp)).ring.lastEvent, 'stopped', 'Escape stops it');

    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    await clickControl(cdp, '#ring-controls button[data-minutes="1"]');
    await sleep(150);
    const armed = await ringState(cdp);
    assert.equal(armed.ring.state, 'armed');
    const armedText = await cdp.evaluate(`document.getElementById('ring-controls').textContent`);
    assert.ok(/rings at \d\d:\d\d/.test(armedText), `The time it rings is shown: ${armedText}`);
    await clickControl(cdp, '#ring-controls button[data-action="stop"]');
    assert.equal((await ringState(cdp)).ring.state, 'idle', 'A set alarm can be cancelled');
    await sleep(300);

    // 5. Mobile viewport check (390x844, portrait phone).
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    await sleep(150);
    const mobile = await cdp.evaluate(`(() => {
      const r = document.querySelector('.dial-svg').getBoundingClientRect();
      return {
        width: r.width,
        height: r.height,
        fits: r.left >= 0 && r.top >= 0 && r.right <= window.innerWidth && r.bottom <= window.innerHeight,
        noHorizontalOverflow: document.documentElement.scrollWidth <= window.innerWidth,
      };
    })()`);
    assert.ok(mobile.fits && mobile.noHorizontalOverflow, `Mobile dial layout overflowed: ${JSON.stringify(mobile)}`);
    await clickControl(cdp, '#ring-controls button[data-action="open"]');
    const mobileControls = await cdp.evaluate(`(() => {
      const r = document.getElementById('ring-controls').getBoundingClientRect();
      const d = document.querySelector('.dial-svg').getBoundingClientRect();
      return { fits: r.bottom <= window.innerHeight && r.left >= 0 && r.right <= window.innerWidth, dialFits: d.top >= 0 };
    })()`);
    assert.ok(mobileControls.fits && mobileControls.dialFits, `Mobile ring controls overflowed: ${JSON.stringify(mobileControls)}`);
    await cdp.screenshot('ring-mobile-choosing.png');
    await clickControl(cdp, '#ring-controls button[data-action="close"]');
    await cdp.screenshot('piece1-mobile-G.png');

    assert.deepEqual(consoleErrors, [], `Console errors encountered: ${consoleErrors.join('; ')}`);
    assert.deepEqual(pageExceptions, [], `Uncaught exceptions encountered: ${pageExceptions.join('; ')}`);

    console.log('Browser verification passed: Piece 1 (all 7 C-major chords, outside chords D and Fm, pull reveal), the ring (levels, setting, ringing, touches, resolve, snooze and the walk home, the plain stops) and the mobile layout:');
    console.table(audioSummary);
  });
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
