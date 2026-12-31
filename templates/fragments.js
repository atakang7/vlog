// Reusable HTML fragments: tag pills, episode cards, the hero and post body blocks.
import { esc, fmtDate, isoDate, fmtViews, pad2 } from "../lib/format.js";

export function tagPill(tag, href = null) {
  const inner = `<span class="tag">${esc(tag)}</span>`;
  return href ? `<a class="tag-link" href="${href}">${inner}</a>` : inner;
}

export function episodeCard(e, { featured = false } = {}) {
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

export function featuredHero(e) {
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

// Render one post body block (see the block types in content/episodes.js).
export function block(b) {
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
