(() => {
  "use strict";
  const { el, icon, t } = AS;

  AS.tr([
    ["Conta", "Account", "Cuenta"], ["Aparência", "Appearance", "Apariencia"], ["Idioma", "Language", "Idioma"], ["Customizar", "Customize", "Personalizar"],
    ["Agentes", "Agents", "Agentes"], ["Planos", "Plans", "Planes"], ["Controles de Dados", "Data controls", "Controles de datos"], ["Atalhos", "Shortcuts", "Atajos"],
    ["Sobre a IA", "About the AI", "Acerca de la IA"], ["Pesquisar", "Search", "Buscar"], ["Configurações", "Settings", "Configuración"],
    ["Sair", "Sign out", "Cerrar sesión"], ["Entrar", "Sign in", "Iniciar sesión"], ["Visitante", "Guest", "Invitado"], ["Sem conta conectada", "No account signed in", "Sin cuenta conectada"],
    ["Plano atual", "Current plan", "Plan actual"], ["Ver planos", "View plans", "Ver planes"], ["Este navegador", "This browser", "Este navegador"],
    ["Dados salvos localmente", "Data saved locally", "Datos guardados localmente"], ["Conversas, agentes e preferências ficam neste navegador.", "Chats, agents and preferences stay in this browser.", "Las conversaciones, agentes y preferencias se quedan en este navegador."],
    ["Tema", "Theme", "Tema"], ["Escuro", "Dark", "Oscuro"], ["Claro", "Light", "Claro"], ["Sistema", "System", "Sistema"],
    ["Zoom da interface", "Interface zoom", "Zoom de la interfaz"], ["Restaurar", "Reset", "Restablecer"], ["Fonte de escrita", "Writing font", "Fuente de escritura"],
    ["Padrão", "Default", "Predeterminada"], ["Serifada", "Serif", "Serif"], ["Monoespaçada", "Monospace", "Monoespaciada"], ["Aa Visualização", "Aa Preview", "Aa Vista previa"],
    ["Idioma da interface e das respostas", "Interface and reply language", "Idioma de la interfaz y de las respuestas"],
    ["Interface traduzida", "Interface translated", "Interfaz traducida"], ["Interface em inglês (tradução ainda não disponível); as respostas seguem este idioma.", "Interface in English (translation not available yet); replies follow this language.", "Interfaz en inglés (traducción aún no disponible); las respuestas siguen este idioma."],
    ["O que o assistente deve saber sobre você?", "What should the assistant know about you?", "¿Qué debe saber el asistente sobre ti?"], ["Como o assistente deve responder?", "How should the assistant reply?", "¿Cómo debe responder el asistente?"],
    ["Ex.: sou desenvolvedor, moro em Porto Alegre, prefiro exemplos em Python.", "E.g. I'm a developer, I live in Lisbon, I prefer Python examples.", "Ej.: soy desarrollador, vivo en Madrid, prefiero ejemplos en Python."],
    ["Ex.: respostas curtas, tom informal, sempre com passos numerados.", "E.g. short answers, informal tone, always with numbered steps.", "Ej.: respuestas cortas, tono informal, siempre con pasos numerados."],
    ["Usar minhas instruções nas conversas", "Use my instructions in chats", "Usar mis instrucciones en las conversaciones"], ["Enviadas ao backend como parte do prompt de sistema.", "Sent to the backend as part of the system prompt.", "Se envían al backend como parte del prompt del sistema."],
    ["Gerenciar agentes", "Manage agents", "Gestionar agentes"], ["agentes criados", "agents created", "agentes creados"], ["Abrir agentes", "Open agents", "Abrir agentes"], ["Criar agente", "Create agent", "Crear agente"],
    ["Preço a definir em config.js", "Price to be set in config.js", "Precio por definir en config.js"], ["Escolher", "Choose", "Elegir"], ["Plano ativo", "Active plan", "Plan activo"], ["Cobrança não configurada neste site.", "Billing is not configured on this site.", "La facturación no está configurada en este sitio."],
    ["Exportar tudo (JSON)", "Export everything (JSON)", "Exportar todo (JSON)"], ["Importar backup", "Import backup", "Importar copia"], ["Apagar histórico de conversas", "Delete chat history", "Borrar historial de conversaciones"],
    ["Apagar todos os dados", "Delete all data", "Borrar todos los datos"], ["Exportar", "Export", "Exportar"], ["Importar", "Import", "Importar"], ["Apagar", "Delete", "Borrar"], ["Confirmar", "Confirm", "Confirmar"],
    ["Backup importado.", "Backup imported.", "Copia importada."], ["Arquivo inválido.", "Invalid file.", "Archivo inválido."], ["Histórico apagado.", "History deleted.", "Historial borrado."],
    ["Buscar conversas", "Search chats", "Buscar conversaciones"], ["Nova conversa", "New chat", "Nueva conversación"], ["Abrir configurações", "Open settings", "Abrir configuración"], ["Mostrar atalhos", "Show shortcuts", "Mostrar atajos"],
    ["Enviar mensagem", "Send message", "Enviar mensaje"], ["Fechar janela", "Close window", "Cerrar ventana"],
    ["Versão", "Version", "Versión"], ["Modelos disponíveis", "Available models", "Modelos disponibles"], ["Provedores", "Providers", "Proveedores"],
    ["Como as respostas funcionam", "How replies work", "Cómo funcionan las respuestas"],
    ["O Firework é uma interface: as respostas vêm do backend configurado em config.js (campo endpoint). Sem backend, a interface avisa que não há resposta, em vez de simular uma. O modelo escolhido, suas instruções e o agente ativo são enviados junto com cada mensagem.", "Firework is an interface: replies come from the backend set in config.js (endpoint field). With no backend, the interface says there is no reply instead of faking one. The chosen model, your instructions and the active agent are sent with every message.", "Firework es una interfaz: las respuestas vienen del backend definido en config.js (campo endpoint). Sin backend, la interfaz avisa que no hay respuesta en lugar de simularla. El modelo elegido, tus instrucciones y el agente activo se envían con cada mensaje."],
    ["Limites", "Limits", "Límites"], ["Modelos de IA podem errar. Confira informações importantes. Agentes usam instruções e conhecimento enviados no prompt; não há retreino do modelo.", "AI models can make mistakes. Check important information. Agents use instructions and knowledge sent in the prompt; the model is not retrained.", "Los modelos de IA pueden cometer errores. Verifica la información importante. Los agentes usan instrucciones y conocimiento enviados en el prompt; no se reentrena el modelo."],
    ["Bandeira = país de origem do provedor (informação de apoio, pode estar incompleta).", "Flag = provider's country of origin (supporting info, may be incomplete).", "Bandera = país de origen del proveedor (información de apoyo, puede estar incompleta)."],
    ["modelos", "models", "modelos"], ["Provedores de modelos", "Model providers", "Proveedores de modelos"],
  ]);

  let S = null; // open dialog state

  function setText(node, txt) {
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT); let n, last = null;
    while ((n = w.nextNode())) if (n.nodeValue.trim()) { last = n; break; }
    if (last) last.nodeValue = txt; else node.append(document.createTextNode(txt));
  }
  const dlText = (name, data, mime) => {
    const a = el("a", null, { href: URL.createObjectURL(new Blob([data], { type: mime })), download: name }); document.body.append(a); a.click(); a.remove();
  };

  const NAV = [
    ["conta", "Conta", "user"], ["aparencia", "Aparência", "palette"], ["idioma", "Idioma", "globe"], ["customizar", "Customizar", "sliders"],
    ["agentes", "Agentes", "bot"], ["planos", "Planos", "card"], ["dados", "Controles de Dados", "db"], ["atalhos", "Atalhos", "keyboard"], ["sobre", "Sobre a IA", "info"],
  ];

  AS.openSettings = (pane) => {
    if (S) { show(pane || S.pane); return; }
    const frag = AS.template("tpl-settings"); const holder = el("div", "gk-holder"); holder.append(frag);
    const layer = AS.layer(holder, { onClose: () => { S = null; } });
    const dlg = holder.querySelector("[role=dialog]");
    const nav = dlg.querySelector("nav[aria-label]"); const list = nav.querySelector('[data-slot="sidebar-scrolling-content"] > div');
    const btns = [...list.querySelectorAll(":scope > button")];
    const main = nav.nextElementSibling, header = main.querySelector("header");
    const region = main.querySelector("[role=region]"), stack = region.querySelector("[data-settings-stack]");
    const sec = stack.querySelector("section"), grp = sec.querySelector("[data-settings-stack]");
    const rows = [...grp.querySelectorAll("[data-settings-row]")];
    const acctRow = rows[0];
    const idRow = rows.find((r) => /Idioma/.test(r.textContent)) || rows[1] || acctRow;
    const btnTpl = (rows.map((r) => r.querySelector("button")).find((b) => b && /Atualizar|Conectar/.test(b.textContent))) || acctRow.querySelector("button");
    const subTpl = acctRow.querySelectorAll("[data-settings-row-text] > span")[1];
    S = { layer, dlg, nav, list, btns, header, region, stack, tplSec: sec.cloneNode(true), tplSep: grp.querySelector("[data-settings-separator]").cloneNode(true),
      tplRow: idRow.cloneNode(true), tplAcct: acctRow.cloneNode(true), tplBtn: btnTpl.cloneNode(true), tplSub: subTpl.cloneNode(true),
      actCls: btns[0].className, inCls: (btns[1] || btns[0]).className, tplNav: btns[0].cloneNode(true), pane: "conta" };
    // nav
    list.replaceChildren();
    NAV.forEach(([id, label, ico]) => {
      const b = S.tplNav.cloneNode(true); b.dataset.pane = id; b.removeAttribute("aria-current");
      const old = b.querySelector("svg"); if (old) { const ns = icon(ico, 20); ns.setAttribute("class", old.getAttribute("class") || ""); old.replaceWith(ns); }
      setText(b, label); b.addEventListener("click", () => show(id)); list.append(b);
    });
    // search in nav
    const si = nav.querySelector('input[type="search"]'); si.setAttribute("placeholder", t("Pesquisar"));
    si.addEventListener("input", () => { const q = si.value.trim().toLowerCase(); list.querySelectorAll("button").forEach((b) => { b.hidden = !!q && !b.textContent.toLowerCase().includes(q) && !t(b.textContent).toLowerCase().includes(q); }); });
    // close button in header
    const slot = header.querySelectorAll(":scope > div")[1];
    const x = el("button", "gk-x", { type: "button", "aria-label": t("Fechar") }, [icon("x", 20)]); x.addEventListener("click", () => layer.close()); (slot || header).append(x);
    const upg = [...dlg.querySelectorAll("button")].find((b) => /^Atualizar$/.test(b.textContent.trim())); if (upg) upg.addEventListener("click", () => { layer.close(); AS.pricing.open("settings"); });
    show(pane || "conta");
    dlg.focus && dlg.focus({ preventScroll: true });
  };

  // ---------- building blocks ----------
  function section(title, nodes) {
    const s = S.tplSec.cloneNode(true); s.querySelector("h3").textContent = t(title);
    const g = s.querySelector("[data-settings-stack]"); g.replaceChildren();
    nodes.forEach((n) => { g.append(S.tplSep.cloneNode(true)); g.append(n); }); return s;
  }
  function row(title, sub, control) {
    const r = S.tplRow.cloneNode(true); const txt = r.querySelector("[data-settings-row-text]"); const sp = txt.querySelectorAll(":scope > span");
    sp[0].textContent = t(title);
    if (sub) { const s = sp[1] || txt.appendChild(S.tplSub.cloneNode(true)); s.textContent = t(sub); } else if (sp[1]) sp[1].remove();
    const right = r.querySelector("[data-settings-row] > div:last-child") || r.lastElementChild; right.replaceChildren(control); return r;
  }
  function btn(label, fn) { const b = S.tplBtn.cloneNode(true); setText(b, t(label)); b.addEventListener("click", fn); return b; }
  function block(node) { const d = el("div", "gk-block"); d.append(node); return d; }
  function seg(opts, val, on) {
    const w = el("div", "gk-seg", { role: "radiogroup" });
    opts.forEach(([v, l]) => { const b = el("button", "gk-seg__b" + (v === val ? " is-on" : ""), { type: "button", role: "radio", "aria-checked": String(v === val) }, [t(l)]); b.addEventListener("click", () => { on(v); w.querySelectorAll("button").forEach((x) => { const o = x === b; x.classList.toggle("is-on", o); x.setAttribute("aria-checked", String(o)); }); }); w.append(b); });
    return w;
  }
  function toggle(val, on) {
    const b = el("button", "gk-switch" + (val ? " is-on" : ""), { type: "button", role: "switch", "aria-checked": String(!!val) }, [el("i")]);
    b.addEventListener("click", () => { const v = b.getAttribute("aria-checked") !== "true"; b.setAttribute("aria-checked", String(v)); b.classList.toggle("is-on", v); on(v); }); return b;
  }
  const cfg = AS.state.settings;

  // ---------- panes ----------
  const PANES = {
    conta() {
      const u = AS.state.user, a = S.tplAcct.cloneNode(true);
      const sp = a.querySelectorAll("[data-settings-row-text] > span");
      sp[0].textContent = u ? u.name : t("Visitante"); sp[0].setAttribute("data-bind", "name"); sp[1].textContent = u ? u.email : "Acesso por senha"; sp[1].setAttribute("data-bind", "email");
      const txtBox = a.querySelector("[data-settings-row-text]"); const av = txtBox && txtBox.previousElementSibling; const letter = ((u ? u.name : "V").trim()[0] || "V").toUpperCase();
      if (av) { av.replaceChildren(el("span", "gk-initial", null, [letter])); av.classList.add("gk-av"); }
      const ctl = a.querySelector("[data-settings-row] > div:last-child") || a.lastElementChild; ctl.replaceChildren(btn(u ? "Sair" : "Bloquear", () => { if (u) { AS.auth.logout(); S && show("conta"); } else { S.layer.close(); window.dispatchEvent(new CustomEvent("firework-lock")); } }));
      const plan = AS.CFG.plans.find((p) => p.id === (cfg.plan || "free")) || { name: "Gratuito" };
      return [section("Conta", [a]), section("Plano atual", [row("Plano atual", null, el("span", "gk-val", null, [plan.name])), row("Ver planos", null, btn("Ver planos", () => { S.layer.close(); AS.pricing.open("settings"); }))]),
        section("Este navegador", [row("Dados salvos localmente", "Conversas, agentes e preferências ficam neste navegador.", el("span"))])];
    },
    aparencia() {
      const zoom = el("div", "gk-step"); const val = el("span", "gk-step__v", null, [cfg.zoom + "%"]);
      const set = (z) => { cfg.zoom = Math.min(150, Math.max(70, z)); val.textContent = cfg.zoom + "%"; AS.save(); AS.applyAppearance(); };
      const m = el("button", "gk-step__b", { type: "button", "aria-label": "−" }, [icon("minus", 16)]), p = el("button", "gk-step__b", { type: "button", "aria-label": "+" }, [icon("plus", 16)]);
      m.addEventListener("click", () => set(cfg.zoom - 10)); p.addEventListener("click", () => set(cfg.zoom + 10));
      const rs = el("button", "gk-step__r", { type: "button" }, [t("Restaurar")]); rs.addEventListener("click", () => set(100));
      zoom.append(m, val, p, rs);
      const sel = el("select", "gk-select", { "aria-label": t("Fonte de escrita") });
      [["default", "Padrão"], ["system", "Sistema"], ["serif", "Serifada"], ["mono", "Monoespaçada"]].forEach(([v, l]) => sel.append(el("option", null, { value: v, selected: v === cfg.font ? "" : null }, [t(l)])));
      sel.addEventListener("change", () => { cfg.font = sel.value; AS.save(); AS.applyAppearance(); });
      return [section("Aparência", [row("Tema", null, seg([["dark", "Escuro"], ["light", "Claro"], ["system", "Sistema"]], cfg.theme, (v) => { cfg.theme = v; AS.save(); AS.applyAppearance(); })),
        row("Zoom da interface", null, zoom), row("Fonte de escrita", null, sel)])];
    },
    idioma() {
      const box = el("div", "gk-langs", { role: "radiogroup", "aria-label": t("Idioma") });
      AS.LANGS.forEach((l) => {
        const on = l.code === cfg.lang;
        const b = el("button", "gk-lang" + (on ? " is-on" : ""), { type: "button", role: "radio", "aria-checked": String(on), lang: l.code }, [
          el("img", "gk-flag", { src: "assets/flags/" + l.flag + ".svg", alt: "", width: "24", height: "18" }), el("span", "gk-lang__n", null, [l.name]),
          el("span", "gk-lang__s", null, [l.ui ? t("Interface traduzida") : "EN"]), on ? icon("check", 18) : null]);
        b.addEventListener("click", () => { cfg.lang = l.code; AS.save(); AS.applyAppearance(); AS.translateDom(); AS.emit("lang"); show("idioma"); });
        box.append(b);
      });
      const cur = AS.langInfo(); const nodes = [block(box)];
      if (!cur.ui) nodes.push(block(el("p", "gk-note", null, [t("Interface em inglês (tradução ainda não disponível); as respostas seguem este idioma.")])));
      return [section("Idioma da interface e das respostas", nodes)];
    },
    customizar() {
      const ta = (key, label, ph) => {
        const wrap = el("label", "gk-field", null, [el("span", "gk-field__l", null, [t(label)])]);
        const a = el("textarea", "gk-ta", { rows: "5", maxlength: "1500", placeholder: t(ph) }); a.value = cfg[key];
        const cnt = el("span", "gk-field__c", null, [a.value.length + "/1500"]);
        a.addEventListener("input", () => { cfg[key] = a.value; cnt.textContent = a.value.length + "/1500"; AS.save(); }); wrap.append(a, cnt); return wrap;
      };
      return [section("Customizar", [block(ta("about", "O que o assistente deve saber sobre você?", "Ex.: sou desenvolvedor, moro em Porto Alegre, prefiro exemplos em Python.")),
        block(ta("style", "Como o assistente deve responder?", "Ex.: respostas curtas, tom informal, sempre com passos numerados.")),
        row("Usar minhas instruções nas conversas", "Enviadas ao backend como parte do prompt de sistema.", toggle(cfg.useInstr, (v) => { cfg.useInstr = v; AS.save(); }))])];
    },
    agentes() {
      const n = AS.state.agents.length;
      return [section("Gerenciar agentes", [row("Agentes", n + " " + t("agentes criados"), btn("Abrir agentes", () => { S.layer.close(); AS.go("agents"); })), row("Criar agente", null, btn("Criar agente", () => { S.layer.close(); AS.go("agents"); AS.agents.edit(null); }))])];
    },
    planos() {
      const p = AS.plan(); const modes = (p.unlocks || []).map((x) => x[0].toUpperCase() + x.slice(1)).join(", ");
      return [section("Planos", [row("Plano atual", modes ? modes : null, el("span", "gk-val", null, [p.name])), row("Ver planos", null, btn("Ver planos", () => { S.layer.close(); AS.pricing.open("settings"); }))])];
    },
    dados() {
      const file = el("input", "gk-file", { type: "file", accept: "application/json,.json", hidden: "" });
      file.addEventListener("change", async () => {
        try { const d = JSON.parse(await file.files[0].text()); if (!d || !d.state || typeof d.state !== "object") throw new Error("shape");
          AS.state = Object.assign(AS.state, d.state); AS.state.settings = Object.assign({}, AS.state.settings, d.state.settings || {}); AS.save(); AS.toast(t("Backup importado.")); setTimeout(() => location.reload(), 600);
        } catch (_) { AS.toast(t("Arquivo inválido.")); }
      });
      const armed = (label, fn) => { const b = btn(label, () => { if (b.dataset.arm) { fn(); delete b.dataset.arm; setText(b, t(label)); } else { b.dataset.arm = "1"; setText(b, t("Confirmar")); setTimeout(() => { if (b.dataset.arm) { delete b.dataset.arm; setText(b, t(label)); } }, 4000); } }); return b; };
      return [section("Controles de Dados", [row("Exportar tudo (JSON)", null, btn("Exportar", () => dlText("Firework-backup.json", JSON.stringify({ app: "Firework", version: AS.CFG.version, exportedAt: new Date().toISOString(), state: AS.state }, null, 2), "application/json"))),
        row("Importar backup", null, el("span", null, null, [btn("Importar", () => file.click()), file])),
        row("Apagar histórico de conversas", null, armed("Apagar", () => { AS.chat.clearHistory(); AS.toast(t("Histórico apagado.")); })),
        row("Apagar todos os dados", null, armed("Apagar", () => { AS.resetAll(); location.reload(); }))])];
    },
    atalhos() {
      const K = [["Buscar conversas", "Ctrl K"], ["Nova conversa", "Ctrl Shift O"], ["Abrir configurações", "Ctrl ,"], ["Mostrar atalhos", "Ctrl /"], ["Enviar mensagem", "Enter"], ["Fechar janela", "Esc"]];
      return [section("Atalhos", K.map(([l, k]) => row(l, null, el("span", "gk-keys", null, k.split(" ").map((x) => el("kbd", null, null, [x === "Ctrl" && /Mac/.test(navigator.platform) ? "⌘" : x]))))))];
    },
    sobre() {
      const cat = AS.models.all, provs = {};
      cat.forEach((m) => { if (m.provider) provs[m.provider] = (provs[m.provider] || 0) + 1; });
      const grid = el("div", "gk-provs");
      Object.keys(provs).sort((a, b) => provs[b] - provs[a]).forEach((p) => {
        const info = AS.models.providers[p] || {}, m = cat.find((x) => x.provider === p && x.icon);
        const lg = m ? el("img", "gk-prov__logo", { src: "assets/" + m.icon, alt: "", loading: "lazy" }) : el("span", "gk-prov__mono", null, [p[0]]);
        grid.append(el("div", "gk-prov", { title: p }, [lg, el("span", "gk-prov__n", null, [p]), info.country ? el("img", "gk-flag gk-flag--s", { src: "assets/flags/" + info.country + ".svg", alt: "", width: "18", height: "13" }) : null, el("span", "gk-prov__c", null, [String(provs[p])])]));
      });
      return [section("Sobre a IA", [row("Firework", null, el("span", "gk-val", null, [t("Versão") + " " + AS.CFG.version])), row("Modelos disponíveis", null, el("span", "gk-val", null, [String(cat.length)])), row("Provedores", null, el("span", "gk-val", null, [String(Object.keys(provs).length)]))]),
        section("Como as respostas funcionam", [block(el("p", "gk-note", null, [t("O Firework é uma interface: as respostas vêm do backend configurado em config.js (campo endpoint). Sem backend, a interface avisa que não há resposta, em vez de simular uma. O modelo escolhido, suas instruções e o agente ativo são enviados junto com cada mensagem.")]))]),
        section("Limites", [block(el("p", "gk-note", null, [t("Modelos de IA podem errar. Confira informações importantes. Agentes usam instruções e conhecimento enviados no prompt; não há retreino do modelo.")]))]),
        section("Provedores de modelos", [block(grid), block(el("p", "gk-note gk-note--s", null, [t("Bandeira = país de origem do provedor (informação de apoio, pode estar incompleta).")]))])];
    },
  };

  function show(id) {
    if (!S || !PANES[id]) return; S.pane = id;
    S.list.querySelectorAll("button").forEach((b) => { const on = b.dataset.pane === id; b.className = on ? S.actCls : S.inCls; if (on) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current"); });
    const h1 = S.header.querySelector("h1"); h1.textContent = t(NAV.find((n) => n[0] === id)[1]);
    const nodes = PANES[id](); S.stack.replaceChildren(...nodes);
    S.region.scrollTop = 0; AS.translateDom(S.dlg);
  }
})();
