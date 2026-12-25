// Hapus akun pelanggan. Muat setelah fix.js.
const _pf = PF;
PF = function () {
  if (me.role != 'customer') return _pf();
  return _pf() + `<div class=card><div class=m>Hapus akun</div><div class=m>Akun, data pribadi, alamat tersimpan, dan foto kendaraan Anda dihapus permanen. Catatan transaksi disimpan tanpa identitas.</div><input id=hk placeholder="Ketik HAPUS"><button class="btn g" style="color:var(--er)" onclick="hapusAkun()">Hapus akun saya</button></div>`;
};
async function hapusAkun() {
  if ((($('#hk') || {}).value || '').trim() != 'HAPUS') return toast('Ketik HAPUS untuk melanjutkan');
  if (!confirm('Akun akan dihapus permanen. Lanjutkan?')) return;
  const uid = me.id, files = [];
  for (let offset = 0; ; offset += 100) {
    const { data, error } = await db.storage.from('order-photos').list(uid, { limit: 100, offset });
    if (error) return toast(error.message);
    files.push(...data.map(f => uid + '/' + f.name));
    if (data.length < 100) break;
  }
  const { error } = await db.rpc('delete_my_account');
  if (error) return toast(error.message, 6000);
  let sisa = false;
  for (let i = 0; i < files.length; i += 100) {
    const r = await db.storage.from('order-photos').remove(files.slice(i, i + 100));
    if (r.error) sisa = true;
  }
  stopLive();
  await db.auth.signOut({ scope: 'local' });
  me = null; W = null; ords = []; nts = []; U = {}; view = 'home';
  R();
  toast(sisa ? 'Akun dihapus. Sebagian foto belum terhapus, hubungi CS.' : 'Akun sudah dihapus', 6000);
}
