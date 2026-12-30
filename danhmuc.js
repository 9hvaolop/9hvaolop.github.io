// Danh mục mẫu: 5 câu hỏi, chia tiền, ước tính sau một năm. Số tiền khách nhập chỉ nằm trên máy của khách.
const DANHMUC = (() => {
  const { so } = BIEUDO;
  let tl = [], von = 1e9, chu = '1 tỷ', xem = null; // câu trả lời, số tiền, danh mục đang xem
  const quen = () => { tl = []; von = 1e9; chu = '1 tỷ'; xem = null; };

  /* ---- tiền ---- */
  const tien = v => { const a = Math.abs(v); return a >= 999.95e6 ? so(v / 1e9, a >= 1e11 ? 1 : a >= 1e10 ? 2 : 3) + ' tỷ' : a >= 1e6 ? so(v / 1e6, 1) + ' triệu' : so(v / 1e3, 0) + ' nghìn'; };
  const soDoc = s => +(/^\d{1,3}([.,]\d{3})+$/.test(s) ? s.replace(/[.,]/g, '') : s.replace(',', '.'));
  // hiểu: 1 tỷ, 1,5 tỷ, 1 tỷ 200 triệu, 1 tỷ 2, 500tr, 1.000.000.000, 500 (triệu)
  function docTien(s) {
    s = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/dong|vnd|d\b/g, ' ').trim();
    const m = [...s.matchAll(/(\d[\d.,]*\d|\d)\s*(ty|ti|trieu|tr|nghin|ngan|k)?(?![a-z])/g)];
    if (!m.length || s.replace(/(\d[\d.,]*\d|\d)\s*(ty|ti|trieu|tr|nghin|ngan|k)?(?![a-z])/g, '').trim()) return NaN;
    let t = 0, truoc = 0;
    for (const [, a, dv] of m) {
      const n = soDoc(a), h = { ty: 1e9, ti: 1e9, trieu: 1e6, tr: 1e6, nghin: 1e3, ngan: 1e3, k: 1e3 }[dv];
      if (h) { t += n * h; truoc = h; }
      else if (truoc) { t += n * truoc / 10 ** a.length; truoc = 0; }
      else if (m.length > 1) return NaN; else t = n < 1e5 ? n * 1e6 : n;
    }
    return t;
  }

  /* ---- chấm khẩu vị: cộng điểm rồi xét các điều chặn ---- */
  function cham(d) {
    const t = tl.reduce((a, b) => a + b, 0); let i = t <= 3 ? 0 : t <= 7 ? 1 : 2; const goc = i, ly = [];
    const chan = (dk, tran, k) => { if (dk && goc > tran) { ly.push(d.chan[k]); i = Math.min(i, tran); } };
    chan(tl[0] === 0, 0, 'rut'); chan(tl[3] === 0, 0, 'ban'); chan(tl[0] === 1, 1, 'hanGiua'); chan(tl[4] === 0, 1, 'duPhong');
    return { i, ly };
  }

  const tinh = (d, k) => {
    const t = (w, f) => w.reduce((a, x, i) => a + x * f(d.lop[i]), 0) / 100, r = {}, g = {};
    for (const b of d.kichBan) { r[b.id] = t(k.tyTrong, l => l[b.id]); g[b.id] = t(k.tyTrong, l => l.giam[b.id]); }
    return { r, g, lai: t(k.tyTrong, l => l.lai ? l.coSo : 0), soc: t(k.tyTrong, l => l.ten === 'Cổ phiếu' ? d.cuSoc.giam : l.giam.tieuCuc), kv: d.kichBan.reduce((a, b) => a + b.xs * r[b.id], 0) / 100, dc: Object.fromEntries(d.kichBan.map(b => [b.id, t(k.dieuChinh[b.id], l => l[b.id])])) };
  };
  const pt = (x, k = 1) => `${x > 0 ? '+' : x < 0 ? '−' : ''}${so(Math.abs(x), k)}%`;
  const sau = x => von * (1 + x / 100);
  const doi = x => { const v = Math.abs(von * x / 100); return `${x < 0 ? 'Lỗ' : 'Lời'} ${tien(v)}, ${pt(x)}`; };

  /* ---- hình ---- */
  function vanh(d, k) {
    const R = 78, C = 2 * Math.PI * R, ho = 3; let a = 0;
    return `<svg viewBox="0 0 220 220" role="img" aria-label="${d.lop.map((l, i) => `${l.ten} ${k.tyTrong[i]}%`).join(', ')}"><g transform="rotate(-90 110 110)">${k.tyTrong.map((w, i) => { const s = `<circle class="l${i}" cx="110" cy="110" r="${R}" stroke-dasharray="${(w / 100 * C - ho).toFixed(2)} ${C}" stroke-dashoffset="${(-a / 100 * C).toFixed(2)}"><title>${d.lop[i].ten}: ${w}%, ${tien(von * w / 100)}</title></circle>`; a += w; return s; }).join('')}</g><text x="110" y="106" class="to">${tien(von)}</text><text x="110" y="128">chia làm bốn</text></svg>`;
  }
  const thanh = (d, w) => `<div class="tyle" role="img" aria-label="${d.lop.map((l, i) => `${l.ten} ${w[i]}%`).join(', ')}">${w.map((x, i) => `<i class="l${i}" style="flex:${x}" title="${d.lop[i].ten}: ${x}%"></i>`).join('')}</div>`;

  // đường minh họa theo tuần: đi từ 0 xuống đáy rồi tới kết quả cuối năm; chỉ đầu, đáy và cuối là số ước tính
  const diem = (g, r, day) => [...Array(53)].map((_, i) => {
    const t = i / 52 * 12, m = x => x * x * (3 - 2 * x), hi = Math.max(r, 0);
    if (i === 0) return 0; if (i === 52) return r; if (i === Math.round(day / 12 * 52)) return -g;
    const u = t < day ? t / day : (t - day) / (12 - day), v = t < day ? -g * m(u) : -g + (r + g) * m(u) ** .9;
    return Math.min(hi, Math.max(-g, v + (g + Math.abs(r)) * .035 * Math.sin(i * 1.15 + g) * Math.sin(Math.PI * u) ** .7));
  });
  function duong(el, d, k, T) {
    const D = d.kichBan.map(b => ({ ...b, a: diem(T.g[b.id], T.r[b.id], b.day) })), svg = el.querySelector('svg'), dc = el.querySelector('.doc');
    const doc = i => { dc.innerHTML = `<b>${i ? i === 52 ? 'Sau 12 tháng' : 'Khoảng tuần ' + i : 'Lúc bắt đầu'}</b>${D.map(b => `<span><i class="${b.id}"></i>${b.ten} ${tien(sau(b.a[i]))}</span>`).join('')}`; };
    let W = 0, X, ch = 52, H;
    const ve = () => {
      const w = Math.round(svg.getBoundingClientRect().width); if (!w || w === W) return; W = w;
      const R = w < 500 ? 84 : 112, iw = w - R, t = 20, b = w < 500 ? 260 : 300, x0 = 4; H = b + 30;
      const lo = -T.g.tieuCuc, hi = T.r.tichCuc, p = (hi - lo) * .1, Y = v => b - (v - lo + p) / (hi - lo + 2 * p) * (b - t);
      X = i => x0 + i / 52 * (iw - x0 - 6); svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.style.height = H + 'px';
      let s = (w < 500 ? [0, 26, 52] : [0, 13, 26, 39, 52]).map(i => `<path class="luoi" d="M${X(i)} ${t}V${b}"/><text x="${X(i)}" y="${H - 8}" text-anchor="${i ? i === 52 ? 'end' : 'middle' : 'start'}">${i ? i / 13 * 3 + ' tháng' : 'Hôm nay'}</text>`).join('');
      s += `<path class="goc" d="M${x0} ${Y(0)}H${X(52)}"/>`;
      s += D.map(q => `<path class="dg ${q.id}" d="M${q.a.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L')}"/>`).join('');
      s += D.map(q => `<circle class="${q.id}" cx="${X(52)}" cy="${Y(q.a[52])}" r="5"/><text x="${X(52) + 11}" y="${Y(q.a[52]) - 1}">${q.ten}</text><text class="dam" x="${X(52) + 11}" y="${Y(q.a[52]) + 15}">${tien(sau(q.a[52]))}</text>`).join('');
      const x = D.find(q => q.id === 'tieuCuc'), i = x.a.indexOf(Math.min(...x.a));
      s += `<circle class="tieuCuc" cx="${X(i)}" cy="${Y(x.a[i])}" r="5"/><text class="dam" x="${X(i)}" y="${Y(x.a[i]) + 20}" text-anchor="middle">Thấp nhất ${tien(sau(x.a[i]))}</text>`;
      svg.innerHTML = s + `<path class="chi" d=""/>`;
    };
    const tro = i => { ch = Math.max(0, Math.min(52, i)); doc(ch); svg.querySelector('.chi')?.setAttribute('d', `M${X(ch)} 14V${H - 28}`); };
    svg.addEventListener('pointermove', v => { const r = svg.getBoundingClientRect(); tro(Math.round((v.clientX - r.left - X(0)) / (X(52) - X(0)) * 52)); });
    svg.addEventListener('pointerleave', () => { ch = 52; doc(52); svg.querySelector('.chi')?.setAttribute('d', ''); });
    svg.addEventListener('keydown', v => { const n = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (n) { v.preventDefault(); tro(ch + n); } });
    doc(52); ve(); new ResizeObserver(ve).observe(svg);
  }

  function trang(main, d, { E, tua }) {
    const $ = s => main.querySelector(s);
    main.innerHTML = tua('Danh mục mẫu', E(d.mo)) + '<div id="dm"></div>';
    const goc = $('#dm');

    const hoi = (i = tl.length, tieu = false) => {
      const c = d.cau[i];
      goc.innerHTML = `<section class="w hoi5"><div class="buoc5" role="img" aria-label="Câu ${i + 1} trên 5">${d.cau.map((_, j) => `<i class="${j < i ? 'roi' : j === i ? 'nay' : ''}"></i>`).join('')}</div><p class="nho">Câu ${i + 1} trên ${d.cau.length}</p><h2 tabindex="-1">${E(c.hoi)}</h2><div class="traloi">${c.chon.map((x, j) => `<button type="button" data-j="${j}"${tl[i] === j ? ' aria-pressed="true"' : ''}>${E(x)}</button>`).join('')}</div>${i ? '<button type="button" class="nut nhe" data-lui>Quay lại câu trước</button>' : ''}</section>`;
      goc.onclick = v => {
        const b = v.target.closest('button'); if (!b) return;
        if ('lui' in b.dataset) return hoi(i - 1, true);
        tl[i] = +b.dataset.j; if (i + 1 < d.cau.length) hoi(i + 1, true); else { xem = null; ketQua(true); }
      };
      if (tieu) { $('h2').focus({ preventScroll: true }); goc.getBoundingClientRect().top < 0 && scrollTo({ top: 0 }); }
    };

    const ketQua = moi => {
      const { i: hop, ly } = cham(d), i = xem ?? hop, k = d.kieu[i], khac = xem != null && xem !== hop;
      goc.innerHTML = `<section class="w"><div class="hinh hopban"><div><p class="nhan5">${khac ? `Bạn đang xem thêm. 5 câu trả lời của bạn hợp với ${E(d.kieu[hop].ten)}` : 'Danh mục hợp với bạn'}</p><h2 tabindex="-1">${E(k.ten)}</h2><p>${E(k.ai)}</p><p>${E(k.loi)}</p>${khac ? '' : ly.map(x => `<p class="chan5">${E(x)}</p>`).join('')}</div>${k.ve}</div>
        <div class="nuts" style="margin-top:16px">${khac ? `<button type="button" class="nut" data-xem="${hop}">Về danh mục ${E(d.kieu[hop].ten)} của mình</button>` : ''}<button type="button" class="nut nhe" data-lai>Trả lời lại 5 câu</button></div>
        <details style="margin-top:20px"><summary>Xem lại 5 câu bạn đã trả lời</summary><div><dl class="kt-so">${d.cau.map((c, j) => `<div><dt>${E(c.ngan)}</dt><dd>${E(c.chon[tl[j]])}</dd></div>`).join('')}</dl></div></details></section>
        <div class="dai"><section class="w"><h2>Bạn định đầu tư bao nhiêu?</h2><div class="nhaptien"><label for="dm-tien">Số tiền<input id="dm-tien" type="text" inputmode="text" autocomplete="off" value="${E(chu)}" aria-describedby="dm-bao"></label><div class="chip">${['100 triệu', '500 triệu', '1 tỷ', '3 tỷ'].map(x => `<button type="button" data-tien="${x}">${x}</button>`).join('')}</div></div><p class="nho" id="dm-bao" aria-live="polite"></p><div id="dm-chia"></div></section></div>
        <section class="w" id="dm-nam"></section><div class="dai"><section class="w"><h2>Trong năm cần làm gì?</h2><ol class="viec5">${d.vieclam.map(([a, b]) => `<li><b>${E(a)}</b>${E(b)}</li>`).join('')}</ol><div id="dm-doi"></div></section></div>
        <section class="w"><h2>Hai danh mục còn lại</h2><div class="hai con2" id="dm-con"></div></section><section class="w" style="padding-top:0"><details><summary>Các con số này tính từ đâu?</summary><div><dl class="kt-so">${d.cachTinh.map(([a, b]) => `<div><dt>${E(a)}</dt><dd>${E(b)}</dd></div>`).join('')}</dl></div></details></section>`;
      goc.onclick = v => {
        const b = v.target.closest('button'); if (!b) return;
        if ('lai' in b.dataset) { tl = []; xem = null; hoi(0, true); scrollTo({ top: 0 }); }
        else if (b.dataset.xem) { xem = +b.dataset.xem; ketQua(true); }
        else if (b.dataset.tien) { $('#dm-tien').value = b.dataset.tien; so1(); }
      };
      const so1 = () => {
        const s = $('#dm-tien').value, v = docTien(s), ok = v >= 1e6 && v <= 1e12;
        $('#dm-tien').setAttribute('aria-invalid', !ok);
        $('#dm-bao').textContent = ok ? `Đang tính với ${tien(v)} đồng. Số này chỉ tính trên máy của bạn, không gửi đi đâu.` : 'Nhập kiểu 500 triệu hoặc 1,5 tỷ, từ 1 triệu tới 1.000 tỷ.';
        if (ok) { von = v; chu = s; phan(k, i, hop); }
        main.querySelectorAll('[data-tien]').forEach(b => b.setAttribute('aria-pressed', ok && docTien(b.dataset.tien) === v));
      };
      $('#dm-tien').addEventListener('input', so1); so1();
      if (moi) { scrollTo({ top: 0 }); $('h2').focus({ preventScroll: true }); }
    };

    const phan = (k, i, hop) => {
      const T = tinh(d, k), mong = i === hop || tl[2] ? k.mong[tl[2]] : '';
      $('#dm-chia').innerHTML = `<div class="chia5"><div class="vanh">${vanh(d, k)}</div><ul>${d.lop.map((l, j) => { const w = k.tyTrong[j], v = von * w / 100; return `<li><i class="l${j}"></i><div><h3>${E(l.ten)}<span>${w}%</span><b>${tien(v)}</b></h3><p>${E(l.gom)}${l.nganh ? ' ' + l.nganh.map(([id, t]) => `<a href="#n-${id}">${E(t.toLowerCase())}</a>`).join(', ') + '.' : ''}${l.tran ? ` ${j === 2 ? 'Một mã' : 'Một nơi phát hành'} không quá ${tien(v * l.tran / 100)}.` : ''}</p>${l.chia ? `<dl>${l.chia.map(([t, p]) => `<div><dt>${E(t)}</dt><dd>${tien(v * p / 100)}</dd></div>`).join('')}</dl>` : ''}</div></li>`; }).join('')}</ul></div>`;
      $('#dm-nam').innerHTML = `<h2>Sau 1 năm, ${tien(von)} thành bao nhiêu?</h2><div class="ba5"><div><span>Mức kỳ vọng</span><b>${tien(sau(T.kv))}</b><p>${doi(T.kv)}. Đây là bình quân ba kịch bản theo khả năng xảy ra.</p></div><div><span>Nếu gặp năm đẹp</span><b class="tr">${tien(sau(T.r.tichCuc))}</b><p>${doi(T.r.tichCuc)}. Khả năng ${d.kichBan[0].xs}%, có năm rất đẹp còn cao hơn mức này.</p></div><div><span>Lúc thấp nhất, nếu gặp năm xấu</span><b class="gi">${tien(sau(-T.g.tieuCuc))}</b><p>Giảm ${tien(von * T.g.tieuCuc / 100)}, ${pt(-T.g.tieuCuc)}. Khả năng ${d.kichBan[2].xs}%. Cuối năm về khoảng ${tien(sau(T.r.tieuCuc))}, gặp cú sốc mạnh thì giảm sâu hơn.</p></div></div>
        ${mong ? `<aside class="vidu"><b>Về mức lời bạn mong</b><p>${E(mong)}</p></aside>` : ''}
        <figure class="bieudo duong5"><div class="doc"></div><svg tabindex="0" role="img" aria-label="Ba đường minh họa ${tien(von)} đi qua 12 tháng. Năm đẹp ${tien(sau(T.r.tichCuc))}, năm thường ${tien(sau(T.r.coSo))}, năm xấu ${tien(sau(T.r.tieuCuc))}. Dùng phím mũi tên để xem từng tuần."></svg><figcaption>Đường vẽ minh họa. Mức thấp nhất và mức cuối năm là số ước tính, còn đoạn đi giữa và lúc chạm đáy là giả định.</figcaption></figure>
        <div class="bang bang5"><table class="so"><thead><tr><th scope="col">Kịch bản</th><th scope="col">VN-Index<small>cuối 2027</small></th><th scope="col">Có lúc còn</th><th scope="col">Cuối năm có</th></tr></thead><tbody>${d.kichBan.map(b => `<tr><th scope="row">${E(b.ten)}<small>khả năng ${b.xs}%</small></th><td>${so(b.vni)}</td><td>${tien(sau(-T.g[b.id]))}</td><td>${tien(sau(T.r[b.id]))}</td></tr>`).join('')}<tr><th scope="row">Cú sốc mạnh<small>như năm ${d.cuSoc.nam}</small></th><td>${so(d.cuSoc.vni)}</td><td>${tien(sau(-T.soc))}</td><td>–</td></tr></tbody></table></div>
        <p>Riêng tiền lãi từ tiền gửi và trái phiếu mang về khoảng <b>${tien(von * T.lai / 100)}</b> một năm, đã nằm trong các con số trên, nếu không ai chậm trả. Cú sốc mạnh là phép thử khi cổ phiếu rơi ${d.cuSoc.giam}% như lúc xấu nhất của năm ${d.cuSoc.nam}, danh mục này có lúc mất ${tien(von * T.soc / 100)}.</p>`;
      duong($('.duong5'), d, k, T);
      $('#dm-doi').innerHTML = `<h3 style="margin-top:32px">Khi kịch bản đổi, ${tien(von)} được chia lại thế nào?</h3><div class="doi5">${d.kichBan.map(b => `<div><h4>${E(b.ten)}</h4><p class="nho">Dấu hiệu: ${E(b.dau)}.</p><p>${E(b.lam)}.</p>${thanh(d, k.dieuChinh[b.id])}<ul>${d.lop.map((l, j) => `<li><i class="l${j}"></i>${E(l.ten)}<b>${tien(von * k.dieuChinh[b.id][j] / 100)}</b></li>`).join('')}</ul><p>${b.id === 'coSo' ? 'Cuối năm có' : 'Chỉnh kịp thì cuối năm có'} <b>${tien(sau(T.dc[b.id]))}</b>${b.id === 'coSo' ? '' : `, để nguyên thì ${tien(sau(T.r[b.id]))}`}.</p></div>`).join('')}</div>`;
      $('#dm-con').innerHTML = d.kieu.map((q, j) => { if (j === i) return ''; const Q = tinh(d, q); return `<article><div class="hinh">${q.ve}</div><h3>${E(q.ten)}</h3><p>${E(q.ai)}</p>${thanh(d, q.tyTrong)}<ul class="ds5">${d.lop.map((l, m) => `<li><i class="l${m}"></i>${E(l.ten)} ${q.tyTrong[m]}%<b>${tien(von * q.tyTrong[m] / 100)}</b></li>`).join('')}</ul><dl class="kt-so"><div><dt>Kỳ vọng sau 1 năm</dt><dd>${tien(sau(Q.kv))} (${pt(Q.kv)})</dd></div><div><dt>Nếu gặp năm đẹp</dt><dd>${tien(sau(Q.r.tichCuc))} (${pt(Q.r.tichCuc)})</dd></div><div><dt>Lúc thấp nhất năm xấu</dt><dd>${tien(sau(-Q.g.tieuCuc))} (${pt(-Q.g.tieuCuc)})</dd></div></dl><button type="button" class="nut nhe" data-xem="${j}">Xem kỹ danh mục ${E(q.ten)}</button></article>`; }).join('');
    };

    tl.length === d.cau.length ? ketQua() : hoi();
  }
  return { trang, quen, docTien };
})();
