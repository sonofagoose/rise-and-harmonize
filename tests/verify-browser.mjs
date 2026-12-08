import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SHOT_DIR = process.env.SHOT_DIR || '';
// The browser to drive: google-chrome on the PATH, or any Chrome or Chromium named in CHROME.
const CHROME = process.env.CHROME || 'google-chrome';

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
};

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = (req.url || '/').split('?')[0];
      const rel = cleanUrl === '/' ? 'index.html' : cleanUrl.replace(/^\/+/, '');
      const fullPath = path.resolve(ROOT, rel);
      if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath)) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(fullPath);
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}/` });
    });
  });
}

function launchChrome(userDataDir) {
  return new Promise((resolve, reject) => {
    const chrome = spawn(
      CHROME,
      [
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        '--autoplay-policy=no-user-gesture-required',
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-extensions',
        // Without these, Chrome downloads components (Widevine and others) into the profile
        // while it shuts down, and the profile cannot be deleted.
        '--disable-component-update',
        '--disable-background-networking',
        '--window-size=1280,800',
        // Chrome refuses to run as root without this (in a container, for one).
        ...(process.getuid?.() === 0 ? ['--no-sandbox'] : []),
        'about:blank',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );

    let stderrBuf = '';
    const timer = setTimeout(() => {
      chrome.kill('SIGKILL');
      reject(new Error(`Timed out waiting for Chrome DevTools. stderr:\n${stderrBuf}`));
    }, 15000);

    chrome.stderr.on('data', (chunk) => {
      stderrBuf += chunk.toString();
      const m = stderrBuf.match(/DevTools listening on (ws:\/\/127\.0\.0\.1:(\d+)\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        resolve({ chrome, port: Number(m[2]) });
      }
    });

    chrome.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early (${code}). stderr:\n${stderrBuf}`));
    });
  });
}

async function connectPageCDP(port) {
  const res = await fetch(`http://127.0.0.1:${port}/json/list`);
  const targets = await res.json();
  const pageTarget = targets.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
  assert.ok(pageTarget, 'Expected a Chrome page target');

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Map();

  ws.addEventListener('message', (event) => {
    const msg = JSON.parse(String(event.data));
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(`${msg.error.message} (${msg.error.code})`));
      else resolve(msg.result);
    } else if (msg.method && listeners.has(msg.method)) {
      for (const fn of listeners.get(msg.method)) fn(msg.params);
    }
  });

  function send(method, params = {}) {
    const id = nextId++;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  function on(method, fn) {
    if (!listeners.has(method)) listeners.set(method, []);
    listeners.get(method).push(fn);
  }

  async function evaluate(expression) {
    const res = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Page eval error: ${JSON.stringify(res.exceptionDetails)}`);
    }
    return res.result ? res.result.value : undefined;
  }

  async function screenshot(filename) {
    if (!SHOT_DIR) return;
    fs.mkdirSync(SHOT_DIR, { recursive: true });
    const { data } = await send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(path.join(SHOT_DIR, filename), Buffer.from(data, 'base64'));
  }

  return { ws, send, on, evaluate, screenshot };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function wedgeCenterPoint(cdp, chordId) {
  return cdp.evaluate(`(() => {
    const label = document.querySelector('.wedge[data-chord-id="${chordId}"] .wedge-label');
    const r = label.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  })()`);
}

async function run() {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rh-chrome-'));
  const { server, url } = await startStaticServer();
  let chrome = null;
  let cdp = null;

  try {
    const launched = await launchChrome(userDataDir);
    chrome = launched.chrome;
    cdp = await connectPageCDP(launched.port);

    const consoleErrors = [];
    const pageExceptions = [];

    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: 1280,
      height: 800,
      deviceScaleFactor: 2,
      mobile: false,
    });

    cdp.on('Runtime.consoleAPICalled', (params) => {
      if (params.type === 'error') {
        consoleErrors.push(params.args.map((a) => a.value || a.description).join(' '));
      }
    });
    cdp.on('Runtime.exceptionThrown', (params) => {
      pageExceptions.push(params.exceptionDetails.text);
    });

    const loadDone = new Promise((resolve) => cdp.on('Page.loadEventFired', resolve));
    await cdp.send('Page.navigate', { url });
    await loadDone;
    await sleep(250);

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
    await cdp.screenshot('piece1-mobile-G.png');

    assert.deepEqual(consoleErrors, [], `Console errors encountered: ${consoleErrors.join('; ')}`);
    assert.deepEqual(pageExceptions, [], `Uncaught exceptions encountered: ${pageExceptions.join('; ')}`);

    console.log('Browser verification passed across all 7 C-major chords, outside chords (D, Fm), pull reveal, and mobile layout:');
    console.table(audioSummary);
  } finally {
    if (cdp && cdp.ws) cdp.ws.close();
    if (chrome && chrome.exitCode === null && chrome.signalCode === null) {
      // Chrome writes to its profile while it shuts down, so wait for it to exit (at most
      // five seconds) before deleting the profile. Deleting it first failed with ENOTEMPTY.
      const exited = new Promise((resolve) => chrome.once('exit', resolve));
      chrome.kill('SIGTERM');
      await Promise.race([exited, new Promise((resolve) => setTimeout(resolve, 5000))]);
    }
    server.close();
    try {
      fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
    } catch (err) {
      // The verification's result stands; only a temporary folder is left behind.
      console.warn(`Could not delete Chrome's temporary profile ${userDataDir}: ${err.code}`);
    }
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
