// Server Node.js sederhana untuk menyajikan hasil build (folder dist).
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)), "dist");
const port = process.env.PORT || 3000;
const types = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".woff2": "font/woff2",
};

createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (path === "/healthz") { res.writeHead(200, { "content-type": "text/plain" }); return res.end("ok"); }
    let file = normalize(join(root, path));
    if (!file.startsWith(root)) { res.writeHead(403); return res.end("Forbidden"); }
    try { if ((await stat(file)).isDirectory()) file = join(file, "index.html"); }
    catch { file = join(root, "index.html"); }
    const data = await readFile(file);
    res.writeHead(200, {
      "content-type": types[extname(file)] || "application/octet-stream",
      "cache-control": path.startsWith("/assets/") ? "public, max-age=31536000, immutable" : "no-cache",
    });
    res.end(data);
  } catch (err) {
    console.error(err);
    res.writeHead(500); res.end("Server error");
  }
}).listen(port, () => console.log(`Kerajaan Ariya berjalan di http://localhost:${port}`));
