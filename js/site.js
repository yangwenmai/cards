/* 首页和单套页面由 data.json 驱动。中文图在 images/，英文原卡在 images-en/。 */
"use strict";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const CATEGORY_ORDER = ["后端与系统设计", "网络与基础设施", "AI 工程", "软件工程", "心理与自我", "其他"];
const TOPIC_ORDER = ["网络与系统", "AI 与 Agent", "软件工程", "思维与决策", "成长与表达"];
const DEFAULT_AUTHOR = {
  name: "Vineer Pasam",
  handle: "@vineerpasam",
  url: "https://x.com/vineerpasam"
};
const ALL = "全部";

const homeEl = document.getElementById("home");
const setEl = document.getElementById("set");
const catalogEl = document.getElementById("catalog");
const statsEl = document.getElementById("stats");
const authorFiltersEl = document.getElementById("author-filters");
const topicFiltersEl = document.getElementById("topic-filters");
const resultEl = document.getElementById("result");
const searchEl = document.getElementById("q");
const sortEl = document.getElementById("sort");
const resetEl = document.getElementById("reset-filters");
const lightbox = document.getElementById("lightbox");
const lbDialog = document.getElementById("lb-dialog");
const lbStage = document.getElementById("lb-stage");
const lbImg = document.getElementById("lb-img");
const lbCount = document.getElementById("lb-count");
const lbTopic = document.getElementById("lb-topic");
const lbPrev = document.getElementById("lb-prev");
const lbNext = document.getElementById("lb-next");
const lbZoomIn = document.getElementById("lb-zoom-in");
const lbZoomOut = document.getElementById("lb-zoom-out");
const lbClose = document.getElementById("lb-close");

const state = {
  items: [],
  categories: {},
  topicLabels: {},
  lang: "zh",
  author: ALL,
  topic: ALL,
  sort: "newest",
  q: "",
  homeScroll: 0,
  booted: false,
  currentSlug: "",
  lbItem: null,
  lbIndex: 0,
  lbReturn: null,
  scale: 1,
  tx: 0,
  ty: 0
};

function t(key) {
  const en = state.lang === "en";
  const text = {
    brand: en ? "Knowledge Cards" : "知识图卡",
    siteTitle: en ? "English Knowledge Cards — Chinese Translations" : "英文知识图卡中文译文合集",
    sets: en ? "sets" : "套",
    pages: en ? "pages" : "页",
    updated: en ? "Updated" : "最近更新",
    all: en ? "All" : "全部",
    search: en ? "Search title, author, topic…" : "搜索标题、作者、主题…",
    empty: en ? "No matching cards" : "没有匹配的图卡",
    missing: en ? "No such set" : "没有这一套",
    back: en ? "All cards" : "全部图卡",
    new: en ? "New" : "新",
    newTitle: en ? "Last 7 days" : "近 7 天",
    original: en ? "Original" : "原帖",
    mai: en ? "Mai's post" : "Mai 的帖子",
    quote: en ? "Mai's quote" : "Mai 的引用",
    dateTitle: en ? "Original date" : "原帖日期",
    copy: en ? "Copy link" : "复制链接",
    copied: en ? "Copied" : "已复制",
    copyFail: en ? "Copy from the address bar" : "请从地址栏复制",
    toc: en ? "Pages" : "页主题",
    zoomIn: en ? "Zoom in" : "放大",
    zoomOut: en ? "Zoom out" : "缩小",
    close: en ? "Close" : "关闭",
    prev: en ? "Previous page" : "上一页",
    next: en ? "Next page" : "下一页",
    lightbox: en ? "Page image" : "分页大图",
    themeToDark: en ? "Switch to dark" : "切换到深色",
    themeToLight: en ? "Switch to light" : "切换到浅色",
    themeDark: en ? "Dark" : "深色",
    themeLight: en ? "Light" : "浅色",
    enlarge: en ? "Enlarge" : "放大查看",
    loadError: en ? "Could not load data.json." : "没有载入 data.json。",
    skip: en ? "Skip to content" : "跳到内容",
    authorFilter: en ? "Author" : "作者",
    topicFilter: en ? "Topic" : "主题",
    by: en ? "By" : "作者",
    langGroup: en ? "Language" : "语言",
    sort: en ? "Sort" : "排序",
    sortNewest: en ? "Newest first" : "最新优先",
    sortOldest: en ? "Oldest first" : "最早优先",
    sortPages: en ? "Most pages" : "页数最多",
    sortTitle: en ? "Title" : "标题",
    reset: en ? "Clear filters" : "清除筛选",
    showing: en ? "Showing" : "显示",
    of: en ? "of" : "/",
    readerZh: en ? "Chinese" : "中文译文",
    readerEn: en ? "English original" : "英文原版",
    heroEyebrow: en ? "MaiYangAI · Bilingual Cards" : "MaiYangAI · 双语图卡"
  };
  return text[key] || "";
}

let onPageScroll = null;
let composing = false;
const pointers = new Map();
let gesture = null;

function clamp(n, min, max) {
  return Math.min(max, Math.max(min, n));
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function scrollToY(y, smooth) {
  const behavior = smooth && !prefersReducedMotion() ? "smooth" : "instant";
  window.scrollTo({ top: y, left: 0, behavior });
}

function safeAsset(path) {
  if (typeof path !== "string" || !path) return "";
  if (path.startsWith("/") || path.startsWith("\\") || path.includes("..") || path.includes("://") || path.includes("\\")) return "";
  return path;
}

function safeUrl(url) {
  if (typeof url !== "string" || !url) return "";
  try {
    const u = new URL(url);
    if (u.protocol === "https:" || u.protocol === "http:") return u.href;
  } catch (e) { /* 忽略非法链接 */ }
  return "";
}

function textOf(value) {
  return typeof value === "string" ? value.trim() : "";
}

function parseTime(iso) {
  const t = Date.parse(iso || "");
  return Number.isNaN(t) ? 0 : t;
}

function activityDate(item) {
  // Prefer the latest of original post vs Mai publish time for sorting / "updated".
  const original = textOf(item && item.original_date);
  const mai = textOf(item && item.mai_published_at);
  if (original && mai) return parseTime(mai) >= parseTime(original) ? mai : original;
  return mai || original || "";
}

function timeOf(item) {
  return parseTime(activityDate(item));
}

function dateLabel(iso) {
  if (typeof iso !== "string") return "";
  const m = iso.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : "";
}

function isNew(itemOrIso) {
  const iso = typeof itemOrIso === "string" ? itemOrIso : activityDate(itemOrIso);
  const t = parseTime(iso);
  if (!t) return false;
  const now = Date.now();
  return t <= now + 36 * 60 * 60 * 1000 && now - t <= WEEK;
}

function categoryOf(item) {
  return textOf(item.category);
}

function categoryLabel(cat) {
  if (cat === ALL) return t("all");
  if (!cat) return "";
  if (state.lang !== "en") return cat;
  if (state.categories && textOf(state.categories[cat])) return state.categories[cat];
  const item = state.items.find((entry) => categoryOf(entry) === cat);
  return textOf(item && item.category_en) || cat;
}

function authorOf(item) {
  const raw = item && item.author && typeof item.author === "object" ? item.author : null;
  const name = textOf(raw && raw.name) || DEFAULT_AUTHOR.name;
  const handle = textOf(raw && raw.handle) || DEFAULT_AUTHOR.handle;
  const url = safeUrl((raw && raw.url) || "") || DEFAULT_AUTHOR.url;
  return { name, handle, url };
}

function authorKey(item) {
  const author = authorOf(item);
  return author.handle || author.name;
}

function authorLabel(key) {
  if (key === ALL) return t("all");
  const item = state.items.find((entry) => authorKey(entry) === key);
  if (!item) return key;
  const author = authorOf(item);
  return author.name || author.handle || key;
}

function authorFullLabel(item) {
  const author = authorOf(item);
  return state.lang === "en"
    ? `${author.name} (${author.handle})`
    : `${author.name}（${author.handle}）`;
}

function topicOf(item) {
  return textOf(item.topic);
}

function topicLabel(topic) {
  if (topic === ALL) return t("all");
  if (!topic) return "";
  if (state.lang !== "en") return topic;
  if (state.topicLabels && textOf(state.topicLabels[topic])) return state.topicLabels[topic];
  const item = state.items.find((entry) => topicOf(entry) === topic);
  return textOf(item && item.topic_en) || topic;
}

function authorAttribution(item) {
  const author = authorOf(item);
  const wrap = document.createElement("p");
  wrap.className = "author";
  const label = document.createElement("span");
  label.className = "author-label";
  label.textContent = `${t("by")} `;
  wrap.append(label);
  if (author.url) {
    const link = extLink(author.url, authorFullLabel(item));
    link.className = "author-link";
    wrap.append(link);
  } else {
    wrap.append(document.createTextNode(authorFullLabel(item)));
  }
  return wrap;
}

function seriesName(item) {
  return textOf(item.series);
}

function seriesLabel(item) {
  if (state.lang === "en" && textOf(item.series_en)) return textOf(item.series_en);
  return seriesName(item);
}

function primaryTitle(item) {
  const zh = textOf(item.title_zh);
  const en = textOf(item.title_en);
  if (state.lang === "en") return en || zh || item.slug;
  return zh || en || item.slug;
}

function secondaryTitle(item) {
  const primary = primaryTitle(item);
  const other = state.lang === "en" ? textOf(item.title_zh) : textOf(item.title_en);
  if (!other || other === primary) return "";
  return other;
}

function summaryText(item) {
  const zh = textOf(item.summary_zh);
  const en = textOf(item.summary_en);
  if (state.lang === "en") return en || zh;
  return zh || en;
}

function imageSet(item) {
  if (state.lang === "en" && item.images_en) return item.images_en;
  return item.images || {};
}

function pageCount(item) {
  if (Number.isFinite(item.pages) && item.pages >= 0) return item.pages;
  return pagesOf(item).length;
}

function pagesOf(item) {
  const images = imageSet(item);
  const list = images && Array.isArray(images.pages) ? images.pages : [];
  return list.map(safeAsset).filter(Boolean);
}

function coverOf(item) {
  const images = imageSet(item);
  return images ? safeAsset(images.cover) : "";
}

function topicList(item) {
  if (state.lang === "en" && Array.isArray(item.topics_en) && item.topics_en.length) return item.topics_en;
  return Array.isArray(item.topics) ? item.topics : [];
}

function topicAt(item, index) {
  return textOf(topicList(item)[index]);
}

function topicsOf(item) {
  return topicList(item).map(textOf).filter(Boolean);
}

function haystack(item) {
  const topics = [...(Array.isArray(item.topics) ? item.topics : []), ...(Array.isArray(item.topics_en) ? item.topics_en : [])];
  const author = authorOf(item);
  const tags = Array.isArray(item.tags) ? item.tags : [];
  const bits = [
    item.title_zh, item.title_en, item.summary_zh, item.summary_en,
    item.topic, item.topic_en, item.category, item.category_en,
    author.name, author.handle, ...tags, ...topics
  ];
  return bits.map(textOf).filter(Boolean).join("\n").toLowerCase();
}

function altText(item, index) {
  const topic = topicAt(item, index);
  const title = primaryTitle(item);
  if (state.lang === "en") return topic ? `${title}: ${topic}` : `${title}, page ${index + 1}`;
  return topic ? `${title}：${topic}` : `${title} 第 ${index + 1} 页`;
}

function pageCountLabel(n) {
  if (state.lang === "en") return n === 1 ? "1 page" : `${n} pages`;
  return `${n} 页`;
}

function partLabel(n) {
  return state.lang === "en" ? `Part ${n}` : `第 ${n} 部分`;
}

function replyLabel(index, total) {
  if (state.lang === "en") return total > 1 ? `Reply ${index}` : "Reply";
  return total > 1 ? `回复 ${index}` : "回复";
}

function countSets(n) {
  return state.lang === "en" ? `${n} ${n === 1 ? "set" : "sets"}` : `${n} 套`;
}

function pageDomId(slug, n) {
  return `page-${slug}-${n}`;
}

function parseRoute() {
  let raw = "";
  try {
    raw = decodeURIComponent((location.hash || "").replace(/^#/, ""));
  } catch (e) {
    raw = "";
  }
  const parts = raw.split("/").filter(Boolean);
  let lang = "";
  if (parts[0] === "zh" || parts[0] === "en") lang = parts.shift();
  const slug = parts[0] || "";
  const page = parts[1] && /^[1-9]\d*$/.test(parts[1]) ? Number(parts[1]) : 0;
  return { lang, slug, page };
}

function canonicalHash(route, lang) {
  const parts = [lang];
  if (route && route.slug) parts.push(route.slug);
  if (route && route.page) parts.push(String(route.page));
  return "#/" + parts.map((part) => encodeURIComponent(part)).join("/");
}

function homeTitle() {
  return t("siteTitle");
}

function extLink(href, text) {
  const a = document.createElement("a");
  a.href = href;
  a.textContent = text;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
}

function linkRow(item) {
  const row = document.createElement("div");
  row.className = "links";
  const original = safeUrl(item.original_url);
  const mai = safeUrl(item.mai_url);
  if (original) row.append(extLink(original, t("original")));
  if (mai) row.append(extLink(mai, t("quote")));
  const replies = Array.isArray(item.mai_reply_urls) ? item.mai_reply_urls.map(safeUrl).filter(Boolean) : [];
  replies.forEach((href, i) => {
    row.append(extLink(href, replyLabel(i + 1, replies.length)));
  });
  return row.childNodes.length ? row : null;
}

function metaLine(item) {
  const bits = [];
  const n = pageCount(item);
  if (n) bits.push(document.createTextNode(pageCountLabel(n)));
  const label = dateLabel(item.original_date);
  if (label) {
    const time = document.createElement("time");
    time.dateTime = item.original_date;
    time.title = t("dateTitle");
    time.textContent = label;
    bits.push(time);
  }
  if (!bits.length) return null;
  const p = document.createElement("p");
  p.className = "meta";
  bits.forEach((bit, i) => {
    if (i) p.append(document.createTextNode(" · "));
    p.append(bit);
  });
  return p;
}

function chipList(item) {
  const topics = topicsOf(item);
  if (!topics.length) return null;
  const ul = document.createElement("ul");
  ul.className = "chips";
  topics.forEach((topic) => {
    const li = document.createElement("li");
    li.textContent = topic;
    ul.append(li);
  });
  return ul;
}

function optionalText(tag, className, text) {
  const value = textOf(text);
  if (!value) return null;
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = value;
  return el;
}

function card(item) {
  const article = document.createElement("article");
  article.className = "card";
  const fresh = isNew(item);
  const cover = coverOf(item);
  if (cover) {
    const thumb = document.createElement("div");
    thumb.className = "thumb";
    const img = document.createElement("img");
    img.src = cover;
    img.alt = "";
    img.width = 600;
    img.height = 777;
    img.loading = "lazy";
    img.decoding = "async";
    thumb.append(img);
    article.append(thumb);
  } else {
    article.classList.add("no-cover");
  }

  const body = document.createElement("div");
  body.className = "body";

  const metaRow = document.createElement("div");
  metaRow.className = "card-meta-row";
  const topic = topicOf(item);
  if (topic) {
    const pill = document.createElement("span");
    pill.className = "topic-pill";
    pill.textContent = topicLabel(topic);
    metaRow.append(pill);
  }
  const pages = pageCount(item);
  if (pages) {
    const pagesBadge = document.createElement("span");
    pagesBadge.className = "pages-badge";
    pagesBadge.textContent = pageCountLabel(pages);
    metaRow.append(pagesBadge);
  }
  if (fresh) {
    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = t("new");
    badge.title = t("newTitle");
    metaRow.append(badge);
  }
  if (Number.isInteger(item.part) && item.part > 0) {
    const part = document.createElement("span");
    part.className = "part";
    part.textContent = partLabel(item.part);
    metaRow.append(part);
  }
  if (metaRow.childNodes.length) body.append(metaRow);

  const h3 = document.createElement("h3");
  const titleLink = document.createElement("a");
  titleLink.className = "stretch";
  titleLink.href = canonicalHash({ slug: item.slug }, state.lang);
  const titleText = primaryTitle(item);
  titleLink.textContent = titleText;
  if (fresh) titleLink.setAttribute("aria-label", `${titleText}, ${t("new")}`);
  h3.append(titleLink);
  body.append(h3);

  const author = document.createElement("p");
  author.className = "author";
  author.textContent = authorOf(item).name;
  body.append(author);

  const secondary = optionalText("p", "en", secondaryTitle(item));
  if (secondary) body.append(secondary);

  const date = dateLabel(item.original_date);
  if (date) {
    const meta = document.createElement("p");
    meta.className = "meta";
    const time = document.createElement("time");
    time.dateTime = item.original_date;
    time.title = t("dateTitle");
    time.textContent = date;
    meta.append(time);
    body.append(meta);
  }

  article.append(body);
  return article;
}

function unitsFor(list) {
  const seriesMap = new Map();
  const units = [];
  list.forEach((item) => {
    const name = seriesName(item);
    if (name) {
      let unit = seriesMap.get(name);
      if (!unit) {
        unit = { kind: "series", name, label: seriesLabel(item), items: [], date: 0 };
        seriesMap.set(name, unit);
        units.push(unit);
      }
      unit.items.push(item);
      unit.date = Math.max(unit.date, timeOf(item));
    } else {
      units.push({ kind: "single", name: "", items: [item], date: timeOf(item) });
    }
  });
  units.forEach((unit) => {
    if (unit.kind !== "series") return;
    unit.items.sort((a, b) => {
      const pa = Number.isInteger(a.part) ? a.part : 9999;
      const pb = Number.isInteger(b.part) ? b.part : 9999;
      if (pa !== pb) return pa - pb;
      return timeOf(b) - timeOf(a);
    });
  });
  // Keep the caller's sort order (newest / oldest / title / pages).
  const order = new Map();
  list.forEach((item, index) => order.set(item, index));
  units.sort((a, b) => {
    const ai = Math.min(...a.items.map((item) => order.has(item) ? order.get(item) : 9999));
    const bi = Math.min(...b.items.map((item) => order.has(item) ? order.get(item) : 9999));
    return ai - bi;
  });
  const blocks = [];
  let singles = null;
  const flush = () => {
    if (singles) {
      blocks.push(singles);
      singles = null;
    }
  };
  units.forEach((unit) => {
    if (unit.kind === "single") {
      if (!singles) singles = { kind: "singles", items: [] };
      singles.items.push(unit.items[0]);
    } else {
      flush();
      blocks.push(unit);
    }
  });
  flush();
  return blocks;
}

function visibleItems() {
  const q = state.q.trim().toLowerCase();
  return state.items.filter((item) => {
    if (state.author !== ALL && authorKey(item) !== state.author) return false;
    if (state.topic !== ALL && topicOf(item) !== state.topic) return false;
    if (q && !haystack(item).includes(q)) return false;
    return true;
  });
}

function sortedItems(list) {
  const items = list.slice();
  const sort = state.sort || "newest";
  items.sort((a, b) => {
    if (sort === "oldest") return timeOf(a) - timeOf(b) || primaryTitle(a).localeCompare(primaryTitle(b), "zh");
    if (sort === "pages") return pageCount(b) - pageCount(a) || timeOf(b) - timeOf(a);
    if (sort === "title") return primaryTitle(a).localeCompare(primaryTitle(b), state.lang === "en" ? "en" : "zh");
    return timeOf(b) - timeOf(a) || primaryTitle(a).localeCompare(primaryTitle(b), "zh");
  });
  return items;
}

function filtersActive() {
  return state.author !== ALL || state.topic !== ALL || !!state.q.trim();
}

function categorySequence(list) {
  const present = [];
  list.forEach((item) => {
    const cat = categoryOf(item);
    if (cat && !present.includes(cat)) present.push(cat);
  });
  const ordered = CATEGORY_ORDER.filter((cat) => present.includes(cat));
  present.forEach((cat) => {
    if (!ordered.includes(cat)) ordered.push(cat);
  });
  const uncategorized = list.some((item) => !categoryOf(item));
  return { ordered, uncategorized };
}

function renderStats() {
  const totalSets = state.items.length;
  const totalPages = state.items.reduce((sum, item) => sum + pageCount(item), 0);
  let latest = "";
  let latestT = -Infinity;
  state.items.forEach((item) => {
    const iso = activityDate(item);
    const t = parseTime(iso);
    if (t > latestT && dateLabel(iso)) {
      latestT = t;
      latest = iso;
    }
  });
  statsEl.replaceChildren();
  const tiles = [
    [String(totalSets), t("sets")],
    [String(totalPages), t("pages")]
  ];
  const updated = dateLabel(latest);
  if (updated) tiles.push([updated, t("updated")]);
  tiles.forEach(([value, label]) => {
    const tile = document.createElement("div");
    tile.className = "stat";
    const strong = document.createElement("b");
    strong.textContent = value;
    const span = document.createElement("span");
    span.textContent = label;
    tile.append(strong, span);
    statsEl.append(tile);
  });
}

function uniqueAuthors() {
  const keys = [];
  state.items.forEach((item) => {
    const key = authorKey(item);
    if (key && !keys.includes(key)) keys.push(key);
  });
  keys.sort((a, b) => authorLabel(a).localeCompare(authorLabel(b), state.lang === "en" ? "en" : "zh"));
  return keys;
}

function uniqueTopics() {
  const present = new Set(state.items.map(topicOf).filter(Boolean));
  const ordered = TOPIC_ORDER.filter((topic) => present.has(topic));
  present.forEach((topic) => {
    if (!ordered.includes(topic)) ordered.push(topic);
  });
  return ordered;
}

function countMatching(predicate) {
  const q = state.q.trim().toLowerCase();
  return state.items.filter((item) => {
    if (!predicate(item)) return false;
    if (q && !haystack(item).includes(q)) return false;
    return true;
  }).length;
}

function renderFilterGroup(container, values, selected, datasetKey, labelFn, countFn, onPick) {
  if (!container) return;
  container.replaceChildren();
  values.forEach((value) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "filter";
    btn.dataset[datasetKey] = value;
    const label = document.createElement("span");
    label.className = "filter-text";
    label.textContent = labelFn(value);
    btn.append(label);
    const count = countFn(value);
    if (Number.isFinite(count)) {
      const badge = document.createElement("span");
      badge.className = "count";
      badge.textContent = String(count);
      btn.append(badge);
    }
    btn.setAttribute("aria-pressed", value === selected ? "true" : "false");
    btn.addEventListener("click", () => onPick(value));
    container.append(btn);
  });
}

function renderFilters() {
  renderFilterGroup(
    topicFiltersEl,
    [ALL, ...uniqueTopics()],
    state.topic,
    "topic",
    topicLabel,
    (value) => countMatching((item) => {
      if (state.author !== ALL && authorKey(item) !== state.author) return false;
      if (value !== ALL && topicOf(item) !== value) return false;
      return true;
    }),
    (value) => {
      state.topic = value;
      renderFilters();
      renderCatalog();
    }
  );
  renderFilterGroup(
    authorFiltersEl,
    [ALL, ...uniqueAuthors()],
    state.author,
    "author",
    authorLabel,
    (value) => countMatching((item) => {
      if (state.topic !== ALL && topicOf(item) !== state.topic) return false;
      if (value !== ALL && authorKey(item) !== value) return false;
      return true;
    }),
    (value) => {
      state.author = value;
      renderFilters();
      renderCatalog();
    }
  );
  syncReset();
  syncSortChrome();
}

function syncFilters() {
  if (authorFiltersEl) {
    authorFiltersEl.querySelectorAll(".filter").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.author === state.author ? "true" : "false");
    });
  }
  if (topicFiltersEl) {
    topicFiltersEl.querySelectorAll(".filter").forEach((btn) => {
      btn.setAttribute("aria-pressed", btn.dataset.topic === state.topic ? "true" : "false");
    });
  }
  syncReset();
}

function syncReset() {
  if (!resetEl) return;
  resetEl.hidden = !filtersActive();
  resetEl.textContent = t("reset");
}

function syncSortChrome() {
  if (!sortEl) return;
  const label = document.getElementById("sort-label");
  if (label) label.textContent = t("sort");
  const options = [
    ["newest", t("sortNewest")],
    ["oldest", t("sortOldest")],
    ["pages", t("sortPages")],
    ["title", t("sortTitle")]
  ];
  const current = state.sort || "newest";
  sortEl.replaceChildren();
  options.forEach(([value, textLabel]) => {
    const opt = document.createElement("option");
    opt.value = value;
    opt.textContent = textLabel;
    if (value === current) opt.selected = true;
    sortEl.append(opt);
  });
}

function renderCatalog() {
  const list = sortedItems(visibleItems());
  catalogEl.replaceChildren();
  if (!list.length) {
    const p = document.createElement("p");
    p.className = "empty";
    p.textContent = t("empty");
    catalogEl.append(p);
  } else {
    const grid = document.createElement("div");
    grid.className = "cards";
    unitsFor(list).forEach((block) => {
      if (block.kind === "series") {
        const box = document.createElement("section");
        box.className = "series";
        box.setAttribute("aria-label", block.label || block.name);
        const label = document.createElement("p");
        label.className = "series-name";
        label.textContent = block.label || block.name;
        const inner = document.createElement("div");
        inner.className = "cards";
        block.items.forEach((item) => inner.append(card(item)));
        box.append(label, inner);
        grid.append(box);
      } else {
        block.items.forEach((item) => grid.append(card(item)));
      }
    });
    catalogEl.append(grid);
  }
  if (state.booted) {
    resultEl.textContent = filtersActive()
      ? `${t("showing")} ${list.length} ${t("of")} ${state.items.length}`
      : countSets(list.length);
  } else {
    resultEl.textContent = "";
  }
  syncReset();
}

function copyButton() {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "copy";
  button.textContent = t("copy");
  button.addEventListener("click", async () => {
    const url = location.href;
    try {
      await navigator.clipboard.writeText(url);
      button.textContent = t("copied");
    } catch (e) {
      button.textContent = t("copyFail");
    }
    window.setTimeout(() => {
      button.textContent = t("copy");
    }, 1600);
  });
  return button;
}

function readerLangToggle() {
  const wrap = document.createElement("div");
  wrap.className = "reader-lang";
  wrap.setAttribute("role", "group");
  wrap.setAttribute("aria-label", t("langGroup"));
  [["zh", t("readerZh")], ["en", t("readerEn")]].forEach(([code, label]) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = label;
    btn.setAttribute("aria-pressed", state.lang === code ? "true" : "false");
    btn.addEventListener("click", () => chooseLang(code));
    wrap.append(btn);
  });
  return wrap;
}

function buildSet(item) {
  const frag = document.createDocumentFragment();
  const back = document.createElement("a");
  back.className = "back";
  back.href = canonicalHash(null, state.lang);
  back.textContent = t("back");
  frag.append(back);

  const head = document.createElement("div");
  head.className = "set-head";

  const kickerBits = [];
  if (seriesLabel(item)) kickerBits.push(seriesLabel(item));
  if (Number.isInteger(item.part) && item.part > 0) kickerBits.push(partLabel(item.part));
  if (kickerBits.length) {
    const kicker = document.createElement("p");
    kicker.className = "kicker";
    kicker.textContent = kickerBits.join(" · ");
    head.append(kicker);
  }

  const title = document.createElement("h2");
  title.className = "set-title";
  title.id = "set-title";
  title.tabIndex = -1;
  title.textContent = primaryTitle(item);
  head.append(title);

  head.append(authorAttribution(item));
  const topicBit = topicLabel(topicOf(item));
  if (topicBit && topicOf(item)) {
    const topicEl = document.createElement("p");
    topicEl.className = "set-topic";
    topicEl.textContent = `${t("topicFilter")} · ${topicBit}`;
    head.append(topicEl);
  }

  const en = optionalText("p", "set-en", secondaryTitle(item));
  const summary = optionalText("p", "set-summary", summaryText(item));
  const meta = metaLine(item);
  if (en) head.append(en);
  if (summary) head.append(summary);
  if (meta) head.append(meta);
  frag.append(head);

  const readerBar = document.createElement("div");
  readerBar.className = "reader-bar";
  readerBar.append(readerLangToggle());
  const links = linkRow(item) || document.createElement("div");
  if (!links.classList.contains("links")) links.className = "links";
  links.append(copyButton());
  readerBar.append(links);
  frag.append(readerBar);

  const pages = pagesOf(item);
  if (pages.length && topicsOf(item).length) {
    const nav = document.createElement("nav");
    nav.className = "toc";
    nav.setAttribute("aria-label", t("toc"));
    pages.forEach((_, index) => {
      const n = index + 1;
      const topic = topicAt(item, index);
      if (!topic) return;
      const a = document.createElement("a");
      a.href = canonicalHash({ slug: item.slug, page: n }, state.lang);
      a.dataset.page = String(n);
      a.textContent = `${n} ${topic}`;
      nav.append(a);
    });
    if (nav.childNodes.length) frag.append(nav);
  }

  if (pages.length) {
    const list = document.createElement("div");
    list.className = "pages";
    pages.forEach((src, index) => {
      const n = index + 1;
      const fig = document.createElement("figure");
      fig.className = "page";
      fig.id = pageDomId(item.slug, n);
      fig.dataset.n = String(n);
      const button = document.createElement("button");
      button.type = "button";
      button.className = "page-open";
      button.setAttribute("aria-label", `${altText(item, index)}, ${t("enlarge")}`);
      button.addEventListener("click", () => openLightbox(item, index, button));
      const img = document.createElement("img");
      img.src = src;
      img.alt = altText(item, index);
      img.width = 1400;
      img.height = 1812;
      img.decoding = "async";
      img.loading = index === 0 ? "eager" : "lazy";
      if (index === 0) img.fetchPriority = "high";
      button.append(img);
      const cap = document.createElement("figcaption");
      const topic = topicAt(item, index);
      cap.textContent = topic ? `${n} / ${pages.length} · ${topic}` : `${n} / ${pages.length}`;
      fig.append(button, cap);
      list.append(fig);
    });
    frag.append(list);
  }
  return frag;
}

function markCurrentPage() {
  const figs = [...setEl.querySelectorAll(".page")];
  if (!figs.length) return;
  const line = 96;
  let current = figs[0];
  figs.forEach((fig) => {
    if (fig.getBoundingClientRect().top <= line) current = fig;
  });
  const n = current.dataset.n;
  setEl.querySelectorAll(".toc a").forEach((a) => {
    if (a.dataset.page === n) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
}

function disconnectObserver() {
  if (onPageScroll) window.removeEventListener("scroll", onPageScroll);
  onPageScroll = null;
}

function setupObserver() {
  disconnectObserver();
  let ticking = false;
  onPageScroll = () => {
    if (ticking || setEl.hidden) return;
    ticking = true;
    window.requestAnimationFrame(() => {
      ticking = false;
      if (!setEl.hidden) markCurrentPage();
    });
  };
  window.addEventListener("scroll", onPageScroll, { passive: true });
  markCurrentPage();
}

function showMissing() {
  state.currentSlug = "";
  disconnectObserver();
  closeLightbox(true);
  homeEl.hidden = true;
  setEl.hidden = false;
  setEl.replaceChildren();
  const back = document.createElement("a");
  back.className = "back";
  back.href = canonicalHash(null, state.lang);
  back.textContent = t("back");
  const p = document.createElement("p");
  p.className = "empty";
  p.textContent = t("missing");
  setEl.append(back, p);
  document.title = `${t("missing")} · ${homeTitle()}`;
}

function renderRoute() {
  const { slug, page } = parseRoute();
  if (!slug) {
    state.currentSlug = "";
    disconnectObserver();
    closeLightbox(true);
    setEl.hidden = true;
    setEl.replaceChildren();
    homeEl.hidden = false;
    document.title = homeTitle();
    scrollToY(state.homeScroll || 0, false);
    return;
  }
  const item = state.items.find((entry) => entry.slug === slug);
  if (!item) {
    showMissing();
    scrollToY(0, false);
    return;
  }
  if (state.currentSlug !== slug) {
    closeLightbox(true);
    state.currentSlug = slug;
    homeEl.hidden = true;
    setEl.hidden = false;
    setEl.replaceChildren(buildSet(item));
    document.title = `${primaryTitle(item)} · ${homeTitle()}`;
    scrollToY(0, false);
    setupObserver();
    const heading = document.getElementById("set-title");
    if (heading) heading.focus({ preventScroll: true });
  }
  if (page) {
    const target = document.getElementById(pageDomId(slug, page));
    if (target) {
      window.requestAnimationFrame(() => {
        target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
        markCurrentPage();
      });
    }
  } else if (state.currentSlug === slug) {
    window.requestAnimationFrame(() => {
      if (state.currentSlug === slug && !parseRoute().page) scrollToY(0, false);
    });
  }
}

function resetZoom() {
  state.scale = 1;
  state.tx = 0;
  state.ty = 0;
}

function applyTransform() {
  if (state.scale <= 1) {
    state.scale = 1;
    state.tx = 0;
    state.ty = 0;
  } else {
    const sw = lbStage.clientWidth;
    const sh = lbStage.clientHeight;
    const bw = lbImg.clientWidth;
    const bh = lbImg.clientHeight;
    const maxX = Math.max(0, (bw * state.scale - sw) / 2);
    const maxY = Math.max(0, (bh * state.scale - sh) / 2);
    state.tx = clamp(state.tx, -maxX, maxX);
    state.ty = clamp(state.ty, -maxY, maxY);
  }
  lbImg.style.transform = `translate(${state.tx}px, ${state.ty}px) scale(${state.scale})`;
  lbStage.classList.toggle("is-zoomed", state.scale > 1);
  lbZoomOut.disabled = state.scale <= 1;
  lbZoomIn.disabled = state.scale >= 4 - 0.01;
}

function setScale(next) {
  state.scale = clamp(next, 1, 4);
  applyTransform();
}

function paintLightbox() {
  const item = state.lbItem;
  const pages = item ? pagesOf(item) : [];
  const index = clamp(state.lbIndex, 0, Math.max(0, pages.length - 1));
  state.lbIndex = index;
  const topic = item ? topicAt(item, index) : "";
  if (pages[index]) {
    lbImg.src = pages[index];
    lbImg.alt = item ? altText(item, index) : "";
  } else {
    lbImg.removeAttribute("src");
    lbImg.alt = "";
  }
  lbCount.textContent = pages.length ? `${index + 1} / ${pages.length}` : "";
  lbTopic.textContent = topic;
  lbPrev.disabled = index <= 0;
  lbNext.disabled = index >= pages.length - 1;
  const label = state.lang === "en"
    ? (topic ? `Page ${index + 1} of ${pages.length}, ${topic}` : `Page ${index + 1} of ${pages.length}`)
    : (topic ? `第 ${index + 1} 页，共 ${pages.length} 页，${topic}` : `第 ${index + 1} 页，共 ${pages.length} 页`);
  lbDialog.setAttribute("aria-label", label);
  applyTransform();
  const prevSrc = pages[index - 1];
  const nextSrc = pages[index + 1];
  if (prevSrc) { const im = new Image(); im.src = prevSrc; }
  if (nextSrc) { const im = new Image(); im.src = nextSrc; }
}

function openLightbox(item, index, trigger) {
  state.lbItem = item;
  state.lbIndex = index;
  state.lbReturn = trigger || null;
  resetZoom();
  lightbox.hidden = false;
  document.documentElement.classList.add("lb-open");
  paintLightbox();
  lbClose.focus();
}

function closeLightbox(silent) {
  if (lightbox.hidden) return;
  lightbox.hidden = true;
  document.documentElement.classList.remove("lb-open");
  lbStage.classList.remove("is-zoomed", "is-panning");
  resetZoom();
  lbImg.style.transform = "";
  const back = state.lbReturn;
  state.lbReturn = null;
  if (!silent && back && typeof back.focus === "function") back.focus();
}

function stepLightbox(delta) {
  if (!state.lbItem || lightbox.hidden) return;
  const pages = pagesOf(state.lbItem);
  const next = state.lbIndex + delta;
  if (next < 0 || next >= pages.length) return;
  state.lbIndex = next;
  resetZoom();
  paintLightbox();
}

function bindLightbox() {
  lbClose.addEventListener("click", () => closeLightbox(false));
  lbPrev.addEventListener("click", () => stepLightbox(-1));
  lbNext.addEventListener("click", () => stepLightbox(1));
  lbZoomIn.addEventListener("click", () => setScale(state.scale * 1.25));
  lbZoomOut.addEventListener("click", () => setScale(state.scale / 1.25));
  lbImg.addEventListener("dblclick", (event) => {
    event.preventDefault();
    if (state.scale > 1) setScale(1);
    else setScale(2);
  });
  lbStage.addEventListener("click", (event) => {
    if (event.target === lbStage) closeLightbox(false);
  });
  lbStage.addEventListener("wheel", (event) => {
    if (lightbox.hidden) return;
    event.preventDefault();
    const factor = Math.exp(-event.deltaY * 0.0012);
    setScale(state.scale * factor);
  }, { passive: false });

  lbStage.addEventListener("pointerdown", (event) => {
    if (event.target.closest("button")) return;
    lbStage.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) {
      gesture = {
        mode: state.scale > 1 ? "pan" : "swipe",
        x: event.clientX,
        y: event.clientY,
        tx: state.tx,
        ty: state.ty,
        moved: false
      };
    } else if (pointers.size === 2) {
      const pts = [...pointers.values()];
      gesture = {
        mode: "pinch",
        dist: Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
        scale: state.scale
      };
    }
  });

  lbStage.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId) || !gesture) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (gesture.mode === "pan" && pointers.size === 1) {
      state.tx = gesture.tx + (event.clientX - gesture.x);
      state.ty = gesture.ty + (event.clientY - gesture.y);
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 3) {
        gesture.moved = true;
        lbStage.classList.add("is-panning");
      }
      applyTransform();
    } else if (gesture.mode === "pinch" && pointers.size >= 2) {
      const pts = [...pointers.values()];
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
      setScale(gesture.scale * (dist / gesture.dist));
    } else if (gesture.mode === "swipe") {
      if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) > 8) gesture.moved = true;
    }
  });

  const endPointer = (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (gesture && gesture.mode === "swipe" && pointers.size === 0) {
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) stepLightbox(dx < 0 ? 1 : -1);
    }
    if (pointers.size === 0) {
      gesture = null;
      lbStage.classList.remove("is-panning");
    } else if (pointers.size === 1 && gesture && gesture.mode === "pinch") {
      const remaining = [...pointers.values()][0];
      gesture = {
        mode: state.scale > 1 ? "pan" : "swipe",
        x: remaining.x,
        y: remaining.y,
        tx: state.tx,
        ty: state.ty,
        moved: true
      };
    }
  };
  lbStage.addEventListener("pointerup", endPointer);
  lbStage.addEventListener("pointercancel", endPointer);

  document.addEventListener("keydown", (event) => {
    if (lightbox.hidden) return;
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox(false);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepLightbox(1);
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      setScale(state.scale * 1.25);
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      setScale(state.scale / 1.25);
    } else if (event.key === "0") {
      event.preventDefault();
      setScale(1);
    } else if (event.key === "Tab") {
      const focusable = [...lightbox.querySelectorAll("button")].filter((button) => !button.disabled);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
}

function syncThemeButton() {
  const button = document.getElementById("theme");
  const dark = currentTheme() === "dark";
  button.setAttribute("aria-label", dark ? t("themeToLight") : t("themeToDark"));
  const lightLabel = button.querySelector(".when-light");
  const darkLabel = button.querySelector(".when-dark");
  if (lightLabel) lightLabel.textContent = t("themeDark");
  if (darkLabel) darkLabel.textContent = t("themeLight");
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", dark ? "#141816" : "#f2efe8");
}

function bindTheme() {
  syncThemeButton();
  document.getElementById("theme").addEventListener("click", () => {
    const next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) { /* 忽略 */ }
    syncThemeButton();
  });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", (event) => {
    let stored = null;
    try { stored = localStorage.getItem("theme"); } catch (e) { stored = null; }
    if (stored === "light" || stored === "dark") return;
    document.documentElement.setAttribute("data-theme", event.matches ? "dark" : "light");
    syncThemeButton();
  });
}

function bindSearch() {
  searchEl.addEventListener("compositionstart", () => { composing = true; });
  searchEl.addEventListener("compositionend", () => {
    composing = false;
    state.q = searchEl.value;
    renderFilters();
    renderCatalog();
  });
  searchEl.addEventListener("input", () => {
    state.q = searchEl.value;
    if (!composing) {
      renderFilters();
      renderCatalog();
    }
  });
}

function bindSort() {
  if (!sortEl) return;
  sortEl.addEventListener("change", () => {
    state.sort = sortEl.value || "newest";
    renderCatalog();
  });
}

function bindReset() {
  if (!resetEl) return;
  resetEl.addEventListener("click", () => {
    state.author = ALL;
    state.topic = ALL;
    state.q = "";
    searchEl.value = "";
    renderFilters();
    renderCatalog();
    searchEl.focus();
  });
}

function bindScrollMemory() {
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (!href.startsWith("#/")) return;
    let raw = href.slice(1);
    try { raw = decodeURIComponent(raw); } catch (e) { /* 保持原样 */ }
    const parts = raw.split("/").filter(Boolean);
    if (parts[0] === "zh" || parts[0] === "en") parts.shift();
    const dest = parts[0] || "";
    if (!dest) return;
    if (!parseRoute().slug) state.homeScroll = window.scrollY;
  });
  window.addEventListener("hashchange", () => {
    const route = parseRoute();
    if (route.lang && route.lang !== state.lang) {
      state.lang = route.lang;
      persistLang();
      applyChrome();
      if (state.booted) {
        renderStats();
        renderFilters();
        renderCatalog();
        state.currentSlug = "";
      }
    }
    if (state.items.length) renderRoute();
  });
}

function showLoadError() {
  const p = document.createElement("p");
  p.className = "error";
  p.textContent = t("loadError");
  catalogEl.replaceChildren(p);
}

function persistLang() {
  try { localStorage.setItem("lang", state.lang); } catch (e) { /* 忽略 */ }
}

function storedLang() {
  try {
    const saved = localStorage.getItem("lang");
    if (saved === "zh" || saved === "en") return saved;
  } catch (e) { /* 忽略 */ }
  return "";
}

function browserLang() {
  const nav = (navigator.language || "").toLowerCase();
  return nav.startsWith("en") ? "en" : "zh";
}

function fillRich(el, parts) {
  el.replaceChildren();
  parts.forEach((part) => {
    if (typeof part === "string") el.append(document.createTextNode(part));
    else el.append(part);
  });
}

function applyChrome() {
  const lang = state.lang === "en" ? "en" : "zh";
  document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
  const brand = document.getElementById("brand-name");
  if (brand) brand.textContent = t("brand");
  const brandLink = document.getElementById("brand-link");
  if (brandLink) brandLink.href = canonicalHash(null, state.lang);
  const skip = document.getElementById("skip");
  if (skip) skip.textContent = t("skip");
  const heroTitle = document.getElementById("hero-title");
  if (heroTitle) heroTitle.textContent = t("siteTitle");
  const heroEyebrow = document.getElementById("hero-eyebrow");
  if (heroEyebrow) heroEyebrow.textContent = t("heroEyebrow");
  const intro = document.getElementById("intro");
  if (intro) {
    if (lang === "en") {
      fillRich(intro, [
        "A calm bilingual library of multi-page knowledge cards from ",
        extLink("https://x.com/vineerpasam", "Vineer"),
        ", ",
        extLink("https://x.com/_sumitjha_", "Sumit Jha"),
        ", ",
        extLink("https://x.com/alex_prompter", "Alex Prompter"),
        ", and more. Chinese versions by ",
        extLink("https://x.com/MaiYangAI", "@MaiYangAI"),
        " keep the original layout and quote the source posts on X."
      ]);
    } else {
      fillRich(intro, [
        "多作者英文多页知识图卡的中文译文合集，收录 ",
        extLink("https://x.com/vineerpasam", "Vineer"),
        "、",
        extLink("https://x.com/_sumitjha_", "Sumit Jha"),
        "、",
        extLink("https://x.com/alex_prompter", "Alex Prompter"),
        " 等作者。中文版由 ",
        extLink("https://x.com/MaiYangAI", "@MaiYangAI"),
        " 翻译，版式与原卡一致，并在 X 上引用原帖发布。"
      ]);
    }
  }
  const footer = document.getElementById("footer-note");
  if (footer) {
    if (lang === "en") {
      fillRich(footer, [
        "Original cards by their authors. Chinese translations by ",
        extLink("https://x.com/MaiYangAI", "@MaiYangAI"),
        ". Source on ",
        extLink("https://github.com/yangwenmai/cards", "GitHub"),
        "."
      ]);
    } else {
      fillRich(footer, [
        "原卡归各作者所有。中文译文由 ",
        extLink("https://x.com/MaiYangAI", "@MaiYangAI"),
        " 翻译。源码见 ",
        extLink("https://github.com/yangwenmai/cards", "GitHub"),
        "。"
      ]);
    }
  }
  searchEl.placeholder = t("search");
  searchEl.setAttribute("aria-label", t("search"));
  if (authorFiltersEl) authorFiltersEl.setAttribute("aria-label", t("authorFilter"));
  if (topicFiltersEl) topicFiltersEl.setAttribute("aria-label", t("topicFilter"));
  const authorFilterLabel = document.getElementById("author-filter-label");
  if (authorFilterLabel) authorFilterLabel.textContent = t("authorFilter");
  const topicFilterLabel = document.getElementById("topic-filter-label");
  if (topicFilterLabel) topicFilterLabel.textContent = t("topicFilter");
  syncSortChrome();
  syncReset();
  const authorLabelEl = document.getElementById("author-filter-label");
  const topicLabelEl = document.getElementById("topic-filter-label");
  if (authorLabelEl) authorLabelEl.textContent = t("authorFilter");
  if (topicLabelEl) topicLabelEl.textContent = t("topicFilter");
  if (authorFiltersEl) authorFiltersEl.setAttribute("aria-label", t("authorFilter"));
  if (topicFiltersEl) topicFiltersEl.setAttribute("aria-label", t("topicFilter"));
  const langGroup = document.getElementById("lang");
  if (langGroup) langGroup.setAttribute("aria-label", t("langGroup"));
  const zhBtn = document.getElementById("lang-zh");
  const enBtn = document.getElementById("lang-en");
  if (zhBtn) zhBtn.setAttribute("aria-pressed", lang === "zh" ? "true" : "false");
  if (enBtn) enBtn.setAttribute("aria-pressed", lang === "en" ? "true" : "false");
  const github = document.getElementById("github");
  if (github) {
    github.href = "https://github.com/yangwenmai/cards";
    github.title = lang === "zh" ? "源代码" : "GitHub";
  }
  lbClose.textContent = t("close");
  lbZoomIn.setAttribute("aria-label", t("zoomIn"));
  lbZoomOut.setAttribute("aria-label", t("zoomOut"));
  lbPrev.setAttribute("aria-label", t("prev"));
  lbNext.setAttribute("aria-label", t("next"));
  lbClose.setAttribute("aria-label", t("close"));
  if (lightbox.hidden) lbDialog.setAttribute("aria-label", t("lightbox"));
  syncThemeButton();
  if (!parseRoute().slug) document.title = homeTitle();
}

function chooseLang(lang) {
  if (lang !== "zh" && lang !== "en") return;
  const route = parseRoute();
  const next = canonicalHash(route, lang);
  if (lang !== state.lang) {
    state.lang = lang;
    persistLang();
    applyChrome();
    if (state.booted) {
      renderStats();
      renderFilters();
      renderCatalog();
      state.currentSlug = "";
      if (!lightbox.hidden && state.lbItem) paintLightbox();
    }
  }
  if ((location.hash || "#/") !== next) location.hash = next;
  else if (state.booted) renderRoute();
}

function bindLang() {
  document.getElementById("lang-zh").addEventListener("click", () => chooseLang("zh"));
  document.getElementById("lang-en").addEventListener("click", () => chooseLang("en"));
}

function ensureLangInHash() {
  const route = parseRoute();
  const next = canonicalHash(route, state.lang);
  if ((location.hash || "#/") !== next) history.replaceState(null, "", next);
}

async function init() {
  const route = parseRoute();
  state.lang = route.lang || storedLang() || browserLang();
  persistLang();
  bindLang();
  bindTheme();
  bindLightbox();
  bindSearch();
  bindSort();
  bindReset();
  bindScrollMemory();
  applyChrome();
  try {
    const response = await fetch("data.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    const list = Array.isArray(data.series) ? data.series : [];
    state.items = list.filter((item) => item && typeof item.slug === "string" && item.slug);
    state.categories = data.categories && typeof data.categories === "object" ? data.categories : {};
    state.topicLabels = data.topic_labels && typeof data.topic_labels === "object" ? data.topic_labels : {};
  } catch (e) {
    showLoadError();
    return;
  }
  renderStats();
  renderFilters();
  renderCatalog();
  state.booted = true;
  ensureLangInHash();
  renderRoute();
}

init();
