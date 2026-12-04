// LM Studio 简体中文汉化 —— 主进程托盘/菜单补丁（由 LM Studio Chinese Language Tool 安装）
// 原理：在真正的 Electron 主进程入口之前接管 require，对 Menu.buildFromTemplate 的
// label 与 Tray 的 tooltip 做显示层翻译。不修改任何 LM Studio 自身文件，卸载时只需还原 package.json。
'use strict';

const path = require('path');

let electron = null;
try {
  electron = require('electron');
} catch (e) {
  electron = null;
}

const EXACT = new Map([
  ['No Models Loaded', '未加载模型'],
  ['Load Model', '加载模型'],
  ['Load a Model', '加载模型'],
  ['Quit LM Studio', '退出 LM Studio'],
  ['Open LM Studio', '打开 LM Studio'],
  ['Show LM Studio', '显示 LM Studio'],
  ['Hide LM Studio', '隐藏 LM Studio'],
  ['Stop Server', '停止服务器'],
  ['Start Server', '启动服务器'],
  ['Settings', '设置'],
  ['Settings...', '设置…'],
  ['Settings…', '设置…'],
  ['About LM Studio', '关于 LM Studio'],
  ['Check for Updates', '检查更新'],
  ['Check for Updates...', '检查更新…'],
  ['Check for Updates…', '检查更新…'],
  ['Developer Mode', '开发者模式'],
  ['Copy', '复制'],
  ['Paste', '粘贴'],
  ['Cut', '剪切'],
  ['Select All', '全选'],
]);

const RULES = [
  [/^LM Studio Server:\s*Not Running$/, 'LM Studio 服务器：未运行'],
  [/^LM Studio Server:\s*Running on port (\d+)$/, 'LM Studio 服务器：运行于端口 $1'],
  [/^Start Server on Port (\d+)\s*(\.{3}|…)?$/, '在端口 $1 上启动服务器…'],
  [/^Stop Server on Port (\d+)$/, '停止端口 $1 上的服务器'],
  [/^LM Studio Server:\s*(.+)$/, 'LM Studio 服务器：$1'],
  [/([\d,]+)\s+models?\s+loaded/i, '已加载 $1 个模型'],
];

function translate(text) {
  if (typeof text !== 'string' || !text) return text;
  const t = text.trim();
  if (!t) return text;
  if (EXACT.has(t)) return EXACT.get(t);
  for (let i = 0; i < RULES.length; i++) {
    const re = RULES[i][0];
    if (re.test(t)) return t.replace(re, RULES[i][1]);
  }
  return text;
}

function walkTemplate(items, depth) {
  if (!Array.isArray(items) || depth > 6) return;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item || typeof item !== 'object') continue;
    if (typeof item.label === 'string') item.label = translate(item.label);
    if (typeof item.sublabel === 'string') item.sublabel = translate(item.sublabel);
    if (Array.isArray(item.submenu)) walkTemplate(item.submenu, depth + 1);
    else if (item.submenu && Array.isArray(item.submenu.items)) walkTemplate(item.submenu.items, depth + 1);
  }
}

try {
  if (electron && electron.Menu && typeof electron.Menu.buildFromTemplate === 'function') {
    const original = electron.Menu.buildFromTemplate.bind(electron.Menu);
    electron.Menu.buildFromTemplate = function (template) {
      try {
        walkTemplate(template, 0);
      } catch (e) {
        /* 翻译失败时保持原样 */
      }
      return original(template);
    };
  }

  if (electron && electron.Tray && electron.Tray.prototype) {
    const proto = electron.Tray.prototype;
    const origTip = proto.setToolTip;
    if (typeof origTip === 'function') {
      proto.setToolTip = function (text) {
        try {
          return origTip.call(this, translate(text));
        } catch (e) {
          return origTip.call(this, text);
        }
      };
    }
    const origTitle = proto.setTitle;
    if (typeof origTitle === 'function') {
      proto.setTitle = function (text, ...rest) {
        try {
          return origTitle.call(this, translate(text), ...rest);
        } catch (e) {
          return origTitle.call(this, text, ...rest);
        }
      };
    }
  }
} catch (e) {
  /* 任何异常都不影响应用启动 */
}

// 加载真正的入口
require(path.join(__dirname, '.webpack', 'main', 'index.js'));
