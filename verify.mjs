// 校验构建产物包含指定词条/规则
import fs from 'node:fs';
const t = fs.readFileSync(new URL('./zh-cn/zh-cn.js', import.meta.url), 'utf8');
const needles = [
  'Fits on this device',
  'Estimating model capacity…',
  '适合 $1',
  '编辑推荐，最高 $1',
  'Engine Override',
  'Splash Drafter',
  'Bundled MTP',
  'This engine is unavailable. Choose None to restore model settings.',
];
for (const n of needles) console.log((t.includes(n) ? 'ok   ' : 'MISS ') + n);
const m = t.match(/version: '([^']+)'/);
console.log('version:', m && m[1]);
