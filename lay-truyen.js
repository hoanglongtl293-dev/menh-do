// Nút lấy truyện: chạy ngay trên trang truyện đang mở, chỉ đọc những chương mà chính bạn xem được.
(() => {
  const ID = 'menh-do-lay-truyen'; document.getElementById(ID)?.remove();
  const KHUNG = '#chapter-c,.chapter-c,#chapter-content,.chapter-content,#chapter-content-render,.box-chap:not(.hidden),.content-hienthi,#noi-dung,.noi-dung,.truyen-content,.reading-content,.chapter-body,#bookContentBody,#vungdoc,.entry-content,article .content,#content,article';
  const BO = 'script,style,noscript,iframe,ins,button,form,select,nav,header,footer,svg,img,video,[hidden],[aria-hidden=true],[style*="display:none"],[style*="display: none"],[class*=ads],[id*=ads],[class*=quangcao],[class*=comment],[class*=breadcrumb],[class*=chapter-nav],[class*=btn]';
  const CH = /(chương|chuong|chapter|hồi|tiết|chap)\s*[.:\-]?\s*\d+/i, SAU = /^[\s«»<>→›❯]*((chương|chap(ter)?|trang)?\s*(sau|tiếp theo|tiếp|kế tiếp|kế)|next( chapter)?)[\s«»<>→›❯]*$/i;
  const gon = s => (s || '').replace(/[ \t\u00a0\u200b\ufeff]+/g, ' ').trim();
  const abs = (h, u) => { try { const r = new URL(h, u); r.hash = ''; return r.origin === location.origin && /^http/.test(r.protocol) ? r.href : ''; } catch { return ''; } };
  const nghi = ms => new Promise(r => setTimeout(r, ms));

  function chu(el) { // lấy chữ, giữ ngắt đoạn
    const c = el.cloneNode(true); c.querySelectorAll(BO).forEach(x => x.remove());
    c.querySelectorAll('br').forEach(x => x.replaceWith('\n')); c.querySelectorAll('p,div,h1,h2,h3,h4,li,blockquote').forEach(x => { x.before('\n'); x.after('\n'); });
    return c.textContent.split('\n').map(gon).filter(Boolean);
  }
  function noiDung(doc) {
    let best = null, n = 0;
    for (const e of doc.querySelectorAll(KHUNG)) { const k = chu(e).join('\n').length; if (k > 400 && (!best || (k < n && best.contains(e) && k > n * .6))) { best = e; n = k; } }
    if (!best) for (const e of doc.querySelectorAll('div,section,article,main,td')) { // dự phòng: khối chứa nhiều chữ trực tiếp nhất
      let k = 0; for (const c of e.childNodes) k += c.nodeType === 3 ? gon(c.data).length : /^(P|BR|SPAN|EM|I|B|STRONG)$/.test(c.nodeName) ? gon(c.textContent).length : 0;
      if (k > n) { n = k; best = e; }
    }
    return best ? chu(best) : [];
  }
  function tenChuong(doc, i) {
    for (const e of [...doc.querySelectorAll('.chapter-title,.chapter-text,.chuong_ten,.current-chapter,h1,h2,h3,h4'), ...doc.querySelectorAll('title')]) { const s = gon(e.textContent).split('\n')[0]; if (CH.test(s) && s.length < 160) { const k = s.search(CH); return s.slice(k).split(/\s[|–]\s/)[0]; } }
    return 'Chương ' + i;
  }
  const tenTruyen = () => gon(document.querySelector('.truyen-title,.book-title,a.truyen-title,h3.title,h1')?.textContent || document.title).replace(CH, '').replace(/^[\s\-–|:]+|[\s\-–|:]+$/g, '').slice(0, 120) || gon(document.title);
  function tiep(doc, u) {
    const e = doc.querySelector('a[rel=next],#next_chap,a.next-chap,a.next_chap,a.btn-next,a.next-chapter,link[rel=next]'); let h = e && abs(e.getAttribute('href'), u);
    if (!h) for (const a of doc.querySelectorAll('a[href]')) { const s = gon(a.textContent) || gon(a.title); if (s.length < 30 && SAU.test(s)) { h = abs(a.getAttribute('href'), u); if (h) break; } }
    return h && h !== u ? h : '';
  }
  async function tai(u) {
    const r = await fetch(u, { credentials: 'same-origin' }); if (!r.ok) throw { s: r.status };
    const b = await r.arrayBuffer(), dau = new TextDecoder('latin1').decode(b.slice(0, 2048)), cs = /charset=["']?([\w-]+)/i.exec(r.headers.get('content-type') || '') || /charset=["']?([\w-]+)/i.exec(dau);
    let t; try { t = new TextDecoder(cs ? cs[1] : 'utf-8').decode(b); } catch { t = new TextDecoder().decode(b); }
    return new DOMParser().parseFromString(t, 'text/html');
  }

  const day = []; { const co = new Set(); for (const a of document.querySelectorAll('a[href]')) { const s = gon(a.textContent) || gon(a.title), u = abs(a.getAttribute('href'), location.href); if (u && CH.test(s + ' ' + decodeURI(u).replace(/[-_]/g, ' ')) && !co.has(u) && !SAU.test(s)) { co.add(u); day.push({ u, s, n: +(/(\d+)/.exec((CH.exec(s) || CH.exec(u.replace(/[-_]/g, ' ')) || [''])[0]) || [0, 0])[1] }); } } day.sort((a, b) => a.n - b.n); }
  const dang = noiDung(document).join('').length > 1200 && !!tiep(document, location.href);

  const host = document.createElement('div'); host.id = ID; const R = host.attachShadow({ mode: 'open' }); document.documentElement.append(host);
  R.innerHTML = `<style>:host{all:initial}section{position:fixed;z-index:2147483647;right:12px;bottom:12px;width:min(360px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;box-sizing:border-box;background:#0f4450;color:#fff;font:15px/1.45 system-ui,sans-serif;border-radius:14px;padding:16px;box-shadow:0 12px 40px #0008}*{box-sizing:border-box}h2{font-size:18px;margin:0 32px 10px 0}label{display:block;margin:8px 0;font-size:14px}input,select{width:100%;font:16px system-ui;padding:8px 10px;border:0;border-radius:8px;background:#fff;color:#0b2530;margin-top:3px}.r{display:flex;gap:8px}.r>*{flex:1}button{font:600 15px system-ui;min-height:44px;border:0;border-radius:8px;background:#d9401f;color:#fff;padding:0 12px;cursor:pointer}button.k{background:#23707a}button:disabled{opacity:.45}#x{position:absolute;right:8px;top:8px;background:none;width:40px;min-height:40px;font-size:20px;padding:0}progress{width:100%;height:10px;accent-color:#ffb08f}p{margin:8px 0;font-size:14px}#err{color:#ffd0c0}</style><section><button id="x" aria-label="Đóng">×</button><h2>Lấy truyện</h2><label>Tên truyện<input id="t"></label><label>Cách lấy<select id="m"></select></label><div class="r"><label>Lấy tối đa (chương)<input id="n" type="number" min="1" max="5000" value="100"></label><label>Nghỉ giữa chương (giây)<input id="d" type="number" min="0.8" step="0.1" value="1.5"></label></div><div class="r"><button id="go">Bắt đầu</button><button id="st" class="k" disabled>Dừng</button></div><progress id="p" max="1" value="0"></progress><p id="s">Sẵn sàng.</p><p id="err"></p><div class="r"><button id="tx" class="k" disabled>Tải TXT</button><button id="ep" class="k" disabled>Tải EPUB</button><button id="cp" class="k" disabled>Chép chữ</button></div></section>`;
  const $ = i => R.getElementById(i); let chay = false; const kq = []; let ke = '', vt = 0;
  $('t').value = tenTruyen();
  const op = (v, s) => { const o = document.createElement('option'); o.value = v; o.textContent = s; $('m').append(o); };
  if (dang) op('tiep', 'Từ chương này, bấm “tiếp” lần lượt'); if (day.length > 2) op('ml', `Theo ${day.length} đường dẫn chương trên trang này`);
  if (!$('m').options.length) { op('', 'Không thấy chương nào trên trang này'); $('go').disabled = true; $('s').textContent = 'Hãy mở chương đầu tiên hoặc trang mục lục rồi bấm lại.'; }
  $('x').onclick = () => { chay = false; host.remove(); };
  $('st').onclick = () => { chay = false; $('s').textContent = 'Đang dừng…'; };
  $('m').onchange = () => { ke = ''; vt = 0; };
  const nhan = (doc, url) => {
    let d = noiDung(doc); const t = tenChuong(doc, kq.length + 1);
    while (d.length && (d[0] === t || (CH.test(d[0]) && d[0].length < 160))) d.shift();
    const x = d.join('\n\n'); if (x.length < 200) return false;
    if (kq.some(k => k.u === url || k.x === x)) return null;
    kq.push({ t, x, u: url }); return true;
  };
  $('go').onclick = async () => {
    chay = true; $('go').disabled = true; $('st').disabled = false; $('m').disabled = true; $('err').textContent = '';
    const max = Math.max(1, +$('n').value || 100), ml = $('m').value === 'ml'; let lay = 0, hong = 0, xong = false;
    if (!ke) ke = ml ? day[0].u : location.href;
    try {
      while (chay && lay < max) {
        const u = ke; if (!u) { xong = true; break; }
        const doc = u === location.href.split('#')[0] || u === location.href ? document : await tai(u), ok = nhan(doc, u);
        if (ok) { lay++; hong = 0; } else if (ok === false) { hong++; $('err').textContent = 'Có chương trống hoặc bị khóa, đã bỏ qua: ' + tenChuong(doc, '?'); if (hong >= 3) { $('err').textContent = 'Dừng lại: 3 chương liền không đọc được. Có thể chương bị khóa, cần đăng nhập, hoặc trang hiện chữ bằng cách riêng.'; break; } } else if (!ml) { xong = true; break; }
        ke = ml ? (day[++vt] || {}).u || '' : tiep(doc, u);
        $('p').value = ml ? vt / Math.min(day.length, max) : lay / max; $('s').textContent = `Đã lấy ${kq.length} chương · ${kq.length ? kq[kq.length - 1].t.slice(0, 50) : ''}`;
        if (ke && lay < max) await nghi(Math.max(.8, +$('d').value || 1.5) * 1000);
      }
    } catch (e) { $('err').textContent = e && e.s ? `Trang trả về lỗi ${e.s}. Chờ ít phút rồi bấm “Lấy tiếp”.` : 'Mất kết nối tới trang. Bấm “Lấy tiếp” để thử lại.'; }
    if (!ke) xong = true; chay = false; $('st').disabled = true; $('go').disabled = xong; $('go').textContent = xong ? 'Đã hết chương' : 'Lấy tiếp';
    $('s').textContent = `${xong ? 'Xong' : 'Tạm dừng'}: ${kq.length} chương, khoảng ${Math.round(kq.reduce((a, k) => a + k.x.length, 0) / 1000)} nghìn chữ cái.`;
    for (const i of ['tx', 'ep', 'cp']) $(i).disabled = !kq.length;
  };
  const luu = (b, ten) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = ten; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  $('tx').onclick = () => luu(new Blob(['\ufeff' + DongSach.txt($('t').value, kq)], { type: 'text/plain' }), DongSach.ten($('t').value) + '.txt');
  $('ep').onclick = () => luu(DongSach.epub($('t').value, kq), DongSach.ten($('t').value) + '.epub');
  $('cp').onclick = async () => { try { await navigator.clipboard.writeText(DongSach.txt($('t').value, kq)); $('s').textContent = 'Đã chép. Mở game, chọn “Dán chữ” rồi dán vào.'; } catch { $('err').textContent = 'Trình duyệt không cho chép, hãy dùng Tải TXT.'; } };
})();
