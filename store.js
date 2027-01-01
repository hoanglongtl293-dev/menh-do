// Lưu trữ: db riêng của người xem khi có, không thì IndexedDB của trình duyệt. Chữ gốc của truyện luôn nằm trong trình duyệt.
window.Store = (() => {
  const idb = new Promise(r => { try { const q = indexedDB.open('menh-do', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onsuccess = () => r(q.result); q.onerror = () => r(null); } catch { r(null); } }), mem = new Map();
  const tx = async (m, f) => { const d = await idb; if (!d) return f(null); return new Promise((ok, no) => { const q = f(d.transaction('kv', m).objectStore('kv')); q.onsuccess = () => ok(q.result); q.onerror = () => no(q.error); }); };
  const kv = {
    get: async k => (await idb) ? tx('readonly', s => s.get(k)) : mem.get(k), set: async (k, v) => (await idb) ? tx('readwrite', s => s.put(v, k)) : void mem.set(k, v), del: async k => (await idb) ? tx('readwrite', s => s.delete(k)) : void mem.delete(k),
    async all(p) { if (!(await idb)) return [...mem].filter(e => e[0].startsWith(p)).map(e => e[1]); return tx('readonly', s => s.getAll(IDBKeyRange.bound(p, p + '\uffff'))); },
  };
  const local = { kind: 'local', list: c => kv.all(`d/${c}/`), put: (c, id, v) => kv.set(`d/${c}/${id}`, v), del: (c, id) => kv.del(`d/${c}/${id}`) };
  const remote = (db, root) => { const q = {}, once = async f => { try { return await f(); } catch (e) { if (e?.code !== 'unavailable') throw e; await new Promise(r => setTimeout(r, 600 + Math.random() * 900)); return f(); } }, C = c => db.collection(`${root}/lists/${c}`), line = (k, f) => q[k] = (q[k] || Promise.resolve()).catch(() => { }).then(() => once(f)); return { kind: 'db', list: async c => (await once(() => C(c).get())).docs.map(d => structuredClone(d.data())), put: (c, id, v) => line(c + id, () => C(c).doc(id).set(JSON.parse(JSON.stringify(v)))), del: (c, id) => line(c + id, () => C(c).doc(id).delete()) }; };
  const S = { now: local, kv, late: null };
  const open = (async () => { try { const u = window.claude?.use; if (!u) return local; const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]), id = db && user && await user.id(); return id ? remote(db, 'data/users/' + id) : local; } catch { return local; } })();
  S.ready = Promise.race([open, new Promise(r => setTimeout(() => r(null), 12000))]).then(x => { if (x) S.now = x; else open.then(y => { if (y !== local) { S.now = y; S.late?.(); } }); });
  return S;
})();
