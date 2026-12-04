// 在 main_window.js 中搜索关键串并打印上下文
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const file = 'D:/Program Files/LM Studio/resources/app/.webpack/renderer/main_window.js';
const src = fs.readFileSync(file, 'utf8');
const needles = process.argv.slice(2);

for (const n of needles) {
  let idx = 0;
  let count = 0;
  while ((idx = src.indexOf(n, idx)) !== -1 && count < 4) {
    console.log('--- ' + JSON.stringify(n) + ' @ ' + idx);
    console.log(src.slice(Math.max(0, idx - 220), idx + 220).replace(/\n/g, ' '));
    idx += n.length;
    count++;
  }
  if (count === 0) console.log('--- ' + JSON.stringify(n) + ' NOT FOUND');
}
