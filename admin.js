// Peta titik usaha dan daftar pengguna. Muat setelah jarak.js.
let PR = '', PQ = '';
const dihapus = p => p.full_name == 'Akun dihapus' && !p.active && !p.email;

const _A2 = A;
A = function () {
  if (AT != 'set') return _A2();
  const all = ppl, ada = all.filter(p => !dihapus(p)), q = PQ.toLowerCase();
  ppl = ada.filter(p => (!PR || p.role == PR) && (!q || ((p.full_name || '') + ' ' + (p.email || '')).toLowerCase().includes(q)));
  let h;
  try { h = _A2(); } finally { ppl = all; }
  const tab = [['', 'Semua'], ['customer', 'Pelanggan'], ['staff', 'Petugas'], ['admin', 'Admin']]
    .map(([k, l]) => `<button class="${PR == k ? 'on' : ''}" onclick="PR='${k}';R()">${l} (${ada.filter(p => !k || p.role == k).length})</button>`).join('');
  h = h.replace('<h3>Pengguna dan peran</h3>', `<h3>Pengguna dan peran</h3><div class=tabs>${tab}</div><input placeholder="Cari nama atau email, lalu Enter" value="${esc(PQ)}" onchange="PQ=this.value;R()">`);
  return h.replace('<h3>Titik usaha</h3>', '<h3>Titik usaha</h3><button class=btn onclick="bukaPeta()">🗺️ Pilih lewat peta</button>');
};

function muatLeaflet() {
  if (window.L) return Promise.resolve();
  const base = 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/';
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = base + 'leaflet.min.css';
  document.head.appendChild(css);
  return new Promise((ok, gagal) => {
    const s = document.createElement('script');
    s.src = base + 'leaflet.min.js'; s.onload = ok;
    s.onerror = () => { s.remove(); gagal(); };
    document.head.appendChild(s);
  });
}

async function bukaPeta() {
  try { await muatLeaflet(); } catch (e) { return toast('Peta gagal dimuat, cek internet'); }
  if ($('#peta')) return;
  const d = document.createElement('div');
  d.id = 'peta';
  d.style.cssText = 'position:fixed;inset:0;background:#000;z-index:8;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 10px env(safe-area-inset-bottom,0px)';
  d.innerHTML = '<p class=m>Geser peta sampai pin tepat di lokasi usaha.</p><div style="flex:1;position:relative;z-index:0"><div id=pm style="height:100%"></div><div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-100%);font-size:36px;z-index:1000;pointer-events:none">📍</div></div><button class="btn g" id=pg1>Ke lokasi saya sekarang</button><button class=btn id=ps>Pakai titik ini</button><button class="btn g" id=pb>Batal</button>';
  document.body.appendChild(d);
  const b = titik();
  const map = L.map('pm').setView(b || [-6.2515, 107.065], b ? 18 : 15);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(map);
  const tutup = () => { map.remove(); d.remove(); };
  $('#pg1').onclick = () => navigator.geolocation.getCurrentPosition(
    p => map.setView([p.coords.latitude, p.coords.longitude], 18),
    () => toast('GPS tidak diizinkan'), { enableHighAccuracy: true });
  $('#pb').onclick = tutup;
  $('#ps').onclick = () => {
    const c = map.getCenter().wrap(), x = c.lat.toFixed(6) + ', ' + c.lng.toFixed(6);
    tutup(); simpanTitik(x);
  };
}
