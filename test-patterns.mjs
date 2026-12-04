// 用构建产物里的 PATTERNS 实测匹配行为
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const src = fs.readFileSync(path.join(root, 'zh-cn', 'zh-cn.js'), 'utf8');
const m = src.match(/var PATTERNS = (\[[\s\S]*?\]);\n/);
if (!m) { console.log('PATTERNS not found'); process.exit(1); }
const PATTERNS = JSON.parse(m[1]);
console.log('patterns:', PATTERNS.length);
const tests = [
  '2 GPUs detected with CUDA',
  'VRAM Capacity: ',
  'VRAM Capacity:',
  'deviceId: ',
  '• deviceId: ',
  '1 GPU detected with CUDA',
];
for (const t of tests) {
  let hit = null;
  for (const p of PATTERNS) {
    let re;
    try { re = new RegExp(p[0], p[1] || ''); } catch { continue; }
    if (re.test(t)) { hit = t.replace(re, p[2]); break; }
  }
  console.log(JSON.stringify(t), '->', hit === null ? 'NO MATCH' : JSON.stringify(hit));
}
