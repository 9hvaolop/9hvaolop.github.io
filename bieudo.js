// Biểu đồ nến: giá, trung bình động, khối lượng, RSI, mức giá và điểm đánh dấu.
// d = {ma, nen:[[ngày,mở,cao,thấp,đóng,khối lượng]], tb:{20:[...]}, rsi, muc:[{g,ten}], diem:[{i,ten,v}], ghiChu, ky}
const BIEUDO = (() => {
  const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const so = (x, k = 2) => Number(x).toLocaleString('vi-VN', { maximumFractionDigits: k });
  const ngay = d => d.split('-').reverse().join('/');
  const kl = v => v >= 1e9 ? so(v / 1e9, 2) + ' tỷ' : v >= 1e6 ? so(v / 1e6, 1) + ' triệu' : so(v / 1e3, 0) + ' nghìn';
  function moc(a, b, n) { // các mức trục đẹp
    const t = (b - a) / n, p = 10 ** Math.floor(Math.log10(t)), k = [1, 2, 2.5, 5, 10].find(x => x * p >= t) * p, o = [];
    for (let x = Math.ceil(a / k) * k; x <= b; x += k) o.push(+x.toFixed(6));
    return o;
  }
  function ve(el, d, tuy = {}) {
    const N = d.nen, n = N.length, tenTb = Object.keys(d.tb || {}), chiSo = d.ma === 'VNINDEX', dv = chiSo ? 'điểm' : 'nghìn đồng';
    if (!n) return;
    el.innerHTML = `<div class="doc"></div><svg tabindex="0" role="img" aria-label="Biểu đồ giá ${e(d.ma)} từ ${ngay(N[0][0])} tới ${ngay(N[n - 1][0])}. Dùng phím mũi tên để xem từng phiên."></svg>${d.ghiChu ? `<figcaption>${e(d.ghiChu)}</figcaption>` : ''}`;
    const svg = el.querySelector('svg'), doc = el.querySelector('.doc');
    let W = 0, X, chon = n - 1, H, ytop, ybot;
    const doi = i => {
      const [t, o, h, l, c, v] = N[i], tr = i ? N[i - 1][4] : o, p = (c / tr - 1) * 100;
      doc.innerHTML = `<b>${e(d.ma)}</b> ${ngay(t)}${d.ky && d.ky !== 'ngày' ? ` (nến ${e(d.ky)})` : ''} · đóng cửa <b>${so(c)}</b> ${dv} <span class="${p < 0 ? 'gi' : 'tr'}">${p < 0 ? '▼' : '▲'} ${so(Math.abs(p))}%</span> · mở ${so(o)}, cao ${so(h)}, thấp ${so(l)} · khối lượng ${kl(v)}${d.rsi?.[i] != null ? ` · RSI ${so(d.rsi[i], 0)}` : ''}`;
    };
    const draw = () => {
      const w = Math.round(svg.getBoundingClientRect().width);
      if (!w || w === W) return;
      W = w;
      const cao = tuy.cao || (w < 500 ? 230 : 300), R = 58, hV = 50, hR = d.rsi ? 74 : 0;
      H = cao + hV + hR + 40; svg.setAttribute('viewBox', `0 0 ${w} ${H}`); svg.style.height = H + 'px';
      ytop = 22; ybot = cao;
      const lo = Math.min(...N.map(x => x[3]), ...(d.muc || []).map(m => m.g)), hi = Math.max(...N.map(x => x[2]), ...(d.muc || []).map(m => m.g)), pad = (hi - lo) * .06;
      const Y = v => ybot - (v - lo + pad) / (hi - lo + pad * 2) * (ybot - ytop), iw = w - R, bw = iw / n;
      X = i => (i + .5) * bw;
      let s = moc(lo, hi, 4).map(v => `<path class="luoi" d="M0 ${Y(v)}H${iw}"/><text x="${iw + 6}" y="${Y(v) + 4}">${so(v)}</text>`).join('');
      // trục thời gian
      const buoc = Math.max(1, Math.ceil(n / (w < 500 ? 3 : 6)));
      for (let i = Math.floor(buoc / 2); i < n; i += buoc) s += `<text x="${Math.min(Math.max(X(i), 26), iw - 26)}" y="${H - 6}" text-anchor="middle">${!/th|tu/.test(d.ky || '') && n <= 130 ? N[i][0].slice(8) + '/' + N[i][0].slice(5, 7) : N[i][0].slice(5, 7) + '/' + N[i][0].slice(0, 4)}</text>`;
      const vm = Math.max(...N.map(x => x[5])), yv = cao + 8 + hV;
      const g = Math.max(1, bw * .68);
      s += N.map((x, i) => `<path class="${x[4] >= x[1] ? 'kt' : 'kg'}" d="M${(X(i) - g / 2).toFixed(1)} ${yv}v${-(x[5] / vm * hV).toFixed(1)}h${g.toFixed(1)}V${yv}z"/>`).join('');
      const duong = a => { let o = '', bat = 1; a.forEach((v, i) => { if (v == null) { bat = 1; return; } o += (bat ? 'M' : 'L') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); bat = 0; }); return o; };
      if (bw < 2.4) s += `<path class="dong" d="${duong(N.map(x => x[4]))}"/>`;
      else s += N.map((x, i) => { const a = Y(Math.max(x[1], x[4])), b = Y(Math.min(x[1], x[4])), k = X(i).toFixed(1); return `<g class="${x[4] >= x[1] ? 'nt' : 'ng'}"><path d="M${k} ${Y(x[2]).toFixed(1)}V${a.toFixed(1)}M${k} ${b.toFixed(1)}V${Y(x[3]).toFixed(1)}"/><rect x="${(X(i) - g / 2).toFixed(1)}" y="${a.toFixed(1)}" width="${g.toFixed(1)}" height="${Math.max(1, b - a).toFixed(1)}"/></g>`; }).join('');
      s += `<clipPath id="k${svg.dataset.k ||= Math.random().toString(36).slice(2, 8)}"><rect width="${iw}" height="${ybot + 4}"/></clipPath><g clip-path="url(#k${svg.dataset.k})">` + tenTb.map((k, i) => `<path class="duong m${i}" d="${duong(d.tb[k])}"/>`).join('') + '</g>';
      s += tenTb.map((k, i) => `<text class="x${i}" x="${i * 58}" y="13">MA${k}</text>`).join('');
      s += (d.muc || []).map(m => `<path class="mm" d="M0 ${Y(m.g)}H${iw}"/><text class="tm" x="4" y="${Y(m.g) - 6}">${e(m.ten)}</text>`).join('');
      const daDat = [];
      s += (d.diem || []).map(p => { const x = N[p.i], tren = p.v === 'tren', y = Y(x[tren ? 2 : 3]), r = p.ten.length * 3.9; let tx = Math.min(Math.max(X(p.i), r), iw - r), ty = tren ? y - 11 : y + 21; while (daDat.some(q => Math.abs(q[1] - ty) < 15 && Math.abs(q[0] - tx) < q[2] + r)) ty += tren ? -15 : 15; ty = Math.max(12, ty); daDat.push([tx, ty, r]); return `<circle class="cham" cx="${X(p.i)}" cy="${y}" r="4.5"/><text class="td" x="${tx}" y="${ty}" text-anchor="middle">${e(p.ten)}</text>`; }).join('');
      if (d.rsi) { const y0 = yv + 12, Q = v => y0 + hR - 14 - v / 100 * (hR - 16); s += [30, 70].map(v => `<path class="luoi" d="M0 ${Q(v)}H${iw}"/><text x="${iw + 6}" y="${Q(v) + 4}">${v}</text>`).join('') + `<path class="duong m0" d="${d.rsi.map((v, i) => v == null ? '' : (i && d.rsi[i - 1] != null ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Q(v).toFixed(1)).join('')}"/><text x="2" y="${y0 + 8}">RSI 14</text>`; }
      svg.innerHTML = s + '<path class="chi" d=""/>';
    };
    const tro = i => { chon = Math.max(0, Math.min(n - 1, i)); doi(chon); svg.querySelector('.chi')?.setAttribute('d', `M${X(chon)} ${ytop - 6}V${H - 22}`); };
    svg.addEventListener('pointermove', v => { const r = svg.getBoundingClientRect(); tro(Math.floor((v.clientX - r.left) / ((W - 58) / n))); });
    svg.addEventListener('pointerleave', () => { doi(n - 1); svg.querySelector('.chi')?.setAttribute('d', ''); chon = n - 1; });
    svg.addEventListener('keydown', v => { const k = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (k) { v.preventDefault(); tro(chon + k); } });
    doi(n - 1); draw(); new ResizeObserver(draw).observe(svg);
  }
  const tb = (nen, k) => { let s = 0; return nen.map((x, i) => { s += x[4]; if (i >= k) s -= nen[i - k][4]; return i >= k - 1 ? s / k : null; }); };
  return { ve, tb, so, ngay, kl };
})();
