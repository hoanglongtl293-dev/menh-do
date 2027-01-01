// Tranh: chọn giữa tranh AI, ảnh người chơi tự tải lên và hình 3D dựng sẵn. Mọi tranh AI đều kèm lời dặn phong cách.
window.Pic = (() => {
  const STYLES = {
    cg: { n: '3D tiên hiệp lung linh (mặc định)', s: 'High-end 3D CG character render in the style of a premium Chinese xianxia donghua or fantasy game key art. Flawless porcelain skin with subtle subsurface glow, refined delicate face, large clear eyes, glossy individually rendered hair strands flowing in the wind. Intricate metallic and crystal hair ornaments, layered translucent silk with shimmering embroidery and fine glitter. Dark, near-black background; cinematic rim light; luminous accents, floating particles and elegant splashes of water or energy swirling around the character, colored to match the character\'s own palette. Ethereal, dreamy, high contrast, extremely detailed, movie-poster quality.' },
    bia: { n: 'Tranh vẽ bìa truyện (kiểu “CÁM”)', s: 'Semi-realistic digital painting in the style of a premium Chinese web-novel cover. Beautiful refined face with realistic proportions and soft porcelain skin, calm expressive eyes, finely rendered individual hair strands, rich fabric folds with subtle embroidered patterns, delicate metal and gemstone accessories. Soft diffused frontal light, painterly brushwork, muted beige and ink-wash textured background with one strong accent color, melancholic elegant mood.' },
    anime: { n: 'Anime', s: 'Polished modern anime key visual, clean line art, soft cel shading, detailed eyes, luminous background.' },
    thuymac: { n: 'Thủy mặc', s: 'Traditional Chinese ink-wash painting on rice paper, expressive brush strokes, sparse mineral color accents, generous empty space.' },
    that: { n: 'Như phim cổ trang', s: 'Photorealistic still from a big-budget costume drama, natural skin texture, shallow depth of field, cinematic color grading.' },
    rieng: { n: 'Tự tả phong cách', s: '' },
  };
  const RULES = 'Absolutely no text, letters, captions, logos, watermarks or borders. Anatomically correct hands. Every character is fully clothed and tasteful. Original characters only; do not depict any real person.';
  const cfg = () => { const c = AI.cfg.style ||= { k: 'cg', own: '', v: 2 }; if (c.v !== 2) { c.v = 2; if (c.k === 'bia' || !STYLES[c.k]) c.k = 'cg'; } return c; }; // v2: kiểu mặc định đổi từ tranh vẽ sang 3D
  const style = () => { const c = cfg(); return (c.k === 'rieng' && c.own.trim()) ? c.own.trim() : (STYLES[c.k]?.s || STYLES.cg.s); };
  const EN = { nam: 'man', 'nữ': 'woman', 'thiếu niên': 'about 17', 'thanh niên': 'in their twenties', 'trung niên': 'middle-aged', 'lão niên': 'elderly' };
  const fromLook = l => `${EN[l.gender] || 'person'}, ${EN[l.age] || 'in their twenties'}; details in Vietnamese: tóc ${l.hair}, ${l.fringe}, màu tóc ${l.hairColor}; mắt ${l.eyes} màu ${l.eyeColor}; y phục ${l.outfit} màu ${l.color}, viền ${l.trim}${l.extras?.length ? '; phụ kiện ' + l.extras.join(', ') : ''}${l.body && l.body !== 'người' ? '; thân ' + l.body + ' màu ' + l.tail : ''}${l.weapon && l.weapon !== 'không' ? '; cầm ' + l.weapon : ''}`;
  const who = p => p.art || fromLook(p.look);
  const world = w => w ? `Setting: the world of a ${w.genre || ''} story, ${w.era || 'cổ trang'}.` : '';
  const portraitPrompt = (p, w) => `${style()}\n\nHalf-body portrait of one single character, facing the viewer, face clearly visible and in the upper half of the frame.\nCharacter: ${who(p)}.\n${p.desc ? `Player's own description, in Vietnamese, takes priority: ${p.desc}\n` : ''}${world(w)}\n${RULES}`;
  const shotPrompt = (s, ppl, w, nref) => `${style()}\n\nIllustration for a scene in a novel. ${s.art || ''}\nAction (Vietnamese): ${s.cap || ''}. ${ppl.map((p, i) => `Character ${i + 1}${i < nref ? ` (must keep exactly the same face, hair and outfit as reference image ${i + 1})` : ''}: ${who(p)}; pose: ${p.pose || ''}; expression: ${p.mood || ''}.`).join(' ')}\nPlace: ${s.place || ''}, ${s.time || ''}, ${s.weather || ''}. Framing: ${s.cam || 'toàn thân'}. Effect: ${s.fx || 'không'}.\n${world(w)}\nDynamic composition, widescreen.\n${RULES}`;

  // ---- kho ảnh
  const urls = new Map(), K = k => 'img/' + k, subs = new Set();
  async function get(k) { if (urls.has(k)) return urls.get(k); const r = await Store.kv.get(K(k)).catch(() => null); if (!r) return null; const o = { url: URL.createObjectURL(r.b), by: r.by, b: r.b }; urls.set(k, o); return o; }
  async function put(k, b, by) { const o = urls.get(k); if (o) setTimeout(() => URL.revokeObjectURL(o.url), 5000); urls.delete(k); try { await Store.kv.set(K(k), { b, by }); } catch { urls.set(k, { url: URL.createObjectURL(b), by, b }); } for (const f of subs) f(k); return get(k); }
  async function drop(k) { urls.delete(k); await Store.kv.del(K(k)).catch(() => { }); for (const f of subs) f(k); }
  const pk = (owner, name) => `p/${owner}/${name}`, going = new Map();
  const once = (k, f) => { if (!going.has(k)) going.set(k, f().finally(() => going.delete(k))); return going.get(k); };
  const paintPortrait = (owner, p, w, signal) => once(pk(owner, p.name), async () => put(pk(owner, p.name), await AI.image({ prompt: portraitPrompt(p, w), refs: [], tall: true }, signal), 'ai'));
  const upload = async (k, file) => { if (!/^image\//.test(file.type)) throw new Error('Hãy chọn một tệp ảnh.'); return put(k, await AI.shrink(file), 'own'); };
  // người: [{name, owner, look, art, pose, mood}]
  const paintShot = (k, s, ppl, w, signal) => once(k, async () => {
    const refs = []; for (const p of ppl) { let r = await get(pk(p.owner, p.name)); if (!r) r = await paintPortrait(p.owner, p, w, signal); if (r) refs.push(r.b); }
    return put(k, await AI.image({ prompt: shotPrompt(s, ppl, w, refs.length), refs, tall: false }, signal), 'ai');
  });
  const shot3d = (k, s, ppl) => once(k + '#3', async () => { const c = k + '#3', o = await get(c); return o || put(c, await Studio.still({ ...s, seed: k, who: ppl.slice(0, 2) }, 1120, 630), '3d'); });
  return { STYLES, cfg, style, portraitPrompt, shotPrompt, get, put, drop, pk, paintPortrait, paintShot, shot3d, upload, subs };
})();
