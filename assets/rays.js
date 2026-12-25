/* BEJUSTT arrives: clean and white, the name slowly rises from behind the planet */
(() => {
  const dk = document.querySelector(".dk"); if (!dk) return; const cv = document.createElement("canvas"); cv.className = "dk-rays"; cv.setAttribute("aria-hidden", "true"); dk.append(cv);
  const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true }); if (!gl) { dk.classList.add("plain"); return; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FS = `#version 300 es
  precision highp float; uniform vec2 R, C; uniform vec4 B; uniform float Q, H, F, V; uniform sampler2D M; out vec4 o;
  void main(){
    vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y), u = (p - B.xy)/B.zw; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) { o = vec4(0.); return; }
    float up = length(p - C) - Q;                                    // how high above the edge of the planet
    float a = texture(M, u).a*smoothstep(-.5, H*.05, up)*V;          // the planet hides what has not risen yet; its air softens the line
    float w = mix(mix(.42, 1., smoothstep(0., H*.9, up)), 1., F);    // still in the shade of the planet at first, then fully white
    o = vec4(vec3(w)*a, a); }`;
  const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn("[name]", gl.getShaderInfoLog(x)); return x; }, P = gl.createProgram();
  gl.attachShader(P, mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }")); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["R", "C", "B", "Q", "H", "F", "V", "M"].forEach((n) => (U[n] = gl.getUniformLocation(P, n)));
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
    const r = cv.getBoundingClientRect(), top = L.y - L.r, e = slow(T / RISE), lw = Math.min(w * .82, 760) * (.93 + .07 * e), lh = lw * im.height / im.width;
    const x = (w - lw) / 2, y = top + lh * .5 + (-lh * 1.14 - h * .02 - lh * .5) * e;       // from wholly behind the planet to just above it
    const q = dk.getBoundingClientRect(), v = 1 - sm((Math.abs(q.top + q.height / 2 - h / 2) / h - .1) / .22);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.C, (L.x - r.left) * d, (L.y - r.top) * d); gl.uniform1f(U.Q, L.r * d); gl.uniform4f(U.B, (x - r.left) * d, (y - r.top) * d, lw * d, lh * d);
    gl.uniform1f(U.H, lh * d); gl.uniform1f(U.F, sm((T / RISE - .55) / .4)); gl.uniform1f(U.V, v); gl.drawArrays(gl.TRIANGLES, 0, 3);
    dk.style.setProperty("--v", v.toFixed(3)); dk.style.setProperty("--ly", (top + h * .022 - q.top).toFixed(1) + "px");
    const here = T > RISE * .84; if (here !== dk.classList.contains("here")) { dk.classList.toggle("here", here); if (here) document.dispatchEvent(new Event("bj:landed")); }
  };
  requestAnimationFrame(loop);
})();
