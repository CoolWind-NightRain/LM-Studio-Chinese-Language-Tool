// 查找含指定中文片段的词条，便于微调措辞
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const dictDir = path.join(root, 'dict');
const files = fs.readdirSync(dictDir).filter(f => f.endsWith('.json'));
const needle = process.argv[2] || '个本地模型';

for (const f of files) {
  const data = JSON.parse(fs.readFileSync(path.join(dictDir, f), 'utf8'));
  for (const [k, v] of Object.entries(data)) {
    if (typeof v !== 'string') continue;
    if (k.includes(needle) || v.includes(needle)) console.log(f, '|', JSON.stringify(k), '=>', JSON.stringify(v));
  }
}
