/* BEJUSTT arrives: the sun comes up behind the letters, its light falls between them, then they take the light themselves */
(() => {
  const dk = document.querySelector(".dk"); if (!dk) return; const cv = document.createElement("canvas"); cv.className = "dk-rays"; dk.append(cv);
  const gl = cv.getContext("webgl2", { alpha: true, premultipliedAlpha: true }); if (!gl) { dk.classList.add("plain"); return; }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FS = `#version 300 es
  precision highp float; uniform vec2 R, L; uniform vec4 B; uniform float K, F, S, D, V; uniform sampler2D M; out vec4 o;
  float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  float m(vec2 p, float l){ vec2 u = (p - B.xy)/B.zw; if (u.x < 0. || u.y < 0. || u.x > 1. || u.y > 1.) return 0.; return textureLod(M, u, l).a; }
  void main(){
    vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y); vec2 d = L - p; float r = length(d)/S;
    float a = m(p, 0.), s = 0., w = 0., j = h(gl_FragCoord.xy);
    for (int i = 0; i < 72; i++){ float t = (float(i) + j)/72.; vec2 q = p + d*t; float e = pow(1. - t*.55, 1.6); s += (1. - m(q, 1.6))*e; w += e; }
    s /= w;                                                                       // how much of the sun this point still sees between the letters
    float open = pow(s, 5.5), g = exp(-r/.16)*.95 + exp(-r/.42)*.42;              // the shafts
    vec3 c = mix(vec3(1., .86, .68), vec3(.62, .78, 1.), smoothstep(.05, .75, r));
    vec3 col = c*g*open*K*(1. - .72*F);
    // a thin line of light along the edges that face the sun
    vec2 n = normalize(d + .001); float rim = clamp(a - m(p + n*1.8*D, 0.), 0., 1.)*a; col = col*(1. - a) + vec3(1., .95, .88)*rim*K*exp(-r/.55)*1.6;
    // the letters take the light, from the sun outwards
    float lit = smoothstep(r - .22, r + .04, F*1.05)*smoothstep(0., .12, F); col += a*vec3(1.)*lit;
    float al = max(a*smoothstep(0., .25, K), a*lit);
    o = vec4(min(col, 1.), clamp(al, 0., 1.))*V; }`;
  const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn("[rays]", gl.getShaderInfoLog(x)); return x; }, P = gl.createProgram();
  gl.attachShader(P, mk(gl.VERTEX_SHADER, "#version 300 es\nin vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }")); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ["R", "L", "B", "K", "F", "S", "D", "V", "M"].forEach((n) => (U[n] = gl.getUniformLocation(P, n)));
  const im = new Image(); let ok = false; im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); ok = true; }; im.src = document.querySelector(".nav-logo img").src.replace("logo-sm", "logo");
  let T = 0, last = performance.now(), on = false; const cl = (v) => Math.min(1, Math.max(0, v)), sm = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
  const loop = (now) => { requestAnimationFrame(loop); const dt = Math.min(.26, Math.max(0, (now - last) / 1000)); last = now; const sun = window.BJ_sun; if (!ok || !sun) return;
    if (sun.k > .002) T += reduce ? 99 : dt; else T = 0; if (!T) { if (on) { gl.clear(gl.COLOR_BUFFER_BIT); on = false; } return; } on = true;
    const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); }
    const r = cv.getBoundingClientRect(), lw = Math.min(w * .82, 760), lhh = lw * im.height / im.width, bx = (w - lw) / 2, by = sun.y - lhh * .80, F = sm((T - 5.8) / 4.6);
    gl.uniform2f(U.R, cv.width, cv.height); gl.uniform2f(U.L, (sun.x - r.left) * d, (sun.y - r.top - lhh * .12) * d); gl.uniform4f(U.B, (bx - r.left) * d, (by - r.top) * d, lw * d, lhh * d);
    gl.uniform1f(U.K, sm(T / 5)); const q = dk.getBoundingClientRect(), v = 1 - sm((Math.abs(q.top + q.height / 2 - h / 2) / h - .1) / .22); gl.uniform1f(U.V, v); dk.style.setProperty("--v", v.toFixed(3)); gl.uniform1f(U.F, F); gl.uniform1f(U.S, Math.max(lw * .9, 300) * d); gl.uniform1f(U.D, d); gl.drawArrays(gl.TRIANGLES, 0, 3);
    dk.style.setProperty("--ly", (by + lhh - q.top).toFixed(1) + "px"); const now2 = T > 10.4; if (now2 !== dk.classList.contains("here")) { dk.classList.toggle("here", now2); if (now2) document.dispatchEvent(new Event("bj:landed")); } };
  requestAnimationFrame(loop);
})();
