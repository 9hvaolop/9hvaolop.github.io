// 9h vào lớp: điều hướng, trang, bài kiểm tra, học bạ
{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const E = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const { so, ngay } = BIEUDO, main = $('#noi-dung');
  /* ---- máy chủ: chỉ dùng khi cau-hinh.js có địa chỉ ---- */
  const MAY = window.CAU_HINH; let nguoi = null, phienMa = null;
  const goi1 = (ham, b) => fetch(`${MAY.url}/${ham}`, { method: 'POST', body: JSON.stringify(b) }).then(r => { if (!r.ok) throw Error(ham + ' ' + r.status); return r.json(); });
  const goi = (ham, b) => goi1(ham, b).catch(e => { if (ham !== 'lay' && ham !== 'toi') throw e; return new Promise(r => setTimeout(r, 900)).then(() => goi1(ham, b)); });
  const nho = {}, tai = f => nho[f] ||= (MAY ? goi('lay', { phien: phienMa, ten: f }).then(r => { if (r.loi === 'phien') { roiLop(); throw Error('hết phiên'); } if (!r.d) throw Error(f); return r.d; }) : fetch('data/' + f + '.json').then(r => { if (!r.ok) throw Error(f); return r.json(); })).catch(e => { delete nho[f]; throw e; });
  const li = a => (a || []).map(x => `<li>${E(x)}</li>`).join('');
  const bo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase();
  const pt = (p, k = 2) => `<span class="${p < 0 ? 'gi' : 'tr'}">${p < 0 ? '▼' : '▲'} ${so(Math.abs(p), k)}%</span>`;
  const TICH = '<svg viewBox="0 0 24 24" role="img" aria-label="đã xong"><path d="M4 13l5 6L21 4"/></svg>', GACH = '<svg viewBox="0 0 24 24" role="img" aria-label="sai"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  const MON = { 'nhap-mon': 'Nhập môn', 'ky-thuat': 'Phân tích kỹ thuật', ctv: 'Nghề môi giới' };
  const GD = ['Phục hồi', 'Tăng trưởng', 'Đỉnh', 'Suy giảm'];
  const gdChu = (i, day, chu = GD[i]) => i === 2 ? `<b class="dinh">${chu}</b>` : day ? `${chu}, <b class="day">vùng đáy</b>` : chu;
  let ML;

  /* ---- học bạ: có đăng nhập thì lưu theo tài khoản, không thì lưu trên trình duyệt ---- */
  let hb = { xong: {}, thi: {} }, henLuu;
  if (!MAY) try { hb = { ...hb, ...JSON.parse(localStorage.getItem('9hvaolop') || '{}') }; } catch { }
  const guiHb = () => { clearTimeout(henLuu); henLuu = null; return goi('luu_hoc_ba', { phien: phienMa, hoc_ba: hb }).then(r => { if (r.loi === 'phien') roiLop(); }).catch(() => { henLuu = setTimeout(guiHb, 15000); }); };
  const luu = () => { if (MAY) { clearTimeout(henLuu); henLuu = setTimeout(guiHb, 400); return; } try { localStorage.setItem('9hvaolop', JSON.stringify(hb)); } catch { } };
  const dsBai = () => ML.chuong.flatMap(c => c.bai.map(b => ({ ...b, c })));
  const tiep = () => dsBai().find(b => b.c.mon !== 'ctv' && !hb.xong[b.id]);
  const xongChuong = c => c.bai.filter(b => hb.xong[b.id]).length;

  /* ---- giờ Việt Nam ---- */
  const gioVN = () => { const d = new Date(Date.now() + 7 * 36e5); return { d, t: d.getUTCDay(), p: d.getUTCHours() * 60 + d.getUTCMinutes(), h: d.getUTCHours(), m: d.getUTCMinutes(), s: d.getUTCSeconds() }; };
  const THU = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const NGHI = ['2027-01-01'];
  function phien({ d, t, p }) {
    if (t === 0 || t === 6) return ['Hôm nay lớp nghỉ', 'Sàn giao dịch lại sáng thứ Hai, 9h00'];
    if (NGHI.includes(d.toISOString().slice(0, 10))) return ['Hôm nay nghỉ lễ', 'Sàn không giao dịch'];
    for (const [k, a, b] of [[540, 'Sắp vào lớp', '9h00 mở phiên ATO'], [555, 'Phiên mở cửa ATO', 'Tới 9h15 có giá mở cửa'], [690, 'Đang khớp lệnh liên tục', 'Nghỉ trưa lúc 11h30'], [780, 'Giờ nghỉ trưa', 'Vào lại lúc 13h00'], [870, 'Đang khớp lệnh liên tục', 'Phiên ATC bắt đầu 14h30'], [885, 'Phiên đóng cửa ATC', 'Tới 14h45 có giá đóng cửa'], [900, 'Giao dịch thỏa thuận', 'Tan lớp lúc 15h00']]) if (p < k) return [a, b];
    return ['Tan lớp', t === 5 ? 'Sàn mở lại sáng thứ Hai, 9h00' : 'Sàn mở lại 9h00 sáng mai'];
  }
  function veDongHo() {
    const el = $('.phai .dong'); if (!el) return;
    const g = gioVN(), x = (a, r) => `${100 + r * Math.sin(a)} ${100 - r * Math.cos(a)}`, T = Math.PI * 2;
    if (!el.dataset.s) {
      el.dataset.s = 1;
      el.innerHTML = `<circle cx="100" cy="100" r="95" fill="#a9713d"/><circle cx="100" cy="100" r="85" fill="#fbf9f0"/><path d="M100 100L${x(T * .75, 85)}A85 85 0 0 1 ${x(T * .75 + T / 48, 85)}Z" fill="#ffdc5e"/>` + [...Array(12)].map((_, i) => { const a = (i + 1) / 12 * T; return `<path d="M${x(a, 82)}L${x(a, 76)}" stroke="#1d2433" stroke-width="2"/><text x="${100 + 63 * Math.sin(a)}" y="${106 - 63 * Math.cos(a)}" text-anchor="middle" font-size="${i === 8 ? 21 : 16}" font-weight="${i === 8 ? 700 : 500}" fill="${i === 8 ? '#c81e2c' : '#1d2433'}">${i + 1}</text>`; }).join('') + `<g class="kim" stroke-linecap="round"></g><circle cx="100" cy="100" r="5" fill="#1d2433"/>`;
    }
    $('.kim', el).innerHTML = `<path d="M100 100L${x((g.h % 12 + g.m / 60) / 12 * T, 42)}" stroke="#1d2433" stroke-width="7"/><path d="M100 100L${x((g.m + g.s / 60) / 60 * T, 62)}" stroke="#1d2433" stroke-width="4.5"/><path d="M100 100L${x(g.s / 60 * T, 68)}" stroke="#c81e2c" stroke-width="1.8"/>`;
    const [a, b] = phien(g), tt = $('.phai .tt'), h = `<b>${a}</b><span>${b}</span>`;
    if (tt.dataset.h !== h) { tt.dataset.h = h; tt.innerHTML = h; }
  }
  setInterval(veDongHo, 1000);

  /* ---- mảnh dùng chung ---- */
  // mỗi ngày một câu, theo ngày Việt Nam
  const ngaySo = () => Math.floor(gioVN().d / 864e5);
  const chamNgon = () => { const [cau, ai, o] = CHAMNGON[ngaySo() % CHAMNGON.length]; return `<figure class="cham30"><figcaption>Châm ngôn hôm nay</figcaption><blockquote>${E(cau)}</blockquote><p><b>${E(ai)}</b>, ${E(o)}</p></figure>`; };
  const tua = (ten, mo = '', vet = '') => `<div class="tua"><div class="w">${vet ? `<div class="vet">${vet}</div>` : ''}<h1>${E(ten)}</h1>${mo ? `<p>${mo}</p>` : ''}</div></div>`;
  const nguon = a => `<div class="khoi"><h2>Nguồn</h2><ul class="ds">${(a || []).map(n => { const t = `<b>${E(n.ten)}</b><span>${E(n.ctck)}, ${E(n.ngay)}</span>`, u = n.drive ? 'https://drive.google.com/file/d/' + encodeURIComponent(n.drive) + '/view' : /^https:/.test(n.url || '') ? n.url : ''; return `<li>${u ? `<a href="${E(u)}" target="_blank" rel="noopener" style="display:block">${t}</a>` : `<div style="padding:12px 0">${t.replace('<b>', '<b style="display:block">')}</div>`}</li>`; }).join('')}</ul></div>`;
  const bai = (b, dangO) => `<li><a href="#b-${b.id}"${dangO === b.id ? ' aria-current="page"' : ''}><i class="o">${hb.xong[b.id] ? TICH : ''}</i><div><b>${E(b.ten)}</b>${dangO ? '' : `<span>${E(b.mo)}</span>`}</div>${dangO ? '' : `<span>${b.phut} phút</span>`}</a></li>`;
  const song = (hien, day) => {
    const Y = x => 120 - 78 * Math.sin((x / 1200) * Math.PI * 2 - Math.PI / 2 + .25), d = [...Array(121)].map((_, i) => `${i ? 'L' : 'M'}${i * 10} ${Y(i * 10).toFixed(1)}`).join('');
    return `<div class="hinh song"><svg viewBox="0 0 1200 240" role="img" aria-label="Sóng chu kỳ ngành bốn giai đoạn"><path class="d" d="M300 20V220M600 20V220M900 20V220"/><path class="c" d="${d}"/>${GD.map((g, i) => { const x = 150 + i * 300, on = i === hien; return (on ? `<circle cx="${x}" cy="${Y(x)}" r="12" class="fy"/>` : `<circle cx="${x}" cy="${Y(x)}" r="6" class="c"/>`) + `<text x="${x}" y="228" text-anchor="middle" class="${on ? i === 2 ? 'ty dinh' : day ? 'ty day' : 'ty' : 't'}" style="font-size:24px">${g}${on && day ? ', vùng đáy' : ''}</text>`; }).join('')}</svg></div>`;
  };
  // ds: [{nhan, phu, thap, giua, cao}], hien: giá hiện tại
  const thang = (ds, hien, chu, k = 0) => {
    const all = ds.flatMap(x => [x.thap, x.giua, x.cao]).filter(v => v != null).concat(hien), a = Math.min(...all), b = Math.max(...all), q = (b - a) * .04 || 1, P = v => ((v - a + q) / (b - a + 2 * q) * 100).toFixed(2) + '%';
    return `<div class="moc"><div class="hien"><span></span><div class="ray"><em style="left:${P(hien)}">${chu} ${so(hien, k)}</em></div></div>${ds.map(x => `<div><div><b>${E(x.nhan)}</b><small>${E(x.phu)}</small></div><div class="ray"><u style="left:${P(hien)}"></u>${x.thap != null && x.cao != null ? `<s style="left:${P(x.thap)};right:calc(100% - ${P(x.cao)})"></s>` : ''}<b class="${x.giua < hien ? 'd' : ''}" style="left:${P(x.giua)}"></b><em style="left:${P(x.giua)}">${so(x.giua, k)} (${x.giua < hien ? '−' : '+'}${so(Math.abs(x.giua / hien - 1) * 100, 0)}%)</em></div></div>`).join('')}</div>`;
  };
  const spark = a => { const l = Math.min(...a), h = Math.max(...a) - l || 1; return `<svg class="spark" viewBox="0 0 110 34" aria-hidden="true" style="stroke:var(--${a.at(-1) < a[0] ? 'do' : 'tang'})"><path d="${a.map((v, i) => `${i ? 'L' : 'M'}${(i / (a.length - 1) * 108 + 1).toFixed(1)} ${(31 - (v - l) / h * 28).toFixed(1)}`).join('')}"/></svg>`; };

  /* ---- bài kiểm tra ---- */
  const cauHoi = (ds, ten) => ds.map((q, i) => `<fieldset data-q="${i}"><legend>Câu ${i + 1}. ${E(q.hoi)}</legend><div class="chon">${q.chon.map((c, j) => `<label for="q-${ten}-${i}-${j}"><input type="radio" id="q-${ten}-${i}-${j}" name="q-${ten}-${i}" value="${j}"><span>${E(c)}</span><i></i></label>`).join('')}</div></fieldset>`).join('');
  const loiPhe = d => d >= 9 ? 'Giỏi lắm. Bài này em đã nắm chắc.' : d >= 7 ? 'Khá. Xem lại câu sai rồi học tiếp.' : d >= 5 ? 'Tạm được. Đọc lại phần Ghi vào vở nhé.' : 'Chưa đạt. Đọc lại bài rồi làm lại, không sao cả.';
  function ganKiemTra(form, ds, xong) {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const chon = ds.map((_, i) => $(`[data-q="${i}"] :checked`, form)), thieu = chon.findIndex(x => !x), bao = $('.bao', form);
      if (thieu >= 0) { bao.textContent = `Còn câu ${thieu + 1} chưa trả lời.`; $(`[data-q="${thieu}"] input`, form).focus(); return; }
      let dung = 0;
      ds.forEach((q, i) => {
        const f = $(`[data-q="${i}"]`, form), v = +chon[i].value; if (v === q.dung) dung++;
        f.classList.add('cham-xong');
        $$('label', f).forEach((l, j) => { $('input', l).disabled = true; if (j === q.dung) { l.classList.add('dung'); $('i', l).innerHTML = TICH.replace('đã xong', 'đáp án đúng'); } else if (j === v) { l.classList.add('sai'); $('i', l).innerHTML = GACH; } });
        f.insertAdjacentHTML('beforeend', `<p class="giai">${E(q.giai)}</p>`);
      });
      const d = Math.round(dung / ds.length * 100) / 10;
      $('.nop', form).outerHTML = `<div class="diem" role="status"><div class="d">${so(d, 1)}</div><div class="lp">${loiPhe(d)}</div></div>`;
      bao.textContent = `Đúng ${dung} trên ${ds.length} câu.`;
      xong(d, form);
    });
  }
  const nop = '<p class="bao nho" aria-live="polite"></p><button class="nut nop">Nộp bài</button>';

  /* ---- các trang ---- */
  const T = {};
  T['trang-chu'] = () => {
    const g = gioVN(), t = tiep(), v = ML.vnindex, daHoc = Object.keys(hb.xong).length > 0, N = ML.vnSp, lo = Math.min(...N.map(x => x[2])), hi = Math.max(...N.map(x => x[1])), Y = x => 8 + (hi - x) / (hi - lo) * 134;
    const nen = `<svg viewBox="0 0 560 150" role="img" aria-label="Nến VN-Index 45 phiên gần nhất">${N.map((x, i) => { const X = 8 + i * 12.3, a = Y(Math.max(x[0], x[3])), b = Y(Math.min(x[0], x[3])), k = x[3] >= x[0] ? 'g' : 'r'; return `<path class="${k}" style="stroke-width:1.6" d="M${X} ${Y(x[1])}V${Y(x[2])}"/><rect class="${k}" x="${X - 3.6}" y="${a}" width="7.2" height="${Math.max(1.5, b - a)}" style="stroke-width:1.2" fill="${k === 'g' ? '#1d4a3c' : '#ff9d94'}"/>`; }).join('')}</svg>`;
    // thời khóa biểu: ba luồng, bỏ qua bài đã học
    const A = dsBai().filter(b => !hb.xong[b.id]), nm = A.filter(b => b.c.mon === 'nhap-mon'), kt = A.filter(b => b.c.mon === 'ky-thuat'), hom = g.t >= 1 && g.t <= 5 ? g.t : 1, xoay = [0, 1, 2, 3, 4], ng = ML.nganh, off = Math.floor(Date.now() / 6048e5);
    const o = (u, m, s) => `<a href="#${u}"><small>${m}</small>${E(s)}</a>`;
    const tkb = xoay.map(i => { const a = nm[i] || kt[i + 5] || kt[i], b = kt[i] || nm[i + 5], n = ng[(off * 5 + i) % ng.length]; return `<div${i + 1 === g.t ? ' class="nay"' : ''}><h3>${THU[i + 1]}${i + 1 === g.t ? ', hôm nay' : ''}</h3>${a ? o('b-' + a.id, MON[a.c.mon], a.ten) : o('hoc-ba', 'Ôn tập', 'Xem lại học bạ')}${o('n-' + n.id, 'Ngành', n.ten)}${b ? o('b-' + b.id, MON[b.c.mon], b.ten) : o('hoc-ba', 'Ôn tập', 'Xem lại học bạ')}</div>`; }).join('');
    const [s0, ...sk] = ML.suKien;
    main.innerHTML = `<div class="bang-lon"><div class="w"><div><p class="ngay">${THU[g.t]}, ngày ${g.d.getUTCDate()} tháng ${g.d.getUTCMonth() + 1} năm ${g.d.getUTCFullYear()}</p><h1>9h vào lớp</h1><p class="mota">Học chứng khoán từ phiên đầu tiên tới lúc tự phân tích được một doanh nghiệp.</p>
      ${t ? `<dl class="homnay"><dt>Môn</dt><dd>${E(MON[t.c.mon])}, ${E(t.c.ten.toLowerCase())}</dd><dt>Bài</dt><dd>${E(t.ten)}</dd></dl>` : ''}<div class="nuts"><a class="nut" href="#${t ? 'b-' + t.id : 'hoc-ba'}">${t ? daHoc ? 'Học tiếp' : 'Vào học bài đầu tiên' : 'Xem học bạ'}</a><a class="nut nhe" href="#co-phieu">Tra hồ sơ cổ phiếu</a><a class="nut nhe" href="#danh-muc-mau">Xem danh mục mẫu</a></div></div>
      <div class="phai"><svg class="dong" viewBox="0 0 200 200" role="img" aria-label="Đồng hồ giờ Việt Nam"></svg><div class="tt"></div><figure class="nenphan"><figcaption>VN-Index ${so(v.gia)} điểm ${v.pt < 0 ? '▼' : '▲'} ${so(Math.abs(v.pt))}%, đóng cửa ${ngay(v.ngay)}</figcaption>${nen}</figure></div></div></div><div class="khay" aria-hidden="true"><i style="left:12%;width:54px"></i><i style="left:17%;width:38px;background:#ffdc5e"></i><i style="left:74%;width:96px;height:15px;top:-13px;background:#3b4654;border-bottom:5px solid #c9b48a"></i></div>
    <section class="w"><h2>Bảng tin</h2><div class="tin"><div class="chinh"><span>${E(s0.ngay)}</span><h3>${E(s0.ten)}</h3><p>${E(s0.tomTat)}</p><a href="#sk-${s0.id}">Đọc điều gì thay đổi với bạn</a></div><ul class="ds">${sk.slice(0, 6).map(s => `<li><a href="#sk-${s.id}"><span>${E(s.ngay)}</span><b>${E(s.ten)}</b></a></li>`).join('')}</ul></div></section>
    <div class="dai"><section class="w"><h2>Thời khóa biểu tuần này</h2><p class="nho">Mỗi ngày ba tiết, khoảng 20 phút. Học xong bài nào, bảng tự xếp bài kế tiếp.</p><div class="tkb">${tkb}</div></section></div>
    <section class="w"><h2>Lấy vở ra</h2><div class="vo-ds">${ML.chuong.filter(c => c.mon !== 'ctv').map(vo).join('')}</div></section>
    <div class="dai"><section class="w"><h2>${ML.nganh.length} ngành đang ở đâu trong chu kỳ?</h2>${song(-1)}<div class="gd4">${GD.map((x, i) => `<div><h3>${gdChu(i)}, ${ML.nganh.filter(n => n.gd === i).length} ngành</h3>${ML.nganh.filter(n => n.gd === i).map(n => `<a href="#n-${n.id}">${E(n.ten)}${n.day ? ', <b class="day">vùng đáy</b>' : ''}</a>`).join('')}</div>`).join('')}</div></section></div>
    <section class="w"><h2>Các công ty chứng khoán nhìn VN-Index 2027 thế nào?</h2>${kichBan()}<p class="nho">Chấm là kịch bản cơ sở, thanh là khoảng từ thấp tới tích cực. Mức tăng tính trên giá đóng cửa ${ngay(v.ngay)}. <a href="#vi-mo">Đọc giả định phía sau</a></p></section>
    ${ML.noiBo ? `<div class="dai"><section class="w"><h2>Đường đi của cộng tác viên</h2><ol class="thang5"></ol><a class="nut" href="#ctv">Vào khu cộng tác viên</a></section></div>` : ''}`;
    veDongHo();
    if (ML.noiBo) tai('ctv').then(c => { const el = $('.thang5'); if (el) el.innerHTML = c.capDo.map(x => `<li><b>${E(x.ten)}</b>${E(x.vai)}</li>`).join(''); });
  };
  const vo = c => { const x = xongChuong(c); return `<a class="vo ${c.mon === 'ky-thuat' ? 'kt' : c.mon}" href="#ch-${c.id}"><div class="nhan"><small>Môn: ${E(MON[c.mon])}</small><b>${E(c.ten)}</b></div><div class="td">${x} trên ${c.bai.length} bài<div class="vach"><i style="width:${x / c.bai.length * 100}%"></i></div></div></a>`; };
  const kichBan = () => thang(ML.kichBan.filter(k => k.v.coSo).map(k => ({ nhan: k.ctck, phu: k.ngay, thap: k.v.thapNhat, giua: k.v.coSo, cao: k.v.tichCuc })), ML.vnindex.gia, 'Hiện tại');

  const dsChuong = mon => ML.chuong.filter(c => mon.includes(c.mon)).map(c => { const d = hb.thi[c.id]; return `<div class="chuong" id="ch-${c.id}"><div class="trai"><h2>${E(c.ten)}</h2><p>${xongChuong(c)} trên ${c.bai.length} bài đã học${d ? `. Điểm cao nhất ${so(d.diem, 1)}` : ''}</p><a class="nut nhe" href="#kt-${c.id}">Làm bài kiểm tra chương</a></div><ul class="bai">${c.bai.map(b => bai(b)).join('')}</ul></div>`; }).join('');
  T['bai-hoc'] = () => { const n = dsBai().filter(b => b.c.mon !== 'ctv'); main.innerHTML = tua('Bài học', `${n.length} bài, mỗi bài 5 tới 8 phút. Cuối bài có câu hỏi, cuối chương có bài kiểm tra 10 câu.`) + `<section class="w"><div>${dsChuong(['nhap-mon', 'ky-thuat'])}</div></section>`; };
  T.ch = id => { const c = ML.chuong.find(c => c.id === id); if (!c) return khong(); (c.mon === 'ctv' ? T.ctv() : (T['bai-hoc'](), Promise.resolve())).then(() => $('#ch-' + id)?.scrollIntoView()); return true; };
  T.b = async id => {
    const ds = dsBai(), i = ds.findIndex(b => b.id === id); if (i < 0) return khong();
    const b = ds[i], c = b.c, n = (await tai('bai/' + c.id))[id], sau = ds[i + 1]?.c.mon === c.mon ? ds[i + 1] : null, cuoiChuong = c.bai.at(-1).id === id;
    main.innerHTML = tua(b.ten, E(`${b.phut} phút đọc`), `<a href="#ch-${c.id}">${E(c.ten)}</a>`) + `<div class="w hoc"><article><p class="mobai">${E(b.mo)}</p>${n.h}<div class="ghivo"><h2>Ghi vào vở</h2><ul>${li(n.vo)}</ul></div>
      <form class="kiemtra" novalidate><h2>Trả bài</h2><p class="nho">${n.hoi.length} câu. Nộp bài là tính đã học xong.</p>${cauHoi(n.hoi, id)}${nop}</form>
      <div class="sau">${i && ds[i - 1].c.mon === c.mon ? `<a class="nut nhe" href="#b-${ds[i - 1].id}">Bài trước</a>` : '<span></span>'}${cuoiChuong ? `<a class="nut" href="#kt-${c.id}">Kiểm tra cuối chương</a>` : sau ? `<a class="nut" href="#b-${sau.id}">Bài tiếp: ${E(sau.ten)}</a>` : ''}</div></article>
      <aside class="ben"><h2>${E(c.ten)}</h2><ul class="bai">${c.bai.map(x => bai(x, id)).join('')}</ul></aside></div>`;
    $$('[data-tool]').forEach(CONGCU.gan); $$('[data-bd]').forEach(el => BIEUDO.ve(el, n.bd[el.dataset.bd]));
    ganKiemTra($('.kiemtra'), n.hoi, () => { hb.xong[id] = Date.now(); luu(); $('.ben [aria-current] .o').innerHTML = TICH; });
  };
  const xao = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  T.kt = async id => {
    const c = ML.chuong.find(c => c.id === id); if (!c) return khong();
    const b = await tai('bai/' + id), ds = xao(Object.values(b).flatMap(x => x.hoi)).slice(0, 10);
    main.innerHTML = tua('Bài kiểm tra: ' + c.ten, `${ds.length} câu lấy ngẫu nhiên trong chương. Từ 7 điểm là qua.`, `<a href="#ch-${id}">${E(c.ten)}</a>`) + `<div class="w hoc"><form class="kiemtra" style="border:0;margin:0;padding:0" novalidate>${cauHoi(ds, 'thi')}${nop}</form></div>`;
    ganKiemTra($('.kiemtra'), ds, (d, f) => {
      const cu = hb.thi[id]; if (!cu || d > cu.diem) hb.thi[id] = { diem: d, ngay: Date.now() }; luu();
      f.insertAdjacentHTML('beforeend', `<div class="nuts"><button type="button" class="nut" id="lam-lai">Làm đề khác</button><a class="nut nhe" href="#hoc-ba">Xem học bạ</a></div>`);
      $('#lam-lai').onclick = () => { T.kt(id); scrollTo(0, 0); }; $('.diem', f).scrollIntoView({ block: 'center' });
    });
  };
  T['hoc-ba'] = () => {
    const C = ML.chuong, ds = dsBai(), x = ds.filter(b => hb.xong[b.id]).length, d = Object.entries(hb.thi).filter(([k]) => C.some(c => c.id === k)).map(([, v]) => v.diem), t = tiep();
    main.innerHTML = tua(nguoi ? 'Học bạ của ' + nguoi.ten : 'Học bạ', nguoi ? 'Điểm và tiến độ lưu theo tài khoản, đổi máy vẫn còn.' : 'Điểm và tiến độ được lưu trên trình duyệt này. Đổi máy hoặc xóa dữ liệu trình duyệt thì học bạ trống lại.') + `<section class="w"><div class="hb"><div class="tong"><div><b>${x} / ${ds.length}</b>bài đã học</div><div><b>${d.length} / ${C.length}</b>chương đã kiểm tra</div><div><b>${d.length ? so(d.reduce((a, v) => a + v, 0) / d.length, 1) : 'Chưa có'}</b>điểm trung bình</div></div>
      <table><thead><tr><th scope="col">Chương</th><th scope="col">Bài đã học</th><th scope="col">Điểm cao nhất</th></tr></thead><tbody>${C.map(c => `<tr><th scope="row"><a href="#ch-${c.id}">${E(c.ten)}</a></th><td>${xongChuong(c)} / ${c.bai.length}</td><td>${hb.thi[c.id] ? `<span class="bd">${so(hb.thi[c.id].diem, 1)}</span>` : `<a href="#kt-${c.id}">Làm bài</a>`}</td></tr>`).join('')}</tbody></table></div>
      <div class="sau">${t ? `<a class="nut" href="#b-${t.id}">Học tiếp: ${E(t.ten)}</a>` : '<b>Bạn đã học hết các bài.</b>'}<button type="button" class="nut nhe" id="xoa-hb">Xóa học bạ</button>${nguoi ? '<button type="button" class="nut nhe" id="thoat">Đăng xuất</button>' : ''}</div></section>`;
    if (nguoi) $('#thoat').onclick = async () => { if (henLuu) await guiHb(); goi('dang_xuat', { phien: phienMa }).catch(() => { }); history.replaceState(null, '', '#trang-chu'); roiLop(); };
    $('#xoa-hb').onclick = e => { const b = e.currentTarget; if (b.dataset.s) { hb = { xong: {}, thi: {} }; luu(); T['hoc-ba'](); } else { b.dataset.s = 1; b.textContent = 'Bấm lần nữa để xóa hết'; } };
  };

  /* ngành */
  T.nganh = () => { main.innerHTML = tua('Phân tích ngành', `${ML.nganh.length} ngành. Mỗi ngành có đặc điểm, chuỗi giá trị, chu kỳ, chỉ số cần theo dõi và số liệu tới tháng 12/2026.`) + `<section class="w"><div class="nganh-ds">${ML.nganh.map(n => `<a href="#n-${n.id}"><h3>${E(n.ten)}</h3><p>${E(n.motCau)}</p><span class="nho">${gdChu(n.gd, n.day)} · ${n.ma.slice(0, 6).map(E).join(', ')}</span></a>`).join('')}</div></section>`; };
  T.n = async id => {
    if (!ML.nganh.some(n => n.id === id)) return khong();
    const n = await tai('nganh/' + id), co = new Set(ML.cp.map(c => c.ma)), D = { tot: ['▲', 'tr'], xau: ['▼', 'gi'], haiChieu: ['↕', ''] };
    main.innerHTML = tua('Ngành ' + n.ten.toLowerCase().replace(/^(fdi|cntt)/, s => s.toUpperCase()), E(n.motCau), `<a href="#nganh">Phân tích ngành</a> · cập nhật ${E(n.capNhat)}`) + `<section class="w">
      <div class="khoi"><h2>Tiền đi qua những khâu nào</h2><ol class="chuoi">${n.chuoiGiaTri.map(x => `<li>${E(x)}</li>`).join('')}</ol></div>
      <div class="khoi"><h2>Đặc điểm</h2><ul>${li(n.dacDiem)}</ul></div>
      <div class="khoi"><h2>Chu kỳ ngành</h2><p style="max-width:75ch">${E(n.chuKy.moTa)}</p>${song(n.chuKy.hienTai, n.chuKy.day)}<div class="gd4">${n.chuKy.giaiDoan.map((g, i) => `<div class="${i === n.chuKy.hienTai ? 'on' : ''}"><h3>${i === n.chuKy.hienTai ? gdChu(i, n.chuKy.day, E(g.ten)) + ', hiện tại' : E(g.ten)}</h3><p>${E(g.dauHieu)}</p></div>`).join('')}</div><p style="max-width:75ch;margin-top:18px"><b>Vì sao xếp ở đây:</b> ${E(n.chuKy.viSao)}</p><p class="nho">Vị trí trên sóng do lớp tự xếp từ số liệu, không phải kết luận của công ty chứng khoán.</p></div>
      <div class="khoi"><h2>Số liệu mới nhất</h2><div class="solieu">${n.soLieu.map(s => `<div><span>${E(s.nhan)}</span><b>${E(s.giaTri)}</b><span class="nho">${E(s.ky)}. ${E(s.nguon)}</span></div>`).join('')}</div></div></section>
      <div class="dai"><section class="w hai"><div class="khoi"><h2>Điều gì làm ngành lên xuống</h2><ul class="luc">${n.dongLuc.map(x => `<li><span class="${D[x.tacDong][1]}" title="${{ tot: 'có lợi', xau: 'bất lợi', haiChieu: 'hai chiều' }[x.tacDong]}">${D[x.tacDong][0]}</span><div><b>${E(x.yeuTo)}</b>${E(x.giaiThich)}</div></li>`).join('')}</ul></div><div class="khoi"><h2>Chỉ số phải biết đọc</h2>${n.chiSo.map((c, i) => `<details${i ? '' : ' open'}><summary>${E(c.ten)}${c.tenDay && c.tenDay !== c.ten ? `, ${E(c.tenDay.toLowerCase() === c.tenDay ? c.tenDay : c.tenDay[0].toLowerCase() + c.tenDay.slice(1))}` : ''}</summary><div><p>${E(c.nghia)}</p><p><b>Cách đọc:</b> ${E(c.cachDoc)}</p>${c.luuY ? `<p><b>Lưu ý:</b> ${E(c.luuY)}</p>` : ''}</div></details>`).join('')}</div></section></div>
      <section class="w"><div class="hai"><div class="khoi"><h2>Triển vọng</h2><ul>${li(n.trienVong)}</ul></div><div class="khoi"><h2>Rủi ro</h2><ul>${li(n.ruiRo)}</ul></div></div>
      <div class="khoi" style="margin-top:44px"><h2>Doanh nghiệp trong ngành</h2><ul class="dn">${n.doanhNghiep.map(d => `<li>${co.has(d.ma) ? `<a class="m" href="#c-${d.ma.toLowerCase()}">${E(d.ma)}</a>` : `<span class="m">${E(d.ma)}</span>`}<div><b>${E(d.ten)}.</b> ${E(d.dacDiem)}</div></li>`).join('')}</ul></div>
      <form class="kiemtra" style="max-width:740px" novalidate><h2>Trả bài</h2>${cauHoi(n.cauHoi, 'n')}${nop}</form><div style="margin-top:44px">${nguon(n.nguon)}</div></section>`;
    ganKiemTra($('.kiemtra'), n.cauHoi, () => { });
  };

  /* cổ phiếu */
  let loc = { q: '', n: '', x: 'ma' };
  T['co-phieu'] = () => {
    main.innerHTML = tua('Hồ sơ cổ phiếu', `${ML.cp.length} doanh nghiệp. Giá đóng cửa ${ngay(ML.ngayGia)}, đơn vị nghìn đồng, đã điều chỉnh cổ tức và chia tách.`) + `<section class="w"><div class="loc"><label for="loc-q">Mã hoặc tên<input id="loc-q" type="search" value="${E(loc.q)}" placeholder="Ví dụ: FPT" autocomplete="off"></label><label for="loc-n">Ngành<select id="loc-n"><option value="">Tất cả</option>${ML.nganh.filter(n => ML.cp.some(c => c.nganh === n.id)).map(n => `<option value="${n.id}"${loc.n === n.id ? ' selected' : ''}>${E(n.ten)}</option>`).join('')}</select></label><label for="loc-x">Xếp theo<select id="loc-x">${[['ma', 'Mã A tới Z'], ['m1', 'Tăng nhiều nhất 1 tháng'], ['y1', 'Tăng nhiều nhất 1 năm'], ['dinh', 'Gần đỉnh 1 năm nhất']].map(([v, t]) => `<option value="${v}"${loc.x === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div><div class="bangcp"><div class="hd"><span>Mã</span><span>Doanh nghiệp</span><span>60 phiên</span><span>Giá</span><span>1 tháng</span><span>So với đỉnh năm</span></div><div id="ds-cp" aria-live="polite"></div></div></section>`;
    const ve = () => {
      loc = { q: $('#loc-q').value, n: $('#loc-n').value, x: $('#loc-x').value }; const q = bo(loc.q.trim()), dinh = c => (c.k.gia / c.k.cao - 1) * 100;
      const ds = ML.cp.filter(c => (!loc.n || c.nganh === loc.n) && (!q || bo(c.ma + ' ' + c.ten).includes(q))).sort((a, b) => loc.x === 'ma' ? a.ma < b.ma ? -1 : 1 : loc.x === 'dinh' ? dinh(b) - dinh(a) : b.k[loc.x] - a.k[loc.x]);
      $('#ds-cp').innerHTML = ds.map(c => `<a class="r" href="#c-${c.ma.toLowerCase()}"><b>${c.ma}</b><span>${E(c.ten)}<small>${E(ML.nganh.find(n => n.id === c.nganh).ten)}</small></span>${spark(c.sp)}<span>${so(c.k.gia)}</span><span>${pt(c.k.m1, 1)}</span><span>−${so(Math.abs(dinh(c)), 1)}%</span></a>`).join('') || '<p>Chưa có hồ sơ khớp. Thử bỏ bớt bộ lọc.</p>';
    };
    $('.loc').addEventListener('input', ve); ve();
  };
  T.c = async id => {
    const m = ML.cp.find(c => c.ma.toLowerCase() === id); if (!m) return khong();
    const c = await tai('cp/' + id), k = m.k, ng = ML.nganh.find(n => n.id === c.nganh), f = c.taiChinh, gm = s => { const x = String(s).match(/\d{1,3}(\.\d{3})+/); return x ? +x[0].replace(/\./g, '') / 1000 : null; }, moi = d => { const [y, t] = d.ngay.split('/').reverse(), [a, b] = k.ngay.split('-'); return (a - y) * 12 + (b - t) <= 6; }, dg = c.dinhGia.filter(d => gm(d.giaMucTieu) && moi(d)), so1 = (v, t) => `<div><dt>${t}</dt><dd>${v}</dd></div>`;
    const vt = (a, n) => a == null ? '–' : `${so(a)} (giá ${k.gia >= a ? 'trên' : 'dưới'} ${so(Math.abs(k.gia / a - 1) * 100, 1)}%)`;
    main.innerHTML = `<div class="tua"><div class="w"><div class="vet"><a href="#co-phieu">Hồ sơ cổ phiếu</a> · <a href="#n-${c.nganh}">${E(ng.ten)}</a> · ${E(c.san)}</div><div class="dau-cp"><div><h1>${c.ma}</h1><p class="ten">${E(c.ten)}</p></div><div class="gia"><b>${so(k.gia)}</b> ${pt(k.pt)}<span class="nh">nghìn đồng, đóng cửa ${ngay(k.ngay)}</span></div></div><p>${E(c.motCau)}</p></div></div>
      <section class="w"><div class="hai lech"><div><div class="chip" role="group" aria-label="Khoảng thời gian">${[[62, '3 tháng'], [125, '6 tháng'], [250, '1 năm'], [500, '2 năm']].map(([n, t]) => `<button type="button" id="kh-${n}" data-n="${n}" aria-pressed="${n === 125}">${t}</button>`).join('')}</div><figure class="bieudo" style="margin:0"></figure></div>
      <div><h2>Kỹ thuật</h2><dl class="kt-so">${so1(pt(k.m1, 1), '1 tháng')}${so1(pt(k.y1, 1), '1 năm')}${so1(`${so(k.thap)} tới ${so(k.cao)}`, 'Vùng giá 1 năm')}${so1(vt(k.ma20), 'MA20')}${so1(vt(k.ma50), 'MA50')}${so1(vt(k.ma200), 'MA200')}${so1(`${k.rsi}${k.rsi >= 70 ? ', vùng quá mua' : k.rsi <= 30 ? ', vùng quá bán' : ''}`, 'RSI 14')}${so1(`${so(k.kl / k.kl20, 1)} lần (${BIEUDO.kl(k.kl)} cổ phiếu)`, 'Khối lượng so với 20 phiên')}</dl><p class="nho" style="margin-top:12px">Chưa biết đọc? <a href="#b-xu-huong">Học bài Xu hướng</a></p></div></div></section>
      ${dg.length ? `<div class="dai"><section class="w"><h2>Giá mục tiêu so với giá hiện tại</h2>${thang(dg.map(d => ({ nhan: d.ctck, phu: d.ngay + (d.khuyenNghi && d.khuyenNghi !== '–' ? ', ' + d.khuyenNghi : ''), giua: d.giaQuyDoi ? d.giaQuyDoi / 1000 : gm(d.giaMucTieu) })), k.gia, 'Giá', 1)}<p class="nho">Nghìn đồng. Giá mục tiêu do từng công ty chứng khoán đưa ra vào ngày ghi bên cạnh.${dg.some(d => d.giaQuyDoi) ? ' Mức đặt trước ngày chia cổ phiếu đã được quy đổi về giá sau chia.' : ''}</p></section></div>` : ''}
      <section class="w"><div class="hai"><div class="khoi luandiem"><h2>Luận điểm đầu tư</h2><ul>${li(c.luanDiem)}</ul></div><div class="khoi dksai"><h2>Khi nào luận điểm sai</h2><ul>${li(c.dieuKienSai)}</ul><p class="nho">Các ngưỡng do lớp tự đặt từ số liệu hiện tại.</p></div></div>
      <div class="hai" style="margin-top:44px"><div class="khoi"><h2>Kiếm tiền thế nào</h2><ul>${li(c.moHinh)}</ul></div><div class="khoi">${c.coCau ? `<h2>Cơ cấu doanh thu</h2><div class="tl">${c.coCau.muc.map(x => `<div><span>${E(x.ten)}</span><i style="width:${Math.max(0, x.tyTrong) / Math.max(...c.coCau.muc.map(y => y.tyTrong)) * 100}%"></i><b>${so(x.tyTrong, 1)}%</b></div>`).join('')}</div><p class="nho">${E(c.coCau.donVi)}, ${E(c.coCau.ky)}. ${E(c.coCau.nguon)}</p>` : `<h2>Lợi thế</h2><ul>${li(c.loiThe)}</ul>`}</div></div>
      <div class="khoi" style="margin-top:44px"><h2>Tài chính</h2><div class="scroll"><table class="so"><thead><tr><th scope="col"></th>${f.ky.map(x => `<th scope="col">${E(x)}</th>`).join('')}</tr></thead><tbody>${f.dong.map(r => `<tr><th scope="row" class="name">${E(r.ten)}</th>${r.so.map(x => `<td>${E(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><ul style="margin-top:16px">${li(f.nhanXet)}</ul><p class="nho">Nguồn: ${E(f.nguon)}</p></div></section>
      <div class="dai"><section class="w hai">${c.coCau ? `<div class="khoi"><h2>Lợi thế</h2><ul>${li(c.loiThe)}</ul></div>` : ''}<div class="khoi"><h2>Triển vọng</h2><ul>${li(c.trienVong)}</ul></div><div class="khoi"><h2>Rủi ro</h2><ul>${li(c.ruiRo)}</ul></div><div class="khoi"><h2>Định giá của các bên</h2>${c.dinhGia.map(d => `<details><summary>${E(d.ctck)}, ${E(d.ngay)}: ${E(d.giaMucTieu === '–' ? 'không nêu giá' : d.giaMucTieu + ' đồng')}</summary><div>${d.phuongPhap && d.phuongPhap !== '–' ? `<p><b>Cách tính:</b> ${E(d.phuongPhap)}</p>` : '<p>Báo cáo không nêu rõ cách tính.</p>'}${d.ghiChu ? `<p>${E(d.ghiChu)}</p>` : ''}</div></details>`).join('')}</div></section></div>
      <section class="w"><div class="hai"><div class="khoi"><h2>Cổ đông lớn</h2><div class="tl">${c.coDong.muc.map(x => `<div><span>${E(x.ten)}</span><i style="width:${Math.min(100, x.tyLe)}%"></i><b>${so(x.tyLe, 2)}%</b></div>`).join('')}</div><p class="nho">Số liệu ngày: ${E(c.coDong.ngay)}</p></div><div class="khoi"><h2>Ban lãnh đạo</h2><dl class="kt-so">${c.lanhDao.map(x => `<div><dt>${E(x.chucVu)}</dt><dd>${E(x.ten)}</dd></div>`).join('')}</dl></div><div class="khoi"><h2>Lịch sử</h2><ul class="moc-ls">${li(c.lichSu)}</ul></div>${nguon(c.nguon)}</div></section>`;
    const bd = $('.bieudo'), ma = Object.fromEntries([20, 50].map(n => [n, BIEUDO.tb(c.nen, n)])), ve = n => { const s = Math.max(0, c.nen.length - n); BIEUDO.ve(bd, { ma: c.ma, nen: c.nen.slice(s), tb: Object.fromEntries(Object.entries(ma).map(([k, v]) => [k, v.slice(s)])) }); };
    $$('.chip button').forEach(b => b.onclick = () => { $$('.chip button').forEach(x => x.setAttribute('aria-pressed', x === b)); ve(+b.dataset.n); }); ve(125);
  };

  /* danh mục mẫu */
  T['danh-muc-mau'] = async () => DANHMUC.trang(main, await tai('danh-muc-mau'), { E, tua, nguon });

  /* thông điệp: mỗi ngày một lá thư, đi vòng qua các ngăn */
  T['thong-diep'] = async () => {
    const d = await tai('thong-diep'), N = d.nhom, tong = N.length * N[0].thu.length, k0 = ngaySo(), g = gioVN().d;
    const thu = k => { k %= tong; return { n: k % N.length, chu: N[k % N.length].thu[Math.floor(k / N.length)] }; };
    main.innerHTML = tua('Thông điệp', 'Mỗi ngày một lá thư ngắn gửi cho chính mình. Đọc xong, hít một hơi rồi vào việc.') + `<section class="w thudoc"><div><article class="lathu" aria-live="polite"></article><div class="nuts"><button class="nut" id="thu-khac">Mở một lá thư khác</button><button class="nut vien" id="thu-nay" hidden>Về thư hôm nay</button></div></div>${chamNgon()}</section>
      <div class="dai"><section class="w"><h2>${N.length} ngăn thư</h2><p>Hôm nay cần điều gì thì mở ngăn đó.</p><div class="chip" role="group" aria-label="Chọn ngăn thư">${N.map((x, i) => `<button type="button" data-n="${i}">${E(x.ten)}</button>`).join('')}</div><div id="ngan"></div></section></div>
      <section class="w"><p class="loichuc">Mong những dòng này đem tới cho anh chị em một chút thư giãn sau những con số, những toan tính thường nhật. Đầu tư là chuyện lâu dài, muốn đi đường dài, tâm trí cần sự bình thản. Chúc cho tất cả nhà đầu tư đồng hành với em trên thị trường đều phát triển, tăng trưởng, cả về vật chất lẫn tinh thần.</p></section>`;
    let k = k0;
    const moThu = () => { const t = thu(k), nay = k === k0; $('.lathu').innerHTML = `<p class="ngaythu">${nay ? `Thư ngày ${g.getUTCDate()} tháng ${g.getUTCMonth() + 1}` : 'Một lá thư khác'}<span>${E(N[t.n].ten)}</span></p><p class="chuthu">${E(t.chu)}</p>`; $('#thu-nay').hidden = nay; };
    const moNgan = i => { $$('.chip button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.n === i)); const x = N[i]; $('#ngan').innerHTML = `<blockquote class="trichsach">${E(x.trich.chu)}<cite>${E(d.sach.ten)}, ${E(d.sach.tacGia)}, thư số ${x.trich.so}</cite></blockquote><ol class="dsthu">${x.thu.map(s => `<li>${E(s)}</li>`).join('')}</ol>`; };
    $('#thu-khac').onclick = () => { let m; do m = k0 + 1 + Math.floor(Math.random() * (tong - 1)); while (m === k); k = m; moThu(); };
    $('#thu-nay').onclick = () => { k = k0; moThu(); $('#thu-khac').focus(); };
    $$('.chip button').forEach(b => b.onclick = () => moNgan(+b.dataset.n));
    moThu(); moNgan(thu(k0).n);
  };

  /* vĩ mô */
  T['vi-mo'] = async () => {
    const v = await tai('vimo'), C = v.chienLuoc;
    main.innerHTML = tua('Vĩ mô', 'Tám yếu tố kéo thị trường, những sự kiện đang diễn ra và kịch bản cho năm 2027.', `cập nhật ${E(v.viMo.capNhat)}`) + `<section class="w"><h2>Tình hình lúc này</h2><ul style="max-width:78ch;margin-top:14px">${li(v.viMo.tomTat)}</ul></section>
      <section class="w" style="padding-top:0"><div class="vm">${v.viMo.chiTieu.map(x => `<a href="#v-${x.id}"><h3>${E(x.ten)}</h3><b>${E(x.hienTai.giaTri)}</b><span class="nho">${E(x.hienTai.ky)}. ${E(x.hienTai.nguon)}</span></a>`).join('')}</div></section>
      <div class="dai"><section class="w"><h2>Sự kiện và bài học</h2><ul class="ds" style="margin-top:18px">${v.suKien.muc.map(s => `<li><a href="#sk-${s.id}"><span>${E(s.ngay)}</span><div><b>${E(s.ten)}</b><br><span>${E(s.tomTat)}</span></div></a></li>`).join('')}</ul></section></div>
      <section class="w"><h2>VN-Index 2027 theo từng công ty chứng khoán</h2>${kichBan()}<p class="nho">VPBankS đưa ra vùng điểm, số ở đây là điểm giữa vùng.</p><div style="margin-top:20px">${C.kichBan.map(k => `<details><summary>${E(k.ctck)}, ${E(k.ngay)}</summary><div><p>${E(k.luanDiem)}</p><p><b>Lợi nhuận:</b> ${E(k.tangTruongLoiNhuan)}</p><p><b>P/E mục tiêu:</b> ${E(k.peMucTieu)}</p><p><b>Ngành ưa thích:</b> ${k.nganhUaThich.map(E).join('; ')}</p></div></details>`).join('')}</div>
      <div class="hai" style="margin-top:44px"><div class="khoi"><h2>Họ đồng ý điều gì</h2><ul>${li(C.diemChung)}</ul></div><div class="khoi"><h2>Họ khác nhau ở đâu</h2><ul>${li(C.diemKhac)}</ul></div><div class="khoi"><h2>Rủi ro chung</h2><ul>${li(C.ruiRo)}</ul></div>${nguon(v.viMo.nguon)}</div>
      <p style="margin-top:36px"><a class="nut" href="#quy-dinh">Tra quy định giao dịch</a></p></section>`;
  };
  T.v = async id => {
    const v = await tai('vimo'), x = v.viMo.chiTieu.find(c => c.id === id); if (!x) return khong();
    const cu = x.chuoi || [], mx = Math.max(...cu.map(c => c.so)), mn = Math.min(...cu.map(c => c.so)), goc = mn > mx * .7 ? mn - (mx - mn) * .4 : 0;
    main.innerHTML = tua(x.ten, E(x.cauHoi), `<a href="#vi-mo">Vĩ mô</a>`) + `<section class="w hai lech"><article>${x.laGi.map(p => `<p>${E(p)}</p>`).join('')}<h2>Dội vào giá cổ phiếu thế nào</h2><p>${E(x.doVaoCoPhieu)}</p><h2>Cách đọc</h2><p>${E(x.cachDoc)}</p>${cu.length ? `<h2>Qua các năm</h2><div class="cotnam">${cu.map(c => `<div class="${/F/.test(c.ky) ? 'f' : ''}">${so(c.so, 1)}<i style="height:${(c.so - goc) / (mx - goc) * 78}%"></i>${E(c.ky)}</div>`).join('')}</div><p class="nho">Đơn vị: ${E(x.donVi)}.${cu.some(c => /F/.test(c.ky)) ? ' Cột sọc (có chữ F) là dự báo.' : ''}${goc ? ' Trục không bắt đầu từ 0.' : ''}</p>` : ''}</article>
      <aside><h2>Hiện tại</h2><div class="solieu" style="margin-top:14px"><div><b>${E(x.hienTai.giaTri)}</b><span class="nho">${E(x.hienTai.ky)}. ${E(x.hienTai.nguon)}</span></div></div>${x.duBao2027?.length ? `<h2>Dự báo 2027</h2><dl class="kt-so" style="margin-top:8px">${x.duBao2027.map(d => `<div><dt>${E(d.toChuc)}<br><span class="nho">${E(d.ngay)}</span></dt><dd>${E(d.giaTri)}</dd></div>`).join('')}</dl>` : ''}</aside></section>`;
  };
  T.sk = async id => {
    const s = (await tai('vimo')).suKien.muc.find(x => x.id === id); if (!s) return khong();
    main.innerHTML = tua(s.ten, E(s.tomTat), `<a href="#vi-mo">Vĩ mô</a> · ${E(s.ngay)}`) + `<section class="w hai lech"><article><h2>Chuyện gì xảy ra</h2><p>${E(s.diGi)}</p><h2>Ai bị ảnh hưởng</h2><ul>${li(s.aiBiAnhHuong)}</ul><div class="ghivo"><h2>Bài học</h2><ul><li>${E(s.baiHoc)}</li></ul></div></article><aside><h2>Mốc thời gian</h2><ul class="moc-ls" style="margin:14px 0 36px">${(s.moc || []).map(m => `<li><b>${E(m.ngay)}</b><br>${E(m.viec)}</li>`).join('')}</ul>${nguon(s.nguon)}</aside></section>`;
  };
  T['quy-dinh'] = async mo => {
    const q = (await tai('vimo')).quyDinh;
    main.innerHTML = tua('Quy định giao dịch', 'Tra nhanh giờ giao dịch, biên độ, loại lệnh, margin, phí và thuế.', `cập nhật ${E(q.capNhat)}`) + `<section class="w" style="max-width:900px">${q.muc.map(m => `<details id="l-${m.id}"${m.id === mo ? ' open' : ''}><summary>${E(m.ten)}${m.chacChan === 'cao' ? '' : ' <span class="nho">(đang chờ đối chiếu văn bản gốc)</span>'}</summary><div><ul>${li(m.noiDung)}</ul><p class="nho">Hiệu lực: ${E(m.hieuLuc)}<br>Căn cứ: ${E(m.canCu)}</p>${(m.nguonUrl || []).filter(u => /^https?:/.test(u)).map((u, i) => `<a class="nho" style="margin-right:16px;display:inline-block;padding:4px 0;overflow-wrap:anywhere" href="${E(u)}" target="_blank" rel="noopener">${E(u.split('/')[2].replace('www.', ''))}</a>`).join('')}</div></details>`).join('')}</section>`;
    if (mo) $('#l-' + mo)?.scrollIntoView();
  };
  T.l = id => T['quy-dinh'](id).then(() => true);

  /* thư viện */
  let tv = { q: '', l: '', n: 40 };
  T['thu-vien'] = async () => {
    const ds = await tai('thu-vien'), L = ['Doanh nghiệp', 'Ngành', 'Chiến lược', 'Vĩ mô', 'Trái phiếu', 'Khác'].filter(l => ds.some(d => d.loai === l)), dem = l => ds.filter(d => d.loai === l).length;
    main.innerHTML = tua('Thư viện tài liệu', `${ds.length} báo cáo mới nhất, từ ${ngay(ds.at(-1).ngay)} tới ${ngay(ds[0].ngay)}. ${ML.noiBo ? 'Bấm vào tên để mở tài liệu gốc.' : 'Cần bản đầy đủ thì nhắn Vi Lê Tường qua Zalo 0398 197 198.'}`) + `<section class="w"><label for="tv-q">Tìm theo tên, mã, công ty chứng khoán<input id="tv-q" type="search" value="${E(tv.q)}" autocomplete="off" style="margin:6px 0 14px"></label><div class="chip" role="group" aria-label="Loại tài liệu"><button type="button" data-l="">Tất cả (${ds.length})</button>${L.map(l => `<button type="button" data-l="${E(l)}">${E(l)} (${dem(l)})</button>`).join('')}</div><p class="nho" id="tv-dem" aria-live="polite"></p><ul class="ds" id="tv-ds"></ul><p style="margin-top:20px"><button type="button" class="nut" id="tv-them">Xem thêm</button></p></section>`;
    const co = new Set(ML.cp.map(c => c.ma)), ve = () => {
      const q = bo(tv.q).split(/\s+/).filter(Boolean), k = ds.filter(d => (!tv.l || d.loai === tv.l) && q.every(w => bo(d.ten + ' ' + d.muc + ' ' + d.ma).includes(w)));
      $$('.chip button').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === tv.l)); $('#tv-dem').textContent = `${k.length} tài liệu`; $('#tv-them').hidden = k.length <= tv.n;
      $('#tv-ds').innerHTML = k.slice(0, tv.n).map(d => { const t = `<span>${ngay(d.ngay)}</span><div><b>${E(d.ten)}</b><br><span>${E(d.loai)}${d.muc ? ' · ' + E(d.muc) : ''}</span></div>`; return `<li>${d.id ? `<a href="https://drive.google.com/file/d/${encodeURIComponent(d.id)}/view" target="_blank" rel="noopener">${t}</a>` : `<a${co.has(d.ma) ? ` href="#c-${d.ma.toLowerCase()}"` : ''}>${t}</a>`}</li>`; }).join('') || '<li style="padding:14px 0">Không có tài liệu khớp. Thử từ khóa ngắn hơn.</li>';
    };
    $('#tv-q').oninput = e => { tv.q = e.target.value; tv.n = 40; ve(); }; $('.chip').onclick = e => { const b = e.target.closest('button'); if (b) { tv.l = b.dataset.l; tv.n = 40; ve(); } }; $('#tv-them').onclick = () => { tv.n += 40; ve(); }; ve();
  };

  /*noi-bo*/
  /* cộng tác viên */
  T.ctv = async () => {
    if (!ML.noiBo) return khong();
    const c = await tai('ctv'), B = dsBai(), nhom = [...new Set(c.tinhHuong.map(t => t.nhom))];
    main.innerHTML = tua('Khu cộng tác viên', 'Lộ trình năm cấp, kỹ năng bán hàng, thư viện tình huống, quy trình và biểu mẫu. Khách hàng không thấy khu này.') + `<section class="w"><h2 style="margin-bottom:10px">Lộ trình năm cấp</h2>${c.capDo.map(x => { const b = x.bai.map(i => B.find(y => y.id === i)), d = b.filter(y => hb.xong[y.id]).length; return `<div class="cap"><div><h3 style="font-size:1.4rem">${E(x.ten)}</h3><p>${E(x.vai)}</p><p class="nho">${E(x.tuan)}. Đã học ${d} trên ${b.length} bài.</p></div><div><h3>Đạt khi</h3><ul>${li(x.chuan)}</ul><p><b>Thực hành:</b> ${E(x.thucHanh)}</p></div><div><h3>Bài phải học</h3><ul class="bai">${b.map(y => bai(y, '-')).join('')}</ul></div></div>`; }).join('')}</section>
      <div class="dai"><section class="w"><h2>Bài học nghề</h2>${dsChuong(['ctv'])}</section></div>
      <section class="w"><h2>Thư viện tình huống</h2>${nhom.map(n => `<div class="chuong"><div class="trai"><h3>${E(n)}</h3></div><ul class="ds">${c.tinhHuong.filter(t => t.nhom === n).map(t => `<li><a href="#t-${t.id}"><b>${E(t.ten)}</b></a></li>`).join('')}</ul></div>`).join('')}</section>
      <div class="dai"><section class="w hai"><div class="khoi"><h2>Quy trình làm việc</h2><ul class="ds">${c.quyTrinh.map(q => `<li><a href="#q-${q.id}"><span>${E(q.ai)}</span><b>${E(q.ten)}</b></a></li>`).join('')}</ul></div><div class="khoi"><h2>Biểu mẫu</h2><ul class="ds">${c.bieuMau.map(q => `<li><a href="#m-${q.id}"><span>${E(q.dung)}</span><b>${E(q.ten)}</b></a></li>`).join('')}</ul></div></section></div>`;
  };
  const ctvMuc = async (loai, id) => ML.noiBo && (await tai('ctv'))[loai].find(x => x.id === id);
  const veCtv = '<a href="#ctv">Khu cộng tác viên</a>';
  T.t = async id => { const t = await ctvMuc('tinhHuong', id); if (!t) return khong(); main.innerHTML = tua(t.ten, E(t.mucTieu), veCtv + ' · ' + E(t.nhom)) + `<section class="w hai lech"><article><h2>Khách đang nghĩ gì</h2><p>${E(t.tamLy)}</p><h2>Hội thoại mẫu</h2><div class="thoai">${t.thoai.map(([a, s]) => `<p class="${a === 'M' ? 'm' : ''}"><small>${a === 'M' ? 'Bạn' : 'Khách'}</small>${E(s)}</p>`).join('')}</div></article><aside><div class="dksai"><h2>Tránh</h2><ul>${li(t.tranh)}</ul></div><div class="luandiem" style="margin-top:20px"><h2>Đo kết quả</h2><p>${E(t.doLuong)}</p></div></aside></section>`; };
  T.q = async id => { const q = await ctvMuc('quyTrinh', id); if (!q) return khong(); main.innerHTML = tua(q.ten, `Phụ trách: ${E(q.ai)}. ${E(q.ky)}.`, veCtv) + `<section class="w" style="max-width:860px"><ol class="buocqt">${q.buoc.map(([a, b, c]) => `<li><b>${E(a)}</b><span>${E(b)} <span class="nho">${E(c)}</span></span></li>`).join('')}</ol><div class="luandiem"><b>Đo bằng:</b> ${E(q.do)}</div></section>`; };
  T.m = async id => {
    const m = await ctvMuc('bieuMau', id); if (!m) return khong();
    main.innerHTML = tua(m.ten, E(m.dung), veCtv) + `<section class="w" style="max-width:860px"><pre>${E(m.noiDung)}</pre><button type="button" class="nut" id="chep">Chép biểu mẫu</button> <span id="chep-bao" role="status"></span></section>`;
    $('#chep').onclick = async () => { try { await navigator.clipboard.writeText(m.noiDung); $('#chep-bao').textContent = 'Đã chép, dán vào Zalo hoặc Word.'; } catch { getSelection().selectAllChildren($('pre')); $('#chep-bao').textContent = 'Đã bôi đen, bấm Ctrl+C để chép.'; } };
  };
  /*het-noi-bo*/
  const khong = () => { main.innerHTML = tua('Không có trang này', 'Đường dẫn có thể đã đổi.') + '<section class="w"><a class="nut" href="#trang-chu">Về trang chủ</a></section>'; return true; };

  /* ---- điều hướng ---- */
  const NHOM = { b: 'bai-hoc', ch: 'bai-hoc', kt: 'bai-hoc', n: 'nganh', c: 'co-phieu', v: 'vi-mo', sk: 'vi-mo', l: 'vi-mo', 'quy-dinh': 'vi-mo', t: 'ctv', q: 'ctv', m: 'ctv' };
  let lan = 0;
  async function di() {
    if (!ML) return;
    let h = location.hash.slice(1) || 'trang-chu'; if (h === 'noi-dung') { main.focus(); return; }
    const l = ++lan, [, a, b] = h.match(/^(ch|kt|sk|[bncvltqm])-(.+)$/) || []; let giu;
    $('#hop-tim').open && $('#hop-tim').close();
    try { giu = T[h] ? await T[h]() : a ? await T[a](b) : khong(); } catch (e) { console.error(e); main.innerHTML = tua('Chưa mở được trang', 'Kiểm tra mạng rồi thử lại.') + '<section class="w"><button class="nut" id="thu-lai">Thử lại</button></section>'; $('#thu-lai').onclick = di; }
    if (l !== lan) return di();
    if (giu !== true) scrollTo(0, 0);
    const c = ML?.chuong.find(c => a === 'b' ? c.bai.some(x => x.id === b) : c.id === b), g = c?.mon === 'ctv' ? 'ctv' : NHOM[a || h] || h;
    $$('#dau a').forEach(x => x.getAttribute('href') === '#' + g ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    const mn = $('#menu'), dg = $('[aria-current]', mn); if (dg) mn.scrollLeft = dg.offsetLeft - mn.offsetLeft - (mn.clientWidth - dg.offsetWidth) / 2;
    const t = $('h1', main)?.textContent; document.title = h === 'trang-chu' || !t ? '9h vào lớp' : t + ' | 9h vào lớp';
    if (choTra) { const v = choTra; choTra = null; for (const [i, x] of Object.entries(v)) { const e = document.getElementById(i); if (!e) continue; if (e.type === 'radio') e.checked = x; else if (e.value !== x) { e.value = x; e.dispatchEvent(new Event('input', { bubbles: true })); } } }
  }
  addEventListener('hashchange', di);

  /* ---- tìm kiếm ---- */
  const tu = s => bo(s).replace(/\//g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const hop = $('#hop-tim'), oTim = $('#o-tim');
  $('#nut-tim').onclick = () => { hop.showModal(); oTim.select(); tai('tim'); };
  addEventListener('keydown', e => { if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) && !hop.open) { e.preventDefault(); $('#nut-tim').click(); } });
  hop.addEventListener('click', e => { if (e.target === hop || e.target.closest('a')) hop.close(); });
  oTim.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#kq-tim a')?.click(); } });
  oTim.addEventListener('input', async () => {
    const q = tu(oTim.value), w = q.split(/\s+/).filter(Boolean), el = $('#kq-tim'); if (!w.length) { el.innerHTML = ''; return; }
    const ds = await tai('tim').catch(() => []); if (tu(oTim.value) !== q) return;
    for (const x of ds) x.b ||= [' ' + tu(x[1]), ' ' + tu(x[3] + ' ' + x[4])];
    const cum = ' ' + q;
    let kq = ds.map(x => { const [t, n] = x.b; if (!w.every(k => t.includes(' ' + k) || n.includes(' ' + k))) return; const c = t.includes(cum) || n.includes(cum); return [x, (t === cum || t.startsWith(cum + ' ') ? 100 : 0) + (t.includes(cum) ? 60 : 0) + (n.includes(cum) ? 25 : 0) + w.filter(k => t.includes(' ' + k)).length * 5 + (x[0] === 'Bài học' ? 8 : 0), c]; }).filter(Boolean).sort((a, b) => b[1] - a[1]);
    if (kq.filter(k => k[2]).length > 2) kq = kq.filter(k => k[2]);
    kq = kq.slice(0, 30);
    el.innerHTML = kq.map(([x]) => `<a href="#${E(x[2])}"><b>${E(x[1])}</b><span>${E(x[0])}${x[3] ? ' · ' + E(x[3]) : ''}</span></a>`).join('') || `<p style="padding:14px 6px">Chưa có gì khớp với “${E(oTim.value)}”. Thử từ ngắn hơn, hoặc gõ mã cổ phiếu.</p>`;
  });

  /* ---- khởi động ---- */
  let choTra = null;
  const moLop = d => { choTra = d?.v || null; tai('muc-luc').then(m => { ML = m; di(); }).catch(() => { main.innerHTML = '<p class="cho">Chưa tải được dữ liệu. Nếu đang mở tệp trực tiếp, hãy chạy: npx serve dist</p>'; }); };
  const hot = null;
  hot?.snapshot?.(() => ({ v: Object.fromEntries($$('main input, main select').filter(e => e.id && (e.type !== 'radio' || e.checked)).map(e => [e.id, e.type === 'radio' ? true : e.value])) }));

  /* ---- đăng nhập bằng tên viết liền và 6 số cuối tài khoản, không có mật khẩu ---- */
  const DAU_TK = '116C';
  const KHOA_PHIEN = '9hvaolop-phien', nhoPhien = v => { try { v ? localStorage.setItem(KHOA_PHIEN, v) : localStorage.removeItem(KHOA_PHIEN); } catch { } };
  function roiLop(bao = '') { clearTimeout(henLuu); henLuu = null; nhoPhien(null); phienMa = nguoi = ML = null; hb = { xong: {}, thi: {} }; DANHMUC.quen(); for (const k in nho) delete nho[k]; $('#kq-tim').innerHTML = ''; oTim.value = ''; cuaLop(bao); }
  async function nhanLop(ma) {
    const t = await goi('toi', { phien: ma }); if (t.loi) return roiLop('Phiên học đã hết hạn, bạn đăng nhập lại nhé.');
    phienMa = ma; nguoi = t; hb = { xong: {}, thi: {}, ...t.hoc_ba }; nhoPhien(ma);
    document.body.classList.remove('chuavao'); document.body.classList.toggle('khach', t.vai !== 'ctv'); moLop(hot?.data);
  }
  function cuaLop(bao) {
    document.body.classList.add('chuavao'); document.title = 'Vào lớp | 9h vào lớp';
    main.innerHTML = `<div class="bang-lon vaolop"><div class="w"><div><h1>9h vào lớp</h1><p class="mota">Học chứng khoán từ phiên đầu tiên tới lúc tự phân tích được một doanh nghiệp.</p></div>
      <div class="cotvao"><form id="vao"><h2>Vào lớp</h2><label for="ten-dn">Tên đăng nhập<input id="ten-dn" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="80" aria-describedby="ten-goi" required></label><p class="goi" id="ten-goi">Họ tên viết liền, không dấu. Ví dụ: nguyenvanan</p><label for="so-tk">Số tài khoản chứng khoán<span class="so-tk"><i>${DAU_TK}</i><input id="so-tk" inputmode="numeric" autocomplete="off" placeholder="6 số sau" pattern="[0-9]{6}" title="6 chữ số đứng sau ${DAU_TK}" required></span></label><p class="bao" role="alert">${E(bao)}</p><button class="nut">Vào lớp</button><p class="nho">Lớp không bao giờ hỏi mật khẩu, mã PIN hay OTP của ứng dụng chứng khoán. Chưa có tên trong danh sách thì nhắn Vi Lê Tường qua Zalo 0398 197 198.</p></form>${chamNgon()}</div></div></div>`;
    $('#so-tk').oninput = e => { const v = e.target.value.replace(/^\s*116c/i, '').replace(/\D/g, '').slice(0, 6); if (v !== e.target.value) e.target.value = v; };
    $('#vao').onsubmit = async e => {
      e.preventDefault(); const n = $('#vao .nut'), b = $('#vao .bao'); n.disabled = true; n.textContent = 'Đang mở cửa lớp'; b.textContent = '';
      try { const r = await goi('dang_nhap', { so_tk: DAU_TK + $('#so-tk').value, ten: $('#ten-dn').value }); if (r.phien) return await nhanLop(r.phien); b.textContent = r.loi === 'cho' ? 'Nhập sai nhiều lần quá. Đợi khoảng 15 phút rồi thử lại.' : 'Tên đăng nhập hoặc số tài khoản chưa khớp danh sách lớp. Kiểm tra lại giúp nhé.'; }
      catch (x) { console.error(x); b.textContent = 'Chưa kết nối được. Kiểm tra mạng rồi thử lại.'; }
      n.disabled = false; n.textContent = 'Vào lớp';
    };
    scrollTo(0, 0);
  }
  function batDau() {
    if (!MAY) return hot?.ready ? hot.ready(moLop) : moLop(hot?.data);
    addEventListener('pagehide', () => henLuu && guiHb());
    let ma = null; try { ma = localStorage.getItem(KHOA_PHIEN); } catch { }
    ma ? nhanLop(ma).catch(() => cuaLop('Chưa kết nối được. Kiểm tra mạng rồi tải lại trang.')) : cuaLop('');
  }
  batDau();
}
