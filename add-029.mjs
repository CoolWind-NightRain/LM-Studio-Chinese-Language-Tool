// Generate dict/part-19-0-4-29.json for LM Studio 0.4.29.
// Every rule is matched against out.uncovered.json (exact source strings), so the
// dictionary key is always byte-identical to the string in the bundle.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const uncovered = JSON.parse(fs.readFileSync(path.join(root, 'out.uncovered.json'), 'utf8')).map(e => e.text);
const pool = new Set(uncovered);

const rules = [
  // --- 0.4.29: engine override / load settings ---
  ['Engine Override', '引擎覆盖'],
  ['Changing engine', '正在切换引擎…'],
  ['Changing the engine override unloads all instances of this model.', '更改引擎覆盖将卸载此模型的所有实例。'],
  ['The selected engine is unavailable.', '所选引擎不可用。'],
  ['The selected engine is unavailable. Open Load to change the engine.', '所选引擎不可用。请打开“加载”以更改引擎。'],
  ['This engine is unavailable. Choose None to restore model settings.', '此引擎不可用。选择“无”可恢复模型设置。'],
  ['Bundled MTP', '内置 MTP'],
  ['Splash Drafter', 'Splash 草稿模型'],
  ['Choose external MTP draft model', '选择外部 MTP 草稿模型'],
  ['Include Splash Drafter models in search results, independently of MLX.', '在搜索结果中包含 Splash 草稿模型，不受 MLX 限制。'],
  ['RELOAD NEEDED', '需要重新加载'],
  ['RAM + VRAM', '内存 + 显存'],
  ['LM Runtime', 'LM 运行环境'],
  ['(Optional)', '（可选）'],
  ['Failed to update search filter', '更新搜索筛选条件失败'],
  ['Device settings', '设备设置'],
  ['No devices in this network.', '此网络中没有设备。'],
  ['Select a device to see its details.', '选择设备以查看详情。'],

  // --- 0.4.29: default context length / JIT (i18n keys added upstream) ---
  ['Failed to create folder', '创建文件夹失败'],
  ['Installing in WSL...', '正在 WSL 中安装…'],
  ['Default Context Length', '默认上下文长度'],
  ['Model Maximum', '模型最大值'],
  ['Custom value', '自定义值'],
  ['Use the maximum context length supported by each model.', '使用每个模型支持的最大上下文长度。'],
  ['Set the default context length for loading new models. If the model\'s supported maximum context length is lower, that value will be used.', '设置加载新模型时的默认上下文长度。若模型支持的最大上下文长度更低，则使用该值。'],
  ['Invalid context length value. Using {{value}}', '上下文长度值无效，将使用 {{value}}'],
  ['Invalid context length value. Should be in the range of 1 and 2^30. Using {{value}}', '上下文长度值无效，应在 1 到 2^30 之间，将使用 {{value}}'],
  ['The higher the context length, the more memory the model will take. If you are unsure, don\'t change the default', '上下文长度越大，模型占用的内存越多。若不确定，请勿修改默认值'],
  ['JIT-loaded models will be automatically unloaded after being idle for the specified duration.', 'JIT 加载的模型在空闲达到指定时长后会自动卸载。'],

  // --- API / endpoints page ---
  ['cURL examples', 'cURL 示例'],
  ['Copy cURL command', '复制 cURL 命令'],
  ['cli reference', 'CLI 参考'],
  ['OpenAI Compatibility Endpoints', 'OpenAI 兼容端点'],
  ['OpenAI Compatibility', 'OpenAI 兼容'],
  ['Anthropic Compatibility', 'Anthropic 兼容'],
  ['Jev Compatibility Endpoints', 'Jev 兼容端点'],
  ['Jev Compatibility', 'Jev 兼容'],
  ['List available models via the OpenAI-compatible endpoint.', '通过 OpenAI 兼容端点列出可用模型。'],
  ['Send requests to Responses, Chat Completions (text and images), Completions, Embeddings, and Decisions endpoints.', '向 Responses、Chat Completions（文本与图像）、Completions、Embeddings 与 Decisions 端点发送请求。'],
  ['Send requests to Anthropic-compatible Messages endpoints.', '向 Anthropic 兼容的 Messages 端点发送请求。'],
  ['Send requests to the Jev (TypeSafe AI)-compatible Decisions endpoint', '向 Jev（TypeSafe AI）兼容的 Decisions 端点发送请求'],
  ['Answer typed questions using the Jev (TypeSafe AI)-compatible Decisions endpoint', '使用 Jev（TypeSafe AI）兼容的 Decisions 端点回答有类型的提问'],
  ['Answer typed questions with a decision model.', '使用决策模型回答有类型的提问。'],
  ['Text completion for base models (legacy OpenAI endpoint).', '基础模型的文本补全（旧版 OpenAI 端点）。'],
  ['Enforce a structured response from the model using Pydantic (Python), Zod (TypeScript), or JSON Schema', '使用 Pydantic（Python）、Zod（TypeScript）或 JSON Schema 强制模型返回结构化响应'],
  ['When you chat with a model with stream set to true, the response is sent as a stream of events using Server-Sent Events (SSE).', '当以 stream=true 与模型对话时，响应会通过服务器发送事件（SSE）以事件流形式返回。'],
  ['Run an LLM API server on localhost with LM Studio', '使用 LM Studio 在 localhost 运行 LLM API 服务器'],
  ['Build with LM Studio\'s local APIs and SDKs', '使用 LM Studio 的本地 API 与 SDK 构建'],
  ['Load an LLM, embedding model, or decision model into memory with custom configuration for inference', '将 LLM、嵌入模型或决策模型以自定义推理配置加载到内存'],
  ['Download LLMs, embedding models, and decision models', '下载 LLM、嵌入模型与决策模型'],
  ['Get a list of available models on your system, including LLMs, embedding models, and decision models.', '获取系统中可用的模型列表，包括 LLM、嵌入模型与决策模型。'],
  ['API Reference for LLMLoadModelConfig', 'LLMLoadModelConfig 的 API 参考'],
  ['API to use a draft model in speculative decoding in lmstudio-js', '在 lmstudio-js 中使用草稿模型进行推测解码的 API'],
  ['API to use a draft model in speculative decoding in lmstudio-python', '在 lmstudio-python 中使用草稿模型进行推测解码的 API'],
  ['Stop an ongoing prediction in lmstudio-js', '在 lmstudio-js 中停止正在进行的预测'],
  ['Stop an ongoing prediction in lmstudio-python', '在 lmstudio-python 中停止正在进行的预测'],
  ['Set up your lmstudio-js app or script.', '配置你的 lmstudio-js 应用或脚本。'],
  ['Set up your lmstudio-python app or script.', '配置你的 lmstudio-python 应用或脚本。'],
  ['Using lmstudio-python in REPL', '在 REPL 中使用 lmstudio-python'],
  ['You can use lmstudio-python in REPL (Read-Eval-Print Loop) to interact with LLMs, manage models, and more.', '你可以在 REPL（读取-求值-输出循环）中使用 lmstudio-python 与 LLM 交互、管理模型等。'],
  ['lmstudio-js (TypeScript SDK)', 'lmstudio-js（TypeScript SDK）'],
  ['lmstudio-python (Python SDK)', 'lmstudio-python（Python SDK）'],
  ['Getting started with LM Studio\'s Typescript / JavaScript SDK', 'LM Studio 的 TypeScript / JavaScript SDK 入门'],

  // --- lms CLI page ---
  ['Understand the differences between the LM Studio app, llmster, and lms', '了解 LM Studio 应用、llmster 与 lms 之间的区别'],
  ['Get starting with the lms command line utility.', 'lms 命令行工具入门。'],
  ['Learn where to file issues and how to contribute to the lms CLI.', '了解如何提交问题以及如何为 lms CLI 贡献代码。'],
  ['LM Studio, llmster, and lms', 'LM Studio、llmster 与 lms'],
  ['publish plugins', '发布插件'],

  // --- plugins / dev docs ---
  ['A brief introduction to making plugins for LM Studio using TypeScript.', '使用 TypeScript 为 LM Studio 制作插件的简要介绍。'],
  ['Add custom configurations to LM Studio plugins using TypeScript', '使用 TypeScript 为 LM Studio 插件添加自定义配置'],
  ['Writing generators for LM Studio plugins using TypeScript', '使用 TypeScript 为 LM Studio 插件编写生成器'],
  ['Writing prompt preprocessors for LM Studio plugins using TypeScript', '使用 TypeScript 为 LM Studio 插件编写提示词预处理器'],
  ['Writing tools providers for LM Studio plugins using TypeScript', '使用 TypeScript 为 LM Studio 插件编写工具提供者'],
  ['Using npm Dependencies', '使用 npm 依赖'],
  ['Connect external services to LM Studio via MCP.', '通过 MCP 将外部服务连接到 LM Studio。'],
  ['Connect popular services to LM Studio via MCP.', '通过 MCP 将常用服务连接到 LM Studio。'],
  ['Popular MCP Integrations', '热门 MCP 集成'],
  ['Popular Integrations', '热门集成'],
  ['MCP Integrations', 'MCP 集成'],
  ['Describe models with the cross-platform model.yaml specification.', '使用跨平台的 model.yaml 规范描述模型。'],
  ['Learn how to run Llama, DeepSeek, Qwen, Phi, and other LLMs locally with LM Studio.', '了解如何使用 LM Studio 在本地运行 Llama、DeepSeek、Qwen、Phi 等 LLM。'],
  ['Download Local Models', '下载本地模型'],
  ['Develop & Publish', '开发与发布'],
  ['Add to LM Studio Button', '添加到 LM Studio 按钮'],
  ['Choose a Cloud, Local, or Remote Model', '选择云端、本地或远程模型'],

  // --- Bionic tutorials ---
  ['Welcome to LM Studio Bionic', '欢迎使用 LM Studio Bionic'],
  ['Introducing Bionic, the AI agent designed for open models.', '隆重推出 Bionic —— 为开放模型打造的 AI 智能体。'],
  ['Projects and Sessions has moved', '“项目与会话”已迁移'],
  ['Projects and Sessions', '项目与会话'],
  ['Learn how LM Studio Bionic organizes work, conversations, files, and tabs.', '了解 LM Studio Bionic 如何组织工作、对话、文件与标签页。'],
  ['Create Your First Project', '创建你的第一个项目'],
  ['Create a project and run your first task in LM Studio Bionic.', '在 LM Studio Bionic 中创建项目并运行你的第一个任务。'],
  ['Pick where a Bionic session runs and choose a model that fits the task.', '选择 Bionic 会话的运行位置，并挑选适合任务的模型。'],
  ['Understand Credits and Usage', '了解额度与用量'],
  ['Set Up Billing and Add Credits', '设置账单并添加额度'],
  ['Sign in, manage a personal or team plan, and choose who pays for cloud model use.', '登录、管理个人或团队套餐，并选择由谁支付云端模型费用。'],
  ['Learn when Bionic uses credits and how to read the Billing and Usage page.', '了解 Bionic 何时消耗额度，以及如何查看“账单与用量”页面。'],
  ['Accounts, Plans, and Billing', '账户、套餐与账单'],
  ['Voice Input in Bionic', 'Bionic 中的语音输入'],
  ['Use voice input with local transcription in Bionic', '在 Bionic 中使用本地转写的语音输入'],
  ['Working with Documents has moved', '“处理文档”已迁移'],
  ['Working with Documents', '处理文档'],
  ['Voice Input in Bionic', 'Bionic 中的语音输入'],
  ['Voice Input', '语音输入'],
  ['Fits on this device', '适合此设备'],
  ['Estimating model capacity…', '正在估算模型容量…'],
  ['Staff picks up to ', '编辑推荐，最高 '],
  ['This engine is unavailable. Choose None to restore model settings.', '此引擎不可用。选择“无”以恢复模型设置。'],
  ['The selected engine is unavailable. Open Load to change the engine.', '所选引擎不可用。打开“加载”以更改引擎。'],
  ['The selected engine is unavailable.', '所选引擎不可用。'],
  ['Work with a local codebase using Bionic\'s search, editing, and shell tools.', '使用 Bionic 的搜索、编辑与 shell 工具处理本地代码库。'],
  ['Coding has moved', '“编码”已迁移'],
  ['This page has moved to the Agent section.', '此页面已迁移至“智能体”部分。'],
  ['This page has moved to its new location in the Bionic introduction.', '此页面已迁移至 Bionic 介绍中的新位置。'],
  ['Use LM Studio Bionic for research, writing, analysis, and document tasks.', '使用 LM Studio Bionic 完成研究、写作、分析与文档任务。'],
  ['Use skills to teach Bionic repeatable actions and specialized workflows.', '使用技能教会 Bionic 可复用的操作与专用工作流。'],
  ['Find, download, and use a local model in LM Studio Bionic.', '在 LM Studio Bionic 中查找、下载并使用本地模型。'],
  ['Introduction to model.yaml', 'model.yaml 简介'],
  ['Publish a model.yaml', '发布 model.yaml'],
  ['Decisions (System One)', '决策（System One）'],
  ['The .act() call', '.act() 调用'],
  ['How to use the .act() call to turn LLMs into autonomous agents that can perform tasks on your local machine.', '如何使用 .act() 调用把 LLM 变成可在本地机器上执行任务的自主智能体。'],
  ['Define tools to be called by the LLM, and pass them to the model in the act() call.', '定义供 LLM 调用的工具，并在 act() 调用中传给模型。'],
  ['Define tools with the tool() function and pass them to the model in the act() call.', '用 tool() 函数定义工具，并在 act() 调用中传给模型。'],
  ['Use Hermes Agent with LM Studio', '将 Hermes 智能体与 LM Studio 配合使用'],
  ['Hermes Agent', 'Hermes 智能体'],
  ['Use OpenClaw with LM Studio', '将 OpenClaw 与 LM Studio 配合使用'],
  ['Llama.cpp (Bionic)', 'Llama.cpp（Bionic）'],

  // --- LM Link ---
  ['Access models from both your local and remote devices in the model loader.', '在模型加载器中访问本地与远程设备上的模型。'],
  ['All data and communication between LM Link devices is private and secure.', 'LM Link 设备之间的所有数据与通信都是私密且安全的。'],
  ['and follow the steps to enable LM Link in the app.', '并按照以下步骤在应用中启用 LM Link。'],
  ['Introducing LM Link. ', '隆重推出 LM Link。'],

  // --- iPhone / iPad (Locally) ---
  ['iPhone or iPad', 'iPhone 或 iPad'],
  ['Locally is LM Studio\'s iPhone app.', 'Locally 是 LM Studio 的 iPhone 应用。'],
  ['Use your LM Studio models on your iPhone and iPad with Locally, the LM Studio mobile app.', '在 iPhone 与 iPad 上使用 Locally（LM Studio 移动应用）访问你的 LM Studio 模型。'],

  // --- misc UI ---
  ['sign in', '登录'],
  ['developer documentation', '开发者文档'],
  ['Hosted on ', '托管于 '],
  ['You can use LM Studio at home and at work. By continuing you agree to the ', '你可以在家中和工作中使用 LM Studio。继续即表示你同意'],
  ['the documentation.', '该文档。']
];

const out = {};
const unmatched = [];
// 长规则优先，避免 "Voice Input" 抢先吃掉 "Voice Input in Bionic"
const ordered = [...rules].sort((a, b) => b[0].length - a[0].length);
for (const [needle, zh] of ordered) {
  const hits = [...pool].filter(t => t === needle || t.startsWith(needle));
  if (!hits.length) { unmatched.push(needle); continue; }
  for (const h of hits) {
    if (out[h]) continue;
    out[h.trim()] = zh;
  }
}

// multi-line paragraphs need an explicit full-string mapping
const paragraphs = [
  ['Access models from both your local and remote devices in the model loader.\n\nYour chats remain local, while the heavy processing happens on more powerful devices you own.',
    '在模型加载器中访问本地与远程设备上的模型。\n\n聊天记录保留在本地，繁重的计算在你拥有的更强大的设备上进行。'],
  ['All data and communication between LM Link devices is private and secure.\n\nLM Link is built on top of custom Tailscale mesh VPN, so your devices are never exposed to the public Internet.',
    'LM Link 设备之间的所有数据与通信都是私密且安全的。\n\nLM Link 构建在定制的 Tailscale 网状 VPN 之上，因此你的设备永远不会暴露在公网上。'],
  ['Use LM Link to access your local models wherever you are, over a secure and end-to-end encrypted connection.\n\nSeamlessly integrated into the LM Studio experience. Launching in partnership with Tailscale.',
    '无论身在何处，都能通过安全且端到端加密的连接使用 LM Link 访问你的本地模型。\n\n它与 LM Studio 体验无缝集成，并与 Tailscale 合作推出。'],
  ['Build with LM Studio\'s local APIs and SDKs — TypeScript, Python, REST, and OpenAI, Anthropic, and Jev (TypeSafe AI)-compatible endpoints.',
    '使用 LM Studio 的本地 API 与 SDK 构建应用 —— TypeScript、Python、REST，以及 OpenAI、Anthropic 和 Jev（TypeSafe AI）兼容端点。']
];
for (const [en, zh] of paragraphs) {
  if (pool.has(en)) out[en] = zh; else unmatched.push(en.slice(0, 40));
}

// i18n-only strings (present in the English namespace tables, missing from zh-Hans)
const i18nMissing = new Set(Object.values(JSON.parse(fs.readFileSync(path.join(root, 'out.i18n-missing.json'), 'utf8'))).flatMap(v => typeof v === 'string' ? [v] : Object.values(v).filter(x => typeof x === 'string')));
const direct = [
  ['Failed to create folder', '创建文件夹失败'],
  ['Installing in WSL...', '正在 WSL 中安装…'],
  ['Default Context Length', '默认上下文长度'],
  ['Model Maximum', '模型最大值'],
  ['Custom value', '自定义值'],
  ['Use the maximum context length supported by each model.', '使用每个模型支持的最大上下文长度。'],
  ['Set the default context length for loading new models. If the model\'s supported maximum context length is lower, that value will be used.', '设置加载新模型时的默认上下文长度。若模型支持的最大上下文长度更低，则使用该值。'],
  ['Invalid context length value. Using {{value}}', '上下文长度值无效，将使用 {{value}}'],
  ['Invalid context length value. Should be in the range of 1 and 2^30. Using {{value}}', '上下文长度值无效，应在 1 到 2^30 之间，将使用 {{value}}'],
  ['The higher the context length, the more memory the model will take. If you are unsure, don\'t change the default', '上下文长度越大，模型占用的内存越多。若不确定，请勿修改默认值'],
  ['JIT-loaded models will be automatically unloaded after being idle for the specified duration.', 'JIT 加载的模型在空闲达到指定时长后会自动卸载。']
];
const stillMissing = [];
for (const [en, zh] of direct) {
  if (!i18nMissing.has(en)) { stillMissing.push(en); continue; }
  out[en] = zh;
}
if (stillMissing.length) { console.log('NOT IN i18n MISSING:', stillMissing.length); for (const s of stillMissing) console.log('  ', JSON.stringify(s)); }

// 运行时拼装的 JSX 子串（属性白名单扫不到）：直接写入，不依赖 out.uncovered.json
const forced = [
  ['Fits on this device', '适合此设备'],
  ['Estimating model capacity…', '正在估算模型容量…'],
  ['Context:', '上下文：'],
  ['Recency', '最近使用'],
  ['RAM', '内存'],
  ['VRAM', '显存'],
  ['Release notes', '发行说明'],
  ['Resource Monitor', '资源监视器'],
  ['OFF', '关'],
  ['ON', '开'],
];
for (const [en, zh] of forced) out[en] = zh;

const sorted = {};
for (const k of Object.keys(out).sort()) sorted[k] = out[k];
fs.mkdirSync(path.join(root, 'dict'), { recursive: true });
fs.writeFileSync(path.join(root, 'dict', 'part-19-0-4-29.json'), JSON.stringify(sorted, null, 2) + '\n', 'utf8');
console.log('entries:', Object.keys(sorted).length);
if (unmatched.length) { console.log('UNMATCHED RULES:', unmatched.length); for (const u of unmatched) console.log('  ', JSON.stringify(u)); }
