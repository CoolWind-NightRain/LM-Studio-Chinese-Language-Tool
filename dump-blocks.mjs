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
blocks.forEach((b, i) => {
  if (i > 80) return;
  console.log(i, Object.keys(b).length,
    JSON.stringify(b.settingsDialogTitle || b.pageTitle || Object.values(b)[0]).slice(0, 90));
});
console.log('total', blocks.length);
