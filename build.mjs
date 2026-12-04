// Build tool/zh-cn/zh-cn.js from tool/dict/*.json + tool/src/engine.js
// Usage: node build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dictDir = path.join(root, 'dict');
const outFile = path.join(root, 'zh-cn', 'zh-cn.js');

const files = fs.readdirSync(dictDir).filter(f => /^part-.*\.json$/.test(f)).sort();
const merged = {};
const dupConflicts = [];
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dictDir, f), 'utf8'));
  for (const [k, v] of Object.entries(data)) {
    if (typeof v !== 'string') { console.warn('skip non-string', f, k); continue; }
    if (!k || k !== k.trim()) { console.warn('skip padded key', f, JSON.stringify(k)); continue; }
    if (k in merged && merged[k] !== v) dupConflicts.push([f, k, merged[k], v]);
    merged[k] = v;
  }
}

// extra tables (patterns / polish / manual overrides)
const extraPath = path.join(dictDir, 'extra.json');
let extra = { patterns: [], polish: {}, manual: {} };
if (fs.existsSync(extraPath)) extra = { ...extra, ...JSON.parse(fs.readFileSync(extraPath, 'utf8')) };

for (const [k, v] of Object.entries(extra.manual || {})) merged[k] = v;

// strings that must stay in their original form (e.g. native language names in the picker)
const keepNativePath = path.join(dictDir, 'keep-native.json');
const keepNative = fs.existsSync(keepNativePath) ? JSON.parse(fs.readFileSync(keepNativePath, 'utf8')) : [];
for (const k of keepNative) if (k in merged) merged[k] = k;

// normalize trailing "..." to "…" for consistent CJK typography
for (const k of Object.keys(merged)) {
  const v = merged[k];
  if (typeof v === 'string' && v !== k && v.endsWith('...') && /[^\x00-\x7f]/.test(v)) {
    merged[k] = v.slice(0, -3) + '…';
  }
}

const sorted = {};
for (const k of Object.keys(merged).sort()) sorted[k] = merged[k];

// resolve the LM Studio version this tool is built against (e.g. "0.4.29+2" -> "0.4.29")
function detectAppVersion() {
  const candidates = [
    path.join(root, '..', 'resources', 'app', 'package.json'),
    path.join(root, '..', 'package.json')
  ];
  for (const p of candidates) {
    try {
      const v = JSON.parse(fs.readFileSync(p, 'utf8')).version;
      if (v) return String(v).split('+')[0];
    } catch { /* try next */ }
  }
  return 'unknown';
}
const appVersion = detectAppVersion();

const engine = fs.readFileSync(path.join(root, 'src', 'engine.js'), 'utf8')
  .replace('__VERSION__', new Date().toISOString().slice(0, 19).replace('T', ' ') + ' (LM Studio ' + appVersion + ')')
  .replace('__DICT__', JSON.stringify(sorted))
  .replace('__POLISH__', JSON.stringify(extra.polish || {}))
  .replace('__PATTERNS__', JSON.stringify(extra.patterns || []));

fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, engine, 'utf8');

// also emit a plain JSON language file for reference / reuse
fs.writeFileSync(path.join(root, 'zh-cn', 'zh-CN.json'), JSON.stringify(sorted, null, 2), 'utf8');

console.log('parts:', files.length, 'entries:', Object.keys(sorted).length,
  'patterns:', (extra.patterns || []).length, 'polish:', Object.keys(extra.polish || {}).length);
if (dupConflicts.length) {
  console.log('duplicate keys with different values (last wins):', dupConflicts.length);
  for (const c of dupConflicts.slice(0, 20)) console.log('  ', JSON.stringify(c));
}
const kb = (fs.statSync(outFile).size / 1024).toFixed(1);
console.log('wrote', outFile, kb + ' KB');
