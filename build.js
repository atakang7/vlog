// Static site generator for vlog.
// Reads content/episodes.js, writes the whole site into dist/.
// Usage: node build.js
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE, NAV, EPISODES, ABOUT } from "./content/episodes.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(ROOT, "dist");

// ---------- helpers ----------
const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function fmtDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${MONTHS[m - 1]} ${d}, ${y}`;
}
function isoDate(iso) {
  return new Date(iso + "T00:00:00Z").toISOString();
}
function fmtViews(n) {
  return n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "k" : String(n);
}
function pad2(n) {
  return String(n).padStart(2, "0");
}

// Episodes sorted newest first; EP number = position in that list (EP 01 = newest).
const episodes = [...EPISODES]
  .sort((a, b) => b.date.localeCompare(a.date))
  .map((e, i) => ({ ...e, ep: i + 1 }));
const bySlug = Object.fromEntries(episodes.map((e) => [e.slug, e]));
const epByNumber = Object.fromEntries(episodes.map((e) => [e.ep, e]));

// ---------- shared chrome ----------
function head({ title, description, canonical, ogImage, extra = "" }) {
  const fullTitle = title ? `${title} · ${SITE.name}` : `${SITE.name} — ${SITE.tagline}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(fullTitle)}</title>
  <meta name="description" content="${esc(description || SITE.description)}">
  <meta name="theme-color" content="#0b1220">
  <meta property="og:site_name" content="${esc(SITE.name)}">
  <meta property="og:title" content="${esc(fullTitle)}">
  <meta property="og:description" content="${esc(description || SITE.description)}">
  <meta property="og:type" content="website">
  ${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">` : ""}
  <link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
  <link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="feed.xml">
  <link rel="stylesheet" href="assets/style.css">
  ${canonical ? `<link rel="canonical" href="${esc(canonical)}">` : ""}
  ${extra}
</head>`;
}

function header(active) {
  const links = NAV.map(
    (n) =>
      `<a href="${n.href}"${n.match === active ? ' class="is-active" aria-current="page"' : ""}>${esc(n.label)}</a>`
  ).join("\n        ");
  return `<a class="skip" href="#main">Skip to content</a>
  <header class="site-header">
    <div class="wrap header-row">
      <a class="brand" href="index.html" aria-label="${esc(SITE.name)} home">
        <span class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>
        </span>
        <span class="brand-name">${esc(SITE.name)}</span>
      </a>
      <nav class="site-nav" aria-label="Primary">
        ${links}
      </nav>
    </div>
  </header>`;
}

function footer() {
  const links = SITE.links
    .map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`)
    .join("\n        ");
  return `<footer class="site-footer">
    <div class="wrap footer-row">
      <div class="footer-brand">
        <span class="brand-mark small" aria-hidden="true">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>
        </span>
        <span>${esc(SITE.name)} — ${esc(SITE.tagline)}</span>
      </div>
      <div class="footer-links">
        ${links}
      </div>
      <div class="footer-copy">© ${SITE.year} ${esc(SITE.author)}. Built as a static site.</div>
    </div>
  </footer>`;
}

function page({ title, description, canonical, ogImage, extra, active, body }) {
  return `${head({ title, description, canonical, ogImage, extra })}
<body class="page-${active}">
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="assets/app.js" defer></script>
</body>
</html>
`;
}

// ---------- fragments ----------
function tagPill(tag, href = null) {
  const inner = `<span class="tag">${esc(tag)}</span>`;
  return href ? `<a class="tag-link" href="${href}">${inner}</a>` : inner;
}

function episodeCard(e, { featured = false } = {}) {
  return `<article class="episode-card${featured ? " is-featured" : ""}" data-tags="${esc(e.tags.join(","))}">
    <a class="card-thumb" href="${e.slug}.html" tabindex="-1" aria-hidden="true">
      <img src="${e.thumb}" alt="" width="480" height="270" loading="${featured ? "eager" : "lazy"}" decoding="async">
      <span class="dur">${esc(e.duration)}</span>
      <span class="play-hint" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
    </a>
    <div class="card-body">
      <div class="eyebrow">
        <span class="ep-no">EP ${pad2(e.ep)}</span>
        <span class="dot" aria-hidden="true">·</span>
        <time datetime="${isoDate(e.date)}">${fmtDate(e.date)}</time>
      </div>
      <h3 class="card-title"><a href="${e.slug}.html">${esc(e.title)}</a></h3>
      <p class="card-dek">${esc(e.dek)}</p>
      <div class="card-foot">
        <div class="card-tags">${e.tags.map((t) => tagPill(t, "index.html?tag=" + encodeURIComponent(t))).join("")}</div>
        <a class="card-more" href="${e.slug}.html" aria-label="Watch ${esc(e.title)}">Watch <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </article>`;
}

function featuredHero(e) {
  return `<section class="hero" aria-labelledby="hero-title">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="kicker">Latest episode · EP ${pad2(e.ep)}</p>
        <h1 id="hero-title">${esc(e.title)}</h1>
        <p class="hero-dek">${esc(e.dek)}</p>
        <div class="hero-meta">
          <span>${fmtDate(e.date)}</span>
          <span class="dot" aria-hidden="true">·</span>
          <span>${esc(e.duration)}</span>
          <span class="dot" aria-hidden="true">·</span>
          <span>${fmtViews(e.views)} views</span>
        </div>
        <div class="hero-actions">
          <a class="btn btn-primary" href="${e.slug}.html">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>
            Watch episode
          </a>
          <a class="btn btn-ghost" href="index.html#episodes">All episodes</a>
        </div>
      </div>
      <a class="hero-media" href="${e.slug}.html" aria-label="Watch ${esc(e.title)}">
        <img src="${e.thumb}" alt="Episode ${pad2(e.ep)} thumbnail: ${esc(e.title)}" width="480" height="270" decoding="async">
        <span class="dur">${esc(e.duration)}</span>
        <span class="play-hint big" aria-hidden="true"><svg viewBox="0 0 24 24" width="26" height="26"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></span>
      </a>
    </div>
  </section>`;
}

// ---------- body blocks for a post ----------
function block(b) {
  switch (b.type) {
    case "p":
      return `<p>${esc(b.text)}</p>`;
    case "h2":
      return `<h2>${esc(b.text)}</h2>`;
    case "quote":
      return `<blockquote>${esc(b.text)}${b.by ? `<cite>— ${esc(b.by)}</cite>` : ""}</blockquote>`;
    case "ul":
      return `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
    case "code":
      return `<pre class="code"><code data-lang="${esc(b.lang || "")}">${esc(b.text)}</code></pre>`;
    case "note":
      return `<aside class="note"><strong>${esc(b.title)}</strong><p>${esc(b.text)}</p></aside>`;
    case "figure":
      return `<figure><img src="${esc(b.src)}" alt="${esc(b.alt || "")}" loading="lazy"><figcaption>${esc(b.caption || "")}</figcaption></figure>`;
    default:
      return "";
  }
}

// ---------- pages ----------
function buildIndex() {
  const [latest, ...rest] = episodes;
  const cards = rest.map((e) => episodeCard(e)).join("\n");
  const body = `
${featuredHero(latest)}

<section class="section" id="episodes" aria-labelledby="episodes-title">
  <div class="wrap">
    <div class="section-head">
      <div>
        <h2 id="episodes-title">All episodes</h2>
        <p class="section-sub">${episodes.length} episodes · newest first</p>
      </div>
      <div class="filter" role="group" aria-label="Filter episodes by tag">
        <button type="button" class="chip is-active" data-tag="">All</button>
        ${[...new Set(episodes.flatMap((e) => e.tags))].sort().map((t) => `<button type="button" class="chip" data-tag="${esc(t)}">${esc(t)}</button>`).join("\n        ")}
      </div>
    </div>
    <div class="episode-grid" id="episode-grid">
${cards}
    </div>
    <p class="empty-state" id="empty-state" hidden>No episodes with that tag yet.</p>
  </div>
</section>

<section class="section section-alt" aria-labelledby="about-strip-title">
  <div class="wrap strip">
    <div class="strip-copy">
      <h2 id="about-strip-title">What is this?</h2>
      <p>Short video notes about the deploy lane — the build, the switch, the logs, the rollback. Watch an episode, skim the written summary, move on.</p>
      <a class="link-arrow" href="about.html">More about vlog <span aria-hidden="true">→</span></a>
    </div>
    <dl class="strip-facts">
      ${ABOUT.facts.map((f) => `<div><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join("\n      ")}
    </dl>
  </div>
</section>`;
  return page({
    title: "",
    description: SITE.description,
    active: "home",
    ogImage: "assets/poster.jpg",
    body,
  });
}

function buildPost(e) {
  const prev = epByNumber[e.ep - 1]; // older episode
  const next = epByNumber[e.ep + 1]; // newer episode
  const related = episodes.filter((o) => o.slug !== e.slug && o.tags.some((t) => e.tags.includes(t))).slice(0, 3);

  let player;
  if (e.video) {
    const captions = e.captions
      ? `<track kind="captions" src="${e.captions}" srclang="en" label="English" default>`
      : "";
    player = `<div class="player" data-player>
        <video id="player" controls preload="metadata" poster="${e.poster}" playsinline width="1280" height="720">
          <source src="${e.video}" type="video/mp4">
          ${captions}
          Your browser can't play this video. <a href="${e.video}">Download it</a>.
        </video>
      </div>`;
  } else {
    // No video file for this episode yet: show the poster with a clear notice.
    player = `<div class="player player-placeholder" data-player>
        <img src="${e.poster}" alt="Episode ${pad2(e.ep)} thumbnail: ${esc(e.title)}" width="1280" height="720">
        <div class="player-overlay">
          <span class="pill-soon">Full video coming soon</span>
          <p>This episode is written up in full below. The video is still being cut.</p>
        </div>
      </div>`;
  }

  const body = `
<article class="post">
  <header class="post-head">
    <div class="wrap narrow">
      <nav class="crumbs" aria-label="Breadcrumb">
        <a href="index.html">Episodes</a><span aria-hidden="true">/</span><span>EP ${pad2(e.ep)}</span>
      </nav>
      <p class="kicker">EP ${pad2(e.ep)} · ${fmtDate(e.date)}</p>
      <h1>${esc(e.title)}</h1>
      <p class="post-dek">${esc(e.dek)}</p>
      <div class="post-meta">
        <span class="meta-author">
          <span class="avatar" aria-hidden="true">${esc(SITE.author.slice(0, 1))}</span>
          ${esc(SITE.author)}
        </span>
        <span class="dot" aria-hidden="true">·</span>
        <span>${esc(e.duration)}</span>
        <span class="dot" aria-hidden="true">·</span>
        <span>${fmtViews(e.views)} views</span>
        <span class="dot" aria-hidden="true">·</span>
        <span class="meta-tags">${e.tags.map((t) => tagPill(t, "index.html?tag=" + encodeURIComponent(t))).join("")}</span>
      </div>
    </div>
  </header>

  <div class="wrap narrow">
    <figure class="player-figure">
      ${player}
      <figcaption class="player-caption">EP ${pad2(e.ep)} — ${esc(e.title)} <span>(${esc(e.duration)})</span></figcaption>
    </figure>
  </div>

  <div class="wrap narrow post-layout">
    <div class="post-body">
      ${e.body.map(block).join("\n      ")}
    </div>

    <aside class="post-aside" aria-label="Episode details">
      <dl class="facts">
        <div><dt>Episode</dt><dd>${pad2(e.ep)} of ${episodes.length}</dd></div>
        <div><dt>Published</dt><dd><time datetime="${isoDate(e.date)}">${fmtDate(e.date)}</time></dd></div>
        <div><dt>Runtime</dt><dd>${esc(e.duration)}</dd></div>
        <div><dt>Views</dt><dd>${fmtViews(e.views)}</dd></div>
        <div><dt>Tags</dt><dd>${e.tags.map((t) => tagPill(t)).join("")}</dd></div>
      </dl>
      ${e.video ? `<a class="btn btn-ghost btn-small" href="${e.video}" download>Download video <span aria-hidden="true">↓</span></a>` : ""}
    </aside>
  </div>

  <nav class="post-pager" aria-label="Episode navigation">
    <div class="wrap narrow pager-row">
      ${prev ? `<a class="pager-link prev" href="${prev.slug}.html"><span class="pager-label">← Previous episode</span><span class="pager-title">EP ${pad2(prev.ep)} · ${esc(prev.title)}</span></a>` : `<span class="pager-link is-disabled"><span class="pager-label">← Previous episode</span><span class="pager-title">This is the first episode</span></span>`}
      ${next ? `<a class="pager-link next" href="${next.slug}.html"><span class="pager-label">Next episode →</span><span class="pager-title">EP ${pad2(next.ep)} · ${esc(next.title)}</span></a>` : `<span class="pager-link is-disabled next"><span class="pager-label">Next episode →</span><span class="pager-title">You're all caught up</span></span>`}
    </div>
  </nav>
</article>

${related.length ? `<section class="section related" aria-labelledby="related-title">
  <div class="wrap">
    <div class="section-head">
      <div>
        <h2 id="related-title">More episodes</h2>
        <p class="section-sub">Related by tag</p>
      </div>
      <a class="link-arrow" href="index.html#episodes">All episodes <span aria-hidden="true">→</span></a>
    </div>
    <div class="episode-grid related-grid">
      ${related.map((r) => episodeCard(r)).join("\n      ")}
    </div>
  </div>
</section>` : ""}`;

  const ld = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: e.title,
    description: e.dek,
    thumbnailUrl: [e.thumb],
    uploadDate: isoDate(e.date),
    duration: "PT" + e.duration.split(":")[0].replace(/^0/, "") + "M" + e.duration.split(":")[1] + "S",
    ...(e.video ? { contentUrl: e.video } : {}),
  });
  return page({
    title: `EP ${pad2(e.ep)} — ${e.title}`,
    description: e.dek,
    canonical: `${e.slug}.html`,
    ogImage: e.thumb,
    active: "episode",
    extra: `<script type="application/ld+json">${ld}</script>`,
    body,
  });
}

function buildAbout() {
  const body = `
<section class="about-hero">
  <div class="wrap narrow">
    <p class="kicker">About</p>
    <h1>${esc(ABOUT.title)}</h1>
    <p class="post-dek">${esc(ABOUT.dek)}</p>
  </div>
</section>

<section class="section about-body">
  <div class="wrap narrow about-grid">
    <div class="prose">
      ${ABOUT.paragraphs.map((p) => `<p>${esc(p)}</p>`).join("\n      ")}
      <h2>How to follow</h2>
      <p>New episodes land every other week. The <a href="feed.xml">RSS feed</a> is the simplest way to keep up; there is no newsletter and no tracking on this site.</p>
      <h2>Say hello</h2>
      <p>Corrections, questions, or a deploy story of your own: <a href="mailto:${esc(ABOUT.contact)}">${esc(ABOUT.contact)}</a>.</p>
    </div>
    <aside class="about-facts">
      <dl class="facts">
        ${ABOUT.facts.map((f) => `<div><dt>${esc(f.k)}</dt><dd>${esc(f.v)}</dd></div>`).join("\n        ")}
      </dl>
      <a class="btn btn-primary btn-small" href="index.html#episodes">Browse episodes</a>
    </aside>
  </div>
</section>

<section class="section section-alt">
  <div class="wrap narrow cta-strip">
    <div>
      <h2>Start with episode one</h2>
      <p>“Hello, deploy lane” is the short intro — twenty-four seconds and a written summary.</p>
    </div>
    <a class="btn btn-primary" href="${epByNumber[1].slug}.html">Watch EP 01</a>
  </div>
</section>`;
  return page({
    title: "About",
    description: ABOUT.dek,
    canonical: "about.html",
    active: "about",
    body,
  });
}

function build404() {
  const body = `
<section class="section">
  <div class="wrap narrow notfound">
    <p class="kicker">404</p>
    <h1>That page took a different deploy lane.</h1>
    <p class="post-dek">The address you asked for doesn't exist on this site.</p>
    <a class="btn btn-primary" href="index.html">Back to episodes</a>
  </div>
</section>`;
  return page({ title: "Page not found", active: "404", body });
}

function buildFeed() {
  const items = episodes
    .map(
      (e) => `    <item>
      <title>${esc(`EP ${pad2(e.ep)} — ${e.title}`)}</title>
      <link>${esc(e.slug)}.html</link>
      <guid isPermaLink="false">vlog-ep-${pad2(e.ep)}</guid>
      <pubDate>${new Date(isoDate(e.date)).toUTCString()}</pubDate>
      <description>${esc(e.dek)}</description>
    </item>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>${esc(SITE.name)}</title>
    <link>index.html</link>
    <description>${esc(SITE.description)}</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
}

function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" fill="#1f6feb"/>
  <path d="M12.5 9.5v13l10-6.5z" fill="#ffffff"/>
</svg>
`;
}

// ---------- write ----------
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });
const write = (rel, text) => {
  const p = path.join(DIST, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, text);
};

write("index.html", buildIndex());
write("about.html", buildAbout());
write("404.html", build404());
write("feed.xml", buildFeed());
write("assets/favicon.svg", favicon());
for (const e of episodes) write(`${e.slug}.html`, buildPost(e));

// Static assets: copy styles, scripts, images and media.
const copyDir = (src, dest) => {
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
};
copyDir(path.join(ROOT, "assets"), path.join(DIST, "assets"));
copyDir(path.join(ROOT, "media"), path.join(DIST, "media"));

console.log(`built ${episodes.length} episode pages + index, about, 404, feed → dist/`);
