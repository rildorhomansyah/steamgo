// Perbaikan STEAM GO. Muat SETELAH script utama di index.html.

// 1. Foto sesudah wajib sebelum "Selesaikan"
const _rpc = rpc;
rpc = async function (fn, args) {
  if (fn == 'set_order_status' && args.p_status == 'done') {
    const o = O(args.p_order);
    if (o && !o.order_photos.some(p => p.kind == 'after')) return toast('Unggah foto sesudah pengerjaan dulu');
  }
  return _rpc(fn, args);
};

// 2. Tombol admin untuk pembayaran tunai (perlu fungsi di perbaikan.sql)
const _acts = acts;
acts = function (o, m) {
  let h = _acts(o, m);
  if (m == 'a' && o.status == 'done' && o.pay_method == 'cash' && o.pay_status != 'paid')
    h += `<button class="btn s" onclick="if(confirm('Uang tunai sudah diterima?'))rpc('mark_cash_paid',{p_order:'${o.id}'})">Tandai tunai lunas</button>`;
  return h;
};

// 3. Jadwal tidak boleh di masa lalu
const _nx = nx;
nx = function (d) {
  const v = W.v;
  if (d > 0 && W.step == 4 && v.when == 'later' && v.date && v.time && new Date(v.date + 'T' + v.time) <= new Date())
    return toast('Jadwal sudah lewat, pilih waktu lain');
  return _nx(d);
};

// 4. Ambil semua pesanan per halaman, URL foto dipakai ulang
const signedAt = {};
async function allOrders() {
  let all = [];
  for (let from = 0; ; ) {
    const r = await db.from('orders')
      .select('*,order_photos(kind,path),cust:profiles!orders_customer_id_fkey(full_name,whatsapp)')
      .order('created_at', { ascending: false }).order('id').range(from, from + 499);
    if (r.error) return r;
    if (!r.data.length) return { data: all };
    all = all.concat(r.data);
    from += r.data.length;
  }
}
load = async function () {
  const [a, b] = await Promise.all([allOrders(), db.from('services').select('*').order('id')]);
  if (a.error) { if (!QU) toast(a.error.message); } else ords = a.data;
  if (!b.error) svcs = b.data || [];
  if (me.role == 'admin') {
    ppl = (await db.from('profiles').select('*').order('created_at')).data || [];
    promos = (await db.from('promos').select('*').order('code')).data || [];
  }
  if (me.role == 'customer')
    nts = (await db.from('notifications').select('*').order('id', { ascending: false }).limit(4)).data || [];
  const now = Date.now();
  const paths = [...new Set(ords.flatMap(o => o.order_photos.map(p => p.path)))]
    .filter(p => !U[p] || !(now - signedAt[p] < 3000000));
  for (let i = 0; i < paths.length; i += 100) {
    const { data } = await db.storage.from('order-photos').createSignedUrls(paths.slice(i, i + 100), 3600);
    (data || []).forEach(d => { if (d.signedUrl) { U[d.path] = d.signedUrl; signedAt[d.path] = now; } });
  }
};

// 5. Cek berkala diperjarang (realtime tetap aktif)
const _live = live;
live = function () {
  _live();
  clearInterval(PT);
  PT = setInterval(() => { if (!document.hidden) soft(); }, 60000);
};
