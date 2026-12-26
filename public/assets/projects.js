(() => {
  "use strict";
  const { el, icon, t } = AS;
  AS.tr([
    ["Projeto", "Project", "Proyecto"], ["Novo projeto", "New project", "Nuevo proyecto"], ["Editar projeto", "Edit project", "Editar proyecto"], ["Nome do projeto", "Project name", "Nombre del proyecto"], ["Tipo", "Type", "Tipo"],
    ["Geral", "General", "General"], ["Site", "Site", "Sitio"], ["Pesquisa", "Research", "Investigación"], ["Código", "Code", "Código"], ["Descrição", "Description", "Descripción"], ["Instruções do projeto", "Project instructions", "Instrucciones del proyecto"],
    ["Enviadas em todas as conversas deste projeto.", "Sent in every chat of this project.", "Se envían en todas las conversaciones de este proyecto."], ["Cor", "Color", "Color"], ["Salvar", "Save", "Guardar"], ["Cancelar", "Cancel", "Cancelar"],
    ["Dê um nome ao projeto.", "Give the project a name.", "Pon un nombre al proyecto."], ["Projeto salvo.", "Project saved.", "Proyecto guardado."], ["Projeto excluído.", "Project deleted.", "Proyecto eliminado."], ["Nova conversa no projeto", "New chat in project", "Nueva conversación en el proyecto"],
    ["Conversas", "Chats", "Conversaciones"], ["Arquivos do projeto", "Project files", "Archivos del proyecto"], ["Adicionar arquivos", "Add files", "Añadir archivos"], ["Sem conversas neste projeto.", "No chats in this project.", "Sin conversaciones en este proyecto."], ["Sem arquivos neste projeto.", "No files in this project.", "Sin archivos en este proyecto."],
    ["Arquivos de texto (.txt, .md, .csv, .json) entram na busca de contexto; os demais ficam só na Biblioteca.", "Text files (.txt, .md, .csv, .json) are used for context search; others only go to the Library.", "Los archivos de texto (.txt, .md, .csv, .json) se usan en la búsqueda de contexto; los demás solo van a la Biblioteca."],
    ["Excluir", "Delete", "Eliminar"], ["Editar", "Edit", "Editar"], ["Confirmar", "Confirm", "Confirmar"], ["Sem instruções.", "No instructions.", "Sin instrucciones."], ["Fechar", "Close", "Cerrar"], ["Base de conhecimento cheia (máx. 600 KB).", "Knowledge base full (max 600 KB).", "Base de conocimiento llena (máx. 600 KB)."],
  ]);
  const COLORS = ["#2f5bff", "#8b5cf6", "#00b8a9", "#ff9d00", "#ff3fa4", "#00c37a", "#ffd400", "#ff2d3c"];
  const get = (id) => AS.state.projects.find((p) => p.id === id) || null;
  function edit(p) {
    const isNew = !p; const d = p ? JSON.parse(JSON.stringify(p)) : { id: AS.uid(), name: "", kind: "general", description: "", instructions: "", color: COLORS[0], docs: [], createdAt: Date.now() };
    const name = el("input", "ab__i", { type: "text", maxlength: "60", placeholder: t("Nome do projeto"), "aria-label": t("Nome do projeto") }); name.value = d.name;
    const kind = el("select", "gk-select", { "aria-label": t("Tipo") }); [["general", "Geral"], ["site", "Site"], ["research", "Pesquisa"], ["code", "Código"]].forEach(([v, l]) => kind.append(el("option", null, { value: v, selected: v === d.kind ? "" : null }, [t(l)])));
    const desc = el("input", "ab__i", { type: "text", maxlength: "160", placeholder: t("Descrição"), "aria-label": t("Descrição") }); desc.value = d.description;
    const ins = el("textarea", "ab__i ab__ta", { rows: "5", maxlength: "4000", placeholder: t("Enviadas em todas as conversas deste projeto."), "aria-label": t("Instruções do projeto") }); ins.value = d.instructions;
    const sw = el("div", "swatches", { role: "radiogroup", "aria-label": t("Cor") }); COLORS.forEach((c) => { const b = el("button", null, { type: "button", role: "radio", "aria-label": c, "aria-checked": String(c === d.color) }); b.style.setProperty("--c", c); b.addEventListener("click", () => { d.color = c; sw.querySelectorAll("button").forEach((x) => x.setAttribute("aria-checked", String(x === b))); }); sw.append(b); });
    const save = el("button", "ag__btn ag__btn--p", { type: "button" }, [t("Salvar")]), no = el("button", "ag__btn", { type: "button" }, [t("Cancelar")]);
    const box = el("div", "dlg", { role: "dialog", "aria-label": isNew ? t("Novo projeto") : t("Editar projeto") }, [el("div", "dlg__bar", null, [el("h3", null, null, [isNew ? t("Novo projeto") : t("Editar projeto")])]), name, el("div", "dlg__row", null, [kind, desc]), sw, ins, el("div", "dlg__foot", null, [no, save])]);
    const L = AS.layer(box); no.addEventListener("click", () => L.close());
    save.addEventListener("click", () => {
      if (!name.value.trim()) { AS.toast(t("Dê um nome ao projeto.")); return; }
      Object.assign(d, { name: name.value.trim(), kind: kind.value, description: desc.value.trim(), instructions: ins.value.trim() });
      const i = AS.state.projects.findIndex((x) => x.id === d.id); if (i >= 0) AS.state.projects[i] = d; else AS.state.projects.push(d);
      AS.save(); AS.toast(t("Projeto salvo.")); L.close(); AS.emit("projects"); if (isNew) AS.go("project", d.id); else AS.pages.refresh();
    });
    name.focus(); AS.translateDom(box);
  }
  function remove(id) { AS.state.projects = AS.state.projects.filter((p) => p.id !== id); AS.state.chats.forEach((c) => { if (c.projectId === id) c.projectId = null; }); if (AS.state.activeProject === id) AS.state.activeProject = null; AS.save(); AS.toast(t("Projeto excluído.")); AS.emit("projects"); AS.emit("chats"); if (AS.view() === "project") AS.go("landing"); }
  AS.projects = { get, edit, remove };

  AS.pages.register("project", (wrap, id) => {
    const p = get(id || AS.state.activeProject); if (!p) { wrap.append(AS.pg.empty(t("Novo projeto"), "folder")); return; }
    AS.state.activeProject = p.id; AS.save(); AS.renderContextChips();
    const file = el("input", null, { type: "file", multiple: "", hidden: "" });
    file.addEventListener("change", async () => {
      for (const f of file.files) {
        const textual = /\.(txt|md|csv|json)$/i.test(f.name) && f.size <= 200 * 1024; let text = null;
        if (textual) { text = await f.text(); const used = (p.docs || []).reduce((s, x) => s + x.text.length, 0); if (used + text.length > 600 * 1024) { AS.toast(t("Base de conhecimento cheia (máx. 600 KB).")); text = null; } }
        const it = await AS.lib.add({ name: f.name, kind: f.type.startsWith("image/") ? "image" : "file", mime: f.type || "application/octet-stream", size: f.size, blob: f, source: "project", projectId: p.id });
        p.files = p.files || []; p.files.push({ libId: it.id, name: f.name, size: f.size, indexed: text != null }); if (text != null) { p.docs = p.docs || []; p.docs.push({ id: it.id, name: f.name, text }); }
      }
      file.value = ""; AS.save(); AS.pages.refresh();
    });
    const newChat = AS.pg.btn(t("Nova conversa no projeto"), "plus", () => AS.chat.newChatIn({ project: p.id }), true);
    wrap.append(el("div", "prj__top", null, [el("span", "prj__ico", null, [AS.projectMark(p, 28)]), el("div", "prj__t", null, [el("h1", "pg__h", null, [p.name]), el("p", "pg__sub", null, [(p.description || "") + (p.kind && p.kind !== "general" ? " · " + t({ site: "Site", research: "Pesquisa", code: "Código" }[p.kind]) : "")])]), el("div", "pg__act", null, [newChat, AS.pg.btn(t("Editar"), "edit", () => edit(p)), (() => { let a = 0; const b = AS.pg.btn(t("Excluir"), "trash", () => { if (a) remove(p.id); else { a = 1; b.classList.add("is-armed"); b.lastChild.textContent = t("Confirmar"); setTimeout(() => { a = 0; b.classList.remove("is-armed"); b.lastChild.textContent = t("Excluir"); }, 3500); } }); return b; })()])]));
    wrap.append(el("section", "an__card", null, [el("h3", null, null, [t("Instruções do projeto")]), el("p", "prj__ins", null, [p.instructions || t("Sem instruções.")])]));
    const chats = AS.state.chats.filter((c) => c.projectId === p.id).sort((a, b) => b.ts - a.ts);
    const cl = el("div", "prj__list"); chats.forEach((c) => { const b = el("button", "prj__item", { type: "button" }, [icon("chat", 16), el("span", null, null, [c.title]), el("small", null, null, [AS.fmtDate(c.ts, { dateStyle: "medium" })])]); b.addEventListener("click", () => AS.chat.openChat(c.id)); cl.append(b); });
    wrap.append(el("section", "an__card", null, [el("h3", null, null, [t("Conversas")]), chats.length ? cl : el("p", "pg__note", null, [t("Sem conversas neste projeto.")])]));
    const fl = el("div", "prj__list"); (p.files || []).forEach((f) => { const rm = el("button", "ag__ic", { type: "button", "aria-label": t("Excluir") }, [icon("trash", 16)]); rm.addEventListener("click", async () => { p.files = p.files.filter((x) => x.libId !== f.libId); p.docs = (p.docs || []).filter((x) => x.id !== f.libId); await AS.lib.remove(f.libId); AS.save(); AS.pages.refresh(); }); fl.append(el("div", "prj__item", null, [icon("file", 16), el("span", null, null, [f.name]), el("small", null, null, [AS.fmtBytes(f.size) + (f.indexed ? " ✓" : "")]), rm])); });
    wrap.append(el("section", "an__card", null, [el("div", "an__ch", null, [el("h3", null, null, [t("Arquivos do projeto")]), AS.pg.btn(t("Adicionar arquivos"), "upload", () => file.click()), file]), (p.files || []).length ? fl : el("p", "pg__note", null, [t("Sem arquivos neste projeto.")]), el("p", "pg__note", null, [t("Arquivos de texto (.txt, .md, .csv, .json) entram na busca de contexto; os demais ficam só na Biblioteca.")])]));
  });
})();
