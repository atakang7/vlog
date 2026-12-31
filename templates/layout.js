// Page chrome: <head>, site header, footer and the full-page wrapper.
import { SITE, NAV } from "../content/episodes.js";
import { esc } from "../lib/format.js";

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

export function page({ title, description, canonical, ogImage, extra, active, body }) {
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
