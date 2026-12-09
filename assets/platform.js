/* Bejustt — platform: legal dictionary, site search, menus, the opening, Instagram. */
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lang = () => document.documentElement.lang || "en";
  const t = (k) => (window.BJ_I18N?.[lang()] || {})[k] ?? window.BJ_I18N?.en?.[k] ?? "";
  const ROOT = (() => { const h = $(".nav-logo")?.getAttribute("href") || "./"; return h === "./" ? "" : h; })();
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const snd = () => window.BJ_snd || {};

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
    ["Rule of law", "Hukukun üstünlüğü", "État de droit", "Stato di diritto", "Estado de derecho", "Rechtsstaatlichkeit", "Верховенство права", "Statul de drept"],
    ["Criminal law", "Ceza hukuku", "Droit pénal", "Diritto penale", "Derecho penal", "Strafrecht", "Кримінальне право", "Drept penal"],
    ["Civil law", "Medeni hukuk", "Droit civil", "Diritto civile", "Derecho civil", "Zivilrecht", "Цивільне право", "Drept civil"],
    ["Administrative law", "İdare hukuku", "Droit administratif", "Diritto amministrativo", "Derecho administrativo", "Verwaltungsrecht", "Адміністративне право", "Drept administrativ"],
    ["International law", "Uluslararası hukuk", "Droit international", "Diritto internazionale", "Derecho internacional", "Völkerrecht", "Міжнародне право", "Drept internațional"],
    ["European Union law", "Avrupa Birliği hukuku", "Droit de l’Union européenne", "Diritto dell’Unione europea", "Derecho de la Unión Europea", "Unionsrecht", "Право Європейського Союзу", "Dreptul Uniunii Europene"],
    ["Family law", "Aile hukuku", "Droit de la famille", "Diritto di famiglia", "Derecho de familia", "Familienrecht", "Сімейне право", "Dreptul familiei"],
    ["Labour law", "İş hukuku", "Droit du travail", "Diritto del lavoro", "Derecho laboral", "Arbeitsrecht", "Трудове право", "Dreptul muncii"],
    ["Commercial law", "Ticaret hukuku", "Droit commercial", "Diritto commerciale", "Derecho mercantil", "Handelsrecht", "Комерційне право", "Drept comercial"],
    ["Inheritance law", "Miras hukuku", "Droit des successions", "Diritto successorio", "Derecho de sucesiones", "Erbrecht", "Спадкове право", "Dreptul succesoral"],
    ["Constitutional court", "Anayasa Mahkemesi", "Cour constitutionnelle", "Corte costituzionale", "Tribunal Constitucional", "Verfassungsgericht", "Конституційний Суд", "Curtea Constituțională"],
    ["Statute", "Kanun", "Loi", "Legge", "Ley", "Gesetz", "Закон", "Lege"],
    ["Case law", "İçtihat", "Jurisprudence", "Giurisprudenza", "Jurisprudencia", "Rechtsprechung", "Судова практика", "Jurisprudență"],
    ["Lawsuit", "Dava", "Action en justice", "Azione giudiziaria", "Acción judicial", "Klage", "Позов", "Acțiune în justiție"],
    ["Arbitration", "Tahkim", "Arbitrage", "Arbitrato", "Arbitraje", "Schiedsverfahren", "Арбітраж", "Arbitraj"],
    ["Witness", "Tanık", "Témoin", "Testimone", "Testigo", "Zeuge", "Свідок", "Martor"],
    ["Burden of proof", "İspat yükü", "Charge de la preuve", "Onere della prova", "Carga de la prueba", "Beweislast", "Тягар доказування", "Sarcina probei"],
    ["Criminal offence", "Suç", "Infraction", "Reato", "Delito", "Straftat", "Кримінальне правопорушення", "Infracțiune"],
    ["Penalty", "Ceza", "Peine", "Pena", "Pena", "Strafe", "Покарання", "Pedeapsă"],
    ["Damages", "Tazminat", "Dommages et intérêts", "Risarcimento del danno", "Indemnización por daños y perjuicios", "Schadensersatz", "Відшкодування шкоди", "Despăgubiri"],
    ["Liability", "Sorumluluk", "Responsabilité", "Responsabilità", "Responsabilidad", "Haftung", "Відповідальність", "Răspundere"],
    ["Consent", "Rıza", "Consentement", "Consenso", "Consentimiento", "Einwilligung", "Згода", "Consimțământ"],
    ["Legal person", "Tüzel kişi", "Personne morale", "Persona giuridica", "Persona jurídica", "Juristische Person", "Юридична особа", "Persoană juridică"],
    ["Natural person", "Gerçek kişi", "Personne physique", "Persona fisica", "Persona física", "Natürliche Person", "Фізична особа", "Persoană fizică"],
    ["Legal capacity", "Hak ehliyeti", "Capacité juridique", "Capacità giuridica", "Capacidad jurídica", "Rechtsfähigkeit", "Правоздатність", "Capacitate de folosință"],
    ["Sovereignty", "Egemenlik", "Souveraineté", "Sovranità", "Soberanía", "Souveränität", "Суверенітет", "Suveranitate"],
    ["Freedom of expression", "İfade özgürlüğü", "Liberté d’expression", "Libertà di espressione", "Libertad de expresión", "Meinungsfreiheit", "Свобода вираження поглядів", "Libertatea de exprimare"],
    ["Equality before the law", "Kanun önünde eşitlik", "Égalité devant la loi", "Uguaglianza davanti alla legge", "Igualdad ante la ley", "Gleichheit vor dem Gesetz", "Рівність перед законом", "Egalitatea în fața legii"],
    ["Non-retroactivity", "Geriye yürümezlik", "Non-rétroactivité", "Irretroattività", "Irretroactividad", "Rückwirkungsverbot", "Незворотність дії закону в часі", "Neretroactivitate"],
    ["Personal data protection", "Kişisel verilerin korunması", "Protection des données personnelles", "Protezione dei dati personali", "Protección de datos personales", "Datenschutz", "Захист персональних даних", "Protecția datelor cu caracter personal"],
  ];
  const dict = $("#atlas-dict"), dq = $("#dict-q");
  const norm = (s) => s.toLocaleLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const drawDict = () => {
    if (!dict) return;
    const q = norm(dq?.value || ""), li = Math.max(0, LS.indexOf(lang())), col = new Intl.Collator(lang());
    const list = D.filter((r) => !q || r.some((w) => norm(w).includes(q))).sort((a, b) => col.compare(a[li], b[li]));
    dict.innerHTML = list.length ? list.map((r) => `<article class="dc-term">
        <h2>${esc(r[li])}</h2>
        <ul>${LS.map((l, i) => i === li ? "" : `<li><span lang="${l}">${esc(r[i])}</span><b>${l === "uk" ? "UA" : l.toUpperCase()}</b></li>`).join("")}</ul>
      </article>`).join("") : `<p class="dc-none">${esc(t("srch.none"))}</p>`;
  };
  if (dq) { const q0 = new URLSearchParams(location.search).get("q"); if (q0) dq.value = q0; dq.addEventListener("input", drawDict); }

  /* ---------- Paths of light: tap a step, its words appear beneath ---------- */
  $$("[data-lpath]").forEach((lp) => {
    const nodes = $$(".lp-node", lp), texts = $$(".lp-panel p", lp);
    const pick = (i) => { nodes.forEach((n, j) => n.setAttribute("aria-selected", j === i)); texts.forEach((p, j) => (p.hidden = j !== i)); lp.style.setProperty("--k", (i / Math.max(1, nodes.length - 1)).toFixed(3)); snd().sel?.(); };
    nodes.forEach((n, i) => n.addEventListener("click", () => pick(i)));
    lp.addEventListener("keydown", (e) => { const i = nodes.findIndex((n) => n.getAttribute("aria-selected") === "true");
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); const j = Math.min(nodes.length - 1, i + 1); pick(j); nodes[j].focus(); }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); const j = Math.max(0, i - 1); pick(j); nodes[j].focus(); } });
    lp.style.setProperty("--k", "0");
  });

  /* ---------- About: a scene inside the light. It answers your pointer or the tilt of your phone;
     tap a star and what we believe in opens beneath it ---------- */
  const stage = $("[data-stage]");
  if (stage) {
    const stars = $$(".abs-star", stage), txts = $$(".abs-txt");
    const pick = (i) => { stars.forEach((b, j) => b.setAttribute("aria-pressed", j === i)); txts.forEach((t, j) => (t.hidden = j !== i)); snd().sel?.(); };
    stars.forEach((b, i) => b.addEventListener("click", () => pick(i)));
    let tx = 0, ty = 0, x = 0, y = 0, raf = 0;
    const step = () => { x += (tx - x) * 0.08; y += (ty - y) * 0.08; stage.style.setProperty("--px", x.toFixed(3)); stage.style.setProperty("--py", y.toFixed(3));
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.002 ? requestAnimationFrame(step) : 0; };
    const aim = (a, b) => { tx = Math.max(-1, Math.min(1, a)); ty = Math.max(-1, Math.min(1, b)); if (!raf && !reduceM) raf = requestAnimationFrame(step); };
    addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") aim(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, { passive: true });
    addEventListener("deviceorientation", (e) => { if (e.gamma != null) aim(e.gamma / 25, (e.beta - 45) / 25); }, { passive: true });
  }

  /* ---------- Dictionary: a slowly turning sphere of legal words; tap one to look it up ---------- */
  const sph = $("[data-sphere]");
  if (sph) {
    const inner = $(".ws-in", sph);
    let words = [], rx = -0.25, ry = 0, vy = 0.0025, vx = 0, drag = null, raf = 0, seen = false;
    const build = () => {
      const li = Math.max(0, LS.indexOf(lang())), pick = D.slice(0, 40), n = pick.length;
      inner.innerHTML = pick.map((r) => `<button type="button" class="ws-w" tabindex="-1">${esc(r[li])}</button>`).join("");
      words = $$(".ws-w", inner).map((el, i) => { const k = 1 - (2 * (i + 0.5)) / n, rr = Math.sqrt(1 - k * k), th = i * 2.39996;
        return { el, x: Math.cos(th) * rr, y: k, z: Math.sin(th) * rr }; });
      words.forEach((w) => w.el.addEventListener("click", () => { if (drag && drag.moved) return; if (dq) { dq.value = w.el.textContent; drawDict(); dict?.scrollIntoView({ behavior: reduceM ? "auto" : "smooth", block: "start" }); } }));
      draw();
    };
    const draw = () => {
      const R = Math.min(sph.clientWidth, 520) * 0.42, cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
      words.forEach((w) => {
        const x1 = w.x * cy + w.z * sy, z1 = -w.x * sy + w.z * cy, y2 = w.y * cx - z1 * sx, z2 = w.y * sx + z1 * cx;
        const s = 0.62 + 0.38 * (z2 + 1) / 2;
        w.el.style.transform = `translate(-50%, -50%) translate3d(${(x1 * R).toFixed(1)}px, ${(y2 * R).toFixed(1)}px, 0) scale(${s.toFixed(3)})`;
        w.el.style.opacity = (0.18 + 0.82 * Math.pow((z2 + 1) / 2, 1.6)).toFixed(3); w.el.style.zIndex = String(Math.round(z2 * 100) + 100);
      });
    };
    const loop = () => { raf = 0; if (!drag) { ry += vy; rx += vx; vx *= 0.95; vy += (0.0025 - vy) * 0.02; } draw(); if (seen && !reduceM) raf = requestAnimationFrame(loop); };
    sph.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, moved: false }; sph.setPointerCapture(e.pointerId); });
    sph.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 4) drag.moved = true;
      ry += dx * 0.006; rx = Math.max(-1.2, Math.min(1.2, rx + dy * 0.006)); vy = dx * 0.002; vx = dy * 0.001; drag.x = e.clientX; drag.y = e.clientY; draw(); });
    const up = () => setTimeout(() => (drag = null), 0); sph.addEventListener("pointerup", up); sph.addEventListener("pointercancel", up);
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf) raf = requestAnimationFrame(loop); }).observe(sph);
    build(); document.addEventListener("bj:lang", build); addEventListener("resize", draw);
  }

  /* ---------- Law Atlas: countries side by side (general, stable facts; native names left untranslated) ---------- */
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
  const atlas = $("[data-atlas]"), achips = $("[data-atlas-chips]");
  if (atlas && achips) {
    const region = (code) => { try { return new Intl.DisplayNames([lang()], { type: "region" }).of(code); } catch { return code; } };
    let pair = [new URLSearchParams(location.search).get("c") || "TR", ""];
    if (!C[pair[0]]) pair[0] = "TR";
    const rows = (c) => { const d = C[c]; return [["at.f1", esc(t("at.civil"))], ["at.f2", d.con], ["at.f3", d.courts.map(esc).join("<br>")], ["at.f4", esc(t("at.yrs").replace("{n}", d.deg))], ["at.f5", esc(d.bar)], ["at.f6", esc(d.lng)], ["at.f7", esc(d.cap)]]; };
    const card = (c) => `<article class="at-card"><header><canvas class="lumen" data-ic="globe"></canvas><div><span class="at-iso">${c}</span><h3>${esc(region(c))}</h3></div></header>
      <dl>${rows(c).map(([k, v]) => `<div><dt>${esc(t(k))}</dt><dd>${v}</dd></div>`).join("")}</dl></article>`;
    const drawAtlas = () => {
      achips.innerHTML = ORDER.map((c) => `<button type="button" role="tab" class="at-chip" aria-selected="${c === pair[0]}" data-c="${c}">${esc(region(c))}</button>`).join("");
      atlas.innerHTML = `<div class="at-pair${pair[1] ? " two" : ""}">${card(pair[0])}${pair[1] ? card(pair[1]) : ""}</div>
        <label class="at-cmp"><span>${esc(t("atl.vs"))}</span><select><option value="">—</option>${ORDER.filter((c) => c !== pair[0]).map((c) => `<option value="${c}"${c === pair[1] ? " selected" : ""}>${esc(region(c))}</option>`).join("")}</select></label>`;
      $("select", atlas).addEventListener("change", (e) => { pair[1] = e.target.value; drawAtlas(); snd().sel?.(); });
      window.BJ_lumen?.all();
      $$("canvas.lumen", atlas).forEach((cv) => window.BJ_lumen?.draw(cv));
    };
    achips.addEventListener("click", (e) => { const b = e.target.closest(".at-chip"); if (!b) return; pair[0] = b.dataset.c; if (pair[1] === pair[0]) pair[1] = ""; drawAtlas(); snd().sel?.(); });
    drawAtlas(); document.addEventListener("bj:lang", drawAtlas);
  }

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
  const MENU = [["about/", "nav.about", "about.sub"], ["magazine/", "nav.mag", "pb.c1d"], ["voices/", "nav.int", "vo.sub"], ["join/", "nav.team", "cm.sub"]];
  const MORE = [["app/", "nav.app"], ["atlas/", "at.e"], ["dictionary/", "nav.dict"], ["principles/", "nav.princ"], ["privacy/", "foot.privacy"]];
  let menu = null;
  const here = location.pathname.replace(/index\.html$/, "");
  const fillMenu = () => { if (!menu) return; $$("[data-k]", menu).forEach((el) => (el.textContent = t(el.dataset.k))); };
  const MICON = {"about/": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 8v.01M11 12h1v5h1", "magazine/": "M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19.5A2 2 0 0 0 6 21h14M8 7h8", "voices/": "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", "join/": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3","publications/": "M4 19.5V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0-2 2zM4 19.5A2 2 0 0 0 6 21h14M8 7h8", "academy/": "M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5M22 9v6", "atlas/": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM3 12h18M12 3c2.8 2.6 4 5.6 4 9s-1.2 6.4-4 9c-2.8-2.6-4-5.6-4-9s1.2-6.4 4-9z", "opportunities/": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z", "events/": "M4 6h16v15H4zM4 10h16M8 3v5M16 3v5", "voices/": "M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3", "community/": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21a7 7 0 0 1 14 0M16 3.5a4 4 0 0 1 0 7.5M22 21a7 7 0 0 0-4-6.3"};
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

  // if the bar gets crowded in a longer language, the app button keeps only its short word
  const fit = () => { const n = $(".nav"), lg = $(".nav-logo"), ln = $(".nav-links"); if (!n || !lg || !ln || innerWidth <= 760) return;
    n.classList.remove("compact"); if (lg.getBoundingClientRect().right > ln.getBoundingClientRect().left - 10 || n.scrollWidth > n.clientWidth + 1 || [...n.children].some((c) => c.getBoundingClientRect().right > innerWidth)) n.classList.add("compact"); };
  addEventListener("resize", fit);

  const reduceM = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Opening: it begins exactly where the app icon was. The icon's light wakes, its ribbons of light pour
     out past its edges and fill the screen, the heart flares, and the site is born from that light. ---------- */
  const OPEN_FS = `precision highp float;
      uniform vec2 R; uniform float T, S, A, P, M, K;   // K: the size the light settles at, the same as the light behind every page   // M = 1: born from a point in the dark (the oneside star), no icon
      float h1(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n2(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
        return mix(mix(h1(i), h1(i+vec2(1,0)), f.x), mix(h1(i+vec2(0,1)), h1(i+vec2(1,1)), f.x), f.y); }
      float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 5; i++){ v += a*n2(p); p = p*2.07 + vec2(3.1, 7.7); a *= .5; } return v; }
      // the same ribbons of light as the app icon: they leave the heart and bend like silk
      float ribbon(vec2 p, float ang, float k2, float k3, float w0, float spread, float len, float soft, float seed){
        vec2 d = vec2(cos(ang), sin(ang)), n = vec2(-d.y, d.x);
        float s = dot(p, d); if (s < -.02) return 0.;
        float e3 = exp(-s*2.);                                               // a little twist near the heart; further out, one long graceful curve
        float dn = 1. + s*.9, cq = k2*s*s/dn + k3*s*s*s*e3, sl = k2*(2.*s + .9*s*s)/(dn*dn) + k3*e3*(3.*s*s - 2.*s*s*s);
        float q = (dot(p, n) - cq)/sqrt(1. + sl*sl);
        float w = w0 + s*spread;
        float fall = exp(-s/len)*smoothstep(-.02, .03, s);
        float body = exp(-pow(max(q, 0.)/(w*soft), 2.))*exp(-pow(min(q, 0.)/w, 2.));
        float rim = exp(-pow(q/(w*.22 + .004), 2.));
        float st = fbm(vec2(q/w*1.6 + seed, s*1.4 + seed)), fib = fbm(vec2(q/w*9. + seed*2., s*2.2));
        return (body*(.35 + .55*st)*(.55 + .7*fib) + rim*.55)*pow(w0/w, .3)*fall*(1. + exp(-s*6.)*.35);
      }
      float sdRB(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
      void main(){
        vec2 px = gl_FragCoord.xy - .5*R;
        float open = smoothstep(.10, .62, T); open = open*open*(3. - 2.*open); open = max(open, M);
        float grow = smoothstep(.30, .85, T), flare = smoothstep(.50, .82, T), flood = smoothstep(.74, .99, T);
        float k = mix(S, K, smoothstep(.12, .92, T));                       // you move into the light, until it is the light behind the page
        vec2 p = px/k, c = p - vec2(-.04, -.07);
        float g = 1. + 1.1*grow, Lm = mix(1., .08 + 1.25*smoothstep(.0, .6, T), M);
        float I = 0., ap = smoothstep(.45, 1., A);   // A: the icon appearing out of the dark (1 = fully there)
        I += ribbon(c, 1.20, -.55, .25, .006, .27, (1.5 + 2.5*grow)*Lm, .40, 1.)*1.7*g;
        I += ribbon(c, .62, -.38, .0, .007, .17, (1.0 + 2.*grow)*Lm, .45, 4.)*1.0*g;
        I += ribbon(c, 3.55, .95, -.3, .007, .22, (.9 + 2.*grow)*Lm, .5, 9.)*1.35*g;
        I += ribbon(c, 1.85, .55, .0, .010, .50, (.9 + 1.5*grow)*Lm, .8, 13.)*.55*g;
        I += ribbon(c, -.95, -.6, .0, .010, .30, (.28 + .8*grow)*Lm, .7, 17.)*.35*g;
        I *= ap;
        float r = length(c);
        I += mix(1., A*A, M)*(1. + P*.45)*(exp(-r*26.)*2.2 + exp(-r*8.)*.6 + exp(-r*3.)*.18)*(1. + flare*3.) + exp(-r*1.4)*flare*.9;
        float hz = fbm(p*2.2 + 5.);
        vec3 bg = mix(vec3(.003, .006, .020), vec3(.010, .020, .068), smoothstep(.9, -.2, p.y - p.x*.6))*(.75 + .5*hz);
        bg += vec3(.025, .04, .15)*exp(-length(c*vec2(.8, 1.2))*2.6)*.7;
        vec3 col = 1. - exp(-I*vec3(.24, .30, 1.25));   // the site's own navy, leaning slightly to violet, turning silver where it is strongest
        col = mix(col, vec3(1.), smoothstep(.9, 3.2, I)*.75);
        col += vec3(1., .80, .62)*exp(-r*16.)*.38*(1. + flare);
        bg = mix(bg, vec3(.008, .02, .059), M*(1. - smoothstep(.3, .9, T)));
        col = bg*(1. - col) + col;
        // while it is still the icon, it carries the icon's own vignette; it fades as the window opens
        col *= mix(1. - .62*smoothstep(.35, .95, length(px/S)), 1. - .45*smoothstep(.5, 1.3, length(px/R.y)), open);
        // the icon's window: a rounded square that opens until there is no edge left
        float hw = mix(S*.5*smoothstep(.3, 1., A), max(R.x, R.y)*.8, open);
        float d = sdRB(px, vec2(hw), hw*2.*.225*(1. - open));
        col = mix(vec3(.008, .02, .059), col, smoothstep(1., -1., d));
        // before the icon is there: only a small light, breathing in the dark
        float rr = length(px/S - vec2(-.04, -.07));
        col += (vec3(.52, .58, 1.)*exp(-rr*7.)*.5*(1. - M*.6) + vec3(1., .98, .95)*exp(-rr*30.)*.9*(1. - M*.45))*smoothstep(0., .35, A)*(1. - smoothstep(.55, 1., A))*(1. + P*.35);
        // no white flood: the heart swells and glows, the gas around it brightens, and the page appears in the same light
        float ds = length((px - vec2(-.04, -.07)*k)/R.y), glow = smoothstep(.60, .86, T), glare = 0.;
        col += vec3(.16, .20, .58)*exp(-ds*2.4)*glow*.5 + vec3(.80, .83, 1.)*exp(-ds*10.)*glow*.45;
        // the end: the light never fades back; it keeps rising until it floods the whole screen
        float bl = smoothstep(.70, 1., T); bl = bl*bl*(3. - 2.*bl);
        col += (vec3(.10, .09, .42)*(.45 + 1.1*exp(-ds*1.2)) + vec3(.62, .64, 1.)*exp(-ds*3.2)*.55 + vec3(1.)*exp(-ds*8.)*.75)*bl*(1. - M*.25);
        col = mix(col, 1. - exp(-col*vec3(1.5, 1.4, 1.25)), bl*.6);
        col += (h1(gl_FragCoord.xy + T*61.) - .5)*.02*(1. - glare);
        gl_FragColor = vec4(col, 1.);
      }`;
  // one opening, used twice: when the site starts, and when the oneside star is touched
  const makeOpening = (cv) => {
    const gl = cv.getContext("webgl", { alpha: false, antialias: false, premultipliedAlpha: false });
    if (!gl) return null;
    const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(innerWidth * dpr), H = Math.round(innerHeight * dpr);
    cv.width = W; cv.height = H; gl.viewport(0, 0, W, H);
    const mk = (t, src) => { const sh = gl.createShader(t); gl.shaderSource(sh, src); gl.compileShader(sh); return sh; };
    const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }")); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, OPEN_FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const lp = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(pr, n);
    gl.uniform2f(u("R"), W, H); gl.uniform1f(u("S"), 104 * dpr); gl.uniform1f(u("K"), 0.24 * H);   // 0.24: the scale of the light behind every page (depth.js RIB_SC)   // 104 px: the size of the icon on the launch screen
    const uT = u("T"), uA = u("A"), uP = u("P"), uM = u("M"); gl.uniform1f(uM, 0);
    return (T, A = 1, P = 0, M = 0) => { gl.uniform1f(uT, T); gl.uniform1f(uA, A); gl.uniform1f(uP, P); gl.uniform1f(uM, M); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
  };
  const playOpening = (draw, onEnd, DUR = 3300) => {
    const t0 = performance.now(); let ended = false;
    const step = (now) => { const T = Math.min(1, (now - t0) / DUR); draw(T);
      if (T >= 0.995 && !ended) { ended = true; onEnd(); }
      if (T < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };

  /* ---------- Opening: it begins exactly where the app icon was. The icon's light wakes, its ribbons of light pour
     out past its edges and fill the screen, the heart flares, and the site is born from that light. ---------- */
  const intro = $(".opening");
  if (document.documentElement.classList.contains("open-on") && intro) {
    try { sessionStorage.setItem("bj-open", "1"); } catch {}
    const end = () => { intro.classList.add("out"); document.documentElement.classList.add("open-out"); setTimeout(() => intro.remove(), 1800); };
    const cv = document.createElement("canvas"); intro.appendChild(cv);
    const draw = makeOpening(cv);
    if (!draw) setTimeout(end, 300);
    else if (window.BJ_introAt != null) draw(window.BJ_introAt);
    else playOpening(draw, end);
  } else intro?.remove();

  /* ---------- The oneside star: everything goes dark, a small light appears and becomes the icon;
     touch it, and the opening plays again, exactly as when the site began. ---------- */
  window.BJ_openingAgain = ({ onTap, onEnd } = {}) => {
    const ov = document.createElement("div"); ov.className = "opening-again"; document.body.appendChild(ov);
    const cv = document.createElement("canvas"); ov.appendChild(cv);
    const hint = document.createElement("div"); hint.className = "oa-hint"; hint.textContent = t("bang.touch") || "Touch the light"; ov.appendChild(hint);
    const stop = (e) => e.preventDefault(), keys = (e) => { if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].includes(e.key)) e.preventDefault(); };
    addEventListener("wheel", stop, { passive: false }); addEventListener("touchmove", stop, { passive: false }); addEventListener("keydown", keys);
    const release = () => { removeEventListener("wheel", stop); removeEventListener("touchmove", stop); removeEventListener("keydown", keys); };
    const draw = makeOpening(cv);
    requestAnimationFrame(() => ov.classList.add("dark"));
    if (!draw) { setTimeout(() => { ov.remove(); release(); onEnd && onEnd(); }, 1200); return; }
    const G = .4;   // how far the light comes before you touch it: a glimmer, never the icon
    const dm = (T, A, P) => draw(T, A, P, 1);
    dm(0, 0, 0);
    const at = window.BJ_againAt;   // testing: [A] or [1, T]
    if (at) { dm(at[1] || 0, at.length > 1 ? at[0] : at[0]*G, 0); return; }
    let waiting = false, raf = 0;
    setTimeout(() => {   // the dark has settled: a light appears, and gathers into the icon
      const a0 = performance.now();
      const appear = (now) => {
        const A = Math.min(1, (now - a0) / 2600), e = A * A * (3 - 2 * A);
        const P = A >= 1 ? .5 + .5 * Math.sin((now - a0 - 2600) / 700) : 0;
        dm(0, e * G, P);
        if (A >= 1 && !waiting) { waiting = true; hint.classList.add("on"); }
        raf = requestAnimationFrame(appear);
      };
      raf = requestAnimationFrame(appear);
    }, 1200);
    const go = (e) => {
      if (!waiting) return; waiting = false; e && e.preventDefault();
      removeEventListener("pointerdown", go); removeEventListener("keydown", key);
      cancelAnimationFrame(raf); hint.classList.remove("on"); onTap && onTap();
      playOpening((T) => dm(T, Math.min(1, G + T*5.), 0), () => { ov.classList.add("out"); release(); setTimeout(() => { ov.remove(); onEnd && onEnd(); }, 1150); });
    };
    const key = (e) => { if (e.key === "Enter" || e.key === " ") go(e); };
    setTimeout(() => { addEventListener("pointerdown", go); addEventListener("keydown", key); }, 400);
  };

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

  /* ---------- Instagram, on an orbit: the account on its own card, every post on its own card.
     Set IG_FEED once to a Behold.so JSON feed (or any endpoint returning a list of posts): new posts then
     appear here by themselves. Until then the live profile embed sits on a single 3D card. ---------- */
  const IG_FEED = "https://feeds.behold.so/uan3eKGr1o9YrqzWhM2F";
  const igSec = $("#instagram");
  const reduceIG = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // a card that leans toward the pointer, with light gliding over it
  const tilt = (el, max) => {
    if (reduceIG || matchMedia("(pointer: coarse)").matches) return;
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--rx", ((0.5 - y) * max).toFixed(2) + "deg"); el.style.setProperty("--ry", ((x - 0.5) * max).toFixed(2) + "deg");
      el.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); el.style.setProperty("--my", (y * 100).toFixed(1) + "%");
    });
    el.addEventListener("pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  };
  if (igSec) tilt($(".igo-profile", igSec), 7);
  const igEmbed = () => {
    const st = $(".igo-stage", igSec); st.classList.add("igo-one");
    st.innerHTML = '<div class="igo-card igo-embed"><div class="ig-crop"><iframe src="https://www.instagram.com/bejustt.law/embed/" title="Bejustt on Instagram" loading="lazy" scrolling="no" allowtransparency="true"></iframe></div><i class="igo-sheen"></i></div>';
    const card = $(".igo-embed", st), crop = $(".ig-crop", st), fr = $("iframe", st);
    // Instagram's profile card has a white header above the posts: trim it and show two clean rows
    const fitIG = () => { const w = crop.clientWidth, HEAD = 162; if (!w) return;
      if (w >= 520) { crop.style.height = Math.round(w / 3) * 2 + 2 + "px"; fr.style.height = (HEAD + w * 1.4 + 120) + "px"; fr.style.marginTop = -HEAD + "px"; }
      else { crop.style.height = ""; fr.style.height = Math.round(w * 1.45 + 170) + "px"; fr.style.marginTop = ""; } };
    fitIG(); if ("ResizeObserver" in window) new ResizeObserver(fitIG).observe(crop); else addEventListener("resize", fitIG);
    tilt(card, 6);
  };
  const igOrbit = (j) => {
    const list = (Array.isArray(j) ? j : j.posts || j.data || []).filter((p) => p && (p.permalink || p.mediaUrl || p.media_url)).slice(0, 12);
    if (list.length < 2) return igEmbed();
    const st = $(".igo-stage", igSec);
    const fl = j.followersCount ?? j.followers_count, pc = j.mediaCount ?? j.media_count;
    const stats = $(".igo-stats", igSec);
    const putStats = () => {
      const D = window.BJ_I18N || {}, L = D[document.documentElement.lang] || D.en || {}, en = D.en || {}, nf = new Intl.NumberFormat(document.documentElement.lang);
      const parts = []; if (pc != null) parts.push(`<b>${nf.format(pc)}</b> ${esc(L["ig.po"] || en["ig.po"] || "posts")}`); if (fl != null) parts.push(`<b>${nf.format(fl)}</b> ${esc(L["ig.fl"] || en["ig.fl"] || "followers")}`);
      stats.innerHTML = parts.join('<span class="igo-dot"></span>'); stats.hidden = !parts.length; };
    putStats(); document.addEventListener("bj:lang", putStats);
    const dfmt = () => new Intl.DateTimeFormat(document.documentElement.lang, { day: "numeric", month: "long", year: "numeric" });
    st.innerHTML = '<div class="igo-ring">' + list.map((p, i) => {
      const img = p.sizes?.large?.mediaUrl || p.sizes?.medium?.mediaUrl || p.thumbnailUrl || p.thumbnail_url || p.mediaUrl || p.media_url || "";
      const vid = /VIDEO/i.test(p.mediaType || p.media_type || "") ? (p.mediaUrl || p.media_url || "") : "";
      const cap = (p.prunedCaption || p.caption || "").replace(/\s+/g, " ").trim().slice(0, 160);
      const ts = p.timestamp ? new Date(p.timestamp) : null;
      return `<a class="igo-card igo-post" data-i="${i}" ${vid ? `data-v="${esc(vid)}"` : ""} href="${esc(p.permalink || "https://instagram.com/bejustt.law")}" target="_blank" rel="noopener" aria-label="${esc(cap || "Instagram")}" draggable="false">
        <img src="${esc(img)}" alt="" ${i > 3 ? 'loading="lazy"' : ""} decoding="async" draggable="false">${vid ? '<span class="ig-play" aria-hidden="true"></span>' : ""}
        <span class="igo-cap">${ts && !isNaN(ts) ? `<time datetime="${esc(p.timestamp)}" data-t="${ts.getTime()}">${esc(dfmt().format(ts))}</time>` : ""}<span>${esc(cap)}</span></span><i class="igo-sheen"></i></a>`;
    }).join("") + "</div>";
    document.addEventListener("bj:lang", () => { const f = dfmt(); $$("time[data-t]", st).forEach((t) => (t.textContent = f.format(new Date(+t.dataset.t)))); });
    const cards = $$(".igo-post", st), N = cards.length;
    let pos = 0, target = 0, raf = 0, vis = false, hover = false, lastAct = 0, drag = null, moved = 0, playing = null;
    const nav = $(".igo-nav", igSec); nav.hidden = false;
    const go = (t) => { target = Math.max(0, Math.min(N - 1, Math.round(t))); lastAct = performance.now(); kick(); };
    $(".igo-prev", nav).addEventListener("click", () => go(target - 1));
    $(".igo-next", nav).addEventListener("click", () => go(target + 1));
    st.addEventListener("keydown", (e) => { if (e.key === "ArrowLeft") { go(target - 1); e.preventDefault(); } if (e.key === "ArrowRight") { go(target + 1); e.preventDefault(); } });
    st.addEventListener("pointerenter", () => (hover = true)); st.addEventListener("pointerleave", () => (hover = false));
    st.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, y: e.clientY, p: target, id: e.pointerId, lock: 0 }; moved = 0; });
    addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.lock && Math.abs(dx) + Math.abs(dy) > 8) drag.lock = Math.abs(dx) > Math.abs(dy) ? 1 : 2;
      if (drag.lock !== 1) return;
      moved = Math.max(moved, Math.abs(dx)); const w = cards[0].offsetWidth * 0.6;
      target = Math.max(-0.35, Math.min(N - 0.65, drag.p - dx / w)); lastAct = performance.now(); kick();
    }, { passive: true });
    const up = () => { if (!drag) return; drag = null; go(target); };
    addEventListener("pointerup", up); addEventListener("pointercancel", up);
    st.style.touchAction = "pan-y";
    cards.forEach((c, i) => {
      c.addEventListener("click", (e) => { if (moved > 8) { e.preventDefault(); return; } if (i !== Math.round(pos)) { e.preventDefault(); go(i); } });
      c.addEventListener("pointermove", (e) => { if (i !== Math.round(pos) || reduceIG) return; const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c._t = [(0.5 - y) * 8, (x - 0.5) * 10]; c.style.setProperty("--mx", (x * 100).toFixed(1) + "%"); c.style.setProperty("--my", (y * 100).toFixed(1) + "%"); kick(); });
      c.addEventListener("pointerleave", () => { c._t = null; kick(); });
    });
    // a video post plays, silently, while it is the one in front
    const play = (i) => {
      if (playing && playing !== cards[i]) { const v = $("video", playing); if (v) v.remove(); playing = null; }
      const c = cards[i]; if (!c || !c.dataset.v || reduceIG || playing === c) return;
      const v = document.createElement("video"); v.muted = true; v.loop = true; v.playsInline = true; v.autoplay = true; v.preload = "auto"; v.src = c.dataset.v;
      v.addEventListener("playing", () => v.classList.add("on")); c.insertBefore(v, c.children[1]); v.play().catch(() => {}); playing = c;
    };
    const lay = () => {
      const w = cards[0].offsetWidth, mob = st.clientWidth < 620;
      cards.forEach((c, i) => {
        const d = i - pos, ad = Math.abs(d), sd = Math.sign(d);
        const x = sd * (1 - Math.exp(-ad * 0.8)) * w * (mob ? 0.95 : 1.05) + d * w * 0.08;   // they bunch up as they recede around the orbit
        const z = -Math.min(ad, 4) * w * 0.55, y = Math.min(ad, 4) * Math.min(ad, 4) * -4;
        const ry = -Math.max(-1.6, Math.min(1.6, d)) * 30, tt = c._t && ad < 0.5 ? c._t : [0, 0];
        c.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${(ry + tt[1]).toFixed(2)}deg) rotateX(${tt[0].toFixed(2)}deg)`;
        c.style.opacity = Math.max(0, Math.min(1, 2.9 - ad)).toFixed(3);
        c.style.zIndex = String(100 - Math.round(ad * 10));
        c.style.setProperty("--dim", Math.min(0.62, ad * 0.3).toFixed(3));
        c.classList.toggle("on", ad < 0.5); c.tabIndex = ad < 0.5 ? 0 : -1;
        c.style.visibility = ad > 2.95 ? "hidden" : "";
      });
      $(".igo-prev", nav).disabled = target <= 0; $(".igo-next", nav).disabled = target >= N - 1;
    };
    const tick = () => {
      raf = 0; const k = reduceIG ? 1 : drag ? 0.35 : 0.085; pos += (target - pos) * k;
      if (Math.abs(target - pos) < 0.0015) pos = target;
      lay(); if (pos === Math.round(pos)) play(pos);
      if (pos !== target || cards.some((c) => c._t)) raf = requestAnimationFrame(tick);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
    // it turns by itself, slowly, while you are looking and not touching it
    setInterval(() => { if (!vis || hover || drag || document.hidden || reduceIG || performance.now() - lastAct < 9000) return; target = target >= N - 1 ? 0 : target + 1; kick(); }, 5200);
    new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (!vis && playing) { const v = $("video", playing); if (v) v.remove(); playing = null; } else if (vis) play(Math.round(pos)); }).observe(st);
    addEventListener("resize", kick);
    lay(); kick();
  };
  if (igSec && IG_FEED) fetch(IG_FEED).then((r) => r.json()).then(igOrbit).catch(igEmbed);
  else if (igSec) igEmbed();

  const all = () => { fillMenu(); fit(); drawDict(); logoize(); };
  document.addEventListener("bj:lang", () => setTimeout(all));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(all)); else setTimeout(all);
})();
