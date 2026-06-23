// serve.js — 一个零依赖的本地静态服务器，仅用于预览 dist/。
// 用法：npm run dev  （会先构建再启动，访问 http://localhost:4000）

import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";

const DIST = path.join(path.dirname(new URL(import.meta.url).pathname), "dist");
const PORT = 4000;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
};

createServer(async (req, res) => {
  let urlPath = decodeURIComponent(req.url.split("?")[0]);
  if (urlPath.endsWith("/")) urlPath += "index.html";
  const file = path.join(DIST, urlPath);
  try {
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<h1>404</h1>");
  }
}).listen(PORT, () => console.log(`▶ 预览：http://localhost:${PORT}`));
