// docs/security/pdf/print.mjs — prints an HTML file to PDF with headless Google
// Chrome over the DevTools protocol, which (unlike --print-to-pdf) allows our own
// header and footer with page numbers. Used by build.py; needs Node 22+ and Chrome.
//
//   node print.mjs <input.html> <output.pdf> [--plain] [--header "text"]
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [input, output, ...rest] = process.argv.slice(2);
if (!input || !output) {
  console.error('usage: node print.mjs <input.html> <output.pdf> [--plain] [--header "text"]');
  process.exit(2);
}
const plain = rest.includes('--plain');
const header = rest.includes('--header') ? rest[rest.indexOf('--header') + 1] : '';
const chromePath = process.env.CHROME_PATH || 'google-chrome';

const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
// Single quotes only: the value goes inside a double-quoted style attribute.
const band = "font-family: Lato, 'Liberation Sans', sans-serif; font-size: 8px; color: #5b6472; width: 100%; padding: 0 18mm;";
const headerTemplate = `<div style="${band} display:flex; justify-content:space-between; border-bottom: 0.5pt solid #d6dbe3; padding-bottom: 2mm; margin-top: 4mm;">
  <span>${escapeHtml(header)}</span><span style="color:#b42318; font-weight:700; letter-spacing:0.06em;">CONFIDENTIAL</span></div>`;
const footerTemplate = `<div style="${band} display:flex; justify-content:space-between; margin-bottom: 4mm;">
  <span>Security Audit Report · v1.0 · 5 December 2026</span>
  <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>`;

const profile = mkdtempSync(join(tmpdir(), 'audit-pdf-'));
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });

const wsUrl = await new Promise((done, fail) => {
  let seen = '';
  const timer = setTimeout(() => fail(new Error('Chrome did not start')), 20000);
  chrome.stderr.on('data', (chunk) => {
    seen += chunk;
    const match = seen.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (match) { clearTimeout(timer); done(match[1]); }
  });
  chrome.on('exit', (code) => fail(new Error(`Chrome exited (${code})`)));
});

try {
  const port = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((done) => ws.addEventListener('open', done, { once: true }));

  let nextId = 0;
  const pending = new Map();
  const events = new Map();
  ws.addEventListener('message', ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id && pending.has(msg.id)) {
      const { done, fail } = pending.get(msg.id);
      pending.delete(msg.id);
      msg.error ? fail(new Error(msg.error.message)) : done(msg.result);
    } else if (msg.method && events.has(msg.method)) events.get(msg.method)();
  });
  const send = (method, params = {}) => new Promise((done, fail) => {
    const id = ++nextId;
    pending.set(id, { done, fail });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const once = (method) => new Promise((done) => events.set(method, done));

  await send('Page.enable');
  const loaded = once('Page.loadEventFired');
  await send('Page.navigate', { url: pathToFileURL(resolve(input)).href });
  await loaded;
  await send('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => true)', awaitPromise: true });

  const { data } = await send('Page.printToPDF', {
    paperWidth: 8.27, paperHeight: 11.69, // A4
    printBackground: true,
    preferCSSPageSize: false,
    displayHeaderFooter: !plain,
    headerTemplate: plain ? '<span></span>' : headerTemplate,
    footerTemplate: plain ? '<span></span>' : footerTemplate,
    marginTop: plain ? 0 : 0.9, marginBottom: plain ? 0 : 0.8,
    marginLeft: plain ? 0 : 0.71, marginRight: plain ? 0 : 0.71,
  });
  writeFileSync(output, Buffer.from(data, 'base64'));
  ws.close();
} finally {
  chrome.kill();
  rmSync(profile, { recursive: true, force: true });
}
