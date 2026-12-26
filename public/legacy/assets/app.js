(() => {
  "use strict";
  const { el, icon, t } = AS;
  const root = document.documentElement;

  AS.tr([
    ["Crie sua conta", "Create your account", "Crea tu cuenta"], ["Continuar com Google", "Continue with Google", "Continuar con Google"], ["Continuar com X", "Continue with X", "Continuar con X"],
    ["Continuar com Apple", "Continue with Apple", "Continuar con Apple"], ["Continuar com o GitHub", "Continue with GitHub", "Continuar con GitHub"], ["ou", "or", "o"],
    ["Digite seu e-mail", "Enter your email", "Escribe tu correo"], ["Continuar", "Continue", "Continuar"], ["Já tem uma conta?", "Already have an account?", "¿Ya tienes una cuenta?"], ["Fazer login", "Sign in", "Iniciar sesión"],
    ["Não tem uma conta?", "Don't have an account?", "¿No tienes una cuenta?"], ["Cadastre-se", "Sign up", "Regístrate"], ["Entrar", "Sign in", "Iniciar sesión"],
    ["Ao continuar, você concorda com os", "By continuing, you agree to the", "Al continuar, aceptas los"], ["Termos de Serviço", "Terms of Service", "Términos de servicio"], [", com a", ", the", ", la"],
    ["Política de Privacidade", "Privacy Policy", "Política de privacidad"], ["e com a", "and the", "y la"], ["Política de Cookies", "Cookie Policy", "Política de cookies"], ["da assistent.", "of assistent.", "de assistent."],
    ["Digite um e-mail válido.", "Enter a valid email.", "Escribe un correo válido."], ["Conta local criada neste navegador.", "Local account created in this browser.", "Cuenta local creada en este navegador."],
    ["Login com este provedor não está configurado (config.js → auth.providers).", "Sign-in with this provider is not configured (config.js → auth.providers).", "El inicio de sesión con este proveedor no está configurado (config.js → auth.providers)."],
    ["Entrada local: sem senha, os dados ficam só neste navegador.", "Local sign-in: no password, data stays in this browser.", "Acceso local: sin contraseña, los datos quedan solo en este navegador."],
    ["Falha no login: ", "Sign-in failed: ", "Error de inicio de sesión: "], ["Você saiu da conta.", "You signed out.", "Cerraste sesión."], ["Fechar", "Close", "Cerrar"], ["Bem-vindo ao assistent", "Welcome to assistent", "Bienvenido a assistent"],
    ["Defina as URLs em config.js (legal).", "Set the URLs in config.js (legal).", "Define las URLs en config.js (legal)."], ["Sua conta local foi criada.", "Your local account was created.", "Tu cuenta local fue creada."],
    ["Escolha um modelo, converse e crie agentes. Suas conversas ficam salvas na sua conta.", "Pick a model, chat and create agents. Set the backend in config.js to receive replies.", "Elige un modelo, conversa y crea agentes. Define el backend en config.js para recibir respuestas."],
    ["ajuda você a fazer compras", "helps you shop", "te ayuda a comprar"], ["encontra locais por perto", "finds places nearby", "encuentra lugares cercanos"], ["pesquisa qualquer tópico", "researches any topic", "investiga cualquier tema"],
    ["ajuda a expandir sua empresa", "helps grow your business", "ayuda a hacer crecer tu empresa"], ["cria e edita imagens", "creates and edits images", "crea y edita imágenes"],
  ]);

  // ---------- auth modal (Grok signup fragment) ----------
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  AS.auth = {
    open(mode) {
      const holder = el("div", "gk-holder"); holder.append(AS.template("tpl-signup"));
      const layer = AS.layer(holder); const dlg = holder.querySelector("[role=dialog]");
      const h2 = dlg.querySelector("h2"), email = dlg.querySelector('input[type="email"]'), go = dlg.querySelector('button[type="submit"]');
      const swap = [...dlg.querySelectorAll("button")].find((b) => /Fazer login/.test(b.textContent)); const swapTxt = [...swap.parentElement.childNodes].find((n) => n.nodeType === 3);
      const providers = [...dlg.querySelectorAll("button")].filter((b) => /^Continuar com/.test(b.textContent.trim()));
      go.classList.add("gk-go"); email.setAttribute("autocomplete", "email"); swap.parentElement.classList.add("gk-swap"); const terms = [...dlg.querySelectorAll("p,div")].find((n) => /Ao continuar/.test(n.textContent) && !n.querySelector("p,div,form")); if (terms) terms.classList.add("gk-terms");
      const err = el("p", "gk-err", { role: "alert", hidden: "" }); email.closest("div").parentElement.append(err);
      if (AS.CFG.auth.mode === "local") go.parentElement.after(el("p", "gk-note gk-note--s gk-localnote", null, [t("Entrada local: sem senha, os dados ficam só neste navegador.")]));
      const x = el("button", "gk-x gk-x--abs", { type: "button", "aria-label": t("Fechar") }, [icon("x", 20)]); x.addEventListener("click", () => layer.close()); dlg.prepend(x);
      dlg.querySelectorAll("a").forEach((a) => { a.dataset.legal = { "Termos de Serviço": "terms", "Política de Privacidade": "privacy", "Política de Cookies": "cookies" }[a.textContent.trim()] || ""; a.href = "#"; a.removeAttribute("target"); });
      let m = mode === "signup" ? "signup" : "login";
      const apply = () => { h2.textContent = m === "signup" ? t("Crie sua conta") : t("Entrar"); swapTxt.nodeValue = (m === "signup" ? t("Já tem uma conta?") : t("Não tem uma conta?")) + " "; swap.textContent = m === "signup" ? t("Fazer login") : t("Cadastre-se"); err.hidden = true; };
      swap.addEventListener("click", (e) => { e.preventDefault(); m = m === "signup" ? "login" : "signup"; apply(); });
      const valid = () => { go.disabled = !EMAIL.test(email.value.trim()); }; email.addEventListener("input", () => { valid(); err.hidden = true; }); valid();
      providers.forEach((b) => b.addEventListener("click", async (e) => { e.preventDefault(); const name = /Google/.test(b.textContent) ? "google" : /Apple/.test(b.textContent) ? "apple" : /GitHub/.test(b.textContent) ? "github" : "x"; if (name === "google" && window.assistentCloud) { err.hidden = true; b.disabled = true; const failure = await window.assistentCloud.signInGoogle(); if (failure) { err.textContent = t("Falha no login: ") + failure; err.hidden = false; b.disabled = false; } return; } err.textContent = t("Login com este provedor não está configurado (config.js → auth.providers)."); err.hidden = false; }));
      const submit = async (e) => { e.preventDefault(); err.textContent = "Use o botão Continuar com Google para entrar com segurança."; err.hidden = false; };
      const form = email.closest("form"); if (form) form.addEventListener("submit", submit); go.addEventListener("click", submit);
      apply(); AS.translateDom(dlg); email.focus();
    },
    logout() { if (window.assistentCloud) void window.assistentCloud.signOut(); AS.state.user = null; AS.save(); setAuthAttr(); AS.toast(t("Você saiu da conta.")); AS.emit("user"); },
  };
  const setAuthAttr = () => { root.dataset.auth = AS.state.user ? "in" : "out"; };

  // ---------- sidebar collapse ----------
  const nav = document.querySelector('nav[data-slot="sidebar"]');
  function setSidebar(expanded) {
    if (!nav) return; nav.dataset.state = expanded ? "expanded" : "collapsed";
    const w = expanded ? "16rem" : "3.5rem"; // Meta CSS: --sidebar-width / --sidebar-width-collapsed
    nav.querySelectorAll('[data-slot="sidebar-gap"],[data-slot="sidebar-container"]').forEach((n) => { n.style.width = w; });
  }

  // ---------- hero headline: only the changing phrase ----------
  const HERO = ["ajuda você a fazer compras", "encontra locais por perto", "pesquisa qualquer tópico", "ajuda a expandir sua empresa", "cria e edita imagens"];
  const CHAR_STEP = 14, HOLD = 2600; // ASSUMED timings (the capture only had the first phrase rendered)
  let heroIdx = 0, heroTimer = 0;
  function heroRoll() {
    const host = document.querySelector(".hero-roll"); if (!host) return;
    const show = () => { host.classList.remove("is-out"); host.replaceChildren(...[...t(HERO[heroIdx])].map((ch, i) => el("span", "hero-roll__u", { style: "animation-delay:" + i * CHAR_STEP + "ms" }, [ch === " " ? "\u00a0" : ch]))); };
    show(); AS.on("lang", show);
    if (typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    clearInterval(heroTimer); heroTimer = setInterval(() => { if (document.hidden || root.dataset.mode) return; host.classList.add("is-out"); setTimeout(() => { heroIdx = (heroIdx + 1) % HERO.length; show(); }, 220); }, HOLD);
  }

  // ---------- global events ----------
  document.addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (a && a.dataset.legal) { e.preventDefault(); const u = (AS.CFG.legal || {})[a.dataset.legal]; if (u) window.open(u, "_blank", "noopener"); else AS.toast(t("Defina as URLs em config.js (legal).")); return; }
    if (a && a.getAttribute("href") === "#") e.preventDefault();
    const au = e.target.closest("[data-open-auth]"); if (au) { e.preventDefault(); AS.auth.open(au.dataset.openAuth); return; }
    if (e.target.closest('[data-testid="new-chat-button"]')) { e.preventDefault(); AS.chat.newChat(); return; }
    const nv = e.target.closest("[data-nav]"); if (nv) { e.preventDefault(); AS.go(nv.dataset.nav); return; }
    const act = e.target.closest("[data-action]"); if (act) { e.preventDefault(); if (act.dataset.action === "search") AS.chat.openSearch(); else if (act.dataset.action === "settings") AS.openSettings("conta"); return; }
    const tg = e.target.closest('button[aria-label="Abrir barra lateral"],button[aria-label="Ativar/desativar barra lateral"]'); if (tg && nav) { e.preventDefault(); setSidebar(nav.dataset.state !== "expanded"); }
  });
  document.addEventListener("keydown", (e) => {
    const mod = e.ctrlKey || e.metaKey; if (!mod) return;
    if (e.key.toLowerCase() === "k") { e.preventDefault(); AS.chat.openSearch(); } else if (e.shiftKey && e.key.toLowerCase() === "o") { e.preventDefault(); AS.chat.newChat(); }
    else if (e.key === ",") { e.preventDefault(); AS.openSettings("conta"); } else if (e.key === "/") { e.preventDefault(); AS.openSettings("atalhos"); }
  });
  if (typeof window.matchMedia === "function") { const mq = window.matchMedia("(prefers-color-scheme: dark)"); if (mq.addEventListener) mq.addEventListener("change", () => { if (AS.state.settings.theme === "system") AS.applyAppearance(); }); }

  // ---------- startup ----------
  function init() {
    if (!document.getElementById("chat") || !document.getElementById("composer-hero")) { console.error("Page hooks missing: index.html was not built by tools/build_index.py."); return; }
    if (!AS.models.all.length) console.error("MODEL_CATALOG empty or missing.");
    setAuthAttr(); AS.applyAppearance(); AS.initChat(); AS.initSidebar(); heroRoll(); AS.translateDom();
    if (!AS.state.notifications.length && !AS.state.usage.length) AS.notify(t("Bem-vindo ao assistent"), t("Escolha um modelo, converse e crie agentes. Suas conversas ficam salvas na sua conta."));
    AS.on("lang", () => { AS.translateDom(); AS.renderChips(); });
    AS.on("usage", () => { const u = AS.state.usage; const plan = AS.plan(); void plan; void u; });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
