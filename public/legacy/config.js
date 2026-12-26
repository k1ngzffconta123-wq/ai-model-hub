// Runtime configuration. Loaded before assets/core.js.
//
// endpoint: URL of YOUR backend, or null.
//   null   -> the UI works, but replies show a visible "no backend configured" notice. No request is sent.
//   string -> POST JSON {model, modelName, system, messages:[{role,content}], mode, attachments?, temperature?, tools?, language, stream:false}.
//             Reply text is read from the field named by replyField, or from text, choices[0].message.content, content[0].text.
//             Optional extra fields in the reply JSON (all optional, validated by the client):
//               usage: {input_tokens, output_tokens} | {prompt_tokens, completion_tokens}   -> real token counts for Analytics
//               steps: [{title, text}] | reasoning: "text"                                   -> "Etapas" tab
//               sources: [{title, url, snippet}]                                             -> "Fontes" tab
//               images: [{url, title, source}]  (http/https only)                            -> "Imagens" tab (images the AI found on the web)
// Agents can override the endpoint with their own API (set in the agent builder; stored in the browser).
// Never put provider API keys here: this file is served to every visitor. Keep keys on your server.
// This contract is defined by this project. It is NOT Overchat's, Meta's or Grok's API.
window.APP_CONFIG = {
  appName: "Firework",
  version: "1.1.0",
  endpoint: "/api/chat",
  replyField: "reply",
  headers: {},
  timeoutMs: 600000,
  support: "", // e-mail or URL shown in Help

  // Sign-in. mode "local": the email only creates a local profile in this browser (no password, no server).
  // endpoint (optional): POST {email, mode}; a JSON {name} reply is used as the display name.
  // providers: URL to redirect to for each social button; leave empty and the button says it is not configured.
  emailCodeEnabled: false, // Enable only after custom auth emails print the code and the sender is verified.
  auth: { mode: "cloud", endpoint: null, providers: { google: "", x: "", apple: "", github: "" } },
  legal: { terms: "", privacy: "", cookies: "" },

  // Analytics -> credits / billing. Nothing here is invented: null means "not configured" and is shown as such.
  billing: {
    creditsMonthly: null,   // e.g. 1000
    tokensPerCredit: null,  // e.g. 1000 (tokens consumed per credit)
    pricePer1kTokens: null, // e.g. 0.02
    currency: "BRL",
    nextCharge: null,       // ISO date string
    invoices: [],           // [{date, description, amount}]
    allowLocalPlanSwitch: false, // true only for demos: lets the Choose button switch plan locally without payment
  },

  // Plans shown on the pricing screen. price/annualPrice: strings like "R$ 0" or null (= "set in config.js").
  // unlocks: which speed modes (Fast, Build, Auto, Expert, Heavy) the plan can use.
  // Names and feature texts are placeholders to edit; they are not prices or limits of any real service.
  plans: [
    { id: "free", name: "Gratuito", price: "R$ 0", annualPrice: "R$ 0", unlocks: ["fast", "build"], features: ["Conversas com os modelos do catálogo", "Agentes e projetos ilimitados neste navegador", "Histórico e biblioteca locais"] },
    { id: "plus", name: "Plus", price: null, annualPrice: null, highlight: true, unlocks: ["fast", "build", "auto", "expert"], features: ["Modos Auto e Expert", "Limites maiores (definidos pelo seu backend)", "Agentes com ferramentas"], checkoutUrl: "", checkoutUrlAnnual: "" },
    { id: "premium", name: "Premium", price: null, annualPrice: null, unlocks: ["fast", "build", "auto", "expert", "heavy"], features: ["Tudo do Plus", "Modo Heavy", "Uso em equipe e suporte prioritário"], checkoutUrl: "", checkoutUrlAnnual: "" },
  ],
};
