/* Bejustt — the journey: velvet scrolling, sections that come out of the depth and recede behind you,
   and pages that open into one another like one continuous flight. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches && !matchMedia("(pointer: coarse)").matches;
  const root = document.documentElement;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  if (reduce) return;

  /* ---------- 1. Velvet scrolling (mouse wheel and touchpad; touch screens keep their own native glide) ---------- */
  if (fine) {
    let y = scrollY, goal = scrollY, raf = 0, last = 0, own = false;
    const maxY = () => Math.max(0, root.scrollHeight - innerHeight);
    // a wheel inside something that scrolls by itself (a menu, a list, a map that zooms) belongs to that thing
    const ownScroller = (el, dy) => {
      for (; el && el !== document.body && el !== root; el = el.parentElement) {
        if (el.matches?.("iframe, [data-wheel], .sheet, .menu-sheet, .drum")) return true;
        const cs = getComputedStyle(el);
        if (/(auto|scroll)/.test(cs.overflowY) && el.scrollHeight > el.clientHeight + 1) {
          if ((dy < 0 && el.scrollTop > 0) || (dy > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true;
        }
      }
      return false;
    };
    const step = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      y += (goal - y) * (1 - Math.exp(-dt * 10));
      if (Math.abs(goal - y) < 0.4) y = goal;
      own = true; scrollTo(0, y);
      raf = y !== goal ? requestAnimationFrame(step) : 0;
    };
    addEventListener("wheel", (e) => {
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || root.classList.contains("menu-open") || document.body.style.overflow === "hidden") return;
      if (ownScroller(e.target, e.deltaY)) return;
      const k = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? innerHeight : 1;
      if (!raf) { y = scrollY; goal = scrollY; last = performance.now(); }
      goal = clamp(goal + e.deltaY * k, 0, maxY());
      e.preventDefault();
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: false });
    // keys, the scrollbar or a link moved the page: follow it, do not fight it
    addEventListener("scroll", () => { if (own) { own = false; return; } if (raf) { cancelAnimationFrame(raf); raf = 0; } y = goal = scrollY; }, { passive: true });
  }

  /* ---------- 2. Sections recede behind you as you pass them ---------- */
  const sel = "main > section:not(.manifesto):not(.write-deep):not(.hero) > .wrap, main > section.hero > .wrap";
  let items = [], ticking = false;
  const collect = () => { items = [...document.querySelectorAll(sel)].filter((w) => !w.querySelector(".m-sticky, .wd-sticky")); };
  const update = () => {
    ticking = false; const vh = innerHeight;
    for (const w of items) {
      const r = w.parentElement.getBoundingClientRect();
      if (r.bottom < -40 || r.top > vh) continue;
      // it starts to recede when its end passes the upper half of the screen
      const ex = clamp(1 - r.bottom / (vh * 0.5)), e = ex * ex * (3 - 2 * ex);
      if (e <= 0.001) { if (w._e) { w.style.transform = ""; w.style.opacity = ""; w._e = 0; } continue; }
      w._e = e;
      w.style.transform = `translate3d(0, ${(-e * 40).toFixed(1)}px, 0) scale(${(1 - e * 0.08).toFixed(4)})`;
      w.style.opacity = (1 - e * 0.85).toFixed(3);
    }
  };
  const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
  const boot = () => { collect(); items.forEach((w) => (w.style.transformOrigin = "50% 0%")); update(); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
  addEventListener("scroll", kick, { passive: true }); addEventListener("resize", kick);

  /* headlines arrive out of the sky: their words drift in from the depth, gather, and glow */
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hr = (n) => { const x = Math.sin(n * 91.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
  const scatter = (h) => {
    if (RM || h.querySelector(".fw")) return;
    const nodes = [...h.childNodes]; h.textContent = "";
    nodes.forEach((nd) => {
      if (nd.nodeType !== 3) { h.appendChild(nd); return; }
      nd.textContent.split(/(\s+)/).forEach((w) => {
        if (!w) return;
        if (/^\s+$/.test(w)) { h.appendChild(document.createTextNode(w)); return; }
        const sp = document.createElement("span"); sp.className = "fw"; sp.textContent = w; h.appendChild(sp);
      });
    });
    h.querySelectorAll(".fw").forEach((w, k) => {
      const q = k * 5.13 + h.textContent.length;
      w.style.setProperty("--fx", ((hr(q) * 2 - 1) * 90).toFixed(0) + "px");
      w.style.setProperty("--fy", ((hr(q + 1) * 2 - 1) * 60).toFixed(0) + "px");
      w.style.setProperty("--fz", (-200 - hr(q + 2) * 700).toFixed(0) + "px");
      w.style.setProperty("--fr", ((hr(q + 3) * 2 - 1) * 16).toFixed(1) + "deg");
      w.style.transitionDelay = (k * 70) + "ms";
    });
    h.classList.add("fws");
  };
  const heads = [...document.querySelectorAll("main .h-big, main .h-mid:not(.hero-title)")].filter((h) => !h.closest(".write-deep .wf-sky"));
  heads.forEach((h) => {
    const r = h.getBoundingClientRect();
    if (r.top < innerHeight * 0.92) return;              // already on screen when the page opens: it simply stays
    scatter(h);
    // a language change rewrites the headline: scatter it again if it has not arrived yet
    new MutationObserver(() => { if (!h.classList.contains("fws-in")) scatter(h); }).observe(h, { childList: true });
  });
  const hio = new IntersectionObserver((es) => es.forEach((e) => { if (!e.isIntersecting) return; const el = e.target; hio.unobserve(el);
    const go = () => {
      // a headline that is still making its own entrance finishes it first; then it glows (the two never fight over it)
      if (el.classList.contains("enter")) { el.classList.remove("enter"); el.style.animation = "none"; void el.offsetWidth; el.style.animation = ""; }
      el.classList.add("fws-in", "hl");
      setTimeout(() => { el.classList.remove("hl"); el.classList.add("hl-done"); el.querySelectorAll(".fw").forEach((w) => (w.style.willChange = "auto")); }, 2700);
    };
    const later = (fn) => el.classList.contains("reveal") ? setTimeout(fn, 160) : fn();
    if (el.classList.contains("enter") && getComputedStyle(el).animationName !== "none") {
      let done = false; const fin = () => { if (done) return; done = true; later(go); };
      el.addEventListener("animationend", fin, { once: true }); setTimeout(fin, 4500);
    } else later(go); }), { threshold: 0.35 });
  heads.forEach((el) => hio.observe(el));

  /* the finale lights up when you reach it */
  const fin = document.querySelector(".finale");
  if (fin) new IntersectionObserver(([e]) => { if (e.isIntersecting) fin.classList.add("in"); }, { threshold: 0.3 }).observe(fin);

  /* ---------- 3. Pages open into one another: a short flight forward, then the next page is born from the light ---------- */
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || a.target || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.defaultPrevented || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.search === location.search) || /\.(png|jpe?g|pdf|zip|webmanifest)$/i.test(u.pathname)) return;
    e.preventDefault();
    try { sessionStorage.setItem("bj-flight", "1"); } catch {} window.BJ_keepGlow?.();
    window.BJ_warp?.(); document.body.classList.add("flying");
    setTimeout(() => (location.href = u.href), 430);
  }, true);
  addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("flying"); });
  try { if (sessionStorage.getItem("bj-flight")) { sessionStorage.removeItem("bj-flight"); root.classList.add("arrive"); setTimeout(() => root.classList.remove("arrive"), 1400); } } catch {}
})();
