// Lớp gọi AI. Viết truyện và vẽ tranh là hai nhà cung cấp độc lập, mỗi bên một khóa và một model.
// Khóa chỉ nằm trong trình duyệt này và chỉ được gửi tới đúng nhà cung cấp đã chọn.
window.AI = (() => {
  const HOSTED = !!window.claude?.use; // đang chạy trong claude.ai: dùng tài khoản Claude, không gọi ra ngoài được
  const TEXT = {
    anthropic: { n: 'Claude (Anthropic)', key: 'https://platform.claude.com/settings/keys', model: 'claude-opus-5-6', list: ['claude-opus-5-6', 'claude-sonnet-5-6', 'claude-fable-5-2', 'claude-haiku-5-5'], tip: 'Nên dùng. Nhóm Claude đang đứng đầu bảng viết truyện dài. Opus là mức cân bằng, Sonnet rẻ bằng nửa, Fable mạnh nhất và đắt gấp đôi Opus.' },
    gemini: { n: 'Gemini (Google)', key: 'https://aistudio.google.com/apikey', model: 'gemini-4-hydrogen', list: ['gemini-4-hydrogen'], tip: 'Có thể dùng chung một khóa với phần vẽ. Bấm “Tải danh sách” để chọn model mới nhất.' },
    openai: { n: 'GPT (OpenAI)', key: 'https://platform.openai.com/api-keys', base: 'https://api.openai.com/v1', model: '', list: [], tip: 'Bấm “Tải danh sách” rồi chọn model GPT.' },
    pollinations: { n: 'Pollinations (nhiều model, một khóa)', key: 'https://enter.pollinations.ai/keys', base: 'https://gen.pollinations.ai/v1', model: '', list: [], tip: 'Một khóa dùng được cho cả truyện lẫn tranh. Hãy đặt giới hạn chi tiêu cho khóa này.' },
    custom: { n: 'Khác (chuẩn OpenAI)', own: 1, model: '', list: [], tip: 'Dùng cho OpenRouter hoặc máy chủ riêng. Điền địa chỉ gốc, ví dụ https://openrouter.ai/api/v1' },
  };
  const IMAGE = {
    none: { n: 'Không dùng AI vẽ (hình 3D có sẵn)', tip: 'Miễn phí, không cần khóa. Hình dạng búp bê 3D, không đẹp như tranh bìa.' },
    pollinations: { n: 'Pollinations (Seedream, Nano Banana, GPT Image…)', key: 'https://enter.pollinations.ai/keys', base: 'https://gen.pollinations.ai/v1', model: 'bytedance-seed/seedream-5-5', list: ['bytedance-seed/seedream-5-5', 'bytedance/seedream-5.0-pro', 'bytedance/seedream-5.0-flash', 'google/gemini-nano-banana-3', 'google/gemini-nano-banana-2.1', 'openai/gpt-image-2.6-sunburst', 'qwen/qwen-image-3', 'black-forest-labs/flux.1-schnell'], tip: 'Nên dùng. Seedream 5.5 khoảng 0,02 USD một tranh, giữ được mặt nhân vật. Đổi model thoải mái mà không cần khóa khác.' },
    gemini: { n: 'Nano Banana (Google Gemini)', key: 'https://aistudio.google.com/apikey', model: 'gemini-nano-banana-3', list: ['gemini-nano-banana-3', 'gemini-nano-banana-2.1', 'gemini-3.1-flash-lite-image'], tip: 'Giữ mặt nhân vật rất tốt. Google yêu cầu bật thanh toán mới tạo được tranh.' },
    openai: { n: 'GPT Image (OpenAI)', key: 'https://platform.openai.com/api-keys', base: 'https://api.openai.com/v1', model: 'gpt-image-2.6-sunburst', list: ['gpt-image-2.6-sunburst', 'gpt-image-2.6-flare'], tip: 'Hiểu cảnh phức tạp tốt nhất.' },
    custom: { n: 'Khác (chuẩn OpenAI)', own: 1, model: '', list: [], tip: 'Máy chủ có đường dẫn /images/generations.' },
  };
  const def = { text: { p: 'anthropic', k: {}, m: {}, base: '' }, image: { p: 'none', k: {}, m: {}, base: '' }, per: 1 };
  let cfg = structuredClone(def); try { const c = JSON.parse(localStorage.getItem('menh-do-ai') || 'null'); if (c) cfg = { text: { ...def.text, ...c.text }, image: { ...def.image, ...c.image }, per: c.per ?? 1, style: c.style }; } catch { /* dùng mặc định */ }
  const save = () => { try { localStorage.setItem('menh-do-ai', JSON.stringify(cfg)); return true; } catch { return false; } };
  const cur = kind => { const c = cfg[kind], P = (kind === 'text' ? TEXT : IMAGE)[c.p] || {}, other = cfg[kind === 'text' ? 'image' : 'text']; return { p: c.p, P, key: (c.k[c.p] || (c.p !== 'custom' && other.k[c.p]) || '').trim(), model: (c.m[c.p] || P.model || '').trim(), base: (P.own ? c.base : P.base || '').trim().replace(/\/+$/, '') }; };
  const hasText = () => HOSTED || (() => { const c = cur('text'); return !!(c.model && (c.key || c.P.own && c.base)); })();
  const hasImage = () => !HOSTED && cfg.image.p !== 'none' && (() => { const c = cur('image'); return !!(c.model && (c.key || c.P.own && c.base)); })();

  class Loi extends Error { constructor(m, code) { super(m); this.code = code; } }
  const why = (st, body, who) => { const m = String(body?.error?.message || body?.error || body?.message || '').slice(0, 300); return new Loi((st === 401 || st === 403 ? `${who} không nhận khóa này. Kiểm tra lại khóa trong Cài đặt.` : st === 402 ? `Tài khoản ${who} đã hết tiền.` : st === 404 ? `${who} không có model này. Hãy chọn model khác trong Cài đặt.` : st === 429 ? `${who} báo đã chạm giới hạn lượt dùng hoặc hết hạn mức. Chờ một lát rồi thử lại.` : st >= 500 ? `${who} đang quá tải. Chờ một lát rồi thử lại.` : `${who} từ chối yêu cầu (mã ${st}).`) + (m ? ` Chi tiết: ${m}` : ''), st); };
  async function call(url, o, who) {
    let r; try { r = await fetch(url, o); } catch (e) { if (e.name === 'AbortError') throw e; throw new Loi(`Không kết nối được tới ${who}. Kiểm tra mạng, hoặc dịch vụ này không cho gọi thẳng từ trình duyệt.`, 'net'); }
    if (!r.ok) { let b = null; try { b = await r.json(); } catch { /* không phải JSON */ } throw why(r.status, Array.isArray(b) ? b[0] : b, who); } return r;
  }
  async function sse(r, f) { const rd = r.body.pipeThrough(new TextDecoderStream()).getReader(); let b = ''; for (; ;) { const { value, done } = await rd.read(); b += value || ''; const L = b.split(/\r?\n/); b = done ? '' : L.pop(); for (const l of L) if (l.startsWith('data:')) { const s = l.slice(5).trim(); if (!s || s === '[DONE]') continue; let d; try { d = JSON.parse(s); } catch { continue; } f(d); } if (done) return; } }
  const J = { 'content-type': 'application/json' };

  const say = {
    async anthropic(c, prompt, on, signal) {
      const i = prompt.indexOf('\nNHÂN VẬT CHÍNH\n'), content = i > 0 ? [{ type: 'text', text: prompt.slice(0, i), cache_control: { type: 'ephemeral' } }, { type: 'text', text: prompt.slice(i) }] : prompt, haiku = /haiku/.test(c.model);
      const r = await call('https://api.anthropic.com/v1/messages', { method: 'POST', signal, headers: { ...J, 'x-api-key': c.key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true', ...(haiku ? {} : { 'anthropic-beta': 'server-side-fallback-2026-07-01' }) }, body: JSON.stringify({ model: c.model, max_tokens: 32000, stream: true, output_config: { effort: 'medium' }, ...(haiku ? {} : { fallbacks: 'default' }), messages: [{ role: 'user', content }] }) }, 'Claude');
      let stop = ''; await sse(r, d => { if (d.type === 'content_block_delta' && d.delta?.type === 'text_delta') on(d.delta.text); else if (d.type === 'message_delta') stop = d.delta?.stop_reason || stop; else if (d.type === 'error') throw why(d.error?.type === 'overloaded_error' ? 529 : 500, d, 'Claude'); });
      if (stop === 'refusal') throw new Loi('Claude từ chối viết cảnh này. Hãy đổi hành động rồi thử lại.', 'refusal'); return stop === 'max_tokens';
    },
    async gemini(c, prompt, on, signal) {
      const r = await call('https://generativelanguage.googleapis.com/v1beta/interactions?alt=sse', { method: 'POST', signal, headers: { ...J, 'x-goog-api-key': c.key }, body: JSON.stringify({ model: c.model, input: prompt, stream: true, store: false }) }, 'Gemini');
      await sse(r, d => { if (d.event_type === 'step.delta' && d.delta?.type === 'text') on(d.delta.text); else if (d.event_type === 'error' || d.error) throw why(d.error?.code || 500, d, 'Gemini'); });
    },
    async openai(c, prompt, on, signal) {
      const r = await call(c.base + '/chat/completions', { method: 'POST', signal, headers: { ...J, ...(c.key ? { authorization: 'Bearer ' + c.key } : {}) }, body: JSON.stringify({ model: c.model, stream: true, messages: [{ role: 'user', content: prompt }] }) }, c.P.n);
      let stop = ''; await sse(r, d => { if (d.error) throw why(d.error.code || 500, d, c.P.n); const x = d.choices?.[0]; if (x?.delta?.content) on(x.delta.content); stop = x?.finish_reason || stop; }); return stop === 'length';
    },
  };
  say.pollinations = say.custom = say.openai;
  let sample; const asked = () => sample ??= window.claude.use('sample');
  async function text(prompt, { onText, signal } = {}) {
    if (HOSTED) {
      const s = await asked(); if (!s) throw new Loi('Chế độ xem này không gọi được Claude. Hãy đăng nhập claude.ai rồi mở lại trang.', 'none');
      try { const r = await s(prompt, { signal, cache: false, ...(onText ? { onText: x => onText(x.text) } : {}) }); return r.text; } catch (e) { if (signal?.aborted) throw Object.assign(new Error('dừng'), { name: 'AbortError' }); throw new Loi(e?.code === 'not_granted' ? 'Bạn chưa cho phép trang này dùng Claude. Bấm thử lại rồi chọn đồng ý.' : e?.code === 'rate_limited' ? 'Tài khoản Claude của bạn đã chạm giới hạn lượt dùng. Chờ một lát rồi thử lại.' : 'Claude chưa trả lời được: ' + (e?.message || e?.code || 'không rõ lỗi'), e?.code); }
    }
    const c = cur('text'); if (!hasText()) throw new Loi('Chưa có khóa API viết truyện. Mở Cài đặt để nhập.', 'nokey');
    let t = ''; await say[c.p](c, prompt, d => { t += d; onText?.(t); }, signal); if (!t.trim()) throw new Loi('AI trả về nội dung trống. Hãy thử lại hoặc đổi model.', 'empty'); return t;
  }
  const pick = t => { const a = t.indexOf('{'), b = t.lastIndexOf('}'), s = t.slice(a, b + 1); if (a < 0) return null; try { return JSON.parse(s); } catch { try { return JSON.parse(s.replace(/,\s*([}\]])/g, '$1').replace(/:\s*\+(\d)/g, ':$1')); } catch { return null; } } };
  async function json(prompt, o) { for (let i = 0; i < 2; i++) { const v = pick(await text(prompt, o)); if (v) return v; } throw new Loi('AI trả lời sai định dạng hai lần liền. Hãy thử lại, hoặc đổi sang model mạnh hơn.', 'json'); }

  // ---- tranh
  const b64 = b => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = () => no(f.error); f.readAsDataURL(b); });
  const blob = (s, t = 'image/png') => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Blob([u], { type: t }); };
  async function shrink(b, max = 1280, q = .88) { try { const i = await createImageBitmap(b), k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return await new Promise(r => c.toBlob(x => r(x || b), 'image/jpeg', q)); } catch { return b; } }
  const fromOpenAI = async j => { const d = j?.data?.[0]; if (d?.b64_json) return blob(d.b64_json); if (d?.url) return (await call(d.url, {}, 'Kho tranh')).blob(); throw new Loi('Dịch vụ không trả về tranh.', 'empty'); };
  const draw = {
    async gemini(c, { prompt, refs, tall }, signal) {
      const input = [{ type: 'text', text: prompt }]; for (const r of refs) input.push({ type: 'image', data: await b64(r), mime_type: r.type || 'image/jpeg' });
      const j = await (await call('https://generativelanguage.googleapis.com/v1beta/interactions', { method: 'POST', signal, headers: { ...J, 'x-goog-api-key': c.key }, body: JSON.stringify({ model: c.model, input, store: false, response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: tall ? '3:4' : '16:9', image_size: '1K' } }) }, 'Gemini')).json();
      const im = j.output_image?.data ? j.output_image : (j.steps || []).flatMap(s => s.content || []).find(x => x.type === 'image' && x.data); if (!im) throw new Loi('Gemini không vẽ cảnh này. Hãy đổi lời tả.', 'refusal'); return blob(im.data, im.mime_type || 'image/jpeg');
    },
    async openai(c, { prompt, refs, tall }, signal) {
      const size = tall ? '1024x1536' : '1536x1024', auth = c.key ? { authorization: 'Bearer ' + c.key } : {};
      if (refs.length) { const f = new FormData(); f.append('model', c.model); f.append('prompt', prompt); f.append('size', size); refs.forEach((r, i) => f.append(c.p === 'openai' ? 'image[]' : 'image', r, `ref${i}.jpg`)); return fromOpenAI(await (await call(c.base + '/images/edits', { method: 'POST', signal, headers: auth, body: f }, c.P.n)).json()); }
      return fromOpenAI(await (await call(c.base + '/images/generations', { method: 'POST', signal, headers: { ...J, ...auth }, body: JSON.stringify({ model: c.model, prompt, size, n: 1 }) }, c.P.n)).json());
    },
  };
  draw.pollinations = draw.custom = draw.openai;
  const NOREF = /flux\.1-schnell|z-image|dall-e/;
  let chain = Promise.resolve(); // vẽ lần lượt để khỏi chạm giới hạn
  function image(o, signal) { const c = cur('image'); if (!hasImage()) return Promise.reject(new Loi('Chưa có khóa API vẽ tranh. Mở Cài đặt để nhập.', 'nokey')); const run = async () => shrink(await draw[c.p](c, { ...o, refs: NOREF.test(c.model) ? [] : (o.refs || []).slice(0, 3) }, signal)); return chain = chain.catch(() => { }).then(run); }

  async function models(kind) {
    const c = cur(kind), img = kind === 'image', pic = /image|banana|seedream|flux|imagen/i; let L;
    if (c.p === 'anthropic') L = (await (await call('https://api.anthropic.com/v1/models?limit=100', { headers: { 'x-api-key': c.key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' } }, 'Claude')).json()).data.map(m => m.id);
    else if (c.p === 'gemini') L = (await (await call('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000', { headers: { 'x-goog-api-key': c.key } }, 'Gemini')).json()).models.map(m => m.name.replace('models/', '')).filter(n => pic.test(n) === img && !/embed|tts|live|audio|veo|aqa|robotics/.test(n));
    else if (c.p === 'pollinations') { const j = await (await call(img ? 'https://gen.pollinations.ai/image/models' : c.base + '/models', { headers: c.key ? { authorization: 'Bearer ' + c.key } : {} }, c.P.n)).json(); L = (Array.isArray(j) ? j : j.data || []).filter(m => !img || !m.output_modalities || m.output_modalities.includes('image')).map(m => typeof m === 'string' ? m : m.id || m.name); }
    else { L = (await (await call(c.base + '/models', { headers: c.key ? { authorization: 'Bearer ' + c.key } : {} }, c.P.n)).json()).data.map(m => m.id); if (c.p === 'openai') L = L.filter(n => img ? /image/.test(n) : /^(gpt|o\d|chatgpt)/.test(n) && !/image|audio|tts|realtime|transcribe|search/.test(n)); }
    return [...new Set(L.filter(Boolean))].sort();
  }
  return { HOSTED, TEXT, IMAGE, get cfg() { return cfg; }, save, cur, hasText, hasImage, text, json, pick, image, models, shrink };
})();
