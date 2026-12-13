// Serve dist/ the way GitHub Pages does: under a repository subpath (default /Alpha-Autos/),
// with directory index.html, 404.html for misses and no SPA fallback. Used by the
// Playwright tests and Lighthouse so they exercise the real production asset URLs.
//   node scripts/serve-dist.mjs [--port 4173] [--base /Alpha-Autos/] [--dir dist]
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { createGzip } from "node:zlib";
import { extname, join, normalize, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const opt = (name, fallback) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : fallback; };
const port = Number(opt("--port", process.env.PORT || 4173));
let base = opt("--base", process.env.BASE_PATH || "/Alpha-Autos/");
if (!base.startsWith("/")) base = `/${base}`;
if (!base.endsWith("/")) base = `${base}/`;
const root = resolve(opt("--dir", fileURLToPath(new URL("../dist", import.meta.url))));

const TYPES = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".xml": "application/xml; charset=utf-8", ".txt": "text/plain; charset=utf-8",
  ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".ico": "image/x-icon",
  ".woff2": "font/woff2", ".mp4": "video/mp4", ".webmanifest": "application/manifest+json",
};

// GitHub Pages gzips text responses; do the same so Lighthouse numbers are comparable.
const COMPRESSIBLE = new Set([".html", ".js", ".css", ".json", ".xml", ".txt", ".svg", ".webmanifest"]);

function send(req, res, status, file) {
  const type = TYPES[extname(file)] || "application/octet-stream";
  const headers = { "Content-Type": type, "Cache-Control": "no-cache", Vary: "Accept-Encoding" };
  if (COMPRESSIBLE.has(extname(file)) && /\bgzip\b/.test(req.headers["accept-encoding"] || "")) {
    res.writeHead(status, { ...headers, "Content-Encoding": "gzip" });
    return createReadStream(file).pipe(createGzip()).pipe(res);
  }
  res.writeHead(status, { ...headers, "Content-Length": statSync(file).size, "Accept-Ranges": "bytes" });
  createReadStream(file).pipe(res);
}

function sendRange(req, res, file) {
  const size = statSync(file).size;
  const match = /bytes=(\d*)-(\d*)/.exec(req.headers.range || "");
  if (!match) return send(req, res, 200, file);
  const start = match[1] ? Number(match[1]) : 0;
  const end = match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  res.writeHead(206, { "Content-Type": TYPES[extname(file)] || "application/octet-stream", "Content-Range": `bytes ${start}-${end}/${size}`, "Content-Length": end - start + 1, "Accept-Ranges": "bytes" });
  createReadStream(file, { start, end }).pipe(res);
}

createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  let path = decodeURIComponent(url.pathname);
  if (path === base.slice(0, -1)) { res.writeHead(301, { Location: base }); return res.end(); }
  if (!path.startsWith(base)) { res.writeHead(404, { "Content-Type": "text/plain" }); return res.end("Not under base path"); }
  const rel = normalize(path.slice(base.length)).replace(/^(\.\.[/\\])+/, "");
  let file = join(root, rel);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end(); }
  if (existsSync(file) && statSync(file).isDirectory()) {
    if (!path.endsWith("/")) { res.writeHead(301, { Location: `${path}/` }); return res.end(); }
    file = join(file, "index.html");
  }
  if (existsSync(file)) return req.headers.range ? sendRange(req, res, file) : send(req, res, 200, file);
  const notFound = join(root, "404.html");
  if (existsSync(notFound)) return send(req, res, 404, notFound);
  res.writeHead(404, { "Content-Type": "text/plain" });
  res.end("Not found");
}).listen(port, () => console.log(`Serving dist/ at http://localhost:${port}${base}`));
