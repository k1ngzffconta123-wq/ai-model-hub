(() => {
  "use strict";
  const AS = (window.AS = {});
  const root = document.documentElement;

  // ---------- config ----------
  AS.CFG = Object.assign(
    { endpoint: null, replyField: "reply", headers: {}, timeoutMs: 60000, appName: "Firework", version: "1.0.0",
      auth: { mode: "local", providers: {} }, plans: [] },
    window.APP_CONFIG || {}
  );

  // ---------- DOM helpers (text always via textContent) ----------
  const SVGNS = "http://www.w3.org/2000/svg";
  AS.el = (tag, cls, attrs, kids) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (attrs) for (const k of Object.keys(attrs)) if (attrs[k] != null) n.setAttribute(k, attrs[k]);
    if (kids) for (const c of [].concat(kids)) if (c != null && c !== false) n.append(c.nodeType ? c : document.createTextNode(String(c)));
    return n;
  };
  AS.svg = (tag, attrs, kids) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const k of Object.keys(attrs || {})) n.setAttribute(k, attrs[k]);
    if (kids) for (const c of kids) n.append(c);
    return n;
  };
  const P = (d) => AS.svg("path", { d });
  AS.icon = (name, size) => {
    const D = {
      search: [["circle", { cx: 11, cy: 11, r: 6.5 }], ["path", { d: "m20 20-4.2-4.2" }]],
      x: [["path", { d: "M6 6l12 12M18 6 6 18" }]],
      plus: [["path", { d: "M12 5v14M5 12h14" }]],
      minus: [["path", { d: "M5 12h14" }]],
      check: [["path", { d: "m5 12.5 4.5 4.5L19 7.5" }]],
      chevron: [["path", { d: "m9 18 6-6-6-6" }]],
      down: [["path", { d: "m6 9 6 6 6-6" }]],
      back: [["path", { d: "m15 18-6-6 6-6" }]],
      trash: [["path", { d: "M4 7h16M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V4h6v3" }]],
      edit: [["path", { d: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" }]],
      copy: [["rect", { x: 9, y: 9, width: 11, height: 11, rx: 2 }], ["path", { d: "M5 15V6a2 2 0 0 1 2-2h9" }]],
      download: [["path", { d: "M12 4v11m0 0-4-4m4 4 4-4M5 19h14" }]],
      upload: [["path", { d: "M12 16V5m0 0-4 4m4-4 4 4M5 19h14" }]],
      image: [["rect", { x: 3.5, y: 5, width: 17, height: 14, rx: 2.5 }], ["circle", { cx: 9, cy: 10, r: 1.5 }], ["path", { d: "m4 17 5-4.5 4 3.5 3-2.5 4 3.5" }]],
      pencil: [["path", { d: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4" }]],
      globe: [["circle", { cx: 12, cy: 12, r: 8.5 }], ["path", { d: "M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5S14.6 18.1 12 20.5C9.4 18.1 8.2 15.3 8.2 12S9.4 5.9 12 3.5z" }]],
      bot: [["rect", { x: 5, y: 8, width: 14, height: 11, rx: 3 }], ["path", { d: "M12 8V5" }], ["circle", { cx: 12, cy: 4, r: 1 }], ["path", { d: "M9.5 16.2h5" }], ["circle", { cx: 9.5, cy: 13, r: 0.6, fill: "currentColor" }], ["circle", { cx: 14.5, cy: 13, r: 0.6, fill: "currentColor" }]],
      user: [["circle", { cx: 12, cy: 8.5, r: 3.5 }], ["path", { d: "M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" }]],
      gear: [["circle", { cx: 12, cy: 12, r: 3 }], ["path", { d: "M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" }]],
      keyboard: [["rect", { x: 3, y: 6.5, width: 18, height: 11, rx: 2 }], ["path", { d: "M7 10.5h.01M11 10.5h.01M15 10.5h.01M7 14h10" }]],
      info: [["circle", { cx: 12, cy: 12, r: 8.5 }], ["path", { d: "M12 11v5M12 8h.01" }]],
      card: [["rect", { x: 3, y: 6, width: 18, height: 12, rx: 2 }], ["path", { d: "M3 10h18" }]],
      sliders: [["path", { d: "M4 7h9M17 7h3M4 17h3M11 17h9" }], ["circle", { cx: 15, cy: 7, r: 2 }], ["circle", { cx: 9, cy: 17, r: 2 }]],
      palette: [["path", { d: "M12 4a8 8 0 1 0 0 16c1.3 0 2-.8 2-1.8 0-1.3-1-1.4-1-2.5 0-.9.7-1.7 1.7-1.7H17a3 3 0 0 0 3-3C20 7 16.5 4 12 4z" }]],
      db: [["ellipse", { cx: 12, cy: 6, rx: 7, ry: 3 }], ["path", { d: "M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3" }]],
      menu: [["path", { d: "M4 7h16M4 12h16M4 17h16" }]],
      send: [["path", { d: "M12 19V6m0 0-5 5m5-5 5 5" }]],
      link: [["path", { d: "M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" }]],
      file: [["path", { d: "M7 3.5h7l4 4V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.5a1 1 0 0 1 1-1zM14 3.5V8h4" }]],
      play: [["path", { d: "M8 5.5v13l11-6.5z" }]],
      folder: [["path", { d: "M3.5 7.5a2 2 0 0 1 2-2h4l2 2.5h7a2 2 0 0 1 2 2v7.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" }]],
      bell: [["path", { d: "M6 17h12l-1.4-2.2V10.5a4.6 4.6 0 0 0-9.2 0v4.3zM10 19.5a2 2 0 0 0 4 0" }]],
      chat: [["path", { d: "M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h-.5A1.5 1.5 0 0 1 5 13.5z" }]],
      help: [["circle", { cx: 12, cy: 12, r: 8.5 }], ["path", { d: "M9.6 9.6a2.5 2.5 0 1 1 3.6 2.2c-.7.4-1.2.9-1.2 1.7M12 16.5h.01" }]],
      chart: [["path", { d: "M4 20V10M10 20V4M16 20v-7M22 20H2" }]],
      pin: [["path", { d: "M9 4h6l-1 5 3 3v1.5H7V12l3-3zM12 13.5V20" }]],
      dots: [["circle", { cx: 6, cy: 12, r: 1.2, fill: "currentColor" }], ["circle", { cx: 12, cy: 12, r: 1.2, fill: "currentColor" }], ["circle", { cx: 18, cy: 12, r: 1.2, fill: "currentColor" }]],
      lock: [["rect", { x: 5, y: 10.5, width: 14, height: 9, rx: 2 }], ["path", { d: "M8 10.5V8a4 4 0 0 1 8 0v2.5" }]],
      star: [["path", { d: "m12 4 2.4 5 5.4.7-4 3.8 1 5.4L12 16.2 7.2 18.9l1-5.4-4-3.8 5.4-.7z" }]],
      grid: [["rect", { x: 4, y: 4, width: 7, height: 7, rx: 1.5 }], ["rect", { x: 13, y: 4, width: 7, height: 7, rx: 1.5 }], ["rect", { x: 4, y: 13, width: 7, height: 7, rx: 1.5 }], ["rect", { x: 13, y: 13, width: 7, height: 7, rx: 1.5 }]],
      sparkle: [["path", { d: "M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z" }]],
    };
    const s = AS.svg("svg", { viewBox: "0 0 24 24", width: size || 20, height: size || 20, fill: "none", stroke: "currentColor", "stroke-width": "1.75", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true", focusable: "false" });
    for (const [tag, a] of D[name] || D.info) s.append(AS.svg(tag, a));
    return s;
  };
  AS.logoSvg = (cls) => {
    const arm = "M288 212 L323.7 281.6 A43 43 0 0 0 400.1 281.9 L458 171";
    const g = AS.svg("g", {}, [0, 90, 180, 270].map((r) => AS.svg("path", { d: arm, transform: `rotate(${r} 362 395)` })));
    return AS.svg("svg", { class: cls || "brand-logo", viewBox: "112 145 500 500", fill: "none", stroke: "currentColor", "stroke-width": "86", "stroke-linejoin": "round", "aria-hidden": "true" }, [g]);
  };
  AS.uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  AS.clip = (s, n) => (s.length > n ? s.slice(0, n - 1) + "\u2026" : s);

  // ---------- storage (every access guarded) ----------
  const KEY = "assistent.v1";
  const DEFAULTS = () => ({
    settings: { theme: "dark", lang: "pt-BR", zoom: 100, font: "default", about: "", style: "", useInstr: true, model: "auto", mode: "fast", plan: "free" },
    user: null, chats: [], activeChat: null, agents: [], activeAgent: null, projects: [], activeProject: null, notifications: [], usage: [], createdAt: Date.now(),
  });
  function load() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) {
        const d = JSON.parse(raw);
        const base = DEFAULTS();
        return { ...base, ...d, settings: { ...base.settings, ...(d.settings || {}) } };
      }
    } catch (_) { /* corrupt or blocked storage: start clean */ }
    return DEFAULTS();
  }
  AS.state = load();
  let saveTimer = 0;
  AS.save = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      try { window.localStorage.setItem(KEY, JSON.stringify(AS.state)); } catch (e) { AS.toast(AS.t("Não foi possível salvar no navegador (armazenamento cheio ou bloqueado).")); }
      if (window.assistentCloud) window.assistentCloud.scheduleSave(AS.state);
    }, 120);
  };
  AS.resetAll = () => { try { window.localStorage.removeItem(KEY); } catch (_) {} AS.state = DEFAULTS(); };

  // ---------- events ----------
  const subs = {};
  AS.on = (ev, fn) => { (subs[ev] = subs[ev] || []).push(fn); };
  AS.emit = (ev, a) => { (subs[ev] || []).forEach((f) => { try { f(a); } catch (e) { console.error(e); } }); };

  // ---------- i18n: Portuguese strings are the keys ----------
  const MAP = { en: {}, es: {} };
  AS.tr = (rows) => rows.forEach(([pt, en, es]) => { MAP.en[pt] = en; MAP.es[pt] = es; });
  AS.LANGS = [
    { code: "pt-BR", name: "Português (Brasil)", flag: "br", ui: "pt" }, { code: "en-US", name: "English (United States)", flag: "us", ui: "en" },
    { code: "es-ES", name: "Español (España)", flag: "es", ui: "es" }, { code: "fr-FR", name: "Français", flag: "fr" },
    { code: "de-DE", name: "Deutsch", flag: "de" }, { code: "it-IT", name: "Italiano", flag: "it" },
    { code: "ja-JP", name: "日本語", flag: "jp" }, { code: "ko-KR", name: "한국어", flag: "kr" },
    { code: "zh-CN", name: "中文 (简体)", flag: "cn" }, { code: "ru-RU", name: "Русский", flag: "ru" },
    { code: "ar-SA", name: "العربية", flag: "sa" }, { code: "hi-IN", name: "हिन्दी", flag: "in" }, { code: "tr-TR", name: "Türkçe", flag: "tr" },
  ];
  AS.langInfo = () => AS.LANGS.find((l) => l.code === AS.state.settings.lang) || AS.LANGS[0];
  AS.uiLang = () => AS.langInfo().ui || "en"; // languages without a dictionary fall back to English
  AS.t = (pt) => { const l = AS.uiLang(); return l === "pt" ? pt : (MAP[l] && MAP[l][pt]) || pt; };
  const orig = new WeakMap();
  AS.translateDom = (scope) => {
    const l = AS.uiLang();
    const w = document.createTreeWalker(scope || document.body, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const p = n.parentElement;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.tagName)) continue;
      if (!orig.has(n)) { const s = n.nodeValue.trim(); if (!s) continue; orig.set(n, [n.nodeValue, s]); }
      const [full, key] = orig.get(n);
      const tr = l === "pt" ? key : (MAP[l] && MAP[l][key]) || key;
      n.nodeValue = full.replace(key, tr);
    }
    (scope || document).querySelectorAll("[placeholder],[aria-label],[title]").forEach((e) => {
      for (const a of ["placeholder", "aria-label", "title"]) {
        if (!e.hasAttribute(a)) continue;
        const k = "data-pt-" + a; if (!e.hasAttribute(k)) e.setAttribute(k, e.getAttribute(a));
        const pt = e.getAttribute(k); e.setAttribute(a, l === "pt" ? pt : (MAP[l] && MAP[l][pt]) || pt);
      }
    });
  };

  // ---------- appearance ----------
  const LIGHT = ["grok-1sqz60g", "grok-1b1be1g", "grok-1nn5jmw", "grok-1yhc2tz", "grok-4cv09w"];
  const DARK = ["grok-vx5nx5", "grok-1792i8g", "grok-f8tkyx", "grok-rbv22i", "grok-ca6fkf"];
  AS.isDark = () => {
    const t = AS.state.settings.theme;
    return t === "dark" || (t === "system" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  };
  AS.applyAppearance = () => {
    const s = AS.state.settings, dark = AS.isDark();
    root.classList.toggle("dark", dark); root.classList.toggle("light", !dark);
    root.style.colorScheme = dark ? "dark" : "light";
    root.dataset.font = s.font; root.lang = AS.langInfo().code;
    root.style.zoom = String(Math.min(150, Math.max(70, Number(s.zoom) || 100)) / 100);
    const g = document.getElementById("gk-root");
    if (g) { g.className = "grok-ebq5le grok-1ewv0xg " + (dark ? DARK : LIGHT).join(" ") + (dark ? " dark" : ""); }
    document.querySelectorAll(".mp-scope").forEach((n) => n.classList.toggle("mp-light", !dark));
  };

  // ---------- toast ----------
  let toastTimer = 0;
  AS.toast = (msg) => {
    const t = document.getElementById("toast"); if (!t) return;
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 3800);
  };

  // ---------- dialog layer (Grok fragments + own panels) ----------
  const stack = [];
  AS.layer = (content, opts) => {
    opts = opts || {};
    const host = document.getElementById("gk-root");
    const wrap = AS.el("div", "gk-layer" + (opts.center === false ? "" : " gk-layer--center"), { "data-layer": "" });
    const back = AS.el("div", "gk-backdrop"); wrap.append(back, content); host.append(wrap);
    const prevFocus = document.activeElement;
    const api = {
      el: wrap,
      close() {
        const i = stack.indexOf(api); if (i < 0) return; stack.splice(i, 1); wrap.remove();
        document.removeEventListener("keydown", onKey, true);
        if (opts.onClose) opts.onClose();
        if (prevFocus && prevFocus.focus && document.contains(prevFocus)) prevFocus.focus({ preventScroll: true });
      },
    };
    const onKey = (e) => { if (e.key === "Escape" && stack[stack.length - 1] === api) { e.preventDefault(); e.stopPropagation(); api.close(); } };
    document.addEventListener("keydown", onKey, true);
    back.addEventListener("mousedown", () => api.close());
    wrap.addEventListener("mousedown", (e) => { if (!e.target.closest("[role=dialog],.srch,.ab,.gk-x")) api.close(); });
    stack.push(api);
    return api;
  };
  AS.closeAllLayers = () => stack.slice().reverse().forEach((l) => l.close());
  AS.template = (id) => {
    const t = document.getElementById(id); if (!t) throw new Error("template missing: " + id);
    return t.content.cloneNode(true);
  };

  // ---------- backend contract ----------
  AS.buildSystem = (extra) => {
    const s = AS.state.settings, parts = [];
    if (extra) parts.push(extra);
    if (s.useInstr && s.about.trim()) parts.push("Sobre o usuário:\n" + s.about.trim());
    if (s.useInstr && s.style.trim()) parts.push("Como responder:\n" + s.style.trim());
    parts.push("Responda no idioma: " + AS.langInfo().name + " (" + AS.langInfo().code + "), a menos que o usuário peça outro.");
    return parts.join("\n\n");
  };
  AS.extractReply = (d) => {
    const f = AS.CFG.replyField;
    if (d && typeof d[f] === "string" && d[f]) return d[f];
    if (d && typeof d.text === "string" && d.text) return d.text;
    const c = d && d.choices && d.choices[0] && d.choices[0].message && d.choices[0].message.content;
    if (typeof c === "string" && c) return c;
    const a = d && Array.isArray(d.content) && d.content[0] && d.content[0].text;
    if (typeof a === "string" && a) return a;
    return null;
  };
  const http = (u) => { try { const x = new URL(u); return /^https?:$/.test(x.protocol) ? x.href : null; } catch (_) { return null; } };
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (_) { return ""; } };
  AS.estimateTokens = (str) => Math.ceil(String(str || "").length / 4);
  AS.extractUsage = (d) => {
    const u = d && (d.usage || d.token_usage); if (!u || typeof u !== "object") return null;
    const i = u.input_tokens ?? u.prompt_tokens ?? u.inputTokens ?? u.promptTokens, o = u.output_tokens ?? u.completion_tokens ?? u.outputTokens ?? u.completionTokens;
    return Number.isFinite(i) || Number.isFinite(o) ? { in: Number(i) || 0, out: Number(o) || 0, est: false } : null;
  };
  const normSteps = (d) => {
    const raw = d && (d.steps || d.etapas); const out = [];
    if (Array.isArray(raw)) raw.forEach((x) => { if (typeof x === "string") out.push({ title: "Etapa", text: x }); else if (x && (x.title || x.text)) out.push({ title: String(x.title || "Etapa"), text: String(x.text || x.detail || "") }); });
    const r = d && (d.reasoning || d.thinking); if (typeof r === "string" && r.trim()) r.split(/\n{2,}/).filter(Boolean).forEach((p, i) => out.push({ title: i === 0 ? "Raciocínio do modelo" : "Raciocínio (cont.)", text: p.trim() }));
    return out.slice(0, 40);
  };
  const normSources = (d) => {
    const raw = d && (d.sources || d.citations || d.fontes); if (!Array.isArray(raw)) return [];
    return raw.map((x) => { const o = typeof x === "string" ? { url: x } : x || {}; const url = http(o.url || o.link || ""); return url ? { url, title: String(o.title || host(url)), snippet: String(o.snippet || o.description || ""), domain: host(url) } : null; }).filter(Boolean).slice(0, 30);
  };
  const normImages = (d) => {
    const raw = d && (d.images || d.imagens); if (!Array.isArray(raw)) return [];
    return raw.map((x) => { const o = typeof x === "string" ? { url: x } : x || {}; const url = http(o.url || o.src || ""); return url ? { url, thumb: http(o.thumbnail || o.thumb || "") || url, title: String(o.title || o.alt || ""), source: http(o.source || o.page || "") || "", domain: host(o.source || o.page || url) } : null; }).filter(Boolean).slice(0, 40);
  };
  // POST {model, modelName, system, messages, mode, attachments?, temperature?, tools?, language, stream:false}.
  // Returns {text, raw, ms, usage|null, steps[], sources[], images[]} or throws (code NO_BACKEND when no endpoint).
  AS.complete = async ({ endpoint, headers, model, modelName, system, messages, temperature, tools, signal, mode, attachments }) => {
    const ep = AS.CFG.endpoint;
    if (!ep) { const e = new Error("NO_BACKEND"); e.code = "NO_BACKEND"; throw e; }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort("timeout"), AS.CFG.timeoutMs);
    if (signal) signal.addEventListener("abort", () => ctrl.abort("cancel"));
    const t0 = Date.now();
    try {
      const body = { model, modelName, system, messages, stream: false, language: AS.langInfo().code };
      if (mode) body.mode = mode;
      if (attachments && attachments.length) body.attachments = attachments;
      if (typeof temperature === "number") body.temperature = temperature;
      if (tools && tools.length) body.tools = tools;
      const accessToken = window.assistentCloud ? await window.assistentCloud.getAccessToken() : "";
      if (!accessToken) { if (AS.auth) AS.auth.open("login"); throw new Error("Entre com seu e-mail para conversar e salvar seu histórico na nuvem."); }
      const res = await fetch(ep, { method: "POST", headers: Object.assign({ "Content-Type": "application/json", Authorization: "Bearer " + accessToken }, AS.CFG.headers), body: JSON.stringify(body), signal: ctrl.signal });
      if (!res.ok) { let message = "HTTP " + res.status; try { const failure = await res.json(); message = (failure.error && failure.error.message) || failure.error || failure.message || message; } catch (_) {} if (res.status === 401 && AS.auth) AS.auth.open("login"); throw new Error(message); }
      const d = await res.json(); const text = AS.extractReply(d);
      if (!text) throw new Error("A resposta não trouxe texto (campo \"" + AS.CFG.replyField + "\", text, choices[0].message.content ou content[0].text).");
      return { text, raw: d, ms: Date.now() - t0, usage: AS.extractUsage(d), steps: normSteps(d), sources: normSources(d), images: normImages(d) };
    } finally { clearTimeout(timer); }
  };

  // ---------- usage log + notifications ----------
  AS.logUsage = (rec) => { const u = AS.state.usage; u.push(Object.assign({ ts: Date.now() }, rec)); if (u.length > 8000) u.splice(0, u.length - 8000); AS.save(); AS.emit("usage"); };
  AS.notify = (title, text) => { const n = AS.state.notifications; n.unshift({ id: AS.uid(), ts: Date.now(), title, text: text || "", read: false }); if (n.length > 60) n.length = 60; AS.save(); AS.emit("notif"); };
  AS.fmtNum = (n) => new Intl.NumberFormat(AS.langInfo().code).format(Math.round(n));
  AS.fmtDate = (ts, opt) => new Intl.DateTimeFormat(AS.langInfo().code, opt || { dateStyle: "medium", timeStyle: "short" }).format(ts);
  AS.fmtBytes = (b) => (b < 1024 ? b + " B" : b < 1048576 ? (b / 1024).toFixed(1) + " KB" : (b / 1048576).toFixed(1) + " MB");

  // ---------- popover (anchored, in the Grok layer host) ----------
  AS.popover = (anchor, node, opts) => {
    opts = opts || {}; const host = document.getElementById("gk-root");
    const wrap = AS.el("div", "gk-pop", null, [node]); host.append(wrap);
    const r = anchor.getBoundingClientRect(), w = wrap.getBoundingClientRect(), mg = 8;
    let left = opts.side === "right" ? r.right + mg : Math.min(Math.max(mg, opts.align === "end" ? r.right - w.width : r.left), window.innerWidth - w.width - mg);
    let top = opts.side === "right" ? Math.min(r.top, window.innerHeight - w.height - mg) : (r.top - w.height - mg >= mg && opts.side !== "bottom" ? r.top - w.height - mg : Math.min(r.bottom + mg, window.innerHeight - w.height - mg));
    wrap.style.left = Math.max(mg, left) + "px"; wrap.style.top = Math.max(mg, top) + "px";
    const api = { el: wrap, close() { if (!wrap.isConnected) return; wrap.remove(); document.removeEventListener("mousedown", off, true); document.removeEventListener("keydown", key, true); if (opts.onClose) opts.onClose(); } };
    const off = (e) => { if (!wrap.contains(e.target) && !anchor.contains(e.target)) api.close(); };
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); api.close(); } };
    setTimeout(() => { document.addEventListener("mousedown", off, true); document.addEventListener("keydown", key, true); }, 0);
    return api;
  };
})();
