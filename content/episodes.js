// All site content lives here. build.js turns it into static HTML in dist/.
// Dates are ISO (YYYY-MM-DD); display formatting happens in build.js.

export const SITE = {
  name: "vlog",
  tagline: "Video notes from the deploy lane",
  description:
    "A video blog about shipping software: deploys, logs, buildpacks, and the quiet craft of keeping things running.",
  author: "Atakan",
  email: "hello@vlog.example",
  year: 2026,
  // The GitHub/social links shown in the footer
  links: [
    { label: "GitHub", href: "https://github.com/atakang7" },
    { label: "RSS", href: "feed.xml" },
  ],
};

export const NAV = [
  { label: "Episodes", href: "index.html", match: "home" },
  { label: "About", href: "about.html", match: "about" },
];

// Episode fields:
//   slug, number (EP number, 1-based), title, dek (one-line summary),
//   date, duration (mm:ss), views (number), tags (string[]),
//   video (path to mp4 or null), poster, thumb, captions (vtt or null),
//   body: array of blocks:
//     { type: "p", text }
//     { type: "h2", text }
//     { type: "quote", text, by? }
//     { type: "ul", items: [] }
//     { type: "code", lang, text }
//     { type: "note", title, text }
//     { type: "figure", src, alt, caption }
export const EPISODES = [
  {
    slug: "hello-deploy-lane",
    number: 1,
    title: "Hello, deploy lane",
    dek: "Why this vlog exists, what a deploy lane is, and the one habit that made shipping less scary.",
    date: "2026-03-12",
    duration: "00:24",
    views: 1284,
    tags: ["intro", "deploys"],
    video: "media/ep-01.mp4",
    poster: "assets/poster.jpg",
    posterWebp: "assets/poster.webp",
    thumb: "assets/thumb-ep-01.jpg",
    captions: "media/ep-01.vtt",
    body: [
      { type: "p", text: "Welcome to the first episode. I'm Atakan, and this is a vlog about the unglamorous middle of software: the build that takes too long, the log line that explains nothing, the deploy that works on Friday and breaks on Monday." },
      { type: "p", text: "A deploy lane is the path a change takes from your laptop to production. Most teams have one; few teams can describe it without hand-waving. Every episode here picks one part of the lane and looks at it closely." },
      { type: "h2", text: "The one habit" },
      { type: "p", text: "Before anything else, write down the last step of the deploy. Not the pipeline diagram — the actual last command or click that makes the change live. If you can't name it in one sentence, that's the first thing to fix." },
      { type: "quote", text: "If you can't describe the last step of your deploy in one sentence, you don't have a deploy — you have a hope.", by: "Episode 1" },
      { type: "p", text: "Next episode: zero-downtime deploys, and why most of the work happens before the new version even starts." },
    ],
  },
  {
    slug: "zero-downtime-deploys-explained",
    number: 2,
    title: "Zero-downtime deploys, explained",
    dek: "Health checks, draining, and the two-phase switch that keeps users from ever seeing a 502.",
    date: "2026-02-26",
    duration: "12:08",
    views: 3412,
    tags: ["deploys", "reliability"],
    video: null,
    poster: "assets/thumb-ep-02.jpg",
    thumb: "assets/thumb-ep-02.jpg",
    captions: null,
    body: [
      { type: "p", text: "Zero-downtime is not a feature you turn on. It's a property of how you replace one running process with another, and it falls apart the moment anyone forgets one of its four preconditions." },
      { type: "h2", text: "The four preconditions" },
      { type: "ul", items: [
        "The new instance is healthy before it receives traffic.",
        "The old instance finishes in-flight requests before it dies.",
        "Only one of the two is taking new traffic at any moment.",
        "Clients retry idempotent requests, because the edge will still drop some.",
      ] },
      { type: "p", text: "In the video I wire these up with a plain load balancer and a health endpoint, then break each one on purpose to show what the failure looks like from the user's side." },
      { type: "code", lang: "js", text: "app.get('/healthz', (req, res) => {\n  res.json({ ok: db.ping() < 50, uptime: process.uptime() });\n});" },
      { type: "note", title: "Try it", text: "Kill the old instance with SIGKILL instead of SIGTERM mid-request and watch the 502s appear in the access log." },
      { type: "p", text: "The two-phase switch is the whole trick: add the new instance to the pool, wait for one health check, then remove the old one. Everything else is timing." },
    ],
  },
  {
    slug: "reading-logs-without-crying",
    number: 3,
    title: "Reading logs without crying",
    dek: "Structured logs, request IDs, and a 90-second routine for finding the one line that matters.",
    date: "2026-02-12",
    duration: "09:41",
    views: 2210,
    tags: ["observability", "logs"],
    video: null,
    poster: "assets/thumb-ep-03.jpg",
    thumb: "assets/thumb-ep-03.jpg",
    captions: null,
    body: [
      { type: "p", text: "Logs are a search problem, not a reading problem. If you are scrolling, you have already lost. This episode is about turning a wall of text into three queries that answer three questions: what failed, for whom, and since when." },
      { type: "h2", text: "Start with the request ID" },
      { type: "p", text: "Every line your service writes should carry a request ID. When a user reports a problem, their request ID is the only thing you need. Paste it into the log search and you have the whole story in one screen." },
      { type: "code", lang: "sh", text: "grep -F 'req=8f3a2c' app.log | jq -c '{ts, level, msg, ms}'" },
      { type: "p", text: "If your logs don't have request IDs yet, that is the single highest-value change you can make this week. It is usually a middleware and a header." },
      { type: "quote", text: "The log line you need already exists. You just can't find it." },
      { type: "p", text: "Then: alert on symptoms, not on log lines. A page should say 'checkout is failing for 5% of users', not 'ERROR count > 10'." },
    ],
  },
  {
    slug: "what-a-buildpack-actually-does",
    number: 4,
    title: "What a buildpack actually does",
    dek: "Detect, compile, release — the three verbs behind every 'just push to deploy' platform.",
    date: "2026-01-29",
    duration: "15:23",
    views: 4765,
    tags: ["build", "platform"],
    video: null,
    poster: "assets/thumb-ep-04.jpg",
    thumb: "assets/thumb-ep-04.jpg",
    captions: null,
    body: [
      { type: "p", text: "A buildpack is three small programs with a strict contract. Once you see the contract, the magic goes away and the platform becomes something you can debug." },
      { type: "h2", text: "The three verbs" },
      { type: "ul", items: [
        "detect — exit 0 if this buildpack applies to the app, non-zero if not.",
        "compile — install dependencies into a layer directory and write a profile.",
        "release — print the process types and environment the runtime will use.",
      ] },
      { type: "p", text: "We walk through a minimal Node buildpack, line by line, then run it against a hello-world app. The whole thing is under forty lines of shell." },
      { type: "code", lang: "sh", text: "#!/usr/bin/env bash\n# bin/compile\nmkdir -p \"$1/node_modules\"\nnpm ci --omit=dev --prefix \"$1\"" },
      { type: "note", title: "Layers are the point", text: "Putting node_modules in its own layer means a source-only change reuses the cached dependency layer and the build skips npm entirely." },
    ],
  },
  {
    slug: "the-3am-pager-story",
    number: 5,
    title: "The 3am pager story",
    dek: "A retry storm, a missing timeout, and the incident review that changed how we ship.",
    date: "2026-01-15",
    duration: "07:55",
    views: 1988,
    tags: ["incident", "reliability"],
    video: null,
    poster: "assets/thumb-ep-05.jpg",
    thumb: "assets/thumb-ep-05.jpg",
    captions: null,
    body: [
      { type: "p", text: "This is the story of the worst pager I've had: a retry storm that multiplied load by eight and took down the one service that was healthy. It starts, as these stories do, with a sensible decision made in isolation." },
      { type: "h2", text: "What happened" },
      { type: "p", text: "A downstream call had no timeout. When that downstream got slow, every request waited. Callers retried. Each retry waited too. The connection pool filled, health checks failed, and the load balancer did exactly what it was told: it sent traffic to the other instance, which then also filled up." },
      { type: "quote", text: "Retries without timeouts are just a distributed denial-of-service attack you wrote yourself." },
      { type: "p", text: "The fix was three lines: a timeout, a retry budget, and a circuit breaker. The real change was a rule in review: every network call names its timeout." },
    ],
  },
  {
    slug: "static-sites-dynamic-problems",
    number: 6,
    title: "Static sites, dynamic problems",
    dek: "Cache headers, content hashing, and why your 'static' site still needs a deploy strategy.",
    date: "2025-12-18",
    duration: "11:17",
    views: 1630,
    tags: ["static", "caching"],
    video: null,
    poster: "assets/thumb-ep-06.jpg",
    thumb: "assets/thumb-ep-06.jpg",
    captions: null,
    body: [
      { type: "p", text: "Static sites feel like they sidestep the hard parts of deploys. They don't — they just move the hard parts into caching. A stale CDN edge can serve last week's HTML just as effectively as a crashed server." },
      { type: "h2", text: "Hash the assets, not the HTML" },
      { type: "p", text: "Content-hashed filenames can be cached forever. The HTML entry point should be cached for seconds, not days, and must be revalidated. Get this split right and 'deploys' become invisible." },
      { type: "code", lang: "text", text: "assets/app.3f9c1a.css   Cache-Control: public, max-age=31536000, immutable\nindex.html              Cache-Control: public, max-age=0, must-revalidate" },
      { type: "p", text: "This site is built exactly that way. The page you're reading is a static file; the cache rules are the only thing making it feel fast." },
    ],
  },
  {
    slug: "edge-functions-in-plain-english",
    number: 7,
    title: "Edge functions in plain English",
    dek: "What runs where, what's shared, and when the edge is the wrong place for your code.",
    date: "2025-12-04",
    duration: "13:02",
    views: 2840,
    tags: ["edge", "architecture"],
    video: null,
    poster: "assets/thumb-ep-07.jpg",
    thumb: "assets/thumb-ep-07.jpg",
    captions: null,
    body: [
      { type: "p", text: "Edge functions are ordinary functions that run close to the user, with a small runtime and a very short life. That sounds simple, and it is — until you need a database connection or more than a few milliseconds of CPU." },
      { type: "h2", text: "The rule of thumb" },
      { type: "ul", items: [
        "Good at the edge: auth checks, redirects, A/B routing, header rewriting, caching decisions.",
        "Bad at the edge: anything that needs a long-lived connection, heavy CPU, or your main database.",
      ] },
      { type: "p", text: "We build a tiny redirect service at the edge and then break it by adding a database call, to show where the runtime gives up." },
      { type: "note", title: "Cold starts are not the problem", text: "The runtime is fast. The network hops between the edge and your origin are what cost you. Count them." },
    ],
  },
  {
    slug: "one-year-of-shipping-weekly",
    number: 8,
    title: "One year of shipping weekly",
    dek: "What eight releases a quarter taught me about scope, reviews, and saying no.",
    date: "2025-11-20",
    duration: "18:36",
    views: 5120,
    tags: ["process", "shipping"],
    video: null,
    poster: "assets/thumb-ep-08.jpg",
    thumb: "assets/thumb-ep-08.jpg",
    captions: null,
    body: [
      { type: "p", text: "Fifty-two weeks, fifty-two releases. Not because every week needed a feature, but because a weekly cadence turns releases into a habit instead of an event. This is what the year actually looked like." },
      { type: "h2", text: "What worked" },
      { type: "ul", items: [
        "Small batches: a release that takes ten minutes to review is a release that gets reviewed.",
        "Feature flags for anything risky: ship the code, turn it on later.",
        "A changelog written for the person who reported the bug, not for the commit history.",
      ] },
      { type: "quote", text: "The deadline isn't the release. The deadline is the cut-off for the release. Everything after that is just the rehearsal.", by: "Episode 8" },
      { type: "p", text: "What didn't work: shipping on Fridays, and pretending a release with forty open questions is ready. The next season starts with a much smaller scope and a much longer list of things we decided not to do." },
    ],
  },
];

// About page copy, kept as data so build.js can render it uniformly.
export const ABOUT = {
  title: "About",
  dek: "What this vlog is, who makes it, and how it gets published.",
  paragraphs: [
    "vlog is a small video blog about shipping software. Each episode looks at one part of the deploy lane — the build, the switch, the logs, the rollback — and shows it working instead of describing it from a slide.",
    "Episodes are short on purpose. Most are under fifteen minutes and every one has a written summary on its page, so you can skim the post and still get the point.",
    "The site is a static build: plain HTML and CSS, a few lines of JavaScript for the player, and a Node script that turns the episode list into pages. There is no framework and nothing to install to read it.",
  ],
  facts: [
    { k: "Episodes", v: "8" },
    { k: "Cadence", v: "Every two weeks" },
    { k: "Typical length", v: "8–18 minutes" },
    { k: "Written by", v: "Atakan" },
  ],
  contact: "hello@vlog.example",
};
