// Bộ vẽ phong cảnh: place + time + weather -> SVG nhiều lớp, cùng seed thì ra cùng cảnh.
window.Scene = (() => {
  const PLACES = ['núi non', 'tông môn', 'thành cổ', 'cung điện', 'phòng trong nhà', 'rừng', 'hang động', 'làng quê', 'biển', 'chiến trường', 'hoang mạc', 'tuyết nguyên', 'phố hiện đại', 'trường học', 'vũ trụ'];
  const TIMES = ['bình minh', 'ban ngày', 'hoàng hôn', 'ban đêm'];
  const WEATHER = ['quang', 'mưa', 'tuyết', 'sương mù'];
  const PAL = { // trời trên, trời dưới, xa, giữa, gần, sát, sáng
    'bình minh': ['#4f8fa3', '#f6cdb0', '#a3b8b4', '#5d9493', '#2b6a70', '#123e49', '#ffe9c9'],
    'ban ngày': ['#2f8fa8', '#d3ece2', '#8fc4bd', '#4a9a91', '#1f6f74', '#0f4450', '#fffbe8'],
    'hoàng hôn': ['#2a4a68', '#ef8a5c', '#b0747a', '#6c5570', '#35405f', '#152740', '#ffd59a'],
    'ban đêm': ['#071a2b', '#1f5063', '#2c6070', '#1b4758', '#103142', '#071c29', '#e9f3e2'],
  };
  const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
  let uid = 0;
  function svg(o = {}) {
    const place = PLACES.includes(o.place) ? o.place : 'núi non', time = TIMES.includes(o.time) ? o.time : 'ban ngày', we = WEATHER.includes(o.weather) ? o.weather : 'quang';
    const P = PAL[time].slice(), night = time === 'ban đêm', id = 's' + (++uid);
    let seed = 7; for (const c of place + (o.seed || '')) seed = (seed * 31 + c.charCodeAt(0)) >>> 0;
    const R = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296), rr = (a, b) => a + R() * (b - a);
    if (place === 'hoang mạc') { P[2] = mix(P[2], '#e0b070', .6); P[3] = mix(P[3], '#c98a4a', .65); P[4] = mix(P[4], '#a8622f', .6); P[5] = mix(P[5], '#6b3520', .6); }
    if (place === 'tuyết nguyên') for (const i of [2, 3, 4, 5]) P[i] = mix(P[i], '#eef6f8', night ? .35 : .68 - i * .06);
    if (place === 'chiến trường') for (const i of [1, 2, 3, 4, 5]) P[i] = mix(P[i], '#7c2f28', .36);
    const lamp = '#ffcf7a', p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, rect = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`;
    let b = '';
    // đỉnh núi kiểu tranh thủy mặc
    const range = (base, h, n, f, hl) => {
      let d = `M-20,620 L-20,${base}`, s = '', x = -20; const w = 1240 / n;
      for (let i = 0; i < n; i++) {
        const pk = base - h * rr(.45, 1), cx = x + w * rr(.38, .62), e = x + w, ey = base - rr(-10, h * .18);
        d += ` C${x + w * .2},${base - 10} ${cx - w * .18},${pk + 6} ${cx},${pk} C${cx + w * .1},${pk + 4} ${cx + w * .2},${ey - h * .2} ${e},${ey}`;
        s += `M${cx},${pk} C${cx + w * .1},${pk + 4} ${cx + w * .2},${ey - h * .2} ${e},${ey} L${e},${ey + 70} C${cx + w * .2},${ey + 30} ${cx - w * .04},${pk + h * .5} ${cx},${pk}Z`;
        x = e;
      }
      return p(d + ' L1220,620Z', f) + (hl ? p(s, hl, 'opacity=".5"') : '');
    };
    const mist = (y, op) => `<path d="M-20,${y}Q150,${y - 26} 330,${y}T700,${y - 4}T1220,${y}V${y + 34}Q900,${y + 54} 620,${y + 30}T-20,${y + 40}Z" fill="${P[1]}" opacity="${op}"/>`;
    const pine = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-4,0L-3,-70L3,-70L5,0Z', mix(f, '#2a1c18', .4))}${p('M0,-150Q14,-118 40,-104Q20,-102 12,-106Q24,-78 54,-62Q30,-60 14,-66Q28,-36 62,-20Q0,-8 -62,-20Q-28,-36 -14,-66Q-30,-60 -54,-62Q-24,-78 -12,-106Q-20,-102 -40,-104Q-14,-118 0,-150Z', f)}</g>`;
    const tree = (x, y, s, f) => `<g transform="translate(${x} ${y}) scale(${s})">${p('M-7,0Q-4,-60 -10,-90L10,-90Q4,-60 9,0Z', mix(f, '#2a1c18', .5))}<ellipse cx="0" cy="-120" rx="52" ry="40" fill="${f}"/><ellipse cx="-34" cy="-98" rx="34" ry="26" fill="${f}"/><ellipse cx="36" cy="-98" rx="36" ry="27" fill="${mix(f, '#06121c', .25)}"/><ellipse cx="-12" cy="-132" rx="26" ry="16" fill="${mix(f, P[6], .18)}"/></g>`;
    const roof = (x, y, w, h, f) => p(`M${x - w * .62},${y} Q${x - w * .4},${y - h * .25} ${x - w * .3},${y - h} L${x + w * .3},${y - h} Q${x + w * .4},${y - h * .25} ${x + w * .62},${y} Q${x},${y - h * .16} ${x - w * .62},${y}Z`, f);
    const hall = (x, y, w, s, f, tiers = 1) => { let g = '', yy = y; for (let t = 0; t < tiers; t++) { const ww = w * (1 - t * .2), hh = 54 * s; g += rect(x - ww * .42, yy - hh, ww * .84, hh, mix(f, '#a8402e', .45)); for (let i = 0; i < 5; i++) g += rect(x - ww * .36 + i * ww * .16, yy - hh * .78, ww * .09, hh * .56, lamp, `opacity="${night || time === 'hoàng hôn' ? .95 : .4}"`); g += roof(x, yy - hh + 4, ww, 40 * s, f) + p(`M${x},${yy - hh + 4}Q${x + ww * .4},${yy - hh - 4} ${x + ww * .62},${yy - hh + 4}Q${x + ww * .4},${yy - hh - 10 * s} ${x + ww * .3},${yy - hh + 4 - 40 * s}L${x},${yy - hh + 4 - 40 * s}Z`, '#06121c', 'opacity=".22"'); yy -= hh + 24 * s; } return g; };
    const cloud = (x, y, s, op) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${op}"><path d="M-90,0Q-96,-26 -62,-26Q-50,-56 -14,-46Q10,-72 40,-44Q76,-50 78,-22Q104,-20 100,0Z" fill="${mix(P[6], P[1], night ? .8 : .25)}"/></g>`;

    b += rect(0, 0, 1200, 600, `url(#${id})`);
    const sunx = o.sunx || 820;
    if (night) { for (let i = 0; i < 60; i++) b += `<circle cx="${rr(0, 1200).toFixed(0)}" cy="${rr(0, 320).toFixed(0)}" r="${rr(.8, 2.2).toFixed(1)}" fill="#e9f3e2" opacity="${rr(.4, 1).toFixed(2)}"/>`; }
    const sky = !['cung điện', 'phòng trong nhà', 'hang động'].includes(place);
    if (sky && place !== 'vũ trụ') {
      const sy = night ? 120 : time === 'ban ngày' ? 110 : 250;
      b += `<circle cx="${sunx}" cy="${sy}" r="118" fill="${P[6]}" opacity=".16"/><circle cx="${sunx}" cy="${sy}" r="${time === 'ban ngày' ? 50 : 68}" fill="${time === 'hoàng hôn' ? '#ff6a45' : time === 'bình minh' ? '#f2674a' : P[6]}"/>`;
      if (we !== 'quang' || R() < .8) b += cloud(260, 150, 1.3, .7) + cloud(1010, 200, .9, .6) + cloud(600, 90, .7, .5);
    }
    const birds = `<g fill="none" stroke="${P[5]}" stroke-width="3" stroke-linecap="round" opacity=".7"><path d="M560,170q10,-10 18,0q8,-10 18,0M610,200q8,-8 14,0q7,-8 14,0M520,206q7,-7 12,0q6,-7 12,0"/></g>`;

    if (place === 'núi non' || place === 'tông môn') {
      b += range(430, 300, 5, P[2], mix(P[2], P[3], .5)) + mist(400, .55) + range(480, 250, 4, P[3], mix(P[3], P[4], .55)) + mist(460, .5) + birds;
      if (place === 'tông môn') b += p('M420,620Q470,430 600,410Q740,430 790,620Z', P[4]) + hall(604, 424, 200, 1, P[5], 3) + p('M586,600L596,424H614L630,600Z', mix(P[2], P[6], .3)) + hall(390, 500, 130, .7, P[5], 2) + hall(850, 496, 130, .7, P[5], 2);
      else b += p('M890,250Q900,330 892,452L912,452Q918,330 908,250Z', P[6], 'opacity=".75"') + mist(450, .6);
      b += range(590, 120, 3, P[4], mix(P[4], P[5], .5)) + pine(90, 600, 1.5, P[5]) + pine(200, 620, 1.1, P[5]) + pine(1110, 604, 1.6, P[5]) + pine(1010, 626, 1, P[5]);
    } else if (place === 'thành cổ') {
      b += range(430, 220, 5, P[2]) + mist(410, .5); for (let i = 0; i < 9; i++) b += hall(70 + i * 134, 470 + (i % 2) * 14, rr(110, 150), .8, i % 2 ? P[4] : mix(P[4], P[3], .5), i % 3 === 1 ? 2 : 1);
      b += rect(0, 470, 1200, 150, P[4]); for (let i = 0; i < 24; i++) b += rect(i * 52, 454, 30, 20, P[4]);
      b += p('M520,620V530Q600,470 680,530V620Z', P[5]) + hall(600, 470, 260, 1.1, P[5], 2); for (const x of [300, 420, 780, 900]) b += `<path d="M${x},430v26" stroke="${P[5]}" stroke-width="3"/><ellipse cx="${x}" cy="474" rx="15" ry="19" fill="#e2482d"/><ellipse cx="${x - 4}" cy="472" rx="6" ry="14" fill="${lamp}" opacity=".8"/>`;
    } else if (place === 'cung điện') {
      b = rect(0, 0, 1200, 600, '#571d1c') + rect(0, 0, 1200, 600, night ? '#071a2b' : '#2a1020', 'opacity=".35"') + p('M360,80H840V420H360Z', '#12404a') + p('M360,420Q470,200 560,330Q640,140 740,300Q800,260 840,420Z', '#2f8f83') + p('M640,210Q740,160 840,420H600Z', '#1d6a69') + `<circle cx="690" cy="140" r="34" fill="#f0c75a"/><rect x="352" y="72" width="496" height="356" fill="none" stroke="#d8b45a" stroke-width="14"/>` + p('M500,430L520,290Q600,240 680,290L700,430Z', '#c8933a') + p('M600,262Q650,262 680,290L700,430H600Z', '#8f5a25') + rect(440, 430, 320, 24, '#8c2f2b') + rect(390, 454, 420, 24, '#6f2423');
      for (const x of [60, 240, 900, 1080]) b += rect(x, 0, 62, 520, '#a5352a') + rect(x + 40, 0, 22, 520, '#6f2423') + rect(x - 8, 500, 78, 24, '#d8b45a') + rect(x, 60, 62, 12, '#d8b45a');
      b += p('M0,524H1200V600H0Z', '#35151b') + p('M460,478H740L860,600H340Z', '#b0352a') + `<path d="M0,0H1200V54Q1100,90 1000,54Q900,90 800,54Q700,90 600,54Q500,90 400,54Q300,90 200,54Q100,90 0,54Z" fill="#12404a"/>`;
    } else if (place === 'phòng trong nhà') {
      const w = mix('#6f4a36', P[5], night ? .6 : .25); b = rect(0, 0, 1200, 600, w) + `<g>${rect(380, 90, 440, 300, `url(#${id})`)}<circle cx="700" cy="170" r="34" fill="${P[6]}"/>${p('M380,390V330Q480,230 560,320Q650,240 720,310Q780,290 820,340V390Z', P[3])}</g><g fill="none" stroke="${mix(w, '#1a0f12', .5)}" stroke-width="12"><rect x="380" y="90" width="440" height="300"/><path d="M526,90V390M674,90V390M380,240H820" stroke-width="8"/></g>` + rect(0, 470, 1200, 130, mix(w, '#1a0f12', .55)) + rect(70, 60, 200, 410, mix(w, '#1a0f12', .4));
      for (let y = 0; y < 4; y++) for (let x = 0; x < 9; x++) b += rect(84 + x * 20, 84 + y * 96 + rr(0, 14), 16, 72, ['#2e6170', '#a5352a', '#c8933a', '#d8cdb4', '#3f6a58'][Math.floor(R() * 5)]);
      b += rect(880, 430, 260, 18, mix(w, '#1a0f12', .3)) + rect(900, 448, 16, 110, mix(w, '#1a0f12', .5)) + rect(1100, 448, 16, 110, mix(w, '#1a0f12', .5)) + `<circle cx="1010" cy="380" r="110" fill="${lamp}" opacity=".16"/>` + p('M1000,430V386Q1010,352 1020,386V430Z', '#f2e6cf') + p('M1010,386Q998,366 1010,344Q1022,366 1010,386Z', '#ff8a3c') + rect(906, 414, 62, 16, '#a5352a') + rect(912, 400, 54, 14, '#2e6170');
    } else if (place === 'rừng') {
      b += range(430, 170, 5, P[2]) + mist(400, .5); for (let i = 0; i < 12; i++) b += pine(i * 108 + rr(-20, 20), 500 + rr(-10, 20), rr(1.1, 1.6), P[3]); b += mist(480, .45);
      for (let i = 0; i < 6; i++) b += tree(60 + i * 220 + rr(-30, 30), 580, rr(1.4, 1.8), P[4]); b += p('M0,560Q300,530 600,560T1200,556V600H0Z', P[5]);
      for (const x of [20, 1130]) b += p(`M${x},600Q${x + 20},300 ${x - 10},0H${x + 70}Q${x + 46},300 ${x + 84},600Z`, P[5]);
    } else if (place === 'hang động') {
      const g = '#2fb7a5'; b = rect(0, 0, 1200, 600, '#0b222e') + p('M180,600Q160,180 420,120Q640,60 860,140Q1060,220 1020,600Z', '#12404d') + p('M330,600Q320,270 520,220Q700,190 830,280Q920,360 900,600Z', '#1d6670') + `<ellipse cx="620" cy="500" rx="230" ry="60" fill="${g}" opacity=".5"/><ellipse cx="620" cy="500" rx="150" ry="34" fill="#a7f0dc" opacity=".6"/>`;
      for (let i = 0; i < 13; i++) { const x = i * 98 + rr(-20, 20), h = rr(70, 220); b += p(`M${x - 40},0Q${x - 8},${h * .5} ${x},${h}Q${x + 10},${h * .5} ${x + 44},0Z`, i % 2 ? '#071821' : '#0e2f3b'); }
      for (const [x, s] of [[250, 1], [300, .6], [960, 1.2], [1020, .7], [420, .5]]) b += `<g transform="translate(${x} 560) scale(${s})">${p('M-30,0L-18,-100L0,-130L10,-96L16,0Z', g)}${p('M0,-130L10,-96L16,0H-4Z', '#1a7f7a')}${p('M14,0L30,-66L44,-78L52,0Z', '#7fe3cf')}</g>`; b += p('M0,560Q300,540 600,566T1200,552V600H0Z', '#061620');
    } else if (place === 'làng quê') {
      b += range(420, 160, 5, P[2]) + mist(400, .5) + range(480, 90, 4, P[3]) + birds; for (let i = 0; i < 6; i++) b += p(`M-20,${476 + i * 22}Q400,${456 + i * 24} 1220,${480 + i * 22}V620H-20Z`, i % 2 ? mix(P[4], P[3], .5) : mix(P[3], '#d9c25a', .35));
      for (const [x, s] of [[250, 1], [420, .8], [960, 1.1]]) b += `<g transform="translate(${x} 510) scale(${s})">${rect(-60, -60, 120, 60, mix('#c9a27a', P[4], .35))}${rect(-12, -44, 24, 44, P[5])}${rect(26, -42, 20, 18, lamp)}${p('M-84,-54Q-50,-78 -36,-116H36Q50,-78 84,-54Z', mix('#8a6036', P[5], .35))}${p('M0,-54V-116H36Q50,-78 84,-54Z', P[5], 'opacity=".3"')}</g>`; b += tree(90, 590, 1.6, P[4]) + tree(1120, 600, 1.8, P[5]);
    } else if (place === 'biển') {
      b += range(400, 110, 6, P[2]) + rect(0, 380, 1200, 220, P[4]) + `<path d="M${sunx - 70},384H${sunx + 70}L${sunx + 130},600H${sunx - 130}Z" fill="${P[6]}" opacity=".28"/>`; for (let i = 0; i < 7; i++) { const y = 400 + i * 30; b += `<path d="M${-60 + (i % 2) * 40},${y}${'q30,-14 60,0t60,0'.repeat(11)}" fill="none" stroke="${i % 2 ? P[2] : P[1]}" stroke-width="${2 + i * .6}" opacity=".55"/>`; }
      b += `<g transform="translate(430 440)">${p('M-110,0Q0,40 120,-10L96,40Q0,64 -84,40Z', P[5])}${p('M0,0V-170', 'none', `stroke="${P[5]}" stroke-width="7"`)}${p('M8,-164Q96,-110 88,-20Q40,-34 8,-24Z', '#d9482f')}${p('M-8,-150Q-70,-100 -74,-22Q-36,-34 -8,-26Z', '#f2e6cf')}</g>` + birds + p('M860,620Q900,500 1010,480Q1130,500 1220,470V620Z', P[5]);
    } else if (place === 'chiến trường') {
      b += range(440, 190, 5, P[2]) + `<g opacity=".5">${p('M240,430Q190,300 260,210Q220,110 330,60Q300,170 340,240Q320,340 330,430Z', P[5])}${p('M900,440Q860,330 920,250Q890,170 980,110Q960,220 990,290Q970,370 980,440Z', P[5])}</g>` + range(530, 90, 4, P[4]);
      for (const [x, h, c] of [[130, 260, '#d9482f'], [380, 180, '#2f8fa8'], [700, 200, '#d9482f'], [1060, 280, '#d9482f']]) b += rect(x, 560 - h, 7, h, '#1c1018') + p(`M${x + 7},${560 - h}Q${x + 50},${540 - h} ${x + 104},${572 - h}Q${x + 84},${590 - h} ${x + 110},${620 - h}Q${x + 50},${606 - h} ${x + 7},${626 - h}Z`, c);
      b += p('M0,560Q300,520 640,556T1200,540V600H0Z', '#1c1018'); for (let i = 0; i < 14; i++) { const x = i * 88 + rr(-20, 20); b += `<path d="M${x},580L${x + rr(-30, 30)},${rr(480, 520)}" stroke="#1c1018" stroke-width="5"/>`; }
    } else if (place === 'hoang mạc') {
      b += p('M-20,440Q240,340 520,430T1220,400V620H-20Z', P[2]) + p('M700,470L820,300L960,470Z', P[3]) + p('M820,300L960,470H850Z', P[4]) + p('M-20,490Q300,390 640,490T1220,460V620H-20Z', P[3]) + p('M640,490Q500,440 300,440Q460,500 640,620H1220V460Q940,540 640,490Z', P[4], 'opacity=".6"') + p('M-20,560Q380,470 760,560T1220,540V620H-20Z', P[5]);
    } else if (place === 'tuyết nguyên') {
      b += range(440, 280, 5, P[2], mix(P[2], P[3], .6)) + mist(430, .5) + range(520, 120, 4, P[3], P[4]); for (let i = 0; i < 7; i++) b += pine(i * 190 + rr(-40, 40), 560, rr(.8, 1.3), mix('#1f5a63', P[4], .35)); b += p('M-20,540Q300,500 640,548T1220,530V620H-20Z', mix(P[2], '#ffffff', night ? .2 : .6));
    } else if (place === 'phố hiện đại') {
      for (let l = 0; l < 3; l++) for (let x = -20; x < 1200;) { const w = rr(70, 130), h = rr(150, 400) - l * 60; b += rect(x, 560 - h, w, h + 40, P[2 + l]); if (R() < .3) b += rect(x + w / 2 - 2, 530 - h, 4, 32, P[2 + l]); for (let yy = 576 - h; yy < 540; yy += 24) for (let xx = x + 10; xx < x + w - 14; xx += 20) if (R() < (night ? .5 : .28)) b += rect(xx.toFixed(0), yy.toFixed(0), 10, 13, night || time === 'hoàng hôn' ? lamp : P[1], `opacity="${(.35 + l * .25).toFixed(2)}"`); x += w + rr(4, 30); }
      b += rect(0, 540, 1200, 60, P[5]) + [60, 260, 460, 660, 860, 1060].map(x => rect(x, 568, 90, 6, P[6], 'opacity=".7"')).join('');
    } else if (place === 'trường học') {
      b += range(440, 120, 6, P[2]) + rect(200, 240, 800, 300, mix('#e6d3b4', P[3], .3)) + rect(700, 240, 300, 300, '#06121c', 'opacity=".12"') + rect(180, 222, 840, 26, '#b0483a') + rect(520, 170, 160, 370, mix('#efdfc4', P[3], .2)) + p('M500,176L600,110L700,176Z', '#b0483a') + `<circle cx="600" cy="220" r="26" fill="#fffaf0" stroke="${P[5]}" stroke-width="5"/><path d="M600,220V204M600,220H611" stroke="${P[5]}" stroke-width="4"/>` + rect(570, 450, 60, 90, P[5]);
      for (let y = 0; y < 3; y++) for (let x = 0; x < 10; x++) if (x < 4 || x > 5) b += rect(226 + x * 76, 274 + y * 84, 46, 52, night ? lamp : P[0], 'opacity=".85"'); b += rect(0, 536, 1200, 70, P[4]) + tree(110, 580, 1.7, P[4]) + tree(1090, 584, 1.8, P[5]);
    } else { // vũ trụ
      b = rect(0, 0, 1200, 600, '#061424'); for (let i = 0; i < 120; i++) b += `<circle cx="${rr(0, 1200).toFixed(0)}" cy="${rr(0, 600).toFixed(0)}" r="${rr(.7, 2.4).toFixed(1)}" fill="#e9f3e2" opacity="${rr(.3, 1).toFixed(2)}"/>`;
      b += p('M-20,420Q300,180 700,260T1220,60V190Q900,330 640,360T-20,560Z', '#1b6a7c', 'opacity=".4"') + `<circle cx="860" cy="230" r="130" fill="#e0724a"/><path d="M860,100A130,130 0 0 1 860,360Q940,230 860,100Z" fill="#7a2f3c"/><path d="M744,172Q860,210 984,190M732,240Q850,280 988,256" stroke="#f6b98a" stroke-width="12" fill="none" opacity=".6"/><ellipse cx="860" cy="230" rx="230" ry="40" fill="none" stroke="#f2e6cf" stroke-width="9" transform="rotate(-14 860 230)" opacity=".75" stroke-dasharray="560 300"/>` + p('M-20,620V520Q600,400 1220,520V620Z', '#0f4450') + p('M-20,620V550Q600,440 1220,550V620Z', '#0a2c38');
    }
    if (we === 'mưa') { let d = ''; for (let i = 0; i < 90; i++) { const x = rr(0, 1240), y = rr(-20, 580), l = rr(18, 44); d += `M${x.toFixed(0)},${y.toFixed(0)}l${(-l * .3).toFixed(0)},${l.toFixed(0)}`; } b += rect(0, 0, 1200, 600, '#0b2a3a', 'opacity=".28"') + `<path d="${d}" stroke="#d5ecee" stroke-width="2" opacity=".55"/>`; }
    if (we === 'tuyết') for (let i = 0; i < 90; i++) b += `<circle cx="${rr(0, 1200).toFixed(0)}" cy="${rr(0, 600).toFixed(0)}" r="${rr(1.5, 5).toFixed(1)}" fill="#fff" opacity="${rr(.5, .95).toFixed(2)}"/>`;
    if (we === 'sương mù') b += mist(300, .55) + mist(380, .6) + mist(470, .6) + rect(0, 0, 1200, 600, P[1], 'opacity=".2"');
    return `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P[0]}"/><stop offset=".72" stop-color="${P[1]}"/></linearGradient></defs>${b}</svg>`;
  }
  return { svg, PLACES, TIMES, WEATHER };
})();
