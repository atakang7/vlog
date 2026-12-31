// Pure helpers for the static server: content types, request-path resolution
// (with traversal guard and clean URLs) and HTTP Range parsing.
import fs from "node:fs";
import path from "node:path";

export const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/rss+xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".mp4": "video/mp4",
  ".vtt": "text/vtt; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

export function contentType(filePath) {
  return TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

// Map a request URL to a file under root.
// Returns { status: 400 } for an undecodable URL, { status: 403 } for a path
// outside root, otherwise { filePath } (which may not exist).
export function resolveRequestPath(root, reqUrl) {
  let urlPath;
  try {
    urlPath = decodeURIComponent(new URL(reqUrl, "http://localhost").pathname);
  } catch {
    return { status: 400 };
  }
  if (urlPath === "/") urlPath = "/index.html";

  let filePath = path.normalize(path.join(root, urlPath));
  if (!filePath.startsWith(root + path.sep) && filePath !== root) {
    return { status: 403 };
  }
  // Clean URLs: /about -> about.html, /hello-deploy-lane -> hello-deploy-lane.html
  if (!fs.existsSync(filePath) && !path.extname(filePath) && fs.existsSync(filePath + ".html")) {
    filePath += ".html";
  }
  if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
    filePath = path.join(filePath, "index.html");
  }
  return { filePath };
}

// Parse a Range header against a file size.
// Returns null when there is no byte range, { unsatisfiable: true } when it
// cannot be served, otherwise { start, end } (inclusive).
export function parseRange(range, size) {
  if (!(range && /^bytes=/.test(range))) return null;
  const m = /^bytes=(\d*)-(\d*)$/.exec(range);
  const start = m && m[1] ? parseInt(m[1], 10) : 0;
  let end = m && m[2] ? parseInt(m[2], 10) : size - 1;
  if (isNaN(start) || isNaN(end) || start > end || start >= size) {
    return { unsatisfiable: true };
  }
  end = Math.min(end, size - 1);
  return { start, end };
}
