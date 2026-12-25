/* Bejustt — write it. One page on its way from a first draft to the front page, among the pages of students everywhere.
   Scrolling moves it through the five steps of the editorial process; at the end all the pages open like a fan around it, and the fan closes into the issue. */
(() => {
  const sec = document.querySelector("[data-write]"); if (!sec) return;
  const $$ = (q) => [...sec.querySelectorAll(q)], cv = sec.querySelector("canvas"), g = cv.getContext("2d"), steps = $$(".cv-step"), nav = $$(".wr-nav button"), N = steps.length;
  const root = document.documentElement, reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const TITLE = { en: "Your title goes here", tr: "Senin başlığın burada", fr: "Votre titre ici", it: "Il tuo titolo qui", es: "Tu título aquí", de: "Dein Titel steht hier", uk: "Твій заголовок тут", ro: "Titlul tău aici" };
  const BY = { en: "by you", tr: "yazan: sen", fr: "par vous", it: "di te", es: "por ti", de: "von dir", uk: "автор: ти", ro: "de tine" };
  const WORDS = ["Gerechtigkeit", "Adalet", "Giustizia", "Justicia", "Rättvisa", "Justice", "Rechtvaardigheid", "Dreptate", "Justiça"];
  const INK = "#1b1922", SER = '"Cardo", "BJ Serif", Georgia, serif', W0 = 900, H0 = 1290, M = 74;
  const img = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = s; });
  const base = cv.dataset.base; let logo = null, photo = null, layers = null, minis = [], lang = "";
  const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  const words = (k) => (sec.querySelector(`[data-t="${k}"]`)?.textContent || "").trim();
  const paper = (x, w, h) => { const a = x.createLinearGradient(0, 0, w, h); a.addColorStop(0, "#fbf9ff"); a.addColorStop(.55, "#f1ecff"); a.addColorStop(1, "#d9d0f7"); x.fillStyle = a; x.fillRect(0, 0, w, h); };
  const mark = (x, w, h) => { if (!logo) return; x.drawImage(logo, 0, 0, w, h); x.globalCompositeOperation = "source-in"; x.fillStyle = INK; x.fillRect(0, 0, w, h); };
  // set running text into a column; returns where it stopped
  const column = (x, tx, px, py, w, lh, max, from = 0) => { let i = from, y = py, n = 0; while (i < tx.length && n < max) { let line = [], k = i; while (k < tx.length && x.measureText([...line, tx[k]].join(" ")).width <= w) line.push(tx[k++]); if (!line.length) line.push(tx[k++]);
      const gap = k < tx.length && n < max && line.length > 2 ? (w - x.measureText(line.join("")).width) / (line.length - 1) : 0; if (gap && gap < 26) { let cx = px; line.forEach((s) => { x.fillText(s, cx, y); cx += x.measureText(s).width + gap; }); } else x.fillText(line.join(" "), px, y); i = k; y += lh; n++; } return i; };
  const fit = (x, s, size, w, style = "") => { do { x.font = `${style} ${size}px ${SER}`; size -= 2; } while (x.measureText(s).width > w && size > 20); return size; };
  const front = (x, W, title, by, tx, pic) => {          // the finished front page
    const k = W / W0, H = H0 * k; x.save(); x.scale(k, k); paper(x, W0, H0); if (logo) { const [c, y] = sheet(W0 - M * 2, Math.round((W0 - M * 2) * .2355)); mark(y, c.width, c.height); x.drawImage(c, M, 62); }
    x.fillStyle = x.strokeStyle = INK; x.lineWidth = 1.4; [262, 306].forEach((y) => { x.beginPath(); x.moveTo(M, y); x.lineTo(W0 - M, y); x.stroke(); }); x.font = `500 17px Manrope, sans-serif`; x.fillText(words("mag"), M, 290); x.textAlign = "right"; x.fillText(words("tag"), W0 - M, 290); x.textAlign = "left";
    let y = 330; if (pic && photo) { const ph = 370, r = (W0 - M * 2) / ph, sw = photo.width * .62, sh = sw / r; x.drawImage(photo, photo.width * .17, photo.height * .985 - sh, sw, sh, M, y, W0 - M * 2, ph); y += ph + 74; } else y += 60;
    fit(x, title, 68, W0 - M * 2); x.fillText(title, M, y); x.font = `italic 31px ${SER}`; x.fillText(by, M, y + 48); y += 102;
    const cw = (W0 - M * 2 - 56) / 3, lines = Math.floor((H0 - 96 - y) / 28); x.font = `21px ${SER}`; let i = 0; for (let c = 0; c < 3; c++) i = column(x, tx, M + c * (cw + 28), y, cw, 28, lines, i % tx.length); x.restore(); return H;
  };
  const build = async () => {
    lang = (root.lang || "en").slice(0, 2); try { await Promise.all([document.fonts.load(`40px "Cardo"`), document.fonts.load(`italic 40px "Cardo"`), document.fonts.load(`40px "BJ Serif"`, "Ж")]); } catch {}
    const tx = (words("b1") + " " + words("b2") + " " + words("b3")).split(/\s+/), title = TITLE[lang] || TITLE.en, by = BY[lang] || BY.en; const L = [];
    // 0: the draft. a title, a name, one wide column
    { const [c, x] = sheet(W0, H0); paper(x, W0, H0); x.fillStyle = INK; fit(x, title, 72, W0 - M * 2); x.fillText(title, M, 170); x.font = `italic 34px ${SER}`; x.fillText(by, M, 226); x.font = `30px ${SER}`; column(x, tx, M, 330, W0 - M * 2 - 60, 56, 15); L.push(c); }
    // 1: the editor's pencil. 2: the reviewers' notes. drawn alone, laid over the draft
    { const [c, x] = sheet(W0, H0); x.strokeStyle = "#7a55f0"; x.lineWidth = 4; x.lineCap = "round"; const wav = (x0, y0, w) => { x.beginPath(); for (let i = 0; i <= 40; i++) x.lineTo(x0 + w * i / 40, y0 + Math.sin(i * .9) * 2.2 + Math.sin(i * .23) * 3); x.stroke(); };
      wav(M, 186, 520); wav(M + 60, 398, 340); wav(M + 300, 622, 300); wav(M, 846, 420); x.lineWidth = 3.4; x.beginPath(); x.moveTo(W0 - 104, 486); x.quadraticCurveTo(W0 - 78, 486, W0 - 80, 540); x.quadraticCurveTo(W0 - 80, 570, W0 - 60, 572); x.quadraticCurveTo(W0 - 80, 574, W0 - 80, 606); x.quadraticCurveTo(W0 - 78, 662, W0 - 104, 662); x.stroke();
      x.beginPath(); x.moveTo(W0 - 100, 826); x.lineTo(W0 - 86, 846); x.lineTo(W0 - 54, 800); x.stroke(); L.push(c); }
    { const [c, x] = sheet(W0, H0); x.fillStyle = "rgba(124,92,235,.20)"; [[M, 472, 560], [M + 90, 696, 470]].forEach(([a, b, w]) => x.fillRect(a - 6, b, w, 44)); x.strokeStyle = "#6b4fe0"; x.lineWidth = 3; [[494, 5], [718, 3]].forEach(([y, n]) => { x.beginPath(); x.arc(W0 - 70, y, 21, 0, 7); x.stroke(); x.font = `600 22px Manrope, sans-serif`; x.fillStyle = "#6b4fe0"; x.textAlign = "center"; x.fillText(String(n - 2), W0 - 70, y + 8); }); L.push(c); }
    // 3: revised and set in columns. 4: the front page
    { const [c, x] = sheet(W0, H0); paper(x, W0, H0); x.fillStyle = INK; fit(x, title, 72, W0 - M * 2); x.fillText(title, M, 170); x.font = `italic 34px ${SER}`; x.fillText(by, M, 226); x.lineWidth = 1.4; x.strokeStyle = INK; x.beginPath(); x.moveTo(M, 268); x.lineTo(W0 - M, 268); x.stroke(); x.font = `23px ${SER}`; const cw = (W0 - M * 2 - 40) / 2; let i = column(x, tx, M, 324, cw, 33, 27); column(x, tx.concat(tx), M + cw + 40, 324, cw, 33, 27, i); L.push(c); }
    { const [c, x] = sheet(W0, H0); front(x, W0, title, by, tx.concat(tx), true); L.push(c); }
    layers = L; minis = WORDS.map((w, i) => { const [c, x] = sheet(640, Math.round(640 * H0 / W0)); front(x, 640, w, "", tx.slice(i * 7).concat(tx, tx), i % 3 !== 1); x.fillStyle = `rgba(60,54,84,${[.26, .16, .08, .12, .34, .30, .38, .40][i % 8]})`; x.fillRect(0, 0, c.width, c.height); return c; });
  };
  // the layers of your page, pressed into one sheet at exactly the size it is shown, so print stays sharp
  let one = null, oneKey = "";
  const press = (mix, h) => { const px = Math.min(H0, Math.round(h * d)), key = px + mix.map((m) => m[1].toFixed(2)).join() + lang; if (key === oneKey && one) return one; oneKey = key; const w = Math.round(px * W0 / H0); if (!one || one.width !== w) one = sheet(w, px)[0];
    const x = one.getContext("2d"); x.globalAlpha = 1; x.clearRect(0, 0, w, px); x.imageSmoothingQuality = "high"; mix.forEach(([t, a]) => { if (a > .01) { x.globalAlpha = a; x.drawImage(t, 0, 0, w, px); } }); return one; };
  let air = null;
  // a sheet of paper in the air: fine vertical strips that overlap, each a little higher or lower than its neighbour
  const flying = (tex, cx, cy, h, rot, curl, persp, alpha) => {
    if (alpha < .01 || h < 4) return; const w = h * W0 / H0, n = Math.max(12, Math.min(150, Math.round(w / 3))), s = tex.width / n, dw = w / n; const thin = alpha < .99, D2 = Math.ceil(Math.hypot(w, h) * 1.25 * d); let G = g; if (thin) { if (!air) air = sheet(D2, D2); if (air[0].width < D2) air[0].width = air[0].height = D2; G = air[1]; G.setTransform(1, 0, 0, 1, 0, 0); G.clearRect(0, 0, D2, D2); }   // a see-through sheet is drawn whole first, so its strips never show
    G.save(); if (thin) G.setTransform(d, 0, 0, d, D2 / 2, D2 / 2); else G.translate(cx, cy); G.rotate(rot); G.imageSmoothingQuality = "high";
    for (let i = 0; i < n; i++) { const u = (i + .5) / n - .5, k = 1 + persp * u, y = curl * h * (u * u * 4 - .33), o = i < n - 1 ? Math.min(1.5 / dw, 1) : 0; G.drawImage(tex, i * s, 0, s * (1 + o), tex.height, (i / n - .5) * w, -h / 2 * k + y, dw * (1 + o), h * k); }
    G.restore(); if (thin) { g.save(); g.globalAlpha = alpha; g.drawImage(air[0], 0, 0, D2, D2, cx - D2 / 2 / d, cy - D2 / 2 / d, D2 / d, D2 / d); g.restore(); }
  };
  const LAST = 5.8, book = sec.querySelector(".wr-book"), mx = (a, b, k) => a + (b - a) * k;
  let W = 0, H = 0, d = 1, pos = null, cur = -1, raf = 0, seen = false, last = 0, t = 0, born = 0; const rnd = (n) => { const x = Math.sin(n * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
  // where the pages of other students hang in the sky: x, y, size, turn, when they arrive
  const SKY = [[.50, .22, .13, -.35, .5], [.93, .20, .17, .3, 1.2], [.47, .76, .21, -.22, 2.1], [.945, .74, .24, .2, 1.7], [.555, .50, .10, -.4, 2.8], [.90, .47, .11, .42, 2.5], [.60, .13, .08, .25, 3.1], [.41, .47, .07, .3, 3.4]];
  const SKYS = [[.09, .50, .13, -.3, .5], [.92, .53, .14, .3, 1.2], [.12, .84, .17, -.2, 2.1], [.90, .86, .16, .22, 1.7], [.16, .67, .08, .35, 2.8], [.88, .70, .08, -.4, 2.5]];
  const frame = (now) => {
    raf = 0; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!reduce) t += dt;
    const w = cv.clientWidth, h = cv.clientHeight; if (!w) return; if (w !== W || h !== H) { W = w; H = h; d = Math.min(devicePixelRatio || 1, 2); cv.width = W * d; cv.height = H * d; }
    const r = sec.getBoundingClientRect(), p = cl(-r.top / Math.max(1, r.height - innerHeight)), want = reduce ? 4 : p * LAST; pos = pos == null ? want : pos + (want - pos) * (reduce ? 1 : 1 - Math.exp(-dt * 7));
    const f = pos, idx = Math.min(N - 1, Math.floor(cl(f - .05, 0, 4.99))), st = (k) => ss(k - .22, k + .12, f), small = W < 760, day = root.dataset.theme === "light";
    if (idx !== cur) { if (cur >= 0) window.BJ_tick?.(); cur = idx; steps.forEach((x, i) => { x.classList.toggle("on", i === idx); x.classList.toggle("past", i < idx); }); nav.forEach((x, i) => { x.classList.toggle("on", i === idx); x.setAttribute("aria-current", i === idx ? "step" : "false"); }); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); if (!layers) { if (seen) raf = requestAnimationFrame(frame); return; } if (!born) born = t;
    // three places for every page: hanging in the sky, held in a fan, lying in the issue
    const orb = ss(4.5, 4.98, f), B = book.getBoundingClientRect(), Z = cv.getBoundingClientRect(), bx = B.left - Z.left + B.width / 2, by = B.top - Z.top + B.height / 2, bh = Math.min(B.height * .90, B.width * 1.2) * .97;
    const list = small ? SKYS : SKY, n = list.length + 1, half = (n - 1) / 2, shut = ss(5.38, 5.58, f), close = ss(5.02, 5.42, f), fh = bh * .80, R = fh * (small ? .95 : 1.15), wide = small ? .80 : 1.24;
    const x0 = (small ? .5 : .715) * W, y0 = (small ? .70 : .535) * H, hh = small ? Math.min(H * .47, W * .98) : Math.min(H * .76, W * .5), enter = reduce ? 1 : ss(0, 1.1, t - born);
    // from left to right in the fan: your page in the middle, in front of everyone
    const seat = list.map((s, i) => i).sort((a, b) => list[a][0] - list[b][0]), at = (i) => { const k = seat.indexOf(i); return (k < half ? k : k + 1) - half; };
    const all = [...list.map((s, i) => ({ i, k: at(i), a: ss(s[4] - .3, s[4] + .5, f), x: s[0] * W, y: s[1] * H + Math.sin(t * .5 + i * 1.7) * 7, h: s[2] * H, rot: s[3] + Math.sin(t * .4 + i) * .05, per: .07 * Math.sign(s[3]) })), { i: 99, k: 0, me: 1, a: enter, x: x0, y: y0 + Math.sin(t * .6) * 6, h: hh, rot: .075 + Math.sin(t * .35) * .012, per: .055 }]
      .map((q) => { const go = ss(0, 1, cl(orb * 1.35 - Math.abs(q.k) / half * .35)), sway = Math.sin(t * .5) * .012, an = (q.k / half) * wide * .5 * (1 - close) + sway * (1 - close) * (1 + q.k * .12), px = bx + Math.sin(an) * R, py = by + fh * .06 + (1 - Math.cos(an)) * R, side = Math.abs(q.k) % 2 ? 1 : -1;
        return { ...q, go, px: mx(q.x, px + side * 2 * close * (q.me ? 0 : 1), go), py: mx(q.y + (1 - q.a) * 60, mx(py, by, close), go) - Math.sin(go * Math.PI) * H * .03, ph: mx(q.h, mx(fh, bh, close), go), pr: mx(q.rot, an + side * .008 * close * (q.me ? 0 : 1), go) }; })
      .sort((a, b) => Math.abs(b.k) - Math.abs(a.k) || a.k - b.k);
    if (shut < 1) all.forEach((q) => { if (q.a < .01) return;
      if (q.me) { const gw = q.ph * 1.05, ga = 1 - close, gl = g.createRadialGradient(q.px, q.py, 0, q.px, q.py, gw); gl.addColorStop(0, day ? `rgba(110,80,220,${.30 * ga})` : `rgba(168,140,255,${.50 * ga})`); gl.addColorStop(.45, day ? `rgba(110,80,220,${.10 * ga})` : `rgba(130,96,245,${.20 * ga})`); gl.addColorStop(1, "rgba(120,90,240,0)"); if (orb < .5) { g.globalAlpha = 1 - orb * 2; g.fillStyle = gl; g.fillRect(q.px - gw, q.py - gw, gw * 2, gw * 2); g.globalAlpha = 1; } }
      if (q.go > .3) { const w = q.ph * W0 / H0, a = (q.go - .3) * .5 * (1 - close * .85) * (1 - shut); g.save(); g.translate(q.px, q.py); g.rotate(q.pr); g.shadowColor = `rgba(14,6,44,${a})`; g.shadowBlur = 26 * d; g.fillStyle = `rgba(14,6,44,${a})`; g.fillRect(-w / 2 + 6, -q.ph / 2 + 6, w - 12, q.ph - 12); g.restore(); }      // each page rests softly on the one behind it
      const tex = q.me ? press([[layers[0], 1], [layers[1], st(1) * (1 - st(3))], [layers[2], st(2) * (1 - st(3))], [layers[3], st(3)], [layers[4], st(4)]], Math.max(120, q.ph)) : minis[q.i % minis.length];
      flying(tex, q.px, q.py + (q.me ? (1 - enter) * 50 : 0), q.ph, q.pr, (q.me ? .028 : .035) * (1 - q.go * .75), q.per * (1 - q.go), (q.a >= .99 ? 1 : q.a) * (1 - shut)); });
    book.style.opacity = shut.toFixed(3); book.style.visibility = shut < .01 ? "hidden" : "visible";
    if (seen && !reduce) raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; root.classList.toggle("in-curve", seen); if (seen) go(); }, { rootMargin: "80px 0px" }).observe(sec); addEventListener("resize", go);
  nav.forEach((b, i) => b.addEventListener("click", () => { const r = sec.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * (i + .45) / LAST, behavior: reduce ? "auto" : "smooth" }); }));
  const start = () => build().then(go); Promise.all([img(base + "logo.png"), img(base + "earth/horizon.jpg")]).then(([a, b]) => { logo = a; photo = b; start(); });
  document.addEventListener("bj:lang", () => logo !== null && start());
})();
