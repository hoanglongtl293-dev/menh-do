// Đóng sách: tạo TXT và EPUB từ danh sách chương [{t: tên, x: nội dung}]. Dùng chung cho game và nút lấy truyện.
var DongSach = (() => {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
  const T = Uint32Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n; });
  const crc = b => { let c = -1; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
  function zip(files) { // không nén, mimetype đứng đầu đúng chuẩn EPUB
    const e = new TextEncoder(), out = [], cen = []; let off = 0, cs = 0;
    for (const [name, text] of files) {
      const n = e.encode(name), d = e.encode(text), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), k = crc(d);
      h.setUint32(0, 0x04034b50, 1); h.setUint16(4, 20, 1); h.setUint16(6, 0x800, 1); h.setUint16(12, 33, 1); h.setUint32(14, k, 1); h.setUint32(18, d.length, 1); h.setUint32(22, d.length, 1); h.setUint16(26, n.length, 1);
      c.setUint32(0, 0x02014b50, 1); c.setUint16(4, 20, 1); c.setUint16(6, 20, 1); c.setUint16(8, 0x800, 1); c.setUint16(14, 33, 1); c.setUint32(16, k, 1); c.setUint32(20, d.length, 1); c.setUint32(24, d.length, 1); c.setUint16(28, n.length, 1); c.setUint32(42, off, 1);
      out.push(h, n, d); cen.push(c, n); off += 30 + n.length + d.length; cs += 46 + n.length;
    }
    const z = new DataView(new ArrayBuffer(22)); z.setUint32(0, 0x06054b50, 1); z.setUint16(8, files.length, 1); z.setUint16(10, files.length, 1); z.setUint32(12, cs, 1); z.setUint32(16, off, 1);
    return new Blob([...out, ...cen, z], { type: 'application/epub+zip' });
  }
  const txt = (title, ch) => title + '\n\n' + ch.map(c => c.t + '\n\n' + c.x).join('\n\n\n') + '\n';
  function epub(title, ch) {
    const H = (t, b) => `<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE html><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" xml:lang="vi"><head><title>${esc(t)}</title><style>p{text-indent:1.4em;margin:.5em 0;line-height:1.6}</style></head><body>${b}</body></html>`;
    const id = 'menhdo-' + Date.now();
    return zip([
      ['mimetype', 'application/epub+zip'],
      ['META-INF/container.xml', '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="b.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'],
      ['b.opf', `<?xml version="1.0" encoding="UTF-8"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="i"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="i">${id}</dc:identifier><dc:title>${esc(title)}</dc:title><dc:language>vi</dc:language><meta property="dcterms:modified">${new Date().toISOString().slice(0, 19)}Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>${ch.map((_, i) => `<item id="c${i}" href="c${i}.xhtml" media-type="application/xhtml+xml"/>`).join('')}</manifest><spine>${ch.map((_, i) => `<itemref idref="c${i}"/>`).join('')}</spine></package>`],
      ['nav.xhtml', H('Mục lục', `<nav epub:type="toc"><h1>Mục lục</h1><ol>${ch.map((c, i) => `<li><a href="c${i}.xhtml">${esc(c.t)}</a></li>`).join('')}</ol></nav>`)],
      ...ch.map((c, i) => [`c${i}.xhtml`, H(c.t, `<h2>${esc(c.t)}</h2>` + c.x.split(/\n+/).filter(s => s.trim()).map(s => `<p>${esc(s.trim())}</p>`).join(''))]),
    ]);
  }
  const ten = s => s.replace(/[\\/:*?"<>|\n\r]+/g, ' ').trim().slice(0, 80) || 'truyen';
  return { txt, epub, zip, ten };
})();
