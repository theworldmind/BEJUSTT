/* Bejustt Studio — 4K stories, posts, carousels, covers, banners, print and motion in the site's own light.
   Everything is made on this device; nothing is uploaded anywhere. */
(() => {
  "use strict";
  const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
  const D = window.BJ_I18N || {};
  const LANGS = ["tr", "en", "fr", "it", "es", "de", "uk", "ro"];
  const SITE = "bejustt.org";

  /* ---------- words the templates need, in every language ---------- */
  const W = {
    ann: { tr: "Duyuru", en: "Announcement", fr: "Annonce", it: "Annuncio", es: "Anuncio", de: "Ankündigung", uk: "Оголошення", ro: "Anunț" },
    event: { tr: "Etkinlik", en: "Event", fr: "Événement", it: "Evento", es: "Evento", de: "Veranstaltung", uk: "Подія", ro: "Eveniment" },
    welcome: { tr: "Ekibe hoş geldin", en: "Welcome to the team", fr: "Bienvenue dans l’équipe", it: "Benvenuto nel team", es: "Bienvenido al equipo", de: "Willkommen im Team", uk: "Вітаємо в команді", ro: "Bun venit în echipă" },
    rep: { tr: "Ülke temsilcisi", en: "Country representative", fr: "Représentant national", it: "Rappresentante nazionale", es: "Representante nacional", de: "Länderrepräsentant", uk: "Представник країни", ro: "Reprezentant național" },
    readon: { tr: "Devamı bejustt.org’da", en: "Read on at bejustt.org", fr: "La suite sur bejustt.org", it: "Continua su bejustt.org", es: "Sigue leyendo en bejustt.org", de: "Weiterlesen auf bejustt.org", uk: "Читайте далі на bejustt.org", ro: "Citește mai departe pe bejustt.org" },
    quote: { tr: "Alıntı", en: "Quote", fr: "Citation", it: "Citazione", es: "Cita", de: "Zitat", uk: "Цитата", ro: "Citat" },
  };
  const tr = (key, L) => (D[L] || {})[key] ?? (D.en || {})[key] ?? "";
  const word = (k, L) => (W[k] || {})[L] || (W[k] || {}).en || "";
  // headlines carry no full stops (same rule as the site)
  const head = (s) => String(s || "").replace(/<br\s*\/?>/gi, "\n").replace(/\.(\s+)(?=\p{Lu})/gu, "\n").replace(/\.(\s*\n)/g, "$1").replace(/\.\s*$/, "").trim();
  const plain = (s) => String(s || "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\*/g, "").trim();

  /* ---------- formats (design units; exported at the real size) ---------- */
  const FMT = {
    story: { n: "Hikâye", dw: 1080, dh: 1920, out: 2160, safe: [250, 300, 84], title: 128 },
    post: { n: "Gönderi", dw: 1080, dh: 1350, out: 2160, safe: [96, 96, 84], title: 112 },
    square: { n: "Kare", dw: 1080, dh: 1080, out: 2160, safe: [90, 90, 84], title: 104 },
    carousel: { n: "Carousel", dw: 1080, dh: 1350, out: 2160, safe: [110, 110, 90], title: 112, multi: true },
    linkedin: { n: "LinkedIn kapağı", dw: 1584, dh: 396, out: 3168, safe: [56, 56, 120], title: 74, wide: true },
    youtube: { n: "YouTube", dw: 1280, dh: 720, out: 2560, safe: [80, 80, 90], title: 112, wide: true },
    slides: { n: "Sunum 16:9", dw: 1920, dh: 1080, out: 3840, safe: [110, 110, 150], title: 128, wide: true },
    a3: { n: "Afiş A3", dw: 1080, dh: 1527, out: 3508, safe: [120, 120, 110], title: 132, print: [841.89, 1190.55] },
    a2: { n: "Afiş A2", dw: 1080, dh: 1527, out: 4961, safe: [120, 120, 110], title: 132, print: [1190.55, 1683.78] },
  };

  /* ---------- templates ---------- */
  const IC = {
    mag: ["Dergi", "M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19.5A2 2 0 0 0 6 21h14M8 7h8"],
    int: ["Röportaj", "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM19 11a7 7 0 0 1-14 0M12 18v3M8 21h8"],
    team: ["Ekip", "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"],
    dict: ["Sözlük", "M12 2.5a9.5 9.5 0 1 0 0 19 9.5 9.5 0 0 0 0-19zM2.5 12h19M12 2.5c2.8 2.6 4.2 5.8 4.2 9.5s-1.4 6.9-4.2 9.5c-2.8-2.6-4.2-5.8-4.2-9.5S9.2 5.1 12 2.5z"],
    event: ["Etkinlik", "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM16 2v4M8 2v4M3 10h18"],
    ann: ["Duyuru", "M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14"],
    law: ["Hukuk", "M12 3v18M7 21h10M5 7h14M5 7l-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"],
    faq: ["Soru", "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01"],
    app: ["Uygulama", "M12 4v11M7 10.5l5 5 5-5M5 20h14"],
    star: ["Bejustt", null],
  };
  const TPL = {
    free: { n: "Serbest", f: [["eye", "Üst satır"], ["title", "Başlık", 2], ["body", "Metin", 3]], def: (L) => ({ eye: tr("mp.e", L), title: head(plain(tr("mp.h", L))), body: tr("mp.sub", L).split(". ")[0].replace(/\.$/, "") + "." }), multi: true },
    quote: { n: "Alıntı", f: [["quote", "Alıntı", 4], ["who", "Kimin sözü"], ["whoRole", "Unvanı / kaynağı"]], def: (L) => ({ quote: plain(tr("about.text", L)).replace(/\.$/, ""), who: "Bejustt", whoRole: "" }) },
    interview: { n: "Röportaj", f: [["eye", "Üst satır"], ["name", "Konuğun adı"], ["role", "Unvanı"], ["title", "Konu", 2]], def: (L) => ({ eye: tr("nav.int", L), name: "", role: "", title: "" }), photo: "top" },
    announce: { n: "Duyuru", f: [["eye", "Üst satır"], ["title", "Başlık", 2], ["body", "Metin", 3], ["meta", "Tarih / not"]], def: (L) => ({ eye: word("ann", L), title: "", body: "", meta: "" }) },
    writers: { n: "Yazar çağrısı", f: [["eye", "Üst satır"], ["title", "Başlık", 2], ["body", "Metin", 3]], def: (L) => ({ eye: tr("w.e", L), title: head(plain(tr("w.h", L))), body: tr("w.p", L) }) },
    issue: { n: "Sayı kapağı", f: [["issueNo", "Sayı"], ["soon", "Alt yazı"]], def: (L) => ({ issueNo: tr("mp.issue", L), soon: tr("st.soon", L) }), noPos: true },
    welcome: { n: "Hoş geldin", f: [["eye", "Üst satır"], ["name", "İsim"], ["role", "Görevi"]], def: (L) => ({ eye: word("welcome", L), name: "", role: "" }), photo: "circle" },
    rep: { n: "Ülke temsilcisi", f: [["eye", "Üst satır"], ["country", "Ülke"], ["name", "İsim"], ["role", "Üniversite"]], def: (L) => ({ eye: word("rep", L), country: "", name: "", role: "" }), photo: "circle" },
    event: { n: "Etkinlik", f: [["eye", "Üst satır"], ["title", "Etkinliğin adı", 2], ["meta", "Tarih · saat · yer"], ["body", "Kısa açıklama", 2]], def: (L) => ({ eye: word("event", L), title: "", meta: "", body: "" }) },
    highlight: { n: "Öne çıkan kapağı", f: [["icon", "Simge", 0, "icon"]], def: () => ({ icon: "mag" }), only: "story", noPos: true },
    article: { n: "Yazıdan carousel", f: [["art", "Yazı", 0, "article"]], def: () => ({ art: "" }), only: "carousel", noPos: true },
  };
  const SCENES = [["night", "Gece"], ["bright", "Parlak gökyüzü"], ["day", "Gündüz"], ["map", "Avrupa haritası"]];
  const SHAPES = [[0, "Tam ışık"], [1, "İki ışın"], [2, "Tek ışın"]];
  const POS = [["top", "Üst"], ["mid", "Orta"], ["bottom", "Alt"]], ALIGN = [["center", "Ortalı"], ["left", "Sola"]];

  /* ---------- state ---------- */
  const S = {
    tpl: "free", fmt: "story", lang: "tr", n: 4, slide: 0,
    scene: "night", haze: 1, shape: 0, tscale: 1, fromTR: true, handle: false, size: 1.1, gain: 1, ang: 0, hx: 0, hy: 0.2, stars: true, logo: true, seed: 0,
    pos: "bottom", align: "center", txt: {}, slides: [], photo: null, cut: false,
  };
  let photoImg = null, cutMask = null, articles = [];

  /* ---------- the sky and the light: one shader, rendered in tiles so any size works ---------- */
  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `precision highp float;
  uniform vec2 uFull, uOff, uH; uniform float uSC, uG, uHaze, uStars, uAng, uSet, uSeed, uMode, uLayer;
  float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
    return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*n2(p); p = p*2.07 + vec2(3.1, 7.7); a *= .5; } return v; }
  float ribbon(vec2 p, float ang, float k2, float k3, float w0, float spread, float len, float soft, float seed){
    vec2 d = vec2(cos(ang), sin(ang)), n = vec2(-d.y, d.x);
    float s = dot(p, d); if (s < -.02) return 0.;
    float e3 = exp(-s*2.), dn = 1. + s*.9, cq = k2*s*s/dn + k3*s*s*s*e3, sl = k2*(2.*s + .9*s*s)/(dn*dn) + k3*e3*(3.*s*s - 2.*s*s*s);
    float q = (dot(p, n) - cq)/sqrt(1. + sl*sl);
    float w = max(w0 + s*spread, w0*.6);
    float fall = exp(-s/len)*smoothstep(-.02, .03, s);
    float body = exp(-pow(max(q, 0.)/(w*soft), 2.))*exp(-pow(min(q, 0.)/w, 2.));
    float rim = exp(-pow(q/(w*.22 + .004), 2.));
    float st = fbm(vec2(q/w*1.6 + seed, s*1.4 + seed)), fib = fbm(vec2(q/w*9. + seed*2., s*2.2));
    return (body*(.35 + .55*st)*(.55 + .7*fib) + rim*.55)*pow(w0/w, .3)*fall*(1. + exp(-s*6.)*.35);
  }
  float star(vec2 p, float dens, float sz){
    vec2 c = floor(p), f = fract(p); float h = h1(c + uSeed*7.); if (h < 1. - dens) return 0.;
    vec2 o = vec2(h1(c + 3.1 + uSeed), h1(c + 7.7 + uSeed))*.7 + .15; float d = length(f - o);
    return smoothstep(sz, 0., d)*(.35 + .65*h1(c + 1.3));
  }
  void main(){
    vec2 fc = gl_FragCoord.xy + uOff;
    vec2 uv = (fc - .5*uFull)/uFull.y;
    vec2 c = uv - uH; float ca = cos(uAng), sa = sin(uAng); c = mat2(ca, sa, -sa, ca)*c/uSC;
    float r = length(uv - uH), js = uSeed*.37;
    vec3 col;
    if (uMode > 1.5) {   // day
      col = mix(vec3(.93, .95, 1.), vec3(.84, .88, .99), smoothstep(-.6, .7, -uv.y));
      col += vec3(.05, .05, .02)*exp(-r*1.4);
    } else {
      col = mix(vec3(.010, .020, .068), vec3(.003, .006, .020), smoothstep(.1, 1.1, length(uv*vec2(1., .8))));
      col += vec3(.030, .040, .120)*exp(-r*1.6);
    }
    if (uHaze > .01) {
      vec2 hp = uv + vec2(js, js*.6);
      float a = fbm(hp*1.7 + vec2(3.2, 1.1)), b = fbm(hp*3.3 - vec2(1.7, 4.4) + a*.8);
      vec3 hz = vec3(.09, .08, .28)*smoothstep(.42, .9, a*.65 + b*.55)*(.55 + .9*exp(-r*1.3)) + vec3(.04, .06, .19)*b*b*(.4 + .6*exp(-r*2.));
      if (uHaze > 1.) { float c2 = fbm(hp*5.2 + b*1.3); hz += vec3(.10, .07, .30)*smoothstep(.5, .95, c2*(.6 + a))*(uHaze - 1.)*(.5 + exp(-r*1.5)); }
      if (uMode > 1.5) col -= hz*.55*min(uHaze, 1.); else col += hz*min(uHaze, 1.6);
    }
    if (uStars > .5 && uMode < 1.5) {
      float px = uFull.y/2160.;
      col += vec3(.85, .89, 1.)*(star(fc/(26.*px), .045, .07) + star(fc/(61.*px), .06, .05)*1.3);
    }
    if (uMode > .5 && uMode < 1.5) {   // the end of the page: a sky full of light
      col = col*2.05 + vec3(.125, .165, .36)*(.85 + .3*smoothstep(.6, -.4, uv.y));
    }
    float I = 0., j = h1(vec2(uSeed, 3.))*.3 - .15;
    I += ribbon(c, 1.20 + j, -.55, .25, .006, .27, 4.0, .40, 1. + uSeed)*1.7;
    if (uSet < 1.5) I += ribbon(c, 3.55 - j*.6, .95, -.3, .007, .22, 2.9, .5, 9. + uSeed)*1.35;
    if (uSet < .5) {
      I += ribbon(c, .62 + j*.5, -.38, .0, .007, .17, 3.0, .45, 4. + uSeed)*1.0;
      I += ribbon(c, 1.85, .55, .0, .010, .50, 2.4, .8, 13. + uSeed)*.55;
      I += ribbon(c, -.95, -.6, .0, .010, .30, 1.08, .7, 17. + uSeed)*.35;
    }
    I *= 2.1;
    float rc = length(c); I += exp(-rc*26.)*2.2 + exp(-rc*8.)*.6 + exp(-rc*3.)*.18;
    I *= uG;
    vec3 L = 1. - exp(-I*vec3(.24, .30, 1.25));
    L = mix(L, vec3(1.), smoothstep(.9, 3.2, I)*.75);
    L += vec3(.86, .89, 1.)*exp(-rc*16.)*.22*uG;
    L = clamp(L, 0., 1.);
    if (uLayer > 1.5) { gl_FragColor = vec4(uMode > 1.5 ? mix(vec3(1.), vec3(.56, .64, 1.), clamp(dot(L, vec3(.3, .4, .3))*1.15, 0., 1.)) : L, 1.); return; }
    if (uLayer < .5) {
      if (uMode > 1.5) col *= mix(vec3(1.), vec3(.56, .64, 1.), clamp(dot(L, vec3(.3, .4, .3))*1.15, 0., 1.));
      else col = 1. - (1. - col)*(1. - L);
    }
    col += (h1(fc) - .5)/255.;
    gl_FragColor = vec4(clamp(col, 0., 1.), 1.);
  }`;
  const gc = document.createElement("canvas");
  const gl = gc.getContext("webgl", { preserveDrawingBuffer: true, antialias: false, alpha: false });
  let prog = null, U = {};
  if (gl) {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) prog = null;
    else {
      const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      gl.useProgram(prog); const lp = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      ["uFull", "uOff", "uH", "uSC", "uG", "uHaze", "uStars", "uAng", "uSet", "uSeed", "uMode", "uLayer"].forEach((n) => (U[n] = gl.getUniformLocation(prog, n)));
    }
  }
  const MAXV = gl ? Math.min(4096, ...gl.getParameter(gl.MAX_VIEWPORT_DIMS)) : 0;
  // the sky for a canvas of w×h pixels (the whole panorama for a carousel); layer 0: all, 1: sky only, 2: light only
  const sky = (w, h, layer = 0) => {
    const out = document.createElement("canvas"); out.width = w; out.height = h;
    const c = out.getContext("2d");
    if (!prog) { c.fillStyle = S.scene === "day" ? "#eef1fb" : "#040820"; c.fillRect(0, 0, w, h); return out; }
    const mode = S.scene === "bright" ? 1 : S.scene === "day" ? 2 : 0;
    // the heart is placed in slide units: for a carousel it sits in the slide it belongs to
    const f = FMT[S.fmt], per = f.multi ? w / S.n : w;
    const heartSlide = f.multi ? Math.min(S.n - 1, Math.max(0, Math.round((S.n - 1) * 0.35))) : 0;
    const hxPx = per * heartSlide + per / 2 + S.hx * h, hyPx = h / 2 + S.hy * h;
    gl.uniform2f(U.uFull, w, h); gl.uniform2f(U.uH, (hxPx - w / 2) / h, (hyPx - h / 2) / h);
    gl.uniform1f(U.uSC, 0.24 * S.size * (f.wide ? 1.25 : 1)); gl.uniform1f(U.uG, S.gain); gl.uniform1f(U.uHaze, S.haze); gl.uniform1f(U.uStars, S.stars ? 1 : 0);
    gl.uniform1f(U.uAng, S.ang); gl.uniform1f(U.uSet, S.shape); gl.uniform1f(U.uSeed, S.seed); gl.uniform1f(U.uMode, mode); gl.uniform1f(U.uLayer, layer);
    for (let y = 0; y < h; y += MAXV) for (let x = 0; x < w; x += MAXV) {
      const tw = Math.min(MAXV, w - x), th = Math.min(MAXV, h - y);
      if (gc.width !== tw || gc.height !== th) { gc.width = tw; gc.height = th; }
      gl.viewport(0, 0, tw, th); gl.uniform2f(U.uOff, x, h - y - th);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      c.drawImage(gc, 0, 0, tw, th, x, y, tw, th);
    }
    return out;
  };

  /* ---------- Europe, in points of light ---------- */
  const ANKARA = [9.937, -10.07];
  const mapFrame = (x0, y0, w, h) => { const sc = Math.min(w / 56, h / 46); return { sc, cx: x0 + w / 2 - 0.5 * sc, cy: y0 + h / 2 - 1.2 * sc }; };
  const drawMap = (c, x0, y0, w, h, u) => {
    const M = window.BJ_MAP; if (!M) return;
    const d = M.dots, { sc, cx, cy } = mapFrame(x0, y0, w, h), day = S.scene === "day";
    const lit = S.fromTR, lx = ANKARA[0], ly = ANKARA[1];
    const r = Math.max(1.2, 0.13 * sc);
    c.save();
    // the land, point by point; when the light rises from Türkiye, the land near it is lit and the light fades westward
    for (let i = 0; i < d.length; i += 2) {
      const x = d[i], y = d[i + 1], px = cx + x * sc, py = cy - y * sc;
      let a = 0.42, k = 0;
      if (lit) { const dd = Math.hypot(x - lx, (y - ly) * 1.25); k = Math.exp(-dd / 5.5); a = 0.24 + 0.7 * k; }
      c.fillStyle = day ? `rgba(11,20,38,${(a * 0.9).toFixed(3)})` : `rgba(${Math.round(190 + 65 * k)},${Math.round(200 + 55 * k)},255,${a.toFixed(3)})`;
      c.beginPath(); c.arc(px, py, r * (1 + 0.45 * k), 0, 6.2832); c.fill();
    }
    // capitals: small soft lights
    (M.caps || []).forEach(([, x, y]) => {
      const px = cx + x * sc, py = cy - y * sc, R = 0.75 * sc;
      const g = c.createRadialGradient(px, py, 0, px, py, R);
      g.addColorStop(0, day ? "rgba(40,60,200,.45)" : "rgba(230,236,255,.85)"); g.addColorStop(0.3, day ? "rgba(40,60,200,.1)" : "rgba(160,180,255,.22)"); g.addColorStop(1, "rgba(160,180,255,0)");
      c.fillStyle = g; c.beginPath(); c.arc(px, py, R, 0, 6.2832); c.fill();
    });
    c.restore();
  };
  // where Ankara falls on the map for this format (the light rises there)
  const mapRect = (W, H, nSl, f) => f.wide ? [W * 0.45, 0, W * 0.55, H] : [-W / nSl * 0.04, H * 0.03, W / nSl * 1.08, H * 0.64];
  const ankaraAt = (W, H, nSl, f) => { const m = mapRect(W, H, nSl, f), q = mapFrame(m[0], m[1], m[2], m[3]); return [q.cx + ANKARA[0] * q.sc, q.cy - ANKARA[1] * q.sc]; };

  /* ---------- the photo, toned into the night ---------- */
  const tone = (img, w, h, mask) => {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d");
    const s = Math.max(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s;
    c.drawImage(img, (w - iw) / 2, (h - ih) / 2, iw, ih);
    const id = c.getImageData(0, 0, w, h), p = id.data, day = S.scene === "day";
    for (let i = 0; i < p.length; i += 4) {
      const l = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255, k = Math.pow(l, 0.92), hi = Math.max(0, (l - 0.72) / 0.28);
      if (day) { p[i] = 30 + 215 * k; p[i + 1] = 40 + 210 * k; p[i + 2] = 90 + 165 * k; }
      else { p[i] = 8 + 92 * k + 150 * hi * hi; p[i + 1] = 12 + 98 * k + 140 * hi * hi; p[i + 2] = 40 + 200 * k + 15 * hi; }
    }
    if (mask) { const mw = mask.width, mh = mask.height, md = mask.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const sx = ((x - (w - iw) / 2) / iw) * mw | 0, sy = ((y - (h - ih) / 2) / ih) * mh | 0;
        const m = sx >= 0 && sy >= 0 && sx < mw && sy < mh ? md[sy * mw + sx] : 0;
        p[(y * w + x) * 4 + 3] = Math.max(0, Math.min(255, (m - 0.25) / 0.5 * 255));
      } }
    c.putImageData(id, 0, 0);
    return cv;
  };

  /* ---------- text ---------- */
  const setLS = (c, v) => { if ("letterSpacing" in c) c.letterSpacing = v; };
  const wrap = (c, text, maxW) => {
    const lines = [];
    String(text).split("\n").forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean); let line = "";
      words.forEach((w) => { const t = line ? line + " " + w : w; if (c.measureText(t).width <= maxW || !line) line = t; else { lines.push(line); line = w; } });
      if (line) lines.push(line);
    });
    return lines;
  };
  // each kind of text, in design units at scale 1
  const STY = (f, day) => ({
    eye: { font: (s) => `600 ${s}px Inter, sans-serif`, size: 34, lh: 1.25, ls: 0.02, color: day ? "rgba(40,54,96,.85)" : "rgba(196,208,255,.85)", gap: 0.7, max: 2 },
    title: { font: (s) => `800 ${s}px "Inter Display", Inter, sans-serif`, size: f.title * (S.tscale || 1), lh: 0.98, ls: -0.045, grad: true, gap: 0.42, max: 5 },
    quote: { font: (s) => `italic 400 ${s}px Cardo, Georgia, serif`, size: f.title * 0.78, lh: 1.12, ls: -0.01, color: day ? "#0b1426" : "#f2f5ff", gap: 0.5, max: 8 },
    body: { font: (s) => `500 ${s}px Inter, sans-serif`, size: 40, lh: 1.38, ls: 0, color: day ? "rgba(30,40,70,.82)" : "rgba(232,238,255,.82)", gap: 0.5, max: 7 },
    name: { font: (s) => `800 ${s}px "Inter Display", Inter, sans-serif`, size: 66, lh: 1.02, ls: -0.035, grad: true, gap: 0.3, max: 2 },
    role: { font: (s) => `600 ${s}px Inter, sans-serif`, size: 34, lh: 1.3, ls: 0, color: day ? "rgba(40,54,96,.8)" : "rgba(210,218,255,.78)", gap: 0.4, max: 3 },
    meta: { font: (s) => `600 ${s}px Inter, sans-serif`, size: 36, lh: 1.3, ls: 0.01, color: day ? "#1b2a6a" : "#ffffff", gap: 0.4, max: 2 },
  });
  // fit a stack of texts into a box: everything shrinks together until it fits, and nothing ever leaves the box
  const layout = (c, items, box, f, day, u) => {
    const st = STY(f, day);
    let k = 1, lay = null;
    for (let it = 0; it < 60; it++) {
      let hgt = 0; lay = [];
      items.forEach((itm, i) => {
        const y = st[itm.k], size = y.size * u * k * (itm.scale || 1);
        c.font = y.font(size); setLS(c, `${(y.ls * size).toFixed(2)}px`);
        const lines = wrap(c, itm.text, box.w * (itm.k === "body" && !f.wide ? 0.9 : 1));
        const wide = lines.some((l) => c.measureText(l).width > box.w + 1);
        const h = lines.length * size * y.lh, gap = i < items.length - 1 ? size * y.gap : 0;
        lay.push({ ...itm, y0: hgt, size, lines, st: y, wide, h }); hgt += h + gap;
      });
      const bad = lay.some((l) => l.wide || l.lines.length > l.st.max);
      if (!bad && hgt <= box.h) { lay.h = hgt; return lay; }
      k *= 0.95;
    }
    lay.h = lay.reduce((a, l) => a + l.h, 0); return lay;
  };
  const drawText = (c, lay, x, y, align, day, u) => {
    c.textAlign = align === "center" ? "center" : "left"; c.textBaseline = "alphabetic";
    lay.forEach((l) => {
      c.font = l.st.font(l.size); setLS(c, `${(l.st.ls * l.size).toFixed(2)}px`);
      let yy = y + l.y0;
      c.save();
      if (l.st.grad && !day) { c.shadowColor = "rgba(150,172,255,.42)"; c.shadowBlur = 50 * u; }
      l.lines.forEach((line) => {
        yy += l.size * l.st.lh;
        const base = yy - l.size * (l.st.lh - 0.8) * 0.5;
        if (l.st.grad) {
          const g = c.createLinearGradient(0, base - l.size * 0.85, 0, base + l.size * 0.2);
          if (day) { g.addColorStop(0, "#0b1426"); g.addColorStop(1, "#33406a"); } else { g.addColorStop(0, "#ffffff"); g.addColorStop(0.55, "#ffffff"); g.addColorStop(1, "#b9c2d8"); }
          c.fillStyle = g;
        } else c.fillStyle = l.st.color;
        c.fillText(line, x, base);
      });
      c.restore();
    });
  };
  // a four-pointed star with curved arms (no straight lines)
  const sparkle = (c, x, y, R, color) => {
    const k = R * 0.07; c.save(); c.translate(x, y); c.beginPath();
    c.moveTo(0, -R); c.quadraticCurveTo(k, -k, R, 0); c.quadraticCurveTo(k, k, 0, R); c.quadraticCurveTo(-k, k, -R, 0); c.quadraticCurveTo(-k, -k, 0, -R);
    c.fillStyle = color; c.shadowColor = "rgba(170,190,255,.8)"; c.shadowBlur = R * 0.5; c.fill(); c.restore();
  };
  const logo = new Image(); logo.src = "../assets/logo.png";
  const drawSign = (c, W, H, bottomPad, u, day) => {
    if (!S.logo || !logo.complete || !logo.naturalWidth) return 0;
    const lw = 300 * u, lh = lw * logo.naturalHeight / logo.naturalWidth, ly = H - bottomPad - lh - (S.handle ? 44 : 8) * u;
    c.save(); if (day) c.filter = "invert(1) brightness(.15)";
    c.globalAlpha = 0.95; c.drawImage(logo, (W - lw) / 2, ly, lw, lh); c.restore();
    if (S.handle) { c.font = `600 ${24 * u}px Inter, sans-serif`; setLS(c, `${(1.5 * u).toFixed(1)}px`); c.textAlign = "center";
      c.fillStyle = day ? "rgba(30,40,70,.7)" : "rgba(205,214,245,.72)"; c.fillText("@bejustt.law", W / 2, ly + lh + 46 * u); }
    return lh + 90 * u;
  };
  const drawIcon = (c, key, x, y, size, day) => {
    const ic = IC[key]; if (!ic) return;
    if (!ic[1]) { sparkle(c, x, y, size * 0.55, day ? "#0b1426" : "#ffffff"); return; }
    c.save(); c.translate(x - size / 2, y - size / 2); c.scale(size / 24, size / 24);
    c.lineWidth = 1.6; c.lineCap = "round"; c.lineJoin = "round"; c.strokeStyle = day ? "#0b1426" : "#ffffff";
    c.shadowColor = "rgba(170,190,255,.9)"; c.shadowBlur = day ? 0 : 6; c.stroke(new Path2D(ic[1])); c.restore();
  };

  /* ---------- compose one image ---------- */
  // returns { canvas, ops }: ops are the separate pieces of writing, used by the video to bring them in one by one
  const compose = (scale = 1, opts = {}) => {
    const f = FMT[S.fmt], tp = TPL[S.tpl], L = S.lang, txt = opts.txt || S.txt, day = S.scene === "day";
    const nSl = f.multi ? S.n : 1, dw = f.dw * nSl, dh = f.dh;
    const W = Math.round(dw * (f.out / f.dw) * scale), H = Math.round(dh * (f.out / f.dw) * scale), u = W / dw;
    const cv = opts.canvas || document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    const layers = opts.layers;   // video: separate sky and light
    const keepH = [S.hx, S.hy];
    if (S.scene === "map" && S.fromTR) { const [ax, ay] = ankaraAt(W, H, nSl, f); S.hx = (ax - (f.multi ? W / nSl / 2 : W / 2)) / H; S.hy = (H / 2 - ay) / H; }
    if (!layers) c.drawImage(sky(W, H, 0), 0, 0);
    opts._skyH = [S.hx, S.hy]; [S.hx, S.hy] = keepH;
    const ops = [];
    const add = (fn) => { ops.push(fn); if (!opts.split) fn(c); };
    if (S.scene === "map") add((cc) => { const m = mapRect(W, H, nSl, f);
      const mc = document.createElement("canvas"); mc.width = W; mc.height = H; const mx = mc.getContext("2d"); drawMap(mx, m[0], m[1], m[2], m[3], u);
      const g = mx.createRadialGradient(m[0] + m[2] / 2, m[1] + m[3] / 2, 0, m[0] + m[2] / 2, m[1] + m[3] / 2, Math.max(m[2], m[3]) * 0.55);
      g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.5, "rgba(0,0,0,.9)"); g.addColorStop(0.82, "rgba(0,0,0,0)");
      mx.globalCompositeOperation = "destination-in"; mx.fillStyle = g; mx.fillRect(0, 0, W, H); cc.drawImage(mc, 0, 0); });
    const [sT, sB, sS] = f.safe.map((v) => v * u);
    // photo
    if (photoImg && !/^(issue|highlight)$/.test(S.tpl)) {
      const ph = tp.photo || "bg";
      if (ph === "circle") {
        const D0 = 380 * u, cx = W / 2, cy = sT + D0 / 2 + 20 * u;
        add((cc) => { const t = tone(photoImg, Math.round(D0), Math.round(D0), null);
          cc.save(); cc.shadowColor = "rgba(150,170,255,.7)"; cc.shadowBlur = 60 * u; cc.beginPath(); cc.arc(cx, cy, D0 / 2 + 6 * u, 0, 6.2832); cc.fillStyle = "rgba(200,212,255,.55)"; cc.fill(); cc.restore();
          cc.save(); cc.beginPath(); cc.arc(cx, cy, D0 / 2, 0, 6.2832); cc.clip(); cc.drawImage(t, cx - D0 / 2, cy - D0 / 2); cc.restore(); });
        opts._top = sT + D0 + 80 * u;
      } else if (S.cut && cutMask) {
        add((cc) => { const ph2 = Math.round(H * 0.62), pw = Math.round(W / nSl); const t = tone(photoImg, pw, ph2, cutMask); cc.drawImage(t, 0, H - ph2); });
      } else if (ph === "top") {
        // the photo melts into the sky: no edge anywhere
        add((cc) => { const ph2 = Math.round(H * 0.58); const t = tone(photoImg, Math.round(W / nSl), ph2, null), tc = t.getContext("2d");
          const g = tc.createLinearGradient(0, ph2 * 0.45, 0, ph2); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)");
          tc.globalCompositeOperation = "destination-in"; tc.fillStyle = g; tc.fillRect(0, 0, t.width, ph2); cc.drawImage(t, 0, 0); });
        opts._top = H * 0.5;
      } else {
        add((cc) => { const t = tone(photoImg, Math.round(W / nSl), H, null), tc = t.getContext("2d");
          const g = tc.createLinearGradient(0, H * 0.3, 0, H); g.addColorStop(0, "rgba(0,0,0,.9)"); g.addColorStop(1, "rgba(0,0,0,.12)");
          tc.globalCompositeOperation = "destination-in"; tc.fillStyle = g; tc.fillRect(0, 0, t.width, H); cc.drawImage(t, 0, 0); });
      }
    }
    // the writing, per slide
    const per = W / nSl;
    for (let s = 0; s < nSl; s++) {
      const x0 = per * s, T = f.multi ? (opts.slides || S.slides)[s] || {} : txt;
      const signH = (!f.multi || s === nSl - 1) && !f.wide && !/^(highlight|issue)$/.test(S.tpl) ? (S.logo ? 220 * u : 0) : 0;
      const box = { x: x0 + sS, w: per - sS * 2, top: opts._top || sT, bottom: H - sB - signH };
      box.h = box.bottom - box.top;
      if (S.tpl === "issue") { add((cc) => issueCover(cc, x0, per, H, u, T, day)); continue; }
      if (S.tpl === "highlight") { add((cc) => { drawIcon(cc, T.icon || "mag", x0 + per / 2, H / 2, 300 * u, day); }); continue; }
      const items = itemsFor(S.tpl, T, L);
      if (!items.length) continue;
      if (f.wide) { box.x = x0 + sS; box.w = per * 0.5; if (S.logo) { const lh = wideLogoH(f, u); box.top = sT + lh + 30 * u; box.h = box.bottom - box.top; } }
      const align = f.wide ? "left" : S.align;
      const lay = layout(c, items, box, f, day, u);
      const tpPos = tp.noPos ? "mid" : S.pos;
      const y = tpPos === "top" ? box.top : tpPos === "mid" ? box.top + (box.h - lay.h) / 2 : box.bottom - lay.h;
      const x = align === "center" ? box.x + box.w / 2 : box.x;
      lay.forEach((l) => { const one = [l]; one.h = l.h; add((cc) => drawText(cc, one.map((o) => ({ ...o, y0: 0 })), x, y + l.y0, align, day, u)); });
      if (S.tpl === "quote") add((cc) => { cc.save(); cc.font = `italic 400 ${260 * u}px Cardo, Georgia, serif`; cc.textAlign = align === "center" ? "center" : "left";
        cc.fillStyle = day ? "rgba(40,60,200,.25)" : "rgba(170,190,255,.35)"; cc.fillText("“", align === "center" ? x : x - 10 * u, y + 60 * u); cc.restore(); });
    }
    if (!f.wide && !/^(highlight|issue)$/.test(S.tpl)) add((cc) => { if (f.multi) { cc.save(); cc.translate(per * (nSl - 1), 0); drawSign(cc, per, H, sB, u, day); cc.restore(); } else drawSign(cc, W, H, sB, u, day); });
    if (f.wide && S.logo) add((cc) => { if (!logo.naturalWidth) return; const lw = (f.dh < 500 ? 120 : 200) * u, lh = lw * logo.naturalHeight / logo.naturalWidth;
      cc.save(); if (day) cc.filter = "invert(1) brightness(.15)"; cc.globalAlpha = 0.92; cc.drawImage(logo, sS, sT, lw, lh); cc.restore(); });
    if (f.multi && nSl > 1 && !opts.noArrows) add((cc) => { for (let s = 0; s < nSl - 1; s++) { const ax = per * (s + 1) - 70 * u, ay = H - sB + 30 * u;
      cc.save(); cc.strokeStyle = day ? "rgba(30,40,70,.5)" : "rgba(220,228,255,.6)"; cc.lineWidth = 3 * u; cc.lineCap = "round"; cc.beginPath();
      cc.moveTo(ax, ay - 12 * u); cc.quadraticCurveTo(ax + 10 * u, ay - 2 * u, ax + 14 * u, ay); cc.quadraticCurveTo(ax + 10 * u, ay + 2 * u, ax, ay + 12 * u); cc.stroke(); cc.restore(); } });
    return { canvas: cv, ops, W, H, u };
  };
  const wideLogoH = (f, u) => (f.dh < 500 ? 120 : 200) * u * (logo.naturalWidth ? logo.naturalHeight / logo.naturalWidth : 0.24);
  const itemsFor = (tpl, T, L) => {
    const it = [], add = (k, text, extra) => { const t = String(text || "").trim(); if (t) it.push({ k, text: t, ...extra }); };
    switch (tpl) {
      case "quote": add("quote", "“" + String(T.quote || "").trim().replace(/^["“]|["”]$/g, "") + "”"); add("name", T.who, { scale: 0.75 }); add("role", T.whoRole); if (!String(T.quote || "").trim()) it.splice(0); break;
      case "interview": add("eye", T.eye); add("name", T.name); add("role", T.role); add("title", head(T.title), { scale: 0.62 }); break;
      case "welcome": case "rep": add("eye", T.eye); add("meta", T.country); add("name", T.name); add("role", T.role); break;
      case "event": add("eye", T.eye); add("title", head(T.title)); add("meta", T.meta); add("body", T.body); break;
      case "announce": add("eye", T.eye); add("title", head(T.title)); add("body", T.body); add("meta", T.meta); break;
      default: add("eye", T.eye); add("title", head(T.title)); add("quote", T.quote, { scale: 0.7 }); add("body", T.body);
    }
    return it;
  };
  const issueCover = (c, x0, W, H, u, T, day) => {
    const cx = x0 + W / 2;
    if (logo.naturalWidth) { const lw = W * 0.74, lh = lw * logo.naturalHeight / logo.naturalWidth;
      c.save(); if (day) c.filter = "invert(1) brightness(.15)"; c.shadowColor = "rgba(160,180,255,.5)"; c.shadowBlur = 50 * u; c.drawImage(logo, cx - lw / 2, H * 0.17, lw, lh); c.restore();
      c.font = `600 ${34 * u}px Inter, sans-serif`; setLS(c, `${(0.55 * 34 * u).toFixed(1)}px`); c.textAlign = "center"; c.fillStyle = day ? "rgba(30,40,70,.75)" : "rgba(220,228,255,.82)";
      c.fillText("MAGAZINE", cx + 9 * u, H * 0.17 + lh + 70 * u); }
    sparkle(c, cx, H * 0.52, 150 * u, day ? "#0b1426" : "#ffffff");
    c.font = `italic 400 ${92 * u}px Cardo, Georgia, serif`; setLS(c, "0px"); c.textAlign = "center"; c.fillStyle = day ? "#0b1426" : "#f2f5ff";
    if (T.soon) c.fillText(T.soon, cx, H * 0.76);
    c.font = `600 ${32 * u}px Inter, sans-serif`; setLS(c, `${(0.3 * 32 * u).toFixed(1)}px`); c.fillStyle = day ? "rgba(30,40,70,.7)" : "rgba(210,218,255,.75)";
    if (T.issueNo) c.fillText(String(T.issueNo).toUpperCase(), cx, H * 0.84);
  };

  /* ---------- the form ---------- */
  const chips = (el, list, key, onPick) => {
    el.innerHTML = list.map(([v, n]) => `<button type="button" role="radio" data-v="${v}">${n}</button>`).join("");
    el.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b || b.disabled) return; const v = b.dataset.v; S[key] = isNaN(+v) || v === "" ? v : +v; onPick?.(); sync(); later(); });
  };
  const sync = () => {
    $$("#tpls button").forEach((b) => b.setAttribute("aria-checked", b.dataset.v === S.tpl));
    $$("#fmts button").forEach((b) => { b.setAttribute("aria-checked", b.dataset.v === S.fmt); const only = TPL[S.tpl].only; b.disabled = only ? b.dataset.v !== only : (b.dataset.v === "carousel" && !TPL[S.tpl].multi); });
    $$("#scenes button").forEach((b) => b.setAttribute("aria-checked", b.dataset.v === S.scene));
    $$("#shapes button").forEach((b) => b.setAttribute("aria-checked", +b.dataset.v === S.shape));
    $$("#poss button").forEach((b) => { b.setAttribute("aria-checked", b.dataset.v === S.pos); b.disabled = !!TPL[S.tpl].noPos; });
    $$("#aligns button").forEach((b) => b.setAttribute("aria-checked", b.dataset.v === S.align));
    ["haze", "size", "gain", "ang", "hx", "hy", "tscale"].forEach((k) => ($("#" + k).value = S[k] ?? 1));
    $("#handle").checked = !!S.handle; $("#fromTR").checked = S.fromTR !== false; $("#trRow").hidden = S.scene !== "map";
    $("#stars").checked = S.stars; $("#logo").checked = S.logo; $("#lang").value = S.lang; $("#cut").checked = S.cut;
    const f = FMT[S.fmt];
    $("#nSlidesRow").hidden = !f.multi || S.tpl === "article"; $("#nSlides").value = S.n; $("#nSlidesOut").textContent = S.n;
    $("#slideTabs").hidden = !f.multi;
    $("#pdf").hidden = !f.print; $("#zipSet").hidden = S.tpl !== "highlight";
    $("#video").disabled = !!(f.multi || f.wide || f.print);
    $("#photoX").hidden = !photoImg; $("#cutRow").hidden = !photoImg;
    tabs(); fields();
  };
  const tabs = () => {
    const f = FMT[S.fmt]; if (!f.multi) return;
    $("#slideTabs").innerHTML = Array.from({ length: S.n }, (_, i) => `<button type="button" data-i="${i}" class="${i === S.slide ? "on" : ""}">${i + 1}</button>`).join("");
  };
  $("#slideTabs").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; S.slide = +b.dataset.i; tabs(); fields(); });
  const defaults = (tpl, L) => TPL[tpl].def(L);
  const fields = () => {
    const tp = TPL[S.tpl], f = FMT[S.fmt];
    const T = f.multi && S.tpl !== "article" ? (S.slides[S.slide] = S.slides[S.slide] || {}) : S.txt;
    const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    $("#fields").innerHTML = tp.f.map(([k, label, rows, kind]) => {
      if (kind === "icon") return `<label class="fld"><span>${label}</span><select data-k="${k}">${Object.entries(IC).map(([v, [n]]) => `<option value="${v}"${T[k] === v ? " selected" : ""}>${n}</option>`).join("")}</select></label>`;
      if (kind === "article") return `<label class="fld"><span>${label}</span><select data-k="${k}">${articles.length ? articles.map((a) => `<option value="${esc(a.slug)}"${T[k] === a.slug ? " selected" : ""}>${esc(a.title)}</option>`).join("") : `<option value="">Dergide henüz yayımlanmış yazı yok</option>`}</select></label>`;
      return rows ? `<label class="fld"><span>${label}</span><textarea data-k="${k}" rows="${rows}">${esc(T[k])}</textarea></label>` : `<label class="fld"><span>${label}</span><input type="text" data-k="${k}" value="${esc(T[k])}"></label>`;
    }).join("") + (f.multi && S.tpl !== "article" ? `<p class="fine">${S.slide + 1}. kareyi düzenliyorsun. Işık karelerin arasından kesintisiz akar.</p>` : "");
  };
  $("#fields").addEventListener("input", (e) => {
    const k = e.target.dataset.k; if (!k) return;
    const f = FMT[S.fmt], T = f.multi && S.tpl !== "article" ? S.slides[S.slide] : S.txt;
    T[k] = e.target.value; if (S.tpl === "article") buildArticle();
    later();
  });
  const pickTpl = () => {
    const tp = TPL[S.tpl];
    if (tp.only) S.fmt = tp.only; else if (S.fmt === "carousel" && !tp.multi) S.fmt = "story";
    S.txt = defaults(S.tpl, S.lang); S.slide = 0;
    if (FMT[S.fmt].multi) seedSlides();
    if (S.tpl === "article") { S.txt.art = articles[0]?.slug || ""; buildArticle(); }
    if (S.tpl === "interview") S.pos = "bottom";
  };
  const seedSlides = () => {
    const d = defaults("free", S.lang);
    S.slides = Array.from({ length: S.n }, (_, i) => S.slides[i] && Object.keys(S.slides[i]).length ? S.slides[i] : i === 0 ? { ...d } : { eye: "", title: "", body: "" });
  };
  const buildArticle = () => {
    const a = articles.find((x) => x.slug === S.txt.art); if (!a) { S.slides = []; S.n = 2; return; }
    const L = S.lang, sl = [{ eye: a.topic || tr("mp.e", L), title: a.title, body: a.author ? (a.author + (a.about ? " · " + a.about : "")) : "" }];
    if (a.summary) sl.push({ eye: tr("mp.e", L), title: "", body: a.summary });
    if (a.quote) sl.push({ eye: word("quote", L), title: "", quote: "“" + a.quote.replace(/^["“]|["”]$/g, "") + "”", body: "" });
    sl.push({ eye: "", title: word("readon", L), body: "" });
    S.slides = sl; S.n = sl.length;
  };

  /* ---------- preview ---------- */
  const pv = $("#pv"), busy = $("#busy");
  let tm = 0, drawing = false, again = false;
  const render = () => {
    if (drawing) { again = true; return; }
    drawing = true; busy.classList.add("on");
    requestAnimationFrame(() => setTimeout(() => {
      try {
        const f = FMT[S.fmt], nSl = f.multi ? S.n : 1;
        const target = Math.min(1100, (window.innerWidth < 900 ? 900 : 1300)) * (f.multi ? Math.min(nSl, 3) : 1);
        const scale = Math.min(1, target / (f.out * nSl));
        compose(scale, { canvas: pv });
        $("#hint").textContent = `${FMT[S.fmt].n}: ${Math.round(f.out * nSl)} × ${Math.round(f.out * f.dh / f.dw)} piksel` + (f.print ? " (300 dpi)" : "");
      } catch (e) { console.error(e); $("#hint").textContent = "Önizleme çizilemedi: " + e.message; }
      drawing = false; busy.classList.remove("on");
      if (again) { again = false; render(); }
    }, 0));
  };
  const later = () => { clearTimeout(tm); tm = setTimeout(render, 160); save(); };

  /* ---------- controls ---------- */
  chips($("#tpls"), Object.entries(TPL).map(([k, v]) => [k, v.n]), "tpl", pickTpl);
  chips($("#fmts"), Object.entries(FMT).map(([k, v]) => [k, v.n]), "fmt", () => { if (FMT[S.fmt].multi) { if (S.tpl === "article") buildArticle(); else seedSlides(); } S.slide = 0;
    const f = FMT[S.fmt]; if (f.wide) { S.hx = +(0.25 * f.dw / f.dh).toFixed(2); S.hy = 0; } else if (Math.abs(S.hx) > 0.5) { S.hx = 0; S.hy = 0.2; } });
  chips($("#scenes"), SCENES, "scene");
  chips($("#shapes"), SHAPES, "shape");
  chips($("#poss"), POS, "pos");
  chips($("#aligns"), ALIGN, "align");
  ["haze", "size", "gain", "ang", "hx", "hy", "tscale"].forEach((k) => $("#" + k).addEventListener("input", (e) => { S[k] = +e.target.value; later(); }));
  $("#stars").addEventListener("change", (e) => { S.stars = e.target.checked; later(); });
  $("#fromTR").addEventListener("change", (e) => { S.fromTR = e.target.checked; later(); });
  $("#handle").addEventListener("change", (e) => { S.handle = e.target.checked; later(); });
  $("#logo").addEventListener("change", (e) => { S.logo = e.target.checked; later(); });
  $("#nSlides").addEventListener("input", (e) => { S.n = +e.target.value; S.slide = Math.min(S.slide, S.n - 1); seedSlides(); sync(); later(); });
  $("#lang").addEventListener("change", (e) => {
    const old = S.lang, nw = e.target.value, dOld = defaults(S.tpl, old), dNew = defaults(S.tpl, nw);
    // the template's own words follow the language; whatever you wrote yourself stays as you wrote it
    Object.keys(dNew).forEach((k) => { if (!S.txt[k] || S.txt[k] === dOld[k]) S.txt[k] = dNew[k]; });
    if (S.slides[0]) { const fo = defaults("free", old), fn = defaults("free", nw); Object.keys(fn).forEach((k) => { if (S.slides[0][k] === fo[k]) S.slides[0][k] = fn[k]; }); }
    S.lang = nw; if (S.tpl === "article") buildArticle(); sync(); later();
  });
  $("#seed").addEventListener("click", () => { S.seed = Math.round(Math.random() * 997) + 1; S.ang = +(Math.random() * 1.2 - 0.6).toFixed(2); S.hx = +(Math.random() * 0.24 - 0.12).toFixed(2); sync(); later(); });
  $("#resetBg").addEventListener("click", () => { Object.assign(S, { haze: 1, shape: 0, size: 1.1, gain: 1, ang: 0, hx: 0, hy: FMT[S.fmt].wide ? 0 : 0.2, seed: 0, stars: true }); if (FMT[S.fmt].wide) S.hx = +(0.25 * FMT[S.fmt].dw / FMT[S.fmt].dh).toFixed(2); sync(); later(); });

  /* ---------- photo, and cutting the person out ---------- */
  const loadImg = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  $("#photo").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    const url = URL.createObjectURL(file); const img = await loadImg(url);
    // keep it light: at most 2400 px on its longest side
    const k = Math.min(1, 2400 / Math.max(img.width, img.height)), cv = document.createElement("canvas");
    cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    photoImg = cv; S.photo = cv.toDataURL("image/jpeg", 0.88); cutMask = null; S.cut = false; URL.revokeObjectURL(url);
    sync(); later();
  });
  $("#photoX").addEventListener("click", () => { photoImg = null; cutMask = null; S.photo = null; S.cut = false; $("#photo").value = ""; sync(); later(); });
  let seg = null;
  $("#cut").addEventListener("change", async (e) => {
    S.cut = e.target.checked; const msg = $("#cutMsg");
    if (!S.cut || cutMask) { later(); return; }
    msg.textContent = "Yapay zekâ modeli yükleniyor (ilk seferde birkaç saniye)…";
    try {
      if (!seg) {
        const V = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs");
        const files = await V.FilesetResolver.forVisionTasks("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm");
        seg = await V.ImageSegmenter.createFromOptions(files, { baseOptions: { modelAssetPath: "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_segmenter/float16/latest/selfie_segmenter.tflite" }, runningMode: "IMAGE", outputConfidenceMasks: true });
      }
      const r = seg.segment(photoImg); const m = r.confidenceMasks[0];
      cutMask = { width: m.width, height: m.height, data: m.getAsFloat32Array().slice() }; r.close?.();
      msg.textContent = "Kişi arka plandan ayrıldı.";
    } catch (err) { S.cut = false; $("#cut").checked = false; msg.textContent = "Kişi ayrılamadı (internet bağlantısı gerekiyor). Fotoğraf normal haliyle kullanılıyor."; }
    later();
  });

  /* ---------- exports ---------- */
  const outMsg = $("#outMsg");
  const say = (t) => (outMsg.textContent = t);
  const stamp = () => new Date().toISOString().slice(0, 10);
  const nameOf = (ext, extra = "") => `bejustt-${S.tpl}-${S.fmt}${extra}-${stamp()}.${ext}`;
  const toBlob = (cv, type = "image/png", q) => new Promise((r) => cv.toBlob(r, type, q));
  const save2 = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); };
  const slices = (cv) => {
    const f = FMT[S.fmt]; if (!f.multi) return [cv];
    const per = cv.width / S.n; return Array.from({ length: S.n }, (_, i) => { const s = document.createElement("canvas"); s.width = Math.round(per); s.height = cv.height; s.getContext("2d").drawImage(cv, -Math.round(per * i), 0); return s; });
  };
  const withBusy = async (btn, label, fn) => { const b = $(btn), t0 = b.textContent; b.disabled = true; b.textContent = label; say("");
    try { await new Promise((r) => setTimeout(r, 30)); await fn(); } catch (e) { console.error(e); say("Bir şeyler ters gitti: " + e.message); } b.disabled = false; b.textContent = t0; };
  $("#dl").addEventListener("click", () => withBusy("#dl", "Hazırlanıyor…", async () => {
    const { canvas } = compose(1), parts = slices(canvas);
    if (parts.length === 1) save2(await toBlob(canvas), nameOf("png"));
    else save2(await zip(await Promise.all(parts.map(async (p, i) => ({ name: `${String(i + 1).padStart(2, "0")}.png`, data: new Uint8Array(await (await toBlob(p)).arrayBuffer()) })))), nameOf("zip"));
    say(parts.length > 1 ? `${parts.length} kare tek dosyada indi.` : "İndi.");
  }));
  $("#share").addEventListener("click", () => withBusy("#share", "Hazırlanıyor…", async () => {
    const { canvas } = compose(1), parts = slices(canvas);
    const files = await Promise.all(parts.map(async (p, i) => new File([await toBlob(p)], nameOf("png", parts.length > 1 ? "-" + (i + 1) : ""), { type: "image/png" })));
    if (navigator.canShare && navigator.canShare({ files })) await navigator.share({ files }).catch(() => {});
    else { files.forEach((f) => save2(f, f.name)); say("Bu cihaz doğrudan paylaşmayı desteklemiyor; dosyalar indirildi."); }
  }));
  $("#zip8").addEventListener("click", () => withBusy("#zip8", "8 dil hazırlanıyor…", async () => {
    const keep = { lang: S.lang, txt: { ...S.txt }, slides: S.slides.map((s) => ({ ...s })) }, files = [];
    for (const L of LANGS) {
      const dOld = defaults(S.tpl, keep.lang), dNew = defaults(S.tpl, L);
      S.lang = L; S.txt = { ...keep.txt }; Object.keys(dNew).forEach((k) => { if (!keep.txt[k] || keep.txt[k] === dOld[k]) S.txt[k] = dNew[k]; });
      if (S.tpl === "article") buildArticle();
      const parts = slices(compose(1).canvas);
      for (let i = 0; i < parts.length; i++) files.push({ name: `${L}/${parts.length > 1 ? String(i + 1).padStart(2, "0") : "bejustt"}.png`, data: new Uint8Array(await (await toBlob(parts[i])).arrayBuffer()) });
    }
    Object.assign(S, keep); save2(await zip(files), nameOf("zip", "-8dil"));
    say("8 dil tek dosyada indi. Şablonun kendi yazıları her dile çevrildi; senin yazdıkların aynı kaldı.");
  }));
  $("#zipSet").addEventListener("click", () => withBusy("#zipSet", "Kapaklar hazırlanıyor…", async () => {
    const keep = S.txt.icon, files = [];
    for (const k of Object.keys(IC)) { S.txt.icon = k; files.push({ name: `${k}.png`, data: new Uint8Array(await (await toBlob(compose(0.5).canvas)).arrayBuffer()) }); }
    S.txt.icon = keep; save2(await zip(files), `bejustt-one-cikanlar-${stamp()}.zip`); say("Tüm öne çıkan kapakları indi (1080×1920).");
  }));
  $("#pdf").addEventListener("click", () => withBusy("#pdf", "PDF hazırlanıyor…", async () => {
    const f = FMT[S.fmt]; let cv;
    try { cv = compose(1).canvas; const t = cv.getContext("2d").getImageData(0, 0, 1, 1); if (!t) throw 0; } catch { throw new Error("Bu cihaz bu boyutu çizemiyor; A3'ü dene ya da bilgisayardan indir."); }
    const jpg = new Uint8Array(await (await toBlob(cv, "image/jpeg", 0.95)).arrayBuffer());
    save2(pdf(jpg, cv.width, cv.height, f.print[0], f.print[1]), nameOf("pdf")); say("Baskıya hazır PDF indi (300 dpi).");
  }));

  /* ---------- motion: the light flows, the words arrive ---------- */
  $("#video").addEventListener("click", () => withBusy("#video", "Video kaydediliyor (9 sn)…", async () => {
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) throw new Error("Bu tarayıcı video kaydedemiyor.");
    const f = FMT[S.fmt], scale = 1080 / f.out;   // 1080 px wide video
    const base = compose(scale, { layers: true, split: true });
    const W = base.W, H = base.H;
    const skyC = sky(W, H, 1), light = sky(W, H, 2);
    const pieces = base.ops.map((op) => { const c = document.createElement("canvas"); c.width = W; c.height = H; op(c.getContext("2d")); return c; });
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
    const types = ["video/mp4;codecs=avc1.640028", "video/mp4;codecs=avc1.42E01F", "video/mp4", "video/webm;codecs=vp9", "video/webm"];
    const type = types.find((t) => MediaRecorder.isTypeSupported(t)) || "";
    const stream = cv.captureStream(30), rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 14e6 }), chunks = [];
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    const DUR = 9000, day = S.scene === "day";
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const frame = (t) => {
      const k = t / DUR;
      c.globalCompositeOperation = "source-over"; c.globalAlpha = 1; c.drawImage(skyC, 0, 0);
      // the light: wakes from the heart, then breathes and turns very slowly
      const a = ease(t / 1600), sc = 0.9 + 0.1 * a + 0.05 * k, rot = 0.02 * Math.sin(k * Math.PI);
      const hx = W / 2 + S.hx * H, hy = H / 2 + S.hy * H;
      c.save(); c.globalCompositeOperation = day ? "multiply" : "screen"; c.globalAlpha = a * (0.94 + 0.06 * Math.sin(t / 900));
      c.translate(hx, hy); c.rotate(rot); c.scale(sc, sc); c.translate(-hx, -hy); c.drawImage(light, 0, 0); c.restore();
      // the words, one after another
      pieces.forEach((p, i) => { const s0 = 1100 + i * 380, e = ease((t - s0) / 900); if (e <= 0) return;
        c.save(); c.globalAlpha = e; c.drawImage(p, 0, (1 - e) * 26); c.restore(); });
    };
    rec.start(250);
    const t0 = performance.now();
    await new Promise((res) => { const step = () => { const t = performance.now() - t0; frame(Math.min(t, DUR)); if (t < DUR + 300) requestAnimationFrame(step); else res(); }; requestAnimationFrame(step); });
    rec.stop(); await new Promise((r) => (rec.onstop = r));
    const ext = type.includes("mp4") ? "mp4" : "webm";
    save2(new Blob(chunks, { type: type || "video/webm" }), nameOf(ext));
    say(ext === "mp4" ? "Video indi (MP4, 1080p). Instagram'a doğrudan yüklenebilir." : "Video WebM olarak indi: bu tarayıcı MP4 kaydedemiyor. Instagram için Chrome'un güncel sürümünü ya da Safari'yi kullan.");
  }));

  /* ---------- zip (stored) and pdf, written by hand ---------- */
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = (d) => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const zip = async (files) => {
    const enc = new TextEncoder(), parts = [], cent = []; let off = 0;
    for (const f of files) {
      const nm = enc.encode(f.name), crc = crc32(f.data), h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint32(14, crc, true);
      h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      const ch = new DataView(new ArrayBuffer(46)); ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint32(16, crc, true); ch.setUint32(20, f.data.length, true); ch.setUint32(24, f.data.length, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, off, true);
      cent.push(new Uint8Array(ch.buffer), nm); off += 30 + nm.length + f.data.length;
    }
    const cs = cent.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    return new Blob([...parts, ...cent, new Uint8Array(e.buffer)], { type: "application/zip" });
  };
  const pdf = (jpg, w, h, pw, ph) => {
    const enc = new TextEncoder(), chunks = [], offs = []; let len = 0;
    const put = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; chunks.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; put(`${n} 0 obj\n`); body(); put("\nendobj\n"); };
    put("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    obj(1, () => put("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, () => put("<< /Type /Pages /Kids [3 0 R] /Count 1 >>"));
    obj(3, () => put(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pw} ${ph}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`));
    obj(4, () => { put(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); put(jpg); put("\nendstream"); });
    const cs = `q ${pw} 0 0 ${ph} 0 0 cm /Im0 Do Q`;
    obj(5, () => put(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
    const xref = len; put(`xref\n0 6\n0000000000 65535 f \n${[1, 2, 3, 4, 5].map((n) => String(offs[n]).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(chunks, { type: "application/pdf" });
  };

  /* ---------- drafts and memory ---------- */
  const KEY = "bj-studio", DK = "bj-studio-drafts";
  const snap = () => JSON.stringify({ ...S });
  let svT = 0;
  const save = () => { clearTimeout(svT); svT = setTimeout(() => { try { localStorage.setItem(KEY, snap()); } catch { try { localStorage.setItem(KEY, JSON.stringify({ ...S, photo: null })); } catch {} } }, 400); };
  const restore = async (st) => {
    Object.assign(S, st); photoImg = null; cutMask = null; S.cut = false;
    if (S.photo) { try { photoImg = await loadImg(S.photo); } catch { S.photo = null; } }
    if (S.tpl === "article") buildArticle();
    sync(); render();
  };
  const drafts = () => { try { return JSON.parse(localStorage.getItem(DK) || "[]"); } catch { return []; } };
  const listDrafts = () => {
    const d = drafts();
    $("#drafts").innerHTML = d.length ? d.map((x, i) => `<li><span>${x.name.replace(/</g, "&lt;")}</span><button type="button" data-o="${i}">Aç</button><button type="button" data-x="${i}">Sil</button></li>`).join("") : `<li><span class="fine">Henüz taslak yok.</span></li>`;
  };
  $("#saveDraft").addEventListener("click", () => {
    const d = drafts(), name = $("#draftName").value.trim() || `${TPL[S.tpl].n} · ${new Date().toLocaleString("tr")}`;
    d.unshift({ name, s: JSON.parse(snap()) });
    try { localStorage.setItem(DK, JSON.stringify(d.slice(0, 30))); } catch { d[0].s.photo = null; try { localStorage.setItem(DK, JSON.stringify(d.slice(0, 30))); say("Taslak kaydedildi (fotoğraf çok büyük olduğu için fotoğrafsız)."); } catch {} }
    $("#draftName").value = ""; listDrafts();
  });
  $("#drafts").addEventListener("click", (e) => {
    const o = e.target.dataset.o, x = e.target.dataset.x, d = drafts();
    if (o != null) restore(d[+o].s);
    if (x != null) { d.splice(+x, 1); localStorage.setItem(DK, JSON.stringify(d)); listDrafts(); }
  });

  /* ---------- the app itself ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("../sw.js", { scope: "../" }).catch(() => {});
  let dp = null; const ib = $("#install");
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); dp = e; ib.hidden = false; });
  ib.addEventListener("click", async () => { if (!dp) return; dp.prompt(); await dp.userChoice.catch(() => null); dp = null; ib.hidden = true; });
  addEventListener("appinstalled", () => (ib.hidden = true));

  /* ---------- start ---------- */
  const boot = async () => {
    try { const r = await fetch("../magazine/articles.json", { cache: "no-cache" }); if (r.ok) articles = await r.json(); } catch {}
    let st = null; try { st = JSON.parse(localStorage.getItem(KEY) || "null"); } catch {}
    listDrafts();
    if (st && st.tpl && TPL[st.tpl] && FMT[st.fmt]) await restore(st);
    else { pickTpl(); sync(); render(); }
  };
  const fontsReady = document.fonts ? Promise.all(['800 100px "Inter Display"', "500 40px Inter", "600 40px Inter", 'italic 400 60px Cardo'].map((x) => document.fonts.load(x))).catch(() => {}) : Promise.resolve();
  logo.onload = () => render();
  fontsReady.finally(boot);
  window.BJ_studio = { S, render, compose, sync, pickTpl, restore, buildArticle };
})();
