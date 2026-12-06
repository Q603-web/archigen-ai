// Phase 1.6 — kill "Queued" dead-ends.
// 1. Extracts every queued tool card in tools.html that bounces to journal.html
//    into queued-tools.json (skipped if the file already exists, so entries can
//    be hand-edited and the stubs regenerated).
// 2. Generates one stub page per tool: tool-<slug>.html ("Review coming soon",
//    interest capture, links back to published work). noindex until the full
//    review ships.
// 3. Repoints the tools.html card hrefs to the stub URLs.
//
// Upgrading a stub to a full review later: publish the article, point the
// tools.html card at it, delete the stub + its queued-tools.json entry.
import { readFileSync, writeFileSync, existsSync } from 'fs';

const CARD_RE = /<a class="card" href="journal\.html">\s*<div class="head"><span class="ticker">([^<]+)<\/span><span class="badge queued">Queued<\/span><\/div>\s*<h3>([^<]+)<\/h3>\s*<p>([\s\S]*?)<\/p>\s*<div class="foot"><span>([^<]*)<\/span>/g;

const slugify = (s) =>
  s.toLowerCase()
   .replace(/&amp;/g, 'and')
   .replace(/[^a-z0-9]+/g, '-')
   .replace(/^-+|-+$/g, '');

// ---- 1. extract / load data ----
let tools;
if (existsSync('queued-tools.json')) {
  tools = JSON.parse(readFileSync('queued-tools.json', 'utf8'));
  console.log(`Loaded ${tools.length} tools from existing queued-tools.json`);
} else {
  const src = readFileSync('tools.html', 'utf8');
  tools = [];
  for (const m of src.matchAll(CARD_RE)) {
    const [, ticker, name, take, vendor] = m;
    tools.push({
      name: name.trim(),
      slug: slugify(name.trim()),
      category: ticker.split('·')[1]?.trim() ?? '',
      take: take.replace(/\s+/g, ' ').trim(),
      vendor: vendor.trim(),
    });
  }
  writeFileSync('queued-tools.json', JSON.stringify(tools, null, 2) + '\n');
  console.log(`Extracted ${tools.length} queued tools -> queued-tools.json`);
}

// ---- 2. generate stubs ----
const esc = (s) => s.replace(/&(?!amp;|middot;|rarr;|mdash;)/g, '&amp;');

const page = (t) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />

<!-- Google Analytics (GA4) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-JJQ4M8NNBR"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  if(!(window.localStorage&&localStorage.getItem('plausible_ignore')==='true')){gtag('config','G-JJQ4M8NNBR');}
</script>
<!-- PostHog (cookieless: in-memory persistence, no recordings; honours the same plausible_ignore opt-out as GA4) -->
<script>
  !function (t, e) { var o, n, p, r; e.__SV || (window.posthog = e, e._i = [], e.init = function (i, s, a) { function g(t, e) { var o = e.split("."); 2 == o.length && (t = t[o[0]], e = o[1]), t[e] = function () { t.push([e].concat(Array.prototype.slice.call(arguments, 0))) } } (p = t.createElement("script")).type = "text/javascript", p.crossOrigin = "anonymous", p.async = !0, p.src = s.api_host + "/static/array.js", (r = t.getElementsByTagName("script")[0]).parentNode.insertBefore(p, r); var u = e; for (void 0 !== a ? u = e[a] = [] : a = "posthog", u.people = u.people || [], Object.defineProperty(u, "toString", { configurable: !0, enumerable: !0, writable: !0, value: function (t) { var e = "posthog"; return "posthog" !== a && (e += "." + a), t || (e += " (stub)"), e } }), Object.defineProperty(u.people, "toString", { configurable: !0, enumerable: !0, writable: !0, value: function () { return u.toString(1) + ".people (stub)" } }), o = "capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getSurveys getActiveMatchingSurveys captureException".split(" "), n = 0; n < o.length; n++)g(u, o[n]); e._i.push([i, s, a]) }, e.__SV = 1) }(document, window.posthog || []);
  if(!(window.localStorage&&localStorage.getItem('plausible_ignore')==='true')){posthog.init('phc_BJ9s2kq7bREwkC3EzJUBwGFkdEmw6c72MeJGWjn53xAF',{api_host:'https://us.i.posthog.com',defaults:'2026-05-30',person_profiles:'identified_only',persistence:'memory',disable_session_recording:true});}
</script>
<title>${esc(t.name)} review — coming soon, ArchiGen AI</title>
<meta name="description" content="The ArchiGen ${esc(t.name)} review is in the queue. Get notified when it drops." />
<meta name="robots" content="noindex" />
<link rel="canonical" href="https://archigenai.com/tool-${t.slug}.html" />

<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@300;400;500;600&display=swap" rel="stylesheet">

<style>
  :root {
    --f-display: 'Fraunces', serif;
    --f-sans: 'Inter', system-ui, sans-serif;
    --f-mono: 'JetBrains Mono', ui-monospace, monospace;
    --paper: #F2EFE8; --paper-2: #EAE5D9;
    --ink: #1A1915; --ink-2: #3A3830;
    --muted: #706A5C; --rule: #1A19151A;
    --forest: #2F4A3A; --terracotta: #C96F4A;
    --marigold: #E2A13B; --cream: #F4EFE3;
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; overflow-x: hidden; }
  body { background: var(--paper); color: var(--ink); font-family: var(--f-sans); font-size: 15px; line-height: 1.5; -webkit-font-smoothing: antialiased; }
  .nav { position: sticky; top: 0; z-index: 50; background: var(--paper); border-bottom: 1px solid var(--rule); }
  .nav-inner { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; padding: 18px 40px; gap: 32px; }
  .brand { display: flex; align-items: center; gap: 12px; font-family: var(--f-display); font-weight: 500; font-size: 20px; letter-spacing: -0.01em; text-decoration: none; color: var(--ink); }
  .brand-mark { width: 32px; height: 32px; border-radius: 6px; background: var(--ink); color: var(--paper); display: grid; place-items: center; font-family: var(--f-mono); font-weight: 600; font-size: 12px; }
  .brand em { font-style: italic; color: var(--muted); font-weight: 300; }
  .nav-links { display: flex; gap: 4px; background: var(--ink); color: var(--paper); padding: 4px; border-radius: 999px; }
  .nav-links a { padding: 8px 16px; border-radius: 999px; color: var(--paper); text-decoration: none; font-size: 13px; font-weight: 500; }
  .nav-links a.active, .nav-links a:hover { background: var(--paper); color: var(--ink); }
  .nav-right { display: flex; justify-content: flex-end; gap: 8px; align-items: center; }
  .btn { padding: 9px 18px; border-radius: 999px; font-size: 13px; font-weight: 500; border: 1px solid var(--rule); background: transparent; color: var(--ink); text-decoration: none; cursor: pointer; display: inline-flex; align-items: center; gap: 8px; }
  .btn:hover { background: var(--ink); color: var(--paper); border-color: var(--ink); }
  .btn.dark { background: var(--ink); color: var(--paper); border-color: var(--ink); }
  .btn.dark:hover { background: var(--forest); border-color: var(--forest); }
  .page-hero { padding: 110px 40px 80px; max-width: 840px; margin: 0 auto; }
  .page-hero .tag { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); margin-bottom: 28px; display: flex; align-items: center; gap: 12px; }
  .page-hero .badge { font-family: var(--f-mono); font-size: 9px; letter-spacing: 0.1em; text-transform: uppercase; padding: 4px 10px; border-radius: 999px; background: var(--marigold); color: var(--ink); }
  .page-hero h1 { font-family: var(--f-display); font-weight: 400; font-size: clamp(44px, 5.5vw, 84px); line-height: 0.95; letter-spacing: -0.04em; margin: 0 0 32px; }
  .page-hero h1 em { font-style: italic; font-weight: 300; color: var(--terracotta); }
  .page-hero p { font-size: 18px; line-height: 1.6; color: var(--ink-2); margin: 0 0 16px; max-width: 60ch; }
  .page-hero .meta { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; color: var(--muted); margin-bottom: 8px; }
  .notify { max-width: 840px; margin: 0 auto; padding: 0 40px 100px; }
  .notify .box { background: var(--ink); color: var(--cream); border-radius: 18px; padding: 40px; }
  .notify h2 { font-family: var(--f-display); font-weight: 400; font-size: 32px; letter-spacing: -0.02em; margin: 0 0 10px; }
  .notify h2 em { font-style: italic; font-weight: 300; color: var(--marigold); }
  .notify p { color: rgba(244,239,227,0.7); margin: 0 0 22px; max-width: 52ch; }
  .news-form { display: flex; gap: 8px; background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.14); border-radius: 999px; padding: 6px; max-width: 460px; }
  .news-form input { flex: 1; border: 0; background: transparent; color: var(--cream); padding: 12px 16px; outline: none; font-family: var(--f-sans); font-size: 14px; }
  .news-form input::placeholder { color: rgba(244,239,227,0.4); }
  .news-form button { background: var(--cream); color: var(--ink); border: 0; padding: 12px 20px; border-radius: 999px; font-family: var(--f-sans); font-size: 13px; font-weight: 500; cursor: pointer; }
  .news-form button:hover { background: var(--marigold); }
  .notify .status { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.06em; color: var(--marigold); margin-top: 12px; display: none; }
  .related { max-width: 840px; margin: 0 auto; padding: 0 40px 100px; }
  .related .label { font-family: var(--f-mono); font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); margin-bottom: 20px; }
  .related a { display: block; padding: 16px 0; border-bottom: 1px solid var(--rule); color: var(--ink); text-decoration: none; font-family: var(--f-display); font-size: 20px; letter-spacing: -0.01em; }
  .related a:hover { color: var(--terracotta); }
  @media (max-width: 640px) { .nav-links { display: none; } .nav-inner { padding: 14px 20px; } .page-hero { padding: 64px 20px 48px; } .notify, .related { padding-left: 20px; padding-right: 20px; } }
</style>
</head>
<body>

<nav class="nav">
  <div class="nav-inner">
    <a href="index.html" class="brand">
      <div class="brand-mark">AG</div>
      <span>ArchiGen<em>/AI</em></span>
    </a>
    <div class="nav-links">
      <a href="journal.html">Journal</a>
      <a href="tools.html" class="active">Tools</a>
      <a href="case-studies.html">Case Studies</a>
      <a href="vista-studios-positioning.html">Vista Studios</a>
      <a href="about.html">About</a>
    </div>
    <div class="nav-right">
      <a href="index.html#newsletter" class="btn dark">Join the studio →</a>
    </div>
  </div>
</nav>

<section class="page-hero">
  <div class="tag"><span class="badge">Review queued</span> <span>${esc(t.category)}${t.vendor ? ' · ' + esc(t.vendor) : ''}</span></div>
  <h1>${esc(t.name)} —<br><em>review coming soon.</em></h1>
  <p class="meta">Our one-line take so far</p>
  <p>${esc(t.take)}</p>
  <p>The full review follows the same testbench as everything else in the directory: real project files, repeat runs, and a verdict you can take to a partner meeting. No vendor demo footage.</p>
</section>

<section class="notify">
  <div class="box">
    <h2>Get notified <em>when it drops.</em></h2>
    <p>One email when the ${esc(t.name)} review publishes. Or join the Sunday letter and catch every review.</p>
    <form class="news-form" data-tool="${esc(t.name)}">
      <input type="email" name="email" placeholder="you@studio.com" required />
      <button type="submit">Notify me →</button>
    </form>
    <div class="status" role="status"></div>
  </div>
</section>

<section class="related">
  <div class="label">While you wait</div>
  <a href="tools.html">Browse the full tool directory →</a>
  <a href="journal.html">Read published reviews in the journal →</a>
  <a href="index.html#newsletter">Join the Sunday letter →</a>
</section>

<script>
  // Same single-edit config as index.html: paste the Beehiiv embed URL
  // here (or regenerate stubs via scripts/generate-queued-stubs.mjs once
  // the constant is set there) and the capture swaps to the live embed.
  var BEEHIIV_FORM_ID = '29e37e2e-720d-43e3-8a35-ccf19808781e';

  (function () {
    var form = document.querySelector('.news-form');
    if (!form) return;
    var status = document.querySelector('.notify .status');
    if (BEEHIIV_FORM_ID) {
      var wrap = document.createElement('div');
      wrap.style.cssText = 'width:100%; max-width:460px;';
      var loader = document.createElement('script');
      loader.async = true;
      loader.src = 'https://subscribe-forms.beehiiv.com/v3/loader.js';
      loader.setAttribute('data-beehiiv-form', BEEHIIV_FORM_ID);
      wrap.appendChild(loader);
      form.replaceWith(wrap);
      return;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var email = form.querySelector('input[name="email"]').value.trim();
      if (!email) return;
      var tool = form.getAttribute('data-tool') || 'this tool';
      var subject = encodeURIComponent('Notify me: ' + tool + ' review');
      var body = encodeURIComponent('Email ' + email + ' when the ' + tool + ' review publishes.');
      window.location.href = 'mailto:hello@archigenai.com?subject=' + subject + '&body=' + body;
      if (status) {
        status.style.display = 'block';
        status.textContent = 'Your email app should open — send the message and you\\'re on the list.';
      }
    });
  })();
</script>

</body>
</html>
`;

let generated = 0;
for (const t of tools) {
  writeFileSync(`tool-${t.slug}.html`, page(t));
  generated++;
}
console.log(`Generated ${generated} stub pages`);

// ---- 3. repoint tools.html ----
let toolsHtml = readFileSync('tools.html', 'utf8');
let repointed = 0;
for (const t of tools) {
  const cardRe = new RegExp(
    `(<a class="card" href=")journal\\.html("(?:[\\s\\S](?!</a>))*?<h3>${t.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</h3>)`
  );
  const next = toolsHtml.replace(cardRe, `$1tool-${t.slug}.html$2`);
  if (next !== toolsHtml) { toolsHtml = next; repointed++; }
}
writeFileSync('tools.html', toolsHtml);
console.log(`Repointed ${repointed} cards in tools.html`);

const leftovers = (toolsHtml.match(/<a class="card" href="journal\.html"/g) || []).length;
console.log(`Cards still pointing at journal.html: ${leftovers}`);
