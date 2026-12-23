# 英文知识图卡中文译文合集

高质量英文多页知识图卡的中文译文合集（双语对照）。原卡来自多位英文作者——包括 [Vineer Pasam](https://x.com/vineerpasam)（@vineerpasam）、[Sumit Jha](https://x.com/_sumitjha_)、[Alex Prompter](https://x.com/alex_prompter)、[charu](https://x.com/charureadss)、[BookNote](https://x.com/booknoteapp)、[Mentality of Men](https://x.com/MentalityOfMenX) 等——中文版由 [@MaiYangAI](https://x.com/MaiYangAI) 翻译，版式与原卡一致，并在 X 上引用原帖发布。每套图卡都标明原作者，并链回原帖。

线上地址：<https://yangwenmai.github.io/cards/>

仓库：<https://github.com/yangwenmai/cards>

页面可以在中文和英文之间切换。中文显示中文图卡、标题、简介、主题和分类；英文显示原作者的英文原卡，以及英文标题、简介、主题和分类。页眉的「中文 / EN」会把语言写进地址（`#/zh/...` 或 `#/en/...`），并记在浏览器本地。已有的 `#/<slug>` 链接仍然打开同一套，语言沿用上次的选择；没有记录时，英文浏览器默认英文，其余默认中文。

首页目前收录 **106** 套图卡。可按**主题**和**作者**筛选（带实时数量），支持搜索标题 / 作者 / 主题关键词，以及最新优先等排序。主题包括：网络与系统、AI 与 Agent、软件工程、思维与决策、成长与表达。

## 增加一套

页面从 `data.json` 读取，图片用相对路径。加一套时准备两个图片目录，并在 `data.json` 里加一条记录，不用改 HTML。

1. 建目录 `images/<slug>/`（中文图）和 `images-en/<slug>/`（英文原卡）。
2. 两边都放入 `cover.webp`，以及按页序命名的 `p01.webp`、`p02.webp`……文件名和页数一致。
3. 在 `data.json` 的 `series` 数组里追加一个对象。字段与现有条目相同：
   - `slug`：与目录名一致
   - `title_zh`、`title_en`
   - `author`：原作者对象，含 `name`（显示名）、`handle`（如 `@vineerpasam`）、`url`（主页链接）。未写时页面按 Vineer Pasam / `@vineerpasam` 处理
   - `topic`、`topic_en`：主题，用于首页筛选。建议取值：`网络与系统` / Networks & Systems、`AI 与 Agent` / AI & Agents、`软件工程` / Software Engineering、`思维与决策` / Thinking & Decisions、`成长与表达` / Growth & Expression。英文标签也可写在顶层的 `topic_labels` 里
   - `tags`（可选）：额外标签字符串数组，便于搜索与扩展
   - `category`：`后端与系统设计`、`网络与基础设施`、`AI 工程`、`软件工程`、`心理与自我`、`其他` 等，用于首页分组展示。写成别的名字也会单独成组
   - `category_en`：分类的英文名。已有分类也写在 `data.json` 顶层的 `categories` 里
   - `summary_zh`、`summary_en`
   - `topics`：每一页一个中文标题，顺序与图片一致
   - `topics_en`：每一页一个英文标题，顺序与 `topics` 一致
   - `pages`：页数
   - `original_url`、`original_date`（ISO 8601）。日期用来排序、显示，以及近 7 天的「新」标记；`original_url` 链回原作者帖子
   - `mai_url`
   - `images.cover`、`images.pages`：中文图相对路径，例如 `images/<slug>/p01.webp`
   - `images_en.cover`、`images_en.pages`：英文原卡相对路径，例如 `images-en/<slug>/p01.webp`
4. 同一系列再写 `series`（系列名）和 `part`（从 1 起）。页面会把它们放在一起，中文标成「第 1 部分」「第 2 部分」，英文标成 “Part 1” “Part 2”。有英文系列名时再写 `series_en`，英文界面会用它。系列内部按部分序号排，系列与单套之间按最新日期，新的在前。
5. 有续帖再写 `mai_reply_urls`。没有内容的字段不要写，页面不会留空位。
6. 提交并推到 `main`。GitHub Actions 会发布。

`translations/<slug>.md` 是译文笔记，页面不展示，可以不放。

首页的套数、页数和最近更新日期都从 `data.json` 计算。

分享一套的地址形如 `https://yangwenmai.github.io/cards/#/zh/<slug>` 或 `#/en/<slug>`，例如 `#/zh/docker`。`#/<slug>/<页码>` 和 `#/zh/<slug>/<页码>` 会打开这一套并滚到那一页。

`index.html` 里的 `og:image` 目前用的是「十页讲后端工程（第 2 部分）」封面导出的 `og.jpg`。要换封面，替换该文件或改 meta 标签。

## 本地查看

在仓库根目录执行：

```bash
python3 -m http.server 8000
```

打开 <http://127.0.0.1:8000/> 。部署后站点在 `/cards/` 下，样式、脚本、`data.json` 和图片都是相对路径，两种地址都能对上。

## 发布

工作流是 `.github/workflows/pages.yml`，用 `actions/deploy-pages` 部署到 GitHub Pages。

仓库 **Settings → Pages → Build and deployment → Source** 需要选 **GitHub Actions**。
