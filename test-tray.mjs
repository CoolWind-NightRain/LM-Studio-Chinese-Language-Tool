// 托盘菜单翻译映射的单元测试：不启动 Electron，只验证 tray-shim.js 里的 translate()
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const req = createRequire(import.meta.url);
const src = fs.readFileSync(new URL('./tray-shim.js', import.meta.url), 'utf8');

const cut = src.indexOf('// 加载真正的入口');
if (cut < 0) throw new Error('未找到入口标记');
const head = src.slice(0, cut);

const factory = new Function(
  'require',
  'module',
  'exports',
  'pth',
  head + '\nreturn translate;'
);

const translate = factory(
  (id) => (id === 'path' ? path : {}),
  { exports: {} },
  {},
  path
);

const cases = [
  ['LM Studio Server: Not Running', 'LM Studio 服务器：未运行'],
  ['LM Studio Server: Running on port 1234', 'LM Studio 服务器：运行于端口 1234'],
  ['No Models Loaded', '未加载模型'],
  ['Start Server on Port 1234...', '在端口 1234 上启动服务器…'],
  ['Stop Server', '停止服务器'],
  ['Load Model', '加载模型'],
  ['Quit LM Studio', '退出 LM Studio'],
  ['Open LM Studio', '打开 LM Studio'],
  ['deepseek-v4-pro-qwen3.5', 'deepseek-v4-pro-qwen3.5'],
  ['Copy', '复制'],
];

let fail = 0;
for (const [input, want] of cases) {
  const got = translate(input);
  const ok = got === want;
  if (!ok) fail++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${input}  ->  ${got}`);
}
console.log(fail === 0 ? '\n全部通过' : `\n失败 ${fail} 项`);
process.exit(fail === 0 ? 0 : 1);
