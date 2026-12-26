(() => {
  "use strict";
  const { el, icon, t } = AS;
  AS.tr([
    ["Agentes", "Agents", "Agentes"], ["Projetos", "Projects", "Proyectos"], ["Chats", "Chats", "Chats"], ["Novo agente", "New agent", "Nuevo agente"], ["Novo projeto", "New project", "Nuevo proyecto"],
    ["Sem agentes ainda.", "No agents yet.", "Aún no hay agentes."], ["Sem projetos ainda.", "No projects yet.", "Aún no hay proyectos."], ["Sem conversas ainda.", "No chats yet.", "Aún no hay conversaciones."],
    ["Biblioteca", "Library", "Biblioteca"], ["Templates", "Templates", "Plantillas"], ["Discover", "Discover", "Descubrir"], ["Analytics", "Analytics", "Analíticas"],
    ["Ajuda", "Help", "Ayuda"], ["Atalhos de teclado", "Keyboard shortcuts", "Atajos de teclado"], ["Configurações", "Settings", "Configuración"], ["Visitante", "Guest", "Invitado"],
    ["Notificações", "Notifications", "Notificaciones"], ["Nenhuma notificação", "No notifications", "Sin notificaciones"], ["Marcar tudo como lido", "Mark all as read", "Marcar todo como leído"], ["Fechar", "Close", "Cerrar"],
    ["Fixar", "Pin", "Fijar"], ["Desafixar", "Unpin", "Desfijar"], ["Mover para nova seção", "Move to new section", "Mover a nueva sección"], ["Renomear agente", "Rename agent", "Renombrar agente"], ["Renomear projeto", "Rename project", "Renombrar proyecto"], ["Renomear conversa", "Rename chat", "Renombrar conversación"],
    ["Editar perfil", "Edit profile", "Editar perfil"], ["Editar projeto", "Edit project", "Editar proyecto"], ["Ocultar da barra lateral", "Hide from sidebar", "Ocultar de la barra lateral"], ["Excluir", "Delete", "Eliminar"], ["Confirmar", "Confirm", "Confirmar"],
    ["Nome da seção", "Section name", "Nombre de la sección"], ["Novo nome", "New name", "Nuevo nombre"], ["Mais ações", "More actions", "Más acciones"], ["Salvar", "Save", "Guardar"], ["Cancelar", "Cancel", "Cancelar"],
    ["Como começar", "Getting started", "Primeros pasos"], ["Escolha um modelo no seletor ao lado do campo de mensagem, escreva e envie. Use Agentes para criar assistentes com instruções e conhecimento próprios, e Projetos para agrupar conversas e arquivos.", "Pick a model in the selector next to the message box, write and send. Use Agents to create assistants with their own instructions and knowledge, and Projects to group chats and files.", "Elige un modelo en el selector junto al cuadro de mensaje, escribe y envía. Usa Agentes para crear asistentes con instrucciones y conocimiento propios, y Proyectos para agrupar conversaciones y archivos."],
    ["Respostas não aparecem?", "No replies?", "¿No aparecen respuestas?"], ["O site precisa de um backend: defina endpoint em config.js. Sem ele a interface avisa que não há resposta.", "The site needs a backend: set endpoint in config.js. Without it the interface says there is no reply.", "El sitio necesita un backend: define endpoint en config.js. Sin él la interfaz avisa que no hay respuesta."],
    ["Seus dados", "Your data", "Tus datos"], ["Conversas, agentes, projetos e preferências ficam neste navegador; arquivos da Biblioteca ficam no IndexedDB. Exporte um backup em Configurações → Controles de Dados.", "Chats, agents, projects and preferences stay in this browser; Library files live in IndexedDB. Export a backup in Settings → Data controls.", "Las conversaciones, agentes, proyectos y preferencias se quedan en este navegador; los archivos de la Biblioteca están en IndexedDB. Exporta una copia en Configuración → Controles de datos."],
    ["Contato do suporte", "Support contact", "Contacto de soporte"], ["Defina support em config.js para mostrar um contato aqui.", "Set support in config.js to show a contact here.", "Define support en config.js para mostrar un contacto aquí."],
  ]);
  const ui = () => (AS.state.ui = AS.state.ui || { collapsed: {} });

  // ---------- context menu from the Grok bot-menu capture ----------
  const KEY = { pin: 0, move: 1, rename: 2, edit: 3, hide: 6, delete: 7 };
  function ctxMenu(anchor, actions) {
    const frag = AS.template("tpl-botmenu"); const src = frag.querySelector("[role=menu]"); if (!src) return;
    const items = [...src.querySelectorAll('[role="menuitem"]')], sep = src.querySelector('[role="separator"]');
    const menu = src.cloneNode(false); let sp = null;
    const parent = items[0].parentElement; const holder = parent.cloneNode(false); menu.append(holder);
    actions.forEach((a) => {
      if (a === "-") { if (sep) holder.append(sep.cloneNode(true)); return; }
      const node = items[KEY[a.key]].cloneNode(true); const tn = [...node.childNodes].find((n) => n.nodeType === 3); if (tn) tn.nodeValue = a.label; else node.append(a.label);
      node.style.cursor = "pointer"; if (a.danger) node.classList.add("is-danger");
      node.addEventListener("click", () => { pop.close(); a.fn(); }); holder.append(node);
    });
    void sp; const pop = AS.popover(anchor, menu, { side: "bottom", align: "start" }); AS.translateDom(menu);
  }
  function promptName(title, value, cb) {
    const input = el("input", "ab__i", { type: "text", value: value || "", maxlength: "60", "aria-label": title });
    const ok = el("button", "ag__btn ag__btn--p", { type: "button" }, [t("Salvar")]), no = el("button", "ag__btn", { type: "button" }, [t("Cancelar")]);
    const box = el("div", "dlg dlg--s", { role: "dialog", "aria-label": title }, [el("h3", null, null, [title]), input, el("div", "dlg__foot", null, [no, ok])]);
    const L = AS.layer(box); const go = () => { const v = input.value.trim(); if (v) { L.close(); cb(v); } };
    ok.addEventListener("click", go); no.addEventListener("click", () => L.close()); input.addEventListener("keydown", (e) => { if (e.key === "Enter") go(); }); input.focus(); input.select();
  }
  AS.promptName = promptName;
  const armDelete = (fn) => ({ key: "delete", label: t("Excluir"), danger: true, fn });

  // ---------- sections ----------
  const SECS = [
    ["agents", "Agentes", "Novo agente", () => AS.agents.edit(null), () => AS.state.agents.filter((a) => !a.hidden), (a) => ({ id: a.id, label: a.name, lead: AS.agentMark(a, 18), pinned: a.pinned, active: AS.state.activeAgent === a.id,
      open: () => AS.agents.use(a.id),
      menu: [{ key: "pin", label: t(a.pinned ? "Desafixar" : "Fixar"), fn: () => { a.pinned = !a.pinned; AS.save(); AS.emit("agents"); } }, { key: "move", label: t("Mover para nova seção"), fn: () => promptName(t("Nome da seção"), a.category || "", (v) => { a.category = v; AS.save(); AS.emit("agents"); }) },
        { key: "rename", label: t("Renomear agente"), fn: () => promptName(t("Novo nome"), a.name, (v) => { a.name = v; AS.save(); AS.emit("agents"); }) }, { key: "edit", label: t("Editar perfil"), fn: () => AS.agents.edit(a) }, "-",
        { key: "hide", label: t("Ocultar da barra lateral"), fn: () => { a.hidden = true; AS.save(); AS.emit("agents"); } }, armDelete(() => AS.agents.remove(a.id))] }), "Sem agentes ainda."],
    ["projects", "Projetos", "Novo projeto", () => AS.projects.edit(null), () => AS.state.projects, (p) => ({ id: p.id, label: p.name, lead: AS.projectMark(p, 18), pinned: p.pinned, active: AS.state.activeProject === p.id && AS.view() === "project",
      open: () => AS.go("project", p.id),
      menu: [{ key: "pin", label: t(p.pinned ? "Desafixar" : "Fixar"), fn: () => { p.pinned = !p.pinned; AS.save(); AS.emit("projects"); } }, { key: "rename", label: t("Renomear projeto"), fn: () => promptName(t("Novo nome"), p.name, (v) => { p.name = v; AS.save(); AS.emit("projects"); }) },
        { key: "edit", label: t("Editar projeto"), fn: () => AS.projects.edit(p) }, "-", armDelete(() => AS.projects.remove(p.id))] }), "Sem projetos ainda."],
    ["chats", "Chats", "Nova conversa", () => AS.chat.newChat(), () => AS.state.chats.slice().sort((a, b) => b.ts - a.ts).slice(0, 40), (c) => ({ id: c.id, label: c.title, lead: icon("chat", 18), pinned: c.pinned, active: AS.state.activeChat === c.id && AS.view() === "chat",
      open: () => AS.chat.openChat(c.id),
      menu: [{ key: "pin", label: t(c.pinned ? "Desafixar" : "Fixar"), fn: () => { c.pinned = !c.pinned; AS.save(); AS.emit("chats"); } }, { key: "rename", label: t("Renomear conversa"), fn: () => promptName(t("Novo nome"), c.title, (v) => AS.chat.renameChat(c.id, v)) }, "-", armDelete(() => AS.chat.delChat(c.id))] }), "Sem conversas ainda."],
  ];
  function renderSections() {
    const host = document.getElementById("side-sections"); if (!host) return; host.replaceChildren();
    SECS.forEach(([id, title, addLabel, add, list, map, empty]) => {
      const closed = !!ui().collapsed[id];
      const head = el("div", "sbs__head"); const tg = el("button", "sbs__title", { type: "button", "aria-expanded": String(!closed) }, [el("span", null, null, [t(title)]), icon(closed ? "chevron" : "down", 14)]);
      tg.addEventListener("click", () => { ui().collapsed[id] = !closed; AS.save(); renderSections(); });
      const plus = el("button", "sbs__add", { type: "button", "aria-label": t(addLabel), title: t(addLabel) }, [icon("plus", 16)]); plus.addEventListener("click", add);
      head.append(tg, plus); const sec = el("section", "sbs", { "data-sec": id }, [head]);
      if (!closed) {
        const items = list().map(map).sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0));
        if (!items.length) sec.append(el("div", "sbs__empty", null, [t(empty)]));
        items.forEach((it) => {
          const row = el("div", "sbi" + (it.active ? " is-active" : "") + (it.pinned ? " is-pinned" : ""));
          const b = el("button", "sbi__btn", { type: "button", title: it.label }, [el("span", "sbi__lead", null, [it.lead]), el("span", "sbi__t", null, [AS.clip(it.label, 34)])]);
          b.addEventListener("click", it.open);
          const more = el("button", "sbi__more", { type: "button", "aria-label": t("Mais ações"), "aria-haspopup": "menu" }, [icon("dots", 16)]); more.addEventListener("click", (e) => { e.stopPropagation(); ctxMenu(more, it.menu); });
          row.append(b, more); sec.append(row);
        });
      }
      host.append(sec);
    });
  }

  // ---------- account area (bottom of the sidebar) ----------
  function accountMenu(anchor) {
    const frag = AS.template("tpl-umenu"); const src = frag.querySelector("[role=menu]"); if (!src) return;
    const its = [...src.querySelectorAll('[role="menuitem"]')], cfg = its.find((i) => /Configura/.test(i.textContent)), keys = its.find((i) => /Atalhos/.test(i.textContent)), sep = src.querySelector('[role="separator"]');
    const menu = src.cloneNode(false); void sep;
    const mk = (tpl, label, ico, fn) => { const n = tpl.cloneNode(true); const lab = n.querySelector(".text-subheadline"); if (lab) lab.textContent = label; if (ico) { const old = n.querySelector("svg"); if (old) { const s = icon(ico, 20); old.replaceWith(s); } } n.addEventListener("click", () => { pop.close(); fn(); }); return n; };
    menu.append(mk(cfg, t("Configurações"), null, () => AS.openSettings("conta")), mk(cfg, t("Ajuda"), "help", () => AS.help()), mk(keys, t("Atalhos de teclado"), null, () => AS.openSettings("atalhos")));
    menu.style.minWidth = "220px";
    const pop = AS.popover(anchor, menu, { side: "top", align: "start" });
  }
  function renderAccount() {
    const host = document.getElementById("side-account"); if (!host) return; host.replaceChildren();
    const u = AS.state.user; const unread = AS.state.notifications.filter((n) => !n.read).length;
    const av = el("span", "acct__av", null, [u ? (u.name[0] || "A").toUpperCase() : icon("user", 16)]);
    const btn = el("button", "acct", { type: "button", "aria-haspopup": "menu", title: u ? u.email : t("Visitante") }, [av, el("span", "acct__n", null, [u ? u.name : t("Visitante")])]);
    btn.addEventListener("click", () => accountMenu(btn));
    const bell = el("button", "acct__bell", { type: "button", "aria-label": t("Notificações"), title: t("Notificações"), "aria-haspopup": "dialog" }, [icon("bell", 20), unread ? el("i", "acct__badge", null, [String(Math.min(unread, 9))]) : null]);
    bell.addEventListener("click", () => openNotifs(bell));
    host.append(btn, bell);
  }
  function openNotifs(anchor) {
    const frag = AS.template("tpl-notif"); const dlg = frag.querySelector("[role=dialog]"); if (!dlg) return;
    const body = dlg.lastElementChild; const list = AS.state.notifications;
    const closeBtn = dlg.querySelector('[data-slot="popover-close"]'); const h2 = dlg.querySelector("h2"); if (h2) h2.textContent = t("Notificações");
    if (closeBtn) closeBtn.addEventListener("click", () => pop.close());
    const wrap = el("div", "notif__list");
    if (!list.length) wrap.append(el("div", "text-subheadline-emphasized", null, [t("Nenhuma notificação")]));
    else {
      list.slice(0, 30).forEach((n) => wrap.append(el("div", "notif__i" + (n.read ? "" : " is-new"), null, [el("b", null, null, [n.title]), n.text ? el("span", null, null, [n.text]) : null, el("small", null, null, [AS.fmtDate(n.ts)])])));
      const all = el("button", "notif__all", { type: "button" }, [t("Marcar tudo como lido")]); all.addEventListener("click", () => { list.forEach((n) => { n.read = true; }); AS.save(); AS.emit("notif"); wrap.querySelectorAll(".is-new").forEach((x) => x.classList.remove("is-new")); all.remove(); }); wrap.prepend(all);
    }
    body.replaceWith(wrap);
    const pop = AS.popover(anchor, dlg, { side: "right" });
  }
  AS.help = () => {
    const sec = (h, p) => el("section", "help__s", null, [el("h4", null, null, [t(h)]), el("p", null, null, [t(p)])]);
    const sup = AS.CFG.support;
    const box = el("div", "dlg", { role: "dialog", "aria-label": t("Ajuda") }, [el("div", "dlg__bar", null, [el("h3", null, null, [t("Ajuda")])]),
      sec("Como começar", "Escolha um modelo no seletor ao lado do campo de mensagem, escreva e envie. Use Agentes para criar assistentes com instruções e conhecimento próprios, e Projetos para agrupar conversas e arquivos."),
      sec("Respostas não aparecem?", "O site precisa de um backend: defina endpoint em config.js. Sem ele a interface avisa que não há resposta."),
      sec("Seus dados", "Conversas, agentes, projetos e preferências ficam neste navegador; arquivos da Biblioteca ficam no IndexedDB. Exporte um backup em Configurações → Controles de Dados."),
      el("section", "help__s", null, [el("h4", null, null, [t("Contato do suporte")]), sup ? el("p", null, null, [el("a", null, { href: /@/.test(sup) && !/^https?:/.test(sup) ? "mailto:" + sup : sup, target: "_blank", rel: "noopener" }, [sup])]) : el("p", null, null, [t("Defina support em config.js para mostrar um contato aqui.")])])]);
    const x = el("button", "gk-x", { type: "button", "aria-label": t("Fechar") }, [icon("x", 20)]); box.firstChild.append(x); const L = AS.layer(box); x.addEventListener("click", () => L.close()); AS.translateDom(box);
  };

  AS.projectMark = (p, size) => { const s = icon("folder", size || 18); s.style.color = p.color || "var(--brand)"; return s; };
  AS.on("chats", renderSections); AS.on("agents", renderSections); AS.on("projects", renderSections); AS.on("view", renderSections); AS.on("lang", () => { renderSections(); renderAccount(); });
  AS.on("notif", renderAccount); AS.on("user", renderAccount);
  AS.initSidebar = () => { renderSections(); renderAccount(); };
})();
