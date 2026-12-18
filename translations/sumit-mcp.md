# 一篇讲懂 MCP（Model Context Protocol）—— Sumit Jha 七页（番外）

来源：https://x.com/_sumitjha_/status/2132309609276928479 （Sumit Jha @_sumitjha_，2026-12-14 11:00 北京时间）
原帖：Understand MCP (Model Context Protocol) in 1 Post.
原图 7 张，都是 1080×1350。中文卡尺寸相同。卡面专名保留英文，水印 @_sumitjha_ 保留原样，卡面不写【译文】。
页眉的「N / 7 •」保留原图像素，只替换后面的文字。
原样保留、没有改动的英文：GitHub、MCP、N × M、N + M、LLM、Client A/B/C、Server A/B/C、Tools、Resources、Prompts、stdio、Streamable HTTP、initialize、tools/list、tools/call、序号 1–5、p6 整段配置代码、水印。

## 第 1 页
- 1 / 7 • THE BIG PICTURE → 1 / 7 • 全局视角
- What is MCP? → 什么是 MCP？
- Model Context Protocol is an open standard for connecting AI apps to tools and data. One protocol replaces custom integrations. → Model Context Protocol 是一个开放标准，用来把 AI 应用连接到工具和数据。一个协议，取代各种定制集成。
- Without MCP / Every app needs a custom integration for every tool / N × M → 没有 MCP / 每个应用都要为每个工具单独做集成 / N × M
- With MCP / Apps and tools speak one shared protocol / N + M → 有了 MCP / 应用和工具说同一套协议 / N + M
- AI app ↔ MCP ↔ GitHub / Database / Files → AI 应用 ↔ MCP ↔ GitHub / 数据库 / 文件
- Think of it as USB-C for AI tools. → 可以把它看成 AI 工具的 USB-C。
- The idea: MCP is a standard plug between AI apps and tools. → 要点：MCP 是 AI 应用和工具之间的标准插头。
- Use it: Build a tool once as an MCP server and reuse it in any compatible app. → 怎么用：把工具做成 MCP server，只做一次，就能在任何兼容的应用里复用。

## 第 2 页
- 2 / 7 • WHO TALKS TO WHOM → 2 / 7 • 谁和谁对话
- Architecture → 架构
- An MCP host runs one client per server. Each client keeps a dedicated connection to its own server. → MCP host 为每个 server 运行一个 client。每个 client 和自己的 server 保持一条专用连接。
- HOST (your AI app, IDE, or agent) → HOST（你的 AI 应用、IDE 或 agent）
- LLM；Client A / B / C → 保留
- Server A Files / Server B GitHub / Server C Database → Server A 文件 / Server B GitHub / Server C 数据库
- Messages use JSON-RPC 2.0. → 消息使用 JSON-RPC 2.0。
- The idea: Host owns the app. Clients connect. Servers expose. → 要点：Host 掌管应用，Client 负责连接，Server 对外提供能力。
- Use it: Add a capability by adding a server. You don't change the host. → 怎么用：要加一项能力，就加一个 server，不用改 host。

## 第 3 页
- 3 / 7 • WHAT SERVERS OFFER → 3 / 7 • Server 能提供什么
- What Servers Expose → Server 提供的能力
- A server can offer three kinds of capabilities. Each one is controlled by a different part of the system. → 一个 server 可以提供三类能力，每一类由系统里不同的部分控制。
- Tools: Actions the model can call: run a query, create an issue / Controlled by the model → Tools：模型可以调用的操作：执行查询、创建 issue / 由模型控制
- Resources: Data to read: files, records, docs / Controlled by the app → Resources：可读取的数据：文件、记录、文档 / 由应用控制
- Prompts: Reusable templates, like a code review flow / Controlled by the user → Prompts：可复用的模板，比如代码审查流程 / 由用户控制
- The idea: Tools act. Resources inform. Prompts guide. → 要点：Tools 执行，Resources 提供信息，Prompts 引导。
- Use it: Most servers start with tools. Add resources when data needs to be read. → 怎么用：大多数 server 从 tools 起步。需要读数据时，再加 resources。

## 第 4 页
- 4 / 7 • HOW THEY CONNECT → 4 / 7 • 它们怎么连接
- Transports → 传输方式
- A transport is how client and server exchange messages. The choice depends on where the server runs. → Transport 是 client 和 server 交换消息的方式。选哪种，取决于 server 在哪里运行。
- stdio: The host launches the server as a local process and talks over standard input and output. / Best for local tools → stdio：host 把 server 作为本地进程启动，通过标准输入和输出通信。/ 适合本地工具
- Streamable HTTP: The server runs remotely and the client connects over HTTP, with streaming responses. / Best for shared or hosted tools → Streamable HTTP：server 在远端运行，client 通过 HTTP 连接，响应以流式返回。/ 适合共享或托管的工具
- Same messages either way. Only the pipe changes. → 两种方式消息都一样，变的只是管道。
- The idea: The protocol stays the same. The transport changes. → 要点：协议不变，变的是 transport。
- Use it: Use stdio for local dev. Use HTTP with auth for remote servers. → 怎么用：本地开发用 stdio。远程 server 用带鉴权的 HTTP。

## 第 5 页
- 5 / 7 • WHAT HAPPENS AT RUNTIME → 5 / 7 • 运行时发生了什么
- The Request Flow → 请求流程
- Every MCP session follows the same lifecycle: connect, discover what's available, then call. → 每个 MCP 会话都走同一套生命周期：先连接，再发现有哪些可用，然后调用。
- 1 initialize — Client and server agree on capabilities → 1 initialize — Client 和 server 协商各自支持的能力
- 2 tools/list — Client asks what tools exist → 2 tools/list — Client 询问有哪些工具
- 3 Model decides — LLM picks a tool and arguments → 3 模型决策 — LLM 选出工具和参数
- 4 tools/call — Client sends the call to the server → 4 tools/call — Client 把调用发给 server
- 5 Result — Output goes back into the LLM context → 5 结果 — 输出回到 LLM 的上下文里
- This feeds the same agent loop from the Harness carousel. → 这一步接入的，就是 Harness 那组图里讲的同一个 agent loop。
- The idea: Discover first, then call. → 要点：先发现，再调用。
- Use it: The model sees tool names and descriptions, so write them clearly. → 怎么用：模型看得到工具名和描述，所以要把它们写清楚。

## 第 6 页
- 6 / 7 • BUILD YOUR OWN → 6 / 7 • 自己动手做
- Building a Server → 构建一个 Server
- A basic server needs three things: a clear tool definition, a handler, and a transport. Official SDKs handle the protocol. → 一个基础 server 需要三样东西：清晰的工具定义、一个 handler 和一个 transport。协议部分交给官方 SDK 处理。
- 1 Define: Name, description, input schema → 1 定义：名称、描述、输入 schema
- 2 Handle: Run logic, return content → 2 处理：执行逻辑，返回内容
- 3 Serve: Start over stdio or HTTP → 3 运行：通过 stdio 或 HTTP 启动
- REGISTER IT IN THE HOST (example config) → 在 HOST 中注册（示例配置）
- 配置代码 { "mcpServers": … } → 原样保留
- Config format varies by host. → 不同 host 的配置格式不一样。
- The idea: Define a tool, handle the call, serve it. → 要点：定义工具，处理调用，把它跑起来。
- Use it: Start with one small, useful tool. Test it in a real host. → 怎么用：从一个小而有用的工具开始，在真实的 host 里测试。

## 第 7 页
- 7 / 7 • BEFORE YOU SHIP → 7 / 7 • 上线之前
- Security → 安全
- MCP gives models real power. Treat every server and tool output as input you must not blindly trust. → MCP 给了模型真正的权力。每个 server 和工具的输出，都要当作不能盲目信任的输入。
- Prompt injection — Tool results can contain hidden instructions → 提示词注入 — 工具结果里可能藏着指令
- Over-broad access — Server can do more than the task needs → 权限过宽 — server 能做的事超出任务所需
- Untrusted servers — Third-party code runs with your access → 不可信的 server — 第三方代码以你的权限运行
- Silent actions — Risky calls run without anyone seeing → 静默操作 — 高风险调用在没人看到时执行
- Fix: least privilege, human approval, vetted servers, auth on remote → 对策：最小权限、人工审批、审核过的 server、远程加鉴权
- The idea: A connected tool is also an attack surface. → 要点：接入的工具，也是攻击面。
- Use it: Require approval for risky actions and only install servers you trust. → 怎么用：高风险操作要人工审批，只安装你信任的 server。
