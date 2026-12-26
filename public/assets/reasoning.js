(() => {
  "use strict";
  const { el, icon, t } = AS;
  AS.tr([
    ["Mostrar raciocínio", "Show reasoning", "Mostrar razonamiento"], ["Etapas", "Steps", "Pasos"], ["Fontes", "Sources", "Fuentes"], ["Imagens", "Images", "Imágenes"], ["Pronto", "Done", "Listo"], ["Sites", "Sites", "Sitios"],
    ["Fechar painel de pensamento", "Close thinking panel", "Cerrar panel de pensamiento"], ["Nenhuma fonte nesta resposta.", "No sources in this reply.", "Sin fuentes en esta respuesta."],
    ["O backend não trouxe imagens da internet nesta resposta (campo images).", "The backend returned no web images for this reply (images field).", "El backend no devolvió imágenes de la web en esta respuesta (campo images)."],
    ["Salvar na biblioteca", "Save to library", "Guardar en la biblioteca"], ["Salvo na biblioteca.", "Saved to the library.", "Guardado en la biblioteca."], ["Tokens", "Tokens", "Tokens"],
    ["base de conhecimento local", "local knowledge base", "base de conocimiento local"],
  ]);
  let drawer = null;
  const tpl = (id) => AS.template(id);
  function close() { if (drawer) { drawer.el.remove(); document.removeEventListener("keydown", drawer.key, true); drawer = null; document.documentElement.classList.remove("think-open"); } }

  function stepsView(meta) {
    const box = el("div", "think__steps"); const st = meta.steps || [];
    st.forEach((s, i) => {
      const last = i === st.length - 1;
      box.append(el("div", "relative ps-7 pb-1", null, [
        el("div", "bg-text-secondary absolute start-1.5 top-2 h-2 w-2 rounded-full"),
        el("div", "bg-fill-divider absolute start-[10px] top-[24px] w-[1px]", { style: "height:calc(100% - 24px)" }),
        el("div", "mb-2 min-w-0", null, [el("span", "text-subheadline-emphasized text-text-secondary", null, [s.title]), s.text ? el("p", "text-text-secondary text-footnote mt-1 leading-[1.6] whitespace-pre-wrap", null, [s.text]) : null]),
      ]));
      void last;
    });
    const done = el("div", "relative ps-7 pt-1 pb-2"); const ring = el("div", "border-fill-divider absolute start-1 top-2.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-[1.5px]", null, [icon("check", 9)]);
    done.append(ring, el("span", "text-subheadline-emphasized text-text-secondary", null, [t("Pronto")])); box.append(done);
    if (meta.usage) box.append(el("p", "think__usage", null, [t("Tokens") + ": " + AS.fmtNum(meta.usage.in) + " → " + AS.fmtNum(meta.usage.out) + (meta.usage.est ? " (≈)" : "")]));
    return box;
  }
  function sourcesView(meta) {
    const box = el("div", "think__src"); const list = meta.sources || [];
    if (!list.length) { box.append(el("p", "think__empty", null, [t("Nenhuma fonte nesta resposta.")])); return box; }
    box.append(el("span", "text-subheadline-emphasized text-text-secondary", null, [t("Sites")]));
    list.forEach((s) => {
      const ico = el("div", "relative mt-0.5 h-8 w-8 shrink-0", null, [el("div", "think__fav", null, [(s.domain || s.title || "?").trim()[0].toUpperCase()])]);
      const body = el("div", "min-h-0 flex flex-col min-w-0 flex-1", null, [el("span", "mx-0 outline-none break-words text-subheadline-emphasized text-text-primary truncate", null, [s.local ? t(s.domain) + " · " + s.title : (s.domain || s.title)]), el("span", "mx-0 outline-none break-words text-footnote text-text-secondary truncate", null, [s.local ? "" : s.title])]);
      const row = el("div", "min-h-0 min-w-0 flex flex-row items-center gap-x-2 gap-y-2", null, [ico, body]);
      const a = s.url ? el("a", "min-w-0 flex-1 cursor-pointer no-underline think__link", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, [row]) : el("div", "min-w-0 flex-1 think__link", null, [row]);
      box.append(a);
    });
    return box;
  }
  function imagesView(meta) {
    const box = el("div", "think__imgs"); const list = meta.images || [];
    if (!list.length) { box.append(el("p", "think__empty", null, [t("O backend não trouxe imagens da internet nesta resposta (campo images).")])); return box; }
    const grid = el("div", "think__grid"); box.append(grid);
    list.forEach((im) => {
      const fig = el("figure", "think__fig");
      const img = el("img", "think__img", { src: im.thumb || im.url, alt: im.title || "", loading: "lazy", referrerpolicy: "no-referrer" });
      img.addEventListener("click", () => AS.lightbox(im.url, im.title || im.domain, im.source || im.url));
      img.addEventListener("error", () => { fig.classList.add("is-broken"); });
      const save = el("button", "think__save", { type: "button", title: t("Salvar na biblioteca"), "aria-label": t("Salvar na biblioteca") }, [icon("download", 14)]);
      save.addEventListener("click", async (e) => { e.stopPropagation(); await AS.lib.add({ name: im.title || im.domain || "imagem", kind: "image", mime: "image/*", size: 0, url: im.url, source: "web", pageUrl: im.source || "" }); AS.toast(t("Salvo na biblioteca.")); });
      fig.append(img, save, el("figcaption", null, null, [im.domain || ""])); grid.append(fig);
    });
    return box;
  }

  function open(meta) {
    close();
    const root = el("aside", "think-drawer", { role: "complementary", "aria-label": t("Etapas") });
    const panel = el("div", "min-h-0 min-w-0 flex flex-col bg-bg-primary h-full w-full overflow-hidden");
    const closeBtn = tpl("tpl-think").querySelector('button[aria-label^="Fechar painel"]'); const cb = closeBtn || el("button", "think__x", { type: "button" }, [icon("x", 20)]);
    cb.setAttribute("aria-label", t("Fechar painel de pensamento")); cb.addEventListener("click", close);
    panel.append(el("div", "min-h-0 min-w-0 flex flex-row justify-between items-center shrink-0 px-4 py-3", null, [el("span", "mx-0 text-body-emphasized text-text-primary", null, [meta.ms ? (meta.ms / 1000).toFixed(1) + " s" : ""]), el("div", "contents", null, [cb])]));
    const TABS = [["steps", "Etapas", stepsView], ["sources", "Fontes", sourcesView], ["images", "Imagens", imagesView]];
    const inner = el("div", "min-h-0 min-w-0 flex items-center bg-fill-secondary-elevated rounded-16 relative p-1 flex-1");
    const ind = el("div", "bg-fill-primary-elevated shadow-blur-elevation-01 rounded-16 absolute inset-y-1", { "aria-hidden": "true" }); inner.append(ind);
    const body = el("div", "think__body min-h-0 flex-1 overflow-y-auto px-4 pb-6"); const btns = [];
    const sel = (id) => {
      const idx = TABS.findIndex((x) => x[0] === id);
      btns.forEach((b, i) => { b.classList.toggle("text-text-primary", i === idx); b.classList.toggle("text-text-secondary", i !== idx); b.setAttribute("aria-selected", String(i === idx)); });
      body.replaceChildren(TABS[idx][2](meta));
      requestAnimationFrame(() => { const b = btns[idx]; ind.style.left = b.offsetLeft + "px"; ind.style.right = inner.clientWidth - b.offsetLeft - b.offsetWidth + "px"; });
    };
    TABS.forEach(([id, label], i) => {
      if (i) inner.append(el("div", "bg-fill-divider rounded-1 w-px relative z-10 h-4 self-center transition-opacity opacity-0", { role: "none" }));
      const n = id === "sources" ? (meta.sources || []).length : id === "images" ? (meta.images || []).length : 0;
      const b = el("button", "text-subheadline-medium rounded-16 relative z-10 flex h-7 min-w-0 cursor-pointer items-center justify-center overflow-hidden px-3 py-1 text-center whitespace-nowrap -outline-offset-2 transition-colors select-none flex-1", { type: "button", role: "tab" }, [el("span", "min-w-0 truncate", null, [t(label) + (n ? " " + n : "")])]);
      b.addEventListener("click", () => sel(id)); btns.push(b); inner.append(b);
    });
    panel.append(el("div", "px-4 pb-3 shrink-0", null, [el("div", "min-h-0 min-w-0 flex items-center gap-x-3 gap-y-3 shrink-0 w-full", { role: "tablist" }, [inner])]), body);
    root.append(panel); document.body.append(root); document.documentElement.classList.add("think-open");
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } }; document.addEventListener("keydown", key, true);
    drawer = { el: root, key }; sel("steps");
  }

  function row(meta) {
    const frag = tpl("tpl-thinkbtn"); const inner = frag.firstElementChild;
    const b = el("button", "think-row", { type: "button" }); if (inner) b.append(inner);
    const lab = b.querySelector(".text-subheadline"); if (lab) lab.textContent = t("Mostrar raciocínio"); else b.prepend(t("Mostrar raciocínio"));
    b.addEventListener("click", () => open(meta)); return b;
  }
  AS.reasoning = { row, open, close };
})();
