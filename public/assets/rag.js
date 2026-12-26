(() => {
  "use strict";
  // BM25 over paragraph chunks. Pure functions: docs = [{name, text}].
  const STOP = new Set("a o as os de da do das dos e em um uma para por com que se na no nas nos the of and to in is it for on with as at by an be this that are was or from la el los las y en un una del al le les des et une du".split(" "));
  const tok = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length > 1 && !STOP.has(w));
  function chunks(doc) {
    const out = [], paras = String(doc.text).split(/\n{2,}/); let buf = "";
    const flush = () => { if (buf.trim()) out.push({ doc: doc.name, text: buf.trim() }); buf = ""; };
    for (const p of paras) {
      if ((buf + "\n\n" + p).length > 800 && buf) flush();
      if (p.length > 1200) { for (let i = 0; i < p.length; i += 900) { flush(); buf = p.slice(i, i + 1000); flush(); } } else buf += (buf ? "\n\n" : "") + p;
    }
    flush(); return out;
  }
  function retrieve(docs, query, topK) {
    const cs = (docs || []).flatMap(chunks); if (!cs.length) return [];
    const q = [...new Set(tok(query || ""))]; if (!q.length) return [];
    const ds = cs.map((c) => { const w = tok(c.text), tf = {}; w.forEach((x) => { tf[x] = (tf[x] || 0) + 1; }); return { c, tf, len: w.length || 1 }; });
    const avg = ds.reduce((s, d) => s + d.len, 0) / ds.length, N = ds.length, k1 = 1.5, b = 0.75;
    return ds.map((d) => { let s = 0; q.forEach((w) => { const n = ds.reduce((a, x) => a + (x.tf[w] ? 1 : 0), 0); if (!n) return; const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5)), f = d.tf[w] || 0; s += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avg))); }); return { ...d.c, score: s }; })
      .filter((x) => x.score > 0).sort((a, b2) => b2.score - a.score).slice(0, Math.max(1, Math.min(8, topK || 4)));
  }
  AS.rag = { tok, chunks, retrieve };
})();
