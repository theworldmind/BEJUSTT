/* Bejustt — interactions
   Sounds are generated with Web Audio (no files), Apple clock-wheel style. */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch {} },
  };
  const t = (k) => { const L = document.documentElement.lang; return (window.BJ_I18N?.[L] || {})[k] ?? window.BJ_I18N?.en?.[k] ?? ""; };

  /* ---------- Sound engine ---------- */
  let AC = null, NOISE = null, acted = false, lastTick = 0, tickN = 0;
  const soundOn = () => store.get("bj-snd") !== "0";
  ["pointerdown", "keydown", "touchstart", "wheel"].forEach((n) =>
    addEventListener(n, () => { acted = true; }, { once: true, passive: true, capture: true }));
  const ctx = () => {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === "suspended") AC.resume?.().catch?.(() => {});
    return AC;
  };
  const haptic = (ms) => { try { navigator.vibrate?.(ms); } catch {} };
  const noise = (A) => {
    if (NOISE) return NOISE;
    const n = Math.round(A.sampleRate * 0.004);
    NOISE = A.createBuffer(1, n, A.sampleRate);
    const d = NOISE.getChannelData(0);
    for (let k = 0; k < n; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / n, 4);
    return NOISE;
  };
  function blip({ f = 2200, f2 = 0, body = 0, vol = 0.1, dur = 0.014, nz = 0.5, hp = 2500 } = {}) {
    if (!soundOn() || !acted) return;
    try {
      const A = ctx(), tt = A.currentTime, out = A.createGain();
      out.gain.value = vol; out.connect(A.destination);
      if (nz) {
        const s = A.createBufferSource(), h = A.createBiquadFilter(), g = A.createGain();
        s.buffer = noise(A); h.type = "highpass"; h.frequency.value = hp; g.gain.value = nz;
        s.connect(h).connect(g).connect(out); s.start(tt);
      }
      const o = A.createOscillator(), g = A.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(f, tt); o.frequency.exponentialRampToValueAtTime(f2 || f * 0.82, tt + dur);
      g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(1, tt + 0.0008); g.gain.exponentialRampToValueAtTime(0.0001, tt + dur);
      o.connect(g).connect(out); o.start(tt); o.stop(tt + dur + 0.01);
      if (body) {
        const b = A.createOscillator(), bg = A.createGain();
        b.type = "triangle"; b.frequency.setValueAtTime(body, tt);
        bg.gain.setValueAtTime(0.0001, tt); bg.gain.linearRampToValueAtTime(0.55, tt + 0.0006); bg.gain.exponentialRampToValueAtTime(0.0001, tt + dur * 0.7);
        b.connect(bg).connect(out); b.start(tt); b.stop(tt + dur);
      }
    } catch {}
  }
  // Picker tick: a soft, short wooden "tk" — felt more than heard, like the iOS date picker
  function tick(speed = 0) {
    const now = performance.now();
    if (now - lastTick < 28) return;
    lastTick = now; haptic(2);
    if (!soundOn() || !acted) return;
    try {
      const A = ctx(), tt = A.currentTime, out = A.createGain(), j = 1 + ((tickN++ % 4) - 1.5) * 0.006;
      out.gain.value = 0.085 * (1 - speed * 0.45); out.connect(A.destination);
      const ns = A.createBufferSource(), bp = A.createBiquadFilter(), lp = A.createBiquadFilter(), ng = A.createGain();
      ns.buffer = noise(A); bp.type = "bandpass"; bp.frequency.value = 2600 * j; bp.Q.value = 1.6; lp.type = "lowpass"; lp.frequency.value = 5200;
      ng.gain.setValueAtTime(0.0001, tt); ng.gain.linearRampToValueAtTime(0.7, tt + 0.0004); ng.gain.exponentialRampToValueAtTime(0.0001, tt + 0.006);
      ns.connect(bp).connect(lp).connect(ng).connect(out); ns.start(tt); ns.stop(tt + 0.01);
      const o = A.createOscillator(), g = A.createGain();
      o.type = "sine"; o.frequency.setValueAtTime(1150 * j, tt); o.frequency.exponentialRampToValueAtTime(980 * j, tt + 0.012);
      g.gain.setValueAtTime(0.0001, tt); g.gain.linearRampToValueAtTime(0.32, tt + 0.0006); g.gain.exponentialRampToValueAtTime(0.0001, tt + 0.014);
      o.connect(g).connect(out); o.start(tt); o.stop(tt + 0.02);
    } catch {}
  }
  const snd = {
    tap() { blip({ f: 1900, f2: 1500, body: 760, vol: 0.045, dur: 0.011, nz: 0.45, hp: 2400 }); haptic(2); },
    sel() { blip({ f: 2500, f2: 2100, body: 0, vol: 0.06, dur: 0.01, nz: 0.4, hp: 3500 }); haptic(4); },
    on() { blip({ f: 1650, f2: 1500, body: 820, vol: 0.09, dur: 0.022, nz: 0.35, hp: 2200 }); haptic(5); },
    off() { blip({ f: 1150, f2: 1000, body: 600, vol: 0.08, dur: 0.022, nz: 0.3, hp: 1800 }); haptic(5); },
    open() { blip({ f: 1400, f2: 1250, body: 640, vol: 0.06, dur: 0.018, nz: 0.35, hp: 2000 }); haptic(4); },
    ok() { blip({ f: 1320, f2: 1300, vol: 0.07, dur: 0.07, nz: 0 }); setTimeout(() => blip({ f: 1980, f2: 1960, vol: 0.06, dur: 0.11, nz: 0 }), 85); haptic(8); },
    drop() { blip({ f: 520, f2: 380, body: 260, vol: 0.12, dur: 0.06, nz: 0.4, hp: 1200 }); haptic(8); },
  };
  addEventListener("touchstart", () => { try { ctx(); } catch {} }, { once: true, passive: true });
  window.BJ_snd = snd; window.BJ_tick = tick;
  document.addEventListener("click", (e) => { if (e.target.closest(".btn, .nav-links a, .nav-logo, .footer nav a, .a-back")) snd.tap(); });

  /* ---------- Sections far off screen rest: their looping animations pause until you come near ---------- */
  if ("IntersectionObserver" in window) {
    const rest = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("at-rest", !e.isIntersecting)), { rootMargin: "300px 0px" });
    document.addEventListener("DOMContentLoaded", () => $$("main > section, main > div, .footer").forEach((el) => rest.observe(el)));
    if (document.readyState !== "loading") $$("main > section, main > div, .footer").forEach((el) => rest.observe(el));
  }

  /* ---------- One scroll pass per frame for everything that listens ---------- */
  const scrollFns = []; let sQueued = false;
  addEventListener("scroll", () => { if (sQueued) return; sQueued = true; requestAnimationFrame(() => { sQueued = false; for (const f of scrollFns) f(); }); }, { passive: true });
  const onS = (f) => scrollFns.push(f);

  /* ---------- Language (applied before anything renders text-dependent) ---------- */
  let lang = window.BJ_setLang ? BJ_setLang(BJ_initialLang(), { silent: true }) : "en";

  /* ---------- Intro moment (once per visit) ---------- */
  const intro = $(".intro");
  if (intro) {
    let seen = false; try { seen = sessionStorage.getItem("bj-intro") === "1"; sessionStorage.setItem("bj-intro", "1"); } catch {}
    if (seen || reduce) intro.remove(); else setTimeout(() => intro.remove(), 2200);
  }

  /* ---------- Wheel engine: a real 3D drum with its own physics (iOS picker) ----------
     Position is a float index. Drag, flick, wheel or keys move it; a spring settles it on an item.
     Every item boundary that crosses the lens fires exactly one tick, so sound and motion stay in sync. */
  function makeWheel(wheel, { itemH, onChange, onSettle, ticks = true }) {
    const ul = $("ul", wheel);
    let items = $$("li", wheel), pos = 0, vel = 0, target = null, cur = -1, user = false, raf = 0, drag = null, moved = 0, lastTickIdx = null;
    const STEP = 19, R = () => itemH / (STEP * Math.PI / 180); // drum radius from item height
    wheel.classList.add("drum");
    const n = () => items.length;
    const lim = (p) => clamp(p, -0.45, n() - 0.55);
    const render = () => {
      const r = R();
      for (let i = 0; i < items.length; i++) {
        const li = items[i], d = i - pos, ad = Math.abs(d);
        if (ad > 4.6) { if (li._v !== 0) { li.style.visibility = "hidden"; li._v = 0; } continue; }
        if (li._v !== 1) { li.style.visibility = ""; li._v = 1; }
        const ang = clamp(d * STEP, -88, 88) * Math.PI / 180;
        const y = Math.sin(ang) * r, z = (Math.cos(ang) - 1) * r;
        li.style.transform = `translate3d(0, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${(-ang * 180 / Math.PI).toFixed(2)}deg)`;
        li.style.opacity = clamp(1 - ad * 0.24, 0.06, 1).toFixed(3);
      }
      const i = clamp(Math.round(pos), 0, n() - 1);
      if (i !== cur) {
        items[cur]?.classList.remove("on"); items[cur]?.setAttribute("aria-selected", "false");
        items[i].classList.add("on"); items[i].setAttribute("aria-selected", "true");
        cur = i; onChange?.(i, user);
      }
      // one tick per boundary crossed at the lens
      const ti = Math.round(pos);
      if (lastTickIdx !== null && ti !== lastTickIdx && user && ticks && ti >= 0 && ti < n()) tick(Math.min(1, Math.abs(vel) * 6));
      lastTickIdx = ti;
    };
    const loop = () => {
      raf = 0;
      if (!drag) {
        if (target === null && Math.abs(vel) > 0.002) { pos += vel; vel *= 0.93; if (pos < -0.45 || pos > n() - 0.55) vel *= 0.5; }
        else {
          if (target === null) target = clamp(Math.round(pos), 0, n() - 1);
          const f = (target - pos) * 0.16; vel = vel * 0.62 + f; pos += vel;
          if (Math.abs(target - pos) < 0.0015 && Math.abs(vel) < 0.0015) {
            pos = target; vel = 0; target = null; render(); onSettle?.(cur, user); return;
          }
        }
      }
      render(); raf = requestAnimationFrame(loop);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };
    const goTo = (i, smooth = true) => { target = clamp(i, 0, n() - 1); if (!smooth || reduce) { pos = target; vel = 0; target = null; render(); onSettle?.(cur, user); } else kick(); };
    // pointer: drag + flick (works for touch and mouse alike)
    let samples = [];
    wheel.style.touchAction = "none";
    wheel.addEventListener("pointerdown", (e) => {
      user = true; acted = true; drag = { y: e.clientY, p: pos }; moved = 0; target = null; vel = 0; samples = [[e.clientY, performance.now()]];
      wheel.setPointerCapture(e.pointerId); wheel.classList.add("grabbing"); kick();
    });
    wheel.addEventListener("pointermove", (e) => {
      if (!drag) return; const dy = e.clientY - drag.y; moved = Math.max(moved, Math.abs(dy));
      let p = drag.p - dy / itemH; if (p < -0.45) p = -0.45 + (p + 0.45) * 0.35; if (p > n() - 0.55) p = n() - 0.55 + (p - n() + 0.55) * 0.35;
      pos = p; samples.push([e.clientY, performance.now()]); if (samples.length > 6) samples.shift(); kick();
    });
    const up = (e) => {
      if (!drag) return; drag = null; wheel.classList.remove("grabbing");
      const a = samples[0], b = samples[samples.length - 1], dt = Math.max(16, b[1] - a[1]);
      vel = clamp(-((b[0] - a[0]) / itemH) / (dt / 16.7), -1.2, 1.2);
      if (moved < 4) { const li = items.find((x) => { if (x.style.visibility === "hidden") return false; const r = x.getBoundingClientRect(); return e.clientY >= r.top && e.clientY < r.bottom; });   // by place: the lens and the captured pointer hide the item itself
       vel = 0; if (li) goTo(items.indexOf(li)); else goTo(Math.round(pos)); return; }
      // aim the flick at the item where it would come to rest, so the spring takes over smoothly
      const rest = pos + vel / (1 - 0.93); target = Math.abs(vel) < 0.05 ? clamp(Math.round(pos), 0, n() - 1) : null;
      if (target === null && (rest < 0 || rest > n() - 1)) target = clamp(Math.round(rest), 0, n() - 1);
      kick();
    };
    wheel.addEventListener("pointerup", up); wheel.addEventListener("pointercancel", up);
    let wheelT = 0;
    wheel.addEventListener("wheel", (e) => {
      e.preventDefault(); user = true; acted = true; target = null;
      pos = lim(pos + e.deltaY / (itemH * 2.2)); vel = 0; kick();
      clearTimeout(wheelT); wheelT = setTimeout(() => goTo(Math.round(pos)), 90);
    }, { passive: false });
    wheel.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); user = true; goTo(Math.min(cur + 1, n() - 1)); }
      if (e.key === "ArrowUp") { e.preventDefault(); user = true; goTo(Math.max(cur - 1, 0)); }
    });
    render();
    return {
      set(i, smooth = false) { user = false; goTo(i, smooth); },
      refresh() { items = $$("li", wheel); render(); },
      get index() { return cur; },
    };
  }

  // Justice wheel
  const jw = $(".jwheel");
  if (jw) {
    $$(".l", jw).forEach((l) => (l.textContent = l.textContent.toLocaleUpperCase(l.closest("li").lang || "en")));
    const w = makeWheel(jw, { itemH: 72, onChange: (i) => document.dispatchEvent(new CustomEvent("bj:word", { detail: i })) });
    // the wheel, and the planet with it, opens on the word for justice in the visitor's own language
    const mine = { nl: 0, pl: 1, ro: 2, uk: 3, tr: 4, en: 5, fr: 5, it: 6, es: 7, de: 8 }[lang];
    const start = mine ?? $$("li", jw).findIndex((li) => li.dataset.start !== undefined);
    w.set(start < 0 ? 0 : start);
  }

  /* ---------- The countries we talk with: one after another they light up on the planet; touch one to stay with it ---------- */
  const lands = $$("[data-land]");
  if (lands.length) {
    const box = lands[0].parentElement; let at = -1, held = false, timer = 0;
    const names = () => { let dn = null; try { dn = new Intl.DisplayNames([document.documentElement.lang || "en"], { type: "region" }); } catch {} if (dn) lands.forEach((b) => (b.textContent = dn.of(b.dataset.land))); };
    names(); document.addEventListener("bj:lang", names);
    const show = (i) => { at = i; lands.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", String(k === i)); }); document.dispatchEvent(new CustomEvent("bj:land", { detail: lands[i].dataset.land })); };
    lands.forEach((b, i) => { b.addEventListener("click", () => { held = true; show(i); snd.sel?.(); }); if (fine) b.addEventListener("pointerenter", () => { held = true; show(i); }); });
    if (fine) box.addEventListener("pointerleave", () => { held = false; });
    new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) { if (at < 0) show(0); if (!reduce) timer = setInterval(() => { if (!held) show((at + 1) % lands.length); }, 2600); } }, { threshold: 0.2 }).observe(box);
  }

  /* ---------- Language wheel sheet ---------- */
  const sheet = $(".lang-sheet"), scrim = $(".lang-scrim"), lbtn = $(".lang-btn"), lw = $(".lwheel");
  if (sheet && lbtn && lw && window.BJ_LANGS) {
    $("ul", lw).innerHTML = BJ_LANGS.map((l) =>
      `<li role="option" lang="${l.code}" data-code="${l.code}"><span class="w">${l.name}</span><span class="l">${l.code.toUpperCase()}</span></li>`).join("");
    const codes = BJ_LANGS.map((l) => l.code);
    const label = () => { $(".lang-code", lbtn).textContent = lang.toUpperCase(); };
    label();
    const apply = (code) => {
      if (code === lang) return;
      lang = code; label();
      document.body.classList.add("lang-switching");
      setTimeout(() => { BJ_setLang(code); requestAnimationFrame(() => document.body.classList.remove("lang-switching")); }, reduce ? 0 : 240);
    };
    const wheel = makeWheel(lw, { itemH: 46, onSettle: (i, user) => { if (user && isOpen()) { snd.sel(); apply(codes[i]); } } });
    const isOpen = () => document.body.classList.contains("lang-open");
    const open = () => {
      $(".nav")?.classList.remove("open");
      document.body.classList.add("lang-open"); lbtn.setAttribute("aria-expanded", "true"); snd.open();
      requestAnimationFrame(() => { wheel.set(codes.indexOf(lang)); lw.focus({ preventScroll: true }); });
    };
    const close = () => {
      if (!isOpen()) return;
      apply(codes[wheel.index]);
      document.body.classList.remove("lang-open"); lbtn.setAttribute("aria-expanded", "false");
    };
    lbtn.addEventListener("click", () => (isOpen() ? close() : open()));
    scrim.addEventListener("click", close);
    $(".lang-done", sheet).addEventListener("click", () => { snd.tap(); close(); lbtn.focus({ preventScroll: true }); });
    addEventListener("keydown", (e) => {
      if (!isOpen()) return;
      if (e.key === "Escape" || e.key === "Enter") { e.preventDefault(); close(); lbtn.focus({ preventScroll: true }); }
    });
    document.addEventListener("click", (e) => { if (isOpen() && !e.target.closest(".lang-sheet, .lang-btn")) close(); });
    // Swipe the sheet down to close (mobile)
    let sy = null;
    $(".grabber", sheet).parentElement.addEventListener("touchstart", (e) => { if (e.target.closest(".lwheel")) return; sy = e.touches[0].clientY; }, { passive: true });
    sheet.addEventListener("touchmove", (e) => { if (sy !== null && e.touches[0].clientY - sy > 60) { sy = null; close(); } }, { passive: true });
    sheet.addEventListener("touchend", () => (sy = null));
    document.addEventListener("bj:lang", (e) => { lang = e.detail; label(); });
  }

  /* ---------- Appearance (Dark / Light / Auto) ---------- */
  const seg = $(".seg");
  if (seg) {
    const btns = $$("button", seg), thumb = $(".seg-thumb", seg), mq = matchMedia("(prefers-color-scheme: light)");
    const resolve = (m) => (m === "auto" ? (mq.matches ? "light" : "dark") : m);
    const sync = () => {
      const m = store.get("bj-theme") || "dark";
      btns.forEach((b) => b.setAttribute("aria-checked", b.dataset.themeSet === m ? "true" : "false"));
      const on = btns.find((b) => b.dataset.themeSet === m) || btns[0];
      thumb.style.setProperty("--w", on.offsetWidth + "px"); thumb.style.setProperty("--x", on.offsetLeft - 3 + "px");
      document.documentElement.dataset.theme = resolve(m);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", resolve(m) === "light" ? "#f4f6fb" : "#050a16");
    };
    btns.forEach((b) => b.addEventListener("click", () => { store.set("bj-theme", b.dataset.themeSet); acted = true; snd.sel(); sync(); }));
    mq.addEventListener?.("change", sync);
    document.addEventListener("bj:lang", () => requestAnimationFrame(sync));
    requestAnimationFrame(sync);
  }

  /* ---------- Sound switch ---------- */
  $$(".switch").forEach((sw) => {
    const sync = () => sw.setAttribute("aria-checked", soundOn() ? "true" : "false");
    sync();
    sw.setAttribute("aria-label", "Sounds");
    sw.addEventListener("click", () => {
      const on = !soundOn(); store.set("bj-snd", on ? "1" : "0"); sync();
      acted = true; on ? snd.on() : haptic(5);
    });
  });

  /* ---------- Navigation ---------- */
  const nav = $(".nav"), toggle = $(".nav-toggle");
  toggle?.addEventListener("click", () => {
    if (window.BJ_menu) { window.BJ_menu.toggle(); return; }
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open); snd.tap();
  });
  $$(".nav-links a").forEach((a) => a.addEventListener("click", () => nav.classList.remove("open")));
  const onScroll = () => nav?.classList.toggle("scrolled", scrollY > 10);
  onScroll(); onS(onScroll);

  /* ---------- Smooth anchor scrolling ---------- */
  const glide = (y) => {
    if (reduce) { scrollTo(0, y); return; }
    const y0 = scrollY, dy = y - y0, dur = clamp(Math.abs(dy) / 2.2, 500, 1100), t0 = performance.now();
    const io = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
    const step = (now) => { const p = clamp((now - t0) / dur); scrollTo(0, y0 + dy * io(p)); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  document.addEventListener("click", (e) => {
    const a = e.target.closest('a[href*="#"]');
    if (!a || e.defaultPrevented) return;
    const u = new URL(a.href, location.href);
    if (u.pathname !== location.pathname || !u.hash) return;
    const el = document.getElementById(decodeURIComponent(u.hash.slice(1)));
    if (!el) return;
    e.preventDefault(); history.pushState(null, "", u.hash);
    glide(el.getBoundingClientRect().top + scrollY - 70);
  });

  /* ---------- Page transitions (fallback when View Transitions are unsupported) ---------- */
  if (!reduce) {
    document.addEventListener("click", (e) => {
      const a = e.target.closest("a[href]");
      if (!a || a.target || e.metaKey || e.ctrlKey || e.shiftKey || e.defaultPrevented) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      e.preventDefault(); document.body.classList.add("leaving");
      setTimeout(() => (location.href = u.href), 200);
    });
    addEventListener("pageshow", () => document.body.classList.remove("leaving"));
  }

  /* ---------- Magnetic buttons + glass spotlight (desktop) ---------- */
  if (fine && !reduce) {
    $$(".magnet").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--tx", ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + "px");
        b.style.setProperty("--ty", ((e.clientY - r.top - r.height / 2) * 0.28).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); });
    });
    $$(".spot").forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px");
    }));
  }

  /* ---------- Continuous tilt (pointer / device tilt) + scroll depth ---------- */
  const tiltEls = $$("[data-tilt]"), depthEls = $$("[data-depth]");
  if ((tiltEls.length || depthEls.length) && !reduce) {
    const live = new Set();
    const vis = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? live.add(e.target) : live.delete(e.target))), { rootMargin: "80px" });
    [...tiltEls, ...depthEls].forEach((el) => { el._t = { rx: 0, ry: 0 }; vis.observe(el); });
    let px = innerWidth / 2, py = innerHeight / 2, gx = 0, gy = 0, gyro = false;
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") { px = e.clientX; py = e.clientY; } }, { passive: true });
    const onGyro = (e) => {
      if (e.gamma == null) return; gyro = true;
      gx = clamp((e.gamma || 0) / 28, -1, 1); gy = clamp(((e.beta || 45) - 45) / 28, -1, 1);
    };
    if (!fine && "DeviceOrientationEvent" in window) {
      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        addEventListener("touchend", function ask() {
          removeEventListener("touchend", ask);
          DeviceOrientationEvent.requestPermission().then((r) => { if (r === "granted") addEventListener("deviceorientation", onGyro); }).catch(() => {});
        }, { once: true });
      } else addEventListener("deviceorientation", onGyro);
    }
    // one read pass, then one write pass (no layout ping-pong), and nothing is written unless it visibly changed
    const setv = (el, k, v) => { const c = el._v || (el._v = {}); if (c[k] !== v) { c[k] = v; el.style.setProperty(k, v); } };
    const frame = () => {
      const vh = innerHeight, list = [...live], rects = list.map((el) => el.getBoundingClientRect()), tt = performance.now() / 1000;
      list.forEach((el, i) => {
        const r = rects[i], cxE = r.left + r.width / 2, cyE = r.top + r.height / 2;
        if (el.dataset.tilt) {
          const max = parseFloat(el.dataset.tilt) || 6;
          let nx, ny;
          if (el._touch) { nx = clamp((el._touch[0] - cxE) / (r.width * 0.5), -1, 1); ny = clamp((el._touch[1] - cyE) / (r.height * 0.5), -1, 1); }
          else if (fine) { nx = clamp((px - cxE) / (innerWidth * 0.5), -1, 1); ny = clamp((py - cyE) / (vh * 0.5), -1, 1); }
          else if (gyro) { nx = gx; ny = gy; }
          else { nx = Math.sin(tt * 0.5 + cyE * 0.01) * 0.35; ny = Math.cos(tt * 0.4) * 0.25; }
          const st = el._t, k = el._touch ? 0.22 : 0.08, mm = el._touch ? max * 1.4 : max;
          st.ry += (nx * mm - st.ry) * k; st.rx += (-ny * mm - st.rx) * k;
          const q = (x, st2) => (Math.round(x / st2) * st2).toFixed(2);
          setv(el, "--ry", q(st.ry, 0.05) + "deg"); setv(el, "--rx", q(st.rx, 0.05) + "deg");
          // inner layers drift with the tilt: written straight onto the few layers that move,
          // so the rest of the card is never restyled
          const kids = el._kids || (el._kids = [...el.children].map((c) => [c, c.matches(".poster-sm") ? 26 : c.matches(".art") ? 20 : c.matches(".t-icon, .chip, .plat-ic, .t-btn") ? 15 : c.matches("h3, p, ol") ? 7 : 0]).filter((k) => k[1]));
          const tx = +q(st.ry / max, 0.02), ty = +q(-st.rx / max, 0.02);
          if (el._txy !== tx + "," + ty) { el._txy = tx + "," + ty; for (const [c, f] of kids) c.style.translate = `${(tx * f).toFixed(1)}px ${(ty * f).toFixed(1)}px`; }
          if (el._glare ?? (el._glare = !!el.querySelector(".p-glare"))) { setv(el, "--gx", (50 + nx * 40).toFixed(0) + "%"); setv(el, "--gy", (40 + ny * 35).toFixed(0) + "%"); }
        }
        if (el.dataset.depth) {
          const d = parseFloat(el.dataset.depth) || 0, v = `0 ${((cyE - vh / 2) * -d).toFixed(1)}px`;
          if (el._dv !== v) { el._dv = v; el.style.translate = v; }
        }
      });
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  }

  /* ---------- Endless touch: every tap presses, ripples, sounds ---------- */
  const TOUCH = ".tile:not(.still), .glass-xl, .step, .rcard, .group .row, .feat, .plat, .poster, .btn, .hero-pill, .roles span, .ice-hint";
  $$(TOUCH).forEach((el) => el.classList.add("touchable"));
  const ripple = (el, x, y) => {
    const r = el.getBoundingClientRect(), sp = document.createElement("span");
    sp.className = "ripple"; sp.style.setProperty("--x", x - r.left + "px"); sp.style.setProperty("--y", y - r.top + "px");
    sp.style.setProperty("--r", (Math.max(r.width, r.height) / 4).toFixed(0));
    const host = el.matches(".poster") ? el : el; host.appendChild(sp); setTimeout(() => sp.remove(), 950);
  };
  document.addEventListener("pointerdown", (e) => {
    const el = e.target.closest(TOUCH); if (!el) return;
    if (!el.matches(".btn, .poster")) ripple(el, e.clientX, e.clientY);
    if (e.pointerType !== "mouse") {
      el.classList.add("pressing"); el._touch = [e.clientX, e.clientY];
      if (!el.matches(".btn, .poster")) { acted = true; snd.tap(); }
    }
  }, { passive: true });
  document.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") return;
    const el = e.target.closest(TOUCH); if (el && el._touch) el._touch = [e.clientX, e.clientY];
  }, { passive: true });
  const release = () => $$(".pressing").forEach((el) => { el.classList.remove("pressing"); el._touch = null; });
  ["pointerup", "pointercancel", "touchend", "scroll"].forEach((n) => addEventListener(n, release, { passive: true }));

  /* ---------- Reveal ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Manifesto: words light up as you read ---------- */
  const st = $(".manifesto .statement");
  if (st) {
    let sp = [];
    const build = () => {
      const raw = (st.dataset.raw || st.textContent).trim();
      st.innerHTML = raw.split(/\s+/).map((w) => {
        const red = w.includes("*"); w = w.replace(/\*/g, "");
        return `<span${red ? ' class="r"' : ""}>${w}</span>`;
      }).join(" ");
      sp = $$("span", st);
    };
    const sec = st.closest(".manifesto");
    const light = () => {
      const r = sec.getBoundingClientRect(), vh = innerHeight;
      const p = reduce ? 1 : clamp(-r.top / Math.max(1, r.height - vh));
      const words = clamp(p / 0.72), n = words * sp.length;
      sp.forEach((s, i) => { const k = clamp(n - i); s.style.setProperty("--k", k.toFixed(3)); s.classList.toggle("lit", k > 0.5); });
      sec.style.setProperty("--mp", p.toFixed(3));
      sec.style.setProperty("--ms", clamp((p - 0.72) / 0.18).toFixed(3));
    };
    build(); light();
    document.addEventListener("bj:lang", () => { build(); light(); });
    onS(light);
    // "Discover Bejustt": the page falls gently into this sentence, so it is read before anything is asked. A touch or the wheel stops it at once
    document.querySelector("[data-discover]")?.addEventListener("click", (e) => {
      e.preventDefault(); const r = sec.getBoundingClientRect(), from = scrollY, to = from + r.top + (r.height - innerHeight) * .93;
      if (reduce) { scrollTo({ top: to, behavior: "instant" }); return; }
      let on = true; const t0 = performance.now(), stop = () => { on = false; }, ev = ["wheel", "touchstart", "keydown", "pointerdown"]; ev.forEach((n) => addEventListener(n, stop, { once: true, passive: true }));
      const go = (now) => { if (!on) return; const k = clamp((now - t0) / 2800), z = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; scrollTo({ top: from + (to - from) * z, behavior: "instant" }); if (k < 1) requestAnimationFrame(go); else ev.forEach((n) => removeEventListener(n, stop)); };
      requestAnimationFrame(go);
    });
  }

  /* ---------- Ice crackle (shared) ---------- */
  let lastCrack = 0;
  const crackle = (k = 1) => {
    const now = performance.now(); if (now - lastCrack < 70) return; lastCrack = now; haptic(3);
    if (!soundOn() || !acted) return;
    try {
      const A = ctx(), t = A.currentTime, n = Math.round(A.sampleRate * 0.035), buf = A.createBuffer(1, n, A.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = (Math.random() < 0.07 ? (Math.random() * 2 - 1) : (Math.random() * 2 - 1) * 0.12) * Math.pow(1 - i / n, 3);
      const src = A.createBufferSource(), hp = A.createBiquadFilter(), g = A.createGain();
      src.buffer = buf; hp.type = "highpass"; hp.frequency.value = 3200 + Math.random() * 2600; g.gain.value = 0.05 * k;
      src.connect(hp).connect(g).connect(A.destination); src.start(t);
    } catch {}
  };

  /* ---------- The oneside curve: every process on this site travels y = -1/x ----------
     A small light starts far out, where the curve is almost flat. Scrolling moves it through the steps; near the end the
     curve climbs without limit, and where it meets the light it becomes the oneside star. */
  $$("[data-curve]").forEach((sec) => {
    const cv = $("canvas.cv-line", sec), g = cv.getContext("2d"), steps = $$(".cv-step", sec), dots = $$(".cv-dot", sec), formula = $(".cv-f", sec), N = steps.length;
    const X0 = 7.2, X1 = 0.135; let W = 0, H = 0, d = 1, pts = [], at = [], pos = null, cur = -1, raf = 0, seen = false, tp = 0, lit = 0, box = null;
    const P = (x) => [box.x + (1 - (x - 0) / X0) * box.w, box.y + box.h - (1 / x) / (1 / X1) * box.h * 0.985];
    const size = () => {
      const r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W) return; d = Math.min(2, devicePixelRatio || 1); cv.width = W * d; cv.height = H * d;
      const small = W < 760, m = small ? 22 : Math.max(22, (W - 1200) / 2); box = small ? { x: m - 30, y: H * 0.56, w: W - m * 2 + 4, h: H * 0.32 } : { x: m, y: H * 0.17, w: W - m * 2 - 40, h: H * 0.68 };
      // even steps along the length of the curve itself
      const raw = []; for (let k = 0; k <= 900; k++) raw.push(P(X0 * Math.pow(X1 / X0, k / 900)));
      let L = [0]; for (let k = 1; k < raw.length; k++) L.push(L[k - 1] + Math.hypot(raw[k][0] - raw[k - 1][0], raw[k][1] - raw[k - 1][1]));
      const T = L[L.length - 1]; pts = []; let j = 0; for (let k = 0; k <= 400; k++) { const w = T * k / 400; while (j < L.length - 2 && L[j + 1] < w) j++; const u = (w - L[j]) / Math.max(1e-6, L[j + 1] - L[j]); pts.push([raw[j][0] + (raw[j + 1][0] - raw[j][0]) * u, raw[j][1] + (raw[j + 1][1] - raw[j][1]) * u]); }
      at = steps.map((_, i) => 0.07 + (1 - 0.07) * i / (N - 1));
      dots.forEach((b, i) => { const q = pts[Math.round(at[i] * 400)]; b.style.left = q[0] + "px"; b.style.top = q[1] + "px"; b.dataset.side = q[1] < box.y + box.h * 0.8 ? "l" : "b"; });
      if (formula) { const q = pts[Math.round((small ? 0.30 : 0.36) * 400)]; formula.style.left = q[0] + "px"; formula.style.top = q[1] + "px"; }
    };
    const goal = () => { const r = sec.getBoundingClientRect(); return clamp(-r.top / Math.max(1, r.height - innerHeight)); };
    const paint = (now) => {
      raf = 0; if (!W) size(); if (!W) return; const dt = clamp((now - tp) / 1000, 0, 0.05); tp = now;
      const want = reduce ? 1 : clamp(goal() * 1.10) ; pos = pos == null || reduce ? want : pos + (want - pos) * (1 - Math.exp(-dt * 6));
      // it lingers at each step and hurries between them
      const f = pos * (N - 1), i0 = Math.min(N - 2, Math.floor(f)), u = f - i0, e = u * u * (3 - 2 * u), p = at[i0] + (at[i0 + 1] - at[i0]) * e, idx = Math.round(f);
      if (idx !== cur) { if (cur >= 0) { tick(); } cur = idx; steps.forEach((x, i) => { x.classList.toggle("on", i === idx); x.classList.toggle("past", i < idx); }); dots.forEach((x, i) => { x.classList.toggle("on", i === idx); x.classList.toggle("done", i <= idx); x.setAttribute("aria-current", i === idx ? "step" : "false"); });
        window.BJ_light?.(idx === N - 1 && sec.dataset.curve === "publish"); }
      lit += ((p > 0.985 ? 1 : 0) - lit) * (reduce ? 1 : 1 - Math.exp(-dt * 4));
      const day = document.documentElement.dataset.theme === "light", ink = day ? "11,20,38" : "255,255,255", gold = day ? "52,92,190" : "235,235,238";
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = g.lineJoin = "round";
      // the axes: the curve comes ever closer and never touches them
      const ax = box.x + box.w, ay = box.y + box.h; g.lineWidth = 1;
      let gr = g.createLinearGradient(0, 0, ax, 0); gr.addColorStop(0, `rgba(${ink},0)`); gr.addColorStop(0.5, `rgba(${ink},.16)`); gr.addColorStop(1, `rgba(${ink},.22)`); g.strokeStyle = gr; g.beginPath(); g.moveTo(0, ay + 0.5); g.lineTo(Math.min(W, ax + 60), ay + 0.5); g.stroke();
      gr = g.createLinearGradient(0, box.y - 60, 0, ay + 50); gr.addColorStop(0, `rgba(${ink},0)`); gr.addColorStop(0.3, `rgba(${ink},.2)`); gr.addColorStop(1, `rgba(${ink},.08)`); g.strokeStyle = gr; g.beginPath(); g.moveTo(ax + 0.5, box.y - 60); g.lineTo(ax + 0.5, ay + 50); g.stroke();
      const run = (a, b) => { g.beginPath(); for (let k = a; k <= b; k++) k === a ? g.moveTo(...pts[k]) : g.lineTo(...pts[k]); };
      run(0, 400); g.strokeStyle = `rgba(${ink},.2)`; g.lineWidth = 1.25; g.stroke();
      const e1 = Math.max(1, Math.round(p * 400)), hd = pts[e1];
      run(0, e1); g.strokeStyle = `rgba(${gold},.16)`; g.lineWidth = 9; g.stroke(); run(0, e1); g.strokeStyle = `rgba(${ink},.95)`; g.lineWidth = 2; g.stroke();
      // the light itself
      const pulse = reduce ? 1 : 1 + 0.10 * Math.sin(now / 520), rr = (26 + lit * 70) * pulse; gr = g.createRadialGradient(hd[0], hd[1], 0, hd[0], hd[1], rr); gr.addColorStop(0, `rgba(${gold},.85)`); gr.addColorStop(0.25, `rgba(${gold},.28)`); gr.addColorStop(1, `rgba(${gold},0)`); g.fillStyle = gr; g.fillRect(hd[0] - rr, hd[1] - rr, rr * 2, rr * 2);
      g.fillStyle = day ? "#0b1426" : "#fff"; g.beginPath(); g.arc(hd[0], hd[1], 4.5 + lit * 2.5, 0, 7); g.fill(); g.globalAlpha = 1;
      if (seen && !reduce) raf = requestAnimationFrame(paint);
    };
    const wakeUp = () => { if (!raf) { tp = performance.now(); raf = requestAnimationFrame(paint); } };
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; document.documentElement.classList.toggle("in-curve", seen); if (seen) wakeUp(); else window.BJ_light?.(false); }, { rootMargin: "80px 0px" }).observe(sec);
    addEventListener("resize", () => { size(); wakeUp(); });
    dots.forEach((b, i) => b.addEventListener("click", () => { acted = true; const r = sec.getBoundingClientRect(); scrollTo({ top: scrollY + r.top + (r.height - innerHeight) * Math.min(1, i / (N - 1) / 1.10 + (i === N - 1 ? 0.05 : 0)), behavior: reduce ? "auto" : "smooth" }); }));
    size();
  });

  /* ---------- Interviews: a voice memo recording ----------
     Like the iOS Voice Memos recorder: rounded bars are born at the playhead and travel left,
     their heights following the rhythm of real speech (syllables, words, pauses). */
  const vf = $(".voice-field");
  if (vf) {
    const g = vf.getContext("2d"); let W = 0, H = 0, D = 1, vis = false, raf = 0, last = performance.now();
    const BW = 2.6, GAP = 3.4, STEP = BW + GAP, SPEED = 34;       // px per second, like the real recorder
    let bars = [], acc = 0, tt = 0, phrase = 0, word = 0, syl = 0, env = 0, t0 = performance.now();
    // speech-like amplitude: syllables inside words, words inside phrases, breaths between
    const speak = (dt) => {
      tt += dt; syl -= dt; word -= dt; phrase -= dt;
      if (phrase <= 0) phrase = 2.2 + Math.random() * 2.6;
      const inBreath = phrase < 0.45;
      if (word <= 0) word = inBreath ? 0.45 : 0.28 + Math.random() * 0.5;
      if (syl <= 0) syl = 0.11 + Math.random() * 0.09;
      const target = inBreath ? 0.02 : (0.35 + 0.65 * Math.pow(Math.sin(Math.PI * (1 - syl / 0.2)), 2)) * (word > 0.08 ? 1 : 0.15) * (0.55 + Math.random() * 0.45);
      env += (target - env) * Math.min(1, dt * 22);
      return Math.max(0.035, Math.min(1, env));
    };
    const size = () => {
      D = Math.min(devicePixelRatio || 1, 2); W = vf.clientWidth; H = vf.clientHeight; vf.width = W * D; vf.height = H * D;
      // the recording is already under way when you arrive: fill the past with speech
      const need = Math.ceil((W * 0.62) / STEP) + 2;
      if (bars.length < need) { const pre = []; for (let i = bars.length; i < need; i++) pre.push(speak(STEP / SPEED)); bars = pre.concat(bars); t0 = Math.min(t0, performance.now() - (need * STEP / SPEED) * 1000); }
    };
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const draw = (now) => {
      if (!vis) { raf = 0; return; }
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - last) / 1000); last = now; if (!W) return;
      const px = W * 0.62, mid = H * 0.5, maxH = H * 0.78;
      // new bars appear at the playhead at a steady rhythm
      acc += dt * SPEED; while (acc >= STEP) { acc -= STEP; bars.push(speak(STEP / SPEED)); }
      const n = Math.ceil(px / STEP) + 2; if (bars.length > n) bars.splice(0, bars.length - n);
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H);
      const light = document.documentElement.dataset.theme === "light", ink = light ? "11,20,38" : "255,255,255";
      // the future: a quiet dotted line to the right of the playhead
      g.fillStyle = `rgba(${ink},.22)`;
      for (let x = px + STEP; x < W - 6; x += STEP) { g.beginPath(); g.arc(x, mid, 1.1, 0, 6.283); g.fill(); }
      // the recorded past: bars sliding left, fading into the distance
      for (let i = bars.length - 1, k = 0; i >= 0; i--, k++) {
        const x = px - (k + acc / STEP) * STEP - BW; if (x < -BW) break;
        const h = Math.max(BW, bars[i] * maxH), fade = Math.min(1, x / (W * 0.28));
        g.fillStyle = `rgba(${ink},${(0.92 * fade).toFixed(3)})`; rr(x, mid - h / 2, BW, h, BW / 2); g.fill();
      }
      // the playhead
      g.fillStyle = `rgba(${ink},.95)`; g.fillRect(px - 0.75, mid - maxH / 2 - 10, 1.5, maxH + 20);
      g.beginPath(); g.arc(px, mid - maxH / 2 - 12, 3.4, 0, 6.283); g.fill(); g.beginPath(); g.arc(px, mid + maxH / 2 + 12, 3.4, 0, 6.283); g.fill();
      // time, like the recorder
      const sec = Math.floor((now - t0) / 1000), tm = `${String(Math.floor(sec / 60)).padStart(2, "0")}:${String(sec % 60).padStart(2, "0")},${String(Math.floor(((now - t0) % 1000) / 10)).padStart(2, "0")}`;
      g.font = "600 13px Inter, system-ui, sans-serif"; g.textAlign = "center"; g.fillStyle = `rgba(${ink},.55)`;
      for (let i = 0, x = 8; i < tm.length; i++) { const ch = tm[i], w = ch === ":" || ch === "," ? 5 : 8.4; g.fillText(ch, x + w / 2, 16); x += w; }  // fixed-width digits
    };
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) { last = performance.now(); raf = requestAnimationFrame(draw); } }).observe(vf);
    size(); addEventListener("resize", size);
  }

  /* ---------- Manifesto: touch a word, it answers ---------- */
  const stm = $(".manifesto .statement");
  if (stm) {
    const pop = (e) => { const w = e.target.closest("span"); if (!w || !stm.contains(w)) return; w.classList.remove("pop"); void w.offsetWidth; w.classList.add("pop"); if (e.type === "pointerdown") { acted = true; snd.tap(); } };
    stm.addEventListener("pointerdown", pop); if (fine) stm.addEventListener("pointerover", pop);
  }

  /* ---------- The oneside star: touch it and the light of the opening is born from it ---------- */
  const big = $(".os-hero");
  if (big) {
    const upd = () => { const r = big.getBoundingClientRect(); big.style.setProperty("--k", clamp(1 - Math.abs((r.top + r.height / 2) / innerHeight - 0.5) * 1.4).toFixed(3)); };
    upd(); onS(upd);
    let busy = false;
    // one soft crystalline bloom as the light is born, fading into a long, wide tail
    let verb = null;
    const bloom = () => {
      if (!soundOn() || !acted) return;
      try {
        const A = ctx(), t0 = A.currentTime + 0.01;
        if (!verb) { const len = A.sampleRate * 3.6, ir = A.createBuffer(2, len, A.sampleRate);
          for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
          verb = A.createConvolver(); verb.buffer = ir; }
        const out = A.createGain(); out.gain.value = 0.07; out.connect(A.destination);
        const lp = A.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200; lp.connect(out);
        const wet = A.createGain(); wet.gain.value = 0.55; verb.connect(wet).connect(lp);
        const dry = A.createGain(); dry.gain.value = 0.6; dry.connect(lp);
        [[293.66, .5, 0], [440, .42, .04], [587.33, .36, .08], [880, .26, .14], [1174.66, .16, .22], [1760, .09, .32]].forEach(([f, v, dl]) => {
          const o = A.createOscillator(), g = A.createGain(); o.type = "sine"; o.frequency.value = f;
          const s0 = t0 + dl; g.gain.setValueAtTime(0.0001, s0); g.gain.linearRampToValueAtTime(v, s0 + 0.18); g.gain.exponentialRampToValueAtTime(0.0001, s0 + 3.2);
          o.connect(g); g.connect(dry); g.connect(verb); o.start(s0); o.stop(s0 + 3.4);
        });
      } catch {}
    };
    // a touch on the star: everything goes dark, a light appears and becomes the icon; touch it and the opening plays again
    const bang = () => {
      if (busy) return; busy = true; acted = true; haptic(8);
      const done = () => {
        busy = false;
        const btn = $("#join .btn-accent, .join .btn-accent");
        if (btn) { btn.classList.remove("called"); void btn.offsetWidth; btn.classList.add("called"); setTimeout(() => btn.classList.remove("called"), 2200); }
      };
      if (window.BJ_openingAgain && !reduce) window.BJ_openingAgain({ onTap: () => { bloom(); haptic(14); }, onEnd: done }); else done();
    };
    big.addEventListener("click", bang);
    big.setAttribute("role", "button"); big.setAttribute("tabindex", "0"); big.setAttribute("aria-label", "oneside");
    big.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); bang(); } });
  }

  /* ---------- Hero: dive through as you scroll ---------- */
  const heroIn = $(".hero:not(.nf) > .wrap");
  const cue = $(".scroll-cue");
  if (heroIn && !reduce) {
    const dive = () => {
      const h = clamp(scrollY / innerHeight);
      heroIn.style.transform = `translateY(${(h * 60).toFixed(1)}px)`;
      heroIn.style.opacity = clamp(1 - h * 1.35).toFixed(3);
      
      if (cue) cue.style.opacity = h > 0.02 ? String(clamp(1 - h * 4)) : "";
    };
    dive(); onS(dive);
  }

  /* ---------- FAQ sounds ---------- */
  $$(".faq details").forEach((d) => d.addEventListener("toggle", () => (d.open ? snd.open() : snd.tap())));
  $$(".choice input").forEach((i) => i.addEventListener("change", () => snd.sel()));

  /* ---------- Team page: the form unfolds; his own site opens in the reader's language ---------- */
  const fold = $(".tm-fold"), opener = $(".tm-open");
  if (fold && opener) {
    const unfold = (on, go) => {
      fold.classList.toggle("open", on); fold.inert = !on; opener.setAttribute("aria-expanded", on);
      if (on && go) setTimeout(() => { $(".tm-roles", fold).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: innerWidth < 860 ? "start" : "center" }); dispatchEvent(new Event("resize")); }, reduce ? 0 : 420);
    };
    unfold(location.hash === "#apply");
    opener.addEventListener("click", () => { const on = !fold.classList.contains("open"); unfold(on, true); on ? snd.open() : snd.tap(); });
    addEventListener("hashchange", () => location.hash === "#apply" && unfold(true));
  }

  /* oneside opens on his own site, in the reader's language */
  { const mine = () => { const tr = document.documentElement.lang === "tr"; $$("[data-me]").forEach((a) => (a.href = "https://berkaytorun.nevarneyok.net.tr/" + (tr ? "tr/" : "") + (a.dataset.me ? (tr ? "projeler/#" : "projects/#") + a.dataset.me : ""))); };
    mine(); new MutationObserver(mine).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); }

  /* ---------- Application form ---------- */
  const form = $(".form");
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = new FormData(form), need = ["name", "uni", "country"];
      const bad = need.filter((k) => !String(f.get(k) || "").trim());
      need.forEach((k) => form.elements[k].classList.toggle("bad", bad.includes(k)));
      $(".form-err", form).hidden = !bad.length;
      if (bad.length) { form.elements[bad[0]].focus(); haptic([8, 40, 8]); return; }
      const msg = [
        `Hi Bejustt! I'd like to apply as ${f.get("role")}.`, "",
        `Name: ${f.get("name").trim()}`, `University: ${f.get("uni").trim()}`, `Country: ${f.get("country").trim()}`,
        String(f.get("msg") || "").trim() ? "\n" + String(f.get("msg")).trim() : "",
      ].join("\n").trim();
      try { await navigator.clipboard.writeText(msg); } catch {}
      $(".form-preview", form).textContent = msg;
      $(".form-mail", form).href = `mailto:bejustt@gmail.com?subject=${encodeURIComponent("Bejustt: " + f.get("role") + ", " + f.get("name").trim())}&body=${encodeURIComponent(msg)}`;
      $(".form-done", form).hidden = false; form.classList.add("sent"); snd.ok();
      form.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    });
    form.addEventListener("input", (e) => e.target.classList.remove("bad"));
  }

  /* ---------- Reading progress (articles) ---------- */
  const prog = $(".progress i");
  if (prog) {
    const upd = () => { const h = document.documentElement.scrollHeight - innerHeight; prog.style.setProperty("--p", h > 0 ? clamp(scrollY / h) : 0); };
    upd(); onS(upd);
  }

  const tr = (k) => { const D = window.BJ_I18N || {}, L = D[document.documentElement.lang] || D.en || {}; return L[k] || (D.en || {})[k] || ""; };
  /* ---------- Newsletter (Buttondown). Put the Buttondown username here and the form appears;
     while it is empty, nothing about the newsletter is shown anywhere. ---------- */
  const NEWSLETTER = "bejustt";
  if (NEWSLETTER) {
    $$("[data-nl]").forEach((el) => (el.hidden = false));
    $$("form.nl").forEach((form) => {
      form.hidden = false;
      const mail = $("input[type=email]", form), msg = $(".nl-msg", form), btn = $("button", form);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        if (!mail.checkValidity()) { mail.focus(); mail.reportValidity?.(); return; }
        btn.disabled = true; msg.textContent = "";
        const fd = new FormData(); fd.append("email", mail.value.trim()); fd.append("embed", "1");
        fetch(`https://buttondown.com/api/emails/embed-subscribe/${encodeURIComponent(NEWSLETTER)}`, { method: "POST", body: fd, mode: "no-cors" })
          .then(() => { form.classList.add("done"); msg.textContent = tr("nl.ok"); mail.value = ""; })
          .catch(() => { msg.textContent = tr("nl.err"); })
          .finally(() => { btn.disabled = false; });
      });
    });
  }

  /* ---------- Articles: reading time and dates in your language; share ---------- */
  const localize = () => {
    $$("[data-min]").forEach((el) => { const t = tr("a.min"); if (t) el.textContent = t.replace("{n}", el.dataset.min); });
    $$("time[data-date]").forEach((el) => { const d = new Date(el.dataset.date + "T12:00:00"); if (!isNaN(d)) el.textContent = new Intl.DateTimeFormat(document.documentElement.lang, { day: "numeric", month: "long", year: "numeric" }).format(d); });
  };
  localize(); document.addEventListener("bj:lang", localize);
  const sh = $(".a-sh"), cp = $(".a-cp");
  if (sh) {
    if (!navigator.share) sh.hidden = true;
    sh.addEventListener("click", () => navigator.share({ title: document.title, url: location.href.split("?")[0] }).catch(() => {}));
  }
  if (cp) cp.addEventListener("click", () => {
    const done = () => { const sp = $("span", cp); sp.textContent = tr("a.copied"); setTimeout(() => (sp.textContent = tr("a.copy")), 2200); };
    (navigator.clipboard ? navigator.clipboard.writeText(location.href.split("?")[0]) : Promise.reject()).then(done).catch(() => {
      const t = document.createElement("textarea"); t.value = location.href.split("?")[0]; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch {} t.remove(); });
  });

  /* ---------- Installable app: service worker + one-tap install ---------- */
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    const mf = document.querySelector('link[rel="manifest"]');
    // the installed app keeps itself current: check for a new version on open and whenever it comes back,
    // and when one is ready, swap it in quietly (only while nothing is being touched)
    addEventListener("load", () => navigator.serviceWorker.register(new URL("sw.js", mf ? mf.href : location.href), { updateViaCache: "none" }).then((reg) => {
      const check = () => reg.update().catch(() => {});
      document.addEventListener("visibilitychange", () => { if (!document.hidden) check(); });
      setInterval(check, 30 * 60 * 1000);
      if (reg.waiting) reg.waiting.postMessage("skip");
      reg.addEventListener("updatefound", () => { const w = reg.installing; w && w.addEventListener("statechange", () => { if (w.state === "installed" && navigator.serviceWorker.controller) w.postMessage("skip"); }); });
    }).catch(() => {}));
    // Pages always come fresh from the network, so a page being looked at is never reloaded. Only a page left open since an
    // older version is renewed, and only while it is out of sight and nothing has been typed into it.
    const mine = (document.querySelector('script[src*="site.js?v="]')?.src.match(/v=(\d+)/) || [])[1];
    let stale = false;
    const renew = () => { if (stale && document.hidden && ![...document.querySelectorAll("input, textarea")].some((f) => !/checkbox|radio|hidden/.test(f.type) && f.value)) { stale = false; location.reload(); } };
    navigator.serviceWorker.addEventListener("controllerchange", () => { caches.keys().then((k) => { stale = !!mine && k.some((n) => /^bejustt-\d+$/.test(n) && +n.slice(8) > +mine); renew(); }).catch(() => {}); });
    document.addEventListener("visibilitychange", renew);
  }
  let deferred = window.BJ_bip || null; const waiters = [];   // the signal may come before this file does: the head keeps it
  addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); deferred = e; document.documentElement.classList.add("can-install"); waiters.splice(0).forEach((f) => f(e)); });
  // Installing from inside Instagram (or another app's built-in browser) is impossible there, so one tap takes you
  // straight to the real browser, onto the install button: on Android into Chrome, on iPhone into Safari
  const UA = navigator.userAgent;
  const inApp = /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Line\/|TikTok|musical_ly|Snapchat|LinkedInApp|Pinterest|Twitter|; wv\)/i.test(UA);
  const isIOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1), isAndroid = /Android/.test(UA);
  const appURL = (() => { const m = document.querySelector('link[rel="manifest"]'); return new URL("app/?install=1", m ? m.href : location.href).href; })();
  const toBrowser = () => {
    if (isAndroid) { const u = new URL(appURL + "&go=1"); location.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(appURL + "&go=1&chrome=0")};end`; return true; }
    if (isIOS) { location.href = "x-safari-" + appURL; return true; }
    return false;
  };
  // Android browsers that cannot install a web app hand over to Chrome, onto the same button; if Chrome is missing, the page comes back with the steps
  const chrome = /Chrome\/\d/.test(UA) && !/SamsungBrowser|OPR\/|EdgA|Firefox|HuaweiBrowser|MiuiBrowser|YaBrowser|UCBrowser|DuckDuckGo|Vivaldi|; wv\)/i.test(UA);
  const noChrome = new URLSearchParams(location.search).get("chrome") === "0", needsChrome = isAndroid && !chrome && !noChrome;
  const handed = new URLSearchParams(location.search).get("go") === "1";
  const promptSoon = (ms) => new Promise((res) => { if (deferred) return res(deferred); waiters.push(res); setTimeout(() => res(null), ms); });
  const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  /* The download place: a dark Earth. When the download starts its lights come on city by city; when it is done the sun rises. */
  const dk = $(".dk"), dkSay = dk && $(".dk-say", dk), sheetEl = $(".ios-sheet"), onApp = !!$(".app-page"); let litAt = 0, litT = 0;
  const say = (k) => { if (!dkSay) return; if (k) { dkSay.dataset.i18n = k; dkSay.textContent = t(k); } else { delete dkSay.dataset.i18n; dkSay.textContent = ""; } };
  const light = (st) => {
    if (!dk) return; clearTimeout(litT);
        if (st === "on") { litAt = performance.now(); litT = setTimeout(async () => { if (navigator.getInstalledRelatedApps && !(await installed())) await new Promise((ok) => setTimeout(ok, 15000)); if (!dk.classList.contains("lit")) light("done"); }, 25000); dk.scrollIntoView({ block: "center", behavior: reduce ? "auto" : "smooth" }); }
    dk.classList.toggle("lighting", st === "on" || st === "wait"); dk.classList.toggle("lit", st === "done"); window.BJ_power?.(st);
    document.documentElement.classList.toggle("arriving", st === "on" || st === "wait" || st === "done"); if (st === "done") setTimeout(() => document.documentElement.classList.remove("arriving"), 24000);
    if (st === "on") say("app.installing"); else if (st === "wait") say("app.wait"); else if (st === "done") say(""); else if (st !== "half") say("");
  };
  const openIOS = () => { sheetEl.hidden = false; sheetEl.classList.toggle("ipad", /iPad/.test(UA) || navigator.maxTouchPoints > 1 && !/iPhone/.test(UA)); snd.open(); light("half"); $(".ios-close", sheetEl).focus(); };
  sheetEl?.addEventListener("click", (e) => { if (e.target === sheetEl || e.target.closest(".ios-close")) { sheetEl.hidden = true; snd.tap(); light(""); } });
  // every download button, on every page: it installs right here; where that is impossible it opens the place where it is possible
  addEventListener("click", async (e) => {   // on the window, first of all: the page transition must not take the tap
    const a = e.target.closest?.(".nav-getapp, .ms-app, .get-here"); if (!a) return;
    if (e.ctrlKey || e.metaKey || e.shiftKey || (standalone && !onApp)) return;
    e.preventDefault(); if (a.dataset.busy || standalone) return; acted = true;
    if (!deferred && (inApp || needsChrome) && toBrowser()) return;
    if (isIOS && onApp) { openIOS(); return; }
    const here = onApp || a.closest(".dk"), free = () => { delete a.dataset.busy; a.classList.remove("busy"); };
    a.dataset.busy = 1; a.classList.add("busy");
    // 1. the browser's own window, at once
    if (deferred) { free(); if (await ask()) return; }
    // 2. the newer way (Chrome and Edge on computers), which needs no waiting either
    else if (navigator.install) { try { await navigator.install(); light("on"); light("done"); return free(); } catch (x) { if (x && x.name === "AbortError") return free(); } }
    if (!here || isIOS) { free(); location.href = appURL; return; }
    // 3. the browser is not ready yet: wait for it in the dark, and go on by itself the moment it is
    if ("onbeforeinstallprompt" in window) {
      if (await installed()) { free(); light("done"); say("app.have"); return; }
      light("wait"); let ev = await promptSoon(isAndroid && !handed ? 2600 : 40000);
      // no sign of it: this is Chrome inside another app, which cannot install. Go on in Chrome itself
      if (!ev && isAndroid && !handed) { free(); light(""); if (toBrowser()) return; }
      free();
      light("");
      // asked for already: if the browser insists on a fresh touch, the next one anywhere is enough
      if (ev && !(await ask())) nextTouch();
      return;
    }
    free(); say("app.no");
  }, true);
  // opens the browser's install window; false when the browser wants a fresh tap for it
  async function ask() {
    const ev = deferred; if (!ev) return false;
    try { await ev.prompt(); } catch { return false; }
    deferred = null; const r = await ev.userChoice.catch(() => null); if (r && r.outcome === "accepted") { if (dk) light("on"); else location.href = appURL.replace("install=1", "on=1"); } return true;
  }
  // the wish was already made: the next touch anywhere opens the install window
  function nextTouch() { addEventListener("click", (c) => { if (deferred) { c.preventDefault(); c.stopImmediatePropagation(); ask(); } }, { capture: true, once: true }); }
  if (handed && onApp && !standalone) promptSoon(60000).then(async (ev) => { if (ev && !(await ask())) nextTouch(); });
  async function installed() { try { return (await navigator.getInstalledRelatedApps()).length > 0; } catch { return false; } }
  addEventListener("appinstalled", () => { if (!litAt) light("on"); light("done"); });
  // it has landed: a small tremble, a soft sound, and the page comes back
  document.addEventListener("bj:landed", () => { document.documentElement.classList.remove("arriving"); try { navigator.vibrate?.([22, 70, 34]); } catch {} snd.ok(); });
  $$(".dk-open").forEach((o) => { if (isAndroid) { const u = new URL("../?source=app", appURL); o.href = `intent://${u.host}${u.pathname}${u.search}#Intent;scheme=https;S.browser_fallback_url=${encodeURIComponent(u.href)};end`; } });
  if (onApp && !standalone && new URLSearchParams(location.search).get("on") === "1") { const w = () => (window.BJ_power ? light("on") : setTimeout(w, 200)); w(); }
  if (onApp) {
    if (standalone) { dk.classList.add("lit"); say("app.using"); const w = () => (window.BJ_power ? window.BJ_power("done") : setTimeout(w, 200)); w(); }
    else if (isIOS && !inApp && new URLSearchParams(location.search).get("install") === "1") setTimeout(openIOS, 900);
  }

  /* ---------- Join dock (Instagram) ---------- */
  const dock = $(".join-dock");
  if (dock) {
    let closed = false; try { closed = sessionStorage.getItem("bj-dock") === "0"; } catch {}
    const foot = $(".footer"); let footIn = false;
    if (foot) new IntersectionObserver(([e]) => { footIn = e.isIntersecting; upd(); }).observe(foot);
    // it also steps aside where the page already invites you (Instagram, the join section, the finale)
    let joinIn = false; const inSet = new Set();
    const jo = new IntersectionObserver((es) => { es.forEach((e) => (e.isIntersecting ? inSet.add(e.target) : inSet.delete(e.target))); joinIn = inSet.size > 0; upd(); }, { threshold: 0.12 });
    $$("#join, #download, .wd-end, .finale, #instagram").forEach((el) => jo.observe(el));
    // it never covers what you are reading: it steps aside while you scroll and returns when you pause
    let idle = true, idleT = 0;
    // on the home page nobody is asked to join before they have met us: who we are, the magazine and the countries come first
    const lands = $("#borders"), met = () => lands ? lands.getBoundingClientRect().bottom < innerHeight * .6 : scrollY > innerHeight * 1.3;
    const upd = () => dock.classList.toggle("on", idle && !closed && !footIn && !joinIn && met() && !document.body.classList.contains("lang-open"));
    onS(() => { idle = false; upd(); clearTimeout(idleT); idleT = setTimeout(() => { idle = true; upd(); }, 1400); }); upd();
    $(".jd-x", dock).addEventListener("click", () => { closed = true; try { sessionStorage.setItem("bj-dock", "0"); } catch {} upd(); snd.tap(); });
    $("a", dock).addEventListener("click", () => snd.tap());
  }

  /* ---------- Creative touches ---------- */
  // the light on the BEJUSTT logo follows your finger / pointer
  const stageL = $(".logo-stage"), sheen = $(".logo-stage .sheen");
  if (stageL && sheen && !reduce) {
    let idleT = 0;
    const follow = (e) => {
      const r = stageL.getBoundingClientRect(), rel = clamp((e.clientX - r.left) / r.width);
      sheen.style.animation = "none"; sheen.style.backgroundPosition = `${(140 - rel * 180).toFixed(1)}% 0`;
      clearTimeout(idleT); idleT = setTimeout(() => { sheen.style.animation = ""; sheen.style.backgroundPosition = ""; }, 2600);
    };
    $(".hero")?.addEventListener("pointermove", follow, { passive: true });
  }
  // a soft breath of light follows the pointer across glass panels
  let lastB = 0;
  $$(".glass-xl").forEach((p) => p.addEventListener("pointermove", (e) => {
    const now = performance.now(); if (now - lastB < 45 || reduce) return; lastB = now;
    const r = p.getBoundingClientRect(), b = document.createElement("span");
    b.className = "breath"; b.style.setProperty("--x", e.clientX - r.left + "px"); b.style.setProperty("--y", e.clientY - r.top + "px");
    p.appendChild(b); setTimeout(() => b.remove(), 1850);
  }, { passive: true }));
  // the oneside star sparkles when touched
  $$(".by-oneside img, .by-block img").forEach((img) => img.addEventListener("pointerdown", () => {
    img.classList.remove("twinkle"); void img.offsetWidth; img.classList.add("twinkle"); acted = true; snd.sel();
  }));

  /* ---------- Year ---------- */
  $$("[data-year]").forEach((el) => (el.textContent = new Date().getFullYear()));
})();
