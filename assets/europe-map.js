/* Bejustt — Europe in depth
   A dotted map of Europe lying on a tilted plane in space. Capitals glow and
   send up columns of light; arcs of light connect the countries we talk with.
   The plane tilts as you scroll and leans gently toward the pointer. */
(() => {
  const stage = document.querySelector(".map-stage");
  const D = window.BJ_MAP;
  if (!stage || !D) return;
  const canvas = stage.querySelector("canvas"), ctx = canvas.getContext("2d");
  const tip = stage.querySelector(".map-tip");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RAD = Math.PI / 180;
  const snd = () => window.BJ_snd || {};

  const N = D.dots.length / 2;
  const sx = new Float32Array(N), sy = new Float32Array(N), sz = new Float32Array(N);
  const caps = D.caps.map(([n, x, y, c]) => ({ n, x, y, c, X: 0, Y: 0, Z: 0, k: 1 }));
  // each capital lights up the dots around it, like a city seen from orbit at night
  const glow = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const x = D.dots[i * 2], y = D.dots[i * 2 + 1]; let g = 0;
    for (const c of caps) { const dx = x - c.x, dy = y - c.y, d2 = dx * dx + dy * dy, s2 = c.c ? 2.6 : 1.1; if (d2 < 30) g += (c.c ? 0.9 : 0.55) * Math.exp(-d2 / s2); }
    glow[i] = Math.min(1, g);
  }
  // ripples of light: from a tap, or now and then from a capital we talk with
  const ripples = [];
  // the journey: as you arrive, the stars of the sky drift into place and become the map
  const offX = new Float32Array(N), offY = new Float32Array(N);
  const dly = new Float32Array(N);
  for (let i = 0; i < N; i++) { const a = Math.random() * 6.2832, r = 0.5 + Math.random() * 1.3; offX[i] = Math.cos(a) * r; offY[i] = Math.sin(a) * r; dly[i] = 0; }
  const capT = caps.map(() => 0.08 + Math.random() * 0.32), capS = caps.map(() => { const a = Math.random() * 6.2832; return [Math.cos(a) * (0.55 + Math.random() * 0.5), Math.sin(a) * (0.45 + Math.random() * 0.5) - 0.25]; });
  { let cx0 = 0, cy0 = 0; for (let i = 0; i < N; i++) { cx0 += D.dots[i * 2]; cy0 += D.dots[i * 2 + 1]; } cx0 /= N; cy0 /= N; let mxd = 0;
    const dd = new Float32Array(N); for (let i = 0; i < N; i++) { dd[i] = Math.hypot(D.dots[i * 2] - cx0, D.dots[i * 2 + 1] - cy0); mxd = Math.max(mxd, dd[i]); }
    for (let i = 0; i < N; i++) { let best = 1e9, bc = 0; const x = D.dots[i * 2], y = D.dots[i * 2 + 1];
      for (let c = 0; c < caps.length; c++) { const d2 = Math.hypot(caps[c].x - x, caps[c].y - y); if (d2 < best) { best = d2; bc = c; } }
      dly[i] = Math.min(0.62, capT[bc] + 0.18 + best / mxd * 0.55) + Math.random() * 0.03; } }   // light spreads out from each city once its star has arrived
  const mover = new Uint8Array(N); for (let i = 0; i < N; i++) mover[i] = 0;   // only a few travel as stars; the rest simply light up
  const trav = new Float32Array(N);
  let gather = reduce ? 1 : 0;
  const contacts = caps.filter((c) => c.c);

  let W = 0, H = 0, dpr = 1, S = 1, F = 1, cx = 0, cy = 0, mobile = false;
  const size = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = stage.getBoundingClientRect(); W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mobile = W < 760;
    S = (mobile ? W * 1.5 : Math.min(W, H * 2.0)) / 64;
    F = Math.max(W, H) * 1.6; cx = W / 2; cy = H * 0.5;
  };

  let tilt = 55, yaw = 0, zoom = 1, mx = 0, my = 0, tmx = 0, tmy = 0;
  // the map can be enlarged: pinch, ctrl/⌘ + wheel or trackpad pinch, double-tap, or the + / − buttons; drag to move when enlarged
  let uz = 1, uzT = 1, px = 0, py = 0, pxT = 0, pyT = 0;
  let ct = 1, st = 0, cyw = 1, syw = 0;
  // map units → camera space
  const xf = (x, y, h) => {
    const Z = S * zoom * uz, X = (x - 4 - px) * Z, Y = (y + 5.5 - py) * Z;
    let y3 = Y * ct + h * S * st, z3 = Y * st - h * S * ct;
    const x3 = X * cyw - z3 * syw; z3 = X * syw + z3 * cyw;
    return [x3, y3, z3];
  };
  const toScreen = (p) => { const k = F / (F + p[2]); return [cx + p[0] * k, cy - p[1] * k, k]; };

  let hover = null, light = false;
  function draw(t) {
    light = document.documentElement.dataset.theme === "light";
    const ink = light ? "11,20,38" : "255,255,255";
    ct = Math.cos(tilt * RAD); st = Math.sin(tilt * RAD); cyw = Math.cos(yaw * RAD); syw = Math.sin(yaw * RAD);
    ctx.clearRect(0, 0, W, H);

    // dots: brightness from depth + a slow light wave
    let zmin = Infinity, zmax = -Infinity;
    for (let i = 0; i < N; i++) {
      const p = xf(D.dots[i * 2], D.dots[i * 2 + 1], 0);
      if (F + p[2] < F * 0.2) { sx[i] = -9999; sy[i] = -9999; sz[i] = p[2]; continue; }
      const k = F / (F + p[2]); sx[i] = cx + p[0] * k; sy[i] = cy - p[1] * k; sz[i] = p[2];
      if (p[2] < zmin) zmin = p[2]; if (p[2] > zmax) zmax = p[2];
    }
    const zr = zmax - zmin || 1;
    const sp = 1 - gather;
    for (let i = 0; i < N; i++) {
      const g = Math.min(1, Math.max(0, (gather - dly[i]) / Math.max(0.2, 1 - dly[i]))), q = 1 - g * g * (3 - 2 * g); trav[i] = q;
      if (q > 0.001 && mover[i] && sx[i] > -9000) { const sw = Math.sin(t / 900 + i) * 6 * q; sx[i] += offX[i] * W * 0.75 * q * q + sw; sy[i] += offY[i] * H * 0.95 * q * q; }
    }
    const T = reduce ? 0.6 : t / 1000;
    for (let r = ripples.length - 1; r >= 0; r--) if (T - ripples[r].t > 7) ripples.splice(r, 1);
    const B = 10, buckets = Array.from({ length: B }, () => []);
    for (let i = 0; i < N; i++) {
      if (sx[i] < -10 || sx[i] > W + 10 || sy[i] < -10 || sy[i] > H + 10) continue;
      const mxp = D.dots[i * 2], myp = D.dots[i * 2 + 1];
      const ex = Math.min(mxp + 26, 28 - mxp) / 9, ey = Math.min(myp + 24, 22 - myp) / 7;
      const ef = Math.min(1, Math.max(0, Math.min(ex, ey)));
      if (ef < 0.04) continue;
      const fade = ef * ef * (3 - 2 * ef);
      const near = 1 - (sz[i] - zmin) / zr;
      let boost = 0;
      for (const rp of ripples) {
        const age = T - rp.t, rad = age * 6.5, dx = mxp - rp.x, dy = myp - rp.y, dd = Math.sqrt(dx * dx + dy * dy) - rad;
        boost += Math.exp(-(dd * dd) / 3.5) * Math.max(0, 1 - age / 6.5) * rp.k;
      }
      const v = Math.min(0.999, (near * 0.5 + glow[i] * 0.55 + Math.min(1, boost) * 0.5) * fade * (mover[i] ? 1 : 1 - trav[i]) + (mover[i] ? trav[i] * 0.5 : 0));
      buckets[(v * B) | 0].push(i);
    }
    const base = S * 0.085;
    for (let b = 0; b < B; b++) {
      const v = (b + 0.5) / B, a = light ? 0.12 + v * 0.6 : 0.07 + v * 0.8;
      ctx.fillStyle = `rgba(${ink},${a.toFixed(3)})`;
      ctx.beginPath();
      for (const i of buckets[b]) {
        const r = Math.max(0.55, base * (F / (F + sz[i])) * (0.9 + v * 0.25)) * (1 + (mover[i] ? trav[i] * 1.4 : 0));
        ctx.moveTo(sx[i] + r, sy[i]); ctx.arc(sx[i], sy[i], r, 0, 6.2832);
      }
      ctx.fill();
    }


    // capitals: soft pools of light, like cities at night
    for (const c of caps) { const p = xf(c.x, c.y, 0); const q = toScreen(p); c.X = q[0]; c.Y = q[1]; c.k = q[2]; c.Z = p[2]; }
    ctx.globalCompositeOperation = light ? "source-over" : "lighter";
    // the stars of the sky, gliding in to become the capitals
    if (gather < 0.999) caps.forEach((c, ci) => {
      const g = Math.min(1, Math.max(0, (gather - capT[ci]) / 0.3)); if (g >= 1) return;
      const e = 1 - Math.pow(1 - g, 3), sx0 = cx + capS[ci][0] * W, sy0 = cy + capS[ci][1] * H;
      const x = sx0 + (c.X - sx0) * e, y = sy0 + (c.Y - sy0) * e + Math.sin(e * Math.PI) * -30;
      const tx = sx0 + (c.X - sx0) * Math.max(0, e - 0.08), ty = sy0 + (c.Y - sy0) * Math.max(0, e - 0.08) + Math.sin(Math.max(0, e - 0.08) * Math.PI) * -30;
      ctx.globalAlpha = Math.min(1, g * 4) * 0.9;
      const tr = ctx.createLinearGradient(tx, ty, x, y); tr.addColorStop(0, `rgba(${ink},0)`); tr.addColorStop(1, `rgba(${ink},.55)`);
      ctx.strokeStyle = tr; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(x, y); ctx.stroke();
      const st = ctx.createRadialGradient(x, y, 0, x, y, 7); st.addColorStop(0, `rgba(${ink},1)`); st.addColorStop(0.3, `rgba(${ink},.35)`); st.addColorStop(1, `rgba(${ink},0)`);
      ctx.fillStyle = st; ctx.beginPath(); ctx.arc(x, y, 7, 0, 6.2832); ctx.fill();
    });
    ctx.globalAlpha = 1;
    caps.forEach((c, ci) => { c.arr = Math.min(1, Math.max(0, (gather - capT[ci] - 0.28) / 0.08)); });
    for (const c of caps) {
      if (!c.arr) continue; ctx.globalAlpha = c.arr;
      if (c.k <= 0.2 || c.X < -60 || c.X > W + 60 || c.Y < -60 || c.Y > H + 60) continue;
      const breathe = reduce ? 1 : 0.88 + 0.12 * Math.sin(T * 0.9 + c.x * 0.7 + c.y);
      const R = (c.c ? 2.3 : 1.15) * S * c.k * breathe * (1 + (1 - c.arr) * 1.5);   // a small bloom as the star lands
      ctx.save(); ctx.translate(c.X, c.Y); ctx.scale(1, Math.max(0.3, ct));
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, `rgba(${ink},${c.c ? 0.42 : 0.22})`); g.addColorStop(0.35, `rgba(${ink},${c.c ? 0.14 : 0.07})`); g.addColorStop(1, `rgba(${ink},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.fill(); ctx.restore();
      const core = ctx.createRadialGradient(c.X, c.Y, 0, c.X, c.Y, (c.c ? 6 : 4) * Math.min(1.4, c.k));
      core.addColorStop(0, `rgba(${ink},1)`); core.addColorStop(1, `rgba(${ink},0)`);
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(c.X, c.Y, (c.c ? 6 : 4) * Math.min(1.4, c.k) * (hover === c ? 1.6 : 1), 0, 6.2832); ctx.fill();
    }
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    if (uz > 1.7) {   // enlarged: the cities say their names
      ctx.globalAlpha = Math.min(1, (uz - 1.7) * 1.4); ctx.textAlign = "center"; ctx.font = "600 12px Inter, system-ui, sans-serif"; ctx.fillStyle = `rgba(${ink},.82)`;
      for (const c of caps) { if (c.k <= 0.2 || c.X < 0 || c.X > W || c.Y < 0 || c.Y > H) continue; ctx.fillText(c.n, c.X, c.Y - 12); }
      ctx.globalAlpha = 1;
    }
  }

  // hover / tap
  const pick = (x, y) => { let best = null, bd = 22; for (const c of caps) { const d = Math.hypot(c.X - x, c.Y - y); if (d < bd) { bd = d; best = c; } } return best; };
  const place = () => { if (hover) tip.style.transform = `translate(${hover.X}px, ${hover.Y - 14}px) translate(-50%, -100%)`; };
  const setHover = (c) => {
    if (c === hover) return; hover = c;
    if (!c) { tip.classList.remove("on"); return; }
    const iso = ISO[c.n];
    tip.innerHTML = ""; tip.append(c.n); if (iso) { const g = document.createElement("span"); g.className = "mt-go"; g.textContent = "›"; tip.append(g); }
    tip.classList.toggle("link", !!iso); tip.dataset.iso = iso || "";
    tip.classList.toggle("contact", !!c.c); place(); tip.classList.add("on"); snd().sel?.();
  };
  // countries with a profile in the Law Atlas: the name becomes a door to it
  const ISO = {};
  tip.addEventListener("click", () => { const iso = tip.dataset.iso; if (!iso) return;
    const root = document.querySelector(".nav-logo")?.getAttribute("href") || "./";
    location.href = (root === "./" ? "" : root) + "atlas/?c=" + iso + "#profiles"; });
  stage.addEventListener("pointermove", (e) => {
    if (e.target.closest(".map-tip")) return;
    const r = stage.getBoundingClientRect();
    tmx = ((e.clientX - r.left) / r.width) * 2 - 1; tmy = ((e.clientY - r.top) / r.height) * 2 - 1;
    if (e.pointerType === "mouse") setHover(pick(e.clientX - r.left, e.clientY - r.top));
  });
  stage.addEventListener("pointerleave", () => { tmx = tmy = 0; setHover(null); });
  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".map-tip")) return;
    const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    let bi = -1, bd = 1e9;
    for (let i = 0; i < N; i++) { const d = (sx[i] - x) ** 2 + (sy[i] - y) ** 2; if (d < bd) { bd = d; bi = i; } }
    if (bi >= 0 && bd < 900) { ripples.push({ x: D.dots[bi * 2], y: D.dots[bi * 2 + 1], t: performance.now() / 1000, k: 1 }); snd().sel?.(); try { navigator.vibrate?.(6); } catch {} }
    setHover(pick(x, y));
  });
  let nextAuto = 1.5;
  const autoRipple = (T) => { if (reduce || T < nextAuto || !contacts.length) return; const c = contacts[(Math.random() * contacts.length) | 0]; ripples.push({ x: c.x, y: c.y, t: T, k: 0.6 }); nextAuto = T + 6 + Math.random() * 3; };

  // loop while visible
  let raf = 0, visible = false;
  const loop = (now) => {
    const r = stage.getBoundingClientRect(), vh = innerHeight;
    const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
    const e = 1 - Math.pow(1 - p, 2);
    const gt = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.95 - r.top) / (vh * 0.75)));
    gather += (gt * gt * (3 - 2 * gt) - gather) * 0.05;
    stage.style.setProperty("--g", gather.toFixed(3));
    mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
    const idle = reduce ? 0 : Math.sin(now / 4200) * 1.2;
    tilt = (mobile ? 42 : 52) - 16 * e + my * 3 + idle;
    yaw = mx * 5 + (reduce ? 0 : Math.sin(now / 7000) * 1.5);
    zoom = 0.94 + 0.08 * e;
    { const g = gather * gather * (3 - 2 * gather); zoom *= 0.32 + 0.68 * g; tilt += (1 - g) * 22; }   // the continent comes toward you out of the depth
    uz += (uzT - uz) * 0.14; px += (pxT - px) * 0.14; py += (pyT - py) * 0.14;
    tilt = tilt / (1 + (uz - 1) * 0.5);
    autoRipple(now / 1000); draw(now); place();
    if (visible && !document.hidden) raf = requestAnimationFrame(loop);
  };
  const start = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); };

  const MAXZ = 4.5;
  const clampPan = () => { const lim = 30 * (1 - 1 / uzT); pxT = Math.max(-lim, Math.min(lim, pxT)); pyT = Math.max(-lim * 0.8, Math.min(lim * 0.8, pyT)); };
  const zoomAt = (f, x, y) => {   // keep the point under the finger roughly in place
    const nz = Math.max(1, Math.min(MAXZ, uzT * f)), Z0 = S * zoom * uzT, Z1 = S * zoom * nz;
    pxT += (x - cx) / Z0 - (x - cx) / Z1; pyT -= (y - cy) / Z0 - (y - cy) / Z1;
    uzT = nz; if (uzT <= 1.001) { pxT = pyT = 0; } clampPan(); sync();
  };
  const ui = document.createElement("div"); ui.className = "map-zoom";
  ui.innerHTML = '<button type="button" data-z="in" aria-label="Zoom in">+</button><button type="button" data-z="out" aria-label="Zoom out">−</button><button type="button" data-z="reset" aria-label="Reset" hidden>↺</button>';
  stage.appendChild(ui);
  const sync = () => { const zoomed = uzT > 1.01; stage.classList.toggle("zoomed", zoomed); stage.style.touchAction = zoomed ? "none" : "pan-y"; ui.querySelector('[data-z="reset"]').hidden = !zoomed; ui.querySelector('[data-z="out"]').disabled = !zoomed; ui.querySelector('[data-z="in"]').disabled = uzT >= MAXZ - 0.01; };
  ui.addEventListener("pointerdown", (e) => e.stopPropagation());
  ui.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; const z = b.dataset.z;
    if (z === "in") zoomAt(1.6, cx, cy); else if (z === "out") zoomAt(1 / 1.6, cx, cy); else { uzT = 1; pxT = pyT = 0; sync(); } snd().tap?.(); });
  stage.addEventListener("wheel", (e) => { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); const r = stage.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  stage.addEventListener("dblclick", (e) => { const r = stage.getBoundingClientRect(); if (uzT >= MAXZ - 0.01) { uzT = 1; pxT = pyT = 0; sync(); } else zoomAt(2, e.clientX - r.left, e.clientY - r.top); });
  const pts = new Map(); let pinch0 = 0, lastTap = 0, moved = false;
  stage.addEventListener("pointerdown", (e) => { if (e.target.closest(".map-tip, .map-zoom")) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = false;
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); }
    if (e.pointerType === "touch") { const now = performance.now(); if (now - lastTap < 300) { const r = stage.getBoundingClientRect(); uzT >= MAXZ - 0.01 ? (uzT = 1, pxT = pyT = 0, sync()) : zoomAt(2, e.clientX - r.left, e.clientY - r.top); lastTap = 0; } else lastTap = now; }
    if (uzT > 1.01) stage.setPointerCapture?.(e.pointerId); });
  stage.addEventListener("pointermove", (e) => { const o = pts.get(e.pointerId); if (!o) return; const r = stage.getBoundingClientRect();
    if (pts.size === 2) { pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); const [a, b] = [...pts.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch0) zoomAt(d / pinch0, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); pinch0 = d; return; }
    if (uzT > 1.01) { const Z = S * zoom * uzT; pxT -= (e.clientX - o.x) / Z; pyT += (e.clientY - o.y) / Z; clampPan(); moved = true; stage.classList.add("panning"); }
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); });
  const up = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch0 = 0; stage.classList.remove("panning"); };
  stage.addEventListener("pointerup", up); stage.addEventListener("pointercancel", up);
  stage.style.touchAction = "pan-y"; sync();
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) start(); }, { rootMargin: "120px" }).observe(stage);
  document.addEventListener("visibilitychange", () => { if (!document.hidden && visible) start(); });
  addEventListener("resize", () => { size(); draw(performance.now()); });
  size(); draw(performance.now());
})();
