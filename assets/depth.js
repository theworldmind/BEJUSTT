/* Bejustt — living depth background (WebGL, no libraries)
   1) Slowly flowing midnight-blue light veils (domain-warped noise)
   2) A field of light dust you travel through as you scroll
   Pauses when the tab is hidden; renders one still frame for reduced motion. */
(function boot() {
  const canvas = document.createElement("canvas");
  canvas.className = "depth";
  canvas.setAttribute("aria-hidden", "true");
  let gl = null;
  try { gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false, failIfMajorPerformanceCaveat: false }) || canvas.getContext("experimental-webgl"); } catch (e) {}
  if (!gl) return;
  document.body.prepend(canvas);
  document.documentElement.classList.add("has-depth");

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mobile = matchMedia("(max-width: 760px), (pointer: coarse)").matches;
  const precision = gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT).precision > 0 ? "highp" : "mediump";

  const VEIL_VS = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
  const VEIL_FS = `precision ${precision} float;
  uniform vec2 uRes; uniform sampler2D uVol, uVolB; uniform float uVm, uCur, uWarp, uPulse, uTime, uScroll, uFly, uEnd, uLight, uIg, uDim, uS, uR, uSw, uTh, uRh, uL; uniform vec2 uMouse, uIgP; uniform vec3 uTap;
  float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
  float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
  float fbm(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 4; i++){ v += a * n(p); p = m * p; a *= 0.5; } return v; }
  float fbm5(vec2 p){ float v = 0.0, a = 0.5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
    for (int i = 0; i < 6; i++){ v += a * n(p); p = m * p; a *= 0.5; } return v; }
  vec3 scene(vec2 uv0){
    // Black hole around the oneside star: space swirls (frame dragging) and bends light (gravitational lens)
    vec2 d0 = uv0 - uIgP; float r0 = length(d0);
    float ang = uSw / (r0 + 0.08); float ca = cos(ang), sa = sin(ang);
    vec2 d1 = vec2(ca * d0.x - sa * d0.y, sa * d0.x + ca * d0.y);
    d1 *= 1.0 - (uTh * uTh) / max(r0 * r0, 0.0004);
    // Big Bang: the whole sky is pulled into (S>1) or flung out of the star
    vec2 uv = uIgP + d1 * uS;
    float t = uTime * 0.035;
    // ---- The Bejustt nebula: a deep navy void crossed by a diagonal river of blue light,
    // with a pale core and wisps of gas. Scrolling flies you forward through it, layer by layer.
    vec2 m = uMouse * 0.05;
    vec2 rv = vec2(0.86 * uv.x - 0.5 * uv.y, 0.5 * uv.x + 0.86 * uv.y);           // along / across the river
    float river = exp(-pow((rv.x + 0.08) / 0.62, 2.0));
    vec3 c = mix(vec3(0.002, 0.004, 0.014), vec3(0.005, 0.013, 0.040), river);
    // the nebula itself is a real volume of gas, rendered in its own pass (VOL_FS) and laid in here
    { vec2 vt = clamp((uv * uRes.y + 0.5 * uRes) / uRes, 0.0, 1.0); c += mix(texture2D(uVol, vt).rgb, texture2D(uVolB, vt).rgb, uVm); }
    // your light: where the pointer rests, the gas around it glows a little, as if you carried a lamp
    { vec2 mp = vec2(uMouse.x * 0.5 * uRes.x / uRes.y, uMouse.y * 0.5); float cl0 = exp(-dot(uv - mp, uv - mp) / 0.03);
      c += (c * 1.3 + vec3(0.012, 0.016, 0.05)) * cl0 * uCur * 0.5; }
    // the sky answers you: where you touch, the gas lights up and slowly lets go; every action leaves a breath of light
    { vec2 tq = uv - uTap.xy; c += (c * 1.7 + vec3(0.018, 0.014, 0.06)) * exp(-dot(tq, tq) / 0.055) * uTap.z; }
    // the deeper you go, the brighter it gets, and it never dims on the way: the end of every page is a sky full of light
    c *= 1.0 + uPulse * 0.22 + uWarp * 0.35 + uEnd * 1.05;
    c += vec3(0.125, 0.165, 0.36) * uEnd * (0.85 + 0.3 * smoothstep(0.6, -0.4, uv.y));

    // the pale core the river flows from
    vec2 cp = uv - vec2(-0.06, -0.12) + m;
    float core = exp(-dot(cp * vec2(1.25, 0.85), cp * vec2(1.25, 0.85)) * 3.2);
    
    // the destination: near the end of every page the core opens, and the light grows to meet you
    
    float f = fbm(uv * 1.35 + t); vec2 r = vec2(f); float shaft = 0.0;   // (used by the light theme)
    c *= 1.0 - 0.55 * dot(uv * 0.8, uv * 0.8);
    c *= mix(0.8, 1.0, clamp(uRes.x / uRes.y, 0.0, 1.0));   // on tall phone screens the river sits behind the text: keep it calmer

    // stars you fly past: three depths, each one grows and slides out to the edges as you approach
    for (int L = 0; L < 3; L++) {
      float fl = float(L), zz = fl / 3.0 + uFly * 1.35;
      float z = fract(zz), fz = floor(zz);
      float sc = mix(70.0, 9.0, z);
      float fade = smoothstep(0.0, 0.25, z) * smoothstep(1.0, 0.8, z);
      vec2 sp = (uv + m * (0.6 + z)) * sc + vec2(fl * 17.3 + fz * 31.1, fz * 13.7);
      vec2 id = floor(sp), gv = fract(sp) - 0.5;
      float rnd = h(id + fl * 31.7 + fz);
      if (rnd > 0.94) {
        vec2 o = vec2(h(id + 3.1), h(id + 7.7)) - 0.5;
        float d = length(gv - o * 0.7);
        float tw = 0.7 + 0.3 * sin(uTime * (0.6 + rnd * 1.8) + rnd * 40.0);
        float sz = 0.028 + 0.03 * rnd;
        float wd = length(uv - uIgP) + fl * 0.55;
        float wave = uIg > 0.0 ? exp(-pow((wd - uIg) / 0.07, 2.0)) : 0.0;
        float after = uIg > 0.0 ? smoothstep(uIg, uIg - 0.5, wd) * 0.35 * smoothstep(3.2, 2.2, uIg) : 0.0;
        float b = smoothstep(sz * (1.0 + wave * 1.6), 0.0, d) * (0.4 + 0.6 * river + 0.3 * z);
        c += vec3(0.80, 0.87, 1.0) * b * fade * 0.75 * (tw + wave * 4.0 + after);
      }
    }
    // a fine dust of distant stars that never moves: the far wall of the sky
    vec2 fp = uv * 260.0; vec2 fid = floor(fp);
    float fr = h(fid + 9.1);
    c += vec3(0.7, 0.8, 1.0) * step(0.996, fr) * smoothstep(0.42, 0.0, length(fract(fp) - 0.5)) * (0.25 + 0.5 * river) * (0.6 + 0.4 * sin(uTime * 0.8 + fr * 50.0));

    // light theme: morning light — soft blue-white rays rising from a bright horizon on the lower left
    vec2 src = vec2(-0.75, -0.32) + m * 0.5;
    vec2 dv = uv - src; float rang = atan(dv.y, dv.x), dist = length(dv);
    float rays = fbm(vec2(rang * 7.0, t * 0.25 + uFly * 0.6)) * smoothstep(0.0, 0.4, dist);
    rays = pow(smoothstep(0.42, 0.8, rays), 1.3) * smoothstep(1.9, 0.3, dist);
    float horizon = exp(-pow((uv.y + 0.30 + uv.x * 0.04) / 0.09, 2.0)) * smoothstep(0.9, -0.6, uv.x);
    float glow = exp(-dist * 1.6);
    vec3 lc = mix(vec3(0.83, 0.88, 0.96), vec3(0.93, 0.95, 0.99), smoothstep(0.6, -0.4, uv.x + uv.y * 0.3));
    lc = mix(lc, vec3(0.50, 0.63, 0.85), smoothstep(0.15, 1.15, uv.x + uv.y) * 0.75);     // the deeper blue of the far side
    lc = mix(lc, vec3(0.97, 0.98, 1.0), rays * 0.75); lc += vec3(0.16, 0.14, 0.10) * glow * 0.7 + vec3(0.2, 0.18, 0.14) * horizon;
    lc = min(lc, vec3(1.0));

    float rd = length(uv0 - uIgP);
    float born = uR < 0.0 ? 1.0 : smoothstep(uR, uR - 0.18, rd);
    float front = uR < 0.0 ? 0.0 : exp(-pow((rd - uR) / 0.05, 2.0)) * smoothstep(2.6, 1.4, uR);
    if (uL > 0.0) {
      // accretion disk: a flattened, tilted ring of light spiralling in
      vec2 q = vec2(0.96 * d0.x + 0.28 * d0.y, -0.28 * d0.x + 0.96 * d0.y); q.y /= 0.3;
      float rq = length(q), pa = atan(q.y, q.x);
      float band = smoothstep(uRh * 1.15, uRh * 1.7, rq) * smoothstep(uRh * 4.6, uRh * 1.9, rq);
      float spiral = 0.55 + 0.45 * sin(pa * 3.0 + log(rq + 0.001) * 9.0 - uSw * 5.0) * (0.6 + 0.4 * n(vec2(pa * 2.0, rq * 30.0 - uSw * 3.0)));
      c += vec3(0.78, 0.84, 1.0) * band * spiral * uL * 0.75 * clamp(uRh * 1.8 / max(rq, 0.001), 0.0, 1.6);
      // Einstein ring, then the event horizon with its thin photon ring
      c += vec3(0.55, 0.65, 0.95) * exp(-pow((r0 - uTh) / 0.012, 2.0)) * 0.3 * uL;
      c *= smoothstep(uRh, uRh * 1.06 + 0.002, r0);
      c += vec3(0.9, 0.94, 1.0) * exp(-pow((r0 - uRh * 1.1) / (uRh * 0.05 + 0.002), 2.0)) * uL * 0.9;
    }
    c *= (1.0 - uDim) * born;
    c += vec3(0.55, 0.65, 0.95) * front * 0.22;
    lc = mix(lc, min(vec3(1.0), lc * vec3(0.97, 0.99, 1.0) + vec3(0.035, 0.05, 0.10)), uEnd * 0.8);
    return mix(c, lc, uLight);
  }
  // ---- Liquid glass: every glass panel on the page is a real slab of glass over this sky.
  // Inside a panel the sky is refracted toward the rim (Snell-like bend), split into RGB at the edge,
  // and lit by a thin rim light from the top-left, like a thick pane catching the light.
  uniform vec4 uG[16]; uniform float uGR[16]; uniform float uGN;
  float sdRB(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  void main(){
    vec2 uv0 = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    float best = 1.0; vec4 G = vec4(0.0); float GR = 0.0;
    for (int i = 0; i < 16; i++) {
      if (float(i) >= uGN) break;
      vec4 g = uG[i]; float d = sdRB(uv0 - g.xy, g.zw, uGR[i]);
      if (d < 0.0) { best = d; G = g; GR = uGR[i]; }
    }
    vec3 col;
    if (best < 0.0) {
      vec2 lp = uv0 - G.xy; float e = -best, ep = 0.0012;
      vec2 nrm = normalize(vec2(sdRB(lp + vec2(ep, 0.0), G.zw, GR) - sdRB(lp - vec2(ep, 0.0), G.zw, GR),
                                sdRB(lp + vec2(0.0, ep), G.zw, GR) - sdRB(lp - vec2(0.0, ep), G.zw, GR)) + 1e-6);
      float bev = clamp(min(G.z, G.w) * 0.5, 0.01, 0.07);
      float f = exp(-e / (bev * 0.45));
      // the whole slab magnifies a little (a lens), and the rim bends the sky hard
      vec2 off = -lp * 0.06 - nrm * f * bev * 1.9;
      if (f > 0.03) col = vec3(scene(uv0 + off * 1.22).r, scene(uv0 + off).g, scene(uv0 + off * 0.8).b);
      else col = scene(uv0 + off);
      vec2 L = normalize(vec2(-0.55, 0.85)); float lit = dot(nrm, L);
      col = col * 1.05 + vec3(0.010, 0.014, 0.030);                                   // the body of the glass
      col += vec3(0.62, 0.72, 1.0) * f * max(0.0, lit) * 0.14;                          // sheen on the lit shoulder
      col *= 1.0 - f * max(0.0, -lit) * 0.28;                                          // thickness on the far side
      col += vec3(0.88, 0.93, 1.0) * smoothstep(0.0032, 0.0, e) * (0.35 + 0.4 * max(0.0, lit));   // crisp rim light
    } else col = scene(uv0);
    col += (h(gl_FragCoord.xy + uTime) - 0.5) / 255.0;
    gl_FragColor = vec4(col, 1.0);
  }`;

  const DUST_VS = `attribute vec4 a;
  uniform float uZ, uTime, uDpr, uLight, uIg, uS, uR, uDim, uSw, uRh, uL, uGN; uniform vec2 uRes, uMouse, uIgP; uniform vec4 uG[16]; uniform float uGR[16];
  float sdRB(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }
  varying float vA; varying float vT; varying float vG;
  const float D = 6.0;
  void main(){
    float d = mod(a.z - uZ, D) + 0.12;
    vec2 xy = a.xy + vec2(sin(uTime * 0.09 + a.w * 6.28), cos(uTime * 0.07 + a.w * 4.1)) * 0.05;
    xy -= uMouse * 0.22;
    vec2 pr = xy / d * 0.9;
    gl_Position = vec4(pr.x * uRes.y / uRes.x, pr.y, 0.0, 1.0);
    vec2 ip = uIgP * 2.0;
    vec2 dd = pr - ip; float rr = length(dd) * 0.5;
    float an = uSw / (rr + 0.08); float cn = cos(an), sn = sin(an);
    dd = vec2(cn * dd.x - sn * dd.y, sn * dd.x + cn * dd.y) * (1.0 - uL * 0.3);
    float swallowed = uL > 0.0 ? smoothstep(uRh * 1.05, uRh * 1.6, rr) : 1.0;
    pr = ip + dd / uS;                              // pulled into the star, or flung out of it
    gl_Position = vec4(pr.x * uRes.y / uRes.x, pr.y, 0.0, 1.0);
    // seen through a glass panel, a star is displaced exactly as the sky behind it is
    { vec2 u = pr * 0.5; for (int i = 0; i < 16; i++) { if (float(i) >= uGN) break; vec4 g = uG[i]; float dd = sdRB(u - g.xy, g.zw, uGR[i]);
        if (dd < 0.0) { vec2 lp = u - g.xy; float ep = 0.0012;
          vec2 nr = normalize(vec2(sdRB(lp + vec2(ep, 0.0), g.zw, uGR[i]) - sdRB(lp - vec2(ep, 0.0), g.zw, uGR[i]), sdRB(lp + vec2(0.0, ep), g.zw, uGR[i]) - sdRB(lp - vec2(0.0, ep), g.zw, uGR[i])) + 1e-6);
          float bev = clamp(min(g.z, g.w) * 0.5, 0.01, 0.07), f = exp(dd / (bev * 0.45));
          pr += (lp * 0.06 + nr * f * bev * 1.9) * 2.0; } } }
    gl_Position = vec4(pr.x * uRes.y / uRes.x, pr.y, 0.0, 1.0);
    vec2 sp = pr * 0.5;
    float wd = length(sp - uIgP) + d * 0.32;
    vG = uIg > 0.0 ? exp(-pow((wd - uIg) / 0.09, 2.0)) : 0.0;
    float s = (1.1 + a.w * 2.2) * uDpr * (1.6 / d) * (1.0 + vG * 1.8);
    gl_PointSize = clamp(s * 0.62, 0.6, 5.0 * uDpr);   // stars are far: small and fine
    float rd = length(sp - uIgP);
    float born = uR < 0.0 ? 1.0 : smoothstep(uR + 0.02, uR - 0.1, rd + d * 0.04);
    float front = uR < 0.0 ? 0.0 : exp(-pow((rd + d * 0.04 - uR) / 0.07, 2.0));
    vG = max(vG, front * 1.4);
    vA = smoothstep(D, D * 0.55, d) * smoothstep(0.12, 0.9, d) * (0.35 + 0.65 * a.w) * born * swallowed * (1.0 - uDim * 0.92);
    vT = a.w;
  }`;
  const DUST_FS = `precision mediump float; varying float vA; varying float vT; varying float vG; uniform float uLight;
  void main(){
    float r = length(gl_PointCoord - 0.5);
    float m = smoothstep(0.5, 0.0, r);
    m = m * m;
    vec3 dark = mix(vec3(0.86, 0.89, 0.96), vec3(1.0), step(0.8, vT));
    vec3 light = vec3(0.05, 0.09, 0.18);
    gl_FragColor = vec4(mix(dark, light, uLight), min(1.0, m * (vA + vG * 0.9) * mix(0.85, 0.45, uLight)));
  }`;

  function prog(vs, fs) {
    const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); return sh; };
    const p = gl.createProgram();
    gl.attachShader(p, mk(gl.VERTEX_SHADER, vs)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn("[depth]", gl.getProgramInfoLog(p)); throw new Error(gl.getProgramInfoLog(p)); }
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k); }
    return { p, u };
  }
  // ---- The volume: the camera flies through a three-dimensional cloud of gas. Ray-marched at low resolution
  // (gas is soft, so it scales up without loss), lit by a bright core that waits ahead at the end of the page.
  const VOL_FS = `precision highp float;
  uniform vec2 uRes, uMouse; uniform float uCam, uTime, uEnd, uSteps, uProg;
  float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
  float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
               mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
  float fbm3(vec3 p){ float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++){ v += a * n3(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }
  // Star-forming nebulae, built the way they are in nature: each body of gas holds a young star cluster at its heart.
  // Its light has carved a cavity; the wall of that cavity glows (the ionization front), pillars of denser gas
  // reach into it and point back at the stars, and cold dust stands dark against the glow.
  vec3 cl(float k){ float sx = h3(vec3(k, 1.0, 3.0)); return vec3(sign(sx - 0.5) * (2.6 + abs(sx - 0.5) * 5.0), h3(vec3(k, 2.0, 5.0)) * 4.0 - 2.0, (k + 0.5) * 7.0); }
  // x: glowing gas, y: dark dust, z: how strongly the cluster lights this point
  vec3 neb(vec3 p){
    float k0 = floor(p.z / 7.0);
    float f = fbm3(p * 0.75 + vec3(0.0, 0.0, uTime * 0.015));
    float det = 1.0 - abs(f * 2.0 - 1.0); det *= det;
    vec3 o = vec3(0.0);
    for (int j = -1; j <= 1; j++) {
      float k = k0 + float(j);
      vec3 c = cl(k);
      float el = h3(vec3(k, 9.0, 4.0));
      vec3 sc = vec3(1.4 + el * 3.4, 0.9 + (1.0 - el) * 1.8, 1.6 + h3(vec3(k, 7.0, 9.0)) * 2.2);
      vec3 q = (p - c) / sc; float d = length(q);
      float body = smoothstep(0.0, 0.55, 1.0 - d * 1.25 + (det - 0.5) * 1.6 + (f - 0.5) * 0.5);
      // the cavity, its rim ragged with pillars pointing at the centre
      vec3 dir = q / max(d, 1e-3);
      float rc = 0.48 * (0.7 + 0.6 * n3(dir * 2.6 + k * 3.1)) + (f - 0.5) * 0.12;
      float inside = smoothstep(rc - 0.10, rc + 0.04, d);
      float front = exp(-pow((d - rc - 0.05) / 0.07, 2.0));
      float g = body * inside;
      float lit = 1.0 / (1.0 + d * d * 9.0);
      o.x = max(o.x, g * (0.25 + 0.75 * det) + front * body * 0.32);
      o.y = max(o.y, body * smoothstep(0.55, 0.78, n3(p * 1.4 + 11.0 + k)) * (1.0 - front));
      o.z = max(o.z, lit * body * 0.8 + front * body * 0.5);
    }
    // the great cavity around the heart: a shell of gas lit from within, the destination of the journey
    { vec3 q = p - vec3(0.0, 0.62, 35.0); float d = length(q * vec3(1.0, 1.15, 0.8));
      float wall = exp(-pow((d - 4.6 - (f - 0.5) * 2.2) / 1.1, 2.0));
      float body = smoothstep(0.25, 0.7, f + det * 0.35);
      o.x = max(o.x, wall * body * 0.9);
      o.z = max(o.z, wall * body * 0.9 + 0.6 / (1.0 + d * d * 0.08));
      o.x *= smoothstep(2.6, 4.2, d) * 0.85 + 0.15; o.y *= smoothstep(3.0, 5.5, d); }
    // the cloud thickens the deeper you go
    o.x *= mix(0.55, 1.0, smoothstep(0.0, 26.0, p.z));
    return o;
  }
  void main(){
    vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / uRes.y;
    // one straight, unhurried flight into the cloud: no turns, no swaying
    vec3 ro = vec3(uMouse.x * 0.18, uMouse.y * 0.12, uCam);
    vec3 rd = normalize(vec3(uv, 1.35));
    float pg = 0.5 + 0.5 * uProg * uProg * (3.0 - 2.0 * uProg);   // the whole site already lives in the light; it only grows deeper
    vec3 core = vec3(0.0, 0.62, 35.0);                                       // the heart of the nebula: the journey ends inside its light
    vec3 acc = vec3(0.0); float tr = 1.0, t = 0.15;
    for (int i = 0; i < 40; i++) {
      if (float(i) >= uSteps || tr < 0.04) break;
      vec3 p = ro + rd * t;
      vec3 nb = neb(p); float near = smoothstep(0.15, 0.9, t);              // nothing pops in front of your eyes
      float dd = nb.x * near, du = nb.y * near;
      if (dd + du > 0.002) {
        float lc = 1.0 / (1.0 + dot(p - core, p - core) * mix(0.05, 0.022, pg));
        float reg = n3(p * 0.06 + 7.0);                                         // regions of the sky have their own colour
        vec3 lo = mix(vec3(0.014, 0.026, 0.150), vec3(0.030, 0.020, 0.150), smoothstep(0.45, 0.75, reg));
        vec3 hi = mix(vec3(0.07, 0.12, 0.52), vec3(0.12, 0.11, 0.48), smoothstep(0.45, 0.75, reg));
        vec3 gas = mix(lo * 0.6, hi, smoothstep(0.15, 0.95, dd));
        gas += vec3(0.70, 0.80, 0.98) * pow(dd, 4.0) * 0.7 + vec3(0.20, 0.25, 0.72) * lc * 0.5 * dd;
        gas *= 0.55 + 0.75 * nb.z;                                             // lit from inside by the young stars
        gas += vec3(0.32, 0.40, 0.92) * nb.z * nb.z * dd * 0.32;                // the bright wall of the cavity
        float far = exp(-t * 0.11);
        gas = mix(gas * 0.3 + vec3(0.006, 0.018, 0.06), gas, far);
        float a = dd * 0.24;
        acc += tr * gas * a * mix(0.55, 1.15, pg); tr *= (1.0 - a) * (1.0 - du * 0.35);    // dust only takes light away
      }
      t += 0.12 + t * 0.06;
    }
    // far behind the near formations: a vast, faint nebula that keeps the whole sky glowing softly
    { vec3 bd = rd * 2.2 + vec3(0.0, 0.0, uCam * 0.02);
      float bn = fbm3(bd + 4.0); float bn2 = fbm3(bd * 2.1 + 9.0);
      float glow = smoothstep(0.42, 0.78, bn) * (0.55 + 0.45 * bn2);
      acc += tr * (mix(vec3(0.02, 0.06, 0.20), vec3(0.10, 0.22, 0.55), glow) * glow * mix(0.4, 0.8, pg) + vec3(0.02, 0.03, 0.10) * mix(0.2, 0.5, pg)); }
    // the young clusters themselves: hot blue-white stars inside the cavities
    float kc = floor(ro.z / 7.0);
    for (int j = 0; j < 4; j++) {
      float k = kc + float(j); vec3 c = cl(k);
      for (int i = 0; i < 5; i++) {
        vec3 sp = c + (vec3(h3(vec3(k, float(i), 11.0)), h3(vec3(k, float(i), 12.0)), h3(vec3(k, float(i), 13.0))) - 0.5) * 0.7;
        vec3 v = sp - ro; float z = dot(v, rd); if (z < 0.4) continue;
        float pd = length(v - rd * z) / z;                                     // angular distance from the ray
        float b = 0.35 + 0.65 * h3(vec3(k, float(i), 14.0));
        acc += vec3(0.80, 0.88, 1.0) * (exp(-pd * 900.0) * 1.4 + exp(-pd * 140.0) * 0.12) * b * (0.55 + 0.45 * tr) * smoothstep(40.0, 6.0, z);
      }
    }
    // light of the core, seen through the gas
    vec3 cd = normalize(core - ro); float cs = max(0.0, dot(rd, cd)), cdist = length(core - ro);
    // (the heart of the light is drawn by the Bejustt light layer, so the gas has no star of its own)
    // tone: brightness rolls off softly while the colour keeps its depth (no washed-out pale blue)
    float L = dot(acc, vec3(0.30, 0.45, 0.25));
    vec3 hp = acc * (1.0 - exp(-L * 1.2)) / max(L, 1e-4);
    acc = mix(1.0 - exp(-acc * 1.15), hp, 0.55);
    acc = mix(acc, vec3(dot(acc, vec3(0.33))), smoothstep(0.55, 0.95, L) * 0.5);                // the brightest light turns silver, not sky-blue
    acc = min(acc, vec3(1.0));
    gl_FragColor = vec4(acc, 1.0);
  }`;

  // the Bejustt light, always there behind the page: the same ribbons as the opening, drawn once into a texture
  const RIB_SC = 0.24;
  const RIB_FS = `precision highp float;
  uniform vec2 uRes; uniform float uDay; uniform float uSC;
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
  void main(){
    vec2 uv = (gl_FragCoord.xy - .5*uRes)/uRes.y, c = uv/uSC - vec2(-.04, -.07);
    float I = 0.;
    I += ribbon(c, 1.20, -.55, .25, .006, .27, 4.0, .40, 1.)*1.7;
    I += ribbon(c, .62, -.38, .0, .007, .17, 3.0, .45, 4.)*1.0;
    I += ribbon(c, 3.55, .95, -.3, .007, .22, 2.9, .5, 9.)*1.35;
    I += ribbon(c, 1.85, .55, .0, .010, .50, 2.4, .8, 13.)*.55;
    I += ribbon(c, -.95, -.6, .0, .010, .30, 1.08, .7, 17.)*.35;
    I *= 2.1;
    float r = length(c); I += exp(-r*26.)*2.2 + exp(-r*8.)*.6 + exp(-r*3.)*.18;
    vec3 col = 1. - exp(-I*vec3(.24, .30, 1.25));
    col = mix(col, vec3(1.), smoothstep(.9, 3.2, I)*.75);
    col += vec3(.86, .89, 1.)*exp(-length(c)*16.)*.22;   // a silver heart
    // by day the same light is a soft blue tint in the sky (laid on with multiply): it never turns dark, the heart is the bluest
    if (uDay > .5) { float k = clamp(dot(col, vec3(.3, .4, .3))*1.15, 0., 1.); col = mix(vec3(1.), vec3(.56, .64, 1.), k); }
    gl_FragColor = vec4(col, 1.);
  }`;
  // the light layer: a second canvas at the screen's real resolution (up to 3x), drawn once; afterwards it is only
  // faded and gently scaled by the browser, so it stays razor sharp and costs nothing while you read
  const bjLight = (() => {
    const lc = document.createElement("canvas"); lc.className = "bj-light"; lc.setAttribute("aria-hidden", "true");
    canvas.after(lc);
    const g2 = lc.getContext("webgl", { alpha: false, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
    if (!g2) { lc.remove(); return () => {}; }
    const mk = (t, src) => { const sh = g2.createShader(t); g2.shaderSource(sh, src); g2.compileShader(sh); return sh; };
    const pr = g2.createProgram(); g2.attachShader(pr, mk(g2.VERTEX_SHADER, VEIL_VS)); g2.attachShader(pr, mk(g2.FRAGMENT_SHADER, RIB_FS)); g2.linkProgram(pr);
    if (!g2.getProgramParameter(pr, g2.LINK_STATUS)) { lc.remove(); return () => {}; }
    const qb = g2.createBuffer(); g2.bindBuffer(g2.ARRAY_BUFFER, qb); g2.bufferData(g2.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g2.STATIC_DRAW);
    let cw = 0, ch = 0, lastOp = -1, lastSc = -1, dayNow = false; const coarse = matchMedia("(pointer: coarse)").matches;
    const draw = () => {
      const r = Math.min(window.devicePixelRatio || 1, 3), mx = g2.getParameter(g2.MAX_VIEWPORT_DIMS);
      const w = innerWidth, th = window.BJ_tallH ? window.BJ_tallH() : innerHeight, h = coarse ? Math.max(th, ch && Math.abs(th - ch) < 160 ? ch : 0) : th;
      cw = w; ch = h;
      const W2 = Math.min(Math.round(w * r), mx[0]), H2 = Math.min(Math.round(h * r), mx[1]);
      lc.width = W2; lc.height = H2;   // its size on screen comes from CSS, so it always covers the whole window
      // the heart sits where the opening leaves it: just below the centre
      lc.style.transformOrigin = `${(50 - 4 * RIB_SC * h / w).toFixed(3)}% ${(50 + 7 * RIB_SC).toFixed(3)}%`;
      g2.viewport(0, 0, W2, H2); g2.useProgram(pr);
      const lp = g2.getAttribLocation(pr, "p"); g2.enableVertexAttribArray(lp); g2.vertexAttribPointer(lp, 2, g2.FLOAT, false, 0, 0);
      g2.uniform2f(g2.getUniformLocation(pr, "uRes"), W2, H2); g2.uniform1f(g2.getUniformLocation(pr, "uSC"), RIB_SC); g2.uniform1f(g2.getUniformLocation(pr, "uDay"), dayNow ? 1 : 0);
      g2.drawArrays(g2.TRIANGLE_STRIP, 0, 4);
    };
    draw(); requestAnimationFrame(() => lc.classList.add("on"));
    let rt = 0;
    addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { const th = window.BJ_tallH ? window.BJ_tallH() : innerHeight; if (innerWidth !== cw || th !== ch && (!coarse || Math.abs(th - ch) >= 160)) draw(); }, 220); });
    let lastBr = -1, lastMode = "";
    return (jr, pulse, warp, light, end) => {
      const breathe = reduce ? 1 : 1 + 0.06 * Math.sin(performance.now() / 1000 * 0.35);
      const day = light > 0.5;
      // night: a calm glow that grows as you go and opens up at the end. day: the same light as soft ink in the sky, deepening as you go
      const op = day ? Math.min(0.9, (light - 0.5) * 2 * (0.32 * breathe + jr * 0.2 + end * 0.38 + pulse * 0.1 + warp * 0.12))
                     : Math.min(1, (1 - light) * (0.55 * breathe + pulse * 0.3 + warp * 0.35 + jr * 0.18 + end * 0.6));
      const br = day ? 1 : 1 + end * 1.5 * (1 - light);
      const sc = 1 + jr * 0.16 + end * 0.3 + warp * 0.04;
      const mode = day ? "day" : "night";
      if (mode !== lastMode) { lc.classList.toggle("day", day); dayNow = day; if (lastMode || day) draw(); lastMode = mode; lastBr = -1; }
      if (Math.abs(op - lastOp) > 0.004) { lc.style.opacity = op.toFixed(3); lastOp = op; }
      if (!day && Math.abs(br - lastBr) > 0.006) { lc.style.filter = br > 1.004 ? `brightness(${br.toFixed(3)})` : ""; lastBr = br; }
      if (day && lastBr !== 0) { lc.style.filter = ""; lastBr = 0; }
      if (Math.abs(sc - lastSc) > 0.0008) { lc.style.transform = `scale(${sc.toFixed(4)})`; lastSc = sc; }
    };
  })();
  const BLIT_VS = `attribute vec2 p; varying vec2 v; void main(){ v = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
  const BLIT_FS = `precision mediump float; varying vec2 v; uniform sampler2D t, t2; uniform float m; void main(){ gl_FragColor = mix(texture2D(t, v), texture2D(t2, v), m); }`;
  let veil, dust, blit;
  let vol; try { veil = prog(VEIL_VS, VEIL_FS); dust = prog(DUST_VS, DUST_FS); blit = prog(BLIT_VS, BLIT_FS); vol = prog(VEIL_VS, VOL_FS); }
  catch (e) { canvas.remove(); document.documentElement.classList.remove("has-depth"); return; }

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

  const N = mobile ? 200 : 520;   // few stars: the gas is the subject, the stars only measure the depth
  const pts = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) {
    pts[i * 4] = (Math.random() * 2 - 1) * 2.4;
    pts[i * 4 + 1] = (Math.random() * 2 - 1) * 1.6;
    pts[i * 4 + 2] = Math.random() * 6.0;
    pts[i * 4 + 3] = Math.pow(Math.random(), 2.2);
  }
  const dustBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
  gl.bufferData(gl.ARRAY_BUFFER, pts, gl.STATIC_DRAW);

  const VOL_IDLE = 250; let volCur = 0, volLive = null, volAt = -1, lastVW = 0, lastVH = 0, VW = 1, VH = 1, volTex = null, volFb = null, volSteps = mobile ? 22 : 32, perfN = 0, perfT = 0, perfLast = performance.now();
  let W = 0, H = 0, dpr = 1, veilTex = null, veilFb = null, fbOk = false, veilAt = -1, vKey = null, veilCur = 0, veilLive = true;
  let lastDpr = 0;
  // the sky is sized to the tallest the screen gets (address bar hidden), so the bar sliding never resizes or stretches it
  const lvhProbe = document.createElement("div"); lvhProbe.style.cssText = "position:fixed;left:0;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  document.documentElement.appendChild(lvhProbe);
  const tallH = () => Math.max(innerHeight || 0, lvhProbe.offsetHeight || 0) || document.documentElement.clientHeight || screen.height;
  window.BJ_tallH = tallH;
  const resize = () => {
    { const vw0 = innerWidth || document.documentElement.clientWidth || screen.width, vh0 = tallH(), d0 = window.devicePixelRatio || 1;
      // the address bar sliding in and out, or the page growing, is not a new screen: keep everything as it is
      if (lastVW && vw0 === lastVW && d0 === lastDpr && (vh0 === lastVH || (matchMedia("(pointer: coarse)").matches && Math.abs(vh0 - lastVH) < 160))) return;
      lastDpr = d0; }
    dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.5);
    const scale = mobile ? 0.8 : 0.85;
    const vw = innerWidth || document.documentElement.clientWidth || screen.width, vh = tallH();
    lastVW = vw; lastVH = vh;
    W = Math.max(1, Math.round(vw * dpr * scale)); H = Math.max(1, Math.round(vh * dpr * scale));
    canvas.width = W; canvas.height = H; gl.viewport(0, 0, W, H);
    // the nebula is kept in a texture: it drifts so slowly that it only needs a fresh render
    // ~30 times a second when nothing moves; the stars in front are still drawn every frame
    if (!veilTex) { veilTex = [gl.createTexture(), gl.createTexture()]; veilFb = [gl.createFramebuffer(), gl.createFramebuffer()]; }
    for (let k = 0; k < 2; k++) {
      gl.bindTexture(gl.TEXTURE_2D, veilTex[k]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, veilFb[k]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, veilTex[k], 0);
    }
    fbOk = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    VW = Math.max(1, Math.round(W * (mobile ? 0.36 : 0.5))); VH = Math.max(1, Math.round(H * (mobile ? 0.36 : 0.5)));
    if (!volTex) { volTex = [gl.createTexture(), gl.createTexture()]; volFb = [gl.createFramebuffer(), gl.createFramebuffer()]; }
    for (let k = 0; k < 2; k++) {
      gl.bindTexture(gl.TEXTURE_2D, volTex[k]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, VW, VH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, volFb[k]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, volTex[k], 0);
    }
    volAt = -1;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);

    veilAt = -1;
    if (reduce) frame(performance.now());
  };

  // "The source of light": a oneside star asks the sky to answer
  let igAt = -1, igP = [0, 0], zClock = 0, lastNow = performance.now(), hold = 1;
  // the glass panels currently over the sky (largest first), as rounded rectangles in sky coordinates
  const GLASS = ".tile, .glass, .glass-xl, .btn-glass, .jh-pill";   // floating bars (menu, dock) stay frosted: they pass over text
  let gEls = [], gAt = 0, gN = 0, gKey = "", onSet = new Set();
  const gArr = new Float32Array(64), gR = new Float32Array(16);
  const glassPass = (now, vw, vh) => {
    if (true || light > 0.5 || reduce) { if (onSet.size) { onSet.forEach((el) => el.classList.remove("lg-on")); onSet.clear(); } gN = 0; gKey = ""; return; }
    if (now - gAt > 1200) { gEls = [...document.querySelectorAll(GLASS)]; gAt = now; }
    const vis = [];
    for (const el of gEls) {
      const r = el.getBoundingClientRect();
      if (r.width < 24 || r.height < 18 || r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue;
      const cs = el._gcs || (el._gcs = getComputedStyle(el));
      if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity < 0.05) continue;
      vis.push([el, r]);
    }
    vis.sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height);
    const take = vis.slice(0, 16), next = new Set(take.map((v) => v[0]));
    onSet.forEach((el) => { if (!next.has(el)) el.classList.remove("lg-on"); });
    next.forEach((el) => { if (!onSet.has(el)) el.classList.add("lg-on"); });
    onSet = next; gN = take.length; let key = "";
    take.forEach(([el, r], i) => {
      const rad = Math.min(parseFloat(el._gcs.borderTopLeftRadius) || 0, r.width / 2, r.height / 2);
      gArr[i * 4] = (r.left + r.width / 2 - vw / 2) / vh; gArr[i * 4 + 1] = -(r.top + r.height / 2 - vh / 2) / vh;
      gArr[i * 4 + 2] = r.width / 2 / vh; gArr[i * 4 + 3] = r.height / 2 / vh; gR[i] = rad / vh;
      key += (r.left | 0) + "," + (r.top | 0) + "," + (r.width | 0) + ";";
    });
    gKey = key;
  };
  let bangAt = -1;
  window.BJ_bang = (x, y) => { const vw = innerWidth || 1, vh = lastVH || innerHeight || 1; igP = [(x - vw / 2) / vh, -(y - vh / 2) / vh]; bangAt = performance.now(); goAt = -1; igAt = -1; };
  let goAt = -1;
  window.BJ_bangGo = () => { goAt = performance.now(); };
  window.BJ_bangEnd = () => { bangAt = -1; goAt = -1; };
  window.BJ_ignite = (x, y) => {
    const vw = innerWidth || 1, vh = lastVH || innerHeight || 1;
    igP = [(x - vw / 2) / vh, -(y - vh / 2) / vh]; igAt = performance.now();
  };
  let endVar = -1, lastEnd = 0, warpZ = 0, cur = 0, warp = 0, warpT = 0, jr = -1, endS = 0, mx = 0, my = 0, tmx = 0, tmy = 0, sm = 0, light = 0, vel = 0, travel = 0, lastY = scrollY;
  const fineP = matchMedia("(pointer: fine)").matches && !mobile;
  window.BJ_warp = () => { warpT = 1; };
  // the sky responds to what you do, slowly: touching something (a link, a button) or using the keys
  // brightens it gently over a second and lets it settle over a few; scrolling deeper raises it little by little
  let pulse = 0, pulseT = 0, tapS = 0, tapX = 0, tapY = 0, arrived = false;
  // the light you reached travels with you: the next page opens at that brightness and only then settles to its own
  let carry = 0, glowNow = 0;
  try { const g = JSON.parse(sessionStorage.getItem("bj-glow") || "null"); sessionStorage.removeItem("bj-glow");
    if (g && Date.now() - g.t < 8000) carry = Math.min(1, Math.max(0, g.v)); } catch {}
  const keepGlow = () => { try { sessionStorage.setItem("bj-glow", JSON.stringify({ v: glowNow, t: Date.now() })); } catch {} };
  addEventListener("pagehide", keepGlow); window.BJ_keepGlow = keepGlow;
  window.BJ_pulse = (s = 0.4) => { pulseT = Math.min(1, pulseT + s); };
  addEventListener("pointerdown", (e) => { if (e.target.closest && e.target.closest("a, button, [role=button], summary, input, select, textarea, .os-hero, .igo-card, .wf-line")) pulseT = Math.min(1, pulseT + 0.55); }, { passive: true });
  addEventListener("keydown", (e) => { if (!e.repeat && /^(Enter| )$/.test(e.key)) pulseT = Math.min(1, pulseT + 0.4); });
  addEventListener("pointermove", (e) => { if (fineP && e.pointerType === "mouse") cur = 1; tmx = (e.clientX / innerWidth) * 2 - 1; tmy = -((e.clientY / innerHeight) * 2 - 1); }, { passive: true });
  const t0 = performance.now();
  const docH = () => Math.max(1, document.documentElement.scrollHeight - innerHeight);

  function frame(now) {
    if (innerWidth !== lastVW) resize();
    // in-app browsers (Instagram, etc.) can report a 0×0 viewport at first: keep checking until real
    if (W <= 2 || H <= 2 || Math.abs(canvas.width / Math.max(1, innerWidth) - dpr * (mobile ? 0.8 : 0.85)) > 0.2) resize();
    const t = (now - t0) / 1000;
    const dt = Math.min(0.05, (now - lastNow) / 1000); lastNow = now;
    const ig = igAt < 0 ? -1 : (now - igAt) / 1000;   // seconds into the moment
    if (ig > 6.2) igAt = -1;
    // breath held: motion slows to a stop for the first second, then resumes slowly
    const wantHold = ig < 0 ? 1 : ig < 1.0 ? 0 : Math.min(1, (ig - 1.0) / 4.5);
    hold += (wantHold - hold) * (ig >= 0 && ig < 1.0 ? 0.08 : 0.03);
    zClock += dt * hold;
    const dim = ig < 0 ? 0 : ig < 0.6 ? ig / 0.6 * 0.38 : ig < 1.05 ? 0.38 : Math.max(0, 0.38 - (ig - 1.05) * 0.9);
    let wave = ig < 1.0 ? -1 : (ig - 1.0) * 1.15 + 0.02;
    // Liquid → Big Bang timeline (seconds): 0–2.4 the sky flows into the star · 2.4–2.9 silence · 2.9 bang · 2.9–5.3 expansion
    let S = 1, Rv = -1, bdim = 0, Sw = 0, Th = 0, Rh = 0, BL = 0;
    const bt = bangAt < 0 ? -1 : (now - bangAt) / 1000;
    if (bt >= 0) {
      const gt = goAt < 0 ? -1 : (now - goAt) / 1000;   // the void waits for a touch, as long as it takes
      if (gt < 0 && bt < 2.4) { const k = bt / 2.4; S = 1 + 7 * Math.pow(k, 2.2); bdim = Math.pow(k, 1.4); hold = 1 - k; }
      else if (gt < 0) { S = 8; bdim = 1; hold = 0; }
      else if (gt < 2.4) { const k = gt / 2.4, e = 1 - Math.pow(1 - k, 3); S = 1 + 7 * Math.pow(1 - e, 2.2); Rv = 0.02 + e * 2.4; bdim = 0; hold = e; wave = -1; }
      else { bangAt = -1; goAt = -1; }
    }
    if (!arrived) { arrived = true; if (document.documentElement.classList.contains("arrive")) warp = 0.6; }   // arriving on a page: still a little bright from the journey, then it settles slowly
    warp += (warpT - warp) * (1 - Math.exp(-dt * (warpT ? 3.2 : 0.9)));
    pulse += (pulseT - pulse) * (1 - Math.exp(-dt * 1.4));   // rises over about a second
    pulseT *= Math.exp(-dt * 0.55);                          // and lets go over a few
    tapS = 0;
    if (!warpT && warp < 0.002) warp = 0;
    mx += (tmx - mx) * 0.04; my += (tmy - my) * 0.04;
    const dy = scrollY - lastY; lastY = scrollY;
    vel += (Math.min(Math.abs(dy) / innerHeight, 0.08) - vel) * 0.12; travel += vel * 2.2;
    const target = scrollY / innerHeight;
    sm += (target - sm) * (reduce ? 1 : 1 - Math.exp(-dt * 1.4));
    // the journey: how far into the nebula you are, 0 at the top of any page, 1 at its end; it follows the page slowly, like a ship
    const jt = Math.min(1, Math.max(0, scrollY / docH()));
    jr = jr < 0 ? jt : jr + (jt - jr) * (reduce ? 1 : 1 - Math.exp(-dt * 1.1));
    { const left = (document.documentElement.scrollHeight - innerHeight - scrollY) / innerHeight, e = Math.min(1, Math.max(0, 1 - left / 2.2)), et = e * e * (3 - 2 * e);
      endS += (et - endS) * (reduce ? 1 : 1 - Math.exp(-dt * 1.2)); if (Math.abs(et - endS) < 0.0005) endS = et; }
    const wantLight = document.documentElement.dataset.theme === "light" ? 1 : 0;
    light += (wantLight - light) * (reduce ? 1 : 0.08);
    if (Math.abs(wantLight - light) < 0.002) light = wantLight;

    warpZ += warp * dt * 6.0;
    if (carry > 0) { carry *= Math.exp(-dt * 0.45); if (carry < 0.004) carry = 0; }
    gl.disable(gl.BLEND);
    const scr = jr + sm * 0.05;
    glassPass(now, innerWidth || 1, lastVH || innerHeight || 1);
    const busy = carry > 0 || Math.abs(endS - lastEnd) > 0.0004 || bt >= 0 || ig >= 0 || warp > 0 || pulse > 0.003 || tapS > 0.003 || (light !== wantLight) || reduce || !fbOk;
    const moved = !vKey || vKey[3] !== gKey || Math.abs(scr - vKey[0]) > 0.0004 || Math.abs(mx - vKey[1]) > 0.002 || Math.abs(my - vKey[2]) > 0.002;
    // while you only read, the whole nebula is rendered four times a second and the screen glides between the last two renders
    const fresh = busy || moved || veilAt < 0 || now - veilAt > VOL_IDLE;
    if (fresh) {
      const endE = endS, glowS = Math.max(Math.min(1, Math.max(0, jr) * 0.3 + endS * 0.7), reduce ? 0 : carry); glowNow = glowS;
      // the gas drifts so slowly that while you only read, it is rendered four times a second and the sky glides
      // between the last two renders; while anything moves it is rendered every frame as before
      const live = busy || moved;
      if (light < 0.999 && (live || volAt < 0 || now - volAt > VOL_IDLE)) {   // the volume of gas
        volCur ^= 1; volAt = now; volLive = live || volLive === null;
        gl.bindFramebuffer(gl.FRAMEBUFFER, volFb[volCur]); gl.viewport(0, 0, VW, VH);
        gl.useProgram(vol.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
        const vp = gl.getAttribLocation(vol.p, "p"); gl.enableVertexAttribArray(vp); gl.vertexAttribPointer(vp, 2, gl.FLOAT, false, 0, 0);
        gl.uniform2f(vol.u.uRes, VW, VH); gl.uniform2f(vol.u.uMouse, mx, my); gl.uniform1f(vol.u.uCam, 17.0 + jr * 13.5 + (reduce ? 0 : Math.min(1.2, zClock * 0.004)));
        gl.uniform1f(vol.u.uTime, reduce ? 20 : zClock); gl.uniform1f(vol.u.uEnd, endE); gl.uniform1f(vol.u.uSteps, volSteps); gl.uniform1f(vol.u.uProg, jr);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(vp);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      }
      // if this device struggles, the gas is drawn with fewer steps (never below a soft minimum)
      perfN++; perfT += Math.min(100, now - perfLast); perfLast = now;
      if (perfN >= 90) { if (perfT / perfN > 26 && volSteps > 14) volSteps -= 4; perfN = 0; perfT = 0; }
      // while moving: the newest render only. while reading: a slow glide from the previous render to the newest
      const vm = 1;
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, volTex[volCur ^ 1]);
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, volTex[volCur]); gl.activeTexture(gl.TEXTURE0);
      if (fbOk && !busy) { veilCur ^= 1; veilLive = moved || veilAt < 0; gl.bindFramebuffer(gl.FRAMEBUFFER, veilFb[veilCur]); }
      gl.useProgram(veil.p); gl.uniform1i(veil.u.uVol, 1); gl.uniform1i(veil.u.uVolB, 3); gl.uniform1f(veil.u.uVm, vm);
      lastEnd = endS;
      { const q = Math.round(Math.min(1, Math.max(0, (glowS - 0.35) / 0.55)) * 20) / 20; if (q !== endVar) { endVar = q; document.documentElement.style.setProperty("--bj-end", q); } }
      gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const lp = gl.getAttribLocation(veil.p, "p");
      gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
      gl.uniform2f(veil.u.uRes, W, H); gl.uniform1f(veil.u.uTime, reduce ? 20 : zClock);
      gl.uniform1f(veil.u.uScroll, (scrollY / docH()) * 1.0 + sm * 0.05);
      gl.uniform2f(veil.u.uMouse, mx, my); gl.uniform1f(veil.u.uCur, reduce ? 0 : cur * (1 - light)); gl.uniform1f(veil.u.uWarp, reduce ? 0 : warp); gl.uniform1f(veil.u.uPulse, reduce ? 0 : pulse); gl.uniform3f(veil.u.uTap, tapX, tapY, reduce ? 0 : tapS * (1 - light)); gl.uniform1f(veil.u.uLight, light); gl.uniform1f(veil.u.uFly, reduce ? 0.3 : jr * 0.9 + zClock * 0.0015); gl.uniform1f(veil.u.uEnd, glowS);
      gl.uniform1f(veil.u.uGN, gN); if (gN) { gl.uniform4fv(veil.u["uG[0]"], gArr); gl.uniform1fv(veil.u["uGR[0]"], gR); }
      gl.uniform1f(veil.u.uIg, wave); gl.uniform1f(veil.u.uDim, Math.max(dim, bdim)); gl.uniform1f(veil.u.uS, S); gl.uniform1f(veil.u.uR, Rv); gl.uniform1f(veil.u.uSw, Sw); gl.uniform1f(veil.u.uTh, Th); gl.uniform1f(veil.u.uRh, Rh); gl.uniform1f(veil.u.uL, BL); gl.uniform2f(veil.u.uIgP, igP[0], igP[1]);
      const ss = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.disableVertexAttribArray(lp);
      if (fbOk && !busy) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); veilAt = now; vKey = [scr, mx, my, gKey]; }
      else veilAt = -1;
    }
    bjLight(jr, pulse, warp, light, glowNow);
    if (fbOk && !busy) {
      gl.useProgram(blit.p); gl.bindBuffer(gl.ARRAY_BUFFER, quad);
      const bp = gl.getAttribLocation(blit.p, "p"); gl.enableVertexAttribArray(bp); gl.vertexAttribPointer(bp, 2, gl.FLOAT, false, 0, 0);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, veilTex[veilCur ^ 1]); gl.uniform1i(blit.u.t, 0);
      gl.activeTexture(gl.TEXTURE4); gl.bindTexture(gl.TEXTURE_2D, veilTex[veilCur]); gl.uniform1i(blit.u.t2, 4); gl.activeTexture(gl.TEXTURE0);
      gl.uniform1f(blit.u.m, veilLive ? 1 : Math.min(1, (now - veilAt) / VOL_IDLE));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disableVertexAttribArray(bp);
    }

    gl.enable(gl.BLEND);
    if (light > 0.5) gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    gl.useProgram(dust.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, dustBuf);
    const la = gl.getAttribLocation(dust.p, "a");
    gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 0, 0);
    gl.uniform1f(dust.u.uZ, (reduce ? 0 : zClock * 0.12 + 4.2 * (1 - Math.exp(-t / 0.7))) + jr * 9.0 + (reduce ? 0 : travel * 0.4 + warpZ));
    gl.uniform1f(dust.u.uIg, wave); gl.uniform1f(dust.u.uGN, gN); if (gN && dust.u["uG[0]"]) { gl.uniform4fv(dust.u["uG[0]"], gArr); gl.uniform1fv(dust.u["uGR[0]"], gR); } gl.uniform1f(dust.u.uS, S); gl.uniform1f(dust.u.uR, Rv); gl.uniform1f(dust.u.uDim, bdim); gl.uniform1f(dust.u.uSw, Sw); gl.uniform1f(dust.u.uRh, Rh); gl.uniform1f(dust.u.uL, BL); gl.uniform2f(dust.u.uIgP, igP[0], igP[1]);
    gl.uniform1f(dust.u.uTime, reduce ? 0 : zClock); gl.uniform1f(dust.u.uDpr, dpr * (mobile ? 0.75 : 0.9));
    gl.uniform2f(dust.u.uRes, W, H); gl.uniform2f(dust.u.uMouse, mx, my); gl.uniform1f(dust.u.uLight, light);
    gl.drawArrays(gl.POINTS, 0, N);
    gl.disableVertexAttribArray(la);
  }

  let raf = 0, running = false;
  const loop = (now) => { frame(now); raf = requestAnimationFrame(loop); };
  const start = () => { if (!running && !reduce) { running = true; raf = requestAnimationFrame(loop); } };
  const stop = () => { running = false; cancelAnimationFrame(raf); };
  document.addEventListener("visibilitychange", () => (document.hidden ? stop() : start()));
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); stop(); canvas.remove(); setTimeout(boot, 600); });
  addEventListener("resize", resize);
  if (window.ResizeObserver) new ResizeObserver(() => resize()).observe(document.documentElement);
  if (window.visualViewport) visualViewport.addEventListener("resize", resize);
  if (reduce) {
    addEventListener("scroll", () => frame(performance.now()), { passive: true });
    new MutationObserver(() => frame(performance.now())).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  }
  resize(); start();
  if (reduce) frame(performance.now());
  requestAnimationFrame(() => canvas.classList.add("on"));
})();
