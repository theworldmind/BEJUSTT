/* BEJUSTT arrives: clean and white, the name slowly rises from behind the planet */
(() => {
  const dk = document.querySelector(".dk"); if (!dk) return; const cv = document.createElement("canvas"); cv.className = "dk-rays"; cv.setAttribute("aria-hidden", "true"); dk.append(cv);
  const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true }); if (!gl) { dk.classList.add("plain"); return; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FS = `#version 300 es
  precision highp float; uniform vec2 R, C; uniform vec4 B; uniform float Q, H, F, V, W; uniform sampler2D M; out vec4 o;
  // the name goes round behind the world: its two ends are near you, and letter by letter, evenly from both sides, it recedes to the U in the middle.
  // As it rises the curve opens (W: 1 to 0): the U comes forward, the ends step back, and what is left standing is the logo itself, straight and whole
  // graphics chips round their own sin, asin and atan near zero, which split the letter in the middle: these are worked out by hand, the same on every device
  const float D = .4;
  float sn(float a){ float q = a*a; return a*(1. - q/6.*(1. - q/20.*(1. - q/42.*(1. - q/72.*(1. - q/110.))))); }
  float cs(float a){ float q = a*a; return 1. - q/2.*(1. - q/12.*(1. - q/30.*(1. - q/56.*(1. - q/90.*(1. - q/132.))))); }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y); float A = max(.002, 1.19*W), hc = B.w*A*(D + cs(A))/(sn(A)*(D + 1.)), x = (p.x - B.x)/B.z*2. - 1.;
    if (abs(x) > 1. || p.y < B.y - B.w || p.y > B.y + B.w*2.) { o = vec4(0.); return; }
    float k = x*sn(A)/(D + cs(A)), th = x*A; for (int i = 0; i < 4; i++) th -= (sn(th) - k*(D + cs(th)))/(cs(th) + k*sn(th)); float near = (D + 1.)/(D + cs(th));   // where on the curve, and how much larger there
    float dx = p.x - C.x, eye = B.y + B.w - hc*.74 + (Q - sqrt(max(0., Q*Q - dx*dx)))*(1. - F),   // it leaves the edge of the planet all along its length at once
       v = .26 + (p.y - eye)/(hc*near); vec2 t = vec2(th/A*.5 + .5, v);
    vec2 ts = vec2(textureSize(M, 0)); float dv = 1./(hc*near), l = max(0., log2(ts.y*dv) - .35);
    float a = (v < 0. || v > 1.) ? 0. : textureLod(M, t, l).a;
    float up = length(p - C) - Q;                                    // how high above the edge of the planet
    a *= smoothstep(-.5, H*.05, up)*V;                               // the planet hides what has not risen yet; its air softens the line
    float w = mix(mix(.42, 1., smoothstep(0., H*.9, up)), 1., F)*(1. - .36*W*(1. - smoothstep(.1, 1., abs(th)/A)));   // the far letters stand a little deeper in the dark
    o = vec4(vec3(w)*a, a); }`;
  const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn("[name]", gl.getShaderInfoLog(x)); return x; }, P = gl.createProgram();
  gl.attachShader(P, mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }")); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["R", "C", "B", "Q", "H", "F", "V", "M", "W"].forEach((n) => (U[n] = gl.getUniformLocation(P, n)));
  const im = new Image(); let ok = false;
  im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); ok = true; };
  im.src = document.querySelector(".nav-logo img").src.replace("logo-sm", "logo");
  let T = 0, last = performance.now(), on = false; const cl = (v) => Math.min(1, Math.max(0, v)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); }, slow = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  const RISE = 9;                                                    // seconds, from the first line of light on the letters to standing still
  const loop = (now) => {
    requestAnimationFrame(loop); const dt = Math.min(.26, Math.max(0, (now - last) / 1000)); last = now; const L = window.BJ_limb; if (!ok || !L) return;
    if (L.k > .62) T += reduce ? 99 : dt; else if (L.k < .3) T = 0;
    if (!T) { if (on) { gl.clear(gl.COLOR_BUFFER_BIT); on = false; dk.classList.remove("here"); } return; } on = true;
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); }
    const r = cv.getBoundingClientRect(), top = L.y - L.r, e = slow(T / RISE), bend = 1 - slow((T / RISE - .30) / .74), lw = Math.min(w * .82, 760) * (.93 + .07 * e) * (1 + .13 * bend), lh = lw * im.height / im.width;
    const x = (w - lw) / 2, y = top + lh * .5 + (-lh * 1.04 - h * .098 - lh * .5) * e;       // from wholly behind the planet to just above it
    const q = dk.getBoundingClientRect(), v = 1 - sm((Math.abs(q.top + q.height / 2 - h / 2) / h - .1) / .22);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.C, (L.x - r.left) * d, (L.y - r.top) * d); gl.uniform1f(U.Q, L.r * d); gl.uniform4f(U.B, (x - r.left) * d, (y - r.top) * d, lw * d, lh * d);
    gl.uniform1f(U.H, lh * d); gl.uniform1f(U.F, sm((T / RISE - .55) / .4)); gl.uniform1f(U.V, v); gl.uniform1f(U.W, bend); gl.drawArrays(gl.TRIANGLES, 0, 3);
    dk.style.setProperty("--v", v.toFixed(3)); dk.style.setProperty("--ly", (top - h * .084 - q.top).toFixed(1) + "px");
    const here = T > RISE * .9; if (here !== dk.classList.contains("here")) { dk.classList.toggle("here", here); if (here) document.dispatchEvent(new Event("bj:landed")); }
  };
  requestAnimationFrame(loop);
})();
