// Install / uninstall the zh-CN runtime layer into LM Studio's renderer index.html.
// Usage: node install.mjs [--uninstall]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const appDir = path.resolve(root, '..');
const indexPath = path.join(appDir, 'resources', 'app', '.webpack', 'renderer', 'index.html');
const backupDir = path.join(root, 'backup');
const backupPath = path.join(backupDir, 'index.html');

const START = '<!-- lmstudio-zh-cn:start -->';
const END = '<!-- lmstudio-zh-cn:end -->';

// 路径按“工具目录相对 renderer 目录”实时计算，工具目录改名后无需改代码
const rendererDir = path.dirname(indexPath);
const relDir = path
  .relative(rendererDir, root)
  .split(path.sep)
  .map(encodeURIComponent)
  .join('/');
const SCRIPT_SRC = `${relDir}/zh-cn/zh-cn.js`;
const TAG = `${START}<script src="${SCRIPT_SRC}"></script>${END}`;
const uninstall = process.argv.includes('--uninstall');

if (!fs.existsSync(indexPath)) {
  console.error('index.html not found:', indexPath);
  process.exit(1);
}
let html = fs.readFileSync(indexPath, 'utf8');

if (uninstall) {
  if (!html.includes(START)) { console.log('补丁未安装，无需卸载'); process.exit(0); }
  html = html.replace(new RegExp(`${START}[\\s\\S]*?${END}`, 'g'), '');
  fs.writeFileSync(indexPath, html, 'utf8');
  console.log('已卸载汉化层');
  process.exit(0);
}

if (!fs.existsSync(path.join(root, 'zh-cn', 'zh-cn.js'))) {
  console.error(`缺少 ${path.join(root, 'zh-cn', 'zh-cn.js')}，请先运行 node build.mjs`);
  process.exit(1);
}

fs.mkdirSync(backupDir, { recursive: true });
if (!fs.existsSync(backupPath) && !html.includes(START)) {
  fs.copyFileSync(indexPath, backupPath);
  console.log('已备份原始 index.html ->', backupPath);
}

if (html.includes(START)) {
  html = html.replace(new RegExp(`${START}[\\s\\S]*?${END}`, 'g'), TAG);
} else {
  const anchor = '<script defer="defer" src="main_window.js"></script>';
  if (!html.includes(anchor)) {
    console.error('未找到注入锚点，index.html 结构可能已变化');
    process.exit(1);
  }
  html = html.replace(anchor, TAG + anchor);
}
fs.writeFileSync(indexPath, html, 'utf8');
console.log('已安装汉化层 ->', indexPath);
console.log('注入内容:', TAG);
