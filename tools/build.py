#!/usr/bin/env python3
"""Bejustt site builder.

Pages are written once in /src (only the <main> part). This script wraps each
one with the shared head, navigation, footer and language sheet, and writes
the final HTML files. Run from the repo root:  python3 tools/build.py

{R} inside a page means "path back to the site root" (e.g. "" or "../").
To move to your own domain later, change SITE below and run the script again.
"""
import re
from pathlib import Path
from urllib.parse import urlparse

SITE = "https://bejustt.org/"
SW = r"""/* Bejustt service worker — v__V__ */
const C = "bejustt-__V__";
const CORE = ["./", "magazine/", "join/", "app/", "studio/", "assets/style.css?v=__V__", "assets/site.js?v=__V__", "assets/i18n.js?v=__V__", "assets/earth.css?v=__V__", "assets/earth.js?v=__V__", "assets/earth/lights.jpg", "assets/earth/day.jpg", "assets/earth/clouds.jpg"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(C).then((c) => c.addAll(CORE).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== C).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("message", (e) => { if (e.data === "skip") self.skipWaiting(); });
self.addEventListener("fetch", (e) => {
  const r = e.request, u = new URL(r.url); if (r.method !== "GET" || u.origin !== location.origin) return;
  const put = (res) => { if (res && res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; };
  // the app's identity (manifest, icons): always fresh, so an installed app updates its icon by itself
  if (/manifest\.webmanifest$|\/assets\/(icon|app-icon|apple-touch|favicon|studio-)[^/]*$/.test(u.pathname)) { e.respondWith(fetch(r, { cache: "no-cache" }).then(put).catch(() => caches.match(r))); return; }
  // pages: always the newest from the network; the cache is only for when there is no network
  if (r.mode === "navigate") { e.respondWith(fetch(r, { cache: "no-cache" }).then(put).catch(() => caches.match(r).then((m) => m || caches.match("./")))); return; }
  // versioned files never change: cache first
  if (u.searchParams.has("v")) { e.respondWith(caches.match(r).then((m) => m || fetch(r).then(put))); return; }
  // everything else: show the cached copy instantly, refresh it in the background
  e.respondWith(caches.match(r).then((m) => { const f = fetch(r, { cache: "no-cache" }).then(put).catch(() => m); return m || f; }));
});
"""
import re as _re
V = "131"  # bump to refresh browser caches after a change
ROOT = Path(__file__).resolve().parent.parent
LANGS = ["en", "tr", "fr", "it", "es", "de", "uk", "ro"]

PAGES = [
    # src file, output, root prefix, title key, default title, description, nav key
    ("home.html", "index.html", "", "title.home", "Bejustt — By law students, for law students",
     "Bejustt is a legal community founded by law students, for law students. A voice for those at the beginning of their journey in law.", "home"),
    ("magazine.html", "magazine/index.html", "../", "title.mag", "Magazine — Bejustt",
     "The Bejustt Magazine: writing by law students from different countries. The First Edition is in preparation.", "mag"),
    ("join.html", "join/index.html", "../", "title.join", "Team — Bejustt",
     "Bejustt was founded by Berkay Torun, a law student in Ankara. Meet the team and join it as a country representative, student writer or interviewer.", "join"),
    ("app.html", "app/index.html", "../", "title.app", "App — Bejustt",
     "Install the Bejustt app on iPhone, Android, Mac and PC.", "app"),
    ("privacy.html", "privacy/index.html", "../", "title.privacy", "Privacy — Bejustt",
     "How the Bejustt website handles your privacy. No cookies, no trackers.", "privacy"),
    ("voices.html", "voices/index.html", "../", "title.int", "Interviews — Bejustt",
     "Interviews, podcast and video talks with young lawyers, academics and researchers.", "voices"),
    ("about.html", "about/index.html", "../", "title.about", "About — Bejustt",
     "Bejustt, founded by Berkay Torun, is a legal community of law students from different countries: a magazine, interviews and a community without borders.", "about"),
    ("atlas.html", "atlas/index.html", "../", "title.atlas", "Law Atlas — Bejustt",
     "Europe’s legal systems side by side, and the journey of a case from the first hearing to Strasbourg.", "atlas"),
    ("dictionary.html", "dictionary/index.html", "../", "title.dict", "Legal dictionary — Bejustt",
     "Key legal terms in English, Turkish, French, Italian, Spanish, German, Ukrainian and Romanian.", "dict"),
    ("principles.html", "principles/index.html", "../", "title.princ", "Editorial principles — Bejustt",
     "Bejustt is academic, impartial and not affiliated with any political party, movement or ideology.", "princ"),
]

GLOBE = ('<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" '
         'stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c2.8 2.6 '
         '4.2 5.8 4.2 9.5s-1.4 6.9-4.2 9.5c-2.8-2.6-4.2-5.8-4.2-9.5S9.2 5.1 12 2.5z"/></svg>')


# the opening (assets/earth.js): on coming to the home page, every time the home page is opened; bejustt.org/#intro shows it again
WAKE = ('try{var h=document.documentElement;if(h.dataset.theme=="dark"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)h.classList.add("waking")}catch(e){}')

# coming from another page: the sky you left is there from the first moment (assets/earth.js draws on from it)
STILL = ('try{var R=document.documentElement;if((new URLSearchParams(location.search).get("lang")||localStorage.getItem("bj-lang-own")||"en")!="en"){R.classList.add("lg-wait");setTimeout(function(){R.classList.remove("lg-wait")},2500)}}catch(e){}'
         'try{var s=JSON.parse(sessionStorage.getItem("bj-sky")||"null");sessionStorage.removeItem("bj-sky");'
         'if(s&&Date.now()-s.at<12000&&Math.abs(s.w-innerWidth)<2&&s.day==(document.documentElement.dataset.theme=="light")){var K=document.documentElement,O=K.classList.contains("waking");if(!O){window.BJ_sky=s;K.classList.add("arrive")}'
         'var i=document.createElement("img");i.id=O?"bj-leave":"bj-still";i.alt="";i.src=s.img;i.className="depth earth on";i.style.cssText="object-fit:fill;height:"+s.h+"px;pointer-events:none;";document.body.prepend(i);setTimeout(function(){i.remove()},4000)}}catch(e){}')


def head(R, tkey, title, desc, path, noindex=False):
    url = SITE + path.replace("index.html", "")
    alts = "\n".join(f'  <link rel="alternate" hreflang="{l}" href="{url}?lang={l}">' for l in LANGS)
    return f"""<!doctype html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>{title}</title>
  <meta name="description" content="{desc}">
  {'<meta name="robots" content="noindex">' if noindex else f'<link rel="canonical" href="{url}">'}
{'' if noindex else alts + chr(10) + f'  <link rel="alternate" hreflang="x-default" href="{url}">'}
  <meta name="theme-color" content="#04060c">
  <meta name="color-scheme" content="dark light">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Bejustt">
  <meta property="og:title" content="{title}">
  <meta property="og:description" content="{desc}">
  <meta property="og:url" content="{url}">
  <meta property="og:image" content="{SITE}assets/og.jpg?v={V}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="{SITE}assets/og.jpg?v={V}">
  <link rel="icon" type="image/png" href="{R}assets/favicon.png?v={V}">
  <link rel="apple-touch-icon" href="{R}assets/apple-touch-icon.png?v={V}">
  <link rel="manifest" href="{R}manifest.webmanifest">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="Bejustt">
  <link rel="apple-touch-startup-image" media="(device-width: 440px) and (device-height: 956px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1320x2868.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 402px) and (device-height: 874px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1206x2622.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 430px) and (device-height: 932px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1290x2796.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1179x2556.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 428px) and (device-height: 926px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1284x2778.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 390px) and (device-height: 844px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1170x2532.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1125x2436.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1242x2688.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 414px) and (device-height: 896px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="{R}assets/launch/828x1792.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 360px) and (device-height: 780px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" href="{R}assets/launch/1080x2340.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="{R}assets/launch/750x1334.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="{R}assets/launch/2048x2732.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="{R}assets/launch/1668x2388.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 820px) and (device-height: 1180px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="{R}assets/launch/1640x2360.jpg">
  <link rel="apple-touch-startup-image" media="(device-width: 810px) and (device-height: 1080px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" href="{R}assets/launch/1620x2160.jpg">
  <link rel="preload" href="{R}assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{R}assets/fonts/cardo-Regular.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="{R}assets/earth/lights.jpg" as="image">
  <script>addEventListener("beforeinstallprompt",function(e){{e.preventDefault();window.BJ_bip=e}});try{{var t=localStorage.getItem("bj-theme")||"dark";if(t==="auto")t=matchMedia("(prefers-color-scheme: light)").matches?"light":"dark";document.documentElement.dataset.theme=t;}}catch(e){{}}{WAKE if path == "index.html" else ""}if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)document.documentElement.classList.add("is-app");</script>
  <link rel="stylesheet" href="{R}assets/style.css?v={V}">
  <link rel="stylesheet" href="{R}assets/earth.css?v={V}">
</head>"""


def nav(R, key):
    cur = lambda k: ' aria-current="page"' if k == key else ""
    cta = '<a class="nav-cta" href="https://ig.me/m/bejustt.law" target="_blank" rel="noopener" data-i18n="nav.join">Join us</a>'
    return f"""
<a class="skip" href="#main" data-i18n="a11y.skip">Skip to content</a>
<header class="nav">
  <a class="nav-logo" href="{R or './'}" aria-label="Bejustt home"><img src="{R}assets/logo-sm.png" alt="Bejustt" width="113" height="27"></a>
  <ul class="nav-links">
    <li><a href="{R}about/" data-i18n="nav.about"{cur('about')}>About</a></li>
    <li><a href="{R}magazine/" data-i18n="nav.mag"{cur('mag')}>Magazine</a></li>
    <li><a href="{R}voices/" data-i18n="nav.int"{cur('voices')}>Interviews</a></li>
    <li><a href="{R}join/" data-i18n="nav.team"{cur('join')}>Team</a></li>
    <li>{cta}</li>
  </ul>
  <a class="nav-getapp" href="{R}app/"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg><span class="ga-l" data-i18n="nav.getapp">Get the app</span><span class="ga-s" data-i18n="nav.getapp_s">Get app</span></a>

  <button class="lang-btn"  aria-expanded="false" aria-label="Language">{GLOBE}<span class="lang-code">EN</span></button>
  <button class="nav-toggle" aria-label="Menu" aria-expanded="false"><span></span></button>
</header>
"""


OURS = """<div class="one-ours"><div class="wrap">
    <div class="ou-w"><a class="ou-n" href="%(me)sprojects/#oneside" data-me="oneside" target="_blank" rel="noopener" aria-label="oneside">%(star)s<span>one<b>side</b></span></a>
      <a class="ou-h" href="%(me)sprojects/#oneside" data-me="oneside" target="_blank" rel="noopener"><svg class="d" viewBox="0 0 150 70" aria-hidden="true"><path pathLength="1" d="M146 20C118 50 70 62 8 41"/><path pathLength="1" d="M27 29C20 34 14 38 7 41C15 46 22 52 27 60"/></svg><svg class="m" viewBox="0 0 64 74" aria-hidden="true"><path pathLength="1" d="M58 64C34 62 17 42 15 8"/><path pathLength="1" d="M4 22C9 17 12 12 15 7C20 12 25 16 31 19"/></svg><span data-i18n="tm.hand">Click to see our projects</span></a></div>
    <p data-i18n="tm.part">Bejustt is part of oneside, together with these projects.</p>
    <div class="ou-p"><a href="%(me)sprojects/#nvny" data-me="nvny" target="_blank" rel="noopener"><img src="{R}assets/p-nvny.webp" alt="Ne Var Ne Yok" width="308" height="159"></a><a class="co" href="%(me)sprojects/#corpus" data-me="corpus" target="_blank" rel="noopener"><img src="{R}assets/p-corpus.webp" alt="" width="160" height="160"><span lang="tr">CORPUS IURIS GAZİ</span></a></div>
  </div></div>
""" % {"me": "https://berkaytorun.nevarneyok.net.tr/", "star": '''<svg viewBox="-100 -100 200 200" aria-hidden="true"><g fill="currentColor"><path d="M0,100C4,25 25,4 100,0L0,0Z"/><path d="M0,-100C-4,-25 -25,-4 -100,0L0,0Z"/><path d="M-2.4-100h4.8v200h-4.8z"/><path d="M-100-2.4h200v4.8h-200z"/></g></svg>'''}


def footer(R, key=""):
    return f"""
<section class="finale" aria-label="Bejustt">
  <div class="fin-in">
    <span class="fin-glow" aria-hidden="true"></span>
    <img class="fin-logo" src="{R}assets/logo.png" alt="Bejustt" width="1796" height="423" loading="lazy" decoding="async">
    <a class="btn btn-accent magnet fin-btn" href="{R}join/#apply"><span data-i18n="nav.join">Join us</span> <span class="arr">›</span></a>
  </div>
</section>
<section class="one" data-one aria-label="by oneside">
  <div class="one-st"><canvas data-base="{R}assets/" aria-hidden="true"></canvas>
  </div>
  <div class="one-by"><a class="one-t" href="https://berkaytorun.nevarneyok.net.tr/projects/#oneside" data-me="oneside" target="_blank" rel="noopener" aria-label="by oneside"><span>by</span> <img src="{R}assets/os-word.png" alt="oneside" width="191" height="80"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500"/></svg></a></div>
<footer class="footer">
  <div class="wrap">
    <div class="f-brand">
      <img src="{R}assets/logo-sm.png" alt="Bejustt" width="113" height="27">
      <div data-i18n="foot.tag">A legal community founded by law students, for law students.</div>
      <div>© <span data-year></span> Bejustt</div>
    </div>
    <div class="f-side">
      <nav aria-label="Footer" class="f-cols">
        <div class="f-col"><b>Bejustt</b><a href="{R}about/" data-i18n="nav.about">About</a><a href="{R}magazine/" data-i18n="nav.mag">Magazine</a><a href="{R}voices/" data-i18n="nav.int">Interviews</a><a href="{R}join/" data-i18n="nav.team">Team</a></div>
        <div class="f-col"><b data-i18n="nav.more">More</b><a href="{R}app/" data-i18n="nav.app">App</a><a href="{R}atlas/" data-i18n="at.e">Law Atlas</a><a href="{R}dictionary/" data-i18n="nav.dict">Dictionary</a><a href="{R}principles/" data-i18n="nav.princ">Editorial principles</a><a href="{R}privacy/" data-i18n="foot.privacy">Privacy</a><a href="https://instagram.com/bejustt.law" target="_blank" rel="noopener">Instagram</a><a class="f-mail" href="mailto:bejustt@gmail.com">bejustt@gmail.com</a></div>
      </nav>     <div class="f-controls">
        <div class="seg" role="radiogroup" aria-label="Appearance">
          <span class="seg-thumb" aria-hidden="true"></span>
          <button role="radio" data-theme-set="dark" data-i18n="th.dark">Dark</button>
          <button role="radio" data-theme-set="light" data-i18n="th.light">Light</button>
          <button role="radio" data-theme-set="auto" data-i18n="th.auto">Auto</button>
        </div>
        <button class="switch" role="switch" aria-checked="true"><span class="tr"></span><span data-i18n="foot.sounds">Sounds</span></button>
      </div>
    </div>
  </div>
</footer>
</section>

<div class="join-dock" role="complementary" aria-label="Join our team">
  <a href="https://ig.me/m/bejustt.law" target="_blank" rel="noopener">
    <span class="jd-ig" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18" rx="5.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg></span>
    <span class="jd-t"><b data-i18n="dock.t">Want to join our team?</b><small data-i18n="dock.s">Message us on Instagram</small></span>
    <span class="jd-go" aria-hidden="true">›</span>
  </a>
  <button class="jd-x" type="button" aria-label="Close">×</button>
</div>

<div class="lang-scrim" aria-hidden="true"></div>
<div class="lang-sheet" role="dialog" aria-modal="true" aria-labelledby="lang-title">
  <div class="grabber" aria-hidden="true"></div>
  <div class="lang-head">
    <p class="lang-title" id="lang-title" data-i18n="lang.title">Language</p>
    <button class="lang-done" data-i18n="lang.done">Done</button>
  </div>
  <div class="lwheel-wrap">
    <div class="wheel-lens" aria-hidden="true"></div>
    <div class="wheel lwheel" tabindex="0" role="listbox" aria-labelledby="lang-title"><ul></ul></div>
  </div>
</div>

<script src="{R}assets/earth.js?v={V}"></script>
<script src="{R}assets/i18n.js?v={V}"></script>
<script src="{R}assets/i18n-p.js?v={V}"></script>
<script src="{R}assets/site.js?v={V}"></script>
<script src="{R}assets/platform.js?v={V}"></script>
<script src="{R}assets/journey.js?v={V}"></script>
<script src="{R}assets/lumen.js?v={V}"></script>
<script src="{R}assets/oneside.js?v={V}"></script>
{{GLOBE}}</body>
</html>
"""


JSONLD = """<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","name":"Bejustt",
"url":"%s","logo":"%sassets/icon-512.png","description":"A legal community founded by law students, for law students.",
"@id":"%s#organization","email":"bejustt@gmail.com","sameAs":["https://instagram.com/bejustt.law","https://www.linkedin.com/in/bejustt"],
"founder":{"@type":"Person","@id":"https://berkaytorun.nevarneyok.net.tr/#berkay-torun","name":"Berkay Torun","url":"https://berkaytorun.nevarneyok.net.tr/","image":["https://bejustt.org/assets/berkay-torun-1x1.jpg","https://bejustt.org/assets/berkay-torun-4x3.jpg","https://bejustt.org/assets/berkay-torun-16x9.jpg"],"jobTitle":"Founder of Bejustt",
"sameAs":["https://www.linkedin.com/in/berkaytorun55","https://www.instagram.com/berkaytorun55","https://x.com/berkaytorun55"]}}</script>""" % (SITE, SITE, SITE)

PROFILE = """<script type="application/ld+json">{"@context":"https://schema.org","@type":"ProfilePage","url":"%sjoin/","about":{"@id":"%s#organization"},
"mainEntity":{"@type":"Person","@id":"https://berkaytorun.nevarneyok.net.tr/#berkay-torun","name":"Berkay Torun","jobTitle":"Founder of Bejustt","description":"Law student in Ankara and the founder of Bejustt.",
"url":"https://berkaytorun.nevarneyok.net.tr/","image":["https://bejustt.org/assets/berkay-torun-1x1.jpg","https://bejustt.org/assets/berkay-torun-4x3.jpg","https://bejustt.org/assets/berkay-torun-16x9.jpg"],"worksFor":{"@id":"%s#organization"},
"sameAs":["https://www.linkedin.com/in/berkaytorun55","https://www.instagram.com/berkaytorun55","https://x.com/berkaytorun55"]}}</script>""" % (SITE, SITE, SITE)

JOIN_LOC = f"<loc>{SITE}join/</loc>"
JOIN_IMG = "".join(f"<image:image><image:loc>{SITE}assets/{n}</image:loc></image:image>" for n in ("berkay-torun.webp", "berkay-torun-1x1.jpg", "berkay-torun-4x3.jpg", "berkay-torun-16x9.jpg"))
INTRO = ""  # no opening: the page is there at once


_CAP = "A-ZÀ-ÖØ-ÞĂÂÎȘȚŞĞÜÖÇİА-ЯІЇЄҐ"
def _head(v):
    v = re.sub(r"\.\s+(?=[" + _CAP + "])", "<br>", v)
    v = re.sub(r"\.(\s*<br\s*/?>)", r"\1", v, flags=re.I)
    return re.sub(r"\.((?:\s*</\w+>)*\s*)$", r"\1", v)
def headlines(html):
    """Headlines carry no punctuation (same rule as BJ_head in i18n.js)."""
    html = re.sub(r"(<(h[1-4])\b[^>]*>)(.*?)(</\2>)", lambda m: m.group(1) + _head(m.group(3)) + m.group(4), html, flags=re.S)
    return re.sub(r"(<(p|div|span)\b[^>]*class=\"[^\"]*\b(?:h-big|h-mid|hero-title)\b[^\"]*\"[^>]*>)(.*?)(</\2>)",
                  lambda m: m.group(1) + _head(m.group(3)) + m.group(4), html, flags=re.S)

# ---------- Magazine articles ----------
# Each article is one text file in content/articles/<slug>.md:
#   ---
#   title: The headline
#   summary: One sentence that tells the reader why this piece matters
#   author: Full Name
#   about: Law student · University, Country
#   topic: Legal systems
#   date: 2027-01-15
#   lang: en
#   ---
#   The article, in plain text. A blank line starts a new paragraph.
#   ## A section heading     > A pull quote     - a list item     **bold**  *italic*  [link](https://…)
import html as _h, json as _json, datetime as _dt

def _inline(t):
    t = _h.escape(t, quote=False)
    t = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<![*\w])\*(?!\s)(.+?)(?<!\s)\*(?!\w)", r"<em>\1</em>", t)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2" target="_blank" rel="noopener">\1</a>', t)
    return t

def _md(src):
    out, blocks = [], re.split(r"\n\s*\n", src.strip())
    for b in blocks:
        lines = [l.rstrip() for l in b.strip().split("\n")]
        if lines[0].startswith("### "): out.append(f"<h3>{_inline(lines[0][4:])}</h3>"); lines = lines[1:]
        elif lines[0].startswith("## "): out.append(f"<h2>{_inline(lines[0][3:])}</h2>"); lines = lines[1:]
        if not lines: continue
        if all(l.startswith(">") for l in lines):
            out.append("<blockquote>" + _inline(" ".join(l.lstrip("> ").strip() for l in lines)) + "</blockquote>")
        elif all(re.match(r"[-*] ", l) for l in lines):
            out.append("<ul>" + "".join(f"<li>{_inline(l[2:])}</li>" for l in lines) + "</ul>")
        elif all(re.match(r"\d+[.)] ", l) for l in lines):
            out.append("<ol>" + "".join(f"<li>{_inline(re.sub(r'^\d+[.)] ', '', l))}</li>" for l in lines) + "</ol>")
        else:
            out.append("<p>" + _inline(" ".join(lines)) + "</p>")
    return "\n    ".join(out)

def load_articles():
    arts = []
    for f in sorted((ROOT / "content" / "articles").glob("*.md")):
        if f.name.lower() == "readme.md" or f.name.startswith("_"): continue
        raw = f.read_text(encoding="utf-8").replace("\r\n", "\n")
        m = re.match(r"---\n(.*?)\n---\n(.*)", raw, re.S)
        if not m: print("skipped (no header):", f.name); continue
        meta = {}
        for line in m.group(1).split("\n"):
            if ":" in line: k, v = line.split(":", 1); meta[k.strip().lower()] = v.strip()
        if not meta.get("title"): print("skipped (no title):", f.name); continue
        body = m.group(2)
        words = len(re.findall(r"\w+", body))
        slug = re.sub(r"[^a-z0-9-]+", "-", f.stem.lower()).strip("-")
        arts.append(dict(meta, slug=slug, body=body, minutes=max(1, round(words / 220)), date=meta.get("date", ""), lang=meta.get("lang", "en")))
    arts.sort(key=lambda a: a["date"], reverse=True)
    return arts

def _initials(name):
    parts = [p for p in re.split(r"\s+", name.strip()) if p]
    return ((parts[0][0] if parts else "") + (parts[-1][0] if len(parts) > 1 else "")).upper() or "B"

def _card(a, R):
    e = lambda x: _h.escape(x or "")
    return f"""<a class="ac reveal" href="{R}magazine/{a['slug']}/">
        <span class="ac-top"><span>{e(a.get('topic'))}</span><span class="a-time" data-min="{a['minutes']}">{a['minutes']} min read</span></span>
        <strong class="ac-t" lang="{e(a['lang'])}">{_head(e(a['title']))}</strong>
        <span class="ac-s" lang="{e(a['lang'])}">{e(a.get('summary'))}</span>
        <span class="ac-by">{e(a.get('author'))}</span>
      </a>"""

def article_list(arts, R):
    if not arts: return ""
    cards = "\n      ".join(_card(a, R) for a in arts)
    return f"""
  <section class="section ac-sec" id="articles">
    <div class="wrap">
      <p class="eyebrow center reveal" data-i18n="mp.latest">Latest articles</p>
      <div class="ac-grid">
      {cards}
      </div>
    </div>
  </section>
"""

def articles_json(arts):
    """A small list of the magazine's articles (the Studio turns them into carousels)."""
    out = []
    for a in arts:
        q = re.search(r"^>\s*(.+)$", a["body"], re.M)
        out.append({k: a.get(k, "") for k in ("slug", "title", "summary", "author", "about", "topic", "date", "lang")} | {"quote": q.group(1).strip() if q else ""})
    (ROOT / "magazine" / "articles.json").write_text(_json.dumps(out, ensure_ascii=False, indent=1))

def build_articles(arts):
    R = "../../"
    for a in arts:
        e = lambda x: _h.escape(a.get(x) or "")
        others = [o for o in arts if o is not a]
        rel = sorted(others, key=lambda o: (o.get("topic") != a.get("topic"), -int(re.sub(r"\D", "", o["date"]) or 0)))[:3]
        related = ("" if not rel else f"""
  <section class="a-more wrap">
    <p class="eyebrow" data-i18n="a.more">More from the magazine</p>
    <div class="ac-grid">
      {"".join(_card(o, R) for o in rel)}
    </div>
  </section>""")
        date_h = f'<time datetime="{e("date")}" data-date="{e("date")}">{e("date")}</time>' if a["date"] else ""
        body = f"""<div class="progress" aria-hidden="true"><i></i></div>
<main id="main" class="article">
  <header class="a-head wrap narrow">
    <a class="a-back" href="{R}magazine/"><span class="arr">‹</span> <span data-i18n="mp.e">Bejustt Magazine</span></a>
    <p class="eyebrow">{e("topic")}{" · " if a.get("topic") and date_h else ""}{date_h}</p>
    <h1 class="a-title" lang="{e("lang")}">{e("title")}</h1>
    {f'<p class="a-dek" lang="{e("lang")}">{e("summary")}</p>' if a.get("summary") else ""}
    <div class="a-meta">
      <span class="a-av" aria-hidden="true">{_initials(a.get("author", ""))}</span>
      <div><strong>{e("author")}</strong><span>{e("about")}</span></div>
      <span class="a-time" data-min="{a["minutes"]}">{a["minutes"]} min read</span>
    </div>
  </header>
  <article class="a-body wrap narrow" lang="{e("lang")}">
    {_md(a["body"])}
  </article>
  <div class="a-share wrap narrow">
    <button class="a-btn a-sh" type="button" data-i18n="a.share">Share</button>
    <button class="a-btn a-cp" type="button"><span data-i18n="a.copy">Copy link</span></button>
  </div>{related}
</main>
"""
        path = f"magazine/{a['slug']}/index.html"
        desc = (a.get("summary") or a["title"]).replace('"', "&quot;")
        title = f'{_h.escape(a["title"])} — Bejustt Magazine'
        html = head(R, "title.mag", title, desc, path)
        ld = {"@context": "https://schema.org", "@type": "Article", "headline": a["title"], "description": a.get("summary", ""),
              "inLanguage": a["lang"], "author": {"@type": "Person", "name": a.get("author", "")},
              "publisher": {"@type": "Organization", "name": "Bejustt", "logo": {"@type": "ImageObject", "url": SITE + "assets/icon-512.png"}},
              "mainEntityOfPage": SITE + path.replace("index.html", "")}
        if a["date"]: ld["datePublished"] = a["date"]
        html = html.replace("</head>", f'<script type="application/ld+json">{_json.dumps(ld, ensure_ascii=False)}</script>\n</head>')
        html = html.replace('<meta property="og:type" content="website">', '<meta property="og:type" content="article">')
        html += f'\n<body data-title="title.mag" data-page="mag" data-article="1">\n'
        html += nav(R, "mag") + "\n" + body + footer(R).replace("{GLOBE}", "")
        out = ROOT / path; out.parent.mkdir(parents=True, exist_ok=True); out.write_text(headlines(html))
        print("built", path)

def english():
    """The English texts (default language of the static pages), read from the translation files."""
    import json as _jj, subprocess as _sp
    js = "global.window=global;global.document={documentElement:{},addEventListener(){},querySelectorAll(){return[]}};" \
         "require('./assets/i18n.js');require('./assets/i18n-p.js');process.stdout.write(JSON.stringify(BJ_I18N.en))"
    try: return _jj.loads(_sp.run(["node", "-e", js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    except Exception as e: print("english texts unavailable:", e); return {}

def fill(html, EN):
    """Elements written as data-i18n="key">.< get their English text, so the page reads well before any script runs."""
    return re.sub(r'data-i18n="([^"]+)"([^>]*)>\.<', lambda m: f'data-i18n="{m.group(1)}"{m.group(2)}>{EN.get(m.group(1), "")}<', html)

def build():
    EN = english()
    arts = load_articles()
    for src, out, R, tkey, title, desc, key in PAGES:
        body = (ROOT / "src" / src).read_text().replace("<!--ARTICLES-->", article_list(arts, R)).replace("{R}", R).replace("{V}", V)
        noindex = out.endswith("_template.html")
        html = head(R, tkey, title, desc, out, noindex)
        if key in ("home", "join", "about"):
            html = html.replace("</head>", JSONLD + ("\n" + PROFILE if key == "join" else "") + "\n</head>")
        html += f'\n<body data-title="{tkey}" data-page="{key}">\n<script>{STILL}</script>\n'
        g = (f'<script src="{R}assets/map-data.js?v={V}"></script>\n<script src="{R}assets/europe-map.js?v={V}"></script>\n'
             if "map-stage" in body else "")
        if "data-write" in body: g += f'<script src="{R}assets/write.js?v={V}"></script>\n'
        if "data-mag" in body: g += f'<script src="{R}assets/mag.js?v={V}"></script>\n'
        end = footer(R)
        if key == "join":
            end = _re.sub(r'<section class="finale".*?</section>\n', "", end, flags=_re.S)
            end = _re.sub(r'<div class="join-dock".*?</div>\n\n', "", end, flags=_re.S).replace('<footer class="footer">', OURS.replace("{R}", R) + '<footer class="footer">')
        html += nav(R, key) + "\n" + body + end.replace("{GLOBE}", g)
        p = ROOT / out
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(headlines(fill(html, EN)))
        print("built", out)

    build_articles(arts)
    articles_json(arts)
    # pages of articles that were removed
    keep = {a["slug"] for a in arts}
    for d in (ROOT / "magazine").iterdir():
        if d.is_dir() and d.name not in keep and (d / "index.html").exists() and "data-article" in (d / "index.html").read_text():
            (d / "index.html").unlink(); d.rmdir(); print("removed", d.name)
    old = ROOT / "magazine" / "_template.html"
    if old.exists(): old.unlink()

    # 404: GitHub Pages serves it at any depth, so it uses absolute paths from the site root
    A = urlparse(SITE).path  # e.g. "/BEJUSTT/" now, "/" on your own domain
    body = (ROOT / "src" / "404.html").read_text().replace("{R}", A).replace('href="./"', f'href="{A}"')
    html = head(A, "title.404", "Not found — Bejustt", "This page does not exist.", "404.html", True)
    html += '\n<body data-title="title.404" data-page="404">\n' + nav(A, "404") + "\n" + body + footer(A).replace("{GLOBE}", "")
    (ROOT / "404.html").write_text(headlines(html))
    print("built 404.html")

    urls = "".join(f"  <url><loc>{SITE}{p}</loc></url>\n" for p in ["", "about/", "magazine/", "voices/", "join/", "app/", "atlas/", "dictionary/", "principles/", "privacy/"] + [f"magazine/{a['slug']}/" for a in arts])
    (ROOT / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n{urls.replace(JOIN_LOC, JOIN_LOC + JOIN_IMG)}</urlset>\n')
    # the app's icons carry a fingerprint of their own pixels: whenever an icon changes, its address changes,
    # and phones and computers that installed Bejustt pick up the new icon by themselves
    import json as _j, hashlib as _hl
    mf = ROOT / "manifest.webmanifest"; m = _j.loads(mf.read_text())
    def _fp(o):
        if isinstance(o, dict):
            if "src" in o and "/icon" in "/" + o["src"] or "src" in o and "app-icon" in o["src"]:
                f = ROOT / o["src"].split("?")[0]
                if f.exists(): o["src"] = o["src"].split("?")[0] + "?v=" + _hl.md5(f.read_bytes()).hexdigest()[:10]
            for v in o.values(): _fp(v)
        elif isinstance(o, list):
            for v in o: _fp(v)
    _fp(m)
    m["id"] = "./"
    mf.write_text(_j.dumps(m, indent=2, ensure_ascii=False) + "\n")
    st = ROOT / "studio" / "index.html"
    if st.exists():
        st.write_text(re.sub(r'((?:studio\.css|studio\.js|i18n\.js|i18n-p\.js|map-data\.js))(\?v=\d+)?"', lambda m: m.group(1) + f'?v={V}"', st.read_text()))
        sm = ROOT / "studio" / "manifest.webmanifest"; smj = _j.loads(sm.read_text())
        for ic in smj.get("icons", []):
            f = ROOT / ic["src"].split("?")[0].replace("../", "")
            if f.exists(): ic["src"] = ic["src"].split("?")[0] + "?v=" + _hl.md5(f.read_bytes()).hexdigest()[:10]
        sm.write_text(_j.dumps(smj, indent=2, ensure_ascii=False) + "\n")
    # service worker: makes Bejustt installable in one tap and keeps it fast offline
    (ROOT / "sw.js").write_text(SW.replace("__V__", V))
    (ROOT / "robots.txt").write_text(f"User-agent: *\nDisallow: /studio/\nSitemap: {SITE}sitemap.xml\n")


if __name__ == "__main__":
    build()
