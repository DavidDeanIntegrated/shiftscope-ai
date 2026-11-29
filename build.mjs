// ShiftScope AI static site generator. Zero dependencies (Node 18+).
import fs from "node:fs";
import path from "node:path";
import { icon } from "./src/icons.mjs";

const BASE = (process.env.BASE || "/").replace(/\/?$/, "/");
const SITE_URL = (process.env.SITE_URL || "").replace(/\/$/, "");
const OUT = "dist";
const read = (name) => JSON.parse(fs.readFileSync(`data/${name}.json`, "utf8"));
const tools = read("tools"),
  cats = read("categories"),
  site = read("site");
const catBy = Object.fromEntries(cats.map((c) => [c.slug, c]));
const inCategory = (c) => tools.filter((t) => t.category === c.slug);
for (const t of tools) {
  if (!catBy[t.category]) throw new Error(`Unknown category ${t.category} on ${t.slug}`);
  if (t.physician_review !== null || t.ratings !== null)
    throw new Error(`${t.slug}: physician review/ratings must stay empty until a real review exists`);
}
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
  );
const u = (p) => BASE + p.replace(/^\//, "");
const host = (url) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};
const formatDate = (date) =>
  new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date + "T00:00:00Z"));
const latest =
  tools
    .map((t) => t.last_verified)
    .sort()
    .at(-1) || site.lastVerified;
const byRecent = (a, b) => b.last_verified.localeCompare(a.last_verified);
const time = (date) => `<time datetime="${esc(date)}">${formatDate(date)}</time>`;
const toolUrl = (t) => u(`tools/${t.slug}/`);
const catUrl = (c) => u(`categories/${c.slug}/`);
const mark = () =>
  `<span class="brand"><img src="${u("assets/favicon.svg")}" width="37" height="37" alt=""><span>ShiftScope</span> <b>AI</b></span>`;
const link = (p, label, current) => `<a href="${u(p)}"${current ? ' aria-current="page"' : ""}>${label}</a>`;
const glyph = (c) => `<span class="workflow-icon" data-workflow="${esc(c.slug)}">${icon(c.slug)}</span>`;
const plural = (n, singular, multiple = singular + "s") => `${n} ${n === 1 ? singular : multiple}`;
const allLinks = [
  ["", "Directory"],
  ["categories/", "Categories"],
  ["methodology/", "How we review"],
  ["newsletter/", "Newsletter"],
  ["about/", "About"],
  ["submit/", "Submit a tool"],
  ["sponsor/", "Sponsor"],
  ["disclaimer/", "Disclaimer"],
];
function layout({ title, desc, body, pathName, comparePage = false }) {
  const active = (p) =>
    pathName === p ||
    (p === "" && pathName.startsWith("tools/")) ||
    (p === "categories/" && pathName.startsWith("categories/"));
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><meta name="theme-color" content="#0c373b">
${SITE_URL ? `<link rel="canonical" href="${SITE_URL}${u(pathName)}">` : ""}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">
<link rel="icon" href="${u("assets/favicon.svg")}" type="image/svg+xml">
<link rel="stylesheet" href="${u("assets/style.css")}">
</head><body data-base="${esc(BASE)}">
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"><div class="wrap topbar">
<a class="homelink" href="${u("")}">${mark()}<span class="sr"> home</span></a>
<nav class="main-nav" id="nav" aria-label="Main navigation">${allLinks
    .slice(0, 3)
    .map(([p, l]) => link(p, l, active(p)))
    .join("")}</nav>
<a class="button newsletter-link" href="${u("newsletter/")}"${pathName === "newsletter/" ? ' aria-current="page"' : ""}>${icon("mail")}<span>Newsletter</span></a>
<button class="nav-toggle js-only" aria-expanded="false" aria-controls="nav" aria-label="Open menu">${icon("menu")}</button>
</div></header><main id="main">${body}</main>
<footer class="site-footer"><div class="wrap">
<div class="footer-row"><a class="homelink" href="${u("")}">${mark()}<span class="sr"> home</span></a><nav aria-label="Footer navigation">${allLinks.map(([p, l]) => link(p, l, pathName === p)).join("")}</nav></div>
<p class="legal">An independent software directory for healthcare professionals. Listings summarize public sources. Confirm clinical suitability, regulatory scope and BAA terms with your institution and the vendor. <a href="${u("disclaimer/")}">Full disclaimer</a>.</p>
<div class="footer-end"><span>© ${new Date().getFullYear()} ShiftScope AI</span><a href="${u("methodology/")}#ads">Editorial independence &amp; sponsorship policy</a></div>
</div></footer><script src="${u("assets/app.js")}" defer></script>
${comparePage ? `<script src="${u("assets/compare.js")}" defer></script>` : ""}
${body.includes("data-beehiiv-form") ? '<script async src="https://subscribe-forms.beehiiv.com/attribution.js"></script>' : ""}</body></html>`;
}
const crumbs = (items) =>
  `<nav class="crumbs" aria-label="Breadcrumb">${items.map(([p, l]) => (p === null ? `<span aria-current="page">${esc(l)}</span>` : `<a href="${u(p)}">${esc(l)}</a>`)).join(icon("chevron"))}</nav>`;
const BEEHIIV = {
  formId: "69e3632a-48aa-459e-bee8-d9a2b7b9db23",
  subscribe: "https://shiftscope-ai.beehiiv.com/subscribe",
};
const newsletterForm = () =>
  `<section class="newsletter-box"><h2>Subscribe to the weekly briefing</h2><div class="beehiiv-embed"><script async src="https://subscribe-forms.beehiiv.com/v3/loader.js" data-beehiiv-form="${BEEHIIV.formId}"></script></div><p>You can also <a href="${BEEHIIV.subscribe}" rel="noopener" target="_blank">subscribe directly on beehiiv</a>. Unsubscribe anytime.</p></section>`;
const sponsoredSlot = `<aside class="sponsored-slot"><strong>Sponsored placement</strong><p>This space is open. Sponsors cannot influence reviews, ratings or rankings. <a href="${u("sponsor/")}">Sponsorship details</a></p></aside>`;
function comparePick(t, label = "Compare") {
  return `<label class="compare-pick js-only"><input type="checkbox" data-pick="${esc(t.slug)}" aria-label="${label} ${esc(t.name)}"><span>${label}</span></label>`;
}
function toolRow(t) {
  const c = catBy[t.category];
  const haystack = [
    t.name,
    t.company,
    t.tagline,
    c.name,
    ...t.features,
    ...t.ehr_integrations,
    t.free_tier ? "free tier" : "",
  ]
    .join(" ")
    .toLowerCase();
  return `<article class="tool-row" data-cat="${esc(c.slug)}" data-name="${esc(t.name)}" data-date="${esc(t.last_verified)}" data-text="${esc(haystack)}" data-free="${Boolean(t.free_tier)}" data-studies="${Boolean(t.studies.length)}" data-fda="${Boolean(t.fda_authorized)}">
${glyph(c)}<div class="entry"><a class="entry-cat" href="${catUrl(c)}">${esc(c.short)}</a><h3><a href="${toolUrl(t)}">${esc(t.name)}</a></h3>
<p>${esc(t.tagline)}</p><div class="entry-meta"><span>${esc(t.company)}</span>${t.free_tier ? '<span class="tag">Free tier</span>' : ""}${t.fda_authorized ? '<span class="tag" title="See the listing for the specific authorized indication">FDA authorization</span>' : ""}${t.studies.length ? `<a href="${toolUrl(t)}#evidence">${plural(t.studies.length, "linked study", "linked studies")}</a>` : ""}</div></div>
${comparePick(t)}</article>`;
}
const compareLink = () =>
  `<a class="button compare-link js-only" data-compare-link href="${u("compare/")}">${icon("compare")}<span>Compare tools</span> <span class="compare-count" hidden><span data-total></span><span class="sr"> selected</span></span></a>`;
function home() {
  const categories = [{ slug: "all", short: "All tools" }, ...cats];
  const catControls = categories
    .map(
      (c) =>
        `<button class="workflow-choice" type="button" data-filter="${c.slug}" aria-pressed="${c.slug === "all"}">${icon(c.slug === "all" ? "directory" : c.slug)}<span>${esc(c.short)}</span><small>${c.slug === "all" ? tools.length : inCategory(c).length}</small></button>`,
    )
    .join("");
  return layout({
    title: "ShiftScope AI | Emergency medicine AI tool directory",
    desc: "Explore AI tools for emergency medicine by workflow, EHR integration, pricing and linked evidence.",
    pathName: "",
    body: `<section class="hero"><div class="wrap hero-inner">
<div class="hero-label">${icon("book")} Emergency medicine field guide</div>
<h1>AI tools for the <em>emergency department.</em></h1>
<p>Find tools for your workflow and see the evidence behind them.</p>
<div class="hero-meta"><span><strong>${tools.length}</strong> tools</span><i></i><span><strong>${cats.length}</strong> workflows</span><i></i><span>${icon("calendar")} Updated ${time(latest)}</span></div>
</div></section>
<section class="wrap directory" id="directory" aria-labelledby="directory-title">
<aside class="filter-rail js-only" id="filter-panel"><h2 id="workflow-title">Clinical workflows</h2><div class="workflow-options" role="group" aria-labelledby="workflow-title">${catControls}</div>
<fieldset><legend>Listing filters</legend>${[
      ["studies", "Has linked studies"],
      ["free", "Offers a free tier"],
      ["fda", "Has FDA authorization"],
    ]
      .map(([v, l]) => `<label class="check-label"><input type="checkbox" data-facet="${v}">${l}</label>`)
      .join("")}</fieldset>
<a class="rail-method" href="${u("methodology/")}">${icon("book")} How we review</a></aside>
<div class="directory-main"><div class="section-title"><h2 id="directory-title" tabindex="-1">Tool directory</h2>${compareLink()}</div>
<div class="search-box js-only">${icon("search")}<label class="sr" for="q">Search tools, vendors or EHRs</label><input type="search" id="q" placeholder="Search tools, vendors or EHRs…" autocomplete="off"><kbd aria-hidden="true">/</kbd></div>
<noscript><p><a href="${u("categories/")}">Browse tools by clinical workflow</a></p></noscript>
<div class="toolbar"><span id="count" aria-live="polite" aria-atomic="true">${tools.length} tools</span><button class="text-button js-only" id="reset" hidden>Clear filters</button><button class="button mobile-filters js-only" aria-controls="filter-panel" aria-expanded="false">${icon("filter")} Filters<span id="filter-count"></span></button>
<label class="sort js-only">${icon("sort")}<span class="sr">Sort tools</span><select id="sort"><option value="recent">Recently checked</option><option value="az">Name A–Z</option></select>${icon("down")}</label></div>
<div id="grid" class="tool-list">${[...tools].sort(byRecent).map(toolRow).join("")}</div>
<nav class="pager js-only" id="pager" aria-label="Directory pages" hidden><button class="button" id="previous" type="button">Previous</button><span id="page-range"></span><button class="button" id="next" type="button">Next</button></nav>
<div id="empty" class="empty" hidden>${icon("search")}<h3>No matching tools</h3><p>Try another search or clear your filters to see the full directory.</p><button class="button" id="empty-clear">Clear search and filters</button></div>
<small class="review-foot">Listings are based on public sources. Physician reviews are pending. <a href="${u("methodology/")}">Read the review method</a>.</small>
</div></section><section class="wrap end-notes"><div>${icon("mail")}<div><h2>What’s new in ED AI</h2><p>A five-minute weekly briefing on new tools, studies and authorizations.</p></div><a class="button" href="${u("newsletter/")}">Get the newsletter</a></div>
<a class="submit-link" href="${u("submit/")}">Suggest a tool or submit a correction</a></section>`,
  });
}

const list = (arr) =>
  arr?.length ? `<ul>${arr.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "<p>Unknown</p>";
function toolPage(t) {
  const c = catBy[t.category];
  const related = inCategory(c)
    .filter((x) => x.slug !== t.slug)
    .slice(0, 3);
  const dataRows = [
    ["EHR integrations", list(t.ehr_integrations)],
    ["Public pricing", esc(t.pricing)],
    ["HIPAA / BAA", esc(t.hipaa_baa)],
    ["FDA status", esc(t.fda_status)],
  ];
  return layout({
    title: `${t.name} | ShiftScope AI`,
    desc: `${t.name} by ${t.company}. ${t.tagline}`,
    pathName: `tools/${t.slug}/`,
    body: `<div class="wrap page-wrap">${crumbs([
      ["", "Directory"],
      [`categories/${c.slug}/`, c.short],
      [null, "Tool profile"],
    ])}
<header class="profile-head"><div class="profile-type">${glyph(c)}<a href="${catUrl(c)}">${esc(c.name)}</a></div><h1>${esc(t.name)}</h1>
<p class="lede">${esc(t.tagline)}</p><div class="profile-by"><b>${esc(t.company)}</b><span>Listing checked ${time(t.last_verified)}</span></div>
<div class="profile-actions"><a class="button primary" href="${esc(t.url)}" target="_blank" rel="nofollow noopener">Vendor website ${icon("external")}</a>${comparePick(t, "Add to comparison")}${compareLink()}</div></header>
<div class="profile-layout"><nav class="contents" aria-label="Profile sections"><h2>In this profile</h2>${[
      ["facts", "Facts at a glance"],
      ["features", "Features & claims"],
      ["evidence", "Linked studies"],
      ["review", "Physician review"],
      ["sources", "Sources"],
    ]
      .map(([id, l]) => `<a href="#${id}">${l}</a>`)
      .join("")}</nav>
<div class="profile-body"><section id="facts"><h2>Facts at a glance</h2><dl class="facts">${dataRows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></section>
<section id="features"><h2>Features &amp; claims</h2><h3>Reported features</h3>${list(t.features)}${t.ed_specific_vendor_claims.length ? `<h3>Vendor-reported ED use</h3><p class="muted">These claims await independent verification.</p>${list(t.ed_specific_vendor_claims)}` : ""}</section>
<section id="evidence"><h2>Linked studies</h2>${t.studies.length ? `<ol class="reading-list">${t.studies.map((s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.title)}</a><small>${esc(host(s.url))}</small></li>`).join("")}</ol>` : `<p>No studies have been linked to this listing yet. <a href="${u("submit/")}">Suggest a study</a>.</p>`}</section>
<section id="review"><h2>Physician review</h2><div class="review-note">${icon("clock")}<div><strong>Physician review coming soon</strong><p>A clinician has yet to rate this tool against the <a href="${u("methodology/")}">ED review criteria</a>.</p></div></div>
<details><summary>ED criteria scorecard</summary><dl class="facts scorecard">${site.criteria.map((cr) => `<div><dt>${esc(cr.name)}</dt><dd>${esc(t.ed_criteria[cr.key] || "Not yet evaluated")}</dd></div>`).join("")}</dl></details></section>
${t.notes ? `<section><h2>Notes</h2><p>${esc(t.notes)}</p></section>` : ""}
<section id="sources"><h2>Public sources</h2><p class="muted">Listing checked ${time(t.last_verified)}. Confirm current terms with the vendor.</p><ol class="reading-list sources">${t.sources.map((s) => `<li><a href="${esc(s)}" target="_blank" rel="noopener nofollow">${esc(host(s))} ${icon("external")}<small>${esc(s)}</small></a></li>`).join("")}</ol><a href="${u("submit/")}">Submit a correction</a></section>
${related.length ? `<section><h2>More in ${esc(c.short)}</h2><div class="tool-list">${related.map(toolRow).join("")}</div></section>` : ""}
</div></div></div>`,
  });
}
function catPage(c) {
  const ts = inCategory(c);
  return layout({
    title: `${c.name} for emergency medicine | ShiftScope AI`,
    desc: c.blurb,
    pathName: `categories/${c.slug}/`,
    body: `<div class="wrap page-wrap">${crumbs([
      ["", "Directory"],
      ["categories/", "Categories"],
      [null, c.short],
    ])}<header class="page-head">${glyph(c)}<h1>${esc(c.name)}</h1><p class="lede">${esc(c.blurb)}</p></header><div class="section-title"><h2>${plural(ts.length, "tool")}</h2>${compareLink()}</div><div class="tool-list">${[...ts].sort(byRecent).map(toolRow).join("")}</div></div>`,
  });
}
function catIndex() {
  return layout({
    title: "Clinical workflows | ShiftScope AI",
    desc: "Explore ED AI tools by clinical workflow.",
    pathName: "categories/",
    body: `<div class="wrap page-wrap">${crumbs([
      ["", "Directory"],
      [null, "Categories"],
    ])}<header class="page-head"><h1>Clinical workflows</h1><p class="lede">Browse ${tools.length} tools by the job they do in the emergency department.</p></header><div class="category-list">${cats.map((c) => `<article>${glyph(c)}<div><h2><a href="${catUrl(c)}">${esc(c.name)}</a></h2><p>${esc(c.blurb)}</p></div><span>${plural(inCategory(c).length, "tool")}</span></article>`).join("")}</div></div>`,
  });
}
function mdPage(file, pathName, title, desc) {
  const html = fs
    .readFileSync(`src/pages/${file}`, "utf8")
    .replaceAll("{{BASE}}", BASE)
    .replace("{{NEWSLETTER_FORM}}", newsletterForm())
    .replace("{{SPONSORED_SLOT}}", sponsoredSlot)
    .replace(
      "{{CRITERIA}}",
      site.criteria.map((c) => `<li><strong>${esc(c.name)}</strong><p>${esc(c.long)}</p></li>`).join(""),
    )
    .replace("{{TOOL_COUNT}}", String(tools.length));
  return layout({
    title: `${title} | ShiftScope AI`,
    desc,
    pathName,
    body: `<div class="wrap page-wrap">${crumbs([
      ["", "Directory"],
      [null, title],
    ])}<div class="article-layout"><article class="prose">${html}</article><nav class="contents article-nav" aria-label="About the guide"><h2>About the guide</h2>${allLinks
      .slice(2)
      .map(([p, l]) => link(p, l, p === pathName))
      .join("")}</nav></div></div>`,
  });
}
function comparison() {
  return layout({
    title: "Compare tools | ShiftScope AI",
    desc: "Compare the public specifications and linked studies for up to three ED AI tools.",
    pathName: "compare/",
    comparePage: true,
    body: `<div class="wrap page-wrap">${crumbs([
      ["", "Directory"],
      [null, "Compare tools"],
    ])}<header class="page-head"><h1>Compare tools</h1><p class="lede">Choose up to three tools to compare their EHR integrations, pricing, regulatory scope and evidence.</p></header><noscript><p>Enable JavaScript for side-by-side comparison, or <a href="${u("")}">open individual tool profiles</a>.</p></noscript><section id="comparison" aria-label="Tool comparison"><p class="js-only" role="status">Loading tool facts…</p></section></div>`,
  });
}
const pages = [
  [
    "methodology.html",
    "methodology/",
    "How we review",
    "Our ED criteria, physician review process and independence policy.",
  ],
  ["submit.html", "submit/", "Submit a tool", "Suggest a tool or send a correction."],
  ["sponsor.html", "sponsor/", "Sponsorship", "Sponsorship and editorial independence."],
  ["about.html", "about/", "About", "About ShiftScope AI."],
  ["newsletter.html", "newsletter/", "Newsletter", "What's new in ED AI, weekly."],
  ["disclaimer.html", "disclaimer/", "Disclaimer", "Medical and editorial disclaimer."],
];
fs.rmSync(OUT, { recursive: true, force: true });
const write = (p, s) => {
  const f = path.join(OUT, p);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, s);
};
write("index.html", home());
write("categories/index.html", catIndex());
write("compare/index.html", comparison());
for (const c of cats) write(`categories/${c.slug}/index.html`, catPage(c));
for (const t of tools) write(`tools/${t.slug}/index.html`, toolPage(t));
for (const page of pages) write(`${page[1]}index.html`, mdPage(...page));
write(
  "404.html",
  layout({
    title: "Page not found | ShiftScope AI",
    desc: "Page not found",
    pathName: "404",
    body: `<div class="wrap page-wrap"><header class="page-head"><h1>Page not found</h1><p><a href="${u("")}">Return to the tool directory</a></p></header></div>`,
  }),
);
fs.cpSync("src/assets", path.join(OUT, "assets"), { recursive: true });
write("data/tools.json", JSON.stringify(tools));
write(
  "robots.txt",
  `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}${u("sitemap.xml")}\n` : ""}`,
);
const urls = [
  "",
  "categories/",
  "compare/",
  ...cats.map((c) => `categories/${c.slug}/`),
  ...tools.map((t) => `tools/${t.slug}/`),
  ...pages.map((p) => p[1]),
];
write(
  "sitemap.xml",
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((p) => `<url><loc>${SITE_URL}${u(p)}</loc></url>`).join("\n")}\n</urlset>\n`,
);
write(".nojekyll", "");
console.log(
  `Built ${tools.length} tools, ${cats.length} categories, ${urls.length} URLs -> ${OUT}/ (BASE=${BASE})`,
);
