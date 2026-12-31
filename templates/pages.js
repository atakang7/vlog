// Full pages: index, episode post, about and 404.
// Each takes the episode catalog (see lib/catalog.js) and returns an HTML string.
import { SITE, ABOUT } from "../content/episodes.js";
import { esc, fmtDate, isoDate, fmtViews, pad2, isoDuration } from "../lib/format.js";
import { page } from "./layout.js";
import { tagPill, episodeCard, featuredHero, block } from "./fragments.js";

export function buildIndex({ episodes }) {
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

export function buildPost(e, { episodes, epByNumber }) {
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
    duration: isoDuration(e.duration),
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

export function buildAbout({ epByNumber }) {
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

export function build404() {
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
