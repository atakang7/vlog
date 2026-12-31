// Static server for the built vlog (dist/). Also used for local preview.
// Usage: node server.js [port]   (default 4322)
// Range requests are supported so the <video> element can seek.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { contentType, resolveRequestPath, parseRange } from "./lib/static-files.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "dist");
const PORT = Number(process.argv[2] || process.env.PORT || 4322);
const HOST = process.env.HOST || "127.0.0.1";

function sendNotFound(res) {
  const nf = path.join(ROOT, "404.html");
  fs.readFile(nf, (e2, buf) => {
    res.writeHead(404, { "content-type": "text/html; charset=utf-8" }).end(e2 ? "not found" : buf);
  });
}

function sendFile(req, res, filePath, stat) {
  const type = contentType(filePath);
  const range = parseRange(req.headers.range, stat.size);
  if (range && range.unsatisfiable) {
    res.writeHead(416, { "content-range": `bytes */${stat.size}` }).end();
    return;
  }
  if (range) {
    const { start, end } = range;
    res.writeHead(206, {
      "content-type": type,
      "content-length": end - start + 1,
      "content-range": `bytes ${start}-${end}/${stat.size}`,
      "accept-ranges": "bytes",
      "cache-control": "no-store",
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }
  res.writeHead(200, {
    "content-type": type,
    "content-length": stat.size,
    "accept-ranges": "bytes",
    "cache-control": "no-store",
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const resolved = resolveRequestPath(ROOT, req.url);
  if (resolved.status === 400) {
    res.writeHead(400).end("bad request");
    return;
  }
  if (resolved.status === 403) {
    res.writeHead(403).end("forbidden");
    return;
  }
  const { filePath } = resolved;

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      sendNotFound(res);
      return;
    }
    sendFile(req, res, filePath, stat);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`vlog serving ${ROOT} at http://localhost:${PORT}/`);
});
