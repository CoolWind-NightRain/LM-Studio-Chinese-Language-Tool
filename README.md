# LM Studio 简体中文完整汉化（LM Studio Chinese Language Tool）

本目录（`D:\Program Files\LM Studio\LM Studio Chinese Language Tool`）包含了为 **LM Studio 0.4.29 (Build 2)** 制作完整简体中文化所需的全部工具、词表与运行时脚本。

当前构建：**5190 条词条 + 70 条正则规则 + 3 条官方译文订正**，注入到应用的文件只有两处：`resources/app/.webpack/renderer/index.html` 的一行 `<script>`（界面），以及 `resources/app/package.json` 的 `main` 指向引导文件（托盘菜单）。

---

## 1. 关于「LM Studio 的语言文件」

LM Studio 没有独立的 `zh-CN.json` 语言包，多语言资源以 `JSON.parse('{"key":"value",…}')` 的形式**内嵌**在
`resources/app/.webpack/renderer/main_window.js`（0.4.29 为 39.2 MB 的 webpack 产物）里：

| 内容 | 位置 | 说明 |
| --- | --- | --- |
| 39 套语言表（ar/bg/bn/bs/ca/cs/de/en/es/fa/fi/fr/he/hi/hr/hu/id/it/ja/ko/lt/lv/nb/nl/pl/pt-BR/pt-PT/ro/ru/sk/sl/sr/sv/tr/uk/vi/zh-Hans/zh-Hant…） | `main_window.js` 中 379 个 `JSON.parse(...)` 块 | 每种语言 10 个命名空间，顺序固定：`modelLoaderPlaceholder`、`noInstanceSelected`、`tabs\server`、`collectionsColumn`、`postDownloadActionExecutor`、`pageTitle`、`action.skipOnboarding`、`settingsDialogTitle`、`copyLmStudioLinkButton`、`chat` |
| 英语语言表 | 块 69–78 | 共 **865** 个键 |
| 官方简体中文表 | 块 339–348 | 共 **799** 个键 → 比英文**少 67 个键**（回退英文） |
| 扁平设置项表（键形如 `llm.prediction.onnx.topPSampling/title`） | 独立内嵌表 | 935 键，**只有英文** |
| 语言列表（`简体中文 (Beta)` 等） | renderer 组件内硬编码 | 设置 → 应用设置 → 语言 |
| Chromium/Electron 自带本地化 | `locales/zh-CN.pak` | 只覆盖 Electron 自身的系统级文本 |

更关键的是：**大量界面文本没有接入 i18n**（直接硬编码在 JSX 里），例如 `New Folder`、`Engine Override`、
`Splash Drafter`、`Release notes`、`2 GPUs detected with CUDA`，因此即使语言设为「简体中文」，界面仍会中英混杂。

所以「完整汉化」= 补齐官方语言表缺口 + 为所有硬编码英文提供中文覆盖。

---

## 2. 实现方案

不修改 39 MB 的业务 bundle（避免破坏应用与签名），而是：

1. `zh-cn/zh-cn.js`：由 `build.mjs` 生成的**自包含运行时汉化层**，内含完整词表、动态文本正则规则、
   官方译文订正，以及基于 `MutationObserver` 的翻译引擎。
2. 在 `resources/app/.webpack/renderer/index.html` 注入**一行** `<script>`（可一键卸载）。
3. 运行时只做「显示层替换」，不参与任何比较/判断逻辑；`pre`/`code`/`kbd`/`samp`/`textarea`/
   `contenteditable`/Monaco/CodeMirror 会自动跳过，因此不会影响聊天内容、代码与用户数据。

引擎的四层匹配（0.4.29 版新增后两层）：

| 层 | 作用 |
| --- | --- |
| 文本节点级 | 逐文本节点查词表 / 正则 |
| 属性级 | `placeholder`、`data-placeholder`、`title`、`aria-label`、`alt` |
| 不可见字符归一化 | 把 `\u00a0`、零宽字符等归一后再查表，避免 `Release\u00a0notes` 这类漏翻 |
| 叶子元素级 | React 常把一句文案拆成多个相邻文本节点（例如 `2 GPUs` + ` detected` + ` with CUDA`），此时逐节点匹配全部落空；对**没有元素子节点**的叶子元素按整段 `textContent` 再匹配一次 |

另外 `document.title` 也会被翻译（窗口标题）。

### 托盘（任务栏图标右键菜单）

渲染进程的脚本管不到托盘菜单——它由**主进程**用 `Menu.buildFromTemplate()` 创建，文本在内嵌的原生模板里。
本工具用一层极薄的引导文件接管，而不是去改 37 MB 混淆过的主进程 bundle：

1. 把 `resources/app/package.json` 的 `"main"` 指向 `./lmstudio-zh-cn-boot.js`（原文件备份为 `package.json.zh-cn.bak`）；
2. `lmstudio-zh-cn-boot.js`（源文件 `tray-shim.js`）在真正加载 `.webpack/main/index.js` **之前**，
   包装 `electron.Menu.buildFromTemplate`（递归翻译 `label` / `sublabel`）、`Tray.setToolTip`、`Tray.setTitle`；
3. 翻译只作用于固定标签，例如
   `LM Studio Server: Not Running` → `LM Studio 服务器：未运行`、
   `No Models Loaded` → `未加载模型`、
   `Start Server on Port 1234...` → `在端口 1234 上启动服务器…`、
   `Load Model` → `加载模型`、`Quit LM Studio` → `退出 LM Studio`。

模型名、端口号、动态状态值都保持原样输出；子菜单里的模型列表不翻译（模型名来自用户本地/Hugging Face）。

---

## 3. 目录结构

```
LM Studio Chinese Language Tool/
├─ dict/                       # 词表（人工翻译，按批次拆分，构建时合并）
│  ├─ part-01.json … part-18.json
│  ├─ part-09-i18n.json        #   官方语言表缺口补译
│  ├─ part-19-0-4-29.json      #   0.4.29 新增/变更文案（144 条）
│  ├─ keep-native.json         #   语言选择器里的语言名保留原样
│  ├─ extra.json               #   正则规则(patterns)、官方译文订正(polish)、手工覆盖(manual)
│  └─ GLOSSARY.md              #   术语表与风格约定
├─ src/engine.js               # 运行时翻译引擎（模板，构建时注入词表）
├─ zh-cn/
│  ├─ zh-cn.js                 # 构建产物：注入到界面的汉化脚本（约 356 KB）
│  └─ zh-CN.json               # 构建产物：纯词表（可作为独立语言文件复用）
├─ build.mjs                   # 合并词表 → 生成 zh-cn.js（自动读取应用版本号）
├─ install.mjs                 # 安装/卸载注入（--uninstall / --verify），自动计算相对路径
├─ install.ps1                 # PowerShell 安装器（界面 + 托盘，不需要 Node.js，适合分发）
├─ tray-shim.js                # 主进程托盘/菜单补丁（安装时复制为 resources/app/lmstudio-zh-cn-boot.js）
├─ install-tray.mjs            # 单独安装/卸载托盘补丁（node install-tray.mjs [--uninstall]）
├─ selfheal.ps1                # 升级后自愈（可注册登录任务）
├─ extract-strings.mjs         # 从 main_window.js 抽取 UI 字符串并与词表比对缺口
├─ analyze-i18n.mjs            # 抽取内嵌语言表，比对 en 与 zh-Hans 缺口
├─ dump-blocks.mjs             # 打印内嵌语言块的语言与键数
├─ add-029.mjs                 # 生成 part-19（0.4.29 词条，含源串校验）
├─ patch-patterns.mjs          # 幂等追加正则规则到 extra.json
├─ patch-engine.mjs            # 幂等向 engine.js 注入叶子元素兜底逻辑
├─ probe-strings.mjs           # 在 main_window.js 中定位某串的上下文
├─ find-entry.mjs              # 按中文/英文片段反查词条
├─ test-patterns.mjs           # 用构建产物里的 PATTERNS 实测正则匹配结果
├─ test-tray.mjs               # 托盘菜单翻译映射的单元测试（不需要 Electron）
├─ verify.mjs                  # 校验构建产物是否包含关键串与版本号
├─ backup/                     # 原始 index.html 备份
└─ out.*.json                  # 分析与抽取的中间产物（可删）
```

---

## 4. 使用

```powershell
cd "D:\Program Files\LM Studio\LM Studio Chinese Language Tool"

# 安装 / 重装（幂等；不需要 Node.js，适合分发；同时安装界面与托盘补丁）
powershell -ExecutionPolicy Bypass -File install.ps1
powershell -ExecutionPolicy Bypass -File install.ps1 -Uninstall   # 卸载（界面 + 托盘）
powershell -ExecutionPolicy Bypass -File install.ps1 -Verify      # 校验两者是否在位

# 升级后自愈（可选：注册登录时自动检查并补回补丁）
powershell -ExecutionPolicy Bypass -File selfheal.ps1 -Register
powershell -ExecutionPolicy Bypass -File selfheal.ps1 -Unregister

# 开发用（需要 Node，仓库内不附带 node_modules）
node build.mjs              # 改词表后重新构建
node install.mjs            # 等价的 Node 版安装器
node verify.mjs             # 校验产物
node extract-strings.mjs    # 重新统计「界面上还有哪些英文没覆盖」
```

安装后**重启 LM Studio** 生效；语言保持「设置 → 通用 → 语言 → 简体中文 (Beta)」即可。

> 排障：如果从带有 `ELECTRON_RUN_AS_NODE=1` 的终端启动 `LM Studio.exe`，Electron 会被当成纯 Node 运行，
> 进程立刻退出且没有任何窗口。启动前先 `Remove-Item Env:ELECTRON_RUN_AS_NODE`（或直接用快捷方式启动）。

---

## 5. 0.4.29 的更新内容（相对 0.4.26）

| 项目 | 变化 |
| --- | --- |
| 词条总数 | 5045 → **5190** |
| 正则规则 | 46 → **70**（新增 GPU/显存/设备 ID、排序方向、`Currently Loaded (n)`、`Fits on …`、`Staff picks up to …`、`Release notes ›`、`N models` 等） |
| 托盘菜单 | 新增主进程引导补丁（`Menu.buildFromTemplate` / `Tray.setToolTip`），任务栏图标右键菜单全部中文 |
| 官方语言表缺口 | 65 → **67 个键**（新增 `defaultContextLength` 嵌套对象、`jitTTL.subtitle`、`Failed to create folder`、`Installing in WSL...` 等，其中 61 个已补译） |
| 引擎 | 新增叶子元素兜底、不可见字符归一化、`document.title` 翻译 |
| 构建 | 版本号改为从 `resources/app/package.json` 自动读取，不再硬编码；安装器不再硬编码目录名 |

0.4.29 新特性对应的词条（示例）：`Engine Override`（引擎覆盖）、`Splash Drafter`（草稿模型）、
`Bundled MTP`、`Choose external MTP draft model`、`Changing the engine override unloads all instances of this model.`、
`RELOAD NEEDED`（需要重新加载）、`RAM + VRAM`、`Model Search now opens as a page instead of a modal.` 等。

---

## 6. 覆盖范围与边界

- ✅ 主窗口全部 React 界面：聊天、模型库、模型搜索/下载、模型服务器、LM Link、开发者工具、设置（含 0.4.29 新增的
  引擎覆盖/上下文长度/硬件页）、弹窗、提示条、右键菜单、窗口标题。
- ✅ 官方 i18n 缺失的键、以及官方译文的个别瑕疵（`token数` → `Token 数`、`留档` → `文档` 等）。
- ⚠️ 原生（非网页）部分：**托盘菜单已由主进程补丁汉化**（见上文）；系统文件选择框、部分主进程弹出的原生对话框仍为系统语言或英文。
- 托盘菜单里 `加载模型` 子菜单列出的是模型名，保持原文（模型名来自本地目录 / Hugging Face，不翻译）。
- ⚠️ 动态内容（模型名、Hugging Face 模型简介、更新日志正文、工具调用结果、日志）仍为原文。
- ⚠️ 少数由主进程/原生层拼接输出的短标签（如运行时卡片上的 `Release notes ›`）可能仍是英文，
  因为它们不是普通文本节点；需要时在 `extra.json` 的 `patterns` 里按实际渲染串补规则。
- 官方语言选择器中的语言名保留各自的本地写法（Deutsch、日本語…），符合语言选择器惯例。

---

## 7. 与 LM Studio 更新的关系

| 对象 | 会不会被更新影响 |
| --- | --- |
| 本工具目录（词表、脚本） | **一般不会**。它在安装根目录，官方更新包只覆盖 `resources/`、`*.exe`、`*.dll`、`locales/*.pak` 等自身文件；但卸载/重装、手动清理安装目录时会丢失，建议另留副本。 |
| `index.html` 里的那一行 `<script>` | **会**。更新会把 `resources/app` 换成新版内容，注入行随之消失，界面回到「官方中文 + 英文残留」。 |
| `zh-cn/zh-cn.js` 的内容 | 不会失效，但**词表按英文原文精确匹配**：新版若改措辞，对应译文就匹配不上（自动回退英文，不会出错），需要时重新跑 `extract-strings.mjs` 补词。 |

结论：**翻译内容与更新无关，但「生效状态」需要在更新后重装一次。**

1. 手动：更新后执行 `install.ps1`（一条命令）。
2. 半自动：`selfheal.ps1 -Register` 注册登录时任务，补丁缺失就自动补回。
3. 全自动：把 `LM Studio.exe` 的快捷方式改为先跑 `selfheal.ps1` 再启动应用。

---

## 8. 分发与复制

- 接收方只需要 Windows + PowerShell（不需要 Node.js，`zh-cn/zh-cn.js` 已是构建产物）。
- 把本目录放到 LM Studio 安装目录下，然后运行 `powershell -ExecutionPolicy Bypass -File install.ps1`。
- 安装器会实时计算 `index.html` 到 `zh-cn.js` 的相对路径（目录改名也不会坏），重复执行幂等；`-Uninstall` 可完整还原。
- `out.*.json`、`data/` 只是开发期中间产物，分发时可删。
- 注意：LM Studio 是闭源商业软件，本工具是**修改本地安装文件**的个人汉化；再分发请只分发本工具，并提示接收方自行承担修改安装目录的风险。
