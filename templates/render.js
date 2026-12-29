'use strict';
/**
 * Minimal template engine shared by the friendlymail app (src/) and the requirements docs tooling (docs/tools/).
 * No dependencies; plain CommonJS so it runs under node, tsx and ts-jest.
 *
 * Two modes share one syntax and one data model:
 *   html  templates in docs/templates/html/*.html  (renderTemplate)  {{ x }} is HTML-escaped
 *   text  templates in docs/templates/text/*.txt   (renderText)      nothing is escaped
 * Partials and layouts are looked up in the partials/ and layouts/ folder of the mode being rendered.
 *
 * Syntax:
 *   {{ path }}                      value, HTML-escaped in html mode, as is in text mode  (dotted paths; `this`, `@index`, `@first`, `@last`)
 *   {{{ path }}}                    value, raw (trusted markup only)
 *   {{ path | enc }}                filter: URL-encode (encodeURIComponent, also encodes ! ' ( ) *)
 *   {{#if path}}..{{else}}..{{/if}} conditional (empty array / empty string / null / false are falsy)
 *   {{#unless path}}..{{/unless}}
 *   {{#each path}}..{{/each}}       loop; inside, object properties of the item are in scope
 *   {{> name key=path key="lit"}}   partial from <mode>/partials/<name>.<ext>, sees the current scope plus the given args
 *   {{#wrap name key=path}}..{{/wrap}}  layout from <mode>/layouts/<name>.<ext>; the rendered block is available as {{{ body }}}
 *   {{! comment }}
 * A block tag alone on a line removes the whole line from the output.
 */
const fs = require('fs');
const path = require('path');

const MODES = {
  html: { root: path.join(__dirname, 'html'), ext: '.html', escape: true },
  text: { root: path.join(__dirname, 'text'), ext: '.txt', escape: false },
};
const DEFAULTS_FILE = path.join(__dirname, 'defaults.json');

const astCache = new Map();
let defaultsCache = null;

/** Escape text for use in HTML content or a double-quoted attribute. */
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const FILTERS = {
  enc: v => encodeURIComponent(String(v)).replace(/[!'()*]/g, c => '%' + c.charCodeAt(0).toString(16).toUpperCase()),
};

const TAG_RE = /\{\{\{([\s\S]+?)\}\}\}|\{\{([\s\S]+?)\}\}/g;
const BLOCK_RE = /^(#|\/|else$|!)/;

/** Split source into text and tag tokens, removing lines that contain only a block tag. */
function tokenize(source) {
  const tokens = [];
  let last = 0;
  let m;
  while ((m = TAG_RE.exec(source))) {
    if (m.index > last) tokens.push({ type: 'text', value: source.slice(last, m.index) });
    if (m[1] !== undefined) tokens.push({ type: 'raw', value: m[1].trim() });
    else tokens.push({ type: 'tag', value: m[2].trim() });
    last = TAG_RE.lastIndex;
  }
  if (last < source.length) tokens.push({ type: 'text', value: source.slice(last) });

  tokens.forEach((t, i) => {
    if (t.type !== 'tag' || !(BLOCK_RE.test(t.value) || t.value.startsWith('>'))) return;
    const prev = tokens[i - 1];
    const next = tokens[i + 1];
    const prevOk = !prev || (prev.type === 'text' && /(^|\n)[ \t]*$/.test(prev.value));
    const nextOk = !next || (next.type === 'text' && /^[ \t]*\r?\n/.test(next.value));
    if (prevOk && nextOk) {
      if (prev) prev.value = prev.value.replace(/[ \t]*$/, '');
      if (next) next.value = next.value.replace(/^[ \t]*\r?\n/, '');
    }
  });
  return tokens.filter(t => t.type !== 'text' || t.value !== '');
}

/** Parse "key=path key=\"literal\"" arguments. */
function parseArgs(text) {
  const args = {};
  const re = /([A-Za-z_][\w]*)=(?:"([^"]*)"|(\S+))/g;
  let m;
  while ((m = re.exec(text))) {
    args[m[1]] = m[2] !== undefined ? { literal: m[2] } : { path: m[3] };
  }
  return args;
}

/** Build an AST from tokens. */
function parse(source, name) {
  const tokens = tokenize(source);
  const root = { children: [] };
  const stack = [{ node: root, list: root.children }];
  for (const t of tokens) {
    const top = stack[stack.length - 1];
    if (t.type === 'text') { top.list.push({ type: 'text', value: t.value }); continue; }
    if (t.type === 'raw') { top.list.push({ type: 'var', path: t.value, raw: true }); continue; }
    const v = t.value;
    if (v.startsWith('!')) continue;
    if (v.startsWith('>')) {
      const m = /^>\s*(\S+)\s*(.*)$/.exec(v);
      top.list.push({ type: 'partial', name: m[1], args: parseArgs(m[2]) });
    } else if (v.startsWith('#')) {
      const m = /^#(\w+)\s*(\S*)\s*(.*)$/.exec(v);
      const node = { type: m[1], expr: m[2], args: parseArgs(m[3]), children: [], otherwise: [] };
      top.list.push(node);
      stack.push({ node, list: node.children });
    } else if (v === 'else') {
      top.list = top.node.otherwise;
    } else if (v.startsWith('/')) {
      if (stack.length === 1 || stack[stack.length - 1].node.type !== v.slice(1)) {
        throw new Error(`Template ${name}: unexpected {{${v}}}`);
      }
      stack.pop();
    } else {
      top.list.push({ type: 'var', path: v, raw: false });
    }
  }
  if (stack.length !== 1) throw new Error(`Template ${name}: unclosed {{#${stack[stack.length - 1].node.type}}}`);
  return root.children;
}

/** Load and cache the parsed template `<mode root>/<dir>/<name><ext>`. */
function load(mode, dir, name) {
  const file = path.join(mode.root, dir, `${name}${mode.ext}`);
  let ast = astCache.get(file);
  if (!ast) {
    ast = parse(fs.readFileSync(file, 'utf8'), path.relative(__dirname, file));
    astCache.set(file, ast);
  }
  return ast;
}

/** Look a dotted path up through the scope chain (innermost first). */
function lookup(scopes, expr) {
  const [head, ...rest] = expr.split('.');
  let found = false;
  let value;
  for (let i = scopes.length - 1; i >= 0 && !found; i--) {
    const s = scopes[i];
    if (head === 'this') { if ('this' in s) { value = s.this; found = true; } }
    else if (s !== null && typeof s === 'object' && head in s) { value = s[head]; found = true; }
  }
  if (!found) return undefined;
  for (const key of rest) {
    if (value === null || value === undefined) return undefined;
    value = value[key];
  }
  return value;
}

function truthy(v) {
  if (Array.isArray(v)) return v.length > 0;
  return !!v;
}

function evalArgs(args, scopes) {
  const out = {};
  for (const [k, a] of Object.entries(args)) out[k] = a.literal !== undefined ? a.literal : lookup(scopes, a.path);
  return out;
}

function evalVar(node, scopes, mode) {
  const [expr, ...filters] = node.path.split('|').map(s => s.trim());
  let v = lookup(scopes, expr);
  if (v === undefined || v === null) v = '';
  for (const f of filters) {
    if (!FILTERS[f]) throw new Error(`Unknown template filter "${f}"`);
    v = FILTERS[f](v);
  }
  return node.raw || !mode.escape ? String(v) : escapeHtml(v);
}

function renderNodes(nodes, scopes, mode) {
  let out = '';
  for (const n of nodes) {
    switch (n.type) {
      case 'text': out += n.value; break;
      case 'var': out += evalVar(n, scopes, mode); break;
      case 'if': out += renderNodes(truthy(lookup(scopes, n.expr)) ? n.children : n.otherwise, scopes, mode); break;
      case 'unless': out += renderNodes(truthy(lookup(scopes, n.expr)) ? n.otherwise : n.children, scopes, mode); break;
      case 'each': {
        const list = lookup(scopes, n.expr) || [];
        list.forEach((item, i) => {
          const frame = Object.assign({}, item !== null && typeof item === 'object' ? item : {}, {
            this: item, '@index': i, '@number': i + 1, '@first': i === 0, '@last': i === list.length - 1,
          });
          out += renderNodes(n.children, scopes.concat([frame]), mode);
        });
        break;
      }
      case 'partial': out += renderNodes(load(mode, 'partials', n.name), scopes.concat([evalArgs(n.args, scopes)]), mode); break;
      case 'wrap': {
        const body = renderNodes(n.children, scopes, mode);
        out += renderNodes(load(mode, 'layouts', n.expr), scopes.concat([evalArgs(n.args, scopes), { body }]), mode);
        break;
      }
      default: throw new Error(`Unknown template node ${n.type}`);
    }
  }
  return out;
}

/** Shared defaults (signature, brand colour, fonts) from docs/templates/defaults.json. */
function defaults() {
  if (!defaultsCache) defaultsCache = JSON.parse(fs.readFileSync(DEFAULTS_FILE, 'utf8'));
  return defaultsCache;
}

/** Render `<mode root>/<name><ext>` with `data` on top of the shared defaults; trailing whitespace is trimmed. */
function renderIn(mode, name, data) {
  const scopes = [defaults(), data || {}];
  return renderNodes(load(mode, '.', name), scopes, mode).trimEnd();
}

/** Render docs/templates/html/<name>.html with `data` on top of the shared defaults. */
function renderTemplate(name, data) {
  return renderIn(MODES.html, name, data);
}

/** Render docs/templates/text/<name>.txt (plain-text message part) with `data` on top of the shared defaults. */
function renderText(name, data) {
  return renderIn(MODES.text, name, data);
}

module.exports = { renderTemplate, renderText, escapeHtml, TEMPLATES_ROOT: MODES.html.root, TEXT_TEMPLATES_ROOT: MODES.text.root };
