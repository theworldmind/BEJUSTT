/* Bejustt — platform: Law Atlas (profiles, comparison, dictionary), filters, calendar, site search. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lang = () => document.documentElement.lang || "en";
  const t = (k) => (window.BJ_I18N?.[lang()] || {})[k] ?? window.BJ_I18N?.en?.[k] ?? "";
  const ROOT = (() => { const h = $(".nav-logo")?.getAttribute("href") || "./"; return h === "./" ? "" : h; })();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const region = (code) => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(code); } catch { return code; } };
  const snd = () => window.BJ_snd || {};

  /* ---------- Law Atlas data (general, stable facts; native names left untranslated) ---------- */
  const C = {
    TR: { con: 1982, deg: "4", cap: "Ankara", lng: "Türkçe", courts: ["Anayasa Mahkemesi", "Yargıtay", "Danıştay"], bar: "Avukatlık stajı" },
    FR: { con: 1958, deg: "3 + 2", cap: "Paris", lng: "Français", courts: ["Conseil constitutionnel", "Cour de cassation", "Conseil d’État"], bar: "CRFPA · École d’avocats" },
    IT: { con: 1948, deg: "5", cap: "Roma", lng: "Italiano", courts: ["Corte costituzionale", "Corte suprema di cassazione", "Consiglio di Stato"], bar: "Pratica forense · Esame di Stato" },
    ES: { con: 1978, deg: "4", cap: "Madrid", lng: "Español", courts: ["Tribunal Constitucional", "Tribunal Supremo"], bar: "Máster de Acceso · Examen de acceso" },
    DE: { con: 1949, deg: "4–5", cap: "Berlin", lng: "Deutsch", courts: ["Bundesverfassungsgericht", "Bundesgerichtshof"], bar: "Erstes Staatsexamen · Referendariat · Zweites Staatsexamen" },
    UA: { con: 1996, deg: "4", cap: "Київ", lng: "Українська", courts: ["Конституційний Суд України", "Верховний Суд"], bar: "Кваліфікаційний іспит · Стажування" },
    RO: { con: 1991, deg: "4", cap: "București", lng: "Română", courts: ["Curtea Constituțională", "Înalta Curte de Casație și Justiție"], bar: "Examen INPPA · Stagiu" },
    MD: { con: 1994, deg: "4", cap: "Chișinău", lng: "Română", courts: ["Curtea Constituțională", "Curtea Supremă de Justiție"], bar: "Examen de admitere în profesie · Stagiu" },
  };
  const ORDER = Object.keys(C);
  const FLAGLESS = (c) => `<span class="pf-iso">${c}</span>`;
  const rows = (c) => {
    const d = C[c];
    return [
      ["at.f1", esc(t("at.civil"))], ["at.f2", d.con], ["at.f3", d.courts.map(esc).join("<br>")],
      ["at.f4", esc(t("at.yrs").replace("{n}", d.deg))], ["at.f5", esc(d.bar)], ["at.f6", esc(d.lng)], ["at.f7", esc(d.cap)],
    ];
  };

  const profiles = $("#atlas-profiles");
  let openC = new URLSearchParams(location.search).get("c");
  const drawProfiles = () => {
    if (!profiles) return;
    profiles.innerHTML = ORDER.map((c) => `
      <details class="pf-prof glass" data-c="${c}"${c === openC ? " open" : ""}>
        <summary>${FLAGLESS(c)}<b>${esc(region(c))}</b><small>${esc(C[c].cap)}</small><i aria-hidden="true"></i></summary>
        <div class="ans"><dl>${rows(c).map(([k, v]) => `<div><dt>${esc(t(k))}</dt><dd>${v}</dd></div>`).join("")}</dl></div>
      </details>`).join("");
    if (openC && C[openC]) setTimeout(() => $(`.pf-prof[data-c="${openC}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }), 400);
    openC = null;
  };

  const cmp = $("#atlas-compare");
  let pair = ["TR", "DE"];
  const drawCompare = () => {
    if (!cmp) return;
    const sel = (i) => `<label class="pf-sel"><select data-i="${i}">${ORDER.map((c) => `<option value="${c}"${c === pair[i] ? " selected" : ""}>${esc(region(c))}</option>`).join("")}</select><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></label>`;
    const a = rows(pair[0]), b = rows(pair[1]);
    cmp.innerHTML = `<div class="pf-cmp-head">${sel(0)}<span class="pf-vs">⇄</span>${sel(1)}</div>
      <div class="pf-cmp">${a.map(([k, v], i) => `<div class="pf-row"><span class="pf-k">${esc(t(k))}</span><span>${v}</span><span>${b[i][1]}</span></div>`).join("")}</div>`;
    $$("select", cmp).forEach((s) => s.addEventListener("change", () => { pair[+s.dataset.i] = s.value; snd().sel?.(); drawCompare(); }));
  };

  /* ---------- Dictionary: en, tr, fr, it, es, de, uk, ro ---------- */
  const LS = ["en", "tr", "fr", "it", "es", "de", "uk", "ro"];
  const D = [
    ["Rule of law", "Hukukun üstünlüğü", "État de droit", "Stato di diritto", "Estado de derecho", "Rechtsstaatlichkeit", "Верховенство права", "Statul de drept"],
    ["Constitution", "Anayasa", "Constitution", "Costituzione", "Constitución", "Verfassung", "Конституція", "Constituție"],
    ["Human rights", "İnsan hakları", "Droits de l’homme", "Diritti umani", "Derechos humanos", "Menschenrechte", "Права людини", "Drepturile omului"],
    ["Fair trial", "Adil yargılanma hakkı", "Procès équitable", "Equo processo", "Juicio justo", "Faires Verfahren", "Справедливий суд", "Proces echitabil"],
    ["Presumption of innocence", "Masumiyet karinesi", "Présomption d’innocence", "Presunzione di innocenza", "Presunción de inocencia", "Unschuldsvermutung", "Презумпція невинуватості", "Prezumția de nevinovăție"],
    ["Separation of powers", "Kuvvetler ayrılığı", "Séparation des pouvoirs", "Separazione dei poteri", "Separación de poderes", "Gewaltenteilung", "Поділ влади", "Separația puterilor"],
    ["Legal certainty", "Hukuki güvenlik", "Sécurité juridique", "Certezza del diritto", "Seguridad jurídica", "Rechtssicherheit", "Правова визначеність", "Securitate juridică"],
    ["Proportionality", "Ölçülülük", "Proportionnalité", "Proporzionalità", "Proporcionalidad", "Verhältnismäßigkeit", "Пропорційність", "Proporționalitate"],
    ["Court", "Mahkeme", "Tribunal", "Tribunale", "Tribunal", "Gericht", "Суд", "Instanță"],
    ["Judge", "Hâkim", "Juge", "Giudice", "Juez", "Richter", "Суддя", "Judecător"],
    ["Lawyer", "Avukat", "Avocat", "Avvocato", "Abogado", "Rechtsanwalt", "Адвокат", "Avocat"],
    ["Prosecutor", "Savcı", "Procureur", "Pubblico ministero", "Fiscal", "Staatsanwalt", "Прокурор", "Procuror"],
    ["Judgment", "Hüküm", "Jugement", "Sentenza", "Sentencia", "Urteil", "Судове рішення", "Hotărâre"],
    ["Appeal", "Kanun yolu", "Recours", "Impugnazione", "Recurso", "Rechtsmittel", "Оскарження", "Cale de atac"],
    ["Evidence", "Delil", "Preuve", "Prova", "Prueba", "Beweis", "Доказ", "Probă"],
    ["Claimant", "Davacı", "Demandeur", "Attore", "Demandante", "Kläger", "Позивач", "Reclamant"],
    ["Defendant", "Davalı", "Défendeur", "Convenuto", "Demandado", "Beklagter", "Відповідач", "Pârât"],
    ["Jurisdiction", "Yargı yetkisi", "Compétence juridictionnelle", "Giurisdizione", "Jurisdicción", "Gerichtsbarkeit", "Юрисдикція", "Jurisdicție"],
    ["Legislation", "Mevzuat", "Législation", "Legislazione", "Legislación", "Gesetzgebung", "Законодавство", "Legislație"],
    ["Contract", "Sözleşme", "Contrat", "Contratto", "Contrato", "Vertrag", "Договір", "Contract"],
    ["Tort", "Haksız fiil", "Délit civil", "Fatto illecito", "Responsabilidad extracontractual", "Unerlaubte Handlung", "Делікт", "Faptă ilicită"],
    ["Property", "Mülkiyet", "Propriété", "Proprietà", "Propiedad", "Eigentum", "Власність", "Proprietate"],
    ["Good faith", "Dürüstlük kuralı", "Bonne foi", "Buona fede", "Buena fe", "Treu und Glauben", "Добросовісність", "Bună-credință"],
    ["Limitation period", "Zamanaşımı", "Prescription", "Prescrizione", "Prescripción", "Verjährung", "Позовна давність", "Prescripție"],
  ];
  const dict = $("#atlas-dict"), dq = $("#dict-q");
  const norm = (s) => s.toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const drawDict = () => {
    if (!dict) return;
    const q = norm(dq?.value || ""), li = Math.max(0, LS.indexOf(lang()));
    const list = D.filter((r) => !q || r.some((w) => norm(w).includes(q)));
    dict.innerHTML = list.length ? list.map((r) => `<article class="pf-term glass">
        <h3>${esc(r[li])}</h3>
        <ul>${LS.map((l, i) => i === li ? "" : `<li><span>${l === "uk" ? "UA" : l.toUpperCase()}</span>${esc(r[i])}</li>`).join("")}</ul>
      </article>`).join("") : `<p class="pf-fine">${esc(t("srch.none"))}</p>`;
  };
  if (dq) { const q0 = new URLSearchParams(location.search).get("q"); if (q0) dq.value = q0; dq.addEventListener("input", drawDict); }

  /* ---------- Filter chips (visual state; the boards fill as content arrives) ---------- */
  $$(".pf-chips[role=group]").forEach((g) => g.addEventListener("click", (e) => {
    const b = e.target.closest(".pf-chip"); if (!b) return;
    $$(".pf-chip", g).forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", x === b); });
    snd().sel?.();
  }));

  /* ---------- Events calendar: this month, quietly ---------- */
  const cal = $("#ev-cal");
  const drawCal = () => {
    if (!cal) return;
    const now = new Date(), y = now.getFullYear(), m = now.getMonth(), L = lang();
    const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate(), lead = (first.getDay() + 6) % 7;
    const wd = [...Array(7)].map((_, i) => new Intl.DateTimeFormat(L, { weekday: "short" }).format(new Date(2024, 0, 1 + i)));
    const title = new Intl.DateTimeFormat(L, { month: "long", year: "numeric" }).format(first);
    let cells = ""; for (let i = 0; i < lead; i++) cells += "<span></span>";
    for (let d = 1; d <= days; d++) cells += `<span class="${d === now.getDate() ? "today" : ""}">${d}</span>`;
    cal.innerHTML = `<h3>${esc(title)}</h3><div class="pf-wd">${wd.map((w) => `<span>${esc(w)}</span>`).join("")}</div><div class="pf-days">${cells}</div>`;
  };

  /* ---------- Site search ---------- */
  const IDX = [
    ["publications/", "nav.pub", "pb.sub"], ["publications/#cfp", "pb.cfe", "pb.cfp"], ["publications/#latest", "pb.le", "pb.lt"],
    ["magazine/", "nav.mag", "pb.c1d"], ["academy/", "nav.acad", "ac.sub"], ["academy/#moot", "ac.me", "ac.mp"],
    ["atlas/", "nav.atlas", "at.sub"], ["atlas/#profiles", "at.pe", "at.ph"], ["atlas/#compare", "at.ce", "at.ch"], ["atlas/#dictionary", "at.de", "at.dh"],
    ["opportunities/", "nav.opp", "op.sub"], ["events/", "nav.events", "ev.sub"], ["voices/", "nav.voices", "vo.sub"],
    ["community/", "nav.comm", "cm.sub"], ["join/", "nav.join", "cm.jh"], ["principles/", "nav.princ", "pr.sub"],
    ["press/", "nav.press", "ps.sub"], ["app/", "nav.app", "hm.e"], ["privacy/", "foot.privacy", "pv.h"],
  ];
  let sheet = null;
  const openSearch = () => {
    if (!sheet) {
      sheet = document.createElement("div"); sheet.className = "srch"; sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true");
      sheet.innerHTML = `<div class="srch-box glass-xl"><div class="pf-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" autocomplete="off"><kbd>esc</kbd></div><ul class="srch-res"></ul></div>`;
      document.body.appendChild(sheet);
      const inp = $("input", sheet), res = $(".srch-res", sheet);
      const run = () => {
        const q = norm(inp.value.trim());
        const hits = IDX.map(([u, a, b]) => ({ u: ROOT + u, a: t(a), b: t(b) })).filter((h) => !q || norm(h.a + " " + h.b).includes(q));
        const terms = q.length > 1 ? D.filter((r) => r.some((w) => norm(w).includes(q))).slice(0, 4).map((r) => ({ u: ROOT + "atlas/?q=" + encodeURIComponent(inp.value.trim()) + "#dictionary", a: r[Math.max(0, LS.indexOf(lang()))], b: t("at.de") })) : [];
        const all = [...hits, ...terms].slice(0, 9);
        res.innerHTML = all.length ? all.map((h) => `<li><a href="${h.u}"><b>${esc(h.a)}</b><small>${esc(h.b.replace(/<[^>]+>/g, " "))}</small></a></li>`).join("") : `<li class="none">${esc(t("srch.none"))}</li>`;
      };
      inp.addEventListener("input", run);
      sheet.addEventListener("click", (e) => { if (e.target === sheet) closeSearch(); });
      sheet._run = run;
    }
    $("input", sheet).placeholder = t("srch.ph");
    sheet._run(); document.documentElement.classList.add("srch-open");
    requestAnimationFrame(() => { sheet.classList.add("on"); $("input", sheet).focus(); });
  };
  const closeSearch = () => { if (!sheet) return; sheet.classList.remove("on"); document.documentElement.classList.remove("srch-open"); };
  document.addEventListener("click", (e) => { if (e.target.closest(".nav-search")) { e.preventDefault(); openSearch(); } });
  addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSearch();

  });

  /* ---------- The word "Bejustt" in brand labels becomes the logo itself ---------- */
  const logoize = () => $$(".eyebrow, .pf-brand").forEach((el) => {
    if (el.querySelector(".bj-word")) return;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), nodes = []; let n;
    while ((n = walker.nextNode())) if (/Bejustt(?![\p{L}’'])/u.test(n.textContent)) nodes.push(n);
    const big = !el.classList.contains("eyebrow") && !el.classList.contains("pf-brand");
    nodes.forEach((tn) => {
      const parts = tn.textContent.split(/Bejustt(?![\p{L}’'])/u), frag = document.createDocumentFragment();
      parts.forEach((p, i) => { if (i) { const im = document.createElement("img"); im.className = "bj-word" + (big ? " big" : ""); im.src = ROOT + "assets/logo.png"; im.alt = "Bejustt"; frag.append(im); } if (p) frag.append(p); });
      tn.replaceWith(frag);
    });
  });

  /* ---------- Menu (phones): a full sheet of deep glass; the two lines melt into one, never a cross ---------- */
  const MENU = [["#about", "nav.about", "about.sub"], ["magazine/", "nav.mag", "pb.c1d"], ["voices/", "nav.int", "vo.sub"], ["join/", "nav.team", "cm.sub"]];
  const MORE = [["app/", "nav.app"], ["principles/", "nav.princ"], ["privacy/", "foot.privacy"]];
  let menu = null;
  const here = location.pathname.replace(/index\.html$/, "");
  const fillMenu = () => { if (!menu) return; $$("[data-k]", menu).forEach((el) => (el.textContent = t(el.dataset.k))); };
  const MICON = {"#about": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v.01M11 12h1v5h1", "magazine/": "M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19.5A2 2 0 0 0 6 21h14M8 7h8", "voices/": "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", "join/": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3","publications/": "M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19.5A2 2 0 0 0 6 21h14M8 7h8", "academy/": "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6", "atlas/": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9z", "opportunities/": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z", "events/": "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5", "voices/": "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", "community/": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3"};
  const buildMenu = () => {
    menu = document.createElement("div"); menu.className = "msheet"; menu.setAttribute("role", "dialog"); menu.setAttribute("aria-modal", "true");
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII"];
    menu.innerHTML = `<div class="ms-orbit" aria-hidden="true"><svg viewBox="0 0 600 600"><circle cx="300" cy="300" r="290"/><circle cx="300" cy="300" r="250"/><circle cx="300" cy="300" r="170"/><ellipse cx="300" cy="300" rx="290" ry="96" transform="rotate(-24 300 300)"/><ellipse cx="300" cy="300" rx="210" ry="70" transform="rotate(38 300 300)"/></svg></div>
      
      <nav class="ms-main">${MENU.map(([u, k, d], i) => `<a href="${ROOT + u}" style="--i:${i + 1}"${here.endsWith("/" + u) ? ' aria-current="page"' : ""}>
          <span class="ms-n" aria-hidden="true"><i></i></span>
          <span class="ms-t"><b data-k="${k}"></b><small data-k="${d}"></small></span>
          <span class="ms-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="${MICON[u]}"/></svg></span></a>`).join("")}</nav>
      <a class="ms-app" href="${ROOT}app/" style="--i:${MENU.length + 1}"><img src="${ROOT}assets/app-icon-360.png" alt=""><span><b data-k="nav.getapp"></b><small data-k="nav.getapp_d"></small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/></svg></a>
      <div class="ms-more" style="--i:${MENU.length + 2}">${MORE.filter(([u]) => u !== "app/").map(([u, k]) => `<a href="${ROOT + u}" data-k="${k}"></a>`).join("")}</div>
      <a class="ms-cta" style="--i:${MENU.length + 3}" href="https://ig.me/m/bejustt.law" target="_blank" rel="noopener" data-k="nav.join"></a>`;
    document.body.appendChild(menu); fillMenu();
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) close(); });
  };
  const nav = $(".nav"), tog = $(".nav-toggle");
  const open = () => { if (!menu) buildMenu(); document.documentElement.classList.add("menu-open"); nav?.classList.add("open"); tog?.setAttribute("aria-expanded", "true"); requestAnimationFrame(() => menu.classList.add("on")); snd().open?.(); };
  const close = () => { if (!menu) return; menu.classList.remove("on"); document.documentElement.classList.remove("menu-open"); nav?.classList.remove("open"); tog?.setAttribute("aria-expanded", "false"); };
  window.BJ_menu = { toggle: () => (menu?.classList.contains("on") ? (close(), snd().tap?.()) : open()), close };
  addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  addEventListener("resize", () => { if (innerWidth > 760) close(); });

  /* ---------- Desktop menu: a soft pill of light glides to whatever you point at ---------- */
  const links = $(".nav-links");
  if (links && matchMedia("(hover: hover)").matches) {
    const pill = document.createElement("span"); pill.className = "nav-pill"; links.prepend(pill);
    const go = (a) => { if (!a) { pill.style.opacity = "0"; return; } const r = a.getBoundingClientRect(), p = links.getBoundingClientRect();
      pill.style.opacity = "1"; pill.style.transform = `translate(${r.left - p.left}px, ${r.top - p.top}px)`; pill.style.width = r.width + "px"; pill.style.height = r.height + "px"; };
    links.addEventListener("pointerover", (e) => { const a = e.target.closest("a:not(.nav-cta)"); if (a) go(a); });
    links.addEventListener("pointerleave", () => go(null));
  }

  /* ---------- One word of every great heading is set in classical italic: young, and rooted ---------- */
  const accent = () => $$(".pf-hero h1, .pf .h-mid, #platform .h-big, .borders .h-big, .wheel-sec .h-big, .join .h-big, .page-head .h-big").forEach((h) => {
    if (h.querySelector("i, em, .acc")) return;
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let last = null, n;
    while ((n = walker.nextNode())) if (n.textContent.trim()) last = n;
    if (!last) return;
    const m = last.textContent.match(/^([\s\S]*?)(\S+)(\s*)$/); if (!m) return;
    const i = document.createElement("i"); i.className = "acc"; i.textContent = m[2];
    last.replaceWith(document.createTextNode(m[1]), i, document.createTextNode(m[3]));
  });

  /* ---------- Principles of law: they come toward you out of the depth ---------- */
  const maxims = $$(".maxim");
  if (maxims.length) {
    let raf = 0;
    const upd = () => { raf = 0; const vh = innerHeight;
      maxims.forEach((m) => { const r = m.getBoundingClientRect(); const c = (r.top + r.height / 2) / vh;   // 1.2 → below, 0.5 → centre
        const p = Math.max(0, Math.min(1, 1 - Math.abs(c - 0.5) / 0.62)); m.style.setProperty("--p", (p * p * (3 - 2 * p)).toFixed(3)); }); };
    addEventListener("scroll", () => { if (!raf) raf = requestAnimationFrame(upd); }, { passive: true }); addEventListener("resize", upd); upd();
  }

  // if the bar gets crowded in a longer language, the app button keeps only its short word
  const fit = () => { const n = $(".nav"), lg = $(".nav-logo"), ln = $(".nav-links"); if (!n || !lg || !ln || innerWidth <= 760) return;
    n.classList.remove("compact"); if (lg.getBoundingClientRect().right > ln.getBoundingClientRect().left - 10) n.classList.add("compact"); };
  addEventListener("resize", fit);

  const reduceM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Opening: in the dark, fans of blue light reach for each other; where they cross, a warm white light is born and opens into the sky ---------- */
  const intro = $(".opening");
  if (document.documentElement.classList.contains("open-on") && intro) {
    try { sessionStorage.setItem("bj-open", "1"); } catch {}
    const end = () => { intro.classList.add("out"); setTimeout(() => intro.remove(), 950); };
    const cv = document.createElement("canvas"); intro.appendChild(cv);
    const gl = cv.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) { setTimeout(end, 300); }
    else {
      const dpr = Math.min(devicePixelRatio || 1, 1.5), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
      cv.width = W; cv.height = H; gl.viewport(0, 0, W, H);
      const VS = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";
      const FS = `precision highp float;
      uniform vec2 R; uniform float T, L;   // T: 0→1 through the opening, L: light theme
      float hs(vec2 p){ p = fract(p * vec2(443.897, 441.423)); p += dot(p, p.yx + 19.19); return fract((p.x + p.y) * p.x); }
      void main(){
        vec2 uv = (gl_FragCoord.xy - 0.5 * R) / R.y;
        float asp = R.x / R.y;
        // a planet below: its horizon is a wide arc low on the screen
        float Rp = mix(1.6, 2.6, smoothstep(0.6, 1.6, asp));
        vec2 C = vec2(0.0, -0.30 - Rp);
        float d = length(uv - C) - Rp;                            // > 0 above the horizon, < 0 on the planet
        float rise = smoothstep(0.12, 0.50, T);                   // the first thin line of light
        float dawn = smoothstep(0.40, 0.74, T);                   // the sun comes up behind the curve
        float flood = smoothstep(0.70, 0.96, T);                  // and its light fills everything
        float x = uv.x;
        float spot = exp(-x * x * mix(30.0, 5.0, dawn));          // the bright point on the curve, widening
        float rim = exp(-abs(d) * mix(260.0, 150.0, dawn)) * (0.25 + 0.75 * spot) * rise;
        float atmo = (d > 0.0 ? exp(-d * mix(16.0, 5.0, dawn)) : 0.0) * (0.15 + 0.85 * spot) * rise;
        vec2 sun = vec2(0.0, -0.30);
        // stars, faint and few, before the light
        vec2 sg = gl_FragCoord.xy / 3.0; float st = step(0.9965, hs(floor(sg))) * (1.0 - dawn) * smoothstep(0.0, 0.2, T);
        vec3 col = vec3(0.85, 0.9, 1.0) * st * 0.7;
        // the atmosphere in layers: a deep blue haze, a cyan-white skin, the hot line itself
        col += vec3(0.05, 0.20, 0.62) * atmo * (0.7 + 1.1 * dawn);
        col += vec3(0.30, 0.62, 1.0) * (d > 0.0 ? exp(-d * mix(60.0, 22.0, dawn)) : 0.0) * (0.2 + 0.8 * spot) * rise * (0.6 + dawn);
        col += vec3(1.0, 0.97, 0.92) * exp(-length(uv - sun) * mix(40.0, 7.0, dawn)) * dawn * 1.3;
        // a long horizontal flare as the sun clears the edge, like a lens catching it
        col += vec3(0.55, 0.75, 1.0) * exp(-abs(uv.y - sun.y) * 120.0) * exp(-abs(uv.x) * mix(6.0, 1.2, dawn)) * dawn * 0.9;
        if (d < 0.0) col *= 0.05;                                 // the night side stays dark
        col += mix(vec3(0.35, 0.65, 1.0), vec3(1.0, 0.98, 0.95), spot * dawn) * rim * (0.9 + 1.6 * dawn);
        // the light floods out from the sun until the screen is bright: white at the heart, luminous blue at the edges
        float ds = length((uv - sun) * vec2(0.75, 1.0));
        float fr = mix(0.0, 2.8, flood * flood * (3.0 - 2.0 * flood));
        float glare = smoothstep(fr, fr * 0.3, ds) * smoothstep(0.0, 0.12, flood);
        vec3 lightc = L > 0.5 ? vec3(0.95, 0.97, 1.0) : mix(vec3(0.96, 0.98, 1.0), vec3(0.45, 0.65, 0.98), smoothstep(0.0, 1.6, ds));
        col = mix(col, lightc, glare);
        col += (hs(gl_FragCoord.xy + T * 50.0) - 0.5) * 0.03 * (1.0 - glare);
        gl_FragColor = vec4(col, 1.0);
      }`;
      const mk = (t, src) => { const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh); return sh; };
      const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { setTimeout(end, 300); }
      else {
        gl.useProgram(pr);
        const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const lp = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
        const uR = gl.getUniformLocation(pr, "R"), uT = gl.getUniformLocation(pr, "T"), uL = gl.getUniformLocation(pr, "L");
        gl.uniform2f(uR, W, H); gl.uniform1f(uL, document.documentElement.dataset.theme === "light" ? 1 : 0);
        const DUR = 2500, t0 = performance.now(); let ended = false;
        const step = (now) => { const T = Math.min(1, (now - t0) / DUR);
          gl.uniform1f(uT, T); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          if (T >= 0.995 && !ended) { ended = true; end(); }
          if (T < 1) requestAnimationFrame(step); };
        requestAnimationFrame(step);
      }
    }
  } else intro?.remove();
  window.BJ_introFrame = null;

  /* ---------- Voices: a breathing equaliser made of points of light ---------- */
  $$("canvas.dotwave").forEach((cv) => {
    const g = cv.getContext("2d"); let W = 0, H = 0, dpr = 1, vis = false, raf = 0;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
    const nz = (x) => Math.sin(x) * 0.5 + Math.sin(x * 2.3 + 1.7) * 0.3 + Math.sin(x * 5.1 + 0.4) * 0.2;
    const draw = (now) => {
      const t = reduceM ? 0 : now / 1000, gap = W < 600 ? 9 : 12, cols = Math.floor(W / gap), rows = Math.floor(H / gap), x0 = (W - (cols - 1) * gap) / 2, y0 = (H - (rows - 1) * gap) / 2, mid = (rows - 1) / 2;
      g.clearRect(0, 0, W, H); const ink = document.documentElement.dataset.theme === "light" ? "11,20,38" : "255,255,255";
      for (let c = 0; c < cols; c++) {
        const u = c / cols, env = Math.pow(Math.sin(u * Math.PI), 0.8);
        const lv = Math.abs(nz(u * 9 + t * 1.6) * 0.65 + nz(u * 23 - t * 2.4) * 0.35) * env * mid * 1.25 + 0.5;
        for (let r = 0; r < rows; r++) {
          const dd = Math.abs(r - mid), on = dd <= lv, edge = on ? Math.min(1, lv - dd + 0.4) : 0;
          g.fillStyle = on ? `rgba(${ink},${(0.35 + 0.65 * edge).toFixed(2)})` : `rgba(${ink},.07)`;
          g.beginPath(); g.arc(x0 + c * gap, y0 + r * gap, on ? 1.9 : 1.2, 0, 6.283); g.fill();
        }
      }
      if (vis && !reduceM) raf = requestAnimationFrame(draw);
    };
    size(); addEventListener("resize", size);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(draw); }).observe(cv);
    requestAnimationFrame(draw);
  });

  /* ---------- Instagram: the latest posts, live. Set the feed address once (Behold.so JSON feed or any
     endpoint returning a list of posts); new posts then appear here by themselves. ---------- */
  const IG_FEED = "";
  const igSec = $("#instagram");
  if (igSec && IG_FEED) {
    fetch(IG_FEED, { cache: "no-cache" }).then((r) => r.json()).then((j) => {
      const list = (Array.isArray(j) ? j : j.posts || j.data || []).slice(0, 6);
      if (!list.length) return;
      $(".ig-grid", igSec).innerHTML = list.map((p) => {
        const img = p.sizes?.medium?.mediaUrl || p.thumbnailUrl || p.thumbnail_url || p.mediaUrl || p.media_url || "";
        const cap = (p.prunedCaption || p.caption || "").slice(0, 140);
        const vid = /VIDEO|REEL/i.test(p.mediaType || p.media_type || "");
        return `<a class="ig-post" href="${esc(p.permalink || "https://instagram.com/bejustt.law")}" target="_blank" rel="noopener" aria-label="${esc(cap || "Instagram")}">
          <img src="${esc(img)}" alt="" loading="lazy" decoding="async">${vid ? '<span class="ig-play" aria-hidden="true"></span>' : ""}<span class="ig-cap">${esc(cap)}</span></a>`;
      }).join("");
      igSec.hidden = false;
    }).catch(() => {});
  }

  const all = () => { fillMenu(); fit(); drawProfiles(); drawCompare(); drawDict(); drawCal(); logoize(); };
  document.addEventListener("bj:lang", () => setTimeout(all));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(all)); else setTimeout(all);
})();
