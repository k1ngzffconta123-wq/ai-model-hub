(() => {
  "use strict";
  const { el, icon, t } = AS;
  AS.tr([
    ["Biblioteca", "Library", "Biblioteca"], ["Tudo que você enviou, salvou ou recebeu fica aqui.", "Everything you uploaded, saved or received lives here.", "Todo lo que subiste, guardaste o recibiste está aquí."],
    ["Tudo", "All", "Todo"], ["Imagens", "Images", "Imágenes"], ["Arquivos", "Files", "Archivos"], ["Web (IA)", "Web (AI)", "Web (IA)"], ["Enviar arquivos", "Upload files", "Subir archivos"], ["Buscar na biblioteca", "Search the library", "Buscar en la biblioteca"],
    ["Enviado", "Uploaded", "Subido"], ["Web (IA)", "Web (AI)", "Web (IA)"], ["Projeto", "Project", "Proyecto"], ["Abrir", "Open", "Abrir"], ["Baixar", "Download", "Descargar"], ["Excluir", "Delete", "Eliminar"], ["Confirmar", "Confirm", "Confirmar"],
    ["A biblioteca está vazia.", "The library is empty.", "La biblioteca está vacía."], ["Envie arquivos aqui ou anexe no chat com o botão +. Imagens e arquivos que você mandar nas conversas são salvos automaticamente.", "Upload files here or attach them in the chat with the + button. Images and files you send in chats are saved automatically.", "Sube archivos aquí o adjúntalos en el chat con el botón +. Las imágenes y archivos que envíes en las conversaciones se guardan automáticamente."],
    ["Armazenamento", "Storage", "Almacenamiento"], ["itens", "items", "elementos"], ["Este navegador não oferece IndexedDB: os arquivos ficam só em memória e somem ao recarregar.", "This browser has no IndexedDB: files stay in memory only and disappear on reload.", "Este navegador no ofrece IndexedDB: los archivos quedan solo en memoria y desaparecen al recargar."],
    ["Abrir conversa", "Open chat", "Abrir conversación"], ["Arquivo salvo.", "File saved.", "Archivo guardado."], ["Fechar", "Close", "Cerrar"], ["Sem pré-visualização para este formato; use Baixar.", "No preview for this format; use Download.", "Sin vista previa para este formato; usa Descargar."],
  ]);
  AS.pages.register("library", (wrap) => {
    let tab = "all", q = "";
    const file = el("input", null, { type: "file", multiple: "", hidden: "" });
    file.addEventListener("change", async () => { for (const f of file.files) await AS.lib.add({ name: f.name, kind: f.type.startsWith("image/") ? "image" : "file", mime: f.type || "application/octet-stream", size: f.size, blob: f, source: "upload" }); file.value = ""; AS.toast(t("Arquivo salvo.")); });
    const up = AS.pg.btn(t("Enviar arquivos"), "upload", () => file.click(), true);
    const search = AS.pg.search(t("Buscar na biblioteca"), "", (v) => { q = v; draw(); });
    const chipsHost = el("div"), info = el("div", "lib__info"), body = el("div");
    wrap.append(AS.pg.head(t("Biblioteca"), t("Tudo que você enviou, salvou ou recebeu fica aqui."), [search, up, file]), chipsHost, info, body);
    const off = () => { if (!document.body.contains(body) || AS.view() !== "library") return; draw(); };
    AS.on("lib", off);
    const SRC = { upload: "Enviado", web: "Web (IA)", project: "Projeto", generated: "Gerado" };
    async function draw() {
      const all = await AS.lib.all();
      const items = all.filter((i) => (tab === "all" || (tab === "images" && i.kind === "image") || (tab === "files" && i.kind !== "image") || (tab === "web" && i.source === "web")) && (!q || i.name.toLowerCase().includes(q.toLowerCase())));
      chipsHost.replaceChildren(AS.pg.chips([["all", t("Tudo")], ["images", t("Imagens")], ["files", t("Arquivos")], ["web", t("Web (IA)")]], tab, (id) => { tab = id; draw(); }));
      const bytes = all.reduce((s, i) => s + (i.size || 0), 0);
      info.replaceChildren(el("span", null, null, [t("Armazenamento") + ": " + AS.fmtBytes(bytes) + " · " + all.length + " " + t("itens")]), AS.lib.persistent ? null : el("span", "lib__warn", null, [t("Este navegador não oferece IndexedDB: os arquivos ficam só em memória e somem ao recarregar.")]));
      body.replaceChildren();
      if (!items.length) { body.append(AS.pg.empty(all.length ? t("Nenhum modelo encontrado.").replace("modelo", "item") : t("A biblioteca está vazia."), "folder")); if (!all.length) body.append(el("p", "pg__note", null, [t("Envie arquivos aqui ou anexe no chat com o botão +. Imagens e arquivos que você mandar nas conversas são salvos automaticamente.")])); return; }
      const grid = el("div", "lib__grid"); body.append(grid);
      items.forEach((it) => {
        const url = AS.lib.url(it); const thumb = it.kind === "image" && url ? el("img", "lib__img", { src: url, alt: it.name, loading: "lazy", referrerpolicy: "no-referrer" }) : el("div", "lib__ico", null, [icon("file", 28), el("span", null, null, [(it.name.split(".").pop() || "").slice(0, 5).toUpperCase()])]);
        const open = () => openItem(it, url);
        thumb.addEventListener("click", open); thumb.style.cursor = "pointer";
        const dl = el("button", "ag__ic", { type: "button", title: t("Baixar"), "aria-label": t("Baixar") }, [icon("download", 16)]); dl.addEventListener("click", () => download(it, url));
        let armed = 0; const del = el("button", "ag__ic ag__ic--d", { type: "button", title: t("Excluir"), "aria-label": t("Excluir") }, [icon("trash", 16)]);
        del.addEventListener("click", async () => { if (armed) { await AS.lib.remove(it.id); } else { armed = 1; del.classList.add("is-armed"); setTimeout(() => { armed = 0; del.classList.remove("is-armed"); }, 3500); } });
        const chat = it.chatId && AS.state.chats.find((c) => c.id === it.chatId);
        const cl = chat ? el("button", "lib__chat", { type: "button" }, [AS.clip(chat.title, 26)]) : null; if (cl) cl.addEventListener("click", () => AS.chat.openChat(chat.id));
        grid.append(el("div", "lib__card", null, [thumb, el("div", "lib__meta", null, [el("b", null, null, [AS.clip(it.name, 30)]), el("span", null, null, [(it.size ? AS.fmtBytes(it.size) + " · " : "") + AS.fmtDate(it.ts, { dateStyle: "medium" }) + " · " + t(SRC[it.source] || "Enviado")]), cl]), el("div", "lib__act", null, [dl, del])]));
      });
    }
    function download(it, url) { const a = el("a", null, { href: url || it.url, download: it.name, target: "_blank", rel: "noopener" }); document.body.append(a); a.click(); a.remove(); }
    async function openItem(it, url) {
      if (it.kind === "image" && url) { AS.lightbox(url, it.name, it.pageUrl || ""); return; }
      if (it.blob && (/^text\//.test(it.mime) || /\.(txt|md|csv|json|html|css|js|ts|py|log)$/i.test(it.name))) {
        const txt = (await it.blob.text()).slice(0, 20000); const x = el("button", "gk-x", { type: "button", "aria-label": t("Fechar") }, [icon("x", 20)]);
        const box = el("div", "dlg dlg--w", { role: "dialog", "aria-label": it.name }, [el("div", "dlg__bar", null, [el("h3", null, null, [it.name]), x]), el("pre", "ab__pre lib__pre", null, [txt])]); const L = AS.layer(box); x.addEventListener("click", () => L.close()); return;
      }
      AS.toast(t("Sem pré-visualização para este formato; use Baixar."));
    }
    draw();
  });
})();
