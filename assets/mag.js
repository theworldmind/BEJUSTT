/* Bejustt — the magazine itself (WebGL2, no libraries)
   A real issue with a spine, a block of paper and pages that bend. On the home page it hangs closed in the night;
   on the magazine page scrolling opens it and turns its pages. A tap turns a page too. */
(() => {
  const hosts = [...document.querySelectorAll("[data-mag]")]; if (!hosts.length || !window.WebGL2RenderingContext) return;
  const base = (document.currentScript?.src || "").replace(/mag\.js.*$/, ""), root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches, coarse = matchMedia("(pointer: coarse)").matches;
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); }, mix = (a, b, t) => a + (b - a) * t;
  const W = .75, T = .046, NX = 72, SER = '"Cardo", "BJ Serif", Georgia, serif', INK = "#16161a", PAPER = "#f5f1e9";
  const img = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = base + s; });

  /* ---------- the pages, set in the brand's own type ---------- */
  const TW = 1200, TH = 1600;
  const pages = (host, im, only) => {
    const say = (k) => (host.querySelector(`[data-t="${k}"]`)?.textContent || "").trim(), K = coarse ? .82 : 1;
    const page = (f, bg = PAPER) => { const c = document.createElement("canvas"); c.width = TW * K; c.height = TH * K; const x = c.getContext("2d"); x.scale(K, K); x.imageSmoothingQuality = "high"; x.fillStyle = bg; x.fillRect(0, 0, TW, TH); x.textBaseline = "alphabetic"; f(x); return c; };
    const wrap = (x, s, w) => { const out = []; let l = ""; s.split(/\s+/).forEach((q) => { const n = l ? l + " " + q : q; if (x.measureText(n).width > w && l) { out.push(l); l = q; } else l = n; }); if (l) out.push(l); return out; };
    const text = (x, s, px, py, w, size, lead, o = {}) => { let z = size, L; do { x.font = `${o.i ? "italic " : ""}${z}px ${SER}`; L = wrap(x, s, w); z -= 2; } while ((L.length > (o.max || 99) || L.some((l) => x.measureText(l).width > w)) && z > 24); z += 2; x.fillStyle = o.c || INK; const lh = z * lead, y0 = o.up ? py - (L.length - 1) * lh : py; L.forEach((l, i) => x.fillText(l, px, y0 + i * lh)); return y0 + (L.length - 1) * lh; };
    const cover = (x, i, u, v, s) => { if (!i) return; const r = TW / TH, h = i.height * s, w = h * r; x.drawImage(i, (i.width - w) * u, (i.height - h) * v, w, h, 0, 0, TW, TH); };
    const tag = (x, s, px, py, right, c) => { x.font = "500 25px Manrope, sans-serif"; x.fillStyle = c; x.textAlign = right ? "right" : "left"; x.fillText(s, px, py); x.textAlign = "left"; };
    const M = 104, out = [];
    out.push(page((x) => {                                        // 0 the cover
      cover(x, im.cover, .5, 1, 1);
      if (im.logo) { const w = TW - M * 1.5; x.drawImage(im.logo, M * .75, 132, w, w * im.logo.height / im.logo.width); }
      tag(x, say("issue"), M * .8, 88, 0, "#e8edf8"); tag(x, "by oneside", TW - M * .8, 88, 1, "#e8edf8");
      text(x, say("tag"), M * .8, TH - 176, 820, 76, 1.12, { i: 1, c: "#fff", up: 1, max: 4 });
      tag(x, say("soon"), M * .8, TH - 84, 0, "#e8edf8"); tag(x, "N° 01", TW - M * .8, TH - 84, 1, "#e8edf8");
    }, "#04060c")); if (only) return out;
    out.push(page((x) => { cover(x, im.night, .28, .93, .60); const a = x.createLinearGradient(0, 0, 0, 760); a.addColorStop(0, "rgba(4,6,14,.75)"); a.addColorStop(1, "rgba(4,6,14,0)"); x.fillStyle = a; x.fillRect(0, 0, TW, 760); text(x, say("world"), M, 230, TW - M * 2, 92, 1.1, { c: "#fff", max: 5 }); }, "#04060c"));
    out.push(page((x) => {                                        // 2 contents
      let y = text(x, say("pub"), M, 236, TW - M * 2, 108, 1.06, { max: 2 }) + 150;
      [1, 2, 3].forEach((n) => { x.fillStyle = "rgba(20,20,24,.28)"; x.fillRect(M, y - 78, TW - M * 2, 1.6); y = text(x, say("r" + n), M, y + 6, TW - M * 2, 62, 1.1, { max: 2 }) + 66; y = text(x, say("d" + n), M, y, TW - M * 2 - 80, 38, 1.42, { c: "#4b4b52" }) + 150; });
      tag(x, "3", TW - M, TH - 84, 1, "#6f6f76"); }));
    out.push(page((x) => cover(x, im.dawn, 1, .86, .80), "#04060c"));   // 3 a sunrise, full page
    out.push(page((x) => {                                        // 4 why this magazine exists
      const y = text(x, say("why1"), M, 250, TW - M * 2, 60, 1.34, {}); text(x, say("why2"), M, y + 150, TW - M * 2 - 60, 44, 1.42, { i: 1, c: "#4b4b52" });
      tag(x, "5", TW - M, TH - 84, 1, "#6f6f76"); }));
    out.push(page((x) => {                                        // 5 one word in every language
      const a = x.createLinearGradient(0, 0, TW * .4, TH); a.addColorStop(0, "#1c1c21"); a.addColorStop(1, "#08080a"); x.fillStyle = a; x.fillRect(0, 0, TW, TH);
      ["Justice", "Adalet", "Justicia", "Giustizia", "Gerechtigkeit", "Dreptate", "Справедливість", "Justiça"].forEach((w, i) => { x.globalAlpha = i === (WORD[root.lang.slice(0, 2)] ?? 0) ? 1 : .38; text(x, w, M, 250 + i * 164, TW - M * 2, 138, 1, { c: "#fff" }); }); x.globalAlpha = 1; }));
    out.push(page((x) => {                                        // 6 the page that waits for you
      const y = text(x, say("you"), M, 560, TW - M * 2, 122, 1.1, { i: 1, max: 4 }); text(x, say("ask"), M, y + 130, 820, 42, 1.45, { c: "#4b4b52" });
      tag(x, "7", TW - M, TH - 84, 1, "#6f6f76"); }));
    return out;
  };
  const WORD = { en: 0, fr: 0, tr: 1, es: 2, it: 3, de: 4, ro: 5, uk: 6 };

  const VS = `#version 300 es
  in vec3 a; in vec3 n; in vec2 t; uniform vec2 uScr, uPos; uniform float uH, uPiv; uniform mat3 uM; out vec3 vN, vP; out vec2 vT; out vec3 vL;
  void main(){ vec3 p = uM*(a - vec3(uPiv, 0., 0.)); vN = uM*n; vP = p; vT = t; vL = a; float w = (3.2 - p.z)/3.2; gl_Position = vec4((p.xy*uH + uPos*w)/(uScr*.5), -p.z*.3*w, w); }`;
  const FS = `#version 300 es
  precision highp float; in vec3 vN, vP; in vec2 vT; in vec3 vL; uniform sampler2D uA, uB; uniform int uKind; uniform vec2 uGloss; uniform vec4 uSh; uniform float uOp, uFade; uniform vec3 uCol; out vec4 o;
  void main(){
    vec3 N = normalize(vN), E = normalize(vec3(0., 0., 3.2) - vP); bool f = gl_FrontFacing; float gloss = 0.; vec3 c;
    if (dot(N, E) < 0.) N = -N;
    if (uKind == 0) { c = f ? texture(uA, vT).rgb : texture(uB, vec2(1. - vT.x, vT.y)).rgb; gloss = f ? uGloss.x : uGloss.y; }
    else if (uKind == 1) { float l = vL.z*1500., w = fwidth(l); float s = mix(.5 + .5*sin(l), .5, smoothstep(1.2, 3., w)); c = vec3(.90, .875, .83)*(.74 + .26*s); }
    else { c = uCol; gloss = .5; }
    vec3 L = normalize(vec3(-.42, .55, .80)); float d = max(dot(N, L), 0.);
    vec3 lit = vec3(.36, .39, .46) + vec3(.72, .69, .65)*d; if (uKind == 1) lit = vec3(.66, .66, .69) + vec3(.34)*d;
    float s = vT.x; if (uKind == 0) lit *= 1. - uOp*.42*exp(-s/.055);                       // the fold
    if (uKind == 0 && uSh.z > 0.) lit *= 1. - uSh.z*smoothstep(uSh.x - uSh.w, uSh.x + uSh.w, vL.x)*(1. - smoothstep(uSh.y - uSh.w, uSh.y + uSh.w, vL.x));
    vec3 R = reflect(-E, N); float band = exp(-pow((R.x*.75 + R.y*.62 - .30)/.13, 2.));
    c = c*lit + gloss*(vec3(.80, .88, 1.)*band*.13 + vec3(.25, .45, .9)*pow(1. - max(dot(N, E), 0.), 3.)*.45);
    c += vec3(.10, .20, .42)*max(-N.y, 0.)*.35*(uKind == 1 ? .25 : .5);
    if (gloss > .9) { vec2 b = min(vT, 1. - vT)*vec2(.75, 1.); c += vec3(.45, .62, .95)*smoothstep(.0035, .0005, min(b.x, b.y))*.30; }   // light along the cut of the cover                       // the blue air below
    o = vec4(c, 1.)*uFade; }`;

  const HOLD = [0, .315, .565, .84];
  const mount = (host, im) => {
    const home = host.dataset.mag === "closed", cv = document.createElement("canvas"); cv.className = "mz-cv"; cv.setAttribute("aria-hidden", "true");
    const gl = cv.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) { host.classList.add("still"); return; }
    const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn("[mag]", gl.getShaderInfoLog(x)); return x; };
    const Pr = gl.createProgram(); gl.attachShader(Pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(Pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(Pr); if (!gl.getProgramParameter(Pr, gl.LINK_STATUS)) { host.classList.add("still"); return; } gl.useProgram(Pr);
    const U = (n) => gl.getUniformLocation(Pr, n), u = {}; ["uScr", "uPos", "uH", "uPiv", "uM", "uA", "uB", "uKind", "uGloss", "uSh", "uOp", "uFade", "uCol"].forEach((n) => (u[n] = U(n)));
    gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.enable(gl.DEPTH_TEST);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); [["a", 3, 0], ["n", 3, 12], ["t", 2, 24]].forEach(([k, s, o]) => { const l = gl.getAttribLocation(Pr, k); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, s, gl.FLOAT, false, 32, o); });
    const an = gl.getExtension("EXT_texture_filter_anisotropic"); let tex = [];
    const print = () => { tex.forEach((t) => gl.deleteTexture(t)); tex = pages(host, im, home).map((c) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8); c.width = c.height = 0; return t; }); };
    print(); document.addEventListener("bj:lang", () => setTimeout(() => { print(); if (reduce) frame(performance.now()); }, 80));

    /* paper: the angle along a page gives its shape */
    const strip = new Float32Array((NX + 1) * 2 * 8), xs = new Float32Array(NX + 1), zs = new Float32Array(NX + 1), an_ = new Float32Array(NX + 1);
    const bend = (th, w = W) => { let x = 0, z = 0, top = 0; const h = w / NX; for (let i = 0; i <= NX; i++) { const a = th(i / NX); an_[i] = a; if (i) { const m = th((i - .5) / NX); x += Math.cos(m) * h; z += Math.sin(m) * h; } xs[i] = x; zs[i] = z; top = Math.max(top, z); } return top; };
    const send = (data, n) => { gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLE_STRIP, 0, n); };
    const sheet = (z0, A, B, gA, gB, sh, op, hh = .5) => { for (let i = 0; i <= NX; i++) { const nx = -Math.sin(an_[i]), nz = Math.cos(an_[i]); [1, 0].forEach((v, k) => strip.set([xs[i], v ? hh : -hh, zs[i] + z0, nx, 0, nz, i / NX, v ? 0 : 1], (i * 2 + k) * 8)); }
      gl.uniform1i(u.uKind, 0); gl.uniform2f(u.uGloss, gA, gB); gl.uniform4f(u.uSh, ...(sh || [0, 0, 0, 1])); gl.uniform1f(u.uOp, op); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, B); send(strip, (NX + 1) * 2); };
    const edges = (z0) => { gl.uniform1i(u.uKind, 1); [-.5, .5].forEach((y) => { for (let i = 0; i <= NX; i++) [1, 0].forEach((v, k) => strip.set([xs[i], y, v ? zs[i] + z0 : 0, 0, y * 2, 0, i / NX, v], (i * 2 + k) * 8)); send(strip, (NX + 1) * 2); });
      const x = xs[NX], z = zs[NX] + z0, s = Math.sign(x) || 1; send(new Float32Array([x, .5, z, s, 0, 0, 0, 0, x, -.5, z, s, 0, 0, 0, 1, x, .5, 0, s, 0, 0, 1, 0, x, -.5, 0, s, 0, 0, 1, 1]), 4); };
    const board = (p, n, c) => { gl.uniform1i(u.uKind, 2); gl.uniform3f(u.uCol, ...c); send(new Float32Array(p.flatMap((q) => [...q, ...n, 0, 0])), 4); };

    let cw = 0, ch = 0, dpr = 1; const size = () => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (w === cw && h === ch && d === dpr) return; cw = w; ch = h; dpr = d; cv.width = Math.max(2, w * d); cv.height = Math.max(2, h * d); gl.viewport(0, 0, cv.width, cv.height); };
    let P = -1, last = 0, mx = 0, my = 0, tx = 0, ty = 0, came = null, now0 = 0, seen = true, t0 = 0;
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    try { const s = JSON.parse(sessionStorage.getItem("bj-book") || "null"); sessionStorage.removeItem("bj-book"); if (!home && s && Date.now() - s.at < 12000 && scrollY < 10 && !reduce) came = s; } catch {}
    const progress = () => { if (home) return 0; const r = host.getBoundingClientRect(); return cl(-r.top / Math.max(1, r.height - innerHeight)); };
    let pose = null;
    const place = (t, o) => {                                    // where the issue hangs, in css pixels from the middle of its canvas
      const r = host.getBoundingClientRect(), sw = reduce ? 0 : 1;
      if (home) { const k = cl((r.top + r.height / 2) / innerHeight, -.3, 1.3) - .5; return { x: 0, y: Math.sin(t * .7) * 5 * sw, h: Math.min(r.height * .90, r.width * 1.2), rx: .10 + k * .22 + my * .06, ry: -.46 + k * .55 + mx * .22, rz: -.035, piv: W / 2 }; }
      const small = cw / ch < .82, hc = small ? Math.min(ch * .45, cw * .86) : Math.min(ch * .70, cw * .50), ho = small ? Math.min(ch * .64, cw * .86 / W) : Math.min(ch * .80, cw * .545);
      return { x: mix(small ? 0 : cw * .22, 0, o), y: mix(small ? -ch * .19 : -ch * .025, small ? ch * .0 : ch * .015, o) + Math.sin(t * .7) * 5 * sw * (1 - o * .5), h: mix(hc, ho, o), rx: mix(.09, small ? -.30 : -.50, o) + my * .05, ry: mix(-.50, small ? -.02 : 0, o) + mx * mix(.20, .07, o), rz: mix(-.035, small ? 0 : -.022, o), piv: small ? W / 2 : mix(W / 2, 0, o) };
    };
    const frame = (now) => {
      size(); if (cw < 2) return; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!t0 || (came && document.getElementById("bj-still"))) t0 = now; const t = (now - t0) / 1000;
      let p = progress(); if (reduce) p = HOLD.reduce((a, b) => (Math.abs(b - p) < Math.abs(a - p) ? b : a)); P = P < 0 || reduce ? p : P + (p - P) * (1 - Math.exp(-dt * 7)); mx += (tx - mx) * .05; my += (ty - my) * .05;
      const f = [sm((P - .07) / .22), sm((P - .36) / .17), sm((P - .61) / .17)], o = sm((P - .05) / .25);
      let q = place(t, o); if (came) { const k = sm(t / 1.5); if (k >= 1 || P > .03) came = null; else ["x", "y", "h", "rx", "ry", "rz"].forEach((n) => (q[n] = mix(came[n], q[n], k))); } pose = q;
      const [a, b, c] = [q.rx, q.ry, q.rz], ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
      gl.uniformMatrix3fv(u.uM, false, [cb * cc, sa * sb * cc + ca * sc, -ca * sb * cc + sa * sc, -cb * sc, -sa * sb * sc + ca * cc, ca * sb * sc + sa * cc, sb, -sa * cb, ca * cb]);
      gl.uniform2f(u.uScr, cw, ch); gl.uniform2f(u.uPos, q.x, q.y); gl.uniform1f(u.uH, q.h); gl.uniform1f(u.uPiv, q.piv); gl.uniform1f(u.uFade, 1);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const land = sm((f[1] - .8) / .2) * .30 + sm((f[2] - .8) / .2) * .22, TL = T * land, TR = T * (1 - land), hump = f[0];
      const RR = (s) => hump * (.62 * Math.exp(-s / .13) - .035 * s), RL = (s) => Math.PI - hump * ((.10 + land * .95) * Math.exp(-s / .13) - .02 * s);
      const curl = (e, lag) => (s) => { const k = sm(cl(e * (1 + lag) - lag * (1 - s))); return mix(RR(s), RL(s), k); };
      // what the turning page shades
      let shR = null, shL = null; f.forEach((e, i) => { if (e < .002 || e > .998) return; bend(curl(e, i ? .55 : .10)); const X = xs[NX], Z = zs[NX], v = Math.min(1, Math.min(e, 1 - e) * 6) * .40; shR = [-.02, Math.max(.02, X + Z * .30), v * cl(1 - Z * .7, .25), .05 + Z * .16]; shL = [Math.min(-.02, X - .02 - Z * .06), .01, v * cl(1 - Z * .7, .25), .04 + Z * .16]; });
      const zR = TR - bend(RR), hR = Math.max(.003, zR); 
      // the block of paper on the right, and the last page
      if (!home) { sheet(hR, tex[6], tex[6], 0, 0, shR, hump); } edges(hR);
      const zL = Math.max(.003, TL - bend(RL)); if (land > .01) edges(zL);
      // covers
      const B = W * 1.008, Y = .505, navy = [.035, .055, .15]; board([[0, Y, -.001], [0, -Y, -.001], [B, Y, -.001], [B, -Y, -.001]], [0, 0, 1], navy);
      if (f[0] < .6) { gl.uniform1f(u.uOp, 0); board([[0, Y, -.001], [0, -Y, -.001], [0, Y, T + .004], [0, -Y, T + .004]], [-1, 0, 0], navy); }
      for (let i = 0; i < (home ? 1 : 3); i++) { const e = f[i], w = i ? W : B; bend(i ? curl(e, .55) : (s) => mix(0, Math.PI - .015 * s, sm(cl(e * 1.10 - .10 * (1 - s)))), w);
        const z = i ? mix(hR + .0016 * (3 - i), zL + .0014 * i, e) : mix(T + .004, .0012, e);
        sheet(z, tex[i * 2], tex[home ? 0 : i * 2 + 1], i ? 0 : 1, 1, e > .998 ? shL : e < .002 ? shR : null, i ? hump : hump * .8, i ? .5 : Y); }
      if (!home) { host.style.setProperty("--p", P.toFixed(4)); host.classList.toggle("open", P > .05); host.classList.toggle("done", P > .80); const hb = host.getBoundingClientRect(); root.classList.toggle("in-mz", hb.top < 40 && hb.bottom > innerHeight * .6); }
    };
    (host.querySelector(".mz-st") || host).append(cv); frame(performance.now()); host.classList.add("gl"); if (!home) window.BJ_magReady = 1;
    if (home) { window.BJ_book = () => { const r = cv.getBoundingClientRect(), v = r.bottom > 0 && r.top < innerHeight; if (!v) return null; frame(performance.now()); return { cv, r, s: { x: r.left + r.width / 2 + pose.x - innerWidth / 2, y: innerHeight / 2 - (r.top + r.height / 2) + pose.y, h: pose.h, rx: pose.rx, ry: pose.ry, rz: pose.rz, at: Date.now() } }; }; }
    let raf = 0; const loop = (n) => { raf = 0; frame(n); if (seen && !document.hidden) raf = requestAnimationFrame(loop); }, go = () => { if (!raf && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } };
    if (reduce) { const once = () => requestAnimationFrame(frame); addEventListener("scroll", once, { passive: true }); addEventListener("resize", once); }
    else { new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (!seen && !home) root.classList.remove("in-mz"); go(); }, { rootMargin: "80px" }).observe(cv); document.addEventListener("visibilitychange", go); go(); }
    let gone = 0; cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); seen = false; gone = setTimeout(() => { host.classList.remove("gl"); host.classList.add("still"); }, 2500); });
    cv.addEventListener("webglcontextrestored", () => { clearTimeout(gone); cv.remove(); host.classList.remove("still"); mount(host, im); });

    /* a tap, a swipe or the arrow keys turn a page */
    if (!home) {
      let tw = 0; const turn = (d) => { const p = progress(), H = HOLD, i = H.reduce((a, b, k) => (Math.abs(b - p) < Math.abs(H[a] - p) ? k : a), 0), j = cl(i + d, 0, H.length - 1); if (j === i) return; const r = host.getBoundingClientRect(), y0 = scrollY, y1 = scrollY + r.top + H[j] * (r.height - innerHeight), at = performance.now(), D = reduce ? 1 : 1500; cancelAnimationFrame(tw);
        const go = (n) => { const k = cl((n - at) / D), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo({ top: y0 + (y1 - y0) * e, behavior: "instant" }); if (k < 1) tw = requestAnimationFrame(go); }; tw = requestAnimationFrame(go); };
      ["wheel", "touchstart"].forEach((n) => addEventListener(n, () => cancelAnimationFrame(tw), { passive: true }));
      let sx = 0, sy = 0; cv.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; }); cv.addEventListener("pointerup", (e) => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) turn(dx < 0 ? 1 : -1); else if (Math.hypot(dx, dy) < 8) turn(progress() > .05 && e.clientX < innerWidth * .35 ? -1 : 1); });
      addEventListener("keydown", (e) => { if (!seen || e.target.closest("input, textarea, select")) return; if (e.key === "ArrowRight") turn(1); else if (e.key === "ArrowLeft") turn(-1); });
    }
  };
  const full = hosts.some((h) => h.dataset.mag !== "closed"), F = document.fonts;
  Promise.all([img("earth/cover.jpg"), img("logo.png"), full ? img("earth/horizon-m.jpg") : null, full ? img("earth/horizon.jpg") : null, ...["40px Cardo", "italic 40px Cardo", "500 20px Manrope"].map((f) => F.load(f, "Ağış").catch(() => 0)), F.load('40px "BJ Serif"', "Ж").catch(() => 0), F.load('italic 40px "BJ Serif"', "Ж").catch(() => 0)])
    .then(([cover, mark, night, dawn]) => { let logo = null; if (mark) { logo = document.createElement("canvas"); logo.width = mark.width; logo.height = mark.height; const x = logo.getContext("2d"); x.drawImage(mark, 0, 0); x.globalCompositeOperation = "source-in"; x.fillStyle = "#fff"; x.fillRect(0, 0, logo.width, logo.height); } hosts.forEach((h) => mount(h, { cover, logo, night, dawn })); }).finally(() => (window.BJ_magReady = 1));
})();
