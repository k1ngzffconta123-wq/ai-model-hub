(() => {
  "use strict";
  const { el, icon, t } = AS;
  AS.tr([
    ["Templates", "Templates", "Plantillas"], ["Prompts, sites e agentes prontos para usar.", "Ready-to-use prompts, sites and agents.", "Prompts, sitios y agentes listos para usar."], ["Todos", "All", "Todos"], ["Buscar templates", "Search templates", "Buscar plantillas"],
    ["Usar", "Use", "Usar"], ["Ver site", "View site", "Ver sitio"], ["Adicionar agente", "Add agent", "Añadir agente"], ["Prompt", "Prompt", "Prompt"], ["Site", "Site", "Sitio"], ["Agente", "Agent", "Agente"],
    ["Copiar HTML", "Copy HTML", "Copiar HTML"], ["Baixar .html", "Download .html", "Descargar .html"], ["Editar no chat", "Edit in chat", "Editar en el chat"], ["Agente adicionado.", "Agent added.", "Agente añadido."], ["Copiado", "Copied", "Copiado"],
    ["Nenhum template encontrado.", "No templates found.", "No se encontraron plantillas."], ["Exemplos iniciais: edite assets/templates.js para publicar os seus.", "Starter examples: edit assets/templates.js to publish yours.", "Ejemplos iniciales: edita assets/templates.js para publicar los tuyos."],
    ["Discover", "Discover", "Descubrir"], ["Leaderboard de todos os modelos do catálogo.", "Leaderboard of every model in the catalog.", "Clasificación de todos los modelos del catálogo."], ["Buscar modelos", "Search models", "Buscar modelos"],
    ["Posição", "Rank", "Posición"], ["Modelo", "Model", "Modelo"], ["Provedor", "Provider", "Proveedor"], ["Uso aqui", "Usage here", "Uso aquí"], ["Pontuação", "Score", "Puntuación"], ["Todos os provedores", "All providers", "Todos los proveedores"],
    ["Ordem da sua lista", "Your list order", "Orden de tu lista"], ["Nome", "Name", "Nombre"], ["Mais usados aqui", "Most used here", "Más usados aquí"], ["Maior pontuação", "Highest score", "Mayor puntuación"], ["Mostrar mais", "Show more", "Mostrar más"],
    ["A lista fornecida não traz pontuações de benchmark, então a ordem padrão é a da sua lista. A coluna Pontuação aparece quando você adicionar score aos modelos em assets/models.js.", "The list you provided has no benchmark scores, so the default order is your list's. The Score column appears when you add score to the models in assets/models.js.", "La lista proporcionada no trae puntuaciones de benchmark, así que el orden predeterminado es el de tu lista. La columna Puntuación aparece cuando añadas score a los modelos en assets/models.js."],
    ["modelos", "models", "modelos"], ["provedores", "providers", "proveedores"], ["Fechar", "Close", "Cerrar"],
  ]);
  const pageEl = document.getElementById("page-view");
  const REG = {};
  AS.pages = { register(name, fn) { REG[name] = fn; }, show(name, arg) { pageEl.replaceChildren(); const wrap = el("div", "pg"); pageEl.append(wrap); if (REG[name]) REG[name](wrap, arg); AS.translateDom(pageEl); const sc = document.getElementById("landing-scroller"); if (sc) sc.scrollTop = 0; }, refresh() { if (!pageEl.hidden) AS.pages.show(AS.view(), AS.view() === "project" ? AS.state.activeProject : undefined); } };
  AS.pg = {
    head(title, sub, actions) { return el("div", "pg__head", null, [el("div", null, null, [el("h1", "pg__h", null, [title]), sub ? el("p", "pg__sub", null, [sub]) : null]), actions ? el("div", "pg__act", null, actions) : null]); },
    chips(items, cur, on) { const w = el("div", "pg__chips", { role: "tablist" }); items.forEach(([id, label]) => { const b = el("button", "chip" + (id === cur ? " is-on" : ""), { type: "button", role: "tab", "aria-selected": String(id === cur) }, [label]); b.addEventListener("click", () => on(id)); w.append(b); }); return w; },
    btn(label, ico, fn, primary) { const b = el("button", "ag__btn" + (primary ? " ag__btn--p" : ""), { type: "button" }, [ico ? icon(ico, 16) : null, label]); b.addEventListener("click", fn); return b; },
    search(ph, val, on) { const i = el("input", "ag__search", { type: "search", placeholder: ph, "aria-label": ph, value: val || "" }); i.addEventListener("input", () => on(i.value, i)); return i; },
    empty(msg, ico) { return el("div", "ag__empty", null, [el("div", "ag__empty-i", null, [icon(ico || "info", 28)]), el("p", null, null, [msg])]); },
  };

  // ---------- Templates ----------
  AS.pages.register("templates", (wrap) => {
    const all = window.TEMPLATE_CATALOG || []; let cat = "all", q = "";
    const cats = [["all", t("Todos")]].concat([...new Set(all.map((x) => x.category))].map((c) => [c, c]));
    const body = el("div"); const chipsHost = el("div");
    const search = AS.pg.search(t("Buscar templates"), "", (v) => { q = v; draw(); });
    wrap.append(AS.pg.head(t("Templates"), t("Prompts, sites e agentes prontos para usar."), [search]), chipsHost, body, el("p", "pg__note", null, [t("Exemplos iniciais: edite assets/templates.js para publicar os seus.")]));
    function draw() {
      chipsHost.replaceChildren(AS.pg.chips(cats, cat, (id) => { cat = id; draw(); }));
      const items = all.filter((x) => (cat === "all" || x.category === cat) && (!q || (x.title + " " + x.description).toLowerCase().includes(q.toLowerCase())));
      body.replaceChildren(); if (!items.length) { body.append(AS.pg.empty(t("Nenhum template encontrado."), "grid")); return; }
      const grid = el("div", "ag__grid"); body.append(grid);
      items.forEach((x) => {
        const ico = x.kind === "site" ? "globe" : x.kind === "agent" ? "bot" : "pencil";
        const act = x.kind === "site" ? [AS.pg.btn(t("Ver site"), "play", () => previewSite(x), true)] : x.kind === "agent" ? [AS.pg.btn(t("Adicionar agente"), "plus", () => { AS.agents.importConfig(x.agent); AS.toast(t("Agente adicionado.")); }, true)] : [AS.pg.btn(t("Usar"), "send", () => AS.chat.fill(x.prompt), true)];
        grid.append(el("div", "ag__card", null, [el("div", "ag__card-h", null, [el("span", "ag__em", null, [icon(ico, 22)]), el("div", null, null, [el("b", null, null, [x.title]), el("span", null, null, [t({ prompt: "Prompt", site: "Site", agent: "Agente" }[x.kind]) + " · " + x.category])])]), el("p", "ag__d", null, [x.description]), el("div", "ag__act", null, act)]));
      });
    }
    draw();
  });
  function previewSite(x) {
    const frame = el("iframe", "tp__frame", { sandbox: "", title: x.title, srcdoc: x.html });
    const cp = AS.pg.btn(t("Copiar HTML"), "copy", async () => { try { await navigator.clipboard.writeText(x.html); AS.toast(t("Copiado")); } catch (_) { AS.toast("—"); } });
    const dl = AS.pg.btn(t("Baixar .html"), "download", () => { const a = el("a", null, { href: URL.createObjectURL(new Blob([x.html], { type: "text/html" })), download: x.id + ".html" }); document.body.append(a); a.click(); a.remove(); });
    const ed = AS.pg.btn(t("Editar no chat"), "pencil", () => { L.close(); AS.chat.fill("Melhore e personalize este site para o meu negócio. Mantenha HTML e CSS em um único arquivo.\n\n```html\n" + x.html + "\n```"); }, true);
    const x2 = el("button", "gk-x", { type: "button", "aria-label": t("Fechar") }, [icon("x", 20)]);
    const box = el("div", "dlg dlg--w", { role: "dialog", "aria-label": x.title }, [el("div", "dlg__bar", null, [el("h3", null, null, [x.title]), x2]), frame, el("div", "dlg__foot", null, [cp, dl, ed])]);
    const L = AS.layer(box); x2.addEventListener("click", () => L.close());
  }

  // ---------- Discover (leaderboard) ----------
  AS.pages.register("discover", (wrap) => {
    const cat = AS.models.all.filter((m) => m.kind !== "auto"); const hasScore = cat.some((m) => Number.isFinite(m.score));
    let q = "", prov = "all", sort = hasScore ? "score" : "order", limit = 50;
    const usage = {}; AS.state.usage.forEach((u) => { usage[u.model] = (usage[u.model] || 0) + 1; });
    const provs = [...new Set(cat.map((m) => m.provider).filter(Boolean))].sort();
    const search = AS.pg.search(t("Buscar modelos"), "", (v) => { q = v; limit = 50; draw(); });
    const sp = el("select", "gk-select", { "aria-label": t("Provedor") }); sp.append(el("option", null, { value: "all" }, [t("Todos os provedores")])); provs.forEach((p) => sp.append(el("option", null, { value: p }, [p]))); sp.addEventListener("change", () => { prov = sp.value; limit = 50; draw(); });
    const ss = el("select", "gk-select", { "aria-label": "Sort" }); [["order", "Ordem da sua lista"], ["name", "Nome"], ["usage", "Mais usados aqui"]].concat(hasScore ? [["score", "Maior pontuação"]] : []).forEach(([v, l]) => ss.append(el("option", null, { value: v, selected: v === sort ? "" : null }, [t(l)]))); ss.addEventListener("change", () => { sort = ss.value; draw(); });
    const stats = el("div", "dsc__stats", null, [el("b", null, null, [String(cat.length)]), " " + t("modelos") + " · ", el("b", null, null, [String(provs.length)]), " " + t("provedores")]);
    const body = el("div", "dsc__body");
    wrap.append(AS.pg.head(t("Discover"), t("Leaderboard de todos os modelos do catálogo."), [search, sp, ss]), stats, body);
    if (!hasScore) wrap.append(el("p", "pg__note", null, [t("A lista fornecida não traz pontuações de benchmark, então a ordem padrão é a da sua lista. A coluna Pontuação aparece quando você adicionar score aos modelos em assets/models.js.")]));
    function draw() {
      let rows = cat.map((m, i) => ({ m, rank: i + 1 })).filter(({ m }) => (prov === "all" || m.provider === prov) && (!q || (m.name + " " + (m.provider || "")).toLowerCase().includes(q.toLowerCase())));
      if (sort === "name") rows.sort((a, b) => a.m.name.localeCompare(b.m.name)); else if (sort === "usage") rows.sort((a, b) => (usage[b.m.id] || 0) - (usage[a.m.id] || 0)); else if (sort === "score") rows.sort((a, b) => (b.m.score ?? -1) - (a.m.score ?? -1));
      body.replaceChildren(); const tbl = el("table", "dsc__t"); body.append(tbl);
      tbl.append(el("thead", null, null, [el("tr", null, null, [el("th", null, null, ["#"]), el("th", null, null, [t("Modelo")]), el("th", "dsc__hide", null, [t("Provedor")]), el("th", null, null, [t("Uso aqui")]), hasScore ? el("th", null, null, [t("Pontuação")]) : null, el("th")])]));
      const tb = el("tbody"); tbl.append(tb);
      rows.slice(0, limit).forEach(({ m, rank }, i) => {
        const use = el("button", "ag__btn dsc__use", { type: "button", "aria-label": t("Usar") + " " + m.name }, [icon("send", 14)]); use.addEventListener("click", () => { AS.models.select(m.id); AS.chat.newChat(); AS.toast(m.name); });
        tb.append(el("tr", null, null, [el("td", "dsc__n", null, [String(sort === "order" ? rank : i + 1)]), el("td", null, null, [el("span", "dsc__m", null, [AS.models.mark(m, false), el("span", null, null, [m.name])])]), el("td", "dsc__hide", null, [m.provider || "—"]), el("td", null, null, [String(usage[m.id] || 0)]), hasScore ? el("td", null, null, [Number.isFinite(m.score) ? String(m.score) : "—"]) : null, el("td", null, null, [use])]));
      });
      if (rows.length > limit) { const more = AS.pg.btn(t("Mostrar mais") + " (" + (rows.length - limit) + ")", null, () => { limit += 100; draw(); }); body.append(el("div", "dsc__more", null, [more])); }
      if (!rows.length) body.append(AS.pg.empty(t("Nenhum modelo encontrado."), "search"));
    }
    draw();
  });
})();
