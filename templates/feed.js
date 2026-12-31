// RSS feed and favicon (non-HTML outputs).
import { SITE } from "../content/episodes.js";
import { esc, isoDate, pad2 } from "../lib/format.js";

export function buildFeed({ episodes }) {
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

export function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" rx="8" fill="#1f6feb"/>
  <path d="M12.5 9.5v13l10-6.5z" fill="#ffffff"/>
</svg>
`;
}
