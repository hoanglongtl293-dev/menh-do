// Đọc tệp truyện: TXT, EPUB, DOCX, HTML -> {title, chapters:[{t,x}]}
window.Reader = (() => {
  async function unzip(buf) {
    const v = new DataView(buf), u8 = new Uint8Array(buf); let e = buf.byteLength - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('Tệp hỏng hoặc không đúng định dạng.');
    const files = {}; let p = v.getUint32(e + 16, true);
    for (let i = 0, n = v.getUint16(e + 10, true); i < n; i++) {
      const nl = v.getUint16(p + 28, true); files[new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl))] = { m: v.getUint16(p + 10, true), s: v.getUint32(p + 20, true), o: v.getUint32(p + 42, true) };
      p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    return { names: Object.keys(files), async text(name) { const f = files[name]; if (!f) return ''; const st = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), d = u8.slice(st, st + f.s); return f.m ? new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text() : new TextDecoder().decode(d); } };
  }
  const decode = b => {
    const u = new Uint8Array(b); if (u[0] === 255 && u[1] === 254) return new TextDecoder('utf-16le').decode(b); if (u[0] === 254 && u[1] === 255) return new TextDecoder('utf-16be').decode(b);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(b); } catch { return new TextDecoder('windows-1258').decode(b); }
  };
  const htmlText = (h, type = 'text/html') => {
    const d = new DOMParser().parseFromString(h, type), b = d.body || d.querySelector('body') || d.documentElement; b.querySelectorAll('script,style,nav').forEach(x => x.remove());
    b.querySelectorAll('br').forEach(x => x.replaceWith('\n')); b.querySelectorAll('p,div,h1,h2,h3,h4,h5,li').forEach(x => x.append('\n')); return b.textContent;
  };
  const HEAD = /^[\s#*=\-–—【\[]*(?:(?:quyển|tập|phần)\s+[\dIVXLC]+\s*[:\-–,.]?\s*)?(?:chương|chuong|chapter|chap|hồi|tiết|phiên ngoại|ngoại truyện|第\s*[\d一二三四五六七八九十百千零]+\s*[章回节])(?:\s*(?:thứ\s+)?[\dIVXLC]+|\b|(?=\s|:|$)).{0,110}$/i;
  function split(text) {
    const L = text.replace(/\r\n?/g, '\n').normalize('NFC').split('\n'), out = []; let cur = { t: '', l: [] };
    for (const r of L) { const s = r.trim(); if (s && s.length < 130 && HEAD.test(s) && !/[.,;]$/.test(s)) { if (cur.l.some(x => x)) out.push(cur); else if (cur.t && !out.length) { /* tiêu đề trùng */ } cur = { t: s.replace(/^[\s#*=\-–—]+/, ''), l: [] }; } else cur.l.push(s); }
    if (cur.l.some(x => x)) out.push(cur);
    let ch = out.map(c => ({ t: c.t || 'Mở đầu', x: c.l.join('\n').replace(/\n{2,}/g, '\n').trim() })).filter(c => c.x.length > 20);
    if (ch.length < 2) { const all = ch.map(c => c.x).join('\n') || text.trim(), P = all.split('\n'); ch = []; let b = ''; for (const p of P) { b += p + '\n'; if (b.length > 8000) { ch.push({ t: 'Đoạn ' + (ch.length + 1), x: b.trim() }); b = ''; } } if (b.trim()) ch.push({ t: 'Đoạn ' + (ch.length + 1), x: b.trim() }); }
    return ch;
  }
  async function file(f) {
    const ext = (f.name.split('.').pop() || '').toLowerCase(), base = f.name.replace(/\.[^.]+$/, ''), buf = await f.arrayBuffer(); let text = '', title = base;
    if (ext === 'epub') {
      const z = await unzip(buf), X = s => new DOMParser().parseFromString(s, 'application/xml'), opf = X(await z.text('META-INF/container.xml')).querySelector('rootfile')?.getAttribute('full-path') || z.names.find(n => /\.opf$/.test(n)), d = X(await z.text(opf)), dir = opf.includes('/') ? opf.replace(/[^/]+$/, '') : '';
      title = d.getElementsByTagNameNS('*', 'title')[0]?.textContent.trim() || base; const it = {}; for (const i of d.getElementsByTagNameNS('*', 'item')) it[i.getAttribute('id')] = i; const parts = [];
      for (const r of d.getElementsByTagNameNS('*', 'itemref')) { const i = it[r.getAttribute('idref')]; if (!i || /nav/.test(i.getAttribute('properties') || '')) continue; const n = decodeURIComponent(new URL(i.getAttribute('href'), 'http://x/' + dir).pathname.slice(1)); parts.push(htmlText(await z.text(n))); }
      text = parts.join('\n\n');
    } else if (ext === 'docx') {
      const z = await unzip(buf), d = new DOMParser().parseFromString(await z.text('word/document.xml'), 'application/xml'); text = [...d.getElementsByTagNameNS('*', 'p')].map(p => [...p.getElementsByTagNameNS('*', '*')].map(t => t.localName === 't' ? t.textContent : t.localName === 'br' ? '\n' : '').join('')).join('\n');
    } else if (/^x?html?$/.test(ext)) text = htmlText(decode(buf));
    else if (['pdf', 'mobi', 'azw3', 'prc', 'doc'].includes(ext)) throw new Error(`Chưa đọc được tệp .${ext}. Hãy đổi sang TXT, EPUB hoặc DOCX.`);
    else text = decode(buf);
    return make(text, title);
  }
  function make(text, title) { const chapters = split(text), chars = chapters.reduce((a, c) => a + c.x.length, 0); if (chars < 500) throw new Error('Tệp có quá ít chữ để dựng thế giới (cần ít nhất 500 ký tự).'); return { title: title.replace(/[_]+/g, ' ').trim(), chapters, chars }; }
  // Tìm đoạn nguyên tác liên quan: chấm điểm theo tên riêng và từ khóa, ưu tiên từ hiếm.
  function index(ch) { const P = []; ch.forEach((c, i) => { let b = ''; for (const p of c.x.split('\n')) { b += p + '\n'; if (b.length > 900) { P.push({ c: i, x: b }); b = ''; } } if (b.length > 80) P.push({ c: i, x: b }); }); for (const p of P) p.l = p.x.toLowerCase(); return P; }
  const STOP = new Set('và là của có cho với một những các này đó thì mà ở trong ra vào lên xuống đi đến được không người hắn nàng tôi ta ngươi anh em cô đã đang sẽ rất như khi nếu để từ bị lại cũng còn chỉ làm nói nhìn'.split(' '));
  function search(P, names, query, k = 4) {
    const t = new Map(); for (const n of names) if (n && n.length > 1) t.set(n.toLowerCase(), 3);
    for (const m of query.matchAll(/\p{Lu}\p{L}*(?:\s\p{Lu}\p{L}*)+/gu)) t.set(m[0].toLowerCase(), 3);
    const w = query.toLowerCase().match(/\p{L}+/gu) || []; for (let i = 0; i < w.length - 1 && t.size < 22; i++) if (!STOP.has(w[i]) && !STOP.has(w[i + 1])) { const b = w[i] + ' ' + w[i + 1]; if (!t.has(b)) t.set(b, 1); }
    const sc = new Float64Array(P.length); for (const [q, wt] of t) { const hit = []; P.forEach((p, i) => p.l.includes(q) && hit.push(i)); const idf = Math.log(1 + P.length / (1 + hit.length)); for (const i of hit) sc[i] += wt * idf; }
    const o = [...sc.keys()].filter(i => sc[i] > 0).sort((a, b) => sc[b] - sc[a]), out = [], per = {}; for (const i of o) { if ((per[P[i].c] = (per[P[i].c] || 0) + 1) > 2) continue; out.push(P[i]); if (out.length >= k) break; } return out;
  }
  const bytes = s => new TextEncoder().encode(s).length;
  const cut = (s, max) => { const b = new TextEncoder().encode(s); return b.length <= max ? s : new TextDecoder().decode(b.slice(0, max)).replace(/\ufffd+$/, ''); };
  // Bản trích: đọc kỹ phần đầu rồi lấy mẫu đều tới cuối
  function digest(ch, max, headShare = .4) {
    const total = ch.reduce((a, c) => a + bytes(c.x), 0); if (total < max) return ch.map(c => `## ${c.t}\n${c.x}`).join('\n\n');
    let s = '', i = 0; while (i < ch.length && bytes(s) < max * headShare) { s += `## ${ch[i].t}\n${cut(ch[i].x, max * headShare * .5)}\n\n`; i++; } s = cut(s, max * headShare);
    const rest = ch.slice(i), n = Math.min(rest.length, 26), each = Math.floor((max - bytes(s)) / Math.max(1, n)) - 120; for (let k = 0; k < n; k++) { const c = rest[Math.floor(k * rest.length / n + (k === n - 1 ? 0 : 0))]; s += `\n\n## ${c.t} (trích)\n${cut(c.x, each)}`; } return s;
  }
  return { file, make, index, search, digest, cut, split, bytes };
})();
