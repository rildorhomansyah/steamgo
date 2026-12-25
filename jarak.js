// Biaya jarak dan persetujuan syarat. Muat setelah akun.js.
function titik() {
  const m = String(CF.base_point || '').match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/);
  return m ? [+m[1], +m[2]] : null;
}
function km(v) {
  const b = titik();
  if (!b || v.lat == null || v.lng == null) return null;
  const r = Math.PI / 180;
  const a = Math.sin((v.lat - b[0]) * r / 2) ** 2 +
    Math.cos(b[0] * r) * Math.cos(v.lat * r) * Math.sin((v.lng - b[1]) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}
const biaya = d => d == null || d <= 5 ? 0 : Math.ceil((d - 5) / 5) * 5000;

const _nx2 = nx;
nx = function (d) {
  if (d > 0 && W.step == 3 && titik() && W.v.lat == null) return toast('Tekan "Gunakan lokasi GPS saya" untuk menghitung jarak', 5000);
  return _nx2(d);
};

const _wiz = wiz;
wiz = function () {
  let h = _wiz();
  const v = W.v, d = km(v), f = biaya(d), info = d == null ? '' : `Jarak ${d.toFixed(1)} km, biaya jarak ${rp(f)}`;
  if (W.step == 5) h = h.replace(`Total sebelum promo: ${rp(price(v))}`, `Total sebelum promo: ${rp(price(v) + f)}</b><br><span class=m>${info}</span><b>`);
  if (W.step == 6) {
    h = h.replace(`<h3>Total ${rp(price(v))}</h3>`, `<div class=m>${info}</div><h3>Total ${rp(price(v) + f)}</h3>`);
    h = h.replace('<button class=btn id=sb', `<div class=card><b>Ketentuan di lokasi</b><div class=m>Saya menyediakan air, area dan jalur aliran air yang memadai, serta listrik minimal 900 watt.</div><label style="display:block;margin-top:8px"><input type=checkbox style="width:auto;margin-right:8px" ${v.agree ? 'checked' : ''} onchange="W.v.agree=this.checked">Saya setuju</label></div><button class=btn id=sb`);
  }
  return h;
};

const _sub = sub;
sub = function () {
  if (!W.v.agree) return toast('Centang persetujuan ketentuan dulu');
  return _sub();
};

const _oc = oc;
oc = function (o, m) {
  const h = _oc(o, m);
  return o.distance_fee > 0 ? h.replace('<div class=bar>', `<div class=m>Termasuk biaya jarak ${rp(o.distance_fee)}</div><div class=bar>`) : h;
};

const _A = A;
A = function () {
  return _A() + (AT != 'set' ? '' : `<h3>Titik usaha</h3><div class=card><div class=m>Koordinat dari Google Maps, contoh: -6.251500, 107.065000</div><input value="${esc(CF.base_point)}" onchange="simpanTitik(this.value)"></div>`);
};
function simpanTitik(x) {
  if (x.trim() && !/^\s*-?\d+(\.\d+)?\s*,\s*-?\d+(\.\d+)?\s*$/.test(x)) return toast('Format: -6.251500, 107.065000');
  saveSet('base_point', x);
}
