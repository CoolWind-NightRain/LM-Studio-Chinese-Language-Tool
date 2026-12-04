// 向 dict/extra.json 追加「发行说明」相关正则规则（可重复运行）。
import fs from 'node:fs';

const p = new URL('./dict/extra.json', import.meta.url);
const extra = JSON.parse(fs.readFileSync(p, 'utf8'));

const wanted = [
  [String.raw`^(\d+(?:\.\d+)+)\s*-\s*Release Notes$`, '', '$1 - 发行说明'],
  [String.raw`^Build (\d+)$`, '', '构建 $1'],
  [String.raw`^Release notes\s*›$`, '', '发行说明 ›'],
  [String.raw`Release notes`, 'g', '发行说明'],
  [String.raw`Release Notes`, 'g', '发行说明'],
  [String.raw`^Nvidia CUDA (.+) accelerated llama\.cpp engine$`, '', 'Nvidia CUDA $1 加速的 llama.cpp 引擎'],
  [String.raw`^(\d[\d,]*)\s+models?$`, '', '$1 个模型'],
];

const have = new Set(extra.patterns.map((r) => r[0]));
let added = 0;
for (const rule of wanted) {
  if (have.has(rule[0])) continue;
  extra.patterns.push(rule);
  added++;
}

fs.writeFileSync(p, JSON.stringify(extra, null, 2) + '\n', 'utf8');
console.log('patterns total:', extra.patterns.length, 'added:', added);
