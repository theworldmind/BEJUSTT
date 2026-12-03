/* Bejustt — drawings made of light.
   <canvas class="lumen" data-ic="scale"></canvas> becomes the symbol drawn as a ribbon of light:
   a wide indigo glow, a softer blue glow and a bright core, at the screen's real resolution. */
(() => {
  const P = {
    scale: "M12 3.5v17M7.5 20.5h9M5 7.5c2.3-1 4.6-1.5 7-1.5s4.7.5 7 1.5M5 7.5L2.4 13.6c.9 1.6 4.3 1.6 5.2 0zM19 7.5l-2.6 6.1c.9 1.6 4.3 1.6 5.2 0z",
    book: "M3.5 5.5c2.9-.8 5.8-.5 8.5 1.3 2.7-1.8 5.6-2.1 8.5-1.3v13c-2.9-.8-5.8-.5-8.5 1.3-2.7-1.8-5.6-2.1-8.5-1.3zM12 6.8v13",
    mic: "M12 3.2c1.7 0 3 1.3 3 3v5.6c0 1.7-1.3 3-3 3s-3-1.3-3-3V6.2c0-1.7 1.3-3 3-3zM18.6 11.2c-.2 3.6-3 6.3-6.6 6.3s-6.4-2.7-6.6-6.3M12 17.5v3.3",
    pen: "M4.5 19.5c1.4-.2 2.6-.7 3.6-1.7L19 6.9c.9-.9.9-2.2 0-3-.8-.9-2.1-.9-3 0L5.1 14.8c-1 1-1.5 2.2-1.7 3.6zM14.6 5.3l3.1 3.1",
    lens: "M10.6 17.4a6.8 6.8 0 1 0 0-13.6 6.8 6.8 0 0 0 0 13.6zM15.6 15.6c1.6 1.4 3.1 2.9 4.6 4.6",
    globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3.2 11.2c5.8-1.6 11.8-1.6 17.6 0M12 3c-2.6 2.7-3.9 5.7-3.9 9s1.3 6.3 3.9 9c2.6-2.7 3.9-5.7 3.9-9S14.6 5.7 12 3z",
    cap: "M2.5 9.3c3.1-1.7 6.3-3.3 9.5-4.8 3.2 1.5 6.4 3.1 9.5 4.8-3.1 1.7-6.3 3.3-9.5 4.8-3.2-1.5-6.4-3.1-9.5-4.8zM6.3 11.3v4.4c3.6 2.4 7.8 2.4 11.4 0v-4.4M21.5 9.3v5",
    users: "M9 11.2a3.9 3.9 0 1 0 0-7.8 3.9 3.9 0 0 0 0 7.8zM2.4 20.4c.6-3.6 3.3-5.9 6.6-5.9s6 2.3 6.6 5.9M15.6 3.8c1.8.5 3 2.1 3 3.8s-1.2 3.3-3 3.8M17.8 14.8c2 .8 3.4 2.7 3.8 5.6",
    chat: "M4 6.5c0-1.4 1.1-2.5 2.5-2.5h11c1.4 0 2.5 1.1 2.5 2.5v7c0 1.4-1.1 2.5-2.5 2.5H10l-4.6 3.6c-.3.2-.7 0-.7-.4V16c-.4-.4-.7-1-.7-1.6z",
    path: "M4.5 19.5c3.8 0 4.5-3.2 6.3-6.6 1.9-3.6 3.9-5.9 8.7-6.4M16.7 3.8l2.8 2.7-2.8 2.8M4.5 19.5h.01",
    shield: "M12 3.2c2.5 1.3 5.2 2.1 8 2.4v5.6c0 4.8-3.2 8.3-8 9.6-4.8-1.3-8-4.8-8-9.6V5.6c2.8-.3 5.5-1.1 8-2.4z",
    heart: "M12 20.2s-7.6-4.6-7.6-10.2c0-2.6 2-4.5 4.4-4.5 1.4 0 2.6.7 3.2 1.8.6-1.1 1.8-1.8 3.2-1.8 2.4 0 4.4 1.9 4.4 4.5 0 5.6-7.6 10.2-7.6 10.2z",
    build: "M3 20.5h18M5 20.5v-9.3M9.7 20.5v-9.3M14.3 20.5v-9.3M19 20.5v-9.3M2.6 9.4C5.7 7.2 8.8 5.3 12 3.6c3.2 1.7 6.3 3.6 9.4 5.8z",
    phone: "M8 2.8h8c1.1 0 2 .9 2 2v14.4c0 1.1-.9 2-2 2H8c-1.1 0-2-.9-2-2V4.8c0-1.1.9-2 2-2zM11 18.2h2",
    lock: "M6.5 10.5h11c.8 0 1.5.7 1.5 1.5v7.5c0 .8-.7 1.5-1.5 1.5h-11c-.8 0-1.5-.7-1.5-1.5V12c0-.8.7-1.5 1.5-1.5zM8.3 10.5V7.7c0-2 1.7-3.7 3.7-3.7s3.7 1.7 3.7 3.7v2.8M12 14.6v2.4",
  };
  // the four-pointed Bejustt star, with curved arms
  const STAR = (c, s) => { const R = s * 0.46, k = R * 0.08; c.beginPath(); c.moveTo(0, -R); c.quadraticCurveTo(k, -k, R, 0); c.quadraticCurveTo(k, k, 0, R); c.quadraticCurveTo(-k, k, -R, 0); c.quadraticCurveTo(-k, -k, 0, -R); };
  const day = () => document.documentElement.dataset.theme === "light";
  const draw = (cv) => {
    const r = cv.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 3), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext("2d"); c.clearRect(0, 0, W, H);
    const S = Math.min(W, H), pad = S * 0.16, k = (S - pad * 2) / 24, ox = (W - S) / 2 + pad, oy = (H - S) / 2 + pad, D = day();
    const ic = cv.dataset.ic;
    // a soft halo first, as if the symbol lit the air around it
    const g = c.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, S * 0.5);
    g.addColorStop(0, D ? "rgba(90,110,255,.14)" : "rgba(110,130,255,.26)"); g.addColorStop(1, "rgba(90,110,255,0)");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (ic === "star") {
      c.save(); c.translate(W / 2, H / 2);
      if (!D) { c.globalCompositeOperation = "lighter"; c.shadowColor = "rgba(110,130,255,.9)"; c.shadowBlur = S * 0.16; STAR(c, S); c.fillStyle = "rgba(90,110,255,.55)"; c.fill(); }
      c.globalCompositeOperation = "source-over"; c.shadowColor = D ? "rgba(60,80,200,.35)" : "rgba(200,212,255,.95)"; c.shadowBlur = S * 0.05;
      STAR(c, S * 0.92); c.fillStyle = D ? "#0b1426" : "#f4f6ff"; c.fill(); c.restore(); return;
    }
    const path = new Path2D(P[ic] || P.star);
    c.save(); c.translate(ox, oy); c.scale(k, k); c.lineCap = "round"; c.lineJoin = "round";
    const pass = (lw, color, blur, glow, mode) => { c.globalCompositeOperation = mode; c.lineWidth = lw; c.strokeStyle = color; c.shadowColor = glow; c.shadowBlur = blur * k * dpr / dpr; c.stroke(path); };
    if (D) {
      pass(2.6, "rgba(80,100,240,.14)", 6, "rgba(80,100,240,.3)", "source-over");
      pass(1.3, "#16245a", 1.5, "rgba(60,80,220,.35)", "source-over");
    } else {
      pass(3.2, "rgba(70,90,255,.32)", 9, "rgba(90,110,255,.9)", "lighter");
      pass(1.8, "rgba(140,160,255,.6)", 4, "rgba(150,170,255,.9)", "lighter");
      pass(0.95, "#eef2ff", 1.2, "rgba(220,228,255,1)", "source-over");
    }
    c.restore();
  };
  const all = () => document.querySelectorAll("canvas.lumen").forEach(draw);
  const ro = "ResizeObserver" in window ? new ResizeObserver((es) => es.forEach((e) => draw(e.target))) : null;
  const boot = () => { document.querySelectorAll("canvas.lumen").forEach((cv) => { cv.setAttribute("aria-hidden", "true"); ro ? ro.observe(cv) : draw(cv); }); if (!ro) addEventListener("resize", all); };
  new MutationObserver(all).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  // the giant word behind a page title always fits the screen whole: never cut letters at the edges
  const fitGiant = () => document.querySelectorAll(".giant").forEach((g) => {
    g.style.fontSize = "100px"; const w = g.scrollWidth || 1;
    const max = Math.min(360, innerWidth * 0.21 + 30), fit = (innerWidth * 0.9) / w * 100;
    g.style.fontSize = Math.max(40, Math.min(max, fit)).toFixed(1) + "px";
  });
  addEventListener("resize", fitGiant); document.addEventListener("bj:lang", () => requestAnimationFrame(fitGiant));
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitGiant); fitGiant();
  window.BJ_lumen = { draw, all, P, fitGiant };
})();
