"""Bejustt — platform pages generator.
Writes src/<page>.html for every platform section and assets/i18n-p.js with all their texts
(8 languages). Run before tools/build.py."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from content_b import K  # noqa: E402
from art import ART, TAB  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
LANGS = ["en", "tr", "fr", "it", "es", "de", "uk", "ro"]
IG = "https://ig.me/m/bejustt.law"

ICON = {
    "book": "M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19.5A2 2 0 0 0 6 21h14M8 7h8",
    "doc": "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
    "scale": "M12 3v18M6 21h12M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z",
    "news": "M4 5h13v14a2 2 0 0 0 2 2H6a2 2 0 0 1-2-2zM17 9h3v10a2 2 0 0 1-2 2M8 9h5M8 13h5M8 17h3",
    "star": "M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z",
    "award": "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 14l-1.5 7 5-3 5 3-1.5-7",
    "mic": "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
    "video": "M3 6h12v12H3zM15 10l6-3v10l-6-3",
    "users": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3",
    "globe": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9z",
    "pen": "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
    "cap": "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6",
    "brief": "M3 7h18v13H3zM8 7V4h8v3M3 12h18",
    "build": "M3 21h18M5 21V10M19 21V10M9.7 21V10M14.3 21V10M2 10l10-6 10 6z",
    "heart": "M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z",
    "chat": "M4 5h16v11H9l-5 4z",
    "cal": "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5",
    "shield": "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z",
    "link": "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7L12 6.3M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1",
    "compass": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z",
    "check": "M5 12.5l4.5 4.5L19 7.5",
}


def ic(name):
    return f'<span class="t-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="{ICON[name]}"/></svg></span>'


EXT = {"nav.mag": "Magazine", "join.apply": "Apply now"}  # keys that live in i18n.js


def txt(key):
    return K[key][0] if key in K else EXT[key]


def T(key, tag="span", cls="", extra=""):
    c = f' class="{cls}"' if cls else ""
    return f'<{tag}{c} data-i18n="{key}"{extra}>{txt(key)}</{tag}>'


def status(key):
    return f'<span class="pf-st"><i></i>{T(key)}</span>' if key else ""


def hero(p, ctas=""):
    art = ART[p]() if p in ART else ""
    n, la = TAB.get(p, ("", ""))
    tab = f'<span class="pf-tab">Tab. {n} · {la}</span>' if n else ""
    return f"""  <section class="pf-hero">
    <div class="pf-art" aria-hidden="true">{art}</div>
    <div class="wrap center">
      {tab}
      {T(p + '.e', 'p', 'eyebrow enter e1')}
      {T(p + '.h', 'h1', 'h-big grad enter e2 gap')}
      {T(p + '.sub', 'p', 'sub enter e3 center-sub')}
      {f'<div class="ctas enter e4">{ctas}</div>' if ctas else ''}
    </div>
  </section>"""


def sec(e, h, inner, sid="", cls=""):
    i = f' id="{sid}"' if sid else ""
    head = (T(e, "p", "eyebrow reveal") if e else "") + (T(h, "h2", "h-mid grad reveal d1") if h else "")
    return f"""  <section class="pf-sec {cls}"{i}>
    <div class="wrap">
      {head}
      {inner}
    </div>
  </section>"""


def cards(items, cols=3):
    out = []
    for n, it in enumerate(items):
        icon, t, d = it[:3]
        st = it[3] if len(it) > 3 else None
        href = it[4] if len(it) > 4 else None
        tag, at = ("a", f' href="{href}"') if href else ("article", "")
        out.append(f"""<{tag}{at} class="rcard glass pf-card reveal d{n % 3}">
          <div class="pf-top">{ic(icon)}{status(st)}</div>
          {T(t, 'h3')}
          {T(d, 'p')}
          {'<span class="pf-arrow" aria-hidden="true">›</span>' if href else ''}
        </{tag}>""")
    return f'<div class="pf-grid c{cols}">' + "\n        ".join(out) + "</div>"


def steps(keys):
    li = "".join(f'<li class="reveal d{i % 3}"><b class="pf-n">§ {i + 1:02d}</b>{T(t, "h3")}{T(d, "p")}</li>' for i, (t, d) in enumerate(keys))
    return f'<ol class="pf-steps">{li}</ol>'


def chips(keys, buttons=False):
    if buttons:
        return '<div class="pf-chips" role="group">' + "".join(
            f'<button type="button" class="pf-chip{" on" if i == 0 else ""}" aria-pressed="{"true" if i == 0 else "false"}" data-i18n="{k}">{K[k][0]}</button>' for i, k in enumerate(keys)) + "</div>"
    return '<div class="pf-chips">' + "".join(f'<span class="pf-chip" data-i18n="{k}">{K[k][0]}</span>' for k in keys) + "</div>"


def empty(t, p, btn=None, href=IG):
    ext = ' target="_blank" rel="noopener"' if href.startswith("http") else ""
    b = f'<a class="btn btn-glass magnet" href="{href}"{ext}>{T(btn)}</a>' if btn else ""
    return f"""<div class="pf-empty glass-xl reveal">
        <span class="pf-orb" aria-hidden="true"><i></i></span>
        {T(t, 'h3')}
        {T(p, 'p')}
        {b}
      </div>"""


def bullets(keys, cls=""):
    return f'<ul class="pf-list {cls}">' + "".join(f'<li>{ic("check")}<span data-i18n="{k}">{K[k][0]}</span></li>' for k in keys) + "</ul>"


def btn(key, href, accent=False, ext=False):
    e = ' target="_blank" rel="noopener"' if ext else ""
    return f'<a class="btn {"btn-accent" if accent else "btn-glass"} magnet" href="{href}"{e}><span data-i18n="{key}">{txt(key)}</span> <span class="arr">›</span></a>'


PAGES = {}

PAGES["publications"] = "\n".join([
    hero("pb", btn("pb.cfb", "#cfp", True) + btn("nav.mag", "{R}magazine/")),
    sec("pb.ce", "pb.ch", cards([("book", "pb.c1t", "pb.c1d", "st.prep", "{R}magazine/"), ("doc", "pb.c2t", "pb.c2d", "st.prep"), ("scale", "pb.c3t", "pb.c3d", "st.prep"),
                                ("news", "pb.c4t", "pb.c4d", "st.prep"), ("star", "pb.c5t", "pb.c5d", "st.prep"), ("award", "pb.c6t", "pb.c6d", "st.soon")])),
    sec("pb.le", None, f'<div class="pf-filter reveal">{T("pb.te", "span", "pf-label")}{chips(["tp.%d" % i for i in range(1, 9)], True)}</div>' + empty("pb.lt", "empty.note"), "latest"),
    sec("pb.pe", "pb.ph", steps([("pb.s%dt" % i, "pb.s%dd" % i) for i in range(1, 6)])),
    sec("pb.cfe", "pb.cfh", f"""<div class="pf-split">
        <div class="reveal">{T("pb.cfp", "p", "sub")}<div class="ctas">{btn("pb.cfb", IG, True, True)}</div></div>
        <div class="glass-xl pf-panel reveal d1">{T("pb.ge", "h3")}{bullets(["pb.g1", "pb.g2", "pb.g3", "pb.g4"])}</div>
      </div>""", "cfp"),
])

MOOTS = ["Philip C. Jessup International Law Moot Court Competition", "Willem C. Vis International Commercial Arbitration Moot",
         "European Law Moot Court Competition", "Monroe E. Price Media Law Moot Court Competition",
         "Telders International Law Moot Court Competition", "John H. Jackson Moot Court Competition on WTO Law"]
PAGES["academy"] = "\n".join([
    hero("ac"),
    sec("ac.pe", "ac.ph", cards([("chat", "ac.c1t", "ac.c1d", "st.soon"), ("pen", "ac.c2t", "ac.c2d", "st.soon"),
                                ("scale", "ac.c3t", "ac.c3d", "st.prep"), ("book", "ac.c4t", "ac.c4d", "st.prep")], 4)),
    sec("ac.we", "ac.wh", cards([("pen", "ac.w1t", "ac.w1d"), ("compass", "ac.w2t", "ac.w2d"), ("globe", "ac.w3t", "ac.w3d")])),
    sec("ac.me", "ac.mh", f"""<div class="pf-split">
        <div class="reveal">{T("ac.mp", "p", "sub")}</div>
        <div class="glass-xl pf-panel reveal d1"><ul class="pf-moots">{"".join(f"<li><b>§ {i + 1:02d}</b>{m}</li>" for i, m in enumerate(MOOTS))}</ul></div>
      </div>""", "moot"),
    sec("ac.ce", None, f'<div class="prose glass reveal pf-note">{ic("award")}{T("ac.cp", "p")}</div>'),
])

PAGES["atlas"] = "\n".join([
    hero("at", btn("at.ce", "#compare", True) + btn("at.de", "#dictionary")),
    '''  <section class="pf-map"><div class="map-stage reveal" aria-label="Map of Europe"><canvas></canvas><div class="map-tip" aria-hidden="true"></div></div></section>''',
    sec("at.pe", "at.ph", '<div id="atlas-profiles" class="pf-profiles"></div>' + T("at.note", "p", "pf-fine reveal"), "profiles"),
    sec("at.ce", "at.ch", '<div id="atlas-compare" class="pf-compare glass-xl reveal"></div>', "compare"),
    sec("at.de", "at.dh", f"""<div class="pf-search reveal"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="dict-q" type="search" data-i18n-ph="at.dph" placeholder="{K['at.dph'][0]}" autocomplete="off"></div>
      <div id="atlas-dict" class="pf-dict"></div>""", "dictionary"),
    sec(None, None, cards([("cap", "at.fe", "at.fp", "st.prep")], 1)),
])

PAGES["opportunities"] = "\n".join([
    hero("op"),
    sec(None, None, f'<div class="pf-filter reveal">{chips(["op.f%d" % i for i in range(6)], True)}</div>' + empty("op.et", "op.ep", "op.eb"), "board"),
    sec("op.ce", "op.ch", cards([("scale", "op.k1t", "op.k1d"), ("shield", "op.k2t", "op.k2d"), ("cap", "op.k3t", "op.k3d"),
                                ("globe", "op.k4t", "op.k4d"), ("brief", "op.k5t", "op.k5d"), ("build", "op.k6t", "op.k6d")])),
    sec("op.me", "op.mh", f"""<div class="pf-split">
        <div class="rcard glass pf-card reveal"><div class="pf-top">{ic("users")}{status("st.prep")}</div>{T("op.mp", "p", "pf-lead")}</div>
        <div class="glass-xl pf-panel reveal d1">{T("op.ve", "h3")}{bullets(["op.v1", "op.v2", "op.v3", "op.v4"])}</div>
      </div>"""),
])

PAGES["events"] = "\n".join([
    hero("ev"),
    sec("ev.ce", None, f'<div id="ev-cal" class="pf-cal glass-xl reveal"></div>{T("ev.none", "p", "pf-fine reveal")}', "calendar"),
    sec("ev.te", "ev.th", cards([("chat", "ev.t1t", "ev.t1d", "st.soon"), ("cap", "ev.t2t", "ev.t2d", "st.soon"), ("users", "ev.t3t", "ev.t3d", "st.soon")])),
    sec(None, None, empty("ev.ae", "ev.ap")),
])

PAGES["voices"] = "\n".join([
    hero("vo"),
    sec(None, None, '<div class="pf-voice glass-xl reveal"><canvas class="voice-field memo" aria-hidden="true"></canvas></div>'),
    sec(None, None, cards([("doc", "vo.c1t", "vo.c1d", "st.prep"), ("mic", "vo.c2t", "vo.c2d", "st.prep"), ("video", "vo.c3t", "vo.c3d", "st.soon")])),
    sec(None, None, empty("vo.et", "vo.ep", "vo.eb")),
])

PAGES["community"] = "\n".join([
    hero("cm", btn("join.apply", "{R}join/", True)),
    sec("cm.se", "cm.sh", cards([("pen", "cm.c1t", "cm.c1d"), ("cap", "cm.c2t", "cm.c2d"), ("globe", "cm.c3t", "cm.c3d"),
                                ("build", "cm.c4t", "cm.c4d"), ("link", "cm.c5t", "cm.c5d"), ("heart", "cm.c6t", "cm.c6d")])),
    sec("cm.ve", None, chips(["cm.r%d" % i for i in range(1, 7)])),
    sec(None, None, f"""<div class="pf-cta glass-xl reveal">{T("cm.jh", "h2", "h-mid grad")}<div class="ctas">{btn("join.apply", "{R}join/", True)}{btn("cta.ig", IG, False, True)}</div></div>"""),
])


def numbered(n):
    return '<div class="pf-grid c3">' + "".join(f"""<article class="rcard glass pf-card reveal d{i % 3}"><b class="pf-n">§ {i + 1:02d}</b>{T(f"pr.{i + 1}t", "h3")}{T(f"pr.{i + 1}d", "p")}</article>""" for i in range(n)) + "</div>"


PAGES["principles"] = "\n".join([
    hero("pr"),
    sec(None, None, numbered(6)),
    sec("pr.ee", None, f'<div class="prose glass reveal pf-note">{ic("shield")}{T("pr.ep", "p")}</div>'),
])

PAGES["press"] = "\n".join([
    hero("ps"),
    sec("ps.ae", None, f'<div class="prose glass reveal">{T("ps.ap", "p")}</div>'),
    sec("ps.le", None, f"""<div class="pf-grid c2">
        <a class="rcard glass pf-card pf-dl reveal" href="{{R}}assets/logo.png" download><div class="pf-logo"><img src="{{R}}assets/logo.png" alt="Bejustt"></div>{T("ps.l1", "h3")}<span class="pf-arrow" aria-hidden="true">↓</span></a>
        <a class="rcard glass pf-card pf-dl reveal d1" href="{{R}}assets/app-icon-1024.png" download><div class="pf-logo"><img class="pf-appic" src="{{R}}assets/app-icon-360.png" alt=""></div>{T("ps.l2", "h3")}<span class="pf-arrow" aria-hidden="true">↓</span></a>
      </div>"""),
    sec("ps.ce", None, '<div class="pf-swatches reveal">' + "".join(
        f'<div class="pf-sw"><i style="background:{c}"></i>{T(k, "b")}<code>{c}</code></div>' for k, c in [("ps.c1", "#02050F"), ("ps.c2", "#0A1638"), ("ps.c3", "#FFFFFF")]) + "</div>"),
    sec("ps.pe", None, f'<div class="prose glass reveal">{T("ps.pp", "p")}</div>'),
    sec("ps.ke", None, f'<div class="pf-cta glass-xl reveal">{T("ps.kp", "p", "sub")}<div class="ctas">{btn("cta.ig", IG, True, True)}</div></div>'),
])


def main():
    for name, body in PAGES.items():
        (ROOT / "src" / f"{name}.html").write_text(f'<main id="main" class="pf">\n{body}\n</main>\n')
    data = {L: {k: v[i] for k, v in K.items()} for i, L in enumerate(LANGS)}
    js = ("/* Bejustt — platform texts (generated by tools/pages.py; edit tools/content_*.py) */\n"
          "(function () { const P = " + json.dumps(data, ensure_ascii=False, separators=(",", ":")) +
          "; Object.keys(P).forEach((l) => Object.assign(window.BJ_I18N[l] || (window.BJ_I18N[l] = {}), P[l])); })();\n")
    (ROOT / "assets" / "i18n-p.js").write_text(js)
    print(len(PAGES), "pages,", len(K), "keys")


if __name__ == "__main__":
    main()
