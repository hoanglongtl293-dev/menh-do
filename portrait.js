// Bộ vẽ chân dung: nhận một bảng thông số (look) và trả về chuỗi SVG.
// Mọi giá trị đều được kiểm tra qua clean() nên dữ liệu AI trả về không thể chèn mã lạ.
window.Portrait = (() => {
  const OPT = {
    gender: ['nam', 'nữ'],
    age: ['thiếu niên', 'thanh niên', 'trung niên', 'lão niên'],
    hair: ['dài xõa', 'búi cao', 'đuôi ngựa', 'ngắn gọn', 'ngắn rối', 'bob', 'hai bím', 'búi đôi', 'xoăn dài', 'trọc'],
    fringe: ['mái thưa', 'mái bằng', 'rẽ giữa', 'rẽ lệch', 'vuốt ngược'],
    eyes: ['tròn', 'phượng', 'sắc', 'hiền'],
    outfit: ['đạo bào', 'hán phục nữ', 'áo vải', 'giáp trụ', 'hoàng bào', 'áo choàng trùm', 'vest', 'đồng phục', 'áo khoác', 'áo dài', 'chiến phục hiện đại', 'đầm dạ hội'],
    body: ['người', 'đuôi rắn', 'cánh chim', 'cánh rồng', 'đuôi cáo'],
    weapon: ['không', 'kiếm', 'đao', 'thương', 'cung', 'quạt', 'trượng', 'sách', 'ngọc'],
    extras: ['trâm cài', 'mũ miện', 'khăn che mặt', 'bịt mắt', 'kính', 'khuyên tai', 'sừng', 'tai thú', 'sẹo', 'ấn trán', 'ria mép', 'râu dài', 'kiếm sau lưng', 'khăn choàng', 'hoa cài', 'tai nhọn'],
  };
  const MOOD = {
    'bình thản': { b: 0, by: 0, o: 1, m: 'M-13,0 Q0,4 13,0' },
    'vui': { b: -3, by: -3, o: .82, m: 'M-17,-3 Q0,13 17,-3 Q0,3 -17,-3Z', fill: 1 },
    'buồn': { b: -13, by: -1, o: .8, m: 'M-12,3 Q0,-4 12,3' },
    'giận': { b: 15, by: 4, o: .86, m: 'M-14,2 Q0,-5 14,2 Q0,1 -14,2Z', fill: 1 },
    'lo': { b: -10, by: -3, o: 1.05, m: 'M-9,1 Q-3,-3 2,1 T11,0' },
    'lạnh lùng': { b: 7, by: 3, o: .74, m: 'M-12,1 L12,0' },
    'đau': { b: -14, by: 2, o: .5, m: 'M-13,2 Q0,-7 13,2 Q0,7 -13,2Z', fill: 1 },
    'quyết tâm': { b: 11, by: 2, o: .92, m: 'M-12,0 Q2,1 13,-3' },
    'kinh ngạc': { b: -4, by: -9, o: 1.2, m: 'M-6,0 Q0,-9 6,0 Q0,11 -6,0Z', fill: 1 },
  };
  const hex = (v, d) => /^#[0-9a-f]{6}$/i.test(v || '') ? v : d;
  const pick = (v, list, d) => list.includes(v) ? v : d;
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  const dk = (c, t = .3) => mix(c, '#140c22', t), lt = (c, t = .3) => mix(c, '#fff6e6', t);

  function clean(l = {}) {
    l = l && typeof l === 'object' ? l : {};
    const g = pick(l.gender, OPT.gender, 'nam');
    return {
      gender: g, age: pick(l.age, OPT.age, 'thanh niên'),
      skin: hex(l.skin, '#f3d3bb'), hair: pick(l.hair, OPT.hair, g === 'nữ' ? 'dài xõa' : 'búi cao'),
      fringe: pick(l.fringe, OPT.fringe, 'rẽ lệch'), hairColor: hex(l.hairColor, '#23202e'),
      eyes: pick(l.eyes, OPT.eyes, g === 'nữ' ? 'tròn' : 'sắc'), eyeColor: hex(l.eyeColor, '#4a342c'),
      outfit: pick(l.outfit, OPT.outfit, 'đạo bào'), color: hex(l.color, '#2e6170'), trim: hex(l.trim, '#e9dfc8'),
      extras: Array.isArray(l.extras) ? [...new Set(l.extras.filter(x => OPT.extras.includes(x)))].slice(0, 5) : [],
      aura: hex(l.aura, ''), body: pick(l.body, OPT.body, 'người'), weapon: pick(l.weapon, OPT.weapon, 'không'), tail: hex(l.tail, '#7b4fb0'), rainbow: l.rainbow === true,
    };
  }

  // lọn tóc nhọn từ (x,y) tới (tx,ty), rộng w ở gốc, cong c
  const lock = (x, y, tx, ty, w, c = 0) => {
    const mx = (x + tx) / 2 + c, my = (y + ty) / 2;
    return `M${x - w / 2},${y} Q${mx - w / 2},${my} ${tx},${ty} Q${mx + w / 2},${my} ${x + w / 2},${y}Z`;
  };

  let uid = 0;
  function svg(raw, mood = 'bình thản', o = {}) {
    const L = clean(raw), M = MOOD[mood] || MOOD['bình thản'], F = L.gender === 'nữ', id = 'p' + (++uid);
    const old = L.age === 'lão niên', mid = L.age === 'trung niên', kid = L.age === 'thiếu niên';
    const has = x => L.extras.includes(x);
    const S = L.skin, Ss = mix(S, '#b4574f', .28), Sd = mix(S, '#8a3c44', .42);
    const H = L.hairColor, Hs = dk(H, .42), Hl = lt(H, .24), C = L.color, Cs = dk(C, .36), Cl = lt(C, .2), T = L.trim, Ts = dk(T, .28);
    const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
    const ln = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
    const jaw = F || kid
      ? 'M133,172 C131,112 269,112 267,172 C269,206 262,232 241,256 C226,273 212,284 200,284 C188,284 174,273 159,256 C138,232 131,206 133,172Z'
      : 'M131,172 C129,110 271,110 269,172 C271,206 268,230 254,254 C238,275 216,291 200,291 C184,291 162,275 146,254 C132,230 129,206 131,172Z';
    const chin = F || kid ? 284 : 291;
    const sw = F ? 112 : kid ? 118 : 146; // nửa vai
    const nk = F ? 24 : kid ? 24 : 33;
    let b = '', defs = '';

    // ---- hào quang
    if (L.aura) {
      defs += `<radialGradient id="${id}a"><stop offset="0" stop-color="${L.aura}" stop-opacity=".75"/><stop offset=".55" stop-color="${L.aura}" stop-opacity=".28"/><stop offset="1" stop-color="${L.aura}" stop-opacity="0"/></radialGradient>`;
      b += `<ellipse cx="200" cy="225" rx="215" ry="235" fill="url(#${id}a)"/>`;
      for (let i = 0; i < 9; i++) { const a = i * .7 + .3, r = 150 + (i * 37) % 50; b += `<circle cx="${200 + Math.cos(a) * r}" cy="${215 - Math.abs(Math.sin(a)) * r}" r="${2 + i % 3}" fill="${lt(L.aura, .6)}"/>`; }
    }
    // ---- kiếm
    if (has('kiếm sau lưng')) b += `<g transform="rotate(38 200 300)"><rect x="191" y="40" width="18" height="70" rx="5" fill="#4b2b2b"/>${ln('M191,56H209M191,70H209M191,84H209', '#8d5a46', 3)}<path d="M168,108Q200,96 232,108L226,122Q200,114 174,122Z" fill="#d8b45a"/><rect x="189" y="118" width="22" height="330" fill="#2c3946"/><rect x="189" y="118" width="7" height="330" fill="#516678"/><circle cx="200" cy="38" r="9" fill="#d8b45a"/></g>`;

    // ---- tóc sau
    const style = L.hair;
    const wav = 'M124,160 C92,210 118,250 96,300 C84,340 112,368 98,430 C140,450 172,420 200,424 C228,420 260,450 302,430 C288,368 316,340 304,300 C282,250 308,210 276,160Z';
    const long = 'M126,150 C98,230 104,330 92,438 Q140,460 200,440 Q260,460 308,438 C296,330 302,230 274,150Z';
    const back = { 'dài xõa': long, 'xoăn dài': wav, 'bob': 'M124,150 C104,215 110,268 122,300 Q160,312 200,300 Q240,312 278,300 C290,268 296,215 276,150Z' }[style]
      || (style === 'búi cao' ? 'M130,160 C112,240 128,330 118,410 Q160,424 200,404 Q240,424 282,410 C272,330 288,240 270,160Z' : '');
    if (back) b += p(back, Hs) + ln(style === 'bob' ? 'M132,200Q120,250 132,292M268,200Q280,250 268,292' : 'M122,230Q112,320 114,416M140,250Q128,330 138,420M278,230Q288,320 286,416M260,250Q272,330 262,420', H, 7);
    if (style === 'đuôi ngựa') b += p('M214,86 C300,50 348,120 332,210 C326,262 340,300 318,352 C312,300 292,282 290,226 C288,160 262,122 214,112Z', H) + ln('M240,92C300,90 322,150 314,220C312,270 322,290 318,330', Hl, 4, 'opacity=".55"');
    if (style === 'hai bím') for (const s of [1, -1]) {
      b += `<g transform="translate(200 0) scale(${s} 1)">`;
      for (let i = 0; i < 6; i++) b += `<ellipse cx="${80 + (i % 2) * 5 + i * 1.5}" cy="${236 + i * 31}" rx="${21 - i * 1.3}" ry="20" fill="${i % 2 ? H : mix(H, Hs, .5)}"/>`;
      b += `<rect x="76" y="410" width="22" height="10" rx="4" fill="${C}"/>${p('M78,420Q72,446 88,462Q102,444 96,420Z', H)}</g>`;
    }
    if (style === 'búi đôi') for (const s of [1, -1]) b += `<g transform="translate(200 0) scale(${s} 1)"><circle cx="66" cy="96" r="35" fill="${H}"/>${ln('M46,92A22,22 0 0 1 84,80M52,110A20,20 0 0 0 90,98', Hl, 4, 'opacity=".5"')}${p('M34,116Q54,138 84,128L80,120Q56,126 40,110Z', C)}</g>`;
    if (style === 'búi cao') b += `<ellipse cx="200" cy="70" rx="33" ry="36" fill="${H}"/>${ln('M180,62Q198,36 220,58M182,84Q204,58 222,80', Hl, 4, 'opacity=".5"')}<path d="M168,92Q200,106 232,92L230,106Q200,120 170,106Z" fill="${T}"/>`;
    if (style === 'ngắn rối') b += p('M126,180 C96,130 130,70 200,72 C270,70 304,130 274,180 L292,214 L262,206 L256,238 L144,238 L138,206 L108,214Z', Hs);
    if (style === 'ngắn gọn') b += p('M128,186C112,110 150,84 200,84C250,84 288,110 272,186L262,214L138,214Z', Hs);
    if (has('tai thú')) for (const s of [1, -1]) b += `<g transform="translate(200 0) scale(${s} 1)">${p('M34,104C40,60 64,34 86,28C96,62 92,98 70,126Z', H)}${p('M50,100C54,72 68,54 80,48C84,72 80,94 68,112Z', '#e9a9a4')}</g>`;

    // ---- cổ & thân
    const before = b; b = '';
    const tn = kid ? 372 : F ? 366 : 360;
    b += p(`M${200 - nk},250 L${200 - nk - 2},330 Q${200 - nk - 20},348 ${200 - 70},${tn} L200,420 L${200 + 70},${tn} Q${200 + nk + 20},348 ${200 + nk + 2},330 L${200 + nk},250Z`, S);
    b += p(`M${200 - nk},262 Q200,${chin + 34} ${200 + nk},262 L${200 + nk + 1},312 Q206,${chin + 42} ${200 - nk},${chin + 2}Z`, Ss);
    const sh = `M${200 - sw},430 C${200 - sw + 4},378 ${200 - sw + 34},366 ${200 - 64},352 L${200 - nk - 4},334 L200,420 L${200 + nk + 4},334 L264,352 C${200 + sw - 34},366 ${200 + sw - 4},378 ${200 + sw},430 L${200 + sw + 16},564 L${200 - sw - 16},564Z`;
    defs += `<clipPath id="${id}b"><path d="${sh}"/></clipPath>`;
    const shade = `<g clip-path="url(#${id}b)">${p(`M${200 + sw - 46},340 Q${200 + sw - 62},440 ${200 + sw - 44},564 L420,564 L420,340Z`, Cs)}`;
    const cross = (c1, c2) => p('M168,334 L154,344 Q176,420 226,564 L252,564 Q206,430 182,350Z', c2) + p('M232,334 L247,344 Q222,412 130,564 L96,564 Q196,420 219,350Z', c1);
    const of = L.outfit;
    if (of === 'đạo bào' || of === 'hán phục nữ' || of === 'áo vải' || of === 'hoàng bào') {
      b += p(sh, C) + shade + ln(`M${200 - sw + 34},400Q${200 - sw + 44},460 ${200 - sw + 30},564M${200 + sw - 64},420Q250,470 262,564`, Cs, 4) + '</g>';
      b += p('M170,336L200,424L230,336L200,372Z', lt(T, .5)) + cross(T, Ts);
      if (of !== 'áo vải') b += ln('M238,352Q212,412 118,536', dk(T, .12), 2.5) + `<g clip-path="url(#${id}b)"><rect x="20" y="508" width="360" height="60" fill="${dk(C, .5)}"/><rect x="20" y="508" width="360" height="6" fill="${T}"/></g>`;
      else b += `<g clip-path="url(#${id}b)">${p('M88,430l44,-8 8,42 -46,8Z', lt(C, .28))}${ln('M88,430l44,-8 8,42 -46,8Z', Cs, 2.5, 'stroke-dasharray="6 6"')}</g>`;
      if (of === 'hoàng bào') b += `<g fill="none" stroke="#f0c75a" stroke-width="5" stroke-linecap="round"><path d="M112,470q14,-32 34,-14t-8,30q-22,2 -14,-16"/><path d="M262,478q12,-34 36,-18t-6,32q-22,2 -14,-16"/></g>` + p(`M${200 - sw - 6},424C${200 - sw + 6},376 130,362 138,352L152,358C134,378 92,392 88,436Z`, '#f0c75a') + p(`M${200 + sw + 6},424C${200 + sw - 6},376 270,362 262,352L248,358C266,378 308,392 312,436Z`, '#d9a93e');
      if (of === 'hán phục nữ') b += p(`M${200 - sw - 12},440C${200 - sw},380 130,366 140,354Q150,384 128,420Q106,470 112,564L${200 - sw - 26},564Z`, lt(C, .45), 'opacity=".82"') + p(`M${200 + sw + 12},440C${200 + sw},380 270,366 260,354Q250,384 272,420Q294,470 288,564L${200 + sw + 26},564Z`, lt(C, .34), 'opacity=".82"');
    } else if (of === 'giáp trụ') {
      b += p(sh, Cs) + `<g clip-path="url(#${id}b)">`;
      for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) b += p(`M${92 + x * 27 + (y % 2) * 13},${404 + y * 28}h25v16q-12,14 -25,0Z`, x > 5 ? dk(C, .18) : C, `stroke="${Cs}" stroke-width="2"`);
      b += '</g>' + p('M146,346Q200,392 254,346L264,372Q200,424 136,372Z', T) + p('M200,384L264,372L254,346Q226,370 200,374Z', Ts);
      for (const s of [1, -1]) b += `<g transform="translate(200 0) scale(${s} 1)">${p(`M64,352Q${sw + 22},348 ${sw + 24},430Q${sw - 30},416 72,402Z`, s > 0 ? mix(C, Cs, .4) : Cl)}${ln(`M66,366Q${sw + 6},362 ${sw + 10},424M70,384Q${sw - 14},380 ${sw - 8},418`, T, 4)}</g>`;
    } else if (of === 'áo choàng trùm') {
      b = p('M94,564C70,354 96,174 128,120C156,78 244,78 272,120C304,174 330,354 306,564Z', Cs) + b;
      b += p(sh, C) + shade + '</g>' + p('M128,336Q160,400 200,404Q240,400 272,336L304,372Q264,452 200,452Q136,452 96,372Z', Cl) + p('M200,404Q240,400 272,336L304,372Q264,452 200,452Z', mix(C, Cs, .45)) + `<circle cx="200" cy="426" r="13" fill="${T}"/><circle cx="200" cy="426" r="6" fill="${Ts}"/>`;
    } else if (of === 'vest') {
      b += p(sh, C) + shade + '</g>' + p('M168,336L200,564L232,336L200,384Z', '#f4f1ea') + p('M150,344L164,340L200,564L172,564Z', '#f4f1ea') + p('M250,344L236,340L200,564L228,564Z', '#dcd6cc') + p('M168,332L200,378L180,396L156,346Z', '#fffdf8') + p('M232,332L200,378L220,396L244,346Z', '#e9e4da') + p('M190,382H210L206,398L214,480L200,500L186,480L194,398Z', T) + p('M146,346L124,366L134,412L118,420L190,564L200,564L160,440Z', Cl) + p('M254,346L276,366L266,412L282,420L210,564L200,564L240,440Z', mix(C, Cs, .5));
    } else if (of === 'đồng phục') {
      b += p(sh, '#f5f3ee') + `<g clip-path="url(#${id}b)">${p(`M${200 + sw - 46},340Q${200 + sw - 62},440 ${200 + sw - 44},564L420,564L420,340Z`, '#d3d3d8')}</g>` + p('M164,334L200,376L176,410L146,350Z', C) + p('M236,334L200,376L224,410L254,350Z', Cs) + p('M200,384L180,400L166,446L198,412Z', T) + p('M200,384L220,400L234,446L202,412Z', Ts) + `<circle cx="200" cy="395" r="10" fill="${T}"/>` + ln('M200,420V564', '#c9c8cc', 2.5);
    } else if (of === 'áo khoác') {
      b += p('M166,338L200,372L234,338L250,564H150Z', '#3a3d46') + p(`M${200 - sw},430C${200 - sw + 4},378 ${200 - sw + 34},366 136,352L160,340L176,564H${200 - sw - 16}Z`, C) + p(`M${200 + sw},430C${200 + sw - 4},378 ${200 + sw - 34},366 264,352L240,340L224,564H${200 + sw + 16}Z`, mix(C, Cs, .45)) + p('M130,352Q142,312 170,322L178,374Q150,384 130,352Z', Cl) + p('M270,352Q258,312 230,322L222,374Q250,384 270,352Z', C) + ln('M170,384L176,564M230,384L224,564', T, 4);
    } else if (of === 'áo dài') {
      b += p(sh, C) + shade + '</g>' + p('M168,312Q200,330 232,312L236,346Q200,372 164,346Z', C) + p('M206,326Q222,322 232,312L236,346Q220,360 204,362Z', Cs) + ln('M166,314Q200,332 234,314', T, 4) + ln('M200,360Q232,378 262,436', Cs, 4) + [[206, 362], [230, 382], [250, 410]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="5" fill="${T}"/>`).join('') + ln('M118,470q20,-34 44,-14q22,20 42,-6M136,462q-6,22 14,28M170,464q10,18 -4,28', lt(T, .1), 4, 'opacity=".8"');
    } else if (of === 'chiến phục hiện đại') {
      b += p(sh, C) + shade + '</g>' + p('M164,316Q200,336 236,316L242,352Q200,378 158,352Z', Cs) + p('M134,368Q200,400 266,368L274,564H126Z', dk(C, .5)) + p('M134,368Q150,378 168,381L164,564H126Z', dk(C, .3)) + ln('M142,384L150,440M258,384L250,440', T, 7) + [144, 184, 224].map(x => `<rect x="${x}" y="462" width="32" height="50" rx="4" fill="${Cs}"/><rect x="${x}" y="462" width="32" height="13" rx="4" fill="${Cl}"/>`).join('');
    } else { // đầm dạ hội
      b += p(`M${200 - sw},430C${200 - sw + 4},378 ${200 - sw + 34},366 136,352L170,336L230,336L264,352C${200 + sw - 34},366 ${200 + sw - 4},378 ${200 + sw},430L${200 + sw + 10},564H${200 - sw - 10}Z`, S) + p(`M244,346C${200 + sw - 34},366 ${200 + sw - 4},378 ${200 + sw},430L${200 + sw + 10},564H262Z`, Ss) + p('M112,414Q150,392 200,428Q250,392 288,414L284,564H116Z', C) + p('M240,402Q264,398 288,414L284,564H246Z', Cs) + ln('M112,414Q150,392 200,428Q250,392 288,414', T, 5) + ln('M164,344Q200,392 236,344', T, 3.5) + `<circle cx="200" cy="374" r="7" fill="${T}"/>`;
    }
    if (has('khăn choàng')) b += p('M140,326Q200,372 260,326L274,352Q262,388 200,392Q138,388 126,352Z', T) + p('M214,390Q260,384 274,352L260,326Q236,346 208,350Z', Ts) + p('M150,378L188,388L176,500L134,492Z', T) + ln('M142,478L176,484', Ts, 5);

    b = (of === 'áo choàng trùm' ? '' : before) + `<g transform="translate(0 -24)">${b}</g>`;
    // ---- đầu
    const ear = s => `<g transform="translate(200 0) scale(${s} 1)">${has('tai nhọn') ? p('M62,186Q90,166 112,152Q102,206 66,226Z', s > 0 ? Ss : S) : p('M62,186Q82,176 80,202Q78,226 62,226Z', s > 0 ? Ss : S) + ln('M67,196Q75,194 73,210', Sd, 2)}${has('khuyên tai') ? `<circle cx="72" cy="232" r="4" fill="${T}"/><path d="M72,236L66,256L72,264L78,256Z" fill="${C}"/>` : ''}</g>`;
    b += ear(1) + ear(-1);
    defs += `<clipPath id="${id}f"><path d="${jaw}"/></clipPath>`;
    if (L.hair !== 'trọc') b += p('M127,190 C113,120 148,86 200,86 C252,86 287,120 273,190Z', Hs);
    b += p(jaw, S);
    b += `<g clip-path="url(#${id}f)">${p('M244,120Q262,200 232,262Q218,284 196,296L290,296V120Z', Ss, 'opacity=".55"')}${L.hair === 'trọc' ? p('M140,140Q170,104 214,116Q176,122 156,160Z', lt(S, .5), 'opacity=".7"') : p('M128,110H272V172Q240,150 200,168Q160,150 128,176Z', Ss, `opacity="${/vuốt|giữa/.test(L.fringe) ? .3 : .7}"`)}${F || kid ? `<ellipse cx="156" cy="240" rx="17" ry="8" fill="#e8746c" opacity=".3"/><ellipse cx="244" cy="240" rx="17" ry="8" fill="#e8746c" opacity=".34"/>` : ''}</g>`;
    if (mid || old) b += ln('M172,240Q168,252 162,258M228,240Q232,252 238,258', Sd, 2, `opacity="${old ? .8 : .45}"`);
    if (old) b += ln('M170,152Q200,146 230,152M176,142Q200,137 224,142M146,222Q152,228 162,229M254,222Q248,228 238,229', Sd, 2, 'opacity=".6"');

    // ---- mắt
    const headB = b; b = '';
    const E = { 'tròn': [20, 16, 0], 'phượng': [22, 12, -9], 'sắc': [21, 10, -5], 'hiền': [20, 13, 7] }[L.eyes];
    const k = (F ? 1.1 : kid ? 1.06 : .95), ew = E[0] * k, eh = E[1] * k * M.o, tilt = E[2], ir = E[1] * k * (F || kid ? .96 : .9) + 1.5;
    defs += `<clipPath id="${id}e"><path d="M${-ew},2 Q${-ew * .4},${-eh * 1.5} ${ew * .3},${-eh} Q${ew * .9},${-eh * .5} ${ew},3 Q${ew * .3},${eh * 1.1} ${-ew * .5},${eh * .7} Q${-ew * .9},${eh * .4} ${-ew},2Z"/></clipPath>`;
    const lash = F ? 4 : 3.6, lc = dk(mix(H, '#2a1a22', .6), .3);
    const eye = (cx, s) => `<g transform="translate(${cx} 210) scale(${s} 1) rotate(${tilt})"><g clip-path="url(#${id}e)"><rect x="-30" y="-30" width="60" height="60" fill="#fffaf5"/><rect x="-30" y="${-eh * 1.3}" width="60" height="${eh * .62}" fill="#c9b6c4" opacity=".7"/><ellipse cx="1" cy="0" rx="${ir * .86}" ry="${ir}" fill="${dk(L.eyeColor, .35)}"/><ellipse cx="1" cy="${ir * .3}" rx="${ir * .66}" ry="${ir * .62}" fill="${lt(L.eyeColor, .3)}"/><ellipse cx="1" cy="0" rx="${ir * .36}" ry="${ir * .44}" fill="#150e1a"/></g>${ln(`M${-ew - 1},3 Q${-ew * .4},${-eh * 1.5} ${ew * .3},${-eh} Q${ew * .9},${-eh * .5} ${ew + 2},3`, lc, lash)}${F ? p(`M${ew * .7},${-eh * .55}Q${ew + 4},${-eh * .4} ${ew + 8},${-eh * .55 - 2}Q${ew + 5},2 ${ew + 1},4Z`, lc) : ''}${ln(`M${ew * .8},${eh * .5} Q${ew * .2},${eh * 1.15} ${-ew * .4},${eh * .75}`, Sd, 1.8)}${ln(`M${-ew * .7},${-eh - 6} Q${ew * .1},${-eh * 1.3 - 7} ${ew * .9},${-eh * .6 - 6}`, Sd, 1.8, 'opacity=".7"')}</g><circle cx="${cx - ir * .3}" cy="${210 - ir * .42}" r="${ir * .28}" fill="#fff"/><circle cx="${cx + ir * .38}" cy="${210 + ir * .4}" r="${ir * .13}" fill="#fff" opacity=".85"/>`;
    b += eye(168, -1) + eye(232, 1);
    const bw = F ? 4 : 6.5, bc = old ? lt(H, .1) : dk(H, .15);
    const brow = s => `<g transform="translate(${200 + s * 33} ${182 + M.by}) scale(${s} 1) rotate(${-M.b})">${p(`M-21,${3} Q-4,${-6 - bw * .2} 24,1 Q0,${-6 + bw} -20,${3 + bw}Z`, bc)}</g>`;
    b += brow(-1) + brow(1);
    // ---- mũi, miệng
    b += p('M201,216Q209,236 207,243Q203,248 196,246Q204,240 201,216Z', Sd, 'opacity=".45"') + ln('M194,246Q200,249 205,246', Sd, 2);
    const my = F || kid ? 262 : 266, lip = F ? '#c4454f' : mix(Sd, '#7d2f38', .4);
    b += `<g transform="translate(200 ${my})">${M.fill ? p(M.m, '#7a2430') + ln(M.m, lip, F ? 3 : 2) : ln(M.m, lip, F ? 4 : 3)}${F && !M.fill ? ln('M-6,7Q0,9 6,7', lip, 2.5, 'opacity=".5"') : ln('M-5,11Q0,13 5,11', Sd, 2, 'opacity=".5"')}</g>`;
    if (has('sẹo')) b += ln('M150,178L168,246', '#a8464a', 4) + ln('M150,196l13,-4M156,216l13,-4M160,234l13,-4', '#a8464a', 2.5);
    if (has('ấn trán')) b += p('M200,136Q210,150 200,166Q190,150 200,136Z', L.aura || '#d4382f') + `<circle cx="188" cy="152" r="3" fill="${L.aura || '#d4382f'}"/><circle cx="212" cy="152" r="3" fill="${L.aura || '#d4382f'}"/>`;
    if (has('ria mép')) b += p(`M200,${my - 9}Q182,${my - 14} 166,${my + 3}Q184,${my - 2} 200,${my - 5}Q216,${my - 2} 234,${my + 3}Q218,${my - 14} 200,${my - 9}Z`, bc);
    if (has('râu dài')) b += p(`M164,${my - 4}Q182,${my - 16} 200,${my - 9}Q218,${my - 16} 236,${my - 4}L228,${my + 4}Q214,${my - 5} 200,${my - 4}Q186,${my - 5} 172,${my + 4}Z`, H) + p(`M150,248Q172,${my + 20} 200,${my + 15}Q228,${my + 20} 250,248Q262,320 222,374Q208,404 198,424Q190,396 174,370Q140,320 150,248Z`, H) + ln(`M176,300Q182,350 194,396M200,300Q204,350 200,400M224,300Q220,340 208,380`, old ? Hs : Hl, 3, 'opacity=".5"');
    if (o.face && F && !M.fill) b += `<g transform="translate(200 ${my}) scale(.84 .8)">${p('M-15,0Q-8,-6 -3,-6Q0,-4 3,-6Q8,-6 15,0Q0,3 -15,0Z', '#bb4650')}${p('M-14,1Q0,4 14,1Q8,11 0,11Q-8,11 -14,1Z', '#d8737a')}${ln('M-5,6Q0,8 4,6', '#ffb0aa', 2, 'opacity=".7"')}</g>`;
    const feat = b; if (o.face) return `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="110 110 180 180"><defs>${defs}</defs>${F || kid ? '<ellipse cx="152" cy="240" rx="16" ry="8" fill="#e8605c" opacity=".22"/><ellipse cx="248" cy="240" rx="16" ry="8" fill="#e8605c" opacity=".22"/>' : ''}${feat}</svg>`;
    b = headB + feat;
    if (has('bịt mắt')) b += ln('M130,170L270,232', '#1d1a22', 5) + p('M208,192Q232,178 258,198Q258,234 232,236Q208,228 208,192Z', '#1d1a22') + ln('M216,198Q232,190 248,202', '#4a4454', 3);
    if (has('kính')) b += `<g fill="#dff2ff" fill-opacity=".22" stroke="#2b2b33" stroke-width="4"><rect x="140" y="192" width="52" height="38" rx="15"/><rect x="208" y="192" width="52" height="38" rx="15"/></g>` + ln('M192,206Q200,200 208,206', '#2b2b33', 4) + ln('M150,200l14,0M218,200l14,0', '#fff', 3, 'opacity=".7"');
    if (has('khăn che mặt')) b += p(`M130,226Q200,246 270,226Q268,300 236,344Q200,372 164,344Q132,300 130,226Z`, lt(C, .35), 'opacity=".93"') + ln('M150,244Q160,310 184,350M250,244Q240,310 216,350M200,246V356', C, 2.5, 'opacity=".4"') + ln('M130,226Q200,246 270,226', T, 3.5);

    // ---- tóc trước
    if (style !== 'trọc') {
      const top = style === 'ngắn rối' ? 74 : 84;
      const cap = `M126,196 C112,120 148,${top} 200,${top} C252,${top} 288,120 274,196`;
      const fr = {
        'mái thưa': ` L268,170 L256,202 L246,166 L230,196 L216,160 L204,200 L190,158 L172,196 L158,162 L146,204 L134,168Z`,
        'mái bằng': ` L262,166 L254,190 L240,182 L226,192 L212,183 L198,193 L184,183 L170,192 L156,183 L144,190 L138,166Z`,
        'rẽ giữa': ` Q266,160 240,144 Q216,134 200,112 Q184,134 160,144 Q134,160 126,196Z`,
        'rẽ lệch': ` Q264,166 244,154 L234,188 Q226,160 196,140 Q178,128 170,116 Q166,150 146,172 Q134,186 126,196Z`,
        'vuốt ngược': ` Q268,150 250,136 Q226,120 200,121 Q174,120 150,136 Q132,150 126,196Z`,
      }[L.fringe];
      b += p(cap + fr, H);
      defs += `<clipPath id="${id}h"><path d="${cap + fr}"/></clipPath>`;
      b += `<g clip-path="url(#${id}h)">${p(`M248,80Q276,130 262,210L300,210V80Z`, Hs, 'opacity=".7"')}${p('M140,138Q166,104 206,110Q244,108 262,142Q238,122 206,125Q168,122 140,138Z', Hl, 'opacity=".75"')}${ln('M200,86Q176,110 164,160M206,86Q226,110 236,160M190,86Q158,104 142,150M214,88Q246,104 258,150', Hs, 2.5, 'opacity=".6"')}</g>`;
      // tóc mai
      const sl = style === 'ngắn gọn' ? 34 : style === 'ngắn rối' ? 52 : F ? 130 : 96;
      b += p(lock(133, 166, 128 - (F ? 4 : 0), 176 + sl, 20, -7), H) + p(lock(267, 166, 272 + (F ? 4 : 0), 176 + sl, 20, 7), mix(H, Hs, .4));
      if (style === 'ngắn rối') b += p(lock(150, 92, 112, 62, 30, 4) + lock(184, 82, 176, 44, 30, -6) + lock(218, 82, 238, 46, 30, 4) + lock(250, 96, 292, 74, 30, -4) + lock(128, 140, 94, 150, 26, 0) + lock(272, 140, 308, 148, 26, 0), H);
      if (style === 'xoăn dài') b += ln('M130,200Q108,236 128,272T118,340M270,200Q292,236 272,272T282,340', H, 15) + ln('M128,206Q110,238 126,270T116,330', Hl, 3, 'opacity=".5"');
      if (style === 'dài xõa' && F) b += p(lock(134, 190, 112, 410, 24, -12) + lock(266, 190, 290, 410, 24, 12), H);
    }
    if (of === 'áo choàng trùm') b += `<path d="M112,300C84,180 118,62 200,58C282,62 316,180 288,300C292,190 262,104 200,98C138,104 108,190 112,300Z" fill="${C}"/>` + p('M200,58C282,62 316,180 288,300C292,190 262,104 200,98Z', mix(C, Cs, .5)) + ln('M112,300C108,190 138,104 200,98C262,104 292,190 288,300', T, 4);
    // ---- phụ kiện đầu
    if (has('sừng')) for (const s of [1, -1]) b += `<g transform="translate(200 0) scale(${s} 1)">${p('M30,104Q44,70 82,62Q104,54 104,26Q124,62 98,86Q72,98 54,116Z', s > 0 ? '#4b3440' : '#6d4c56')}${ln('M58,84L66,100M78,70L86,88M98,60L106,74', '#2c1c26', 3)}</g>`;
    if (has('mũ miện')) b += p('M146,108L138,54L166,80L184,40L200,70L216,40L234,80L262,54L254,108Q200,90 146,108Z', '#eec153') + p('M200,70L216,40L234,80L262,54L254,108Q228,98 200,97Z', '#c8933a') + `<circle cx="200" cy="85" r="8" fill="${C}"/><circle cx="170" cy="92" r="4.5" fill="#d4382f"/><circle cx="230" cy="92" r="4.5" fill="#d4382f"/>`;
    if (has('trâm cài')) b += style === 'búi cao' ? ln('M144,82L256,62', '#d8b45a', 6) + `<circle cx="256" cy="62" r="9" fill="${T}"/>` + ln('M256,70V104', '#d8b45a', 2) + `<circle cx="256" cy="106" r="5" fill="${C}"/>` : ln('M232,116L284,84', '#d8b45a', 5) + `<circle cx="284" cy="84" r="9" fill="${T}"/>` + ln('M284,92V124M278,90V114', '#d8b45a', 2) + `<circle cx="284" cy="126" r="5" fill="${C}"/>`;
    if (has('hoa cài')) b += `<g transform="translate(262 124)">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-13" rx="9" ry="13" fill="${a > 100 && a < 250 ? dk(T, .12) : T}" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#f0c75a"/></g>`;

    const vb = o.bust ? '86 34 228 268' : '0 0 400 520';
    return `<svg viewBox="${vb}" role="img" aria-label="${(o.label || 'Chân dung nhân vật').replace(/[<>&"]/g, '')}" preserveAspectRatio="xMidYMax meet"><defs>${defs}</defs>${b}</svg>`;
  }

  const rnd = a => a[Math.floor(Math.random() * a.length)];
  function random(gender, modern) {
    const g = gender || rnd(OPT.gender), F = g === 'nữ';
    return clean({
      gender: g, age: rnd(['thiếu niên', 'thanh niên', 'thanh niên', 'thanh niên']), skin: rnd(['#f6dcc8', '#f3d3bb', '#e8bd9c', '#d9a57f', '#f8e4d8']),
      hair: rnd(F ? ['dài xõa', 'đuôi ngựa', 'hai bím', 'búi đôi', 'xoăn dài', 'bob', 'búi cao'] : modern ? ['ngắn gọn', 'ngắn rối'] : ['búi cao', 'búi cao', 'dài xõa', 'ngắn rối', 'đuôi ngựa']),
      fringe: rnd(OPT.fringe), hairColor: rnd(['#23202e', '#2b2023', '#1e2a38', '#4a2f28', '#d9dce4', '#6b2a2a']),
      eyes: rnd(OPT.eyes), eyeColor: rnd(['#4a342c', '#2f4f6b', '#7a4a1e', '#3c6b56', '#8a2f38']),
      outfit: rnd(modern ? (F ? ['đồng phục', 'áo khoác', 'áo dài', 'vest'] : ['vest', 'áo khoác', 'đồng phục', 'chiến phục hiện đại']) : (F ? ['hán phục nữ', 'đạo bào', 'áo vải'] : ['đạo bào', 'áo vải', 'đạo bào', 'giáp trụ'])),
      color: rnd(['#2e6170', '#8c2f2b', '#35566f', '#3f5c4a', '#5b4a78', '#30343f', '#b9653c']), trim: rnd(['#e9dfc8', '#f2ede2', '#d8b45a', '#c9d4d8']),
      extras: [rnd(OPT.extras)].filter(x => Math.random() < .4 && !/râu|ria|bịt|sừng|miện/.test(x)),
    });
  }
  return { svg, clean, random, OPT, MOODS: Object.keys(MOOD) };
})();
