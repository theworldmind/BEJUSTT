/* Bejustt — the Earth at night (WebGL2, no libraries)
   One living planet behind every page: real city lights, clouds and air, and the sun on its horizon.
   Sections say where the camera is with data-earth="hero | globe | dawn | void"; it glides there as you scroll.
   City lights and land: NASA Earth Observatory / Visible Earth (public domain). */
(() => {
  const root = document.documentElement, base = (document.currentScript?.src || "").replace(/earth\.js.*$/, "earth/");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const probe = document.createElement("div"); probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:100lvh;visibility:hidden;pointer-events:none";
  root.appendChild(probe);
  const tallH = () => Math.max(innerHeight || 0, probe.offsetHeight || 0) || 800;
  window.BJ_tallH = tallH;

  const VS = `#version 300 es
  in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;
  const FS = `#version 300 es
  precision highp float;
  uniform sampler2D uL, uD, uK, uM;
  uniform vec2 uRes, uC; uniform vec3 uS, uPin; 
  uniform float uR, uLat, uLon, uAng, uInt, uRise, uLit, uDim, uDay, uT, uPinA, uDrift, uPx, uNeb, uFoc, uOn, uOrb, uHead, uLen, uFull;
  out vec4 o;
  float h(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x*p.y); }
  vec3 stars(vec2 p){
    vec3 c = vec3(0.);
    for (int k = 0; k < 2; k++){
      float s = k == 0 ? 26. : 54.; vec2 q = p*s + float(k)*17. + vec2(uDrift*s, 0.), i = floor(q), f = fract(q) - .5;
      float r = h(i), b = pow(h(i + 7.3), 14.)*1.5 + .05; vec2 off = (vec2(h(i + 1.7), h(i + 3.1)) - .5)*.8;
      float d = length(f - off)/s*uPx, tw = .8 + .2*sin(uT*(.5 + r*1.4) + r*40.);
      c += step(k == 0 ? .72 : .80, r)*b*tw*(exp(-d*d*1.5) + b*.16*exp(-d*d*.22))*mix(vec3(.78, .87, 1.), vec3(1., .94, .86), h(i + 9.1));
    }
    return c;
  }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
  float fbm(vec2 p, int n){ float v = 0., a = .5; mat2 m = mat2(1.6, 1.2, -1.2, 1.6); for (int i = 0; i < n; i++){ v += a*vn(p); p = m*p + 1.7; a *= .5; } return v; }
  // violet clouds, thin and torn, for the pages that ask you to write
  vec3 nebula(vec2 p){ vec2 q = p*1.5 + vec2(uDrift*1.6 + 3.1, uT*.004); vec2 w = vec2(fbm(q + vec2(0., uT*.006), 4), fbm(q + vec2(5.2, 1.3), 4)); float f = fbm(q*1.25 + w*2.3, 6), k = fbm(q*3.1 + w*3.2 + 7., 5);
    float d = smoothstep(.38, .76, f), fil = pow(1. - abs(2.*k - 1.), 5.)*smoothstep(.36, .7, f); return vec3(.032, .022, .098) + vec3(.24, .135, .66)*d*d*1.7 + vec3(.46, .30, 1.)*fil*.75 + vec3(.72, .48, 1.)*pow(d, 4.)*.55; }
  // small towns: points of light scattered over the land, each breathing in its own time
  float towns(vec2 g, float s, float dens, float px){ g.x *= cos(floor(g.y/s)*s*.0174533); vec2 q = g/s, i = floor(q), f = fract(q) - .5; float r0 = h(i + s*9.); if (r0 > dens) return 0.;
    vec2 o = (vec2(h(i + 2.3), h(i + 5.9)) - .5)*.6; float a = max(px/s*.85, .10), d = length(f - o)/a; return exp(-d*d)*(.22 + 1.05*pow(h(i + 8.1), 2.6))*(.82 + .18*sin(uT*(1. + r0*3.) + r0*60.)); }
  void main(){
    vec2 p = (gl_FragCoord.xy - .5*uRes)/uRes.y, q = (p - uC)/uR;
    float r = length(q), aa = 1.5/(uR*uRes.y), ins = smoothstep(1. + aa, 1. - aa, r);
    vec2 sd = vec2(cos(uAng), sin(uAng));
    float ang = acos(clamp(dot(q/max(r, 1e-4), sd), -1., 1.));
    float ne = exp(-pow(ang/.24, 2.)), mid = exp(-pow(ang/.62, 2.)), far = exp(-pow(ang/1.5, 2.));
    float I = (.07 + .10*far)*mix(.55, 1., uOn) + uInt*(.05 + .50*far + .80*mid);
    vec3 blue = mix(vec3(.17, .49, 1.), vec3(.40, .34, 1.), uNeb), pale = mix(vec3(.54, .79, 1.), vec3(.80, .76, 1.), uNeb), gold = vec3(1., .74, .42), white = vec3(1., .95, .86);
    // while the app is on its way, the line of air itself is the loading line: one soft arc of it travels round the dark world, and closes when it has arrived
    float arc = 0.;
    if (uOrb > .001) { float bk = mod(uHead + .5 - atan(q.y, q.x), 6.2831853); arc = uOrb*mix(smoothstep(0., .5, bk)*pow(clamp(1. - (bk - .5)/uLen, 0., 1.), 1.3)*1.12, .80, uFull); I *= 1. - .55*uOrb*(1. - uFull); }
    vec3 col = vec3(0.);
    if (r < 1. + aa) {
      vec3 n = vec3(q, sqrt(max(0., 1. - r*r)));
      float cl = cos(uLat), sl = sin(uLat);
      vec3 e = vec3(n.x, n.y*cl + n.z*sl, -n.y*sl + n.z*cl);
      float lat = asin(clamp(e.y, -1., 1.)), lon = atan(e.x, e.z) + uLon;
      vec2 uv = vec2(lon/6.2831853 + .5, .5 - lat/3.1415927);
      vec2 dx = dFdx(uv), dy = dFdy(uv); dx.x -= round(dx.x); dy.x -= round(dy.x);
      float L = textureGrad(uL, uv, dx*.8, dy*.8).r, G = textureGrad(uL, uv, dx*7., dy*7.).r, G2 = textureGrad(uL, uv, dx*22., dy*22.).r;
      vec3 d = textureGrad(uD, uv, dx, dy).rgb; float lum = dot(d, vec3(.333)), cloud = textureGrad(uK, uv + vec2(uT*.00006, 0.), dx, dy).r;
      float mu = dot(n, uS), night = 1. - smoothstep(-.02, .10, mu)*uInt;
      float li = pow(max(0., L - .02), 1.12)*2.5;
      vec3 warm = vec3(1.08, .70, .38)*li*1.12 + max(0., li - .9)*.7;
      // the lights can be out: they come back city by city, from the middle of the world outwards, each a little brighter as it wakes
      if (uOn < .999) { float t0 = (1. - n.z)*.42 + vn(vec2(lon, lat)*7.)*.34 + vn(vec2(lon, lat)*31.)*.16, on = smoothstep(t0, t0 + .1, uOn*1.04); on *= 1. + 2.2*on*(1. - on); warm *= on; G *= on; G2 *= on; }
      vec3 glow = vec3(1.05, .58, .26)*(pow(G, 1.1)*1.5 + pow(G2, 1.1)*1.0);
      vec3 land = (d*.5 + lum*.5)/(1. + lum*2.2)*vec3(.62, .95, 1.5);
      col = (land*.17 + cloud*vec3(.08, .115, .17)*.28)*mix(.26, 1., uOn);
      float tw = exp(-pow((mu - .03)/.06, 2.))*uInt, day = smoothstep(-.03, .3, mu)*uInt;
      col += (d*1.2 + cloud*.75)*day + (lum*.7 + cloud*.6 + .05)*tw*vec3(1., .5, .22)*.8;
      // a chosen country: its own cities burn brighter, the rest of the world steps back a little. No borders, only light
      vec2 mu2 = vec2((mod(lon*57.2958 + 180., 360.) - 180. + 12.)/60., (72. - lat*57.2958)/40.); float m = 0.;
      if (uFoc > .003 && all(greaterThan(mu2, vec2(0.))) && all(lessThan(mu2, vec2(1.)))) m = texture(uM, mu2).r;
      float back = 1. - .58*uFoc*(1. - smoothstep(0., .5, m)), m2 = m*m*(1.6 - .6*m);
      col += (warm*(1. - .5*cloud)*(1. + m2*3.2) + glow*(1. + m2*4.6))*uLit*night*back;
      if (m > .004) { vec2 dg = vec2(lon, lat)*57.2958; float px = 57.2958/(uR*uRes.y)/max(.35, n.z), tn = towns(dg, .46, .62, px)*.75 + towns(dg + 3.7, 1.05, .55, px)*1.5;
        col += night*m2*(mix(vec3(1., .62, .26), vec3(1., .88, .66), smoothstep(.5, 1.6, tn))*tn*1.7 + vec3(1., .56, .22)*(pow(G2, .8)*1.5 + pow(G, .9)*.8 + .16)); }
      float edge = exp(-(1. - r)/.018), edge2 = exp(-(1. - r)/.09);
      col += blue*(edge*.75 + edge2*.24)*I + pale*edge*mid*.45*uInt + gold*exp(-(1. - r)/.006)*ne*1.2*uInt;
      if (arc > .001) col += arc*(blue*(edge*.95 + edge2*.34) + pale*exp(-(1. - r)/.007)*.75 + land*.55*exp(-(1. - r)/.30));
      // a new light on the planet (a piece has been published)
      if (uPinA > .001) { float a = acos(clamp(dot(normalize(vec3(sin(lon)*cos(lat), sin(lat), cos(lon)*cos(lat))), uPin), -1., 1.))*57.3;
        col += uPinA*vec3(1., .82, .52)*(exp(-a*a/1.1)*2.4 + exp(-a/3.4)*.55); }
      if (uDay > .5) { // by day: the same planet in sunlight
        float sh = .55 + .55*max(0., dot(n, normalize(vec3(.45, .6, .65))));
        vec3 dd = mix(d, d*vec3(1.35, 1.12, .72) + vec3(.22, .13, .02), m*.75); col = mix(dd*1.15 + vec3(.02, .05, .09), vec3(1.), cloud*.7*(1. - m*.7))*sh + vec3(.45, .68, .95)*edge2*.55;
      }
      col *= ins;
    }
    float ou = max(0., r - 1.), out_ = 1. - ins;
    vec3 air = pale*exp(-ou/.006)*I*.75 + blue*exp(-ou/.022)*I*.5 + blue*exp(-ou/.10)*(far*.4 + mid*.5)*.16*(.35 + uInt*.65) + gold*exp(-ou/.005)*ne*1.3*uInt
      + arc*(pale*exp(-ou/.007)*1.25 + blue*exp(-ou/.024)*.75 + blue*exp(-ou/.11)*.13);
    if (uDay > .5) {
      vec3 sky = mix(vec3(.80, .885, .975), vec3(.965, .98, 1.), clamp(p.y + .5, 0., 1.));
      col += (sky + vec3(.10, .08, .03)*exp(-ou/.05))*out_;
      col = mix(sky, col, uDim);
      o = vec4(min(col, 1.), 1.); return;
    }
    if (uNeb > .004) col += out_*uNeb*nebula(p)*(1. - .35*mid*uInt);
    col += out_*(air + stars(p)*mix(.45, 1., uOn)*smoothstep(0., .12, ou)*(1. - .75*mid*uInt));
    // the sun: it climbs over the edge of the world
    vec2 sp = uC + sd*uR*mix(.985, 1.0015, uRise); float sdst = length(p - sp)/1.5;
    float vis = mix(1., exp(-max(0., 1. - r)/.012)*.9 + .1, ins);
    col += uInt*uRise*(white*(exp(-pow(sdst/.0065, 2.))*3.2 + exp(-sdst/.012)*1.1)*vis);
    col += uInt*(gold*exp(-sdst/.05)*.34*(.45 + .55*vis) + vec3(.92, .66, .46)*exp(-sdst/.16)*.11);
    
    col = col*uDim + vec3(.008, .012, .024);
    col = pow(1. - exp(-col*1.25), vec3(.89));
    col += (h(gl_FragCoord.xy + fract(uT)*31.) - .5)*.014;
    o = vec4(col, 1.);
  }`;

  const cv = document.createElement("canvas"); cv.className = "depth earth"; cv.setAttribute("aria-hidden", "true");
  root.classList.add("has-depth");
  const fail = () => { cv.remove(); document.getElementById("bj-still")?.remove(); root.classList.add("no-earth", "earth-on"); root.classList.replace("waking", "awake"); };
  const D = Math.PI / 180;

  /* where the camera stands. x, y: the planet's centre in screen heights from the middle (y up); r: its radius;
     a, e: where the sun is; i: its strength; dim: brightness; g: how much the chosen word turns the planet, h: how much the chosen country does; n: how much violet cloud there is; l: are the lights on */
  const P = (x, y, r, lat, lon, a, e, i, dim, g = 0, n = 0, h = 0, l = 1) => ({ x, y, r, lat, lon, a, e, i, dim, g, n, h, l });
  // The camera makes one single movement down a page: it slowly draws back from the horizon until the whole planet stands on the
  // right, stays there while you read about its countries, and lets it rise again at the end. It never swings from side to side.
  const V = {   //        wide                                                 narrow (phones)
    hero:   [P(-.033, -1.24, 1.156, -6, 0, 58, -81, 1, 1),                 P(-.061, -.618, .525, 2, 0, 67, -81, 1, 1)],
    rise:   [P(.06, -1.12, 1.12, 2, 0, 56, -80, .9, .72),                  P(-.03, -.60, .55, 6, 0, 66, -80, .9, .72)],
    over:   [P(.14, -.98, 1.06, 10, 0, 52, -78, .85, .55),                 P(-.01, -.55, .55, 12, 0, 64, -78, .85, .52)],
    mag:    [P(.24, -.74, .90, 20, 0, 44, -75, .85, .5),                   P(0, -.50, .50, 20, 0, 60, -76, .85, .5)],
    europe: [P(.40, -.12, .56, 33, 0, 34, -70, .9, .95, 0, 0, 1),          P(0, -.36, .34, 32, 0, 48, -70, .85, .95, 0, 0, 1)],
    globe:  [P(.40, -.05, .48, 33, 0, 30, -68, .9, 1, 1),                  P(0, -.31, .27, 32, 0, 42, -68, .8, .92, 1)],
    still:  [P(.40, -.08, .50, 30, 0, 34, -70, .8, .45),                   P(0, -.34, .30, 30, 0, 48, -70, .8, .4)],
    join:   [P(.39, -.62, .84, 12, 0, 62, -75, .85, .5),                   P(0, -.52, .44, 12, 0, 66, -75, .85, .45)],
    page:   [P(.30, -1.76, 1.30, -14, 0, 66, -82, .8, .85),                P(0, -1.11, .66, -8, 0, 68, -82, .8, .85)],
    low:    [P(.34, -1.68, 1.29, -10, 0, 76, -82, .9, .9),                 P(0, -1.07, .66, -8, 0, 76, -82, .9, .9)],
    night:  [P(.32, -2.30, 1.32, -14, 0, 64, -83, .8, .6),                 P(0, -1.60, .66, -10, 0, 68, -83, .8, .6)],   // below the edge: only the stars
    orb:    [P(.42, -.10, .46, 26, 0, 40, -70, .9, .85),                   P(0, -1.04, .66, -6, 0, 72, -82, .8, .8)],
    out:    [P(0, .02, .375, 34, 0, 52, -84, .02, .95, 0, 0, 0, 0),   P(0, .01, .30, 34, 0, 60, -84, .02, .95, 0, 0, 0, 0)],   // the world with its lights out
    land:   [P(0, -1.30, 1.12, -2, 0, 90, -80, 1.15, 1, 0, 0, 0, 0),   P(0, -.70, .60, -2, 0, 90, -80, 1.15, 1, 0, 0, 0, 0)],
    deep:   [P(.32, -1.80, 1.32, -14, 0, 64, -83, .8, .9),                 P(0, -1.13, .66, -10, 0, 68, -83, .8, .9)],
    lit:    [P(.34, -1.56, 1.28, -8, 0, 72, -82, 1, 1),                    P(0, -.99, .63, -6, 0, 74, -82, 1, 1)],
    ink:    [P(.34, -1.86, 1.32, -14, 0, 70, -83, .8, .9, 0, 1),            P(0, -1.20, .66, -10, 0, 70, -83, .8, .9, 0, 1)],
    press:  [P(.62, -1.40, 1.16, 6, 0, 108, -80, 1.1, 1, 0, .9),           P(.16, -.86, .60, 8, 0, 100, -80, 1.1, 1, 0, .9)],
    after:  [P(.40, -1.66, 1.28, -4, 0, 96, -82, .9, .9, 0, .35),          P(0, -1.06, .66, -6, 0, 90, -82, .9, .9, 0, .35)],
    dawn:   [P(.36, -1.44, 1.25, -18, 0, 106.7, -82, 1.15, 1),       P(0, -.76, .62, -14, 0, 90, -82, 1.15, 1)],
  };
  const KEYS = ["x", "y", "r", "lat", "lon", "a", "e", "i", "dim", "g", "n", "h", "l"];
  const START = 17, TURN = 360 / 480;                         // Europe first; one full turn takes eight minutes
  // where to look for each country, and which countries say each word for justice (same order as the wheel)
  const AT = { NL: [52.2, 5.4], PL: [52.1, 19.4], RO: [45.8, 25], UA: [49, 31.4], TR: [39, 35.2], GB: [53, -2], FR: [46.6, 2.4], IT: [42.8, 12.4], ES: [40.2, -3.6], DE: [51.1, 10.3], PT: [39.6, -8], GR: [39.2, 22.4], SE: [61, 15.5], CZ: [49.8, 15.4], MD: [47.1, 28.5] };
  const WORDS = [["NL"], ["PL"], ["RO"], ["UA"], ["TR"], ["GB", "FR"], ["IT"], ["ES"], ["DE"], ["PT"], ["GR"], ["SE"], ["CZ"]], FRIENDS = ["FR", "ES", "IT", "RO", "MD", "UA", "TR"];
  let shapes = null; fetch(base + "countries.json").then((r) => r.json()).then((j) => { shapes = j; redraw?.(); }).catch(() => {});
  const vec = (lat, lon) => { const a = lat * D, o = lon * D; return [Math.sin(o) * Math.cos(a), Math.sin(a), Math.cos(o) * Math.cos(a)]; };
  const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); };
  let word = null, land = null, spot = null, redraw = null; const glow = {};
  document.addEventListener("bj:word", (e) => { word = WORDS[e.detail] || null; if (reduce) redraw?.(); });
  document.addEventListener("bj:land", (e) => { land = e.detail ? [e.detail] : null; if (reduce) redraw?.(); });
  const mid = (cs) => cs.map((c) => AT[c]).reduce((a, b, _, l) => [a[0] + b[0] / l.length, a[1] + b[1] / l.length], [0, 0]);

  /* one unbroken flight: every section is a place to pass, and between two places the camera is always on its way */
  let stops = [];
  const measure = () => {
    const vh = innerHeight, max = Math.max(vh, root.scrollHeight), out = [], home = document.body.dataset.page === "home";
    document.querySelectorAll("main > section, main > div, .finale, .footer").forEach((el) => {
      const r = el.getBoundingClientRect(), top = r.top + scrollY; if (r.height < 40) return;
      let list = el.dataset.earth ? el.dataset.earth.split(",") : el.matches(".finale, .footer") ? ["dawn"] : null;
      if (!list) return;                                       // nothing to say: the one movement simply goes on
      if (el.matches(".finale") && !home) out.push({ y: top - vh * .25, k: "low" });
      list.forEach((k, i) => out.push({ y: top + r.height * (i + .5) / list.length, k: V[k] ? k : "page" }));
    });
    out.sort((a, b) => a.y - b.y);
    if (out.length) { out[0].y = Math.min(out[0].y, vh * .5); out[out.length - 1].y = Math.min(out[out.length - 1].y, max - vh * .5); }
    stops = out;
  };
  const aim = () => {
    const n = innerWidth / innerHeight < .82 ? 1 : 0, c = scrollY + innerHeight * .5; if (!stops.length) return { ...V.page[n] };
    let i = stops.findIndex((s) => s.y > c); if (i < 0) return { ...V[stops[stops.length - 1].k][n] }; if (!i) return { ...V[stops[0].k][n] };
    const A = V[stops[i - 1].k][n], B = V[stops[i].k][n], u0 = cl((c - stops[i - 1].y) / Math.max(1, stops[i].y - stops[i - 1].y)), u = u0 * .5 + u0 * u0 * (3 - 2 * u0) * .5, o = {};
    KEYS.forEach((k) => (o[k] = A[k] + (B[k] - A[k]) * u)); return o;
  };

  let gl = null, draw = null;
  const boot = (lights, ground, clouds) => {
    gl = cv.getContext("webgl2", { antialias: false, alpha: true, powerPreference: "high-performance" }); if (!gl) return fail();
    const mk = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn("[earth]", gl.getShaderInfoLog(x)); return x; };
    const Pr = gl.createProgram(); gl.attachShader(Pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(Pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(Pr);
    if (!gl.getProgramParameter(Pr, gl.LINK_STATUS)) return fail();
    gl.useProgram(Pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(Pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const an = gl.getExtension("EXT_texture_filter_anisotropic");
    [lights, ground, clouds].forEach((im, k) => {
      gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    });
    const U = {}; for (let i = 0; i < gl.getProgramParameter(Pr, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(Pr, i).name.replace("[0]", ""); U[n] = gl.getUniformLocation(Pr, n); }
    gl.uniform1i(U.uL, 0); gl.uniform1i(U.uD, 1); gl.uniform1i(U.uK, 2); gl.uniform1i(U.uM, 3);


    const coarse = matchMedia("(pointer: coarse)").matches;
    let q = 1, lw = 0, lh = 0;
    const size = () => {
      const w = innerWidth || root.clientWidth, H = tallH(); if (w === lw && Math.abs(H - lh) < (coarse ? 160 : 1) && cv._q === q) return;
      lw = w; lh = H; cv._q = q; const d = Math.min(devicePixelRatio || 1, coarse ? 2 : 1.75) * q;
      cv.width = Math.max(2, Math.round(w * d)); cv.height = Math.max(2, Math.round(H * d)); gl.viewport(0, 0, cv.width, cv.height);
    };

    /* the opening: once per visitor, or when the oneside star is touched. A touch skips it. */
    const LONG = 5.4; let wake = false, wt = 0, skip = false;
    const awake = () => { if (root.classList.contains("waking")) root.classList.replace("waking", "awake"); };
    const open = () => { wake = true; wt = 0; skip = false; };
    ["pointerdown", "wheel", "keydown", "touchmove"].forEach((n) => addEventListener(n, () => { if (wake && wt > .15 && !skip) { skip = true; root.classList.add("skipped"); awake(); } }, { passive: true }));
    window.BJ_replay = () => { if (reduce || root.dataset.theme === "light") return false; root.classList.remove("awake", "skipped"); root.classList.add("waking"); scrollTo({ top: 0, behavior: "instant" }); measure(); cur = aim(); open(); return true; };

    let ease0 = 0, last = performance.now(), born = last, cur = null, spin = START, mx = 0, my = 0, tx = 0, ty = 0, pin = [46, 16], pa = 0, warp = 0, warpT = 0, slow = 0, n = 0, marked = -1e9;
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
    window.BJ_warp = () => { warpT = 1; };
    // downloading: the lights of the dark world come on ("on"), and when it is done the sun rises on it ("done")
    let pw = 0, sun = 0, fall = 0, pTo = [0, 1.2, 0], orbTo = 0, orb = 0, head = 1.9, beat = 0, full = 0;
    window.BJ_power = (st) => { pTo = st === "done" ? [1, 6.5, 1] : st === "half" ? [.5, 16, 0] : [0, 1.6, 0]; orbTo = st === "done" ? 2 : st === "on" || st === "wait" ? 1 : 0; if (reduce) { pw = pTo[0]; sun = pTo[2]; orb = orbTo === 1 ? 1 : 0; full = orb; redraw(); } };
    // a piece is published: a new light is lit on the planet, in the middle of what you see
    let view = { lat: 0, lon: 0 };
    window.BJ_light = (on) => { spot = on ? { p: [cl(view.lat + Math.asin(cl((-.40 - cur.y) / cur.r, -1, .985)) * 57.3, -60, 78), view.lon - cl(cur.x * 20, -12, 12)], at: performance.now() } : null; };

    // which countries are lit, as a soft picture the planet reads (12°W to 48°E, 32°N to 72°N): the edges melt, so no border shows
    const mk2 = document.createElement("canvas"); mk2.width = 720; mk2.height = 480; const mx2 = mk2.getContext("2d"); let mKey = "";
    gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b));
    const mask = () => {
      const key = Object.keys(glow).map((c) => c + glow[c].toFixed(2)).join(); if (key === mKey) return; mKey = key;
      mx2.filter = "none"; mx2.globalCompositeOperation = "source-over"; mx2.fillStyle = "#000"; mx2.fillRect(0, 0, 720, 480); mx2.globalCompositeOperation = "lighter"; mx2.shadowOffsetX = 2000;
      if (shapes) Object.keys(glow).forEach((c) => { const v = Math.round(255 * Math.min(1, glow[c])), col = `rgb(${v},${v},${v})`; mx2.shadowColor = col; mx2.shadowBlur = 9; mx2.fillStyle = col; mx2.beginPath();
        (shapes[c] || []).forEach((r) => { for (let i = 0; i < r.length; i += 2) { const x = (r[i] + 12) * 12 - 2000, y = (72 - r[i + 1]) * 12; i ? mx2.lineTo(x, y) : mx2.moveTo(x, y); } mx2.closePath(); }); mx2.fill(); });
      gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mk2);
    };

    redraw = draw = (now = performance.now()) => {
      size(); if (now - marked > 600) { measure(); marked = now; }
      const raw = (now - last) / 1000, dt = Math.min(.05, Math.max(0, raw)), t = (now - born) / 1000; last = now;
      const held = window.BJ_sky && document.getElementById("bj-still"); if (window.BJ_sky && !held) ease0 = Math.min(1, ease0 + dt / 2.6); const s = aim(), k = reduce || !cur ? 1 : held ? 0 : 1 - Math.exp(-dt * (window.BJ_sky ? .5 + 2.9 * ease0 * ease0 : 3.4));
      if (!cur) cur = { ...s }; KEYS.forEach((key) => (cur[key] += (s[key] - cur[key]) * k));
      mx += (tx - mx) * .03; my += (ty - my) * .03; warp += (warpT - warp) * (1 - Math.exp(-dt * 4));
      const narrow = innerWidth / innerHeight < .82, day = root.dataset.theme === "light", C = { ...cur };

      // the opening: the whole planet turns in the dark, the camera falls towards it and the sun rises on its edge
      let rise = reduce ? 1 : sm(t / 1.1), sweep = 1, lit = 1, turn = 0;
      if (wake) {
        wt += skip ? dt * 5 : Math.min(.25, Math.max(0, raw)); const u = sm((wt - .5) / 3.7), far = 1 - u, whole = narrow ? [0, -.03, .185] : [0, -.03, .33];
        C.x += (whole[0] - C.x) * far; C.r = whole[2] * Math.pow(C.r / whole[2], u); C.y += (whole[1] - C.y) * (1 - (C.r - whole[2]) / Math.max(.01, cur.r - whole[2])); C.lat += (18 - C.lat) * far;
        turn = -105 * Math.pow(1 - cl(wt / 5.2), 2.4); sweep = sm((wt - 1.7) / 2.5); rise = .25 * sm(wt / 1.4) + .75 * sm((wt - 2.3) / 2.1); C.dim = cur.dim * sm(wt / 1.3);
        if (wt >= LONG) { wake = false; awake(); }
      }
      if (!reduce) { const rdt = Math.min(.26, Math.max(0, raw)); // the line first: it comes in, travels, and when the app has arrived it runs on until the ring is whole. Only then do the cities wake
        const go = orbTo === 2, whole = !go || full > .97 || orb < .02; full = cl(full + (go ? rdt / 1.5 : -rdt / .8)); beat += rdt; head -= rdt * 2 * Math.PI / 3.1 * (1 - .6 * sm(full));
        orb = cl(orb + (orbTo === 1 ? rdt / 1.3 : go ? (fall > .12 ? -rdt / 3.4 : 0) : -rdt / .9));
        if (!pTo[2] || whole) pw += cl(pTo[0] - pw, -rdt / pTo[1], rdt / pTo[1]); fall = cl(fall + (pTo[2] ? (whole ? rdt / 8.5 : 0) : -rdt / 1.5)); sun = sm((fall - .5) / .5);   // steady: city after city, and the sun only when the last one is lit
        }
      const dark = 1 - C.l;
      // the whole ring has to be seen: on a phone the camera steps back while it travels
      { const fit = .425 * innerWidth / lh, b = Math.max(sm(orb), fall > 0 ? 1 : 0) * dark; if (C.r > fit) C.r += (fit - C.r) * b; }
      if (fall > 0 && dark > .01) { const T = V.land[narrow ? 1 : 0], f = sm(fall) * dark; C.r = C.r * Math.pow(T.r / C.r, f); const tp = (cur.y + cur.r) + ((T.y + T.r) - (cur.y + cur.r)) * f; C.y = tp - C.r; ["x", "lat", "a", "e", "dim"].forEach((q) => (C[q] += (T[q] - C[q]) * f)); }
      const on = C.l + dark * (.56 * pw + .44 * Math.pow(pw, 9)); C.i += (.34 - C.i) * sun * dark;
      gl.uniform1f(U.uOn, on); gl.uniform1f(U.uOrb, sm(orb) * dark); gl.uniform1f(U.uHead, head); gl.uniform1f(U.uLen, Math.min(5.7, 2.6 + 1.1 * Math.sin(beat * 1.45) + 2.6 * sm(full))); gl.uniform1f(U.uFull, sm(full));
      // it always turns, slowly and one way; a chosen country brings it round to that country
      const G = word ? cur.g : 0, Q = cur.h, F = Math.max(G, Q), who = Q > G ? land : word;
      if (!reduce && !held) spin += dt * TURN * (1 - F * .97);
      let lon = C.lon + spin + turn, lat = C.lat; const wrap = (d) => ((d + 540) % 360 + 360) % 360 - 180;
      if (F > .001) { const to = Q > G ? [46, 16 + (land ? (AT[land[0]][1] - 16) * .35 : 0)] : mid(word), kk = reduce ? 1 : 1 - Math.exp(-dt * 2.2); pin[0] += (to[0] - pin[0]) * kk; pin[1] += (to[1] - pin[1]) * kk; lon += wrap(pin[1] + 4 - lon) * F; lat += (pin[0] - 14 - lat) * F * .8; }
      if (F > .9) spin = lon - C.lon;
      lon += mx * 2; view = { lat, lon };
      pa += ((spot ? 1 : 0) - pa) * (reduce ? 1 : 1 - Math.exp(-dt * 4));

      const a = (C.a + (1 - sweep) * 84 - (wake ? 0 : (1 - rise) * 14)) * D, e = (C.e - (1 - rise) * 12) * D, S = [Math.cos(a) * Math.cos(e), Math.sin(a) * Math.cos(e), Math.sin(e)];
      const cx = C.x - mx * .008, cy = C.y + my * .006 - (wake ? 0 : (1 - rise) * .03), R = C.r * (1 + warp * .5);
      gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uPx, Math.min(cv.height, lh * 1.3));
      gl.uniform2f(U.uC, cx, cy); gl.uniform1f(U.uR, R); gl.uniform1f(U.uLat, lat * D); gl.uniform1f(U.uLon, lon * D);
      gl.uniform1f(U.uAng, a); gl.uniform3f(U.uS, ...S); gl.uniform1f(U.uInt, Math.pow(rise, 1.4) * C.i); gl.uniform1f(U.uRise, rise * (1 - dark));   // no sun in the download place: only the soft line of air
      gl.uniform1f(U.uLit, 1.25 * lit * (1 + .9 * dark * pw)); gl.uniform1f(U.uDim, day ? .13 + .62 * Math.pow(C.dim, 3) : C.dim * (reduce || wake ? 1 : Math.min(1, .6 + t))); gl.uniform1f(U.uDay, day ? 1 : 0);
      window.BJ_limb = { x: innerWidth / 2 + cx * lh, y: lh / 2 - cy * lh, r: R * lh, k: fall * dark, h: lh };
      gl.uniform1f(U.uT, reduce ? 0 : t); gl.uniform1f(U.uDrift, reduce ? 0 : t * .0009 + scrollY / innerHeight * .02); gl.uniform1f(U.uPinA, pa); gl.uniform1f(U.uNeb, day ? 0 : C.n);
      const pv = spot ? vec(spot.p[0], spot.p[1]) : [0, 0, 1]; gl.uniform3f(U.uPin, ...pv);
      // the countries
      const want = {}; if (F > .02) { if (Q > G) FRIENDS.forEach((c) => (want[c] = .20 * cl(Q * 1.6 - .6))); (who || []).forEach((c) => (want[c] = cl(F * 1.6 - .6))); }
      Object.keys({ ...glow, ...want }).forEach((c) => { glow[c] = (glow[c] || 0) + ((want[c] || 0) - (glow[c] || 0)) * (reduce ? 1 : 1 - Math.exp(-dt * 3.2)); if (glow[c] < .004) delete glow[c]; });
      mask(); gl.uniform1f(U.uFoc, Math.min(1, F * 1.2) * (who ? 1 : 0));
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // a device that struggles gets fewer pixels, never fewer moments
      if (t > 1.5 && raw < .5) { slow += raw; if (++n === 60) { if (slow / 60 > .03 && q > .5) q = Math.max(.5, q * .8); slow = n = 0; } }
    };
    // leaving for another page: hand over the very sky you are looking at, so the next page begins exactly there
    window.BJ_carry = () => { if (reduce || !cur) return; try { draw(); const w = Math.min(1280, cv.width), h = Math.round(cv.height * w / cv.width), c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.drawImage(cv, 0, 0, w, h);
      const b = window.BJ_bookNow; if (b) { const k = w / innerWidth; x.drawImage(b.cv, b.r.left * k, b.r.top * k, b.r.width * k, b.r.height * k); }
      sessionStorage.setItem("bj-sky", JSON.stringify({ at: Date.now(), w: innerWidth, h: lh, cur, spin, t: (last - born) / 1000, day: root.dataset.theme === "light", img: c.toDataURL("image/jpeg", .78) })); } catch {} };
    const sky = window.BJ_sky; if (sky) { cur = { ...V.page[0], ...sky.cur }; spin = sky.spin; born = last - Math.max(3, sky.t) * 1000; }
    document.body.prepend(cv); measure();
    if (root.classList.contains("waking")) { if (reduce || scrollY > 40) awake(); else open(); }
    if (document.body.dataset.page === "home") addEventListener("hashchange", () => { if (location.hash === "#intro") window.BJ_replay(); });
    draw(); root.classList.add("earth-on");
    if (sky) { cv.style.transition = "none"; cv.classList.add("on"); const st = document.getElementById("bj-still"), t0 = performance.now(), off = () => { if (!st) return; if ((document.querySelector('[data-mag=""]') && !window.BJ_magReady) && performance.now() - t0 < 1800) return requestAnimationFrame(off); st.remove(); }; requestAnimationFrame(() => requestAnimationFrame(off)); setTimeout(() => (cv.style.transition = ""), 60); }
    else requestAnimationFrame(() => { cv.classList.add("on"); });
    let raf = 0; const loop = (now) => { if (!window.BJ_rest) draw(now); else last = now; raf = requestAnimationFrame(loop); };
    if (reduce) { const once = () => requestAnimationFrame(() => draw()); addEventListener("scroll", once, { passive: true }); addEventListener("resize", once); new MutationObserver(once).observe(root, { attributes: true, attributeFilter: ["data-theme"] }); }
    else { raf = requestAnimationFrame(loop); document.addEventListener("visibilitychange", () => { cancelAnimationFrame(raf); if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }); }
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); cancelAnimationFrame(raf); fail(); });
  };
  const load = (n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().then(() => ok(i), () => ok(i)) : ok(i)); i.onerror = no; i.src = base + n; });
  if (!window.WebGL2RenderingContext) return fail();
  Promise.all([load("lights.jpg"), load("day.jpg"), load("clouds.jpg")]).then((t) => boot(...t)).catch(fail);
  // never keep anyone waiting in the dark: on a slow connection the page appears first and the planet follows
  setTimeout(() => { if (!root.classList.contains("earth-on")) { root.classList.add("earth-on"); root.classList.remove("waking"); } }, root.classList.contains("waking") ? 3500 : 2500);
})();
