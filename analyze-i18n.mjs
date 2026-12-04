// Compare English vs zh-Hans i18next namespace blocks in LM Studio's bundle.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.resolve(root, '..', 'resources', 'app', '.webpack', 'renderer', 'main_window.js'), 'utf8');

function extractBlocks() {
  const blocks = [];
  const needle = "JSON.parse('";
  let i = 0;
  while ((i = src.indexOf(needle, i)) >= 0) {
    let j = i + needle.length, raw = '';
    while (j < src.length) {
      const c = src[j];
      if (c === '\\') { raw += c + src[j + 1]; j += 2; continue; }
      if (c === "'") { j++; break; }
      raw += c; j++;
    }
    let data = null;
    try { data = JSON.parse(eval("('" + raw + "')")); } catch { }
    if (data && typeof data === 'object' && !Array.isArray(data)) blocks.push(data);
    i = j;
  }
  return blocks;
}

const blocks = extractBlocks();
const idxOf = (pred) => blocks.findIndex(pred);
const enIdx = idxOf(b => b.settingsDialogTitle === 'App Settings');
const zhIdx = idxOf(b => b.settingsDialogTitle === '应用设置');
console.log('en anchor', enIdx, 'zh anchor', zhIdx);

function windowAround(anchor, back, fwd) {
  const win = [];
  for (let i = anchor - back; i <= anchor + fwd; i++) win.push(blocks[i]);
  return win;
}
const enWin = windowAround(enIdx, 7, 2);
const zhWin = windowAround(zhIdx, 7, 2);

const enAll = {}, zhAll = {};
enWin.forEach(b => Object.assign(enAll, b));
zhWin.forEach(b => Object.assign(zhAll, b));
console.log('en keys', Object.keys(enAll).length, 'zh keys', Object.keys(zhAll).length);

const missing = Object.keys(enAll).filter(k => !(k in zhAll));
const same = Object.keys(zhAll).filter(k => zhAll[k] === enAll[k] && /[A-Za-z]{3}/.test(enAll[k] || ''));
console.log('missing', missing.length, 'identical', same.length);

const outMissing = {};
for (const k of missing) outMissing[k] = enAll[k];
fs.writeFileSync(path.join(root, 'out.i18n-en.json'), JSON.stringify(enAll, null, 2), 'utf8');
fs.writeFileSync(path.join(root, 'out.i18n-zh.json'), JSON.stringify(zhAll, null, 2), 'utf8');
fs.writeFileSync(path.join(root, 'out.i18n-missing.json'), JSON.stringify(outMissing, null, 2), 'utf8');

// dict coverage: which missing English values already have a translation in dict
const dictDir = path.join(root, 'dict');
const dict = {};
for (const f of fs.readdirSync(dictDir).filter(f => /^part-.*\.json$/.test(f))) Object.assign(dict, JSON.parse(fs.readFileSync(path.join(dictDir, f), 'utf8')));
Object.assign(dict, JSON.parse(fs.readFileSync(path.join(dictDir, 'extra.json'), 'utf8')).manual || {});

let covered = 0;
for (const k of missing) {
  const v = enAll[k];
  const has = Object.prototype.hasOwnProperty.call(dict, v);
  if (has) covered++;
  console.log(`${has ? 'DICT ' : 'TODO '} ${k} => ${JSON.stringify(v)}`);
}
console.log('missing covered by dict:', covered, '/', missing.length);
console.log('--- identical ---');
for (const k of same) console.log('SAME', k, '=>', JSON.stringify(enAll[k]));
