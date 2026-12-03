/* Bejustt Studio — 4K story / post / square visuals in the site's own light, made entirely on this device. */
(() => {
  const $ = (s) => document.querySelector(s);
  const f = $("#f"), out = $("#out"), busy = $("#busy");
  const SIZES = { story: [2160, 3840], post: [2160, 2700], square: [2160, 2160] };

  const VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `precision highp float;
  uniform vec2 uRes, uH; uniform float uSC, uG, uHaze, uStars;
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
    vec2 c = floor(p), f = fract(p); float h = h1(c); if (h < 1. - dens) return 0.;
    vec2 o = vec2(h1(c + 3.1), h1(c + 7.7))*.7 + .15; float d = length(f - o);
    return smoothstep(sz, 0., d)*(.35 + .65*h1(c + 1.3));
  }
  void main(){
    vec2 uv = (gl_FragCoord.xy - .5*uRes)/uRes.y, c = (uv - uH)/uSC;
    float r = length(uv - uH);
    // the night: dark navy leaning toward violet, a little deeper at the edges
    vec3 col = mix(vec3(.010, .020, .068), vec3(.003, .006, .020), smoothstep(.1, 1.1, length(uv*vec2(1., .8))));
    col += vec3(.030, .040, .120)*exp(-r*1.6);
    // the nebula: soft violet-indigo haze, thicker around the light
    if (uHaze > .5) {
      float a = fbm(uv*1.7 + vec2(3.2, 1.1)), b = fbm(uv*3.3 - vec2(1.7, 4.4) + a*.8);
      col += vec3(.09, .08, .28)*smoothstep(.42, .9, a*.65 + b*.55)*(.55 + .9*exp(-r*1.3));
      col += vec3(.04, .06, .19)*b*b*(.4 + .6*exp(-r*2.));
    }
    // stars, two depths
    if (uStars > .5) {
      float px = uRes.y/2160.;
      col += vec3(.85, .89, 1.)*(star(gl_FragCoord.xy/(26.*px), .045, .07) + star(gl_FragCoord.xy/(61.*px), .06, .05)*1.3);
    }
    // the Bejustt light
    float I = 0.;
    I += ribbon(c, 1.20, -.55, .25, .006, .27, 4.0, .40, 1.)*1.7;
    I += ribbon(c, .62, -.38, .0, .007, .17, 3.0, .45, 4.)*1.0;
    I += ribbon(c, 3.55, .95, -.3, .007, .22, 2.9, .5, 9.)*1.35;
    I += ribbon(c, 1.85, .55, .0, .010, .50, 2.4, .8, 13.)*.55;
    I += ribbon(c, -.95, -.6, .0, .010, .30, 1.08, .7, 17.)*.35;
    I *= 2.1;
    float rc = length(c); I += exp(-rc*26.)*2.2 + exp(-rc*8.)*.6 + exp(-rc*3.)*.18;
    I *= uG;
    vec3 L = 1. - exp(-I*vec3(.24, .30, 1.25));
    L = mix(L, vec3(1.), smoothstep(.9, 3.2, I)*.75);
    L += vec3(.86, .89, 1.)*exp(-rc*16.)*.22*uG;
    col = 1. - (1. - col)*(1. - clamp(L, 0., 1.));
    col += (h1(gl_FragCoord.xy) - .5)/255.;   // no banding in the dark gradients
    gl_FragColor = vec4(col, 1.);
  }`;

  const gc = document.createElement("canvas");
  const gl = gc.getContext("webgl", { preserveDrawingBuffer: true, antialias: false, alpha: false });
  let prog = null;
  if (gl) {
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); return x; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) prog = null;
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  }
  const logo = new Image(); logo.src = "../assets/logo.png";

  const val = () => { const d = new FormData(f); const o = Object.fromEntries(d.entries()); ["haze", "stars", "logo"].forEach((k) => (o[k] = d.has(k))); return o; };
  // headlines carry no full stops (same rule as the site)
  const head = (s) => s.replace(/\.(\s+)(?=\p{Lu})/gu, "\n").replace(/\.(\s*\n)/g, "$1").replace(/\.\s*$/, "").trim();

  const wrap = (ctx, text, maxW) => {
    const lines = [];
    text.split("\n").forEach((para) => {
      const words = para.split(/\s+/).filter(Boolean); let line = "";
      words.forEach((w) => { const t = line ? line + " " + w : w; if (ctx.measureText(t).width <= maxW || !line) line = t; else { lines.push(line); line = w; } });
      if (line) lines.push(line);
    });
    return lines;
  };
  const tooWide = (ctx, lines, maxW) => lines.some((l) => ctx.measureText(l).width > maxW);

  const render = () => {
    const v = val(), [W, H] = SIZES[v.fmt] || SIZES.story;
    const unit = W / 1080;   // design in 1080-wide units, render at 2x
    // Instagram covers the top and bottom of a story with its own controls: keep text out of there
    const safeT = (v.fmt === "story" ? 250 : 90) * unit, safeB = (v.fmt === "story" ? 300 : 90) * unit, side = 84 * unit;
    // 1. the sky and the light
    const hy = { up: 0.2, mid: 0.0, down: -0.16 }[v.heart] ?? 0.2;
    const hyAdj = v.fmt === "story" ? hy * 1.25 : hy;
    let bg = null;
    if (prog) {
      const mx = gl.getParameter(gl.MAX_VIEWPORT_DIMS), s = Math.min(1, mx[0] / W, mx[1] / H);
      gc.width = Math.round(W * s); gc.height = Math.round(H * s);
      gl.viewport(0, 0, gc.width, gc.height); gl.useProgram(prog);
      const lp = gl.getAttribLocation(prog, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      const U = (n) => gl.getUniformLocation(prog, n);
      gl.uniform2f(U("uRes"), gc.width, gc.height); gl.uniform2f(U("uH"), 0.0, hyAdj);
      gl.uniform1f(U("uSC"), 0.24 * +v.size); gl.uniform1f(U("uG"), +v.gain); gl.uniform1f(U("uHaze"), v.haze ? 1 : 0); gl.uniform1f(U("uStars"), v.stars ? 1 : 0);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); bg = gc;
    }
    out.width = W; out.height = H;
    const ctx = out.getContext("2d");
    if (bg) ctx.drawImage(bg, 0, 0, W, H); else { ctx.fillStyle = "#03081c"; ctx.fillRect(0, 0, W, H); }

    // 2. the words
    const maxW = W - side * 2, alignC = v.align === "center", x = alignC ? W / 2 : side;
    ctx.textAlign = alignC ? "center" : "left"; ctx.textBaseline = "alphabetic";
    if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
    const title = head(v.title || ""), eye = (v.eye || "").trim(), body = (v.body || "").trim();
    const logoH = v.logo ? 150 * unit : 0;
    const bottomLimit = H - safeB - logoH;
    let ts = { story: 128, post: 112, square: 104 }[v.fmt] * unit, tl = [], bl = [], bs = 40 * unit, es = 34 * unit;
    const fit = () => {
      for (let k = 0; k < 40; k++) {
        ctx.font = `800 ${ts}px "Inter Display", Inter, sans-serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = `${(-0.045 * ts).toFixed(1)}px`;
        tl = title ? wrap(ctx, title, maxW) : [];
        ctx.font = `500 ${bs}px Inter, sans-serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
        bl = body ? wrap(ctx, body, Math.min(maxW, 860 * unit)) : [];
        const hgt = (eye ? es * 1.9 : 0) + tl.length * ts * 0.98 + (bl.length ? 0.7 * ts + bl.length * bs * 1.38 : 0);
        ctx.font = `800 ${ts}px "Inter Display", Inter, sans-serif`;
        const wide = tooWide(ctx, tl, maxW);
        if (!wide && tl.length <= 5 && bl.length <= 6 && hgt <= bottomLimit - safeT) return hgt;
        ts *= 0.93; bs = Math.max(28 * unit, bs * 0.97);
      }
      return 0;
    };
    const hgt = fit();
    let y0 = v.pos === "top" ? safeT : v.pos === "mid" ? (H - hgt) / 2 : bottomLimit - hgt - 40 * unit;
    y0 = Math.max(safeT, Math.min(y0, bottomLimit - hgt));
    let y = y0;
    if (eye) {
      ctx.font = `600 ${es}px Inter, sans-serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = `${(0.02 * es).toFixed(1)}px`;
      ctx.fillStyle = "rgba(196,208,255,.82)"; y += es; ctx.fillText(eye, x, y); y += es * 0.9;
    }
    if (tl.length) {
      ctx.font = `800 ${ts}px "Inter Display", Inter, sans-serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = `${(-0.045 * ts).toFixed(1)}px`;
      ctx.save(); ctx.shadowColor = "rgba(150,172,255,.45)"; ctx.shadowBlur = 60 * unit;
      tl.forEach((l) => {
        y += ts * 0.98;
        const g = ctx.createLinearGradient(0, y - ts * 0.85, 0, y + ts * 0.2); g.addColorStop(0.0, "#ffffff"); g.addColorStop(0.55, "#ffffff"); g.addColorStop(1, "#b9c2d8");
        ctx.fillStyle = g; ctx.fillText(l, x, y);
      });
      ctx.restore();
    }
    if (bl.length) {
      ctx.font = `500 ${bs}px Inter, sans-serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";
      ctx.fillStyle = "rgba(232,238,255,.8)"; y += 0.7 * ts - bs * 0.3;
      bl.forEach((l) => { y += bs * 1.38; ctx.fillText(l, x, y); });
    }
    // 3. the signature
    if (v.logo && logo.complete && logo.naturalWidth) {
      const lw = 330 * unit, lh = lw * logo.naturalHeight / logo.naturalWidth, ly = H - safeB - lh - 34 * unit;
      ctx.globalAlpha = 0.95; ctx.drawImage(logo, (W - lw) / 2, ly, lw, lh); ctx.globalAlpha = 1;
      ctx.font = `600 ${26 * unit}px Inter, sans-serif`; if ("letterSpacing" in ctx) ctx.letterSpacing = `${(0.06 * 26 * unit).toFixed(1)}px`;
      ctx.textAlign = "center"; ctx.fillStyle = "rgba(205,214,245,.7)"; ctx.fillText("@bejustt.law", W / 2, ly + lh + 52 * unit);
    }
  };

  let t = 0;
  const later = () => { busy.classList.add("on"); clearTimeout(t); t = setTimeout(() => requestAnimationFrame(() => { render(); busy.classList.remove("on"); }), 180); };
  f.addEventListener("input", later); f.addEventListener("change", later);
  logo.onload = later;
  (document.fonts ? document.fonts.load('800 100px "Inter Display"').then(() => document.fonts.load("500 40px Inter")).then(() => document.fonts.load("600 40px Inter")) : Promise.resolve()).finally(render);

  const name = () => `bejustt-${val().fmt}-${new Date().toISOString().slice(0, 10)}.png`;
  const blob = () => new Promise((r) => out.toBlob(r, "image/png"));
  $("#dl").addEventListener("click", async () => {
    const b = await blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name(); document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  });
  const sh = $("#sh");
  sh.addEventListener("click", async () => {
    const b = await blob(), file = new File([b], name(), { type: "image/png" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file] }).catch(() => {});
    else $("#dl").click();
  });
  window.BJ_studioRender = render;
})();
