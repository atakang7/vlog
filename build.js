// Static site generator for vlog.
// Reads content/episodes.js, writes the whole site into dist/.
// Usage: node build.js
//
// Layout: lib/ holds formatting, ordering and file helpers; templates/ turns
// data into HTML/XML. This file only wires them together and writes output.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EPISODES } from "./content/episodes.js";
import { buildCatalog } from "./lib/catalog.js";
import { cleanOutput, copyDir } from "./lib/files.js";
import { buildIndex, buildPost, buildAbout, build404 } from "./templates/pages.js";
import { buildFeed, favicon } from "./templates/feed.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");

const catalog = buildCatalog(EPISODES);
const { episodes } = catalog;

const write = cleanOutput(DIST);

write("index.html", buildIndex(catalog));
write("about.html", buildAbout(catalog));
write("404.html", build404());
write("feed.xml", buildFeed(catalog));
write("assets/favicon.svg", favicon());
for (const e of episodes) write(`${e.slug}.html`, buildPost(e, catalog));

// Static assets: copy styles, scripts, images and media.
copyDir(path.join(ROOT, "assets"), path.join(DIST, "assets"));
copyDir(path.join(ROOT, "media"), path.join(DIST, "media"));

console.log(`built ${episodes.length} episode pages + index, about, 404, feed → dist/`);
