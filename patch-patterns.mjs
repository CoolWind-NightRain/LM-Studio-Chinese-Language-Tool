// 一次性维护脚本：向 dict/extra.json 追加组合式正则规则（可重复运行）。
import fs from 'node:fs';

const p = new URL('./dict/extra.json', import.meta.url);
const extra = JSON.parse(fs.readFileSync(p, 'utf8'));

const wanted = [
  ['^Fits on (.+)$', '', '适合 $1'],
  ['^Staff picks up to (.+)$', '', '编辑推荐，最高 $1'],
  ['^Currently Loaded \\((\\d+)\\)$', '', '已加载（$1）'],
  ['^Recency (↑|↓)$', '', '最近使用 $1'],
  ['^Size (↑|↓)$', '', '大小 $1'],
  ['^Downloaded (↑|↓)$', '', '已下载 $1'],
  ['^(\\d+)[\\s\\u00a0]+GPUs?[\\s\\u00a0]+detected[\\s\\u00a0]+with[\\s\\u00a0]+CUDA$', '', '检测到 $1 个 CUDA GPU'],
  ['GPUs?[\\s\\u00a0]+detected[\\s\\u00a0]+with[\\s\\u00a0]+CUDA', '', '个 CUDA GPU 已检测'],
  ['^VRAM Capacity: (.+)$', '', '显存容量：$1'],
  ['^VRAM Capacity:$', '', '显存容量：'],
  ['^• deviceId: (.+)$', '', '• 设备 ID：$1'],
  ['^• deviceId:$', '', '• 设备 ID：'],
  ['^deviceId: (.+)$', '', '设备 ID：$1'],
  ['^deviceId:$', '', '设备 ID：'],
];

const have = new Set(extra.patterns.map(r => r[0]));
let added = 0;
for (const rule of wanted) {
  if (have.has(rule[0])) continue;
  extra.patterns.push(rule);
  added++;
}

fs.writeFileSync(p, JSON.stringify(extra, null, 2) + '\n', 'utf8');
console.log('patterns total:', extra.patterns.length, 'added:', added);
