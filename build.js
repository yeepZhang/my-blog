// build.js — 把 posts/ 下的 Markdown 生成为 dist/ 下的静态 HTML。
// 设计目标：一个文件看懂全部逻辑，无框架、无隐藏约定。
//
// 写一篇新文章 = 在 posts/ 里新建一个 .md 文件，顶部写好 frontmatter，然后 `npm run build`。

import { readdir, readFile, writeFile, mkdir, rm, cp } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { marked } from "marked";

// ── 站点配置（改这里即可） ──────────────────────────────
const site = {
  title: "我的博客",
  description: "记录一些想法与笔记",
  author: "你的名字",
};

const ROOT = path.dirname(new URL(import.meta.url).pathname);
const POSTS_DIR = path.join(ROOT, "posts");
const PUBLIC_DIR = path.join(ROOT, "public");
const DIST_DIR = path.join(ROOT, "dist");

// 站点根路径前缀。本地预览为空（根路径）；部署到 GitHub Pages 项目站点时，
// 由 CI 设为 "/仓库名"，否则资源/链接会 404。结尾不带斜杠。
const base = (process.env.BASE_PATH ?? "").replace(/\/$/, "");

// ── 页面模板 ──────────────────────────────────────────
const layout = ({ title, body }) => `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${title}</title>
  <link rel="stylesheet" href="${base}/style.css" />
</head>
<body>
  <header class="site-header">
    <a class="site-title" href="${base}/">${site.title}</a>
    <nav><a href="${base}/">文章</a></nav>
  </header>
  <main>
${body}
  </main>
  <footer class="site-footer">
    <p>© ${site.author}</p>
  </footer>
</body>
</html>`;

const fmtDate = (d) =>
  new Date(d).toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

// 文件名形如 2026-06-23-hello-world.md → slug = hello-world
const slugOf = (filename) =>
  filename.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");

async function loadPosts() {
  if (!existsSync(POSTS_DIR)) return [];
  const files = (await readdir(POSTS_DIR)).filter((f) => f.endsWith(".md"));
  const posts = [];
  for (const file of files) {
    const raw = await readFile(path.join(POSTS_DIR, file), "utf8");
    const { data, content } = matter(raw);
    if (data.draft) continue; // draft: true 的文章不会被发布
    posts.push({
      title: data.title ?? slugOf(file),
      date: data.date ?? file.slice(0, 10),
      summary: data.summary ?? "",
      slug: slugOf(file),
      html: marked.parse(content),
    });
  }
  // 按日期倒序
  posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  return posts;
}

function renderIndex(posts) {
  const items = posts
    .map(
      (p) => `      <li class="post-item">
        <a href="${base}/posts/${p.slug}.html">${p.title}</a>
        <time>${fmtDate(p.date)}</time>
        ${p.summary ? `<p class="summary">${p.summary}</p>` : ""}
      </li>`
    )
    .join("\n");
  const body = `    <ul class="post-list">
${items}
    </ul>`;
  return layout({ title: site.title, body });
}

function renderPost(p) {
  const body = `    <article class="post">
      <h1>${p.title}</h1>
      <time class="post-date">${fmtDate(p.date)}</time>
      ${p.html}
      <p class="back"><a href="${base}/">← 返回</a></p>
    </article>`;
  return layout({ title: `${p.title} · ${site.title}`, body });
}

async function build() {
  await rm(DIST_DIR, { recursive: true, force: true });
  await mkdir(path.join(DIST_DIR, "posts"), { recursive: true });

  const posts = await loadPosts();

  await writeFile(path.join(DIST_DIR, "index.html"), renderIndex(posts));
  for (const p of posts) {
    await writeFile(
      path.join(DIST_DIR, "posts", `${p.slug}.html`),
      renderPost(p)
    );
  }

  // 拷贝静态资源（style.css 等）
  if (existsSync(PUBLIC_DIR)) {
    await cp(PUBLIC_DIR, DIST_DIR, { recursive: true });
  }

  console.log(`✓ 构建完成：${posts.length} 篇文章 → dist/`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
