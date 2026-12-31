import test from "node:test";
import assert from "node:assert/strict";
import { esc, fmtDate, fmtViews, pad2, isoDuration } from "../lib/format.js";
import { buildCatalog } from "../lib/catalog.js";
import { parseRange, resolveRequestPath, contentType } from "../lib/static-files.js";
import { block } from "../templates/fragments.js";

test("format helpers", () => {
  assert.equal(esc(`<a href="x">&</a>`), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
  assert.equal(fmtDate("2026-03-07"), "Mar 7, 2026");
  assert.equal(fmtViews(950), "950");
  assert.equal(fmtViews(12000), "12k");
  assert.equal(fmtViews(12345), "12.3k");
  assert.equal(pad2(3), "03");
  assert.equal(isoDuration("09:41"), "PT9M41S");
  assert.equal(isoDuration("12:08"), "PT12M08S");
});

test("catalog orders newest first and numbers episodes", () => {
  const { episodes, epByNumber } = buildCatalog([
    { slug: "old", date: "2026-01-01" },
    { slug: "new", date: "2026-02-01" },
  ]);
  assert.deepEqual(episodes.map((e) => [e.slug, e.ep]), [["new", 1], ["old", 2]]);
  assert.equal(epByNumber[2].slug, "old");
});

test("post body blocks render escaped HTML", () => {
  assert.equal(block({ type: "p", text: "a<b" }), "<p>a&lt;b</p>");
  assert.equal(block({ type: "quote", text: "q", by: "me" }), "<blockquote>q<cite>— me</cite></blockquote>");
  assert.equal(block({ type: "ul", items: ["x", "y"] }), "<ul><li>x</li><li>y</li></ul>");
  assert.equal(block({ type: "unknown" }), "");
});

test("parseRange", () => {
  assert.equal(parseRange(undefined, 100), null);
  assert.equal(parseRange("items=0-1", 100), null);
  assert.deepEqual(parseRange("bytes=0-9", 100), { start: 0, end: 9 });
  assert.deepEqual(parseRange("bytes=90-", 100), { start: 90, end: 99 });
  assert.deepEqual(parseRange("bytes=90-500", 100), { start: 90, end: 99 });
  assert.deepEqual(parseRange("bytes=abc", 100), { start: 0, end: 99 });
  assert.deepEqual(parseRange("bytes=5-2", 100), { unsatisfiable: true });
  assert.deepEqual(parseRange("bytes=100-", 100), { unsatisfiable: true });
});

test("resolveRequestPath guards the root and rejects bad URLs", () => {
  assert.deepEqual(resolveRequestPath("/srv/site", "/%E0%A4%A"), { status: 400 });
  assert.deepEqual(resolveRequestPath("/srv/site", "/..%2fetc/passwd"), { status: 403 });
  assert.deepEqual(resolveRequestPath("/srv/site", "/"), { filePath: "/srv/site/index.html" });
  assert.equal(contentType("x.MP4"), "video/mp4");
  assert.equal(contentType("x.bin"), "application/octet-stream");
});
