#!/usr/bin/env node
// Build a self-contained index.html viewer for a local live-sim output dir.
//
// Usage: node .claude/skills/run-live-sim/build-viewer.mjs <data-dir>
//
// Reads <data-dir>/<address>/<folder>/NNNN.{txt,html} and writes
// <data-dir>/index.html: a tree of address > folder > message on the left,
// and the selected message on the right (plain text on top, HTML below).
// All message content is embedded, so the file opens directly from disk.

import fs from 'node:fs';
import path from 'node:path';

const dataDir = process.argv[2];
if (!dataDir) {
  console.error('Usage: node build-viewer.mjs <data-dir>');
  process.exit(1);
}
if (!fs.existsSync(dataDir) || !fs.statSync(dataDir).isDirectory()) {
  console.error(`Not a directory: ${dataDir}`);
  process.exit(1);
}

const isDir = (p) => fs.statSync(p).isDirectory();
const visible = (name) => !name.startsWith('.');
const readIf = (p) => (fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null);

// Pull the Subject header out of a message's header block (handles folded lines).
function subjectOf(text) {
  if (!text) return '';
  const headerBlock = text.split(/\r?\n\r?\n/)[0];
  const unfolded = headerBlock.replace(/\r?\n[ \t]+/g, ' ');
  const m = unfolded.match(/^Subject:[ \t]*(.*)$/im);
  return m ? m[1].trim() : '';
}

const addresses = fs.readdirSync(dataDir)
  .filter((a) => visible(a) && isDir(path.join(dataDir, a)))
  .sort()
  .map((address) => {
    const addrDir = path.join(dataDir, address);
    const folders = fs.readdirSync(addrDir)
      .filter((f) => visible(f) && isDir(path.join(addrDir, f)))
      .sort()
      .map((folder) => {
        const folderDir = path.join(addrDir, folder);
        const numbers = [...new Set(
          fs.readdirSync(folderDir)
            .map((f) => f.match(/^(\d+)\.(txt|html|eml)$/))
            .filter(Boolean)
            .map((m) => m[1]),
        )].sort((a, b) => Number(a) - Number(b));
        const messages = numbers.map((num) => {
          const text = readIf(path.join(folderDir, `${num}.txt`));
          const html = readIf(path.join(folderDir, `${num}.html`));
          const eml = readIf(path.join(folderDir, `${num}.eml`));
          return { num, subject: subjectOf(text ?? eml), text, html };
        });
        return { folder, messages };
      });
    return { address, folders };
  });

const title = `Sim output: ${path.basename(path.resolve(dataDir))}`;

// JSON is embedded in a <script> block; keep it from closing the block early.
const json = JSON.stringify(addresses)
  .replace(/</g, '\\u003c');

const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const page = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>${escapeHtml(title)}</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif; font-size: 14px; color: #1a1a1a; }
  body { display: flex; }
  #nav { width: 320px; flex: none; overflow-y: auto; border-right: 1px solid #d1d5db; background: #f9fafb; padding: 12px 0; }
  #nav h1 { font-size: 13px; margin: 0 12px 12px; color: #6b7280; font-weight: 600; }
  .addr { font-weight: 600; padding: 6px 12px; word-break: break-all; }
  .folder { padding: 4px 12px 4px 24px; color: #4b5563; font-weight: 600; font-size: 13px; }
  .msg { display: block; width: 100%; text-align: left; border: 0; background: none; padding: 3px 12px 3px 40px; font: 13px ui-monospace, SFMono-Regular, Menlo, monospace; color: #1a1a1a; cursor: pointer; white-space: pre; }
  .msg:hover { background: #e5e7eb; }
  .msg.selected { background: #1DA1F2; color: #fff; }
  #main { flex: 1; overflow-y: auto; padding: 16px 24px; }
  #main .empty { color: #6b7280; }
  h2 { font-size: 12px; text-transform: uppercase; letter-spacing: .05em; color: #6b7280; margin: 20px 0 8px; }
  h2:first-child { margin-top: 0; }
  pre { margin: 0; padding: 12px; background: #f3f4f6; border: 1px solid #e5e7eb; white-space: pre-wrap; word-break: break-word; font: 13px/1.45 ui-monospace, SFMono-Regular, Menlo, monospace; }
  iframe { width: 100%; border: 1px solid #e5e7eb; min-height: 200px; display: block; }
  .none { color: #6b7280; font-style: italic; }
</style>
</head>
<body>
<nav id="nav"><h1>${escapeHtml(title)}</h1></nav>
<main id="main"><p class="empty">Select a message.</p></main>
<script id="data" type="application/json">${json}</script>
<script>
  const data = JSON.parse(document.getElementById('data').textContent);
  const nav = document.getElementById('nav');
  const main = document.getElementById('main');
  let selected = null;

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function show(msg, button, where) {
    if (selected) selected.classList.remove('selected');
    selected = button;
    button.classList.add('selected');
    main.replaceChildren();
    main.scrollTop = 0;

    main.append(el('h2', null, where + ' / ' + msg.num + ' (plain text)'));
    main.append(msg.text != null ? el('pre', null, msg.text) : el('p', 'none', 'No plain-text part.'));

    main.append(el('h2', null, 'HTML'));
    if (msg.html != null) {
      const frame = document.createElement('iframe');
      // Scripts stay blocked; same-origin only so the frame can be sized to its content.
      frame.setAttribute('sandbox', 'allow-same-origin allow-popups');
      frame.addEventListener('load', () => {
        const doc = frame.contentDocument;
        if (doc && doc.documentElement) frame.style.height = (doc.documentElement.scrollHeight + 4) + 'px';
      });
      frame.srcdoc = msg.html;
      main.append(frame);
    } else {
      main.append(el('p', 'none', 'No HTML part.'));
    }
  }

  for (const a of data) {
    nav.append(el('div', 'addr', a.address));
    for (const f of a.folders) {
      nav.append(el('div', 'folder', f.folder));
      for (const m of f.messages) {
        const label = m.num + '  ' + (m.subject || '(no subject)').slice(0, 20);
        const b = el('button', 'msg', label);
        b.title = m.subject;
        b.addEventListener('click', () => show(m, b, a.address + ' / ' + f.folder));
        nav.append(b);
      }
    }
  }
</script>
</body>
</html>
`;

const outFile = path.join(dataDir, 'index.html');
fs.writeFileSync(outFile, page);
console.log(`Wrote ${path.resolve(outFile)}`);
