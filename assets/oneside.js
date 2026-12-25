/* by oneside — the last screen of every page.
   The oneside picture itself, untouched.
   In the dark there is only the star; scrolling lets the layers open out of it, calmly, until the whole picture is there. */
(() => {
  const sec = document.querySelector("[data-one]"); if (!sec) return;
  const root = document.documentElement, cv = sec.querySelector("canvas"), ft = sec.querySelector(".footer"), st = sec.querySelector(".one-st"), by = sec.querySelector(".one-by"), reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const own = sec.querySelector(".one-ours"), sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
  if (own) new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { own.classList.add("in"); ob.disconnect(); } }, { threshold: .9 }).observe(own.querySelector(".ou-w"));
  /* On the way down every page, the far layers of oneside slowly rise into the night: first a breath of light at the foot of the
     screen, then its long curves. The star itself is only met at the very end. */
  { const v = document.createElement("div"), i = document.createElement("div"); v.className = "os-veil"; v.setAttribute("aria-hidden", "true"); v.append(i); document.body.prepend(v); let asked = false, q = 0;
    const set = () => { q = 0; const end = sec.getBoundingClientRect().top + scrollY, ih = innerHeight, room = Math.max(1, end - ih), p = scrollY / room, k = sm(.22, 1, p), away = 1 - sm(.15, 1, (scrollY + ih - end) / ih);
      if (k > 0 && !asked) { asked = true; i.style.backgroundImage = `url(${cv.dataset.base}os-veil.webp)`; }
      v.style.opacity = (k * .48 * away).toFixed(3); v.style.visibility = k <= 0 || scrollY > end ? "hidden" : ""; if (!reduce) i.style.transform = `translate3d(${((1 - k) * 9).toFixed(2)}%, ${((1 - k) * 22).toFixed(2)}%, 0)`; };
    const ask = () => q || (q = requestAnimationFrame(set)); addEventListener("scroll", ask, { passive: true }); addEventListener("resize", ask); addEventListener("load", ask); ask(); }
  const gl = cv.getContext("webgl2", { antialias: false, alpha: true }); if (!gl) { sec.classList.add("one-plain"); return; }
  const FS = `#version 300 es
  precision highp float; uniform vec2 C, S, B; uniform sampler2D I; uniform float Q, Z, r0, W, T, K, H; out vec4 o;
  float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  void main(){
    vec2 p = vec2(gl_FragCoord.x - C.x, C.y - gl_FragCoord.y)/Q;                              // from the star, in the picture's own pixels (3000 x 1000)
    vec3 c = texture(I, clamp((p*(1. + W*exp(-dot(p, p)/62000.)) + S)/B, .002, .998)).rgb;
    // it opens from the star outwards: Z is how far, measured along the curves themselves; r0 keeps the arms short at first
    float hy = sqrt(abs(p.x*p.y) + 1.), r = length(p), a = pow(clamp(1.2 - hy/Z, 0., 1.), 1.3)*mix(exp(-r/r0), 1., smoothstep(500., 2200., r0));
    vec3 col = mix(vec3(.010, .015, .036), c*mix(vec3(.22, .44, 1.), vec3(1.), smoothstep(.0, .75, a)), a) + vec3(.55, .72, 1.)*exp(-r/(26. + r0*.02))*(1. - smoothstep(300., 1800., r0))*.8;
    float A = K < .004 ? 1. : smoothstep(0., 1., (H - gl_FragCoord.y)/(H*K));               // the night of the page lets go little by little: no edge
    o = vec4(min(col + (h(gl_FragCoord.xy + T) - .5)*.014, 1.)*A, A); }`;
  const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn("[oneside]", gl.getShaderInfoLog(x)); return x; };
  const P = gl.createProgram(); gl.attachShader(P, mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }")); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) { sec.classList.add("one-plain"); return; } gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["C", "S", "B", "I", "Q", "Z", "r0", "W", "T", "K", "H"].forEach((n) => (U[n] = gl.getUniformLocation(P, n)));
  const cl = (v) => Math.min(1, Math.max(0, v)), ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  let raf = 0, seen = false, o = -1, last = 0, t = 0, ready = false;
  // the picture itself; phones get the part around the star
  const phone = Math.min(innerWidth, screen.width || innerWidth) < 760, part = phone ? [1500, 1200] : [0, 3000], im = new Image(); im.decoding = "async";
  im.onload = () => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); gl.uniform1i(U.I, 0); ready = true; go(); };
  const frame = (now) => {
    raf = 0; const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now; if (!reduce) t += dt;
    const w = cv.clientWidth, H = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 2); if (!w || !ready) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(w * d); cv.height = Math.round(H * d); gl.viewport(0, 0, cv.width, cv.height); }
    const r = sec.getBoundingClientRect(), ih = innerHeight, way = Math.max(1, own ? own.offsetTop + own.offsetHeight - ih * 1.35 : ft.offsetTop - st.offsetHeight), want = reduce ? 1 : cl((ih * .85 - r.top) / (way * .92 + ih * .85));
    o = o < 0 ? want : o + (want - o) * (reduce ? 1 : 1 - Math.exp(-dt * 4)); const e = ss(0, 1, o), sx = w < 760 ? .72 : .7387, sy = .428, sc = Math.max(H / 1000, sx * w / 2214, (1 - sx) * w / 784) * (1.025 + (reduce ? 0 : .012 * Math.sin(t * .22)));
    gl.uniform2f(U.C, cv.width * sx, cv.height * (1 - sy)); gl.uniform1f(U.Q, sc * d); gl.uniform2f(U.S, 2215 - part[0], 428); gl.uniform2f(U.B, part[1], 1000);
    gl.uniform1f(U.K, cl(r.top / ih)); gl.uniform1f(U.H, cv.height); gl.uniform1f(U.Z, 8 * Math.pow(420, e)); gl.uniform1f(U.r0, 70 * Math.pow(70, ss(0, .7, o))); gl.uniform1f(U.W, .8 * (1 - ss(0, .96, o))); gl.uniform1f(U.T, reduce ? 0 : (t * 24 | 0) % 97); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const foot = cl((ih - ft.getBoundingClientRect().top) / (ih * .4)); by.style.opacity = (own ? foot : ss(.62, .86, o)).toFixed(3); by.classList.toggle("on", !own && o > .74); by.style.setProperty("--s", foot.toFixed(3));
    root.classList.toggle("in-one", r.top < ih * .35); window.BJ_rest = r.top < 2;
    if (seen && !reduce) raf = requestAnimationFrame(frame);
  };
  const go = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { ob.disconnect(); im.src = cv.dataset.base + (phone ? "os-field-m.webp" : "os-field.webp"); } }, { rootMargin: "1800px 0px" }).observe(sec);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); else { root.classList.remove("in-one"); window.BJ_rest = false; } }, { rootMargin: "60px 0px" }).observe(sec); addEventListener("resize", go); addEventListener("scroll", () => seen && go(), { passive: true });
})();
