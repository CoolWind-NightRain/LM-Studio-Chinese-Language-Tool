# LM Studio 简体中文本地化术语表与风格约定

## 一、保留英文（不翻译）

LM Studio、LM Link、Bionic、GGUF、MLX、llama.cpp、CUDA、ROCm、Vulkan、OpenCL、Metal、CPU、GPU、VRAM、RAM、API、REST、HTTP、HTTPS、JSON、YAML、Markdown、PDF、CSV、PNG、SVG、HTML、URL、URI、Token、Top-K、Top-P、Seed、Prompt(仅在复合技术词中)、LoRA、MoE、KV Cache、Flash Attention、JIT、MCP、SSE、OpenAI、Anthropic、Claude、GPT、Qwen、Llama、Mistral、Gemma、Phi、DeepSeek、Hugging Face、GitHub、npm、`lms`、config.ts、mcp.json、model.yaml、Mermaid、Monaco、macOS、Windows、Linux、Alt、Option、Shift、Ctrl、Cmd、Enter、Esc、Tab、DSpark、DFlash、Parakeet、Codex

## 二、固定译法

| 英文 | 中文 |
| --- | --- |
| model | 模型 |
| chat | 聊天 |
| conversation | 对话 |
| preset | 预设 |
| configuration / config | 配置 |
| settings | 设置 |
| context / context length | 上下文 / 上下文长度 |
| prompt | 提示词 |
| system prompt | 系统提示词 |
| inference | 推理 |
| reasoning | 思考过程 |
| embedding(s) | 嵌入 |
| quantization / quantized | 量化 |
| GPU offload | GPU 卸载 |
| layers | 层 |
| speculative decoding | 投机解码 |
| runtime | 运行时 |
| engine | 引擎 |
| backend | 后端 |
| server | 服务器 |
| endpoint | 端点 |
| download | 下载 |
| library | 模型库 |
| My Models | 我的模型 |
| discover | 发现 |
| developer | 开发者 |
| plugin | 插件 |
| extension pack | 扩展包 |
| tool / tool call | 工具 / 工具调用 |
| agent | 智能体 |
| file | 文件 |
| folder | 文件夹 |
| directory | 目录 |
| index / indexing | 索引 / 正在索引 |
| load / unload / eject | 加载 / 卸载 / 卸载 |
| local / remote | 本地 / 远程 |
| guardrails | 加载保护 |
| transcription / transcribe | 语音转写 / 转写 |
| vision | 视觉 |
| multimodal | 多模态 |
| tooltip | 工具提示 |
| sidebar | 侧边栏 |
| tab | 标签页 |
| dialog | 对话框 |
| onboarding | 新手引导 |
| waitlist | 候补名单 |
| workspace | 工作区 |
| project | 项目 |
| scratchpad | 暂存区 |
| release notes | 发行说明 |
| revision | 修订版本 |
| memory | 内存（VRAM 用“显存”） |
| hardware | 硬件 |
| threads | 线程 |
| batch size | 批大小 |
| temperature | 温度 |
| stop string | 停止词 |
| structured output | 结构化输出 |
| function calling | 函数调用 |
| chat template | 聊天模板 |
| toast | 提示条 |
| toast notification | 通知提示 |
| status | 状态 |
| error | 错误 |
| warning | 警告 |
| delete | 删除 |
| remove | 移除 |
| clear | 清除 |
| reset | 重置 |
| cancel | 取消 |
| confirm | 确认 |
| save | 保存 |
| apply | 应用 |
| copy | 复制 |
| paste | 粘贴 |
| refresh | 刷新 |
| reload | 重新加载 |
| retry | 重试 |
| rename | 重命名 |
| duplicate | 创建副本 |
| pin / unpin | 固定 / 取消固定 |
| preview | 预览 |
| advanced | 高级 |
| custom | 自定义 |
| default | 默认 |
| enabled / disabled | 已启用 / 已禁用 |
| on / off | 开 / 关 |
| more options | 更多选项 |
| learn more | 了解更多 |
| engine override | 引擎覆盖 |
| splash drafter | 草稿模型（Splash Drafter） |
| draft model | 草稿模型 |
| bundled MTP | 内置 MTP |
| reload needed | 需要重新加载 |
| device ID | 设备 ID |
| VRAM capacity | 显存容量 |
| VRAM / RAM | 显存 / 内存 |
| Resource Monitor | 资源监视器 |
| Load settings | 加载设置 |
| JIT loading | JIT 加载 |
| JIT TTL | JIT 的 TTL |
| release notes | 发行说明 |
| per-model | 每个模型 |
| GPU allocation | GPU 分配策略 |
| Fits on this device | 适合此设备 |
| Staff picks | 编辑推荐 |
| Files on disk / disk space | 磁盘占用 / 磁盘空间 |

## 三、风格约定

1. 使用简体中文，第二人称统一用「你」，不要用「您」。
2. 中英文/数字之间加空格，例如「Token 数」「LM Studio 应用」「8 个文件」。
3. 句子使用中文标点（，。：、）；列表项、按钮、标签、标题不加句号。
4. 省略号 ``...`` 统一改为 `…`；问号、感叹号按语义保留中文标点。
5. 保持原有格式占位符不变：`{{value}}`、`{0}`、`%s`、`<highlighted>`、`<altOptionKey />` 等原样保留。
6. 括号：原文的圆括号保留，内部内容翻译，例如 `Export as PDF (.pdf)` → `导出为 PDF (.pdf)`。
7. 保持简短，符合 UI 语言习惯；不要口语化扩写。
8. 专有名词大小写保持原样（如 `GPU`、`MCP`、`Top-K`）。
9. 已经含中文/不需要翻译的条目直接省略，不写入结果。
10. 明显属于组件演示、测试占位、Storybook 假数据（如 `Option 1`、`This is a snack`、`ToastButton`、`Lorem ipsum`）直接省略。
