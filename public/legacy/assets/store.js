(() => {
  "use strict";
  // Library storage: IndexedDB when available (blobs do not fit localStorage); in-memory fallback is reported via AS.lib.persistent.
  const DB = "assistent-lib", STORE = "items";
  const mem = new Map(); const urls = new Map();
  let db = null, persistent = false;
  const open = () => new Promise((res) => {
    if (typeof indexedDB === "undefined") return res(null);
    let req; try { req = indexedDB.open(DB, 1); } catch (_) { return res(null); }
    req.onupgradeneeded = () => { const d = req.result; if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE, { keyPath: "id" }); };
    req.onsuccess = () => res(req.result); req.onerror = () => res(null); req.onblocked = () => res(null);
  });
  const ready = open().then((d) => { db = d; persistent = !!d; AS.lib.persistent = persistent; AS.emit("lib"); });
  const tx = (mode, fn) => new Promise((res, rej) => { const t = db.transaction(STORE, mode); const out = fn(t.objectStore(STORE)); t.oncomplete = () => res(out && out.result !== undefined ? out.result : undefined); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); });
  AS.lib = {
    persistent, ready,
    async add(item) {
      await ready; item = Object.assign({ id: AS.uid(), ts: Date.now(), source: "upload" }, item);
      if (db) await tx("readwrite", (s) => s.put(item)); else mem.set(item.id, item);
      AS.emit("lib"); return item;
    },
    async all() { await ready; if (!db) return [...mem.values()].sort((a, b) => b.ts - a.ts); const r = await new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); return r.sort((a, b) => b.ts - a.ts); },
    async get(id) { await ready; if (!db) return mem.get(id) || null; return new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => rej(q.error); }); },
    async remove(id) { await ready; if (urls.has(id)) { URL.revokeObjectURL(urls.get(id)); urls.delete(id); } if (db) await tx("readwrite", (s) => s.delete(id)); else mem.delete(id); AS.emit("lib"); },
    async clear() { await ready; urls.forEach((u) => URL.revokeObjectURL(u)); urls.clear(); if (db) await tx("readwrite", (s) => s.clear()); else mem.clear(); AS.emit("lib"); },
    url(item) { if (item.url) return item.url; if (!item.blob) return ""; if (!urls.has(item.id)) urls.set(item.id, URL.createObjectURL(item.blob)); return urls.get(item.id); },
    async bytes() { return (await this.all()).reduce((s, i) => s + (i.size || 0), 0); },
  };
})();
