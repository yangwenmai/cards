# 【译文】关于 Harness Engineering，你需要知道的一切 -- By Vineer

作者 Vineer（[@vineerpasam](https://x.com/vineerpasam)）

译文说明：原帖共 3 张图（2400×3000），是 Vineer 本人重做的三页版，与合集站已有的五页版 harness-engineering（原帖 2026-11-30）不是同一套。本译文不改动旧五页套。专名 harness、agent、AGENTS.md、OpenAI、Anthropic、AI、git、linter、lint、pull request、prompt、skills、review 等保留英文；Guides/Sensors 沿用旧五页译法「引导 / 检测」；RULE 徽章译「规则」。页眉系列名保留「Harness Engineering」，页码不变。

[原文链接](https://x.com/vineerpasam/status/2132379074266009978)

---

## 第 1 页

页眉：Harness Engineering　1 / 3

大标题：Harness Engineering（保留英文）
副题：怎么让 AI agent 真正干活

正文：
两个人同一天用同一个模型。一个做出能跑的软件，另一个得到一团乱。差别不在模型。

Agent 就是模型，加上它周围的一切：它读的指令、能用的工具、必须通过的检查、不许碰的东西。这层外壳就是 harness。有意去搭这层壳，就是 harness engineering。

示意图：你的 harness / 指令、工具、检查、限制 → Agent / 内置循环和工具 → 模型

### 01 引导与检测

Harness 有两类部件。引导在 agent 动手之前给它方向：指令文件、skills、文档。检测在它动手之后检查结果：测试、linter、类型检查、review，再把结果送回去，让 agent 自己改。

两边都要。只有检测，agent 会反复犯同样的错。只有引导，它永远不知道自己有没有照做。

示意图：引导（动手前）→ Agent → 检测（动手后），回路「改掉它」

规则：你给 agent 的每一条指令，都要有一条检查来证明它照做了。

---

## 第 2 页

### 02 给它地图，别给手册

据 OpenAI 说，它有个团队做出一款产品，手写代码 0 行：大约一百万行代码、1,500 个合并的 pull request，工程师从三人扩到七人。

他们第一次试的是一份巨型指令文件。失败了：规则太多，agent 分不清哪些重要。于是他们把 AGENTS.md 压到大约 100 行，做成目录，指向仓库里更深的文档。

另一半教训：不在仓库里的东西，对 agent 来说等于不存在。

示意图：仓库内 AGENTS.md ~100 lines → design/ plans/ quality/ specs/；仓库外 Slack 线程、Google 文档、在你脑子里 —— agent 看不见

规则：只要 agent 需要知道，就放进仓库。入口文件保持短，往外指。

### 03 让检查开口说话

便宜的检查每次改动都跑，几秒就完。慢而贵的检查，比如 AI review，往后放。问题越早抓住越便宜。

多数人错过的技巧：把报错信息写给 agent 看。Linter 只说 wrong，它只能猜。要是说用 lib/log 里的 logger，别用 print，下一轮就能改对。

连写这些文章的人也说，薄弱环节是检查应用是不是真满足用户需要。AI 给自己写的测试，单靠它们不够。

示意图：types / lint / tests（几秒，每次改动 · 在这里修，更便宜）→ AI review / deep tests（慢、贵、靠后）

规则：先跑便宜的检查，并让每条报错都说清楚怎么改。

---

## 第 3 页

### 04 长任务需要交接

Agent 现在能跑好几个小时，跨很多会话。每个新会话对上一轮毫无记忆，就像工程师轮班却没有交接。

放任不管，它们会想一次做完全部，过早宣布完成，还没测就勾掉功能。

Anthropic 的做法：第一个会话写出功能清单（有个应用超过 200 个功能，一开始全标成失败）和一份进度文件。之后每个会话挑一个功能，像真实用户一样端到端测试，提交，再写下停在哪里。

示意图：会话 1 → 会话 2 → 会话 3，下方「交接」：功能清单（一开始全失败）、进度文件、git 提交

规则：每个会话只做一个功能，按用户方式测完，再提交并写下停在哪里。

### 05 修 harness，别只修输出

Agent 出错时，省事的做法是改那一次输出。更好的做法是改 harness，让它回不来：一条新规则、一个新 linter、一个新测试。

Agent 也会抄它们看到的模式，坏的也抄。OpenAI 那个团队曾经每周五手工清理，后来把标准变成自动后台 agent，由它们开出小的修复 pull request。

示意图：错误 → 修输出（还会回来）／ 修 harness → 新规则 / 检查（彻底没了）

规则：Agent 同样的错犯两次，就改 harness，别改 prompt。

引语：「人类掌舵。Agent 执行。」 — OPENAI

来源：Birgitta Böckeler, martinfowler.com (Apr 2026). OpenAI Engineering, Ryan Lopopolo (Feb 2026). Anthropic Engineering, Justin Young (Nov 2025).
