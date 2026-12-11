// Driving the page in headless Chrome over the DevTools protocol, with nothing to install: a static
// server for the repository, a Chrome to launch, and a page to talk to. Used by
// tests/verify-browser.mjs and tools/level-ring.mjs.
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

export const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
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

export function startStaticServer() {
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

export function launchChrome(userDataDir) {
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

export async function connectPageCDP(port) {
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

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Open the page (with `query`, such as '?snooze=2') in a fresh headless Chrome, run `fn` with it,
// and clean up whatever happens. `fn` gets the page, its URL, and the console errors and uncaught
// exceptions seen so far.
export async function withPage(fn, options = {}) {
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
      width: options.width || 1280,
      height: options.height || 800,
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

    const pageUrl = url + (options.query || '');
    const loadDone = new Promise((resolve) => cdp.on('Page.loadEventFired', resolve));
    await cdp.send('Page.navigate', { url: pageUrl });
    await loadDone;
    await sleep(250);

    return await fn({ cdp, url: pageUrl, consoleErrors, pageExceptions });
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
      // The result stands; only a temporary folder is left behind.
      console.warn(`Could not delete Chrome's temporary profile ${userDataDir}: ${err.code}`);
    }
  }
}

// Load one of the repository's scripts into the page, such as 'js/loudness.js'.
export async function addScript(cdp, src) {
  await cdp.evaluate(`new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = ${JSON.stringify(src)};
    s.onload = () => resolve(true);
    s.onerror = () => reject(new Error('could not load ' + ${JSON.stringify(src)}));
    document.head.appendChild(s);
  })`);
}
