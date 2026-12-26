(() => {
  "use strict";
  const { el, svg, icon, t } = AS;
  AS.tr([
    ["Agentes", "Agents", "Agentes"], ["Crie agentes com instruções, exemplos e conhecimento próprios, teste e converse.", "Create agents with their own instructions, examples and knowledge, then test and chat.", "Crea agentes con instrucciones, ejemplos y conocimiento propios, pruébalos y conversa."],
    ["Criar agente", "Create agent", "Crear agente"], ["Buscar agentes", "Search agents", "Buscar agentes"], ["Importar", "Import", "Importar"], ["Todos", "All", "Todos"], ["Meus agentes", "My agents", "Mis agentes"], ["Catálogo", "Catalog", "Catálogo"],
    ["Você ainda não criou agentes. Crie um do zero ou adicione um do catálogo.", "You have not created agents yet. Build one from scratch or add one from the catalog.", "Aún no has creado agentes. Crea uno desde cero o añade uno del catálogo."],
    ["Conversar", "Chat", "Conversar"], ["Editar", "Edit", "Editar"], ["Duplicar", "Duplicate", "Duplicar"], ["Exportar", "Export", "Exportar"], ["Excluir", "Delete", "Eliminar"], ["Adicionar", "Add", "Añadir"], ["Confirmar", "Confirm", "Confirmar"], ["Sem categoria", "Uncategorized", "Sin categoría"],
    ["Novo agente", "New agent", "Nuevo agente"], ["Nome do agente", "Agent name", "Nombre del agente"], ["Cor do agente", "Agent color", "Color del agente"], ["Como o agente age", "How the agent behaves", "Cómo actúa el agente"], ["Instruções", "Instructions", "Instrucciones"],
    ["Descrição curta", "Short description", "Descripción corta"], ["Categoria (tópico)", "Category (topic)", "Categoría (tema)"], ["Defina o papel, o tom e as regras.", "Define the role, tone and rules.", "Define el rol, el tono y las reglas."], ["Tom", "Tone", "Tono"], ["Saudação inicial", "Opening greeting", "Saludo inicial"],
    ["Neutro", "Neutral", "Neutro"], ["Formal", "Formal", "Formal"], ["Casual", "Casual", "Casual"], ["Didático", "Didactic", "Didáctico"], ["Conciso", "Concise", "Conciso"],
    ["Modelo e API", "Model and API", "Modelo y API"], ["Modelo", "Model", "Modelo"], ["Qual API usar", "Which API to use", "Qué API usar"], ["Backend do site", "Site backend", "Backend del sitio"], ["API personalizada", "Custom API", "API personalizada"], ["URL do endpoint", "Endpoint URL", "URL del endpoint"], ["Cabeçalho Authorization", "Authorization header", "Cabecera Authorization"], ["(opcional)", "(optional)", "(opcional)"],
    ["Se salvar uma chave, ela fica só neste navegador, sem criptografia. Prefira um backend/proxy seu. O endpoint recebe", "If you save a key, it stays only in this browser, unencrypted. Prefer your own backend/proxy. The endpoint receives", "Si guardas una clave, queda solo en este navegador, sin cifrar. Prefiere tu propio backend/proxy. El endpoint recibe"],
    ["Criatividade (temperatura)", "Creativity (temperature)", "Creatividad (temperatura)"], ["Conversa e conhecimento", "Chat and knowledge", "Conversación y conocimiento"], ["Sugestões, ferramentas, base de conhecimento", "Starters, tools, knowledge base", "Sugerencias, herramientas, base de conocimiento"],
    ["Sugestões de início", "Conversation starters", "Sugerencias de inicio"], ["Pesquisa na web", "Web search", "Búsqueda web"], ["Executar código", "Run code", "Ejecutar código"], ["Gerar imagens", "Generate images", "Generar imágenes"], ["Pedidos ao backend; dependem da sua API.", "Requests to the backend; they depend on your API.", "Solicitudes al backend; dependen de tu API."],
    ["Base de conhecimento", "Knowledge base", "Base de conocimiento"], ["Cole textos ou envie .txt, .md, .csv, .json (até 200 KB). Os trechos mais relevantes entram no prompt a cada pergunta.", "Paste text or upload .txt, .md, .csv, .json (up to 200 KB). The most relevant passages go into the prompt for each question.", "Pega texto o sube .txt, .md, .csv, .json (hasta 200 KB). Los fragmentos más relevantes entran en el prompt con cada pregunta."],
    ["Enviar arquivo", "Upload file", "Subir archivo"], ["Nome do documento", "Document name", "Nombre del documento"], ["Conteúdo", "Content", "Contenido"], ["Trechos por pergunta", "Passages per question", "Fragmentos por pregunta"],
    ["Arquivo grande demais (máx. 200 KB).", "File too large (max 200 KB).", "Archivo demasiado grande (máx. 200 KB)."], ["Formato não suportado (use .txt, .md, .csv ou .json).", "Unsupported format (use .txt, .md, .csv or .json).", "Formato no compatible (usa .txt, .md, .csv o .json)."], ["Base de conhecimento cheia (máx. 600 KB).", "Knowledge base full (max 600 KB).", "Base de conocimiento llena (máx. 600 KB)."],
    ["Treinamento", "Training", "Entrenamiento"], ["Exemplos de resposta (few-shot)", "Example replies (few-shot)", "Ejemplos de respuesta (few-shot)"], ["Pergunta do usuário", "User question", "Pregunta del usuario"], ["Resposta ideal", "Ideal reply", "Respuesta ideal"], ["Adicionar exemplo", "Add example", "Añadir ejemplo"], ["Pares enviados como exemplos no prompt. Não há retreino do modelo.", "Pairs sent as examples in the prompt. The model is not retrained.", "Pares enviados como ejemplos en el prompt. No se reentrena el modelo."],
    ["Testar agente", "Test agent", "Probar agente"], ["Teste com as configurações atuais, sem salvar.", "Test with the current settings, without saving.", "Prueba con la configuración actual, sin guardar."], ["Escreva uma pergunta de teste…", "Write a test question…", "Escribe una pregunta de prueba…"], ["Ver prompt enviado", "View prompt sent", "Ver prompt enviado"],
    ["Teste: sem backend. Defina endpoint em config.js ou use API personalizada.", "Test: no backend. Set endpoint in config.js or use a custom API.", "Prueba: sin backend. Define endpoint en config.js o usa una API personalizada."], ["Falha ao obter resposta: ", "Failed to get a reply: ", "Error al obtener respuesta: "],
    ["Salvar", "Save", "Guardar"], ["Ao criar um agente, você concorda com os", "By creating an agent, you agree to the", "Al crear un agente, aceptas los"], ["Termos de uso", "Terms of use", "Términos de uso"], ["Fechar", "Close", "Cerrar"],
    ["Agente salvo.", "Agent saved.", "Agente guardado."], ["Agente excluído.", "Agent deleted.", "Agente eliminado."], ["Agente duplicado.", "Agent duplicated.", "Agente duplicado."], ["Agente importado.", "Agent imported.", "Agente importado."], ["Arquivo inválido.", "Invalid file.", "Archivo inválido."], ["Agente adicionado.", "Agent added.", "Agente añadido."],
    ["Conversando com o agente", "Chatting with agent", "Conversando con el agente"], ["conhecimentos", "knowledge docs", "documentos"], ["Remover", "Remove", "Quitar"], ["Nenhum agente neste tópico.", "No agents in this topic.", "Ningún agente en este tema."],
  ]);
  const CORES = ["#2f5bff", "#ffffff", "#8b5e3c", "#ff2d3c", "#ff6a00", "#ff9d00", "#ffd400", "#00c37a", "#00b8a9", "#8b5cf6", "#ff3fa4", "#7a7a7a"]; // same palette as agente.html
  const TONES = { neutro: "Tom neutro.", formal: "Use um tom formal e profissional.", casual: "Use um tom casual e amigável.", didatico: "Seja didático: explique passo a passo com exemplos.", conciso: "Seja conciso e direto." };
  const MAX_FILE = 200 * 1024, MAX_KB = 600 * 1024;
  const blank = () => ({ id: AS.uid(), name: "", color: CORES[0], description: "", category: "", instructions: "", tone: "neutro", greeting: "", starters: ["", "", "", ""], examples: [], knowledge: [], topK: 4, model: "auto", temperature: 0.7,
    tools: { web: false, code: false, image: false }, api: { type: "default", url: "", auth: "" }, createdAt: Date.now(), updatedAt: Date.now() });
  const list = () => AS.state.agents;
  const get = (id) => list().find((a) => a.id === id) || null;
  const ARM = "M288 212 L323.7 281.6 A43 43 0 0 0 400.1 281.9 L458 171";

  // the assistent logo, only the color changes
  AS.agentMark = (a, size) => { const s = AS.logoSvg("agent-mark"); s.setAttribute("width", size || 20); s.setAttribute("height", size || 20); s.style.color = (a && a.color) || CORES[0]; return s; };

  function assemble(agent, query) {
    const parts = ["Você é o agente \"" + agent.name + "\"." + (agent.description ? " " + agent.description : ""), (agent.instructions || "").trim(), TONES[agent.tone] || TONES.neutro];
    const ex = (agent.examples || []).filter((e) => e.q.trim() && e.a.trim());
    if (ex.length) parts.push("Exemplos de como responder:\n" + ex.map((e, i) => "Exemplo " + (i + 1) + "\nUsuário: " + e.q.trim() + "\nAgente: " + e.a.trim()).join("\n\n"));
    const hits = AS.rag.retrieve(agent.knowledge || [], query || "", agent.topK);
    if ((agent.knowledge || []).length) parts.push(hits.length ? "Base de conhecimento (use quando relevante e diga quando a resposta não estiver nela):\n" + hits.map((h, i) => "[" + (i + 1) + "] (" + h.doc + ")\n" + h.text).join("\n\n") : "Há uma base de conhecimento, mas nenhum trecho relevante foi encontrado para esta pergunta; não invente conteúdo dela.");
    return { system: parts.filter(Boolean).join("\n\n"), hits };
  }
  function prepare(agent, query) {
    const tools = []; if (agent.tools.web) tools.push("web_search"); if (agent.tools.code) tools.push("code_execution"); if (agent.tools.image) tools.push("image_generation");
    const custom = agent.api && agent.api.type === "custom" && /^https?:\/\//i.test(agent.api.url || ""); const a = assemble(agent, query);
    return { system: a.system, hits: a.hits, temperature: Number(agent.temperature), tools, model: agent.model, endpoint: custom ? agent.api.url : undefined, headers: custom && agent.api.auth ? { Authorization: agent.api.auth } : undefined };
  }
  function remove(id) { AS.state.agents = list().filter((x) => x.id !== id); if (AS.state.activeAgent === id) AS.state.activeAgent = null; AS.save(); AS.renderContextChips(); AS.renderQA(); AS.toast(t("Agente excluído.")); AS.emit("agents"); AS.pages.refresh(); }
  function use(id) { const a = get(id); if (!a) return; AS.chat.newChatIn({ agent: id }); AS.toast(t("Conversando com o agente") + ": " + a.name); }
  function importConfig(cfg) { const n = Object.assign(blank(), JSON.parse(JSON.stringify(cfg)), { id: AS.uid(), createdAt: Date.now() }); n.starters = (n.starters || []).concat(["", "", "", ""]).slice(0, 4); n.api = Object.assign({ type: "default", url: "", auth: "" }, n.api && { type: n.api.type || "default", url: n.api.url || "", auth: "" }); n.tools = Object.assign({ web: false, code: false, image: false }, n.tools); list().push(n); AS.save(); AS.emit("agents"); AS.pages.refresh(); return n; }
  const exportAgent = (a) => { const copy = JSON.parse(JSON.stringify(a)); copy.api.auth = ""; const blob = new Blob([JSON.stringify({ app: "assistent", agents: [copy] }, null, 2)], { type: "application/json" }); const l = el("a", null, { href: URL.createObjectURL(blob), download: a.name.replace(/[^\w-]+/g, "_") + ".agent.json" }); document.body.append(l); l.click(); l.remove(); };

  // ---------- catalog page ----------
  AS.pages.register("agents", (wrap) => {
    let topic = "all", q = ""; const catalog = (window.TEMPLATE_CATALOG || []).filter((x) => x.kind === "agent");
    const file = el("input", null, { type: "file", accept: "application/json,.json", hidden: "" });
    file.addEventListener("change", async () => { try { const d = JSON.parse(await file.files[0].text()); [].concat(d.agents || d).forEach((a) => { if (!a || !a.name) throw new Error("shape"); importConfig(a); }); AS.toast(t("Agente importado.")); } catch (_) { AS.toast(t("Arquivo inválido.")); } file.value = ""; });
    const search = AS.pg.search(t("Buscar agentes"), "", (v) => { q = v; draw(); });
    const chipsHost = el("div"), body = el("div");
    wrap.append(AS.pg.head(t("Agentes"), t("Crie agentes com instruções, exemplos e conhecimento próprios, teste e converse."), [search, AS.pg.btn(t("Importar"), "upload", () => file.click()), file, AS.pg.btn(t("Criar agente"), "plus", () => edit(null), true)]), chipsHost, body);
    function draw() {
      const cats = [...new Set(list().map((a) => a.category).concat(catalog.map((x) => x.category)).filter(Boolean))].sort();
      chipsHost.replaceChildren(AS.pg.chips([["all", t("Todos")], ["mine", t("Meus agentes")]].concat(cats.map((c) => [c, c])), topic, (id) => { topic = id; draw(); }));
      const okq = (s) => !q || s.toLowerCase().includes(q.toLowerCase());
      const mine = list().filter((a) => (topic === "all" || topic === "mine" || a.category === topic) && okq(a.name + " " + a.description));
      const cat = catalog.filter((x) => topic !== "mine" && (topic === "all" || x.category === topic) && okq(x.title + " " + x.description));
      body.replaceChildren();
      if (topic !== "mine" || true) { body.append(el("h2", "pg__h2", null, [t("Meus agentes")])); if (!mine.length) body.append(el("p", "pg__note", null, [list().length ? t("Nenhum agente neste tópico.") : t("Você ainda não criou agentes. Crie um do zero ou adicione um do catálogo.")])); else { const g = el("div", "ag__grid"); body.append(g); mine.forEach((a) => g.append(card(a))); } }
      if (cat.length) { body.append(el("h2", "pg__h2", null, [t("Catálogo")])); const g = el("div", "ag__grid"); body.append(g); cat.forEach((x) => { const add = AS.pg.btn(t("Adicionar"), "plus", () => { importConfig(x.agent); AS.toast(t("Agente adicionado.")); }, true); g.append(el("div", "ag__card", null, [el("div", "ag__card-h", null, [el("span", "ag__em", null, [AS.agentMark({ color: CORES[0] }, 26)]), el("div", null, null, [el("b", null, null, [x.title]), el("span", null, null, [x.category])])]), el("p", "ag__d", null, [x.description]), el("div", "ag__act", null, [add])])); }); }
    }
    function card(a) {
      const m = AS.models.byId.get(a.model); const act = el("div", "ag__act");
      const mk = (label, ico, fn, cls) => { const b = el("button", "ag__ic " + (cls || ""), { type: "button", title: t(label), "aria-label": t(label) }, [icon(ico, 16)]); b.addEventListener("click", fn); return b; };
      const chat = el("button", "ag__btn ag__btn--p ag__chat", { type: "button" }, [icon("send", 16), t("Conversar")]); chat.addEventListener("click", () => use(a.id));
      let armed = 0; const del = mk("Excluir", "trash", () => { if (armed) remove(a.id); else { armed = 1; del.classList.add("is-armed"); del.title = t("Confirmar"); setTimeout(() => { armed = 0; del.classList.remove("is-armed"); }, 3500); } }, "ag__ic--d");
      act.append(chat, mk("Editar", "edit", () => edit(a)), mk("Duplicar", "copy", () => { list().push(Object.assign(JSON.parse(JSON.stringify(a)), { id: AS.uid(), name: a.name + " (2)", createdAt: Date.now(), pinned: false })); AS.save(); AS.toast(t("Agente duplicado.")); AS.emit("agents"); draw(); }), mk("Exportar", "download", () => exportAgent(a)), del);
      return el("div", "ag__card", null, [el("div", "ag__card-h", null, [el("span", "ag__em", null, [AS.agentMark(a, 26)]), el("div", null, null, [el("b", null, null, [a.name]), el("span", null, null, [(a.category || t("Sem categoria")) + " · " + (m ? m.name : "Auto") + " · " + (a.knowledge || []).length + " " + t("conhecimentos")])])]), el("p", "ag__d", null, [a.description || AS.clip(a.instructions || "", 110)]), act]);
    }
    draw();
  });

  // ---------- builder (same card as the user's agente.html) ----------
  function edit(agent) {
    const isNew = !agent; const d = JSON.parse(JSON.stringify(agent || blank())); d.examples = d.examples || []; d.knowledge = d.knowledge || []; d.starters = (d.starters || []).concat(["", "", "", ""]).slice(0, 4); d.api = Object.assign({ type: "default", url: "", auth: "" }, d.api);
    const wrap = el("div", "agb"); wrap.style.setProperty("--bot", d.color);
    const card = el("main", "card", { role: "dialog", "aria-labelledby": "agb-title" }); wrap.append(card);
    const x = el("button", "x", { type: "button", "aria-label": t("Fechar") }, [icon("x", 20)]); const L = AS.layer(wrap); x.addEventListener("click", () => L.close());
    const scroll = el("div", "scroll"); const foot = el("div", "foot"); card.append(x, scroll, foot);
    scroll.append(el("h1", null, { id: "agb-title", style: "position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)" }, [isNew ? t("Criar agente") : t("Editar")]));
    const logo = svg("svg", { class: "logo", viewBox: "112 145 500 500", fill: "none", stroke: "currentColor", "stroke-width": "86", "stroke-linejoin": "round", "aria-hidden": "true" }, [svg("g", { class: "spin" }, [0, 90, 180, 270].map((r) => svg("path", { d: ARM, transform: `rotate(${r} 362 395)` })))]);
    scroll.append(el("div", "preview", null, [logo]));
    const name = el("input", "name", { maxlength: "40", placeholder: t("Novo agente"), "aria-label": t("Nome do agente"), autocomplete: "off" }); name.value = d.name; scroll.append(name);
    const sw = el("div", "swatches", { role: "radiogroup", "aria-label": t("Cor do agente") }); CORES.forEach((c) => { const b = el("button", null, { type: "button", role: "radio", "aria-label": c, "aria-checked": String(c === d.color) }); b.style.setProperty("--c", c); b.addEventListener("click", () => { d.color = c; wrap.style.setProperty("--bot", c); sw.querySelectorAll("button").forEach((y) => y.setAttribute("aria-checked", String(y === b))); }); sw.append(b); }); scroll.append(sw);
    const adv = el("div", "adv"); scroll.append(adv);
    const acc = (title, small, open, nodes) => { const s = el("section", "acc" + (open ? " open" : "")); const h = el("button", "acc-h", { type: "button", "aria-expanded": String(!!open) }, [el("span", null, null, [el("b", null, null, [t(title)]), el("small", null, null, [t(small)])]), icon("down", 18)]); h.addEventListener("click", () => { const o = !s.classList.contains("open"); s.classList.toggle("open", o); h.setAttribute("aria-expanded", String(o)); }); s.append(h, el("div", "acc-b", null, nodes)); adv.append(s); return s; };
    const F = (label, ctl, extra) => el("label", "f", null, [el("span", null, null, [t(label)]), ctl, extra]);
    const inp = (k, ph, max, tgt) => { const i = el("input", null, { maxlength: String(max || 120), placeholder: ph || "" }); i.value = (tgt || d)[k] || ""; i.addEventListener("input", () => { (tgt || d)[k] = i.value; validate(); }); return i; };
    const ta = (k, rows, ph, max, counter) => { const a = el("textarea", null, { rows: String(rows), maxlength: String(max), placeholder: ph || "" }); a.value = d[k] || ""; const c = counter ? el("em", null, null, [a.value.length + "/" + max]) : null; a.addEventListener("input", () => { d[k] = a.value; if (c) c.textContent = a.value.length + "/" + max; }); return [a, c]; };
    const sw2 = (label, sub, get2, set2) => { const b = el("button", "switch", { type: "button", role: "switch", "aria-checked": String(!!get2()), "aria-label": t(label) }); b.addEventListener("click", () => { const v = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(v)); set2(v); }); return el("div", "row", null, [el("div", null, null, [el("b", null, null, [t(label)]), el("small", null, null, [t(sub)])]), b]); };

    // 1. behaviour
    const tone = el("select"); [["neutro", "Neutro"], ["formal", "Formal"], ["casual", "Casual"], ["didatico", "Didático"], ["conciso", "Conciso"]].forEach(([v, l]) => tone.append(el("option", null, { value: v, selected: v === d.tone ? "" : null }, [t(l)]))); tone.addEventListener("change", () => { d.tone = tone.value; });
    const dl = el("datalist", null, { id: "agb-cats" }); [...new Set(list().map((a) => a.category).concat((window.TEMPLATE_CATALOG || []).map((x) => x.category)).filter(Boolean))].forEach((c) => dl.append(el("option", null, { value: c })));
    const catIn = inp("category", "", 30); catIn.setAttribute("list", "agb-cats"); const [ins, insN] = ta("instructions", 5, t("Defina o papel, o tom e as regras."), 4000, true);
    acc("Como o agente age", "Instruções", true, [F("Descrição curta", inp("description", "", 120)), F("Categoria (tópico)", catIn, dl), F("Instruções", ins, insN), F("Tom", tone), F("Saudação inicial", inp("greeting", "", 240))]);
    // 2. model & API
    const mb = el("button", "modelbtn", { type: "button", "aria-haspopup": "dialog", "aria-expanded": "false" }, [el("span", "modelbtn__ic"), el("span", "modelbtn__n"), icon("down", 16)]);
    const paint = () => { const m = AS.models.byId.get(d.model) || AS.models.byId.get("auto"); mb.querySelector(".modelbtn__ic").replaceChildren(AS.models.mark(m, false)); mb.querySelector(".modelbtn__n").textContent = m.name; apiRes.textContent = (d.api.type === "custom" ? t("API personalizada") : t("Backend do site")) + " · " + m.name; };
    mb.addEventListener("click", () => AS.picker.open(mb, { selectedId: d.model, onSelect: (m) => { d.model = m.id; paint(); } }));
    const segB = el("div", "seg", { role: "radiogroup", "aria-label": t("Qual API usar") }); const custom = el("div", null, { style: "display:flex;flex-direction:column;gap:14px" });
    [["default", "Backend do site"], ["custom", "API personalizada"]].forEach(([v, l]) => { const b = el("button", null, { type: "button", role: "radio", "aria-checked": String(d.api.type === v) }, [t(l)]); b.addEventListener("click", () => { d.api.type = v; segB.querySelectorAll("button").forEach((y) => y.setAttribute("aria-checked", String(y === b))); custom.hidden = v !== "custom"; paint(); validate(); }); segB.append(b); });
    const url = inp("url", "https://seu-backend.com/chat", 300, d.api); url.type = "url"; const auth = inp("auth", "Bearer sua-chave", 400, d.api); auth.setAttribute("autocomplete", "off"); auth.setAttribute("spellcheck", "false");
    const code = el("code", null, null, ["POST { model, system, messages, stream }"]);
    custom.append(F("URL do endpoint", url), el("label", "f", null, [el("span", null, null, [t("Cabeçalho Authorization") + " ", el("small", null, null, [t("(opcional)")])]), auth]), el("p", "note", null, [t("Se salvar uma chave, ela fica só neste navegador, sem criptografia. Prefira um backend/proxy seu. O endpoint recebe") + " ", code, "."])); custom.hidden = d.api.type !== "custom";
    const tmp = el("input", null, { type: "range", min: "0", max: "1.5", step: "0.1" }); tmp.value = d.temperature; const tv = el("b", null, null, [Number(d.temperature).toFixed(1)]); const fill = () => { tmp.style.setProperty("--p", (tmp.value / tmp.max * 100) + "%"); tv.textContent = (+tmp.value).toFixed(1); d.temperature = +tmp.value; }; tmp.addEventListener("input", fill); fill();
    const apiRes = el("small"); const apiSec = acc("Modelo e API", "", false, [el("div", "f", null, [el("span", null, null, [t("Modelo")]), mb]), el("div", "f", null, [el("span", null, null, [t("Qual API usar")]), segB]), custom, el("label", "f", null, [el("span", null, null, [t("Criatividade (temperatura)") + ": ", tv]), tmp])]);
    apiSec.querySelector(".acc-h small").replaceWith(apiRes); paint();
    // 3. conversation + knowledge
    const starters = el("div", "f", null, [el("span", null, null, [t("Sugestões de início")])]); d.starters.forEach((s, i) => { const x2 = el("input", "starter", { maxlength: "100", placeholder: "#" + (i + 1), "aria-label": "#" + (i + 1) }); x2.value = s; x2.addEventListener("input", () => { d.starters[i] = x2.value; }); starters.append(x2); });
    const kb = el("div", "kb"); const kbSize = () => d.knowledge.reduce((s, k) => s + k.text.length, 0);
    const drawKb = () => { kb.replaceChildren(); d.knowledge.forEach((k, i) => { const rm = el("button", "kb__rm", { type: "button", "aria-label": t("Remover") }, [icon("trash", 14)]); rm.addEventListener("click", () => { d.knowledge.splice(i, 1); drawKb(); }); kb.append(el("div", "kb__doc", null, [icon("file", 14), el("span", null, null, [k.name]), el("small", null, null, [Math.ceil(k.text.length / 1024) + " KB"]), rm])); }); };
    const addDoc = (n, tx) => { if (kbSize() + tx.length > MAX_KB) { AS.toast(t("Base de conhecimento cheia (máx. 600 KB).")); return false; } d.knowledge.push({ id: AS.uid(), name: AS.clip(n, 60), text: tx }); drawKb(); return true; };
    const fi = el("input", null, { type: "file", accept: ".txt,.md,.csv,.json", multiple: "", hidden: "" });
    fi.addEventListener("change", async () => { for (const f of fi.files) { if (!/\.(txt|md|csv|json)$/i.test(f.name)) { AS.toast(t("Formato não suportado (use .txt, .md, .csv ou .json).")); continue; } if (f.size > MAX_FILE) { AS.toast(t("Arquivo grande demais (máx. 200 KB).")); continue; } addDoc(f.name, await f.text()); } fi.value = ""; });
    const upb = el("button", "kb__btn", { type: "button" }, [icon("upload", 14), t("Enviar arquivo")]); upb.addEventListener("click", () => fi.click());
    const pn = el("input", null, { placeholder: t("Nome do documento"), maxlength: "60" }), pt = el("textarea", null, { rows: "3", placeholder: t("Conteúdo") }); const pa = el("button", "kb__btn", { type: "button" }, [icon("plus", 14), t("Adicionar")]); pa.addEventListener("click", () => { if (pt.value.trim() && addDoc(pn.value.trim() || "texto", pt.value)) { pn.value = ""; pt.value = ""; } }); drawKb();
    const tk = el("input", null, { type: "range", min: "1", max: "8", step: "1" }); tk.value = d.topK; const tkv = el("b", null, null, [String(d.topK)]); tk.addEventListener("input", () => { d.topK = +tk.value; tkv.textContent = tk.value; tk.style.setProperty("--p", ((tk.value - 1) / 7 * 100) + "%"); }); tk.style.setProperty("--p", ((tk.value - 1) / 7 * 100) + "%");
    acc("Conversa e conhecimento", "Sugestões, ferramentas, base de conhecimento", false, [starters, sw2("Pesquisa na web", "Pedidos ao backend; dependem da sua API.", () => d.tools.web, (v) => { d.tools.web = v; }), sw2("Executar código", "Pedidos ao backend; dependem da sua API.", () => d.tools.code, (v) => { d.tools.code = v; }), sw2("Gerar imagens", "Pedidos ao backend; dependem da sua API.", () => d.tools.image, (v) => { d.tools.image = v; }),
      el("div", "f", null, [el("span", null, null, [t("Base de conhecimento")]), el("small", null, null, [t("Cole textos ou envie .txt, .md, .csv, .json (até 200 KB). Os trechos mais relevantes entram no prompt a cada pergunta.")]), kb, el("div", "kb__tools", null, [upb, fi]), pn, pt, pa]), el("label", "f", null, [el("span", null, null, [t("Trechos por pergunta") + ": ", tkv]), tk])]);
    // 4. training (few-shot)
    const exBox = el("div", "kb"); const drawEx = () => { exBox.replaceChildren(); d.examples.forEach((e, i) => { const q = el("textarea", null, { rows: "2", placeholder: t("Pergunta do usuário") }); q.value = e.q; q.addEventListener("input", () => { e.q = q.value; }); const a = el("textarea", null, { rows: "3", placeholder: t("Resposta ideal") }); a.value = e.a; a.addEventListener("input", () => { e.a = a.value; }); const rm = el("button", "kb__rm", { type: "button", "aria-label": t("Remover") }, [icon("trash", 14)]); rm.addEventListener("click", () => { d.examples.splice(i, 1); drawEx(); }); exBox.append(el("div", "kb__pair", null, [q, a, rm])); }); };
    const addEx = el("button", "kb__btn", { type: "button" }, [icon("plus", 14), t("Adicionar exemplo")]); addEx.addEventListener("click", () => { if (d.examples.length < 8) { d.examples.push({ q: "", a: "" }); drawEx(); } }); drawEx();
    acc("Treinamento", "Exemplos de resposta (few-shot)", false, [el("small", null, null, [t("Pares enviados como exemplos no prompt. Não há retreino do modelo.")]), exBox, addEx]);
    // 5. test
    const log = el("div", "tlog"), ti = el("input", null, { placeholder: t("Escreva uma pergunta de teste…") }), tb = el("button", "kb__btn", { type: "button", "aria-label": t("Enviar") }, [icon("send", 14)]); const pre = el("pre", "tpre"); const det = el("details", "tdet", null, [el("summary", null, null, [t("Ver prompt enviado")]), pre]);
    let hist = [], busy = false; const say = (c, s) => { const m = el("div", "tmsg " + c, null, [s]); log.append(m); log.scrollTop = log.scrollHeight; return m; };
    async function ask() {
      const q = ti.value.trim(); if (!q || busy) return; busy = true; ti.value = ""; say("u", q); hist.push({ role: "user", content: q });
      const tmpA = Object.assign({}, d, { name: d.name || "agente" }); const p = prepare(tmpA, q); pre.textContent = p.system + (p.hits.length ? "\n\n— " + [...new Set(p.hits.map((h) => h.doc))].join(", ") : ""); const wait = say("a", "…");
      try { const m = AS.models.byId.get(p.model) || AS.models.byId.get("auto"); const r = await AS.complete({ endpoint: p.endpoint, headers: p.headers, model: m.id, modelName: m.name, system: AS.buildSystem(p.system), messages: hist, temperature: p.temperature, tools: p.tools, mode: AS.state.settings.mode }); wait.textContent = r.text; hist.push({ role: "assistant", content: r.text }); }
      catch (e) { wait.classList.add("n"); wait.textContent = e && e.code === "NO_BACKEND" ? t("Teste: sem backend. Defina endpoint em config.js ou use API personalizada.") : t("Falha ao obter resposta: ") + String((e && e.message) || e); hist.pop(); }
      busy = false; log.scrollTop = log.scrollHeight;
    }
    tb.addEventListener("click", ask); ti.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); ask(); } });
    acc("Testar agente", "Teste com as configurações atuais, sem salvar.", false, [log, el("div", "tsend", null, [ti, tb]), det]);
    // footer
    const create = el("button", "create", { type: "button", disabled: "" }, [isNew ? t("Criar agente") : t("Salvar")]);
    foot.append(el("p", null, null, [t("Ao criar um agente, você concorda com os") + " ", el("a", null, { href: "#" }, [t("Termos de uso")]), "."]), create);
    function validate() { const urlOk = (v) => /^https?:\/\/\S+/i.test(String(v).trim()); const ok = name.value.trim().length > 0 && (d.api.type !== "custom" || urlOk(d.api.url)); create.disabled = !ok; url.setAttribute("aria-invalid", String(d.api.type === "custom" && d.api.url !== "" && !urlOk(d.api.url))); }
    name.addEventListener("input", () => { d.name = name.value; validate(); }); validate();
    create.addEventListener("click", () => {
      d.name = name.value.trim(); d.instructions = (d.instructions || "").trim(); d.starters = d.starters.map((s) => s.trim()).filter(Boolean); d.examples = d.examples.filter((e) => e.q.trim() && e.a.trim()); d.category = (d.category || "").trim(); d.updatedAt = Date.now();
      const i = list().findIndex((a) => a.id === d.id); if (i >= 0) list()[i] = d; else list().push(d);
      AS.save(); AS.toast(t("Agente salvo.")); L.close(); AS.emit("agents"); AS.renderContextChips(); AS.renderQA(); if (AS.view() === "agents") AS.pages.refresh();
      if (isNew) AS.notify(t("Agente salvo."), d.name);
    });
    AS.translateDom(wrap); name.focus();
  }

  AS.agents = { get, list, edit, use, remove, prepare, assemble, importConfig, retrieve: (a, q) => AS.rag.retrieve(a.knowledge || [], q, a.topK) };
})();
