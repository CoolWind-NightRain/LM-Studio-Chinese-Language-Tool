// Refined UI-string coverage scan for LM Studio 0.4.29.
// Only strings that plausibly render in the UI (children / placeholder / title /
// aria-label / label / description / tooltip / message ...), minus identifiers,
// CSS tokens and enum values. Writes out.uncovered.json.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.resolve(root, '..', 'resources', 'app', '.webpack', 'renderer', 'main_window.js'), 'utf8');

const UI_PROPS = new Set([
  'children', 'placeholder', 'data-placeholder', 'title', 'aria-label', 'alt',
  'label', 'description', 'tooltip', 'message', 'heading', 'subtitle', 'caption',
  'confirmText', 'cancelText', 'helperText', 'errorText', 'emptyText', 'header'
]);

function scan() {
  const out = new Map();
  let i = 0;
  const n = src.length;
  while (i < n) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { const k = src.indexOf('\n', i); i = k < 0 ? n : k + 1; continue; }
    if (c === '/' && src[i + 1] === '*') { const k = src.indexOf('*/', i + 2); i = k < 0 ? n : k + 2; continue; }
    if (c === '"' || c === "'" || c === '`') {
      const q = c;
      let j = i + 1, val = '', dynamic = false;
      while (j < n) {
        const ch = src[j];
        if (ch === '\\') {
          const e = src[j + 1];
          if (e === 'n') val += '\n';
          else if (e === 't') val += '\t';
          else if (e === 'r') val += '\r';
          else if (e === 'u') {
            if (src[j + 2] === '{') { dynamic = true; j = src.indexOf('}', j) + 1; continue; }
            const hex = src.slice(j + 2, j + 6);
            if (/^[0-9a-fA-F]{4}$/.test(hex)) val += String.fromCharCode(parseInt(hex, 16));
            j += 6; continue;
          } else if (e === 'x') {
            const hex = src.slice(j + 2, j + 4);
            if (/^[0-9a-fA-F]{2}$/.test(hex)) val += String.fromCharCode(parseInt(hex, 16));
            j += 4; continue;
          } else val += e;
          j += 2; continue;
        }
        if (ch === q) { j++; break; }
        if (q === '`' && ch === '$' && src[j + 1] === '{') { dynamic = true; j += 2; let depth = 1; while (j < n && depth) { if (src[j] === '{') depth++; else if (src[j] === '}') depth--; j++; } continue; }
        if (ch === '\n' && q !== '`') { j = i; break; }
        val += ch; j++;
      }
      if (j > i) {
        if (!dynamic && val) {
          const before = src.slice(Math.max(0, i - 60), i);
          const m = /([A-Za-z_$][\w$.-]*)\s*:\s*$/.exec(before);
          const prop = m ? m[1] : null;
          if (prop && UI_PROPS.has(prop)) {
            const rec = out.get(val) || { count: 0, props: new Set() };
            rec.count++; rec.props.add(prop);
            out.set(val, rec);
          }
        }
        i = j;
        continue;
      }
    }
    i++;
  }
  return out;
}

const dictDir = path.join(root, 'dict');
const dict = {};
for (const f of fs.readdirSync(dictDir).filter(f => /^part-.*\.json$/.test(f))) Object.assign(dict, JSON.parse(fs.readFileSync(path.join(dictDir, f), 'utf8')));
const extra = JSON.parse(fs.readFileSync(path.join(dictDir, 'extra.json'), 'utf8'));
Object.assign(dict, extra.manual || {});
const patterns = (extra.patterns || []).map(p => { try { return new RegExp(p[0], p[1] || ''); } catch { return null; } }).filter(Boolean);
const covered = (s) => Object.prototype.hasOwnProperty.call(dict, s) || patterns.some(re => { re.lastIndex = 0; return re.test(s); });

const IDENT = /^[a-z][A-Za-z0-9]*$/;
const CSS = /^(-?[a-z]+(-[a-z0-9]+)+|[a-z]+[A-Z][A-Za-z0-9]*)$/;
const FLAG = /^[A-Z][a-zA-Z]*$/;

const kept = [];
for (const [s, rec] of scan()) {
  if (s.length < 2 || s.length > 300) continue;
  if (!/[A-Za-z]{2,}/.test(s)) continue;
  if (!/^[A-Za-z0-9"'(\[]/.test(s)) continue;
  if (/[{}<>;$`\\]|=>|<\/|function\s*\(|\.js\b|\.ts\b|px\b|rgba?\(/.test(s)) continue;
  if (IDENT.test(s)) continue;
  if (CSS.test(s)) continue;
  if (FLAG.test(s) && s.length < 14) continue;
  if (/^(https?:|\/|\.\/|@|\d|#)/.test(s)) continue;
  if (/^[\d.,\s%]+$/.test(s)) continue;
  kept.push({ text: s, count: rec.count, props: [...rec.props] });
}

kept.sort((a, b) => b.count - a.count || a.text.localeCompare(b.text));
const uncovered = kept.filter(k => !covered(k.text));
fs.writeFileSync(path.join(root, 'out.covered.json'), JSON.stringify(kept.filter(k => covered(k.text)), null, 2), 'utf8');
fs.writeFileSync(path.join(root, 'out.uncovered.json'), JSON.stringify(uncovered, null, 2), 'utf8');
console.log('ui strings:', kept.length, '| covered:', kept.length - uncovered.length, '| uncovered:', uncovered.length);
for (const u of uncovered) console.log(`${String(u.count).padStart(3)} [${u.props.join(',')}] ${JSON.stringify(u.text)}`);
