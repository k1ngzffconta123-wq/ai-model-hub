(() => {
  "use strict";
  const { el, icon, t } = AS;
  const root = document.documentElement;

  AS.tr([
    ["Nova conversa", "New chat", "Nueva conversación"], ["Pergunte qualquer coisa ao assistent", "Ask assistent anything", "Pregunta lo que quieras a assistent"],
    ["Criar uma imagem", "Create an image", "Crear una imagen"], ["Escrever ou editar", "Write or edit", "Escribir o editar"], ["Pesquisar na web", "Search the web", "Buscar en la web"],
    ["Buscar conversas", "Search chats", "Buscar conversaciones"], ["Buscar em conversas…", "Search in chats…", "Buscar en conversaciones…"],
    ["Nenhuma conversa encontrada.", "No chats found.", "No se encontraron conversaciones."], ["Copiar", "Copy", "Copiar"], ["Copiado", "Copied", "Copiado"],
    ["Gerando resposta", "Generating reply", "Generando respuesta"], ["Remover agente", "Remove agent", "Quitar agente"], ["Remover projeto", "Remove project", "Quitar proyecto"], ["Agente", "Agent", "Agente"], ["Projeto", "Project", "Proyecto"],
    ["Nenhum backend configurado, então não há resposta do modelo", "No backend is configured, so there is no reply from model", "No hay backend configurado, así que no hay respuesta del modelo"],
    ["Defina endpoint em config.js (contrato descrito no arquivo). Esta mensagem é da interface, não do modelo.", "Set endpoint in config.js (contract described in the file). This message comes from the interface, not from the model.", "Define endpoint en config.js (contrato descrito en el archivo). Este mensaje es de la interfaz, no del modelo."],
    ["Falha ao obter resposta: ", "Failed to get a reply: ", "Error al obtener respuesta: "], ["Requisição cancelada ou expirou.", "Request cancelled or timed out.", "Solicitud cancelada o agotó el tiempo."],
    ["Anexar arquivos", "Attach files", "Adjuntar archivos"], ["Remover anexo", "Remove attachment", "Quitar adjunto"], ["Arquivo grande demais (máx. 8 MB).", "File too large (max 8 MB).", "Archivo demasiado grande (máx. 8 MB)."], ["Máximo de 6 anexos por mensagem.", "Maximum of 6 attachments per message.", "Máximo de 6 adjuntos por mensaje."],
    ["Requer Premium", "Requires Premium", "Requiere Premium"], ["Velocidade e profundidade", "Speed and depth", "Velocidad y profundidad"],
    ["Contexto montado", "Context assembled", "Contexto montado"], ["Consultando conhecimento", "Searching knowledge", "Consultando conocimiento"], ["Enviando ao backend", "Sending to the backend", "Enviando al backend"], ["Resposta recebida", "Reply received", "Respuesta recibida"], ["Sem backend configurado", "No backend configured", "Sin backend configurado"],
  ]);

  const chatEl = document.getElementById("chat"), threadEl = document.getElementById("thread"), pageEl = document.getElementById("page-view");
  const hero = document.getElementById("composer-hero");
  const PAGES = ["agents", "library", "templates", "discover", "analytics", "project"];
  const QA = [
    { id: "image", label: "Criar uma imagem", ico: "image", prefix: "Crie uma imagem: ", hint: "O usuário quer gerar uma imagem. Se você não puder gerar imagens, escreva um prompt de imagem detalhado e diga isso claramente.", tool: "image_generation" },
    { id: "write", label: "Escrever ou editar", ico: "pencil", prefix: "", hint: "Atue como editor e redator: melhore, reescreva ou crie o texto pedido, preservando a intenção do usuário.", tool: "writing" },
    { id: "web", label: "Pesquisar na web", ico: "globe", prefix: "", hint: "O usuário quer informação atual da web. Se você não tiver acesso à web, diga isso claramente em vez de inventar fontes.", tool: "web_search" },
  ];
  const MODES = [["fast", "Fast"], ["build", "Build"], ["auto", "Auto"], ["expert", "Expert"], ["heavy", "Heavy"]];
  let tool = null, busy = false, abort = null, pending = [];
  const cur = () => AS.state.chats.find((c) => c.id === AS.state.activeChat) || null;

  // ---------- views ----------
  AS.go = (v, arg) => {
    v = v || "landing";
    if (v === "landing") delete root.dataset.mode; else root.dataset.mode = v;
    chatEl.hidden = v !== "chat"; pageEl.hidden = !PAGES.includes(v);
    document.querySelectorAll("[data-nav]").forEach((b) => b.classList.toggle("is-active", b.dataset.nav === v || (v === "project" && b.dataset.nav === "project")));
    if (PAGES.includes(v)) AS.pages.show(v, arg);
    AS.emit("view", v);
  };
  AS.view = () => root.dataset.mode || "landing";

  // ---------- plan gating ----------
  AS.plan = () => AS.CFG.plans.find((p) => p.id === (AS.state.settings.plan || "free")) || AS.CFG.plans[0] || { id: "free", name: "Gratuito", unlocks: ["fast", "build"] };
  AS.unlocked = (mode) => (AS.plan().unlocks || ["fast", "build"]).includes(mode);

  // ---------- composers ----------
  const parts = (c) => ({ input: c.querySelector('input[type="text"]'), send: c.querySelector('button[aria-label="Enviar"]') });
  const composers = () => [...document.querySelectorAll("[data-composer]")];
  const syncSend = (c) => { const { input, send } = parts(c); if (send) send.disabled = busy || (!input.value.trim() && !pending.length); };
  const fileInput = el("input", null, { type: "file", multiple: "", hidden: "", accept: "image/*,.txt,.md,.csv,.json,.pdf,.html,.css,.js,.ts,.py,.log,text/*" });
  document.body.append(fileInput);
  fileInput.addEventListener("change", () => { addFiles([...fileInput.files]); fileInput.value = ""; });

  function addFiles(files) {
    for (const f of files) {
      if (pending.length >= 6) { AS.toast(t("Máximo de 6 anexos por mensagem.")); break; }
      if (f.size > 8 * 1048576) { AS.toast(t("Arquivo grande demais (máx. 8 MB).")); continue; }
      pending.push({ id: AS.uid(), file: f, name: f.name || "imagem.png", mime: f.type || "application/octet-stream", size: f.size, kind: f.type.startsWith("image/") ? "image" : "file", thumb: f.type.startsWith("image/") ? URL.createObjectURL(f) : "" });
    }
    renderStrips(); composers().forEach(syncSend);
  }
  function renderStrips() {
    document.querySelectorAll("[data-composer]").forEach((c) => {
      let strip = c.querySelector(".att-strip");
      if (!pending.length) { if (strip) strip.remove(); return; }
      if (!strip) { strip = el("div", "att-strip"); c.prepend(strip); }
      strip.replaceChildren(...pending.map((p) => {
        const x = el("button", "att__x", { type: "button", "aria-label": t("Remover anexo") }, [icon("x", 14)]);
        x.addEventListener("click", (e) => { e.stopPropagation(); if (p.thumb) URL.revokeObjectURL(p.thumb); pending = pending.filter((q) => q.id !== p.id); renderStrips(); composers().forEach(syncSend); });
        return el("div", "att", { title: p.name }, [p.thumb ? el("img", "att__img", { src: p.thumb, alt: "" }) : el("span", "att__ico", null, [icon("file", 18)]), el("span", "att__n", null, [AS.clip(p.name, 22)]), x]);
      }));
    });
  }
  const readAs = (f, how) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); how === "text" ? r.readAsText(f) : r.readAsDataURL(f); });
  const isText = (f) => /^text\//.test(f.type) || /\.(txt|md|csv|json|html|css|js|ts|py|log)$/i.test(f.name);

  function wire(c) {
    const { input, send } = parts(c); if (!input || !send) return;
    const go = () => submit(input.value);
    input.addEventListener("input", () => syncSend(c));
    input.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); go(); } });
    input.addEventListener("paste", (e) => { const fs = [...(e.clipboardData ? e.clipboardData.files : [])]; if (fs.length) { e.preventDefault(); addFiles(fs); } });
    send.addEventListener("click", go);
    c.addEventListener("dragover", (e) => { if (e.dataTransfer && [...e.dataTransfer.types].includes("Files")) e.preventDefault(); });
    c.addEventListener("drop", (e) => { if (e.dataTransfer && e.dataTransfer.files.length) { e.preventDefault(); addFiles([...e.dataTransfer.files]); } });
    c.addEventListener("click", (e) => { if (!e.target.closest("button")) input.focus(); });
    const controls = c.querySelector('[data-slot="logged-out-composer-controls"]');
    const attach = controls && [...controls.querySelectorAll("button")].find((b) => !b.hasAttribute("data-model-chip") && !b.hasAttribute("data-mode-chip") && b.getAttribute("aria-label") !== "Enviar");
    if (attach) { attach.setAttribute("aria-label", t("Anexar arquivos")); attach.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); fileInput.click(); }); }
    syncSend(c);
  }

  // ---------- context chips (agent / project) ----------
  AS.renderContextChips = () => {
    const a = AS.agents && AS.state.activeAgent ? AS.agents.get(AS.state.activeAgent) : null;
    const p = AS.state.activeProject ? AS.state.projects.find((x) => x.id === AS.state.activeProject) : null;
    document.querySelectorAll("[data-composer]").forEach((c) => {
      const mk = (kind, label, ico, clear, aria) => {
        let chip = c.querySelector('[data-ctx="' + kind + '"]');
        if (!label) { if (chip) chip.remove(); return; }
        if (!chip) {
          chip = el("span", "agent-chip", { "data-ctx": kind });
          chip.append(el("span", "agent-chip__ico"), el("span", "agent-chip__name"));
          const x = el("button", "agent-chip__x", { type: "button", "aria-label": aria }, [icon("x", 14)]); x.addEventListener("click", (e) => { e.stopPropagation(); clear(); }); chip.append(x);
          c.querySelector("[data-model-chip]").after(chip);
        }
        chip.querySelector(".agent-chip__ico").replaceChildren(ico); chip.querySelector(".agent-chip__name").textContent = label;
      };
      mk("agent", a && a.name, a ? AS.agentMark(a, 16) : null, () => { AS.state.activeAgent = null; AS.save(); AS.renderContextChips(); AS.renderQA(); }, t("Remover agente"));
      mk("project", p && p.name, icon("folder", 16), () => { AS.state.activeProject = null; AS.save(); AS.renderContextChips(); }, t("Remover projeto"));
    });
  };
  AS.renderAgentChips = AS.renderContextChips;

  // ---------- speed / depth menu (Grok capture) ----------
  function renderModeChips() {
    const label = (MODES.find((m) => m[0] === AS.state.settings.mode) || MODES[0])[1];
    document.querySelectorAll("[data-mode-name]").forEach((n) => { n.textContent = label; });
  }
  function openModeMenu(chip) {
    const frag = AS.template("tpl-modemenu"); const menu = frag.querySelector("[role=menu]"); if (!menu) return;
    const items = [...menu.querySelectorAll('[role="menuitemcheckbox"]')];
    items.forEach((it) => {
      const id = (MODES.find((m) => m[1] === it.querySelector("span").textContent.trim()) || [])[0]; if (!id) return;
      const on = AS.state.settings.mode === id, locked = !AS.unlocked(id);
      it.setAttribute("aria-checked", String(on)); it.dataset.mode = id; it.style.cursor = "pointer";
      if (on) { it.setAttribute("data-checked", ""); it.removeAttribute("data-unchecked"); } else { it.removeAttribute("data-checked"); it.setAttribute("data-unchecked", ""); }
      const hid = it.querySelector("[data-visually-hidden]"); if (hid) hid.textContent = locked ? t("Requer Premium") : "";
      if (locked) it.classList.add("is-locked");
      it.addEventListener("click", () => { pop.close(); if (locked) { AS.pricing.open("mode:" + id); return; } AS.state.settings.mode = id; AS.save(); renderModeChips(); });
    });
    const up = menu.querySelector('[role="menuitem"] button'); if (up) up.addEventListener("click", () => { pop.close(); AS.pricing.open("menu"); });
    chip.setAttribute("aria-expanded", "true");
    const pop = AS.popover(chip, menu, { align: "end", onClose: () => chip.setAttribute("aria-expanded", "false") });
    AS.translateDom(menu);
  }
  document.addEventListener("click", (e) => { const c = e.target.closest("[data-mode-chip]"); if (c) { e.preventDefault(); openModeMenu(c); } });

  // ---------- quick actions ----------
  AS.renderQA = () => {
    const box = document.getElementById("quick-actions"); if (!box) return; box.replaceChildren();
    QA.forEach((q) => {
      const b = el("button", "qa__item" + (tool === q.id ? " is-on" : ""), { type: "button", role: "listitem", "aria-pressed": String(tool === q.id) }, [icon(q.ico, 20), el("span", null, null, [t(q.label)])]);
      b.addEventListener("click", () => {
        tool = tool === q.id ? null : q.id; const { input } = parts(hero);
        if (tool && q.prefix && !input.value) input.value = q.prefix;
        input.focus(); input.dispatchEvent(new Event("input", { bubbles: true })); AS.renderQA();
      });
      box.append(b);
    });
    const ag = AS.agents && AS.state.activeAgent ? AS.agents.get(AS.state.activeAgent) : null;
    if (ag) (ag.starters || []).filter(Boolean).forEach((sx) => {
      const b = el("button", "qa__item qa__item--starter", { type: "button", role: "listitem" }, [icon("sparkle", 20), el("span", null, null, [sx])]);
      b.addEventListener("click", () => submit(sx)); box.append(b);
    });
  };

  // ---------- lightbox ----------
  AS.lightbox = (url, caption, link) => {
    const img = el("img", "lb__img", { src: url, alt: caption || "", referrerpolicy: "no-referrer" });
    const box = el("div", "lb", { role: "dialog", "aria-label": caption || "Imagem" }, [img, caption ? el("div", "lb__cap", null, [caption, link ? el("a", null, { href: link, target: "_blank", rel: "noopener noreferrer" }, [" ↗"]) : null]) : null]);
    AS.layer(box);
  };

  // ---------- thread ----------
  function bubble(m, chat) {
    const kind = m.role === "user" ? "user" : "assistant";
    const row = el("div", "msg msg--" + kind + (m.role === "notice" ? " msg--notice" : "") + (m.role === "error" ? " msg--error" : ""));
    const b = el("div", "msg__bubble");
    if (m.attachments && m.attachments.length) {
      const g = el("div", "msg__atts"); b.append(g);
      m.attachments.forEach(async (a) => {
        const it = await AS.lib.get(a.libId).catch(() => null);
        if (a.kind === "image" && it) { const im = el("img", "msg__att-img", { src: AS.lib.url(it), alt: a.name }); im.addEventListener("click", () => AS.lightbox(AS.lib.url(it), a.name)); g.append(im); }
        else g.append(el("span", "msg__att-file", { title: a.name }, [icon("file", 14), AS.clip(a.name, 24)]));
      });
    }
    if (kind === "assistant" && m.model) b.append(el("span", "msg__who", null, [m.model + (chat && chat.agentName ? " · " + chat.agentName : "")]));
    if (m.content) b.append(document.createTextNode(m.content));
    if (m.role === "assistant") {
      const cp = el("button", "msg__copy", { type: "button", "aria-label": t("Copiar"), title: t("Copiar") }, [icon("copy", 16)]);
      cp.addEventListener("click", async () => { try { await navigator.clipboard.writeText(m.content); AS.toast(t("Copiado")); } catch (_) { AS.toast("—"); } });
      b.append(cp);
      if (m.meta && AS.reasoning) b.append(AS.reasoning.row(m.meta));
    }
    row.append(b); return row;
  }
  function renderThread() { threadEl.replaceChildren(); const c = cur(); if (!c) return; c.messages.forEach((m) => threadEl.append(bubble(m, c))); threadEl.scrollTop = threadEl.scrollHeight; }

  // ---------- chats ----------
  function delChat(id) { AS.state.chats = AS.state.chats.filter((c) => c.id !== id); if (AS.state.activeChat === id) newChat(); AS.save(); AS.emit("chats"); }
  function renameChat(id, title) { const c = AS.state.chats.find((x) => x.id === id); if (c && title.trim()) { c.title = AS.clip(title.trim(), 80); AS.save(); AS.emit("chats"); } }
  function openChat(id) {
    const c = AS.state.chats.find((x) => x.id === id); if (!c) return;
    if (abort) abort.abort("switch");
    AS.state.activeChat = id; AS.go("chat"); renderThread(); AS.emit("chats");
    if (c.model && AS.models.byId.has(c.model)) { AS.state.settings.model = c.model; AS.renderChips(); } AS.save();
  }
  function newChat() {
    if (abort) abort.abort("reset");
    AS.state.activeChat = null; busy = false; tool = null; threadEl.replaceChildren(); AS.go("landing");
    composers().forEach(syncSend); AS.renderQA(); AS.emit("chats"); AS.save();
    const sc = document.getElementById("landing-scroller"); if (sc) sc.scrollTop = 0;
  }

  // ---------- send ----------
  async function submit(text) {
    text = (text || "").trim(); if ((!text && !pending.length) || busy) return;
    const model = AS.models.selected(); if (!model) return;
    const q = QA.find((x) => x.id === tool);
    const agent = AS.state.activeAgent && AS.agents ? AS.agents.get(AS.state.activeAgent) : null;
    const project = AS.state.activeProject ? AS.state.projects.find((x) => x.id === AS.state.activeProject) : null;
    let chat = cur();
    if (!chat) {
      chat = { id: AS.uid(), title: AS.clip((text || (pending[0] && pending[0].name) || "Anexo").replace(/\s+/g, " "), 60), created: Date.now(), ts: Date.now(), model: model.id, agentId: agent ? agent.id : null, agentName: agent ? agent.name : null, projectId: project ? project.id : null, messages: [] };
      if (agent && agent.greeting) chat.messages.push({ role: "greeting", content: agent.greeting, model: agent.name });
      AS.state.chats.push(chat); AS.state.activeChat = chat.id;
    }
    busy = true; chat.ts = Date.now();
    const files = pending; pending = []; renderStrips();
    composers().forEach((c) => { parts(c).input.value = ""; syncSend(c); });
    AS.go("chat");
    // attachments -> library + request payload
    const attMsg = [], attReq = [];
    for (const p of files) {
      const item = await AS.lib.add({ name: p.name, kind: p.kind, mime: p.mime, size: p.size, blob: p.file, source: "upload", chatId: chat.id, projectId: project ? project.id : null });
      attMsg.push({ libId: item.id, name: p.name, kind: p.kind, mime: p.mime, size: p.size });
      try {
        if (p.kind === "image" && p.size <= 4 * 1048576) attReq.push({ name: p.name, type: p.mime, dataUrl: await readAs(p.file, "url") });
        else if (isText(p.file) && p.size <= 200 * 1024) attReq.push({ name: p.name, type: p.mime, text: await readAs(p.file, "text") });
        else attReq.push({ name: p.name, type: p.mime, size: p.size, note: "conteúdo não enviado (tamanho/formato)" });
      } catch (_) { attReq.push({ name: p.name, type: p.mime, size: p.size, note: "falha ao ler" }); }
      if (p.thumb) URL.revokeObjectURL(p.thumb);
    }
    if (!threadEl.children.length) chat.messages.forEach((m) => { if (m.role === "greeting") threadEl.append(bubble(m, chat)); });
    const um = { role: "user", content: text }; if (attMsg.length) um.attachments = attMsg;
    chat.messages.push(um); threadEl.append(bubble(um, chat));
    const dots = el("div", "msg msg--assistant", null, [el("div", "msg__bubble", null, [el("span", "typing", { "aria-label": t("Gerando resposta") }, [el("i"), el("i"), el("i")])])]);
    threadEl.append(dots); threadEl.scrollTop = threadEl.scrollHeight; AS.emit("chats"); AS.save();

    const history = chat.messages.filter((m) => m.role === "user" || m.role === "assistant").map((m) => ({ role: m.role, content: m.content }));
    const steps = []; let sys = q ? q.hint : "", temperature, tools = q ? [q.tool] : [], endpoint, headers, mid = model.id, mname = model.name, hits = [];
    const ag = chat.agentId && AS.agents ? AS.agents.get(chat.agentId) : agent;
    const pj = chat.projectId ? AS.state.projects.find((x) => x.id === chat.projectId) : project;
    if (pj) {
      sys = ("Projeto \"" + pj.name + "\"" + (pj.description ? ": " + pj.description : "") + (pj.instructions ? "\n" + pj.instructions : "") + (sys ? "\n\n" + sys : "")).trim();
      const ph = AS.rag.retrieve(pj.docs || [], text, 4); if (ph.length) { hits = hits.concat(ph); sys += "\n\nArquivos do projeto (trechos relevantes):\n" + ph.map((h, i) => "[P" + (i + 1) + "] (" + h.doc + ")\n" + h.text).join("\n\n"); }
    }
    if (ag) {
      const p = AS.agents.prepare(ag, text); hits = hits.concat(p.hits || []);
      sys = (p.system + (sys ? "\n\n" + sys : "")).trim(); temperature = p.temperature; endpoint = p.endpoint; headers = p.headers; tools = tools.concat(p.tools);
      if (p.model && AS.models.byId.has(p.model)) { mid = p.model; mname = AS.models.byId.get(p.model).name; }
    }
    const mode = AS.state.settings.mode;
    steps.push({ title: t("Contexto montado"), text: mname + " · " + (MODES.find((m) => m[0] === mode) || MODES[0])[1] + (ag ? " · " + t("Agente") + ": " + ag.name : "") + (pj ? " · " + t("Projeto") + ": " + pj.name : "") + (tools.length ? " · " + [...new Set(tools)].join(", ") : "") + (attReq.length ? " · " + attReq.length + " anexo(s)" : "") });
    if (hits.length) steps.push({ title: t("Consultando conhecimento"), text: hits.length + " trecho(s): " + [...new Set(hits.map((h) => h.doc))].join(", ") });
    const fullSys = AS.buildSystem(sys);
    steps.push({ title: t("Enviando ao backend"), text: (endpoint || AS.CFG.endpoint) ? (endpoint || AS.CFG.endpoint) : t("Sem backend configurado") });
    const ctrl = abort = new AbortController(); let entry;
    try {
      const r = await AS.complete({ endpoint, headers, model: mid, modelName: mname, system: fullSys, messages: history, temperature, tools: [...new Set(tools)], signal: ctrl.signal, mode, attachments: attReq });
      const inTok = r.usage ? r.usage.in : AS.estimateTokens(fullSys + history.map((h) => h.content).join(" ")), outTok = r.usage ? r.usage.out : AS.estimateTokens(r.text), est = !r.usage;
      steps.push(...r.steps); steps.push({ title: t("Resposta recebida"), text: (r.ms / 1000).toFixed(1) + " s · " + AS.fmtNum(outTok) + " tokens de saída" + (est ? " (estimado)" : "") });
      const sources = r.sources.slice(); [...new Set(hits.map((h) => h.doc))].forEach((d) => sources.push({ title: d, url: "", domain: "base de conhecimento local", snippet: "", local: true }));
      entry = { role: "assistant", content: r.text, model: mname, meta: { ms: r.ms, steps, sources, images: r.images, usage: { in: inTok, out: outTok, est }, mode } };
      AS.logUsage({ model: mid, modelName: mname, provider: model.provider || (AS.models.byId.get(mid) || {}).provider || "", chatId: chat.id, mode, tool: tool || (tools[0] || ""), agentId: ag ? ag.id : "", projectId: pj ? pj.id : "", in: inTok, out: outTok, est, ms: r.ms });
    } catch (err) {
      if (ctrl.signal.aborted && String(ctrl.signal.reason) !== "timeout") { dots.remove(); busy = false; composers().forEach(syncSend); return; }
      if (err && err.code === "NO_BACKEND") entry = { role: "notice", content: t("Nenhum backend configurado, então não há resposta do modelo") + " “" + mname + "”. " + t("Defina endpoint em config.js (contrato descrito no arquivo). Esta mensagem é da interface, não do modelo.") };
      else entry = { role: "error", content: t("Falha ao obter resposta: ") + (err && err.name === "AbortError" ? t("Requisição cancelada ou expirou.") : String((err && err.message) || err)) };
    }
    abort = null; dots.remove(); chat.messages.push(entry); threadEl.append(bubble(entry, chat));
    busy = false; tool = null; AS.renderQA(); composers().forEach(syncSend); AS.save(); AS.emit("chats"); threadEl.scrollTop = threadEl.scrollHeight;
    const ci = composers().find((c) => c.dataset.composer === "chat"); if (ci) parts(ci).input.focus();
  }

  // ---------- search dialog ----------
  function openSearch() {
    const box = el("div", "srch", { role: "dialog", "aria-label": t("Buscar conversas") });
    const input = el("input", "srch__input", { type: "search", placeholder: t("Buscar em conversas…"), "aria-label": t("Buscar conversas"), autocomplete: "off" });
    const list = el("div", "srch__list", { role: "listbox" });
    box.append(el("div", "srch__bar", null, [icon("search", 18), input]), list);
    const L = AS.layer(box, { center: false }); let sel = 0, items = [];
    const draw = () => {
      const q = input.value.trim().toLowerCase(); list.replaceChildren();
      items = AS.state.chats.slice().sort((a, b) => b.ts - a.ts).map((c) => {
        const full = c.messages.map((m) => m.content || "").join(" ").replace(/\s+/g, " "); const hay = (c.title + " " + full).toLowerCase();
        if (q && !hay.includes(q)) return null;
        const at = full.toLowerCase().indexOf(q); const snip = q && at >= 0 ? full.slice(Math.max(0, at - 30), Math.max(0, at - 30) + 90) : "";
        return { c, snip };
      }).filter(Boolean).slice(0, 50);
      if (!items.length) { list.append(el("div", "srch__empty", null, [t("Nenhuma conversa encontrada.")])); return; }
      sel = Math.min(sel, items.length - 1);
      items.forEach((it, i) => { const r = el("button", "srch__item" + (i === sel ? " is-sel" : ""), { type: "button", role: "option", "aria-selected": String(i === sel) }, [el("span", "srch__t", null, [it.c.title]), it.snip ? el("span", "srch__s", null, [it.snip]) : null]); r.addEventListener("click", () => { L.close(); openChat(it.c.id); }); list.append(r); });
    };
    input.addEventListener("input", () => { sel = 0; draw(); });
    input.addEventListener("keydown", (e) => { if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); draw(); } else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); } else if (e.key === "Enter" && items[sel]) { L.close(); openChat(items[sel].c.id); } });
    draw(); AS.translateDom(box); input.focus();
  }

  AS.chat = { submit, newChat, openChat, delChat, renameChat, openSearch, renderThread, addFiles, clearHistory() { AS.state.chats = []; AS.state.activeChat = null; AS.save(); newChat(); }, newChatIn(opts) { opts = opts || {}; newChat(); if ("agent" in opts) AS.state.activeAgent = opts.agent; if ("project" in opts) AS.state.activeProject = opts.project; AS.save(); AS.renderContextChips(); AS.renderQA(); const i = parts(hero).input; if (i) i.focus(); }, fill(text) { newChat(); const i = parts(hero).input; i.value = text; i.dispatchEvent(new Event("input", { bubbles: true })); i.focus(); } };

  AS.initChat = () => {
    const clone = hero.cloneNode(true); clone.id = "composer-chat"; clone.dataset.composer = "chat";
    const ci = clone.querySelector('input[type="text"]'); ci.id = "composer-input-chat"; ci.value = "";
    document.getElementById("chat-composer-slot").append(clone);
    composers().forEach(wire); AS.renderQA(); AS.renderChips(); AS.renderContextChips(); renderModeChips();
    if (AS.state.activeChat && cur()) { AS.go("chat"); renderThread(); }
  };
})();
