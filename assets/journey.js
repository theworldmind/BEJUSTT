/* Bejustt — the journey: velvet scrolling, headlines that rise line by line,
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

  /* ---------- 2. Headlines rise line by line, from behind an unseen edge. Nothing scatters, nothing blurs. ---------- */
  const lines = (h) => {
    if (h.querySelector(".rw")) return;
    const walk = (node) => [...node.childNodes].forEach((nd) => {
      if (nd.nodeType === 1) { if (nd.tagName !== "BR") walk(nd); return; }
      if (nd.nodeType !== 3 || !nd.textContent.trim()) return;
      const f = document.createDocumentFragment();
      nd.textContent.split(/(\s+)/).forEach((w) => { if (!w) return; if (/^\s+$/.test(w)) { f.append(w); return; }
        const o = document.createElement("span"), i = document.createElement("span"); o.className = "rw"; i.textContent = w; o.append(i); f.append(o); });
      nd.replaceWith(f);
    });
    walk(h); h.classList.add("rise");
    let top = null, n = -1; h.querySelectorAll(".rw").forEach((w) => { const y = w.offsetTop; if (top === null || Math.abs(y - top) > 6) { top = y; n++; } w.firstChild.style.transitionDelay = n * 110 + "ms"; });
  };
  const heads = [...document.querySelectorAll("main .h-big, main .h-mid:not(.hero-title)")].filter((h) => !h.closest(".curve"));
  const hio = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { hio.unobserve(e.target); e.target.classList.add("rise-in"); } }), { threshold: 0.2, rootMargin: "0px 0px -8% 0px" });
  heads.forEach((h) => {
    if (h.getBoundingClientRect().top < innerHeight * 0.92) return;              // already on screen when the page opens: it simply stays
    lines(h); hio.observe(h);
    new MutationObserver(() => { if (!h.querySelector(".rw") && !h.classList.contains("rise-in")) lines(h); }).observe(h, { childList: true });
  });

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
    const book = a.closest('[data-mag="closed"]') || /\/magazine\/(index\.html)?$/.test(u.pathname) ? window.BJ_book?.() : null;      // the issue on the home page becomes the issue on its own page
    if (book) { window.BJ_bookNow = book; document.body.classList.add("with-book"); }
    document.body.classList.add("flying");
    setTimeout(() => { if (book) { const b = window.BJ_book?.(); if (b) { window.BJ_bookNow = b; try { sessionStorage.setItem("bj-book", JSON.stringify(b.s)); } catch {} } } window.BJ_carry?.(); location.href = u.href; }, 380);
  }, true);
  addEventListener("pageshow", (e) => { if (e.persisted) document.body.classList.remove("flying", "with-book"); });
  try { if (sessionStorage.getItem("bj-flight")) { sessionStorage.removeItem("bj-flight"); root.classList.add("arrive"); setTimeout(() => root.classList.remove("arrive"), 1400); } } catch {}
})();
