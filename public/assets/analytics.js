(() => {
  "use strict";
  const { el, svg, icon, t } = AS;
  AS.tr([
    ["Analytics", "Analytics", "Analíticas"], ["Uso, créditos e cobrança calculados a partir do que este navegador registrou.", "Usage, credits and billing computed from what this browser recorded.", "Uso, créditos y facturación calculados a partir de lo que este navegador registró."],
    ["7 dias", "7 days", "7 días"], ["30 dias", "30 days", "30 días"], ["90 dias", "90 days", "90 días"], ["Exportar CSV", "Export CSV", "Exportar CSV"], ["Exportar resumo", "Export summary", "Exportar resumen"],
    ["Tokens no período", "Tokens in period", "Tokens en el período"], ["Média de tokens por dia", "Average tokens per day", "Promedio de tokens por día"], ["Mensagens da IA", "AI replies", "Respuestas de la IA"], ["Suas mensagens", "Your messages", "Tus mensajes"],
    ["Chats", "Chats", "Chats"], ["Agentes criados", "Agents created", "Agentes creados"], ["Projetos criados", "Projects created", "Proyectos creados"], ["Sites criados", "Sites created", "Sitios creados"], ["Arquivos na biblioteca", "Library files", "Archivos en la biblioteca"],
    ["entrada", "input", "entrada"], ["saída", "output", "salida"], ["no período", "in period", "en el período"], ["total", "total", "total"], ["dias ativos", "active days", "días activos"],
    ["Tokens por dia", "Tokens per day", "Tokens por día"], ["Respostas por dia", "Replies per day", "Respuestas por día"], ["Modelos mais usados", "Most used models", "Modelos más usados"], ["Provedores", "Providers", "Proveedores"], ["Atividade por hora", "Activity by hour", "Actividad por hora"],
    ["Modos de velocidade", "Speed modes", "Modos de velocidad"], ["Latência média por modelo", "Average latency per model", "Latencia media por modelo"], ["Agentes mais usados", "Most used agents", "Agentes más usados"],
    ["Créditos e uso do plano", "Credits and plan usage", "Créditos y uso del plan"], ["Cobrança (billing)", "Billing", "Facturación"], ["Plano atual", "Current plan", "Plan actual"], ["Preço", "Price", "Precio"], ["Próxima cobrança", "Next charge", "Próximo cobro"],
    ["Faturas", "Invoices", "Facturas"], ["Cobrança não configurada neste site.", "Billing is not configured on this site.", "La facturación no está configurada en este sitio."], ["Gerenciar plano", "Manage plan", "Gestionar plan"],
    ["Cota mensal de créditos não configurada (config.js → billing).", "Monthly credit quota not configured (config.js → billing).", "Cuota mensual de créditos no configurada (config.js → billing)."], ["Custo estimado", "Estimated cost", "Costo estimado"], ["não configurado", "not configured", "no configurado"],
    ["Seus dados", "Your data", "Tus datos"], ["Nome", "Name", "Nombre"], ["E-mail", "Email", "Correo"], ["Idioma", "Language", "Idioma"], ["Tema", "Theme", "Tema"], ["Zoom", "Zoom", "Zoom"], ["Primeiro uso", "First use", "Primer uso"], ["Última atividade", "Last activity", "Última actividad"], ["Sequência (dias seguidos)", "Streak (days in a row)", "Racha (días seguidos)"],
    ["Armazenamento local", "Local storage", "Almacenamiento local"], ["Biblioteca (IndexedDB)", "Library (IndexedDB)", "Biblioteca (IndexedDB)"], ["Visitante", "Guest", "Invitado"],
    ["Tokens marcados com ≈ são estimados (caracteres ÷ 4) quando o backend não informa usage.", "Tokens marked ≈ are estimated (characters ÷ 4) when the backend reports no usage.", "Los tokens marcados con ≈ son estimados (caracteres ÷ 4) cuando el backend no informa usage."],
    ["Sem dados no período. Envie mensagens para ver os gráficos.", "No data in this period. Send messages to see the charts.", "Sin datos en el período. Envía mensajes para ver los gráficos."], ["Estimado", "Estimated", "Estimado"], ["Informado pelo backend", "Reported by backend", "Informado por el backend"],
  ]);
  const COL = ["#2f5bff", "#8b5cf6", "#00b8a9", "#ff9d00", "#ff3fa4", "#00c37a", "#ffd400", "#7a7a7a"];
  const DAY = 864e5, sod = (ts) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0);

  // ---------- SVG chart helpers ----------
  function chartBox(w, h) { return svg("svg", { viewBox: `0 0 ${w} ${h}`, class: "an__svg", role: "img", preserveAspectRatio: "xMidYMid meet" }); }
  const tx = (x, y, s, o) => { const n = svg("text", Object.assign({ x, y, class: "an__tx" }, o || {})); n.textContent = s; return n; };
  function niceMax(v) { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
  function barChart(days, series, labels) { // stacked vertical bars; series=[{name,color,values[]}]
    const W = 640, H = 220, L = 44, B = 26, T = 10, R = 8, s = chartBox(W, H); const tot = days.map((_, i) => sum(series, (x) => x.values[i])); const max = niceMax(Math.max(...tot, 1));
    for (let g = 0; g <= 4; g++) { const y = T + (H - T - B) * (1 - g / 4); s.append(svg("line", { x1: L, x2: W - R, y1: y, y2: y, class: "an__grid" }), tx(L - 6, y + 4, AS.fmtNum(max * g / 4), { "text-anchor": "end" })); }
    const bw = (W - L - R) / days.length;
    days.forEach((d, i) => { let y = H - B; series.forEach((se) => { const hh = (se.values[i] / max) * (H - T - B); if (hh > 0) { const r = svg("rect", { x: L + i * bw + bw * 0.14, y: y - hh, width: bw * 0.72, height: hh, fill: se.color, rx: 2 }); const tt = svg("title"); tt.textContent = labels[i] + " · " + se.name + ": " + AS.fmtNum(se.values[i]); r.append(tt); s.append(r); y -= hh; } }); });
    const step = Math.ceil(days.length / 8); days.forEach((d, i) => { if (i % step === 0) s.append(tx(L + i * bw + bw / 2, H - 8, labels[i].slice(0, 5), { "text-anchor": "middle" })); }); return s;
  }
  function lineChart(days, values, labels, color) {
    const W = 640, H = 200, L = 44, B = 26, T = 10, R = 10, s = chartBox(W, H), max = niceMax(Math.max(...values, 1)), n = Math.max(1, days.length - 1);
    for (let g = 0; g <= 4; g++) { const y = T + (H - T - B) * (1 - g / 4); s.append(svg("line", { x1: L, x2: W - R, y1: y, y2: y, class: "an__grid" }), tx(L - 6, y + 4, AS.fmtNum(max * g / 4), { "text-anchor": "end" })); }
    const pts = values.map((v, i) => [L + (W - L - R) * i / n, T + (H - T - B) * (1 - v / max)]);
    s.append(svg("path", { d: "M" + pts.map((p) => p.join(",")).join(" L") + ` L${pts[pts.length - 1][0]},${H - B} L${pts[0][0]},${H - B}Z`, fill: color, opacity: ".14" }), svg("path", { d: "M" + pts.map((p) => p.join(",")).join(" L"), fill: "none", stroke: color, "stroke-width": 2, "stroke-linejoin": "round" }));
    pts.forEach((p, i) => { const c = svg("circle", { cx: p[0], cy: p[1], r: 3, fill: color }); const tt = svg("title"); tt.textContent = labels[i] + ": " + AS.fmtNum(values[i]); c.append(tt); s.append(c); });
    const step = Math.ceil(days.length / 8); days.forEach((d, i) => { if (i % step === 0) s.append(tx(pts[i][0], H - 8, labels[i].slice(0, 5), { "text-anchor": "middle" })); }); return s;
  }
  function hbars(items, fmt) { // [{label,value,color}]
    const box = el("div", "an__hb"); const max = Math.max(...items.map((x) => x.value), 1);
    items.forEach((x, i) => box.append(el("div", "an__hbr", null, [el("span", "an__hbl", { title: x.label }, [AS.clip(x.label, 28)]), el("span", "an__hbt", null, [el("i", null, { style: `width:${Math.max(2, (x.value / max) * 100)}%;background:${x.color || COL[i % COL.length]}` })]), el("span", "an__hbv", null, [fmt ? fmt(x.value) : AS.fmtNum(x.value)])])));
    return box;
  }
  function donut(items) {
    const total = sum(items, (x) => x.value) || 1, R = 56, C = 2 * Math.PI * R, s = chartBox(150, 150); let off = 0;
    s.append(svg("circle", { cx: 75, cy: 75, r: R, fill: "none", stroke: "currentColor", "stroke-opacity": ".1", "stroke-width": 22 }));
    items.forEach((x, i) => { const len = (x.value / total) * C; const c = svg("circle", { cx: 75, cy: 75, r: R, fill: "none", stroke: COL[i % COL.length], "stroke-width": 22, "stroke-dasharray": `${len} ${C - len}`, "stroke-dashoffset": -off, transform: "rotate(-90 75 75)" }); const tt = svg("title"); tt.textContent = x.label + ": " + AS.fmtNum(x.value); c.append(tt); s.append(c); off += len; });
    s.append(tx(75, 80, AS.fmtNum(total), { "text-anchor": "middle", class: "an__big" }));
    const legend = el("ul", "an__leg"); items.forEach((x, i) => legend.append(el("li", null, null, [el("i", null, { style: "background:" + COL[i % COL.length] }), el("span", null, null, [AS.clip(x.label, 22)]), el("b", null, null, [Math.round((x.value / total) * 100) + "%"])])));
    return el("div", "an__donut", null, [s, legend]);
  }
  const hist = (values, labels) => { const W = 640, H = 150, L = 8, B = 22, T = 8, s = chartBox(W, H), max = Math.max(...values, 1), bw = (W - L * 2) / values.length; values.forEach((v, i) => { const hh = (v / max) * (H - T - B); const r = svg("rect", { x: L + i * bw + bw * 0.12, y: H - B - hh, width: bw * 0.76, height: Math.max(hh, v ? 2 : 0), fill: COL[0], opacity: v ? 1 : 0.18, rx: 2 }); const tt = svg("title"); tt.textContent = labels[i] + "h: " + v; r.append(tt); s.append(r); if (i % 3 === 0) s.append(tx(L + i * bw + bw / 2, H - 6, labels[i], { "text-anchor": "middle" })); }); return s; };

  // ---------- page ----------
  AS.pages.register("analytics", (wrap) => {
    let days = 30; const body = el("div", "an");
    const rangeSel = el("select", "gk-select", { "aria-label": "range" }); [[7, "7 dias"], [30, "30 dias"], [90, "90 dias"]].forEach(([v, l]) => rangeSel.append(el("option", null, { value: String(v), selected: v === days ? "" : null }, [t(l)]))); rangeSel.addEventListener("change", () => { days = Number(rangeSel.value); draw(); });
    const csv = AS.pg.btn(t("Exportar CSV"), "download", () => exportCsv(), false), sumBtn = AS.pg.btn(t("Exportar resumo"), "download", () => exportSummary(), false);
    wrap.append(AS.pg.head(t("Analytics"), t("Uso, créditos e cobrança calculados a partir do que este navegador registrou."), [rangeSel, csv, sumBtn]), body);
    const dl = (name, data, mime) => { const a = el("a", null, { href: URL.createObjectURL(new Blob([data], { type: mime })), download: name }); document.body.append(a); a.click(); a.remove(); };
    const slice = () => { const from = sod(Date.now()) - (days - 1) * DAY; return AS.state.usage.filter((u) => u.ts >= from); };
    function exportCsv() { const rows = [["timestamp", "model", "provider", "mode", "tool", "agent", "project", "tokens_in", "tokens_out", "estimated", "latency_ms"]].concat(slice().map((u) => [new Date(u.ts).toISOString(), u.modelName || u.model, u.provider || "", u.mode || "", u.tool || "", u.agentId || "", u.projectId || "", u.in, u.out, u.est ? 1 : 0, u.ms || ""])); dl("assistent-usage.csv", rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(",")).join("\n"), "text/csv"); }
    function exportSummary() { dl("assistent-summary.json", JSON.stringify(summary(), null, 2), "application/json"); }
    function summary() { const u = slice(); return { periodDays: days, tokensIn: sum(u, (x) => x.in), tokensOut: sum(u, (x) => x.out), replies: u.length, chats: AS.state.chats.length, agents: AS.state.agents.length, projects: AS.state.projects.length, plan: AS.plan().id, generatedAt: new Date().toISOString() }; }
    async function draw() {
      body.replaceChildren(); const u = slice(), now = sod(Date.now()), dayList = Array.from({ length: days }, (_, i) => now - (days - 1 - i) * DAY), labels = dayList.map((d) => AS.fmtDate(d, { day: "2-digit", month: "2-digit" }));
      const tin = sum(u, (x) => x.in), tout = sum(u, (x) => x.out), tot = tin + tout, estAny = u.some((x) => x.est);
      const activeDays = new Set(u.map((x) => sod(x.ts))).size, userMsgs = sum(AS.state.chats, (c) => c.messages.filter((m) => m.role === "user").length);
      const lib = await AS.lib.all(), libBytes = sum(lib, (i) => i.size || 0);
      const kpi = (label, value, sub, ico) => el("div", "an__kpi", null, [el("div", "an__kl", null, [icon(ico || "chart", 16), label]), el("div", "an__kv", null, [value]), sub ? el("div", "an__ks", null, [sub]) : null]);
      const k = el("div", "an__kpis"); body.append(k);
      k.append(kpi(t("Tokens no período"), (estAny ? "≈ " : "") + AS.fmtNum(tot), AS.fmtNum(tin) + " " + t("entrada") + " · " + AS.fmtNum(tout) + " " + t("saída"), "chart"),
        kpi(t("Média de tokens por dia"), (estAny ? "≈ " : "") + AS.fmtNum(tot / days), activeDays + " " + t("dias ativos"), "chart"),
        kpi(t("Mensagens da IA"), AS.fmtNum(u.length), t("no período"), "chat"), kpi(t("Suas mensagens"), AS.fmtNum(userMsgs), t("total"), "pencil"),
        kpi(t("Chats"), AS.fmtNum(AS.state.chats.length), t("total"), "chat"), kpi(t("Agentes criados"), AS.fmtNum(AS.state.agents.length), t("total"), "bot"),
        kpi(t("Projetos criados"), AS.fmtNum(AS.state.projects.length), t("total"), "folder"), kpi(t("Sites criados"), AS.fmtNum(AS.state.projects.filter((p) => p.kind === "site").length), t("total"), "globe"),
        kpi(t("Arquivos na biblioteca"), AS.fmtNum(lib.length), AS.fmtBytes(libBytes), "file"));
      const card = (title, node, cls) => el("section", "an__card " + (cls || ""), null, [el("h3", null, null, [title]), node]);
      if (!u.length) body.append(card(t("Tokens por dia"), AS.pg.empty(t("Sem dados no período. Envie mensagens para ver os gráficos."), "chart")));
      else {
        const byDay = (f) => dayList.map((d) => sum(u.filter((x) => sod(x.ts) === d), f));
        body.append(card(t("Tokens por dia"), barChart(dayList, [{ name: t("entrada"), color: COL[0], values: byDay((x) => x.in) }, { name: t("saída"), color: COL[1], values: byDay((x) => x.out) }], labels), "an__wide"));
        body.append(card(t("Respostas por dia"), lineChart(dayList, byDay(() => 1), labels, COL[2]), "an__wide"));
        const grp = (f, val) => { const m = {}; u.forEach((x) => { const key = f(x) || "—"; m[key] = (m[key] || 0) + (val ? val(x) : 1); }); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
        const g2 = el("div", "an__two");
        g2.append(card(t("Modelos mais usados"), hbars(grp((x) => x.modelName || x.model).slice(0, 8).map(([label, value]) => ({ label, value })))));
        g2.append(card(t("Provedores"), donut(grp((x) => x.provider).slice(0, 8).map(([label, value]) => ({ label, value })))));
        g2.append(card(t("Atividade por hora"), hist(Array.from({ length: 24 }, (_, h) => u.filter((x) => new Date(x.ts).getHours() === h).length), Array.from({ length: 24 }, (_, h) => String(h).padStart(2, "0")))));
        g2.append(card(t("Modos de velocidade"), donut(grp((x) => x.mode).map(([label, value]) => ({ label, value })))));
        const lat = {}; u.filter((x) => x.ms).forEach((x) => { const k2 = x.modelName || x.model; (lat[k2] = lat[k2] || []).push(x.ms); });
        const latItems = Object.entries(lat).map(([label, a]) => ({ label, value: sum(a, (v) => v) / a.length })).sort((a, b) => b.value - a.value).slice(0, 8);
        if (latItems.length) g2.append(card(t("Latência média por modelo"), hbars(latItems, (v) => (v / 1000).toFixed(1) + " s")));
        const ag = grp((x) => { const a = AS.state.agents.find((y) => y.id === x.agentId); return a ? a.name : ""; }).filter(([k2]) => k2 !== "—"); if (ag.length) g2.append(card(t("Agentes mais usados"), hbars(ag.slice(0, 8).map(([label, value]) => ({ label, value })))));
        body.append(g2);
      }
      // credits + billing (all values come from config.js; nothing is invented)
      const B = AS.CFG.billing || {}, plan = AS.plan(); const credBox = el("div", "an__cred");
      if (B.creditsMonthly && B.tokensPerCredit) { const used = tot / B.tokensPerCredit, pct = Math.min(100, (used / B.creditsMonthly) * 100); credBox.append(el("div", "an__bar", null, [el("i", null, { style: "width:" + pct + "%" })]), el("p", null, null, [AS.fmtNum(used) + " / " + AS.fmtNum(B.creditsMonthly) + " (" + Math.round(pct) + "%)"])); } else credBox.append(el("p", "pg__note", null, [t("Cota mensal de créditos não configurada (config.js → billing).")]));
      if (B.pricePer1kTokens) credBox.append(el("p", null, null, [t("Custo estimado") + ": " + new Intl.NumberFormat(AS.langInfo().code, { style: "currency", currency: B.currency || "BRL" }).format((tot / 1000) * B.pricePer1kTokens)]));
      body.append(card(t("Créditos e uso do plano"), credBox));
      const bill = el("div", "an__bill", null, [el("div", "an__kvr", null, [el("span", null, null, [t("Plano atual")]), el("b", null, null, [plan.name])]), el("div", "an__kvr", null, [el("span", null, null, [t("Preço")]), el("b", null, null, [plan.price || t("não configurado")])]), el("div", "an__kvr", null, [el("span", null, null, [t("Próxima cobrança")]), el("b", null, null, [B.nextCharge ? AS.fmtDate(new Date(B.nextCharge).getTime(), { dateStyle: "medium" }) : t("não configurado")])])]);
      const inv = Array.isArray(B.invoices) ? B.invoices : []; bill.append(el("h4", null, null, [t("Faturas")]));
      if (inv.length) { const ul = el("ul", "an__inv"); inv.forEach((i) => ul.append(el("li", null, null, [el("span", null, null, [i.date || ""]), el("span", null, null, [i.description || ""]), el("b", null, null, [i.amount || ""])]))); bill.append(ul); } else bill.append(el("p", "pg__note", null, [t("Cobrança não configurada neste site.")]));
      bill.append(AS.pg.btn(t("Gerenciar plano"), "card", () => AS.pricing.open("analytics"), true)); body.append(card(t("Cobrança (billing)"), bill));
      // all user info
      const sd = AS.state, uu = sd.user, last = u.length ? Math.max(...u.map((x) => x.ts)) : 0; let streak = 0; const act = new Set(sd.usage.map((x) => sod(x.ts))); for (let d = sod(Date.now()); act.has(d); d -= DAY) streak++;
      let ls = 0; try { ls = (localStorage.getItem("assistent.v1") || "").length * 2; } catch (_) { /* ignore */ }
      const rows = [[t("Nome"), uu ? uu.name : t("Visitante")], [t("E-mail"), uu ? uu.email : "—"], [t("Idioma"), AS.langInfo().name], [t("Tema"), sd.settings.theme], [t("Zoom"), sd.settings.zoom + "%"], [t("Plano atual"), plan.name], [t("Primeiro uso"), AS.fmtDate(sd.createdAt)], [t("Última atividade"), last ? AS.fmtDate(last) : "—"], [t("Sequência (dias seguidos)"), String(streak)], [t("Armazenamento local"), AS.fmtBytes(ls)], [t("Biblioteca (IndexedDB)"), AS.fmtBytes(libBytes)]];
      body.append(card(t("Seus dados"), el("div", "an__kvs", null, rows.map(([a, b]) => el("div", "an__kvr", null, [el("span", null, null, [a]), el("b", null, null, [String(b)])])))));
      if (estAny) body.append(el("p", "pg__note", null, [t("Tokens marcados com ≈ são estimados (caracteres ÷ 4) quando o backend não informa usage.")]));
      AS.translateDom(body);
    }
    draw();
  });
})();
