// 安装/卸载「主进程托盘菜单汉化」补丁。
// 用法：node install-tray.mjs [--uninstall]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));           // 工具目录
const appDir = path.join(root, '..', 'resources', 'app');
const pkgPath = path.join(appDir, 'package.json');
const pkgBackup = pkgPath + '.zh-cn.bak';
const bootSrc = path.join(root, 'tray-shim.js');
const bootDst = path.join(appDir, 'lmstudio-zh-cn-boot.js');
const BOOT_MAIN = './lmstudio-zh-cn-boot.js';

const uninstall = process.argv.includes('--uninstall');

const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
const current = pkg.main;

if (uninstall) {
  if (fs.existsSync(pkgBackup)) {
    fs.copyFileSync(pkgBackup, pkgPath);
    fs.unlinkSync(pkgBackup);
    console.log('已还原 package.json 的 main:', JSON.parse(fs.readFileSync(pkgPath, 'utf8')).main);
  } else if (current === BOOT_MAIN) {
    pkg.main = './.webpack/main/index.js';
    fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), 'utf8');
    console.log('已把 main 改回 ./.webpack/main/index.js');
  } else {
    console.log('未发现托盘补丁，跳过。');
  }
  if (fs.existsSync(bootDst)) fs.unlinkSync(bootDst);
  console.log('托盘菜单汉化已卸载（重启 LM Studio 生效）。');
  process.exit(0);
}

if (current === BOOT_MAIN) {
  // 已安装：只刷新补丁文件
  fs.copyFileSync(bootSrc, bootDst);
  console.log('托盘补丁已是最新，已刷新 boot 文件。');
  process.exit(0);
}

if (!fs.existsSync(pkgBackup)) fs.copyFileSync(pkgPath, pkgBackup);
fs.copyFileSync(bootSrc, bootDst);
pkg.main = BOOT_MAIN;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2), 'utf8');
console.log('已安装托盘菜单汉化：main ->', pkg.main);
console.log('备份：', pkgBackup);
console.log('重启 LM Studio 生效。');
