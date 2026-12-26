(() => {
  "use strict";
  const { el, svg, icon, t } = AS;
  const CAT = Array.isArray(window.MODEL_CATALOG) ? window.MODEL_CATALOG : [];
  const FEATURED = Number.isInteger(window.MODEL_FEATURED_COUNT) ? window.MODEL_FEATURED_COUNT : 8;
  const PROV = window.MODEL_PROVIDERS || {};
  const CHUNK = 60;

  // class names copied from the Overchat capture so picker.css applies unchanged
  const P = "model-picker-module-scss-module__o2x4ba__";
  const PILL = "styles-module-scss-module__0-bCWG__";
  const RADIO = "styles-module-scss-module__2Mc9zW__";
  const PANEL = "styles-module-scss-module__qi4UVa__panel";
  const HP = "styles-module-scss-module__HpafxW__";

  AS.tr([
    ["Escolher modelo", "Choose model", "Elegir modelo"], ["Sem modelos", "No models", "Sin modelos"],
    ["Buscar modelos", "Search models", "Buscar modelos"], ["Nenhum modelo encontrado.", "No models match.", "Ningún modelo coincide."],
    ["Voltar", "Back", "Volver"], ["Fechar", "Close", "Cerrar"], ["Todos os modelos", "All models", "Todos los modelos"], ["Modelos", "Models", "Modelos"],
  ]);

  const TIER = {
    1: ["M6 11c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z", "M6 11v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4"],
    2: ["M6 6c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z", "M6 6v12c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-12", "M6 10c0 1.656 2.686 3 6 3s6 -1.344 6 -3", "M6 14c0 1.656 2.686 3 6 3s6 -1.344 6 -3"],
    3: ["M9 14c0 1.657 2.686 3 6 3s6 -1.343 6 -3s-2.686 -3 -6 -3s-6 1.343 -6 3z", "M9 14v4c0 1.656 2.686 3 6 3s6 -1.344 6 -3v-4", "M3 6c0 1.072 1.144 2.062 3 2.598s4.144 .536 6 0c1.856 -.536 3 -1.526 3 -2.598c0 -1.072 -1.144 -2.062 -3 -2.598s-4.144 -.536 -6 0c-1.856 .536 -3 1.526 -3 2.598z", "M3 6v10c0 .888 .772 1.45 2 2", "M3 11c0 .888 .772 1.45 2 2"],
  };
  const tierIcon = (n) => svg("svg", { "aria-hidden": "true", "data-tier": String(n), fill: "none", stroke: "currentColor", "stroke-linecap": "round", "stroke-linejoin": "round", "stroke-width": "2", viewBox: "0 0 24 24" }, (TIER[n] || TIER[1]).map((d) => svg("path", { d })));
  function superchat() {
    const r = [["-180", "30.8249", "20.4752", "30.8249", "20.4752"], ["-135", "25.1593", "28.7529", "25.1593", "28.7529"], ["-90", "15.3001", "30.6001", "15.3001", "30.6001"], ["-45", "7.02194", "24.9346", "7.02194", "24.9346"]]
      .map(([rot, cx, cy, x, y]) => svg("rect", { height: "5.4", rx: "2.7", width: "25.65", x, y, transform: `rotate(${rot} ${cx} ${cy})` }));
    return svg("svg", { "aria-hidden": "true", class: HP + "mark", "data-icon": "superchat", focusable: "false", viewBox: "0 0 36 36" }, [svg("g", { class: HP + "group", fill: "currentColor" }, r)]);
  }
  function mark(m, wrapped) {
    const w = el("span", wrapped ? P + "mark" + (m.kind === "auto" ? " " + P + "markAvatar" : "") : "mp-chipmark");
    if (m.kind === "auto") w.append(superchat());
    else if (m.icon) w.append(el("img", "cl-model-icon cl-brand-image" + (/\.(png|webp|jpe?g)$/i.test(m.icon) ? " is-raster" : ""), { alt: "", "aria-hidden": "true", draggable: "false", width: "18", height: "18", loading: "lazy", src: "assets/" + m.icon }));
    else w.append(el("span", "mp-mono", null, [m.name.trim().charAt(0).toUpperCase()]));
    return w;
  }

  // ---------- catalog access ----------
  const byId = new Map(CAT.map((m) => [m.id, m]));
  AS.models = {
    all: CAT, byId, providers: PROV, mark,
    selected() { return byId.get(AS.state.settings.model) || byId.get("auto") || CAT[0] || null; },
    select(id) { if (!byId.has(id)) return; AS.state.settings.model = id; AS.save(); AS.renderChips(); },
  };
  AS.renderChips = () => {
    const m = AS.models.selected();
    document.querySelectorAll("[data-model-chip]").forEach((chip) => {
      const ic = chip.querySelector("[data-model-chip-icon]"), nm = chip.querySelector("[data-model-chip-name]");
      ic.replaceChildren();
      if (!m) { nm.textContent = t("Sem modelos"); chip.disabled = true; return; }
      chip.disabled = false; ic.append(mark(m, false)); nm.textContent = m.name;
    });
  };

  // ---------- popover / sheet ----------
  let open = null;
  const isMobile = () => typeof window.matchMedia === "function" && window.matchMedia("(max-width: 639px)").matches;

  function row(m, checked) {
    const b = el("button", P + "row", { type: "button", role: "radio", "aria-checked": String(checked), "data-described": "", tabindex: checked ? "0" : "-1", "data-id": m.id });
    b.append(el("span", P + "radio", null, [el("span", RADIO + "mark", { "aria-hidden": "true", "data-state": checked ? "checked" : "unchecked" }, [el("span", RADIO + "box", null, [el("span")])])]));
    b.append(el("span", P + "rowIcon", null, [mark(m, true)]));
    const top = el("span", P + "rowTop", null, [el("span", P + "rowName", null, [m.name])]);
    if (m.badges && m.badges.length) {
      const bg = el("span", PILL + "root " + P + "rowBadges");
      m.badges.forEach((x) => bg.append(el("span", PILL + "pill " + PILL + x, null, [x.charAt(0).toUpperCase() + x.slice(1)])));
      top.append(bg);
    }
    const label = m.kind === "auto" ? "Charged at the rates of the model it picks" : m.credits;
    if (label) top.append(el("span", P + "rowMeta", null, [el("span", "inline-flex", { role: "img", tabindex: "0", "aria-label": label, title: label }, [tierIcon(Number(m.tier) || 1)])]));
    const desc = el("span", P + "rowDescription", null, [m.desc || ""]);
    b.append(el("span", P + "rowBody", null, [top, desc]));
    return b;
  }

  function openPicker(chip, opts) {
    if (open) { closePicker(); return; }
    if (!CAT.length) return;
    opts = opts || {};
    const mobile = isMobile();
    const overlay = el("div", "mp-overlay", { "data-mobile": String(mobile) });
    const pos = el("div", "mp-pos");
    const panel = el("div", PANEL + " " + P + "panel mp-scope" + (AS.isDark() ? "" : " mp-light"), { role: "dialog", "aria-label": t("Modelos"), "data-state": "open", tabindex: "-1" });
    const header = el("header", P + "sheetHeader mp-head");
    const list = el("div", P + "list", { role: "radiogroup", "aria-label": t("Modelos") });
    const shell = el("div", P + "scrollShell", null, [list]);
    panel.append(el("div", P + "mp", { "data-section": "models" }, [header, el("div", P + "viewport", null, [el("div", P + "content", null, [el("div", P + "main", null, [shell])])])]));
    pos.append(panel); overlay.append(pos); document.body.append(overlay);
    const ctx = open = { overlay, chip, pos, panel, header, list, view: mobile ? "all" : "featured", query: "", searching: false, mobile, opts, items: [], shown: 0, io: null,
      selectedId: opts.selectedId || (AS.models.selected() || {}).id };
    chip.setAttribute("aria-expanded", "true");
    renderHeader(); renderList(); place();
    overlay.addEventListener("mousedown", (e) => { if (!pos.contains(e.target)) closePicker(); });
    ctx.onKey = (e) => {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); closePicker(); return; }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const rows = [...list.querySelectorAll("button." + P + "row")]; if (!rows.length) return;
        const i = rows.indexOf(document.activeElement);
        e.preventDefault(); rows[e.key === "ArrowDown" ? Math.min(rows.length - 1, i + 1) : Math.max(0, i <= 0 ? 0 : i - 1)].focus();
      }
    };
    document.addEventListener("keydown", ctx.onKey, true);
    ctx.onResize = () => closePicker(); window.addEventListener("resize", ctx.onResize);
    const f = list.querySelector('[aria-checked="true"]') || list.querySelector("button"); if (f) { f.focus({ preventScroll: true }); f.scrollIntoView({ block: "nearest" }); }
  }

  function place() {
    const { chip, pos, panel, mobile } = open; if (mobile) return;
    const r = chip.getBoundingClientRect(), mg = 8, width = 360;
    const above = r.top - mg, below = window.innerHeight - r.bottom - mg;
    const side = above >= Math.min(480, below) ? "top" : "bottom";
    const avail = Math.max(200, (side === "top" ? above : below) - mg);
    pos.style.left = Math.min(Math.max(mg, r.left), Math.max(mg, window.innerWidth - width - mg)) + "px";
    if (side === "top") { pos.style.bottom = window.innerHeight - r.top + mg + "px"; pos.style.top = "auto"; } else { pos.style.top = r.bottom + mg + "px"; pos.style.bottom = "auto"; }
    panel.style.setProperty("--radix-popover-content-available-height", avail + "px"); panel.setAttribute("data-side", side);
  }

  function iconBtn(label, name, fn) { const b = el("button", "mp-iconbtn", { type: "button", "aria-label": label }, [icon(name)]); b.addEventListener("click", fn); return b; }
  function renderHeader() {
    const h = open.header; h.replaceChildren();
    if (open.view === "all" && !open.mobile && !open.searching) h.append(iconBtn(t("Voltar"), "back", () => { open.view = "featured"; open.query = ""; renderHeader(); renderList(); }));
    if (open.searching) {
      const i = el("input", "mp-search", { type: "search", placeholder: t("Buscar modelos"), "aria-label": t("Buscar modelos"), autocomplete: "off", value: open.query });
      i.addEventListener("input", () => { open.query = i.value; if (open.view !== "all") open.view = "all"; renderList(); });
      h.append(i); queueMicrotask(() => i.focus());
    } else {
      h.append(el("span", "mp-title", null, [open.view === "all" && !open.mobile ? t("Todos os modelos") : t("Modelos")]));
      h.append(iconBtn(t("Buscar modelos"), "search", () => { open.searching = true; renderHeader(); }));
    }
    h.append(iconBtn(t("Fechar"), "x", () => { if (open.searching) { open.searching = false; open.query = ""; renderHeader(); renderList(); } else closePicker(); }));
  }

  function renderList() {
    const c = open; c.list.replaceChildren(); if (c.io) { c.io.disconnect(); c.io = null; }
    const q = c.query.trim().toLowerCase();
    c.items = c.view === "featured" && !q ? CAT.slice(0, FEATURED) : CAT.filter((m) => !q || (m.name + " " + (m.provider || "") + " " + (m.desc || "")).toLowerCase().includes(q));
    c.shown = 0;
    if (!c.items.length) { c.list.append(el("div", "mp-empty", null, [t("Nenhum modelo encontrado.")])); return; }
    appendChunk();
    if (c.view === "featured" && !q && CAT.length > FEATURED) {
      const all = el("button", P + "row " + P + "allModelsRow", { type: "button", "data-all": "" });
      all.append(el("span", P + "radio", { "aria-hidden": "true" }));
      all.append(el("span", P + "rowIcon", null, [svg("svg", { "aria-hidden": "true", fill: "currentColor", viewBox: "0 0 24 24" }, [svg("path", { d: "M3.00049 19.1H21.0005V21H3.00049V19.1ZM3.00049 11.05H21.0005V12.95H3.00049V11.05ZM3.00049 3H21.0005V4.9H3.00049V3Z" })])]));
      all.append(el("span", P + "rowName", null, [t("Todos os modelos")]), el("span", P + "rowMeta", null, [String(CAT.length)]), el("span", P + "allModelsChevron", { "aria-hidden": "true" }, [icon("chevron")]));
      all.addEventListener("click", () => { c.view = "all"; renderHeader(); renderList(); const f = c.list.querySelector('[aria-checked="true"]') || c.list.querySelector("button"); if (f) f.focus(); });
      c.list.append(all);
    }
  }
  function appendChunk() {
    const c = open; if (!c) return;
    const old = c.list.querySelector(".mp-sentinel"); if (old) old.remove();
    const end = Math.min(c.items.length, c.shown + CHUNK);
    const hasSel = c.items.some((m) => m.id === c.selectedId);
    for (let i = c.shown; i < end; i++) {
      const m = c.items[i], r = row(m, m.id === c.selectedId);
      if (!hasSel && i === 0) r.tabIndex = 0;
      r.addEventListener("click", () => { const cb = c.opts.onSelect, chip = c.chip; closePicker(); if (cb) cb(m); else AS.models.select(m.id); chip.focus(); });
      c.list.append(r);
    }
    c.shown = end;
    if (end < c.items.length) {
      const s = el("div", "mp-sentinel", { "aria-hidden": "true" }); c.list.append(s);
      if (typeof IntersectionObserver === "function") {
        c.io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { c.io.disconnect(); appendChunk(); } }, { rootMargin: "300px" }); c.io.observe(s);
      } else appendChunk();
    }
  }
  function closePicker() {
    if (!open) return;
    const { overlay, chip, onKey, onResize, io } = open;
    if (io) io.disconnect();
    document.removeEventListener("keydown", onKey, true); window.removeEventListener("resize", onResize);
    overlay.remove(); chip.setAttribute("aria-expanded", "false"); open = null;
  }
  AS.picker = { open: openPicker, close: closePicker };
  document.addEventListener("click", (e) => { const c = e.target.closest("[data-model-chip]"); if (c) { e.preventDefault(); openPicker(c); } });
})();
