(() => {
  "use strict";
  const { el, icon, t } = AS;
  AS.tr([
    ["Escolha seu plano", "Choose your plan", "Elige tu plan"], ["Mensal", "Monthly", "Mensual"], ["Anual", "Annual", "Anual"], ["Mais popular", "Most popular", "Más popular"], ["Plano atual", "Current plan", "Plan actual"], ["Escolher", "Choose", "Elegir"],
    ["Preço a definir em config.js", "Price to be set in config.js", "Precio por definir en config.js"], ["Cobrança não configurada neste site.", "Billing is not configured on this site.", "La facturación no está configurada en este sitio."],
    ["Este recurso requer um plano superior.", "This feature requires a higher plan.", "Esta función requiere un plan superior."], ["Preços, limites e cobrança são definidos no config.js deste site.", "Prices, limits and billing are set in this site's config.js.", "Los precios, límites y facturación se definen en el config.js de este sitio."],
    ["Fechar", "Close", "Cerrar"], ["/mês", "/month", "/mes"], ["/ano", "/year", "/año"], ["Modos de velocidade", "Speed modes", "Modos de velocidad"], ["Plano alterado.", "Plan changed.", "Plan cambiado."], ["Planos", "Plans", "Planes"],
  ]);
  const MODE_NAME = { auto: "Auto", expert: "Expert", heavy: "Heavy" };
  AS.pricing = {
    // Full-screen pricing, opened from every upgrade entry point (speed menu, settings, analytics, locked features).
    open(reason) {
      let annual = false;
      const root = el("div", "pp", { role: "dialog", "aria-label": t("Escolha seu plano") });
      const x = el("button", "gk-x pp__x", { type: "button", "aria-label": t("Fechar") }, [icon("x", 22)]);
      const brand = el("div", "pp__brand", null, [AS.logoSvg("brand-logo"), el("span", null, null, ["assistent"])]);
      const seg = el("div", "pp__seg", { role: "radiogroup" });
      const bM = el("button", "is-on", { type: "button", role: "radio", "aria-checked": "true" }, [t("Mensal")]), bA = el("button", null, { type: "button", role: "radio", "aria-checked": "false" }, [t("Anual")]);
      seg.append(bM, bA);
      const note = el("p", "pp__reason", { role: "status" }); const m = /^mode:(\w+)/.exec(reason || "");
      if (m) note.textContent = (MODE_NAME[m[1]] || m[1]) + " — " + t("Este recurso requer um plano superior."); else note.hidden = true;
      const ul = el("ul", "pp__list", { "aria-label": t("Planos") });
      root.append(el("div", "pp__bar", null, [brand, x]), el("h2", "pp__h", null, [t("Escolha seu plano")]), seg, note, ul, el("p", "pp__foot", null, [t("Preços, limites e cobrança são definidos no config.js deste site.")]));
      const L = AS.layer(root); x.addEventListener("click", () => L.close());
      const setInt = (a) => { annual = a; bM.classList.toggle("is-on", !a); bA.classList.toggle("is-on", a); bM.setAttribute("aria-checked", String(!a)); bA.setAttribute("aria-checked", String(a)); draw(); };
      bM.addEventListener("click", () => setInt(false)); bA.addEventListener("click", () => setInt(true));
      function draw() {
        ul.replaceChildren(); const cur = AS.plan().id;
        AS.CFG.plans.forEach((p) => {
          const price = annual ? p.annualPrice : p.price, isCur = p.id === cur;
          const li = el("li", "pp__card" + (p.highlight ? " is-hl" : "") + (isCur ? " is-cur" : ""), { "data-plan": p.id });
          li.append(el("div", "pp__top", null, [el("h3", null, null, [p.name]), p.highlight ? el("span", "pp__badge", null, [t("Mais popular")]) : null]));
          li.append(el("div", "pp__price", null, [price ? el("b", null, null, [price]) : el("em", null, null, [t("Preço a definir em config.js")]), price ? el("span", null, null, [" " + t(annual ? "/ano" : "/mês")]) : null]));
          const b = el("button", "pp__cta", { type: "button", disabled: isCur ? "" : null }, [isCur ? t("Plano atual") : t("Escolher") + " " + p.name]);
          b.addEventListener("click", () => { const url = annual && p.checkoutUrlAnnual ? p.checkoutUrlAnnual : p.checkoutUrl; if (url) window.open(url, "_blank", "noopener"); else if (AS.CFG.billing && AS.CFG.billing.allowLocalPlanSwitch) { AS.state.settings.plan = p.id; AS.save(); AS.notify(t("Plano alterado."), p.name); L.close(); } else AS.toast(t("Cobrança não configurada neste site.")); });
          li.append(b); const f = el("ul", "pp__f"); (p.features || []).forEach((x2) => f.append(el("li", null, null, [icon("check", 16), el("span", null, null, [x2])]))); li.append(f);
          if (p.unlocks) li.append(el("p", "pp__modes", null, [t("Modos de velocidade") + ": " + p.unlocks.map((y) => y[0].toUpperCase() + y.slice(1)).join(", ")]));
          ul.append(li);
        });
      }
      draw(); AS.translateDom(root);
    },
  };
})();
