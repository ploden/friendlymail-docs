#!/usr/bin/env node
// Renders every example of a message friendlymail sends in the requirements docs from the shared templates and docs/tools/example-data.js:
//   - the example HTML parts (docs/commands/html/*.html, docs/html/**/*.html) from docs/templates/html/
//   - the plain-text example blocks inside the markdown docs, from docs/templates/text/. A block is generated when it sits between
//     the invisible markers
//         <!-- example:text NAME -->
//         ```  ... ```
//         <!-- /example -->
//     and is rewritten in place (headers from example-data.js, then a blank line, then the rendered body).
// Usage: node docs/tools/render-examples.js [outputRoot]   (outputRoot defaults to docs/; HTML files and the rewritten markdown go there)
const fs = require('fs');
const path = require('path');
const { renderTemplate, renderText } = require('../templates/render');
const entries = require('./example-data');

const docsDir = path.join(__dirname, '..');
const root = process.argv[2] ? path.resolve(process.argv[2]) : docsDir;

/** Returns the markdown files under docs/ (including docs/commands/). */
function markdownFiles() {
  const files = [];
  for (const dir of [docsDir, path.join(docsDir, 'commands')]) {
    for (const f of fs.readdirSync(dir)) if (f.endsWith('.md')) files.push(path.join(dir, f));
  }
  return files;
}

const names = new Set();
for (const e of entries) {
  if (names.has(e.name)) throw new Error(`duplicate example name ${e.name}`);
  names.add(e.name);
}

let htmlCount = 0;
for (const { dir, name, template, data } of entries) {
  if (!dir) continue;
  const outDir = path.join(root, dir);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, `${name}.html`), renderTemplate(template, data) + '\n');
  htmlCount++;
}

const byName = new Map(entries.map(e => [e.name, e]));
const BLOCK = /<!-- example:text (\S+) -->\n```\n[\s\S]*?\n```\n<!-- \/example -->/g;
const used = new Set();
for (const file of markdownFiles()) {
  const source = fs.readFileSync(file, 'utf8');
  const result = source.replace(BLOCK, (match, name) => {
    const entry = byName.get(name);
    if (!entry) throw new Error(`${path.relative(docsDir, file)}: unknown example ${name}`);
    used.add(name);
    const message = `${entry.headers.join('\n')}\n\n${renderText(entry.template, entry.data)}\n`;
    return `<!-- example:text ${name} -->\n\`\`\`\n${message}\n\`\`\`\n<!-- /example -->`;
  });
  const out = path.join(root, path.relative(docsDir, file));
  if (result !== source || out !== file) {
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, result);
  }
}
const unmarked = entries.filter(e => !used.has(e.name)).map(e => e.name);
console.log(`rendered ${htmlCount} HTML files and ${used.size} text blocks under ${root}`);
if (unmarked.length) console.log(`no text block marker for: ${unmarked.join(', ')}`);
