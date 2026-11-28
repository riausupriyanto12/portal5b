(function () {
'use strict';
const CFG = window.APP_CONFIG || {};

/* ════════════════════════════════════════════════════════════
   BAGIAN 1 — UTILITAS, IKON, STATE, RPC, ANTREAN OPTIMISTIC
   Prinsip gas-instant-ux:
   (1) SPA — pindah menu hanya tampil/sembunyi, tanpa memuat ulang halaman
   (2) Optimistic UI — tulis lokal dulu, sinkron ke server di latar
   (3) Cache — seluruh data dimuat sekali, difilter di klien
   (4) Batch — banyak operasi dikirim dalam satu panggilan
   ════════════════════════════════════════════════════════════ */

const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const uuid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID()
  : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16); });
const pad = n => (n < 10 ? '0' : '') + n;
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONF = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAYF = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

/* ── Ikon (garis membulat 1,75px — gaya Lucide) ── */
const IC = {
  home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  userCheck: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/>',
  book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
  clipboard: '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
  megaphone: '<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  edit: '<path d="M17 3a2.83 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
  trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  search: '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  clock: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
  external: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  login: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8"/><path d="m16 7 3 3"/><path d="m14 9 2 2"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  sun: '<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  checkCircle: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
  alert: '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  send: '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',
  award: '<circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/>',
  inbox: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  chevL: '<polyline points="15 18 9 12 15 6"/>',
  chevR: '<polyline points="9 18 15 12 9 6"/>',
  file: '<path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  list: '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>',
  save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
  lockClosed: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>'
};
const ic = (n, cls) => '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>';
function hydrate(root) {
  $$('[data-ic]', root).forEach(el => { el.outerHTML = ic(el.dataset.ic, el.className); });
}

/* ── Format tanggal (WIB) ── */
function tgl(s) { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); return m ? (+m[3]) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : (s || '-'); }
function tglPanjang(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || ''); if (!m) return s || '-';
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return DAYF[d.getUTCDay()] + ', ' + (+m[3]) + ' ' + MONF[+m[2] - 1] + ' ' + m[1];
}
function dlFmt(s) {
  const m = /^(\d{4}-\d{2}-\d{2}) (\d{2}:\d{2})/.exec(s || ''); if (!m) return s || '-';
  const d = new Date(m[1] + 'T00:00:00Z');
  return DAYS[d.getUTCDay()] + ', ' + tgl(m[1]) + ' • ' + m[2] + ' WIB';
}
function wibMs(s) { return Date.parse(String(s).replace(' ', 'T').slice(0, 16) + ':00+07:00'); }

/* ── State ── */
const S = {
  token: null, me: null, d: null, ver: '', skew: 0, view: 'beranda', boot: {},
  dirty: {}, q: [], flushing: false, flushP: null, img: {}, logo: '',
  ui: { murid: { q: '', st: '', jk: '', page: 1 }, materi: { q: '', mapel: '' }, tugas: { mapel: '', st: '' }, ujian: { mapel: '', st: '' },
        nilai: { mode: 'ujian' }, pengumuman: { kat: '', q: '' }, pengguna: { q: '', peran: '' } }
};
const nowMs = () => Date.now() + S.skew;
const todayWIB = () => new Date(nowMs() + 7 * 3600e3).toISOString().slice(0, 10);
const nowStrWIB = () => new Date(nowMs() + 7 * 3600e3).toISOString().slice(0, 19).replace('T', ' ');
const isStaff = () => S.me && S.me.role !== 'murid';
const isAdmin = () => S.me && S.me.role === 'admin';

/* ── Penyimpanan sesi: sessionStorage (hilang saat tab ditutup — aman untuk komputer bersama) ── */
function persist() {
  try { sessionStorage.setItem('p5b_s', JSON.stringify({ token: S.token, me: S.me, d: S.d, ver: S.ver, q: S.q, skew: S.skew })); } catch (e) { /* kuota penuh / diblokir */ }
}
function loadSaved() { try { return JSON.parse(sessionStorage.getItem('p5b_s') || 'null'); } catch (e) { return null; } }
function clearSaved() { try { sessionStorage.removeItem('p5b_s'); } catch (e) { /* abaikan */ } }

/* ── RPC ── */
function call(fn) {
  const args = Array.prototype.slice.call(arguments, 1);
  const ctl = new AbortController(), tm = setTimeout(() => ctl.abort(), 60000);
  return fetch(CFG.GAS_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },   // wajib text/plain: menghindari preflight CORS yang ditolak GAS
    body: JSON.stringify({ fn: fn, args: args }),
    signal: ctl.signal
  }).then(r => { if (!r.ok) throw new Error('Server mengembalikan status ' + r.status); return r.json(); })
    .catch(e => { throw new Error(e && e.name === 'AbortError' ? 'Server terlalu lama merespons.' : 'Tidak terhubung ke server.'); })
    .finally(() => clearTimeout(tm));
}
async function rpc(fn) {
  const r = await call.apply(null, arguments);
  if (r && r.success === false) {
    if (r.code === 'SESI_HABIS') { forceLogout(r.message); }
    else if (r.code === 'WAJIB_GANTI') { openGantiSandi(true); }
  }
  return r;
}

/* ── Toast ── */
function toast(type, title, msg) {
  const el = document.createElement('div');
  el.className = 'toast ' + (type === 'err' ? 'err' : 'ok');
  el.setAttribute('role', type === 'err' ? 'alert' : 'status');
  el.innerHTML = ic(type === 'err' ? 'alert' : 'checkCircle', 'lg') + '<div><b>' + esc(title) + '</b>' + (msg ? '<span>' + esc(msg) + '</span>' : '') + '</div>';
  $('#toasts').appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .25s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 260); }, type === 'err' ? 6000 : 3200);
}
function setSync() {
  const p = $('#syncPill'); if (!p) return;
  const n = S.q.length;
  p.classList.remove('busy', 'off');
  if (!navigator.onLine) { p.classList.add('off'); $('#syncTxt').textContent = n ? 'Offline • ' + n + ' tertunda' : 'Offline'; }
  else if (n || S.flushing) { p.classList.add('busy'); $('#syncTxt').textContent = 'Menyimpan…'; }
  else $('#syncTxt').textContent = 'Tersinkron';
}

/* ── Modal ── */
let modalCfg = null;
function openModal(cfg) {
  const m = $('#modal');
  m.className = 'modal ' + (cfg.size || '');
  m.innerHTML = '<div class="m-head">' + (cfg.icon ? '<div class="m-ico">' + ic(cfg.icon, 'lg') + '</div>' : '') +
    '<div><h3>' + esc(cfg.title) + '</h3>' + (cfg.sub ? '<small>' + cfg.sub + '</small>' : '') + '</div>' +
    (cfg.persistent ? '' : '<button type="button" class="btn btn-icon x" data-act="modal-x" aria-label="Tutup">' + ic('x') + '</button>') + '</div>' +
    '<div class="m-body">' + cfg.body + '</div>' + (cfg.foot ? '<div class="m-foot">' + cfg.foot + '</div>' : '');
  hydrate(m);
  $('#modalBg').classList.add('show');
  modalCfg = cfg;
  if (cfg.onOpen) cfg.onOpen(m);
  if (!window.matchMedia('(pointer:coarse)').matches) { const f = $('input:not([type=hidden]):not([readonly]),select,textarea', $('.m-body', m)); if (f) f.focus(); }
}
function closeModal() {
  const cfg = modalCfg; modalCfg = null;
  $('#modalBg').classList.remove('show');
  setTimeout(() => { if (!modalCfg) $('#modal').innerHTML = ''; }, 200);
  if (cfg && cfg.onClose) cfg.onClose();
}
function confirmBox(o) {
  return new Promise(res => {
    let done = false;
    const fin = v => { if (done) return; done = true; res(v); };
    openModal({
      title: o.title, icon: o.danger ? 'alert' : 'info', size: 'sm',
      body: '<p style="margin:0;color:var(--text-2)">' + o.msg + '</p>' + (o.typed ? '<div class="field" style="margin-top:14px"><label>Ketik <b>' + esc(o.typed) + '</b> untuk melanjutkan</label><input class="input" id="cfTyped" autocomplete="off"></div>' : ''),
      foot: '<button type="button" class="btn btn-ghost" data-act="cf-no">Batal</button><button type="button" class="btn ' + (o.danger ? 'btn-danger' : 'btn-primary') + '" data-act="cf-yes"' + (o.typed ? ' disabled' : '') + '>' + esc(o.ok || 'Ya, lanjutkan') + '</button>',
      onOpen: m => {
        $('[data-act=cf-yes]', m).onclick = () => { fin(true); closeModal(); };   // fin(true) HARUS lebih dulu: closeModal() memicu onClose → fin(false)
        $('[data-act=cf-no]', m).onclick = () => { fin(false); closeModal(); };
        if (o.typed) $('#cfTyped').oninput = e => { $('[data-act=cf-yes]', m).disabled = e.target.value.trim().toUpperCase() !== o.typed.toUpperCase(); };
      },
      onClose: () => fin(false)
    });
  });
}

/* ── File helpers ── */
function saveBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
}
function b64Blob(b64, mime) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type: mime }); }
function loadScript(src) {
  return new Promise((res, rej) => {
    if (loadScript.c[src]) return res();
    const s = document.createElement('script'); s.src = src;
    s.onload = () => { loadScript.c[src] = 1; res(); };
    s.onerror = () => rej(new Error('Gagal memuat pustaka. Periksa koneksi internet.'));
    document.head.appendChild(s);
  });
}
loadScript.c = {};
/** Buka tautan di tab baru. Memakai <a rel="noopener"> (bukan window.open + 'noopener', yang SELALU mengembalikan null
 *  sehingga dulu dikira "diblokir" dan memunculkan pop-up palsu walau tab sebenarnya sudah terbuka). */
function openLink(url) {
  const a = document.createElement('a');
  a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.style.display = 'none';
  document.body.appendChild(a); a.click(); a.remove();
}
/** Cadangan hanya bila tab benar-benar tidak bisa dibuka (mis. pemblokir pop-up pada tautan yang baru diambil dari server). */
function tautanManual(url) {
  openModal({ title: 'Buka tautan', icon: 'link', size: 'sm', body: '<p style="margin-top:0">Tautan siap. Ketuk tombol di bawah untuk membukanya:</p><a class="btn btn-primary btn-wide" target="_blank" rel="noopener noreferrer" href="' + esc(url) + '" data-act="modal-x">' + ic('external') + ' Buka sekarang</a>' });
}

/* ── Selektor data ── */
const D = () => S.d;
const aktif = () => D().murid.filter(m => m.Status === 'Aktif');
const muridById = id => D().murid.find(m => m.ID === id);
const initials = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
const nilaiUjian = (muridId, ujianId) => { const r = D().nilai.find(x => x.MuridID === muridId && x.UjianID === ujianId); return r ? r.Nilai : null; };
const nilaiTugas = (muridId, tugasId) => { const r = D().statusTugas.find(x => x.MuridID === muridId && x.TugasID === tugasId); return r ? r.Nilai : null; };
const rata = arr => { const v = arr.filter(x => x !== null && x !== undefined && x !== ''); return v.length ? v.reduce((a, b) => a + Number(b), 0) / v.length : null; };
const fmtN = n => n === null || n === undefined || n === '' ? '-' : (Math.round(Number(n) * 10) / 10).toString().replace('.', ',');
function rataMurid(id) {
  return rata(D().nilai.filter(x => x.MuridID === id).map(x => x.Nilai).concat(D().statusTugas.filter(x => x.MuridID === id).map(x => x.Nilai)));
}
function tugasState(t) {
  const diff = wibMs(t.Deadline) - nowMs();
  if (diff < 0) return { k: 'lewat', label: 'Tenggat lewat', cls: 'mute' };
  if (diff < 24 * 3600e3) { const j = Math.max(1, Math.ceil(diff / 3600e3)); return { k: 'dekat', label: 'Sisa ' + j + ' jam', cls: 'bad' }; }
  const h = Math.ceil(diff / 86400e3);
  return { k: 'jalan', label: 'Sisa ' + h + ' hari', cls: h <= 2 ? 'warn' : '' };
}
function ujianState(u) {
  const t = todayWIB();
  if (u.Tanggal === t) return { k: 'hari', label: 'Hari ini', cls: 'warn' };
  if (u.Tanggal > t) return { k: 'akan', label: 'Akan datang', cls: '' };
  return { k: 'lewat', label: 'Selesai', cls: 'mute' };
}
const badge = (t, c, dot) => '<span class="badge ' + (c || '') + '">' + (dot ? '<i class="d"></i>' : '') + esc(t) + '</span>';
const kosong = (t, i) => '<div class="kosong"><svg viewBox="0 0 24 24">' + (IC[i || 'inbox']) + '</svg><div>' + esc(t) + '</div></div>';
const mapelOpts = (sel, semua) => (semua ? '<option value="">Semua mata pelajaran</option>' : '<option value="" disabled' + (sel ? '' : ' selected') + '>Pilih mata pelajaran</option>') + D().mapel.map(m => '<option' + (m === sel ? ' selected' : '') + '>' + esc(m) + '</option>').join('');
const mapelPendek = m => ({ 'Pendidikan Agama Islam dan Budi Pekerti': 'PAI & BP', 'Pendidikan Pancasila': 'Pancasila', 'Ilmu Pengetahuan Alam dan Sosial': 'IPAS', 'Pendidikan Jasmani Olahraga dan Kesehatan': 'PJOK', 'Koding dan Kecerdasan Artifisial': 'Koding & KA', 'Baca Tulis Al Quran': 'BTQ' }[m] || m);

/* ── Validasi klien (server tetap otoritas) ── */
function vTeks(v, max, wajib, nama) {
  v = String(v == null ? '' : v).trim();
  if (wajib && !v) throw new Error(nama + ' wajib diisi.');
  if (v.length > max) throw new Error(nama + ' maksimal ' + max + ' karakter.');
  return v;
}
function vUrl(v) { v = vTeks(v, 500, false, 'Tautan'); if (v && !/^https?:\/\/[^\s<>"']+$/i.test(v)) throw new Error('Tautan harus diawali http:// atau https://'); return v; }

/* ════════ Antrean optimistic: tulis lokal → sinkron batch di latar ════════ */
const KEY = { materi: 'materi', tugas: 'tugas', ujian: 'ujian', pengumuman: 'pengumuman', murid: 'murid', profil: 'profil', identitas: 'identitas' };
const SINGLE = { profil: 1, identitas: 1 };
function touchAll() { S.dirty = {}; $$('.view').forEach(v => { v.dataset.r = ''; }); if (S.d) renderView(S.view); }
function localSave(ent, rec) {
  const k = KEY[ent];
  if (SINGLE[ent]) { S.d[k] = Object.assign({}, S.d[k], rec); return; }
  const i = S.d[k].findIndex(x => x.ID === rec.ID);
  if (i >= 0) S.d[k][i] = Object.assign({}, S.d[k][i], rec); else S.d[k].push(rec);
}
function localDelete(ent, id) {
  const d = S.d;
  d[KEY[ent]] = d[KEY[ent]].filter(x => x.ID !== id);
  if (ent === 'tugas') d.statusTugas = d.statusTugas.filter(x => x.TugasID !== id);
  if (ent === 'ujian') d.nilai = d.nilai.filter(x => x.UjianID !== id);
  if (ent === 'murid') { d.statusTugas = d.statusTugas.filter(x => x.MuridID !== id); d.nilai = d.nilai.filter(x => x.MuridID !== id); if (d.pengguna) d.pengguna = d.pengguna.filter(x => x.MuridID !== id); }
}
function localNilai(op) {
  const tabel = op.jenis === 'ujian' ? 'nilai' : 'statusTugas', kref = op.jenis === 'ujian' ? 'UjianID' : 'TugasID';
  let arr = S.d[tabel];
  op.items.forEach(it => {
    const kosongN = it.nilai === null || it.nilai === '' || it.nilai === undefined;
    const i = arr.findIndex(x => x.MuridID === it.muridId && x[kref] === op.refId);
    if (kosongN) { if (i >= 0) arr.splice(i, 1); return; }
    const n = Math.round(Number(String(it.nilai).replace(',', '.')) * 100) / 100;
    if (i >= 0) { arr[i] = Object.assign({}, arr[i], { Nilai: n, Tanggal: todayWIB() }); }
    else { const o = { ID: uuid(), MuridID: it.muridId, Nilai: n, Tanggal: todayWIB() }; o[kref] = op.refId; arr.push(o); }
  });
}
/** Terapkan langsung di layar, lalu masukkan ke antrean untuk dikirim ke server. */
function mutate(op) {
  if (op.op === 'simpan') localSave(op.entitas, op.rec);
  else if (op.op === 'hapus') localDelete(op.entitas, op.id);
  else if (op.op === 'nilai') localNilai(op);
  else if (op.op === 'hapusGambar') { if (op.jenis === 'logo') { S.d.identitas.LogoID = ''; S.logo = ''; } else S.d.profil.FotoID = ''; }
  S.q.push(op); persist(); setSync(); touchAll(); applyBranding();
  scheduleFlush(300);
}
let flushT = null;
function scheduleFlush(ms) { clearTimeout(flushT); flushT = setTimeout(flush, ms == null ? 300 : ms); }
function flush() {
  if (S.flushP) return S.flushP;
  if (!S.q.length || !S.token) return Promise.resolve();
  S.flushP = (async () => {
    try {
      while (S.q.length && S.token) {
        if (!navigator.onLine) { setSync(); break; }
        S.flushing = true; setSync();
        const batch = S.q.slice(0, 40);
        let r;
        try { r = await rpc('apiBatch', S.token, batch); }
        catch (e) { S.flushing = false; setSync(); scheduleFlush(6000); break; }   // jaringan putus → coba lagi (aman: operasi idempoten)
        S.flushing = false;
        if (!r.success) {
          if (r.code === 'SESI_HABIS') return;
          S.q.splice(0, batch.length);
          toast('err', 'Gagal menyimpan', r.message); await resync(); continue;
        }
        S.q.splice(0, batch.length);
        let gagal = 0, perluResync = false;
        r.data.hasil.forEach((h, i) => {
          const op = batch[i];
          if (!h.success) { gagal++; toast('err', 'Gagal menyimpan', h.message); return; }
          if (op.op === 'simpan' && h.data && h.data.record) { localSave(op.entitas, h.data.record); if (op.entitas === 'murid' && isAdmin()) perluResync = true; }
          if (op.op === 'nilai' && h.data) {
            const kref = op.jenis === 'ujian' ? 'UjianID' : 'TugasID';
            S.d[h.data.tabel] = S.d[h.data.tabel].filter(x => x[kref] !== op.refId).concat(h.data.rows);
          }
          if (op.op === 'hapus' && op.entitas === 'murid') perluResync = perluResync || isAdmin();
        });
        S.ver = r.data.ver; persist();
        if (gagal) await resync(); else { if (perluResync) await resync(); else touchAll(); }
      }
    } finally { S.flushing = false; S.flushP = null; setSync(); persist(); }
  })();
  return S.flushP;
}
/** Muat ulang data penuh dari server (sumber kebenaran). */
async function resync(diam, paksa) {
  if (!S.token) return;
  try {
    const r = await rpc('apiBootstrap', S.token, '', !!paksa);
    if (r.success && r.data && !r.data.tidakBerubah) { adopt(r.data); persist(); touchAll(); applyBranding(); }
  } catch (e) { if (!diam) toast('err', 'Tidak dapat memuat ulang data', 'Periksa koneksi internet Anda.'); }
}
function adopt(data) {
  S.skew = (data.serverNow || Date.now()) - Date.now();
  if (data.me) S.me = data.me;
  S.ver = data.ver;
  const d = Object.assign({}, data); delete d.token; delete d.me;
  S.d = d;
}
/** Operasi yang butuh respons server langsung (akun/sandi): tunggu antrean kosong dulu. */
async function langsung(op) {
  await flush();
  const r = await rpc('apiBatch', S.token, [op]);
  if (!r.success) throw new Error(r.message);
  const h = r.data.hasil[0];
  if (!h.success) throw new Error(h.message);
  S.ver = r.data.ver;
  return h.data;
}

window.addEventListener('online', () => { setSync(); scheduleFlush(200); });
window.addEventListener('offline', setSync);
window.addEventListener('beforeunload', persist);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') segarkan(); persist(); });
let lastPoll = 0;
async function segarkan() {
  if (!S.token || S.flushing || S.q.length || !navigator.onLine || Date.now() - lastPoll < 20000) return;
  if (modalCfg) return;                      // jangan ganggu pengguna yang sedang mengisi formulir
  lastPoll = Date.now();
  try {
    const r = await rpc('apiBootstrap', S.token, S.ver);
    if (!r.success) return;
    S.skew = (r.data.serverNow || Date.now()) - Date.now();
    if (!r.data.tidakBerubah) { adopt(r.data); persist(); touchAll(); applyBranding(); }
  } catch (e) { /* diam: percobaan berikutnya */ }
}
setInterval(segarkan, 90000);

/* ════════════════════════════════════════════════════════════
   BAGIAN 2 — KERANGKA APLIKASI, LOGIN, NAVIGASI SPA, FORM UMUM
   ════════════════════════════════════════════════════════════ */
const VIEWS = {}, AFTER = {}, ACT = {};
const MENU = [
  { id: 'beranda', t: 'Beranda', i: 'home' },
  { id: 'profil', t: 'Profil Kelas', i: 'users' },
  { id: 'murid', t: 'Data Murid', tm: 'Pantau Riwayat', i: 'userCheck' },
  { id: 'materi', t: 'Materi Pembelajaran', tm: 'Materi', i: 'book' },
  { id: 'tugas', t: 'Tugas', i: 'clipboard' },
  { id: 'ujian', t: 'Ujian Online', i: 'fileText' },
  { id: 'nilai', t: 'Nilai', i: 'chart' },
  { id: 'pengumuman', t: 'Pengumuman', i: 'megaphone' },
  { id: 'identitas', t: 'Identitas Aplikasi', i: 'sliders' },
  { id: 'pengguna', t: 'Kontrol Pengguna', i: 'shield', roles: ['admin'], tag: 'Admin' }
];
const menuFor = () => MENU.filter(m => !m.roles || m.roles.indexOf(S.me.role) >= 0);
const titleOf = id => { const m = MENU.find(x => x.id === id); return m ? (isStaff() ? m.t : (m.tm || m.t)) : ''; };
const btn = (act, label, icon, cls, extra) => '<button type="button" class="btn ' + (cls || 'btn-soft') + '" data-act="' + act + '" ' + (extra || '') + '>' + (icon ? ic(icon) : '') + label + '</button>';
const iconBtn = (act, icon, label, id, danger) => '<button type="button" class="btn btn-icon' + (danger ? ' danger' : '') + '" data-act="' + act + '" data-id="' + esc(id) + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + ic(icon) + '</button>';
const hero = (eyebrow, title, desc, acts) => '<div class="hero"><div><span class="eyebrow">' + ic('cap', 'sm') + ' ' + esc(eyebrow) + '</span><h1>' + esc(title) + '</h1><p>' + desc + '</p></div><div class="acts">' + (acts || '') + '</div></div>';
const stat = (label, icon, val, unit, hint) => '<div class="card stat hover"><div class="lbl">' + esc(label) + '<span class="ico">' + ic(icon) + '</span></div><div class="val">' + val + (unit ? '<small>' + esc(unit) + '</small>' : '') + '</div><div class="hint">' + (hint || '') + '</div></div>';

function renderView(v) {
  const el = $('#v-' + v);
  if (!el || !S.d || !VIEWS[v]) return;
  el.innerHTML = VIEWS[v]();
  hydrate(el);
  el.dataset.r = '1';
  if (AFTER[v]) AFTER[v](el);
}
function go(v) {
  if (!S.me) return;
  if (!menuFor().some(m => m.id === v)) v = 'beranda';
  S.view = v;
  $$('.view').forEach(e => e.classList.toggle('active', e.id === 'v-' + v));
  const el = $('#v-' + v);
  if (!el.dataset.r) renderView(v);                 // data sudah di memori → render seketika
  $$('.nav-btn,.bn-btn').forEach(b => b.classList.toggle('active', b.dataset.v === v));
  $('#crumbPage').textContent = titleOf(v);
  closeSidebar();
  window.scrollTo(0, 0);
}
function openSidebar() { $('#sidebar').classList.add('open'); $('#sbScrim').classList.add('show'); }
function closeSidebar() { $('#sidebar').classList.remove('open'); $('#sbScrim').classList.remove('show'); }

function buildNav() {
  $('#sbNav').innerHTML = menuFor().map(m => '<li><button type="button" class="nav-btn" data-act="go" data-v="' + m.id + '" title="' + esc(titleOf(m.id)) + '">' + ic(m.i) + '<span>' + esc(titleOf(m.id)) + '</span>' + (m.tag ? '<span class="tag">' + m.tag + '</span>' : '') + '</button></li>').join('');
  const cepat = ['beranda', 'tugas', 'ujian', 'nilai'];
  $('#bottomNav').innerHTML = cepat.map(id => { const m = MENU.find(x => x.id === id); return '<button type="button" class="bn-btn" data-act="go" data-v="' + id + '">' + ic(m.i) + '<span>' + esc(titleOf(id)) + '</span></button>'; }).join('') +
    '<button type="button" class="bn-btn" data-act="menu">' + ic('menu') + '<span>Menu</span></button>';
}
function logoHtml() { return S.logo ? '<img src="' + S.logo + '" alt="Logo sekolah">' : ic('cap', 'lg'); }
async function getImg(id) {
  if (!id) return '';
  if (S.img[id]) return S.img[id];
  try { const r = await rpc('apiGetGambar', S.token, id); if (r.success) { S.img[id] = r.data.data; return S.img[id]; } } catch (e) { /* abaikan */ }
  return '';
}
function applyBranding() {
  const id = (S.d && S.d.identitas) || S.boot || {};
  const sekolah = id.NamaSekolah || id.sekolah || 'SD Negeri Gebang 04', kelas = id.NamaKelas || id.kelas || 'Kelas 5B';
  const sem = id.Semester || id.semester || '', ta = id.TahunAjaran || id.ta || '';
  $('#loginTitle').textContent = 'Portal Belajar ' + kelas.replace(/^Kelas\s*/i, '');
  $('#loginSub').textContent = sekolah;
  if (S.d && S.d.identitas) {
    const lid = S.d.identitas.LogoID || '';
    if (!lid) S.logo = '';
    else if (S.logoId !== lid) { S.logoId = lid; getImg(lid).then(u => { S.logo = u; refreshLogos(); }); }
  }
  $('#sbSchool').textContent = sekolah.replace(/^SD Negeri/i, 'SDN').toUpperCase();
  $('#sbClass').textContent = kelas + ' Portal Belajar';
  $('#topSem').textContent = kelas + (sem ? ' • ' + sem.replace(/ \(.*\)/, '') : '') + (ta ? ' TA ' + ta : '');
  document.title = 'Portal Belajar ' + kelas + ' — ' + sekolah;
  refreshLogos();
}
function refreshLogos() { ['#loginLogo', '#sbLogo'].forEach(s => { const e = $(s); if (e) { e.innerHTML = logoHtml(); hydrate(e); } }); }

function showLogin(msg) {
  $('#appView').classList.add('hide'); $('#loginView').classList.remove('hide'); $('#boot').style.display = 'none';
  const e = $('#lgErr'); if (msg) { e.textContent = msg; e.classList.remove('hide'); } else e.classList.add('hide');
  $('#lgPass').value = '';
}
function enterApp() {
  $('#loginView').classList.add('hide'); $('#appView').classList.remove('hide'); $('#boot').style.display = 'none';
  $('#sbName').textContent = S.me.nama; $('#sbAvatar').textContent = initials(S.me.nama);
  $('#sbRole').textContent = { admin: 'Admin', guru: 'Guru Kelas 5B', murid: 'Murid / Wali' }[S.me.role];
  $('#topDate').textContent = tglPanjang(todayWIB()).replace(/(\d+) (\w+) /, (m, a, b) => a + ' ' + b.slice(0, 3) + ' ');
  buildNav(); applyBranding();
  $$('.view').forEach(v => { v.dataset.r = ''; v.innerHTML = ''; });
  go(menuFor().some(m => m.id === S.view) ? S.view : 'beranda');
  setSync();
  if (S.q.length) scheduleFlush(500);
}
function forceLogout(msg) {
  S.token = null; S.me = null; S.d = null; S.q = []; S.img = {}; S.logo = S.boot.logo || '';
  clearSaved(); closeModal();
  $$('.view').forEach(v => { v.dataset.r = ''; v.innerHTML = ''; });
  showLogin(msg || '');
}
function setTheme(t) {
  document.documentElement.setAttribute('data-theme', t);
  try { localStorage.setItem('p5b_theme', t); } catch (e) { /* abaikan */ }
  const b = $('#btnTheme'); if (b) { b.innerHTML = ic(t === 'dark' ? 'sun' : 'moon'); }
}

/* ── Login ── */
async function doLogin(e) {
  e.preventDefault();
  const u = $('#lgUser').value, p = $('#lgPass').value, err = $('#lgErr'), b = $('#lgBtn');
  err.classList.add('hide');
  if (!u.trim() || !p) { err.textContent = 'Isi username dan password.'; err.classList.remove('hide'); return; }
  b.disabled = true; b.innerHTML = '<span class="orb" style="width:16px;height:16px;border:2px solid rgba(0,0,0,.25);border-top-color:#0D1F18;border-radius:50%;display:inline-block;animation:spin .7s linear infinite"></span> Memeriksa…';
  try {
    const r = await call('apiLogin', u, p);
    if (!r.success) { err.textContent = r.message; err.classList.remove('hide'); return; }
    S.token = r.data.token; S.q = []; adopt(r.data); S.view = 'beranda'; persist();
    $('#lgPass').value = '';
    enterApp();
    if (S.me.wajibGanti) openGantiSandi(true);
  } catch (x) {
    err.textContent = 'Tidak dapat terhubung ke server. Periksa koneksi internet lalu coba lagi.'; err.classList.remove('hide');
  } finally { b.disabled = false; b.innerHTML = ic('login') + ' Masuk'; }
}
function openGantiSandi(wajib) {
  const sd = S.me && S.me.sandiDefault;
  openModal({
    title: wajib ? 'Ganti kata sandi bawaan' : 'Ganti kata sandi', icon: 'key', size: 'sm', persistent: !!wajib,
    body: '<form id="mf" novalidate>' + (wajib ? '<div class="info-box warn">' + ic('alert') + '<div>Akun ini masih memakai kata sandi bawaan. Demi keamanan data kelas, ganti sekarang sebelum melanjutkan.</div></div>' : (sd ? '<div class="info-box">' + ic('info') + '<div>Kata sandi Anda masih NISN. Disarankan menggantinya agar akun orang tua lebih aman.</div></div>' : '')) +
      '<div class="field"><label>Kata sandi saat ini</label><input class="input" type="password" name="lama" autocomplete="current-password"></div>' +
      '<div class="field"><label>Kata sandi baru</label><input class="input" type="password" name="baru" autocomplete="new-password"><span class="help">' + (S.me.role === 'murid' ? 'Minimal 6 karakter.' : 'Minimal 8 karakter, bukan sandi bawaan.') + '</span></div>' +
      '<div class="field"><label>Ulangi kata sandi baru</label><input class="input" type="password" name="ulang" autocomplete="new-password"></div>' +
      '<div class="errtxt hide" id="mfErr" role="alert"></div></form>',
    foot: (wajib ? '<button type="button" class="btn btn-ghost" data-act="logout">Keluar</button>' : '<button type="button" class="btn btn-ghost" data-act="modal-x">Batal</button>') + '<button class="btn btn-primary" form="mf" type="submit">' + ic('save') + ' Simpan</button>',
    onOpen: m => {
      $('#mf', m).onsubmit = async ev => {
        ev.preventDefault();
        const f = new FormData(ev.target), er = $('#mfErr'), sb = $('[type=submit]', m);
        er.classList.add('hide');
        const lama = f.get('lama'), baru = f.get('baru');
        if (!lama || !baru) return showErr(er, 'Lengkapi semua kolom.');
        if (baru !== f.get('ulang')) return showErr(er, 'Pengulangan kata sandi tidak sama.');
        sb.disabled = true;
        try {
          const r = await rpc('apiGantiSandi', S.token, lama, baru);
          if (!r.success) return showErr(er, r.message);
          S.token = r.data.token; S.me.wajibGanti = false; S.me.sandiDefault = false; persist();
          closeModal(); toast('ok', 'Kata sandi diganti', 'Gunakan kata sandi baru saat masuk berikutnya.');
        } catch (x) { showErr(er, 'Tidak dapat terhubung ke server.'); }
        finally { sb.disabled = false; }
      };
    }
  });
}
function showErr(el, msg) { el.textContent = msg; el.classList.remove('hide'); }

/* ── Klik global (delegasi) ── */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const a = el.dataset.act;
  if (a === 'modal-x') return closeModal();
  if (ACT[a]) ACT[a](el, e);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalCfg && !modalCfg.persistent) closeModal(); });
$('#modalBg').addEventListener('mousedown', e => { if (e.target.id === 'modalBg' && modalCfg && !modalCfg.persistent && !modalCfg.noBackdrop) closeModal(); });
Object.assign(ACT, {
  go: el => go(el.dataset.v),
  menu: () => openSidebar(),
  logout: () => { closeModal(); forceLogout(''); },
  'cf-yes': () => {}, 'cf-no': () => {}
});

/* ── Formulir umum (satu pembangun untuk semua entitas) ── */
function fieldHtml(f, v) {
  const val = v === undefined || v === null ? '' : v, req = f.req ? '<span class="req">*</span>' : '';
  let inp;
  if (f.t === 'select') inp = '<select class="input" name="' + f.k + '">' + (f.ph ? '<option value="">' + esc(f.ph) + '</option>' : '') + f.opts.map(o => { const ov = typeof o === 'object' ? o.v : o, ot = typeof o === 'object' ? o.t : o; return '<option value="' + esc(ov) + '"' + (String(ov) === String(val) ? ' selected' : '') + '>' + esc(ot) + '</option>'; }).join('') + '</select>';
  else if (f.t === 'textarea') inp = '<textarea class="input" name="' + f.k + '" maxlength="' + (f.max || 1000) + '" placeholder="' + esc(f.ph || '') + '">' + esc(val) + '</textarea>';
  else if (f.t === 'deadline') { const p = String(val).split(' '); inp = '<div class="row2"><input class="input" type="date" name="' + f.k + '_d" value="' + esc(p[0] || '') + '"><input class="input" type="time" name="' + f.k + '_t" value="' + esc(p[1] || '23:59') + '"></div>'; }
  else inp = '<input class="input" type="' + (f.t || 'text') + '" name="' + f.k + '" value="' + esc(val) + '" maxlength="' + (f.max || 150) + '" placeholder="' + esc(f.ph || '') + '"' + (f.inputmode ? ' inputmode="' + f.inputmode + '"' : '') + (f.ro ? ' readonly' : '') + ' autocomplete="off">';
  return '<div class="field"><label>' + esc(f.l) + req + '</label>' + inp + (f.help ? '<span class="help">' + f.help + '</span>' : '') + '</div>';
}
function formModal(cfg) {
  const rec = cfg.rec || {};
  const rows = cfg.fields.map(f => Array.isArray(f) ? '<div class="row2">' + f.map(x => fieldHtml(x, rec[x.k])).join('') + '</div>' : fieldHtml(f, rec[f.k])).join('');
  openModal({
    title: cfg.title, sub: cfg.sub, icon: cfg.icon, size: cfg.size,
    body: '<form id="mf" novalidate>' + (cfg.info || '') + rows + '<div class="errtxt hide" id="mfErr" role="alert"></div></form>',
    foot: (cfg.del ? '<button type="button" class="btn btn-danger sp" data-act="mf-del">' + ic('trash') + ' Hapus</button>' : '') + '<button type="button" class="btn btn-ghost" data-act="modal-x">Batal</button><button class="btn btn-primary" form="mf" type="submit">' + ic(cfg.sendIcon || 'save') + ' ' + esc(cfg.saveText || 'Simpan') + '</button>',
    onOpen: m => {
      if (cfg.del) $('[data-act=mf-del]', m).onclick = () => { closeModal(); cfg.del(); };
      $('#mf', m).onsubmit = ev => {
        ev.preventDefault();
        const f = new FormData(ev.target), vals = {};
        f.forEach((v, k) => { vals[k] = v; });
        try {
          const out = cfg.make(vals, rec);
          mutate({ op: 'simpan', entitas: cfg.ent, rec: out });
          closeModal(); toast('ok', cfg.okMsg || 'Tersimpan', '');
        } catch (x) { showErr($('#mfErr'), x.message); }
      };
    }
  });
}
function gabungDeadline(v, k) {
  const d = v[k + '_d'], t = v[k + '_t'];
  if (!d || !t) throw new Error('Tanggal dan waktu tenggat wajib diisi.');
  return d + ' ' + t;
}
async function hapusItem(ent, id, nama, extra) {
  const ok = await confirmBox({ title: 'Hapus data?', msg: 'Hapus <b>' + esc(nama) + '</b>?' + (extra ? ' ' + extra : '') + ' Tindakan ini tidak dapat dibatalkan.', ok: 'Hapus', danger: true });
  if (ok) { mutate({ op: 'hapus', entitas: ent, id: id }); toast('ok', 'Data dihapus', ''); }
}

/* Pencarian: filter lokal (didebounce) — tanpa panggilan server */
function bindFilter(root, map, onChange) {
  $$('[data-f]', root).forEach(el => {
    const h = () => { map[el.dataset.f] = el.value; if (map.page !== undefined) map.page = 1; onChange(); };
    el.addEventListener(el.tagName === 'INPUT' ? 'input' : 'change', el.tagName === 'INPUT' ? debounce(h, 120) : h);
  });
}
const filterBar = (map, items) => '<div class="card tools">' + items.map(i => i.t === 'search'
  ? '<div class="grow input-icon">' + ic('search') + '<input class="input" data-f="' + i.k + '" value="' + esc(map[i.k]) + '" placeholder="' + esc(i.ph) + '" aria-label="' + esc(i.ph) + '"></div>'
  : '<select class="input" data-f="' + i.k + '" aria-label="' + esc(i.l) + '">' + i.opts.map(o => '<option value="' + esc(o[0]) + '"' + (String(map[i.k]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>').join('') +
  '<button type="button" class="btn btn-soft" data-act="reset-filter">' + ic('refresh') + ' Reset</button></div>';
ACT['reset-filter'] = () => { const m = S.ui[S.view]; if (m) { Object.keys(m).forEach(k => { m[k] = k === 'page' ? 1 : (k === 'mode' ? m[k] : ''); }); } renderView(S.view); };

/* ── Tautan terkunci waktu: keputusan akhir selalu di server ── */
async function bukaTautan(jenis, id, el) {
  const item = (jenis === 'tugas' ? D().tugas : D().ujian).find(x => x.ID === id);
  if (!item) return;
  if (isStaff()) { if (item.URL) openLink(item.URL); else toast('err', 'Tidak ada tautan', 'Tambahkan tautan lewat tombol ubah.'); return; }
  if (jenis === 'tugas' && wibMs(item.Deadline) < nowMs()) return toast('err', 'Tenggat waktu sudah lewat', 'Tautan tugas sudah ditutup.');
  if (jenis === 'ujian' && item.Tanggal !== todayWIB()) return toast('err', 'Ujian belum/ sudah tidak dibuka', 'Tautan hanya aktif pada ' + tglPanjang(item.Tanggal) + '.');
  const w = window.open('about:blank', '_blank');
  if (el) el.disabled = true;
  try {
    const r = await rpc('apiBukaTautan', S.token, jenis, id);
    if (!r.success) { if (w) w.close(); return toast('err', 'Tautan tidak dapat dibuka', r.message); }
    if (w) { try { w.opener = null; } catch (e) { /* abaikan */ } w.location.replace(r.data.url); } else tautanManual(r.data.url);
  } catch (e) { if (w) w.close(); toast('err', 'Tidak dapat terhubung ke server', 'Coba lagi sebentar.'); }
  finally { if (el) el.disabled = false; }
}
ACT['open-tugas'] = el => bukaTautan('tugas', el.dataset.id, el);
ACT['open-ujian'] = el => bukaTautan('ujian', el.dataset.id, el);
ACT['open-url'] = el => { const m = D()[el.dataset.k].find(x => x.ID === el.dataset.id); if (m && m.URL) openLink(m.URL); };

/* ════════ BERANDA ════════ */
const tugasSort = () => D().tugas.slice().sort((a, b) => wibMs(a.Deadline) - wibMs(b.Deadline));
function tugasLi(t) {
  const st = tugasState(t), me = S.me.muridId, nl = me ? nilaiTugas(me, t.ID) : null, selesai = nl !== null;
  let aksi;
  if (selesai) aksi = '<span class="nil-pill' + (nl < 75 ? ' low' : '') + '" title="Nilai dari guru">' + fmtN(nl) + '</span>';
  else if (st.k === 'lewat') aksi = '<button type="button" class="btn btn-soft btn-sm" disabled>' + ic('lockClosed') + ' Tenggat waktu sudah lewat</button>';
  else if (!t.adaUrl && !t.URL) aksi = badge('Tanpa tautan', 'mute');
  else aksi = '<button type="button" class="btn btn-primary btn-sm" data-act="open-tugas" data-id="' + t.ID + '">' + ic('external') + ' Buka Tautan Tugas</button>';
  return '<div class="li"><div class="main-t"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px"><span class="sub-pill">' + esc(mapelPendek(t.Mapel)) + '</span>' + (selesai ? badge('Selesai & Dinilai', '', 1) : badge(st.label, st.cls)) + '</div><b' + (selesai ? ' style="text-decoration:line-through;opacity:.7"' : '') + '>' + esc(t.Judul) + '</b><small>' + ic('calendar', 'sm') + ' ' + esc(dlFmt(t.Deadline)) + '</small></div>' + aksi + '</div>';
}
function ujianLi(u) {
  const st = ujianState(u), me = S.me.muridId, nl = me ? nilaiUjian(me, u.ID) : null;
  let aksi;
  if (nl !== null) aksi = '<span class="nil-pill">' + fmtN(nl) + '</span>';
  else if (st.k === 'hari' && (u.adaUrl || u.URL)) aksi = '<button type="button" class="btn btn-primary btn-sm" data-act="open-ujian" data-id="' + u.ID + '">' + ic('external') + ' Mulai Ujian</button>';
  else if (st.k === 'akan') aksi = '<button type="button" class="btn btn-soft btn-sm" disabled>' + ic('lockClosed') + ' Terbuka ' + esc(tgl(u.Tanggal)) + '</button>';
  else aksi = badge(st.k === 'lewat' ? 'Selesai' : 'Tanpa tautan', 'mute');
  return '<div class="li"><div class="main-t"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:4px"><span class="sub-pill">' + esc(mapelPendek(u.Mapel)) + '</span>' + badge(st.label, st.cls) + '</div><b>' + esc(u.Judul) + '</b><small>' + ic('calendar', 'sm') + ' ' + esc(tglPanjang(u.Tanggal)) + '</small></div>' + aksi + '</div>';
}
function pengumumanLi(p, edit) {
  const k = String(p.Kategori).toLowerCase();
  return '<div class="li"><div class="main-t pgm ' + k + '"><div style="margin-bottom:4px;display:flex;gap:8px;align-items:center;flex-wrap:wrap">' + badge(p.Kategori, p.Kategori === 'Penting' ? 'bad' : p.Kategori === 'Info' ? 'warn' : '') + '<small>' + esc(tgl(p.Tanggal)) + '</small></div><b>' + esc(p.Judul) + '</b><small>' + esc((p.Deskripsi || '').slice(0, 110)) + ((p.Deskripsi || '').length > 110 ? '…' : '') + '</small></div>' +
    (p.URL ? '<button type="button" class="btn btn-icon" data-act="open-url" data-k="pengumuman" data-id="' + p.ID + '" aria-label="Buka tautan">' + ic('external') + '</button>' : '') + '</div>';
}
VIEWS.beranda = function () { return isStaff() ? berandaStaff() : berandaMurid(); };
function berandaStaff() {
  const d = D(), akt = aktif(), now = nowMs(), tdkAkt = d.murid.filter(m => m.Status === 'Tidak Aktif').length, mut = d.murid.filter(m => m.Status === 'Mutasi').length;
  const jalan = tugasSort().filter(t => wibMs(t.Deadline) >= now), akan = d.ujian.filter(u => u.Tanggal >= todayWIB()).sort((a, b) => a.Tanggal < b.Tanggal ? -1 : 1);
  const mapelN = new Set(d.materi.map(m => m.Mapel)).size;
  const persen = t => akt.length ? Math.round(akt.filter(m => nilaiTugas(m.ID, t.ID) !== null).length / akt.length * 100) : 0;
  const rt = jalan.length ? Math.round(jalan.reduce((a, t) => a + persen(t), 0) / jalan.length) : 0;
  const fokus = jalan[0] || tugasSort().slice(-1)[0], uj = akan[0];
  const acts = btn('add-materi', 'Tambah Materi', 'book', 'btn-primary') + btn('add-tugas', 'Buat Tugas', 'clipboard') + btn('add-ujian', 'Jadwalkan Ujian', 'calendar') + btn('input-nilai', 'Input Nilai', 'award') + btn('add-pengumuman', 'Pengumuman', 'megaphone');
  let mon = '';
  if (fokus) {
    const dn = akt.filter(m => nilaiTugas(m.ID, fokus.ID) !== null).length, p = persen(fokus), st = tugasState(fokus);
    mon += '<div class="card hover"><div class="item-card"><div class="top"><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="sub-pill">Tugas ' + esc(mapelPendek(fokus.Mapel)) + '</span>' + badge(st.label, st.cls) + '</div><small style="color:var(--text-2)">' + ic('clock', 'sm') + ' ' + esc(dlFmt(fokus.Deadline)) + '</small></div><h3>' + esc(fokus.Judul) + '</h3><p>' + esc(fokus.Deskripsi) + '</p>' +
      '<div class="card" style="padding:14px;background:var(--surface-solid)"><div style="display:flex;justify-content:space-between;font:600 12px var(--f-head);margin-bottom:8px"><span>Progres penilaian</span><span style="color:var(--primary-hi)">' + dn + ' / ' + akt.length + ' murid dinilai (' + p + '%)</span></div><div class="bar"><i style="width:' + p + '%"></i></div><div style="font:600 11px var(--f-head);margin-top:8px;color:var(--text-2)">' + dn + ' sudah dinilai • ' + (akt.length - dn) + ' belum dinilai</div></div>' +
      '<div class="foot">' + btn('rekap-tugas', 'Lihat Rekap Tugas', 'table', 'btn-primary btn-sm', 'data-id="' + fokus.ID + '"') + btn('nilai-tugas', 'Input Nilai Cepat', 'award', 'btn-soft btn-sm', 'data-id="' + fokus.ID + '"') + '</div></div></div>';
  } else mon += '<div class="card">' + kosong('Belum ada tugas. Buat tugas pertama dari tombol di atas.', 'clipboard') + '</div>';
  if (uj) mon += '<div class="card hover" style="margin-top:20px"><div class="item-card"><div class="top"><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="sub-pill">Ujian ' + esc(mapelPendek(uj.Mapel)) + '</span>' + badge(ujianState(uj).label, ujianState(uj).cls) + '</div><small style="color:var(--text-2)">' + ic('calendar', 'sm') + ' ' + esc(tglPanjang(uj.Tanggal)) + '</small></div><h3>' + esc(uj.Judul) + '</h3><div class="foot">' + btn('nilai-ujian', 'Input Nilai', 'award', 'btn-soft btn-sm', 'data-id="' + uj.ID + '"') + btn('go', 'Kelola Ujian', 'sliders', 'btn-soft btn-sm', 'data-v="ujian"') + '</div></div></div>';
  const peng = d.pengumuman.slice().sort((a, b) => a.Tanggal < b.Tanggal ? 1 : -1).slice(0, 3);
  const belum = fokus ? akt.filter(m => nilaiTugas(m.ID, fokus.ID) === null) : [];
  return hero('Portal administrasi & pembelajaran terpadu', 'Selamat Datang, ' + S.me.nama, 'Hari ini: ' + esc(tglPanjang(todayWIB())) + ' • TA ' + esc(d.identitas.TahunAjaran || ''), acts) +
    '<div class="grid g4" style="margin-bottom:24px">' +
    stat('Total Murid', 'users', d.murid.length, 'Siswa', badge(akt.length + ' Aktif', '', 1) + ' ' + (tdkAkt ? badge(tdkAkt + ' Tidak Aktif', 'mute') : '') + ' ' + (mut ? badge(mut + ' Mutasi', 'mute') : '')) +
    stat('Materi Aktif', 'book', d.materi.length, 'Materi', mapelN + ' dari ' + d.mapel.length + ' mata pelajaran tercakup') +
    stat('Tugas Berjalan', 'clipboard', jalan.length, 'Aktif', 'Rata-rata penilaian: ' + rt + '%<div class="bar" style="margin-top:8px"><i style="width:' + rt + '%"></i></div>') +
    stat('Ujian Terjadwal', 'fileText', akan.length, 'Ujian', uj ? esc(mapelPendek(uj.Mapel)) + ' • ' + esc(tgl(uj.Tanggal)) : 'Belum ada jadwal') + '</div>' +
    '<div class="grid g-main"><div><div class="sec-head"><h2>' + ic('chart') + ' Monitoring Tugas & Ujian Terkini</h2>' + btn('go', 'Buka Semua Penugasan', 'chevR', 'btn-ghost btn-sm', 'data-v="tugas"') + '</div>' + mon +
    '<div class="sec-head" style="margin-top:28px"><h2>' + ic('megaphone') + ' Pengumuman Kelas Aktif</h2>' + btn('add-pengumuman', 'Buat Baru', 'plus', 'btn-ghost btn-sm') + '</div><div class="list">' + (peng.length ? peng.map(p => pengumumanLi(p)).join('') : '<div class="card">' + kosong('Belum ada pengumuman.', 'megaphone') + '</div>') + '</div></div>' +
    '<div class="stack"><div class="card"><div class="sec-head" style="margin-top:0"><h2 style="font-size:18px">' + ic('alert') + ' Perhatian Belajar</h2>' + (belum.length ? badge(belum.length + ' Murid', 'bad') : badge('Semua dinilai', '', 1)) + '</div><p class="help" style="margin-top:0">' + (fokus ? 'Murid aktif yang belum memiliki nilai untuk tugas <b>' + esc(fokus.Judul) + '</b>.' : 'Belum ada tugas.') + '</p><div class="list">' +
    belum.slice(0, 6).map(m => '<div class="li"><div class="avatar" style="background:var(--pine)">' + esc(initials(m.Nama)) + '</div><div class="main-t"><b style="font-size:14px">' + esc(m.Nama) + '</b><small>Belum dinilai</small></div></div>').join('') +
    (belum.length > 6 ? '<small class="help">dan ' + (belum.length - 6) + ' murid lainnya…</small>' : '') + '</div></div></div></div>';
}
function berandaMurid() {
  const d = D(), me = S.me.muridId, now = nowMs(), m = muridById(me);
  const tugas = tugasSort(), jalan = tugas.filter(t => wibMs(t.Deadline) >= now && nilaiTugas(me, t.ID) === null);
  const selesai = tugas.filter(t => nilaiTugas(me, t.ID) !== null).length, total = tugas.length;
  const akan = d.ujian.filter(u => u.Tanggal >= todayWIB()).sort((a, b) => a.Tanggal < b.Tanggal ? -1 : 1);
  const rt = rataMurid(me), peng = d.pengumuman.slice().sort((a, b) => a.Tanggal < b.Tanggal ? 1 : -1).slice(0, 3);
  const tampil = jalan.concat(tugas.filter(t => nilaiTugas(me, t.ID) !== null).slice(-2)).slice(0, 6), pct = total ? Math.round(selesai / total * 100) : 0;
  const predikat = rt === null ? '' : rt >= 90 ? 'Amat Baik' : rt >= 80 ? 'Baik' : rt >= 70 ? 'Cukup' : 'Perlu Bimbingan';
  return '<div class="hero"><div><span class="eyebrow">' + ic('cap', 'sm') + ' Mode Murid & Orang Tua</span><h1>Halo, ' + esc(m ? m.Nama : S.me.nama) + '!</h1><p>Selamat datang di Portal Belajar Kelas 5B. Tetap semangat bereksplorasi, rajin membaca, dan jaga kesehatan setiap hari!</p></div>' +
    '<div class="card" style="min-width:230px;padding:16px 20px"><div class="eyebrow">Target Tugas</div><div style="font:700 34px var(--f-head);color:var(--primary-hi)">' + selesai + '<span style="font-size:20px;color:var(--text)">/' + total + '</span></div><div class="bar" style="margin:6px 0"><i style="width:' + pct + '%"></i></div><small class="help">Tugas dengan nilai dari guru</small></div></div>' +
    (S.me.sandiDefault ? '<div class="info-box warn">' + ic('alert') + '<div style="flex:1">Kata sandi akun masih NISN. Ganti agar akun lebih aman.</div>' + btn('ganti-sandi', 'Ganti sandi', 'key', 'btn-soft btn-sm') + '</div>' : '') +
    '<div class="grid g3" style="margin-bottom:24px">' +
    stat('Tugas Tertunda', 'clipboard', jalan.length, 'Tugas Aktif', jalan.length ? 'Kirimkan sebelum tenggat waktu.' : 'Tidak ada tugas yang menunggu. Hebat!') +
    stat('Agenda Evaluasi', 'fileText', akan.length ? esc(tgl(akan[0].Tanggal)) : '-', '', akan.length ? esc(mapelPendek(akan[0].Mapel)) + ' — ' + esc(akan[0].Judul) : 'Belum ada ujian terjadwal') +
    stat('Capaian Akademik', 'award', fmtN(rt), '/ 100', rt === null ? 'Belum ada nilai.' : badge(predikat, '', 1) + ' dari ' + (d.nilai.filter(x => x.MuridID === me).length + d.statusTugas.filter(x => x.MuridID === me).length) + ' nilai') + '</div>' +
    '<div class="grid g-main"><div><div class="sec-head"><h2>' + ic('clipboard') + ' Tugas dengan Deadline Terdekat</h2>' + btn('go', 'Semua Tugas', 'chevR', 'btn-ghost btn-sm', 'data-v="tugas"') + '</div><div class="list">' + (tampil.length ? tampil.map(tugasLi).join('') : '<div class="card">' + kosong('Belum ada tugas dari guru.', 'clipboard') + '</div>') + '</div></div>' +
    '<div><div class="sec-head"><h2>' + ic('fileText') + ' Ujian Mendatang</h2></div><div class="list">' + (akan.length ? akan.slice(0, 3).map(ujianLi).join('') : '<div class="card">' + kosong('Belum ada ujian terjadwal.', 'fileText') + '</div>') + '</div></div></div>' +
    '<div class="sec-head" style="margin-top:28px"><h2>' + ic('megaphone') + ' Pengumuman Kelas untuk Murid & Wali</h2>' + btn('go', 'Semua Pengumuman', 'chevR', 'btn-ghost btn-sm', 'data-v="pengumuman"') + '</div><div class="list">' + (peng.length ? peng.map(p => pengumumanLi(p)).join('') : '<div class="card">' + kosong('Belum ada pengumuman.', 'megaphone') + '</div>') + '</div>';
}
ACT['ganti-sandi'] = () => openGantiSandi(false);

/* ════════ DATA MURID / PANTAU RIWAYAT ════════ */
const MURID_PER = 10;
VIEWS.murid = function () {
  const st = isStaff(), d = D(), akt = d.murid.filter(m => m.Status === 'Aktif').length, tdk = d.murid.filter(m => m.Status === 'Tidak Aktif').length, mut = d.murid.filter(m => m.Status === 'Mutasi').length;
  const L = d.murid.filter(m => m.JK === 'L').length, P = d.murid.filter(m => m.JK === 'P').length, f = S.ui.murid;
  const acts = st ? btn('imp-murid', 'Impor Excel', 'upload') + btn('exp-murid', 'Ekspor Excel', 'download') + btn('add-murid', 'Tambah Murid Baru', 'plus', 'btn-primary') + btn('del-semua-murid', 'Hapus Semua', 'trash', 'btn-danger') : '';
  return hero(st ? 'Buku induk digital' : 'Pantau riwayat kelas', st ? 'Data Murid Kelas 5B' : 'Teman Sekelas 5B', st ? 'Kelola data identitas peserta didik, NISN, status keaktifan, dan impor/ekspor data kelas secara terpusat.' : 'Data teman sekelas. NISN hanya terlihat untuk akun Anda sendiri.', acts) +
    '<div class="grid g4 keep2" style="margin-bottom:20px">' + stat('Total Murid', 'users', d.murid.length, 'Anak', '') + stat('Murid Aktif', 'checkCircle', akt, 'Anak', '') + stat('Tidak Aktif / Mutasi', 'logout', tdk + mut, 'Anak', tdk + ' tidak aktif • ' + mut + ' mutasi') + stat('Rasio L / P', 'users', L + ' / ' + P, '', 'Laki-laki / Perempuan') + '</div>' +
    filterBar(f, [{ t: 'search', k: 'q', ph: st ? 'Cari nama murid atau NISN…' : 'Cari nama murid…' }, { t: 'sel', k: 'st', l: 'Status', opts: [['', 'Semua Status'], ['Aktif', 'Aktif'], ['Tidak Aktif', 'Tidak Aktif'], ['Mutasi', 'Mutasi']] }, { t: 'sel', k: 'jk', l: 'Gender', opts: [['', 'Semua Gender'], ['L', 'Laki-laki'], ['P', 'Perempuan']] }]) +
    '<div class="tbl-wrap"><div class="tbl-scroll" id="muridTbl"></div></div>';
};
function filteredMurid() {
  const f = S.ui.murid, q = f.q.trim().toLowerCase();
  return D().murid.filter(m => (!f.st || m.Status === f.st) && (!f.jk || m.JK === f.jk) && (!q || m.Nama.toLowerCase().indexOf(q) >= 0 || String(m.NISN).indexOf(q) >= 0))
    .sort((a, b) => a.Nama.localeCompare(b.Nama, 'id'));
}
function renderMuridTbl() {
  const st = isStaff(), list = filteredMurid(), f = S.ui.murid, pages = Math.max(1, Math.ceil(list.length / MURID_PER));
  if (f.page > pages) f.page = pages;
  const from = (f.page - 1) * MURID_PER, rows = list.slice(from, from + MURID_PER);
  const sb = s => s === 'Aktif' ? badge('Aktif', '', 1) : s === 'Mutasi' ? badge('Mutasi', 'warn', 1) : badge('Tidak Aktif', 'mute', 1);
  let h = '<table class="tbl stack-m"><thead><tr><th>No</th><th>Nama lengkap</th>' + '<th>NISN</th><th>Tempat, tgl lahir</th><th class="c">L/P</th><th class="c">Status</th>' + (st ? '<th class="r">Aksi</th>' : '') + '</tr></thead><tbody>';
  if (!rows.length) h += '<tr><td colspan="7">' + kosong('Tidak ada murid yang cocok dengan filter.', 'users') + '</td></tr>';
  rows.forEach((m, i) => {
    const sendiri = m.ID === S.me.muridId;
    h += '<tr' + (sendiri ? ' class="me-row"' : '') + '><td data-l="No">' + String(from + i + 1).padStart(2, '0') + '</td><td data-l="Nama"><div class="who"><span class="avatar">' + esc(initials(m.Nama)) + '</span><span>' + esc(m.Nama) + (sendiri ? ' ' + badge('Saya', '') : '') + '</span></div></td><td data-l="NISN" class="mono">' + (m.NISN ? esc(m.NISN) : '••••••••••') + '</td><td data-l="TTL">' + esc((m.Tempat ? m.Tempat + ', ' : '') + (m.TglLahir ? tgl(m.TglLahir) : '')) + '</td><td data-l="L/P" class="c">' + esc(m.JK) + '</td><td data-l="Status" class="c">' + sb(m.Status) + '</td>' +
      (st ? '<td class="r act"><span class="row-act">' + iconBtn('edit-murid', 'edit', 'Ubah', m.ID) + iconBtn('del-murid', 'trash', 'Hapus', m.ID, 1) + '</span></td>' : '') + '</tr>';
  });
  h += '</tbody></table><div class="pager"><span>Menampilkan ' + (list.length ? from + 1 : 0) + ' – ' + (from + rows.length) + ' dari ' + list.length + ' murid Kelas 5B</span><div class="pg">';
  h += '<button type="button" data-act="pg-murid" data-p="' + (f.page - 1) + '"' + (f.page <= 1 ? ' disabled' : '') + ' aria-label="Sebelumnya">' + ic('chevL', 'sm') + '</button>';
  for (let p = Math.max(1, f.page - 2); p <= Math.min(pages, Math.max(1, f.page - 2) + 4); p++) h += '<button type="button" data-act="pg-murid" data-p="' + p + '"' + (p === f.page ? ' class="on"' : '') + '>' + p + '</button>';
  h += '<button type="button" data-act="pg-murid" data-p="' + (f.page + 1) + '"' + (f.page >= pages ? ' disabled' : '') + ' aria-label="Berikutnya">' + ic('chevR', 'sm') + '</button></div></div>';
  const box = $('#muridTbl'); if (box) box.innerHTML = h;
  hydrate(box);
}
AFTER.murid = el => { renderMuridTbl(); bindFilter(el, S.ui.murid, renderMuridTbl); };
ACT['pg-murid'] = el => { S.ui.murid.page = +el.dataset.p; renderMuridTbl(); };

const muridFields = () => [{ k: 'Nama', l: 'Nama lengkap', req: 1, max: 100, ph: 'Sesuai buku induk' }, [{ k: 'NISN', l: 'NISN (10 digit)', req: 1, max: 10, inputmode: 'numeric', ph: '0123456789' }, { k: 'JK', l: 'Jenis kelamin', t: 'select', opts: [{ v: 'L', t: 'Laki-laki' }, { v: 'P', t: 'Perempuan' }], req: 1 }], [{ k: 'Tempat', l: 'Tempat lahir', max: 60 }, { k: 'TglLahir', l: 'Tanggal lahir', t: 'date' }], { k: 'Status', l: 'Status', t: 'select', opts: ['Aktif', 'Tidak Aktif', 'Mutasi'] }];
function muridForm(rec) {
  const baru = !rec;
  formModal({
    title: baru ? 'Tambah Murid Baru' : 'Ubah Data Murid', icon: 'userCheck', sub: 'Kelas 5B', ent: 'murid', rec: rec || { Status: 'Aktif', JK: 'L' }, fields: muridFields(), okMsg: baru ? 'Murid ditambahkan' : 'Data murid diperbarui',
    info: '<div class="info-box">' + ic('info') + '<div>Akun login dibuat otomatis: <b>username = nama lengkap huruf kapital</b>, <b>password awal = NISN</b>. NISN tidak boleh sama dengan murid lain.</div></div>',
    make: (v, old) => {
      const nisn = String(v.NISN || '').trim();
      if (!/^\d{10}$/.test(nisn)) throw new Error('NISN harus 10 digit angka.');
      if (D().murid.some(x => x.NISN === nisn && x.ID !== old.ID)) throw new Error('NISN ' + nisn + ' sudah dipakai murid lain.');
      return { ID: old.ID || uuid(), Nama: vTeks(v.Nama, 100, true, 'Nama lengkap').replace(/\s+/g, ' '), NISN: nisn, Tempat: vTeks(v.Tempat, 60, false, 'Tempat lahir'), TglLahir: v.TglLahir || '', JK: v.JK, Status: v.Status || 'Aktif', Dibuat: old.Dibuat || nowStrWIB() };
    }
  });
}
Object.assign(ACT, {
  'add-murid': () => muridForm(null),
  'edit-murid': el => muridForm(muridById(el.dataset.id)),
  'del-murid': el => { const m = muridById(el.dataset.id); hapusItem('murid', m.ID, m.Nama, 'Nilai, status tugas, dan akun login murid ini juga ikut terhapus.'); },
  'del-semua-murid': async () => {
    const ok = await confirmBox({ title: 'Hapus semua murid?', msg: 'Seluruh data murid, nilai, status tugas, dan akun murid (' + D().murid.length + ' data) akan dihapus permanen.', typed: 'HAPUS', ok: 'Hapus semua', danger: true });
    if (!ok) return;
    try { await flush(); const r = await rpc('apiHapusSemuaMurid', S.token); if (!r.success) return toast('err', 'Gagal menghapus', r.message); await resync(); toast('ok', 'Semua data murid dihapus', ''); }
    catch (e) { toast('err', 'Tidak dapat terhubung ke server', ''); }
  }
});

/* ════════ MATERI ════════ */
VIEWS.materi = function () {
  const f = S.ui.materi, st = isStaff(), d = D(), mapelN = new Set(d.materi.map(m => m.Mapel)).size, tautan = d.materi.filter(m => m.URL).length;
  const list = d.materi.filter(m => (!f.mapel || m.Mapel === f.mapel) && (!f.q || (m.Judul + ' ' + m.Deskripsi).toLowerCase().indexOf(f.q.trim().toLowerCase()) >= 0)).sort((a, b) => a.Dibuat < b.Dibuat ? 1 : -1);
  return hero('Pembelajaran', 'Materi Pembelajaran Kelas 5B', 'Modul ajar, rangkuman, presentasi, dan tautan referensi digital untuk ' + d.mapel.length + ' mata pelajaran.', st ? btn('add-materi', 'Tambah Materi Baru', 'plus', 'btn-primary') : '') +
    '<div class="grid g3 keep2" style="margin-bottom:20px">' + stat('Total Materi', 'book', d.materi.length, 'Materi', '') + stat('Cakupan Mapel', 'list', mapelN, 'Mapel', 'dari ' + d.mapel.length + ' mata pelajaran') + stat('Bertautan', 'link', tautan, 'Tautan', 'materi dengan tautan digital') + '</div>' +
    filterBar(f, [{ t: 'search', k: 'q', ph: 'Cari judul atau deskripsi materi…' }, { t: 'sel', k: 'mapel', l: 'Mata pelajaran', opts: [['', 'Semua mata pelajaran']].concat(d.mapel.map(m => [m, m])) }]) +
    (list.length ? '<div class="cards">' + list.map(m => '<div class="card hover item-card"><div class="top"><span class="sub-pill" title="' + esc(m.Mapel) + '">' + esc(mapelPendek(m.Mapel)) + '</span></div><h3>' + esc(m.Judul) + '</h3><p>' + esc(m.Deskripsi) + '</p><div class="foot">' +
      (m.URL ? '<button type="button" class="btn btn-soft btn-sm" data-act="open-url" data-k="materi" data-id="' + m.ID + '">' + ic('external') + ' Buka Materi</button>' : '<span class="badge mute" style="flex:1;justify-content:center">Tanpa tautan</span>') +
      (st ? iconBtn('edit-materi', 'edit', 'Ubah', m.ID) + iconBtn('del-materi', 'trash', 'Hapus', m.ID, 1) : '') + '</div></div>').join('') + '</div>' : '<div class="card">' + kosong('Belum ada materi yang cocok.', 'book') + '</div>');
};
AFTER.materi = el => bindFilter(el, S.ui.materi, () => renderView('materi'));
function materiForm(rec) {
  formModal({ title: rec ? 'Ubah Materi' : 'Tambah Materi Baru', icon: 'book', sub: 'Kelas 5B', ent: 'materi', rec: rec || {}, okMsg: 'Materi tersimpan',
    fields: [{ k: 'Mapel', l: 'Mata pelajaran', t: 'select', opts: D().mapel, ph: 'Pilih mata pelajaran', req: 1 }, { k: 'Judul', l: 'Judul materi', req: 1 }, { k: 'Deskripsi', l: 'Deskripsi', t: 'textarea' }, { k: 'URL', l: 'Tautan (opsional)', t: 'url', max: 500, ph: 'https://drive.google.com/…' }],
    make: (v, old) => { if (!v.Mapel) throw new Error('Pilih mata pelajaran.'); return { ID: old.ID || uuid(), Mapel: v.Mapel, Judul: vTeks(v.Judul, 150, true, 'Judul'), Deskripsi: vTeks(v.Deskripsi, 1000, false, 'Deskripsi'), URL: vUrl(v.URL), Dibuat: old.Dibuat || nowStrWIB() }; } });
}
Object.assign(ACT, { 'add-materi': () => materiForm(null), 'edit-materi': el => materiForm(D().materi.find(x => x.ID === el.dataset.id)), 'del-materi': el => { const m = D().materi.find(x => x.ID === el.dataset.id); hapusItem('materi', m.ID, m.Judul); } });

/* ════════ TUGAS ════════ */
VIEWS.tugas = function () {
  const f = S.ui.tugas, st = isStaff(), d = D(), now = nowMs(), akt = aktif(), me = S.me.muridId;
  let list = tugasSort().reverse().filter(t => !f.mapel || t.Mapel === f.mapel);
  if (f.st) list = list.filter(t => { const k = tugasState(t).k; return f.st === 'jalan' ? k !== 'lewat' : k === 'lewat'; });
  const jalan = d.tugas.filter(t => wibMs(t.Deadline) >= now).length;
  const perluNilai = st ? d.tugas.reduce((a, t) => a + akt.filter(m => nilaiTugas(m.ID, t.ID) === null).length, 0) : 0;
  const selesai = me ? d.tugas.filter(t => nilaiTugas(me, t.ID) !== null).length : 0;
  const cardT = t => {
    const s = tugasState(t), dn = akt.filter(m => nilaiTugas(m.ID, t.ID) !== null).length, p = akt.length ? Math.round(dn / akt.length * 100) : 0, nl = me ? nilaiTugas(me, t.ID) : null;
    return '<div class="card hover item-card"><div class="top"><span class="sub-pill" title="' + esc(t.Mapel) + '">' + esc(mapelPendek(t.Mapel)) + '</span>' + badge(s.label, s.cls) + '</div><small style="color:var(--text-2)">' + ic('calendar', 'sm') + ' ' + esc(dlFmt(t.Deadline)) + '</small><h3>' + esc(t.Judul) + '</h3><p>' + esc(t.Deskripsi) + '</p>' +
      (st ? '<div><div style="display:flex;justify-content:space-between;font:600 12px var(--f-head);margin-bottom:6px"><span>Penilaian</span><span style="color:var(--primary-hi)">' + dn + ' / ' + akt.length + ' murid (' + p + '%)</span></div><div class="bar"><i style="width:' + p + '%"></i></div></div>'
        + '<div class="foot">' + btn('nilai-tugas', 'Input Nilai', 'award', 'btn-primary btn-sm', 'data-id="' + t.ID + '"') + iconBtn('rekap-tugas', 'table', 'Rekap Tugas', t.ID) + (t.URL ? iconBtn('open-url-t', 'external', 'Buka tautan', t.ID) : '') + iconBtn('edit-tugas', 'edit', 'Ubah', t.ID) + iconBtn('del-tugas', 'trash', 'Hapus', t.ID, 1) + '</div>'
        : '<div class="foot">' + (nl !== null ? '<span class="badge" style="flex:1;justify-content:center">Selesai & dinilai</span><span class="nil-pill' + (nl < 75 ? ' low' : '') + '">' + fmtN(nl) + '</span>'
          : s.k === 'lewat' ? '<button type="button" class="btn btn-soft btn-sm" disabled>' + ic('lockClosed') + ' Tenggat waktu sudah lewat</button>'
          : (t.adaUrl || t.URL) ? '<button type="button" class="btn btn-primary btn-sm" data-act="open-tugas" data-id="' + t.ID + '">' + ic('external') + ' Buka Tautan Tugas</button>' : '<span class="badge mute" style="flex:1;justify-content:center">Tanpa tautan</span>') + '</div>') + '</div>';
  };
  return hero('Penugasan', 'Tugas Kelas 5B', st ? 'Kelola penugasan, pantau tenggat waktu, dan masukkan nilai tugas murid.' : 'Buka tautan tugas sebelum tenggat waktu. Tugas dianggap selesai setelah guru memasukkan nilai.', st ? btn('add-tugas', 'Buat Tugas Baru', 'plus', 'btn-primary') : '') +
    '<div class="grid g3 keep2" style="margin-bottom:20px">' + stat('Total Tugas', 'clipboard', d.tugas.length, 'Tugas', '') + stat('Berjalan', 'clock', jalan, 'Aktif', 'masih sebelum tenggat') + (st ? stat('Nilai Belum Diisi', 'award', perluNilai, 'Entri', 'murid aktif × tugas') : stat('Selesai & Dinilai', 'checkCircle', selesai, 'Tugas', '')) + '</div>' +
    filterBar(f, [{ t: 'sel', k: 'mapel', l: 'Mata pelajaran', opts: [['', 'Semua mapel']].concat(d.mapel.map(m => [m, m])) }, { t: 'sel', k: 'st', l: 'Status', opts: [['', 'Status: Semua'], ['jalan', 'Berjalan'], ['lewat', 'Tenggat lewat']] }]) +
    (list.length ? '<div class="cards">' + list.map(cardT).join('') + '</div>' : '<div class="card">' + kosong('Belum ada tugas yang cocok.', 'clipboard') + '</div>');
};
AFTER.tugas = el => bindFilter(el, S.ui.tugas, () => renderView('tugas'));
function tugasForm(rec) {
  formModal({ title: rec ? 'Ubah Tugas' : 'Buat Tugas Baru — Kelas 5B', icon: 'clipboard', sub: D().identitas.Semester + ' TA ' + D().identitas.TahunAjaran, ent: 'tugas', rec: rec || {}, okMsg: 'Tugas tersimpan', saveText: rec ? 'Simpan' : 'Terbitkan Tugas', sendIcon: rec ? 'save' : 'send',
    info: '<div class="info-box">' + ic('info') + '<div>Murid hanya dapat membuka tautan tugas <b>sebelum tenggat waktu</b>. Pengecekan dilakukan di server.</div></div>',
    fields: [{ k: 'Mapel', l: 'Mata pelajaran', t: 'select', opts: D().mapel, ph: 'Pilih mata pelajaran', req: 1 }, { k: 'Judul', l: 'Judul tugas', req: 1 }, { k: 'Deskripsi', l: 'Deskripsi & petunjuk pengerjaan', t: 'textarea' }, { k: 'Deadline', l: 'Tenggat (tanggal & waktu WIB)', t: 'deadline', req: 1 }, { k: 'URL', l: 'Tautan referensi / Google Drive (opsional)', t: 'url', max: 500, ph: 'https://drive.google.com/…' }],
    make: (v, old) => { if (!v.Mapel) throw new Error('Pilih mata pelajaran.'); return { ID: old.ID || uuid(), Mapel: v.Mapel, Judul: vTeks(v.Judul, 150, true, 'Judul'), Deskripsi: vTeks(v.Deskripsi, 1000, false, 'Deskripsi'), URL: vUrl(v.URL), Deadline: gabungDeadline(v, 'Deadline'), Dibuat: old.Dibuat || nowStrWIB() }; } });
}
Object.assign(ACT, {
  'add-tugas': () => tugasForm(null), 'edit-tugas': el => tugasForm(D().tugas.find(x => x.ID === el.dataset.id)),
  'del-tugas': el => { const t = D().tugas.find(x => x.ID === el.dataset.id); hapusItem('tugas', t.ID, t.Judul, 'Nilai tugas ini juga ikut terhapus.'); },
  'open-url-t': el => { const t = D().tugas.find(x => x.ID === el.dataset.id); if (t && t.URL) openLink(t.URL); }
});

/* ════════ UJIAN ONLINE ════════ */
VIEWS.ujian = function () {
  const f = S.ui.ujian, st = isStaff(), d = D(), akt = aktif(), me = S.me.muridId;
  let list = d.ujian.slice().sort((a, b) => a.Tanggal < b.Tanggal ? 1 : -1).filter(u => !f.mapel || u.Mapel === f.mapel);
  if (f.st) list = list.filter(u => (f.st === 'lewat') === (ujianState(u).k === 'lewat'));
  const akan = d.ujian.filter(u => u.Tanggal >= todayWIB()).length, hariIni = d.ujian.filter(u => u.Tanggal === todayWIB()).length;
  const cardU = u => {
    const s = ujianState(u), dn = akt.filter(m => nilaiUjian(m.ID, u.ID) !== null).length, p = akt.length ? Math.round(dn / akt.length * 100) : 0, nl = me ? nilaiUjian(me, u.ID) : null;
    return '<div class="card hover item-card"><div class="top"><span class="sub-pill" title="' + esc(u.Mapel) + '">' + esc(mapelPendek(u.Mapel)) + '</span>' + badge(s.label, s.cls) + '</div><small style="color:var(--text-2)">' + ic('calendar', 'sm') + ' ' + esc(tglPanjang(u.Tanggal)) + '</small><h3>' + esc(u.Judul) + '</h3>' +
      (st ? '<div><div style="display:flex;justify-content:space-between;font:600 12px var(--f-head);margin-bottom:6px"><span>Nilai terisi</span><span style="color:var(--primary-hi)">' + dn + ' / ' + akt.length + ' murid (' + p + '%)</span></div><div class="bar"><i style="width:' + p + '%"></i></div></div><div class="foot">' + btn('nilai-ujian', 'Input Nilai', 'award', 'btn-primary btn-sm', 'data-id="' + u.ID + '"') + iconBtn('rekap-ujian', 'table', 'Rekap Ujian', u.ID) + (u.URL ? iconBtn('open-url-u', 'external', 'Buka tautan', u.ID) : '') + iconBtn('edit-ujian', 'edit', 'Ubah', u.ID) + iconBtn('del-ujian', 'trash', 'Hapus', u.ID, 1) + '</div>'
        : '<div class="foot">' + (nl !== null ? '<span class="badge" style="flex:1;justify-content:center">Nilai Anda</span><span class="nil-pill' + (nl < 75 ? ' low' : '') + '">' + fmtN(nl) + '</span>'
          : s.k === 'hari' && (u.adaUrl || u.URL) ? '<button type="button" class="btn btn-primary btn-sm" data-act="open-ujian" data-id="' + u.ID + '">' + ic('external') + ' Mulai Ujian</button>'
          : s.k === 'akan' ? '<button type="button" class="btn btn-soft btn-sm" disabled>' + ic('lockClosed') + ' Terbuka pada ' + esc(tgl(u.Tanggal)) + '</button>' : '<span class="badge mute" style="flex:1;justify-content:center">' + (s.k === 'lewat' ? 'Ujian sudah selesai' : 'Tanpa tautan') + '</span>') + '</div>') + '</div>';
  };
  return hero('Evaluasi', 'Ujian Online Kelas 5B', st ? 'Jadwalkan ujian dan pantau siapa yang sudah mengikuti. Ujian dikerjakan lewat tautan; nilai dimasukkan guru.' : 'Tautan ujian hanya terbuka pada tanggal ujian.', st ? btn('add-ujian', 'Jadwalkan Ujian', 'plus', 'btn-primary') : '') +
    '<div class="grid g3 keep2" style="margin-bottom:20px">' + stat('Total Ujian', 'fileText', d.ujian.length, 'Ujian', '') + stat('Akan Datang', 'calendar', akan, 'Ujian', 'termasuk hari ini') + stat('Hari Ini', 'clock', hariIni, 'Ujian', hariIni ? 'Tautan terbuka hari ini' : 'Tidak ada ujian hari ini') + '</div>' +
    filterBar(f, [{ t: 'sel', k: 'mapel', l: 'Mata pelajaran', opts: [['', 'Semua mapel']].concat(d.mapel.map(m => [m, m])) }, { t: 'sel', k: 'st', l: 'Status', opts: [['', 'Status: Semua'], ['akan', 'Akan datang'], ['lewat', 'Selesai']] }]) +
    (list.length ? '<div class="cards">' + list.map(cardU).join('') + '</div>' : '<div class="card">' + kosong('Belum ada ujian yang cocok.', 'fileText') + '</div>');
};
AFTER.ujian = el => bindFilter(el, S.ui.ujian, () => renderView('ujian'));
function ujianForm(rec) {
  formModal({ title: rec ? 'Ubah Ujian' : 'Jadwalkan Ujian', icon: 'fileText', sub: D().identitas.Semester + ' TA ' + D().identitas.TahunAjaran, ent: 'ujian', rec: rec || {}, okMsg: 'Ujian tersimpan',
    info: '<div class="info-box">' + ic('info') + '<div>Murid hanya dapat membuka tautan ujian <b>pada tanggal ujian</b>. Pengecekan dilakukan di server.</div></div>',
    fields: [{ k: 'Mapel', l: 'Mata pelajaran', t: 'select', opts: D().mapel, ph: 'Pilih mata pelajaran', req: 1 }, { k: 'Judul', l: 'Judul ujian', req: 1 }, { k: 'Tanggal', l: 'Tanggal ujian', t: 'date', req: 1 }, { k: 'URL', l: 'Tautan ujian (opsional)', t: 'url', max: 500, ph: 'https://forms.gle/…' }],
    make: (v, old) => { if (!v.Mapel) throw new Error('Pilih mata pelajaran.'); if (!v.Tanggal) throw new Error('Tanggal ujian wajib diisi.'); return { ID: old.ID || uuid(), Mapel: v.Mapel, Judul: vTeks(v.Judul, 150, true, 'Judul'), URL: vUrl(v.URL), Tanggal: v.Tanggal, Dibuat: old.Dibuat || nowStrWIB() }; } });
}
Object.assign(ACT, {
  'add-ujian': () => ujianForm(null), 'edit-ujian': el => ujianForm(D().ujian.find(x => x.ID === el.dataset.id)),
  'del-ujian': el => { const u = D().ujian.find(x => x.ID === el.dataset.id); hapusItem('ujian', u.ID, u.Judul, 'Nilai ujian ini juga ikut terhapus.'); },
  'open-url-u': el => { const u = D().ujian.find(x => x.ID === el.dataset.id); if (u && u.URL) openLink(u.URL); }
});

/* ════════════════════════════════════════════════════════════
   BAGIAN 3 — NILAI, PENGUMUMAN, PROFIL, IDENTITAS, PENGGUNA, EXCEL, INISIALISASI
   ════════════════════════════════════════════════════════════ */
const jsonArr = s => { try { const a = JSON.parse(s || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };

/* ── Unduh PDF rekap (dibuat server, dikirim base64) ── */
async function unduhRekap(jenis, param, el) {
  if (el) el.disabled = true;
  toast('ok', 'Menyiapkan PDF…', 'Mohon tunggu sebentar.');
  try {
    await flush();
    const r = await rpc('apiRekapPdf', S.token, jenis, param || '');
    if (!r.success) return toast('err', 'PDF gagal dibuat', r.message);
    saveBlob(b64Blob(r.data.base64, 'application/pdf'), r.data.nama);
    toast('ok', 'PDF diunduh', r.data.nama);
  } catch (e) { toast('err', 'Tidak dapat terhubung ke server', 'Coba lagi sebentar.'); }
  finally { if (el) el.disabled = false; }
}
Object.assign(ACT, {
  'pdf-nilai-kelas': el => unduhRekap('nilai', 'klasikal', el),
  'pdf-nilai-murid': el => unduhRekap('nilai', el.dataset.id, el)
});

/* ════════ NILAI ════════ */
const nilaiPill = v => v === null ? '<span class="nil-pill none">–</span>' : '<span class="nil-pill' + (v < 75 ? ' low' : '') + '">' + fmtN(v) + '</span>';
VIEWS.nilai = function () {
  const f = S.ui.nilai, st = isStaff(), d = D(), akt = aktif(), uj = f.mode === 'ujian';
  const items = uj ? d.ujian.slice().sort((a, b) => a.Tanggal < b.Tanggal ? -1 : 1) : tugasSort();
  const get = uj ? nilaiUjian : nilaiTugas;
  const rows = akt.map(m => {
    const vals = items.map(x => get(m.ID, x.ID));
    return { m: m, vals: vals, avg: rata(vals) };
  });
  const semuaRata = rata(rows.map(r => r.avg));
  const rank = rows.filter(r => r.avg !== null).sort((a, b) => b.avg - a.avg);
  const best = rank[0];
  const acts = st ? btn('input-nilai', 'Input Nilai', 'award', 'btn-primary') + btn('pdf-nilai-kelas', 'PDF Rekap Kelas', 'download') : '';
  let tbl = '<table class="tbl"><thead><tr><th>No</th><th>Nama murid</th>' + items.map(x => '<th class="c" title="' + esc(x.Judul) + '">' + esc(mapelPendek(x.Mapel)) + '<br><span style="font-weight:500;letter-spacing:0;text-transform:none;color:var(--text-2)">' + esc(String(x.Judul).slice(0, 16)) + '</span></th>').join('') + '<th class="c">Rata-rata</th>' + (st ? '<th class="r">PDF</th>' : '') + '</tr></thead><tbody>';
  if (!rows.length) tbl += '<tr><td colspan="' + (items.length + 4) + '">' + kosong('Belum ada murid aktif.', 'users') + '</td></tr>';
  rows.sort((a, b) => a.m.Nama.localeCompare(b.m.Nama, 'id')).forEach((r, i) => {
    tbl += '<tr' + (r.m.ID === S.me.muridId ? ' class="me-row"' : '') + '><td>' + String(i + 1).padStart(2, '0') + '</td><td><div class="who"><span class="avatar">' + esc(initials(r.m.Nama)) + '</span><span>' + esc(r.m.Nama) + (r.m.ID === S.me.muridId ? ' ' + badge('Saya', '') : '') + '</span></div></td>' +
      r.vals.map(v => '<td class="c">' + nilaiPill(v) + '</td>').join('') + '<td class="c">' + nilaiPill(r.avg === null ? null : Math.round(r.avg * 10) / 10) + '</td>' +
      (st ? '<td class="r">' + iconBtn('pdf-nilai-murid', 'download', 'PDF nilai ' + r.m.Nama, r.m.ID) + '</td>' : '') + '</tr>';
  });
  tbl += '</tbody></table>';
  const lb = rank.slice(0, 5).map((r, i) => '<div class="li"><span class="nil-pill' + (i ? ' none' : '') + '" style="min-width:36px">' + (i + 1) + '</span><div class="main-t"><b style="font-size:14px">' + esc(r.m.Nama) + '</b></div>' + nilaiPill(Math.round(r.avg * 10) / 10) + '</div>').join('');
  return hero('Capaian belajar', 'Nilai Kelas 5B', 'Nilai ujian dan tugas (0–100) dimasukkan oleh guru. Murid dapat melihat nilai seluruh teman sekelas.', acts) +
    '<div class="grid g3 keep2" style="margin-bottom:20px">' + stat('Rata-rata Kelas', 'chart', fmtN(semuaRata === null ? null : Math.round(semuaRata * 10) / 10), '/ 100', uj ? 'dari nilai ujian' : 'dari nilai tugas') + stat('Nilai Tertinggi', 'award', best ? fmtN(Math.round(best.avg * 10) / 10) : '-', '', best ? esc(best.m.Nama) : 'Belum ada nilai') + stat(uj ? 'Jumlah Ujian' : 'Jumlah Tugas', uj ? 'fileText' : 'clipboard', items.length, '', 'kolom pada matriks') + '</div>' +
    '<div class="card tools"><div class="chips"><button type="button" class="chip' + (uj ? ' on' : '') + '" data-act="nilai-mode" data-m="ujian">Nilai Ujian</button><button type="button" class="chip' + (!uj ? ' on' : '') + '" data-act="nilai-mode" data-m="tugas">Nilai Tugas</button></div></div>' +
    '<div class="grid g-main"><div class="tbl-wrap"><div class="tbl-scroll">' + tbl + '</div></div><div class="card"><div class="sec-head" style="margin-top:0"><h2 style="font-size:18px">' + ic('award') + ' Peringkat Teratas</h2></div><div class="list">' + (lb || kosong('Belum ada nilai.', 'award')) + '</div></div></div>';
};
ACT['nilai-mode'] = el => { S.ui.nilai.mode = el.dataset.m; renderView('nilai'); };

function nilaiModal(jenis, id) {
  const akt = aktif().slice().sort((a, b) => a.Nama.localeCompare(b.Nama, 'id'));
  if (!akt.length) return toast('err', 'Belum ada murid aktif', '');
  const mk = j => j === 'ujian' ? D().ujian.slice().sort((a, b) => a.Tanggal < b.Tanggal ? 1 : -1) : tugasSort().reverse();
  const st = { jenis: jenis || 'ujian', id: id || '' };
  if (!st.id) { const l = mk(st.jenis); st.id = l[0] ? l[0].ID : ''; }
  const fieldsHtml = () => {
    const l = mk(st.jenis), get = st.jenis === 'ujian' ? nilaiUjian : nilaiTugas;
    return '<div class="row2"><div class="field"><label>Jenis</label><select class="input" id="nmJenis"><option value="ujian"' + (st.jenis === 'ujian' ? ' selected' : '') + '>Ujian</option><option value="tugas"' + (st.jenis === 'tugas' ? ' selected' : '') + '>Tugas</option></select></div>' +
      '<div class="field"><label>' + (st.jenis === 'ujian' ? 'Ujian' : 'Tugas') + '</label><select class="input" id="nmRef">' + (l.length ? l.map(x => '<option value="' + x.ID + '"' + (x.ID === st.id ? ' selected' : '') + '>' + esc(mapelPendek(x.Mapel) + ' — ' + x.Judul) + '</option>').join('') : '<option value="">(belum ada)</option>') + '</select></div></div>' +
      '<div class="list" id="nmList">' + akt.map(m => { const v = st.id ? get(m.ID, st.id) : null; return '<div class="li"><span class="avatar">' + esc(initials(m.Nama)) + '</span><div class="main-t"><b style="font-size:14px">' + esc(m.Nama) + '</b></div><input class="input val-in" inputmode="decimal" data-mid="' + m.ID + '" data-old="' + (v === null ? '' : v) + '" value="' + (v === null ? '' : String(v).replace('.', ',')) + '" placeholder="0–100" aria-label="Nilai ' + esc(m.Nama) + '"></div>'; }).join('') + '</div>' +
      '<div class="errtxt hide" id="mfErr" role="alert"></div>';
  };
  openModal({
    title: 'Input Nilai', icon: 'award', size: 'lg', sub: 'Isi 0–100. Kosongkan untuk menghapus nilai.',
    body: '<div id="nmBody">' + fieldsHtml() + '</div>',
    foot: '<button type="button" class="btn btn-ghost" data-act="modal-x">Batal</button><button type="button" class="btn btn-primary" id="nmSave">' + ic('save') + ' Simpan Nilai</button>',
    onOpen: m => {
      const re = () => { $('#nmBody', m).innerHTML = fieldsHtml(); bind(); hydrate(m); };
      const bind = () => {
        $('#nmJenis', m).onchange = e => { st.jenis = e.target.value; const l = mk(st.jenis); st.id = l[0] ? l[0].ID : ''; re(); };
        $('#nmRef', m).onchange = e => { st.id = e.target.value; re(); };
      };
      bind();
      $('#nmSave', m).onclick = () => {
        if (!st.id) return showErr($('#mfErr', m), 'Pilih ' + (st.jenis === 'ujian' ? 'ujian' : 'tugas') + ' terlebih dahulu.');
        const items = [];
        for (const inp of $$('input[data-mid]', m)) {
          const raw = inp.value.trim().replace(',', '.'), old = inp.dataset.old;
          if (raw === String(old)) continue;
          if (raw !== '') { const n = Number(raw); if (!isFinite(n) || n < 0 || n > 100) { inp.classList.add('err'); return showErr($('#mfErr', m), 'Nilai harus angka 0–100.'); } }
          inp.classList.remove('err');
          items.push({ muridId: inp.dataset.mid, nilai: raw === '' ? null : raw });
        }
        if (!items.length) return closeModal();
        mutate({ op: 'nilai', jenis: st.jenis, refId: st.id, items: items });
        closeModal(); toast('ok', 'Nilai tersimpan', items.length + ' perubahan nilai.');
      };
    }
  });
}
Object.assign(ACT, {
  'input-nilai': () => nilaiModal(S.view === 'nilai' ? S.ui.nilai.mode : null, null),
  'nilai-tugas': el => nilaiModal('tugas', el.dataset.id),
  'nilai-ujian': el => nilaiModal('ujian', el.dataset.id)
});

/* ── Rekap sudah/belum (tugas & ujian) ── */
function rekapModal(jenis, id) {
  const it = (jenis === 'tugas' ? D().tugas : D().ujian).find(x => x.ID === id); if (!it) return;
  const get = jenis === 'tugas' ? nilaiTugas : nilaiUjian, akt = aktif().slice().sort((a, b) => a.Nama.localeCompare(b.Nama, 'id'));
  const sudah = akt.filter(m => get(m.ID, id) !== null), belum = akt.filter(m => get(m.ID, id) === null);
  const kolom = (arr, ok) => arr.map(m => '<div class="li"><span class="avatar">' + esc(initials(m.Nama)) + '</span><div class="main-t"><b style="font-size:14px">' + esc(m.Nama) + '</b></div>' + (ok ? nilaiPill(get(m.ID, id)) : badge('Belum', 'bad')) + '</div>').join('') || '<small class="help">Tidak ada.</small>';
  openModal({
    title: 'Rekap ' + (jenis === 'tugas' ? 'Tugas' : 'Ujian'), icon: 'table', size: 'lg', sub: esc(mapelPendek(it.Mapel) + ' — ' + it.Judul),
    body: '<div class="grid g2"><div><div class="sec-head" style="margin-top:0"><h2 style="font-size:16px">' + badge(sudah.length + ' ' + (jenis === 'tugas' ? 'Sudah' : 'Sudah mengikuti'), '', 1) + '</h2></div><div class="list">' + kolom(sudah, 1) + '</div></div><div><div class="sec-head" style="margin-top:0"><h2 style="font-size:16px">' + badge(belum.length + ' Belum', 'bad', 1) + '</h2></div><div class="list">' + kolom(belum, 0) + '</div></div></div>',
    foot: '<button type="button" class="btn btn-ghost" data-act="modal-x">Tutup</button><button type="button" class="btn btn-primary" id="rkPdf">' + ic('download') + ' Unduh PDF</button>',
    onOpen: m => { $('#rkPdf', m).onclick = e => unduhRekap(jenis, id, e.currentTarget); }
  });
}
Object.assign(ACT, { 'rekap-tugas': el => rekapModal('tugas', el.dataset.id), 'rekap-ujian': el => rekapModal('ujian', el.dataset.id) });

/* ════════ PENGUMUMAN ════════ */
VIEWS.pengumuman = function () {
  const f = S.ui.pengumuman, st = isStaff(), d = D(), q = f.q.trim().toLowerCase();
  const list = d.pengumuman.filter(p => (!f.kat || p.Kategori === f.kat) && (!q || (p.Judul + ' ' + p.Deskripsi).toLowerCase().indexOf(q) >= 0)).sort((a, b) => a.Tanggal < b.Tanggal ? 1 : -1);
  return hero('Papan informasi', 'Pengumuman Kelas 5B', 'Informasi penting, kegiatan, dan kabar terbaru untuk murid dan orang tua.', st ? btn('add-pengumuman', 'Buat Pengumuman', 'plus', 'btn-primary') : '') +
    filterBar(f, [{ t: 'search', k: 'q', ph: 'Cari pengumuman…' }, { t: 'sel', k: 'kat', l: 'Kategori', opts: [['', 'Semua kategori']].concat(d.kategori.map(k => [k, k])) }]) +
    (list.length ? '<div class="cards">' + list.map(p => '<div class="card hover item-card"><div class="top">' + badge(p.Kategori, p.Kategori === 'Penting' ? 'bad' : p.Kategori === 'Info' ? 'warn' : '') + '<small style="color:var(--text-2)">' + ic('calendar', 'sm') + ' ' + esc(tgl(p.Tanggal)) + '</small></div><h3>' + esc(p.Judul) + '</h3><p>' + esc(p.Deskripsi) + '</p><div class="foot">' +
      (p.URL ? '<button type="button" class="btn btn-soft btn-sm" data-act="open-url" data-k="pengumuman" data-id="' + p.ID + '">' + ic('external') + ' Buka Tautan</button>' : '<span style="flex:1"></span>') +
      (st ? iconBtn('edit-pengumuman', 'edit', 'Ubah', p.ID) + iconBtn('del-pengumuman', 'trash', 'Hapus', p.ID, 1) : '') + '</div></div>').join('') + '</div>' : '<div class="card">' + kosong('Belum ada pengumuman.', 'megaphone') + '</div>');
};
AFTER.pengumuman = el => bindFilter(el, S.ui.pengumuman, () => renderView('pengumuman'));
function pengumumanForm(rec) {
  formModal({ title: rec ? 'Ubah Pengumuman' : 'Buat Pengumuman', icon: 'megaphone', sub: 'Kelas 5B', ent: 'pengumuman', rec: rec || { Kategori: 'Info' }, okMsg: 'Pengumuman tersimpan',
    fields: [{ k: 'Kategori', l: 'Kategori', t: 'select', opts: D().kategori, req: 1 }, { k: 'Judul', l: 'Judul', req: 1 }, { k: 'Deskripsi', l: 'Isi pengumuman', t: 'textarea', max: 2000 }, { k: 'URL', l: 'Tautan (opsional)', t: 'url', max: 500 }],
    make: (v, old) => ({ ID: old.ID || uuid(), Kategori: v.Kategori, Judul: vTeks(v.Judul, 150, true, 'Judul'), Deskripsi: vTeks(v.Deskripsi, 2000, false, 'Isi'), URL: vUrl(v.URL), Tanggal: old.Tanggal || todayWIB(), Dibuat: old.Dibuat || nowStrWIB() }) });
}
Object.assign(ACT, { 'add-pengumuman': () => pengumumanForm(null), 'edit-pengumuman': el => pengumumanForm(D().pengumuman.find(x => x.ID === el.dataset.id)), 'del-pengumuman': el => { const p = D().pengumuman.find(x => x.ID === el.dataset.id); hapusItem('pengumuman', p.ID, p.Judul); } });

/* ════════ Gambar: perkecil di browser lalu unggah ════════ */
function pilihGambar(accept) {
  return new Promise(res => { const i = document.createElement('input'); i.type = 'file'; i.accept = accept || 'image/*'; i.onchange = () => res(i.files && i.files[0] || null); i.click(); });
}
function kecilkan(file, maks, mime, q) {
  return new Promise((res, rej) => {
    if (!/^image\//.test(file.type)) return rej(new Error('Berkas harus berupa gambar.'));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => {
      const k = Math.min(1, maks / Math.max(im.width, im.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.width * k)); c.height = Math.max(1, Math.round(im.height * k));
      const x = c.getContext('2d'); if (mime === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
      x.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res(c.toDataURL(mime, q));
    };
    im.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Gambar tidak dapat dibaca.')); };
    im.src = url;
  });
}
async function unggahGambar(jenis, btnEl) {
  const f = await pilihGambar('image/png,image/jpeg,image/webp'); if (!f) return;
  if (btnEl) btnEl.disabled = true;
  try {
    const logo = jenis === 'logo';
    const mime = logo ? 'image/png' : 'image/jpeg';
    let url = await kecilkan(f, logo ? 256 : 1280, mime, 0.82);
    const lim = logo ? 280 * 1024 : 1100 * 1024;
    if (!logo) for (let q = 0.72; url.length * 0.75 > lim && q > 0.3; q -= 0.12) url = await kecilkan(f, 1100, mime, q);
    await flush();
    const r = await rpc('apiUnggahGambar', S.token, jenis, url.split(',')[1], mime);
    if (!r.success) return toast('err', 'Gambar gagal diunggah', r.message);
    S.img[r.data.fileId] = r.data.data;
    if (logo) { S.d.identitas.LogoID = r.data.fileId; S.logoId = r.data.fileId; S.logo = r.data.data; } else S.d.profil.FotoID = r.data.fileId;
    persist(); applyBranding(); touchAll();
    toast('ok', 'Gambar tersimpan', '');
  } catch (e) { toast('err', 'Gagal memproses gambar', e.message); }
  finally { if (btnEl) btnEl.disabled = false; }
}
async function hapusGambar(jenis) {
  if (await confirmBox({ title: 'Hapus gambar?', msg: 'Gambar ini akan dihapus.', ok: 'Hapus', danger: true })) mutate({ op: 'hapusGambar', jenis: jenis });
}
Object.assign(ACT, { 'up-logo': el => unggahGambar('logo', el), 'up-foto': el => unggahGambar('foto', el), 'del-logo': () => hapusGambar('logo'), 'del-foto': () => hapusGambar('foto') });

/* ════════ PROFIL KELAS ════════ */
VIEWS.profil = function () {
  const st = isStaff(), p = D().profil || {}, k = jsonArr(p.Kesepakatan), fid = p.FotoID, jml = D().murid.filter(m => m.Status === 'Aktif').length, id = D().identitas;
  if (fid && !S.img[fid]) getImg(fid).then(u => { if (u && S.view === 'profil') renderView('profil'); });
  const foto = fid && S.img[fid] ? '<img src="' + S.img[fid] + '" alt="Foto bersama kelas" style="width:100%;display:block">' : '<div class="kosong">' + ic('image', 'lg') + '<p>Belum ada foto bersama.</p></div>';
  return hero('Tentang kelas', 'Profil Kelas ' + esc(id.NamaKelas || '5B'), esc(id.NamaSekolah || '') + ' • TA ' + esc(id.TahunAjaran || ''), st ? btn('edit-profil', 'Ubah Profil', 'edit', 'btn-primary') : '') +
    '<div class="grid g-main"><div class="card" style="padding:18px"><div class="sec-head" style="margin:0 0 14px"><h2 style="font-size:18px">' + ic('image') + ' Foto Bersama Kelas</h2>' + (st ? '<div class="foto-act">' + btn('up-foto', fid ? 'Ganti Foto' : 'Unggah Foto', 'upload', 'btn-soft btn-sm') + (fid ? btn('del-foto', 'Hapus', 'trash', 'btn-danger btn-sm') : '') + '</div>' : '') + '</div><div class="foto-box">' + foto + '</div></div>' +
    '<div class="stack"><div class="card"><div class="eyebrow">Guru Kelas</div><h3 style="margin:6px 0 2px">' + esc(p.NamaGuru || '-') + '</h3><small class="help">NIP: ' + esc(p.NIP || '-') + '</small></div>' + stat('Jumlah Murid Aktif', 'users', jml, 'Siswa', '') + '</div></div>' +
    '<div class="sec-head" style="margin-top:28px"><h2>' + ic('shield') + ' Kesepakatan Kelas</h2></div><div class="grid g3">' +
    (k.length ? k.map((x, i) => '<div class="card pilar hover"><span class="no">' + String(i + 1).padStart(2, '0') + '</span><h3>' + esc(x.judul) + '</h3><p>' + esc(x.isi) + '</p></div>').join('') : '<div class="card">' + kosong('Belum ada kesepakatan kelas.', 'shield') + '</div>') + '</div>';
};
ACT['edit-profil'] = () => {
  const p = D().profil || {}, k = jsonArr(p.Kesepakatan);
  const row = (x, i) => '<div class="card" style="padding:12px;margin-bottom:10px" data-kr><div class="field"><label>Butir ' + (i + 1) + '</label><input class="input" data-kj value="' + esc(x.judul || '') + '" maxlength="80" placeholder="Judul"></div><div class="field"><textarea class="input" data-ki maxlength="400" placeholder="Isi kesepakatan">' + esc(x.isi || '') + '</textarea></div><button type="button" class="btn btn-ghost btn-sm" data-krm>' + ic('trash', 'sm') + ' Hapus butir</button></div>';
  openModal({
    title: 'Ubah Profil Kelas', icon: 'users', size: 'lg',
    body: '<form id="mf" novalidate><div class="row2"><div class="field"><label>Nama guru kelas<span class="req">*</span></label><input class="input" name="NamaGuru" maxlength="100" value="' + esc(p.NamaGuru || '') + '"></div><div class="field"><label>NIP</label><input class="input" name="NIP" maxlength="30" inputmode="numeric" value="' + esc(p.NIP || '') + '"></div></div><div class="sec-head" style="margin:6px 0 10px"><h2 style="font-size:16px">Kesepakatan kelas</h2><button type="button" class="btn btn-soft btn-sm" id="kAdd">' + ic('plus', 'sm') + ' Tambah butir</button></div><div id="kList">' + k.map(row).join('') + '</div><div class="errtxt hide" id="mfErr" role="alert"></div></form>',
    foot: '<button type="button" class="btn btn-ghost" data-act="modal-x">Batal</button><button class="btn btn-primary" form="mf" type="submit">' + ic('save') + ' Simpan</button>',
    onOpen: m => {
      const list = $('#kList', m);
      list.onclick = e => { const b = e.target.closest('[data-krm]'); if (b) b.closest('[data-kr]').remove(); };
      $('#kAdd', m).onclick = () => { if ($$('[data-kr]', list).length >= 12) return; list.insertAdjacentHTML('beforeend', row({}, $$('[data-kr]', list).length)); hydrate(list); };
      $('#mf', m).onsubmit = e => {
        e.preventDefault();
        try {
          const f = new FormData(e.target), keb = $$('[data-kr]', list).map(r => ({ judul: vTeks($('[data-kj]', r).value, 80, true, 'Judul butir'), isi: vTeks($('[data-ki]', r).value, 400, true, 'Isi butir') }));
          const nip = String(f.get('NIP') || '').trim(); if (nip && !/^[0-9 ]+$/.test(nip)) throw new Error('NIP hanya boleh berisi angka.');
          mutate({ op: 'simpan', entitas: 'profil', rec: { ID: 'PROFIL', NamaGuru: vTeks(f.get('NamaGuru'), 100, true, 'Nama guru'), NIP: nip, Kesepakatan: JSON.stringify(keb) } });
          closeModal(); toast('ok', 'Profil kelas tersimpan', '');
        } catch (x) { showErr($('#mfErr', m), x.message); }
      };
    }
  });
};

/* ════════ IDENTITAS APLIKASI ════════ */
VIEWS.identitas = function () {
  const st = isStaff(), id = D().identitas || {};
  const logoHtml2 = S.logo ? '<img src="' + S.logo + '" alt="Logo" style="max-width:100%;max-height:100%">' : ic('cap', 'lg');
  return hero('Pengaturan', 'Identitas Aplikasi', 'Nama sekolah, kelas, semester, tahun ajaran, dan logo yang tampil di seluruh portal.', st ? btn('edit-identitas', 'Ubah Identitas', 'edit', 'btn-primary') : '') +
    '<div class="grid g-main"><div class="card"><div class="eyebrow" style="margin-bottom:12px">Data Sekolah & Kelas</div><dl class="kv">' + [['Nama sekolah', id.NamaSekolah], ['Nama kelas', id.NamaKelas], ['Semester', id.Semester], ['Tahun ajaran', id.TahunAjaran]].map(x => '<dt>' + x[0] + '</dt><dd>' + esc(x[1] || '-') + '</dd>').join('') + '</dl></div>' +
    '<div class="card"><div class="eyebrow">Logo sekolah</div><div class="logo-prev" style="margin:12px 0;width:110px;height:110px;display:grid;place-items:center;border-radius:20px;background:var(--surface-2);border:1px solid var(--line-strong)">' + logoHtml2 + '</div>' +
    (st ? '<div style="display:flex;gap:8px;flex-wrap:wrap">' + btn('up-logo', S.logo ? 'Ganti Logo' : 'Unggah Logo', 'upload', 'btn-soft btn-sm') + (id.LogoID ? btn('del-logo', 'Hapus', 'trash', 'btn-danger btn-sm') : '') + '</div><small class="help">PNG/JPG/WebP — otomatis diperkecil.</small>' : '') + '</div></div>';
};
ACT['edit-identitas'] = () => {
  const id = D().identitas || {};
  formModal({ title: 'Ubah Identitas Aplikasi', icon: 'sliders', ent: 'identitas', rec: id, okMsg: 'Identitas tersimpan',
    fields: [{ k: 'NamaSekolah', l: 'Nama sekolah', req: 1, max: 100 }, [{ k: 'NamaKelas', l: 'Nama kelas', req: 1, max: 40 }, { k: 'TahunAjaran', l: 'Tahun ajaran', req: 1, max: 9, ph: '2026/2027' }], { k: 'Semester', l: 'Semester', t: 'select', opts: ['Semester 1 (Ganjil)', 'Semester 2 (Genap)'] }],
    make: (v, old) => {
      if (!/^\d{4}\/\d{4}$/.test(v.TahunAjaran.trim())) throw new Error('Tahun ajaran harus berformat 2026/2027.');
      return { ID: 'IDENT', NamaSekolah: vTeks(v.NamaSekolah, 100, true, 'Nama sekolah'), NamaKelas: vTeks(v.NamaKelas, 40, true, 'Nama kelas'), Semester: v.Semester, TahunAjaran: v.TahunAjaran.trim() };
    } });
};

/* ════════ KONTROL PENGGUNA (admin) ════════ */
VIEWS.pengguna = function () {
  if (!isAdmin()) return '';
  const f = S.ui.pengguna, d = D(), q = f.q.trim().toLowerCase(), users = (d.pengguna || []).filter(u => (!f.peran || u.Peran === f.peran) && (!q || (u.Username + ' ' + u.Nama).toLowerCase().indexOf(q) >= 0));
  let t = '<table class="tbl stack-m"><thead><tr><th>Nama</th><th>Username</th><th class="c">Peran</th><th class="c">Status</th><th class="r">Aksi</th></tr></thead><tbody>';
  if (!users.length) t += '<tr><td colspan="5">' + kosong('Tidak ada akun.', 'user') + '</td></tr>';
  users.slice(0, 300).forEach(u => {
    t += '<tr><td data-l="Nama"><div class="who"><span class="avatar">' + esc(initials(u.Nama)) + '</span><span>' + esc(u.Nama) + (u.ID === S.me.id ? ' ' + badge('Saya', '') : '') + '</span></div></td><td data-l="Username" class="mono">' + esc(u.Username) + '</td><td data-l="Peran" class="c">' + badge(u.Peran, u.Peran === 'admin' ? 'bad' : u.Peran === 'guru' ? 'warn' : '') + '</td><td data-l="Status" class="c">' + (u.Status === 'Aktif' ? badge('Aktif', '', 1) : badge('Nonaktif', 'mute', 1)) + '</td><td class="r act"><span class="row-act">' + iconBtn('reset-sandi', 'key', 'Reset sandi', u.ID) + iconBtn('edit-akun', 'edit', 'Ubah', u.ID) + (u.ID !== S.me.id ? iconBtn('del-akun', 'trash', 'Hapus', u.ID, 1) : '') + '</span></td></tr>';
  });
  t += '</tbody></table>';
  const log = (d.log || []).slice(0, 30).map(l => '<div class="li"><div class="main-t"><b style="font-size:13px">' + esc(l.Aksi) + '</b><small>' + esc(l.Pengguna) + ' • ' + esc(l.Waktu) + (l.Detail ? ' • ' + esc(l.Detail) : '') + '</small></div></div>').join('');
  return hero('Keamanan', 'Kontrol Pengguna', 'Kelola akun admin, guru, dan murid. Kata sandi disimpan sebagai hash dan tidak pernah ditampilkan.', btn('add-akun', 'Tambah Akun', 'plus', 'btn-primary')) +
    filterBar(f, [{ t: 'search', k: 'q', ph: 'Cari nama atau username…' }, { t: 'sel', k: 'peran', l: 'Peran', opts: [['', 'Semua peran'], ['admin', 'Admin'], ['guru', 'Guru'], ['murid', 'Murid']] }]) +
    '<div class="tbl-wrap"><div class="tbl-scroll">' + t + '</div></div><div class="sec-head" style="margin-top:28px"><h2>' + ic('clock') + ' Log Aktivitas Terakhir</h2></div><div class="list">' + (log || '<div class="card">' + kosong('Belum ada aktivitas.', 'clock') + '</div>') + '</div>';
};
AFTER.pengguna = el => bindFilter(el, S.ui.pengguna, () => renderView('pengguna'));
async function opAkun(op, okMsg) {
  try { const r = await langsung(op); await resync(true); toast('ok', okMsg, ''); return r; }
  catch (e) { toast('err', 'Gagal', e.message); return null; }
}
function akunForm(rec) {
  const baru = !rec, r0 = rec || { Peran: 'guru', Status: 'Aktif' };
  const sdh = new Set((D().pengguna || []).filter(u => u.MuridID && (!rec || u.ID !== rec.ID)).map(u => u.MuridID));
  const murid = D().murid.filter(m => !sdh.has(m.ID) || (rec && rec.MuridID === m.ID)).sort((a, b) => a.Nama.localeCompare(b.Nama, 'id'));
  openModal({
    title: baru ? 'Tambah Akun' : 'Ubah Akun', icon: 'shield', size: 'sm',
    body: '<form id="mf" novalidate><div class="field"><label>Peran<span class="req">*</span></label><select class="input" name="Peran" id="akPeran"><option value="admin">Admin</option><option value="guru">Guru</option><option value="murid">Murid</option></select></div>' +
      '<div id="akMurid" class="field hide"><label>Murid<span class="req">*</span></label><select class="input" name="MuridID"><option value="">Pilih murid</option>' + murid.map(m => '<option value="' + m.ID + '">' + esc(m.Nama) + '</option>').join('') + '</select><span class="help">Username otomatis dari nama; kata sandi awal = NISN.</span></div>' +
      '<div id="akNon"><div class="field"><label>Nama lengkap<span class="req">*</span></label><input class="input" name="Nama" maxlength="100" value="' + esc(r0.Nama || '') + '"></div><div class="field"><label>Username<span class="req">*</span></label><input class="input" name="Username" maxlength="30" autocapitalize="none" value="' + esc(r0.Username || '') + '"></div></div>' +
      (baru ? '<div class="field" id="akPw"><label>Kata sandi awal<span class="req">*</span></label><input class="input" type="text" name="password" autocomplete="off" maxlength="100"><span class="help">Pengguna wajib menggantinya saat masuk pertama (admin/guru).</span></div>' : '') +
      '<div class="field"><label>Status</label><select class="input" name="Status"><option value="Aktif">Aktif</option><option value="Nonaktif">Nonaktif</option></select></div><div class="errtxt hide" id="mfErr" role="alert"></div></form>',
    foot: '<button type="button" class="btn btn-ghost" data-act="modal-x">Batal</button><button class="btn btn-primary" form="mf" type="submit">' + ic('save') + ' Simpan</button>',
    onOpen: m => {
      const f = $('#mf', m); f.Peran.value = r0.Peran; f.Status.value = r0.Status; if (r0.MuridID) f.MuridID.value = r0.MuridID;
      const tog = () => { const mu = f.Peran.value === 'murid'; $('#akMurid', m).classList.toggle('hide', !mu); $('#akNon', m).classList.toggle('hide', mu); const pw = $('#akPw', m); if (pw) pw.classList.toggle('hide', mu); };
      f.Peran.onchange = tog; tog();
      f.onsubmit = async e => {
        e.preventDefault();
        const v = {}; new FormData(f).forEach((x, k) => { v[k] = x; });
        const rec = { Peran: v.Peran, Status: v.Status };
        if (rec.Peran === 'murid') {
          const mu = muridById(v.MuridID); if (!mu) return showErr($('#mfErr', m), 'Pilih murid.');
          rec.MuridID = mu.ID; rec.Nama = mu.Nama; if (baru) rec.password = mu.NISN;
        } else {
          rec.Nama = (v.Nama || '').trim(); rec.Username = (v.Username || '').trim();
          if (!rec.Nama || !rec.Username) return showErr($('#mfErr', m), 'Nama dan username wajib diisi.');
          if (baru) { if (!v.password) return showErr($('#mfErr', m), 'Isi kata sandi awal.'); rec.password = v.password; }
        }
        if (!baru) rec.ID = r0.ID;
        const sb = $('[type=submit]', m); sb.disabled = true;
        try { await langsung({ op: 'simpan', entitas: 'pengguna', rec: rec }); closeModal(); await resync(true); toast('ok', 'Akun tersimpan', ''); }
        catch (x) { showErr($('#mfErr', m), x.message); } finally { sb.disabled = false; }
      };
    }
  });
}
Object.assign(ACT, {
  'add-akun': () => akunForm(null),
  'edit-akun': el => akunForm(D().pengguna.find(x => x.ID === el.dataset.id)),
  'del-akun': async el => {
    const u = D().pengguna.find(x => x.ID === el.dataset.id);
    if (await confirmBox({ title: 'Hapus akun?', msg: 'Hapus akun <b>' + esc(u.Username) + '</b>? Pengguna tidak dapat masuk lagi.', ok: 'Hapus', danger: true })) opAkun({ op: 'hapus', entitas: 'pengguna', id: u.ID }, 'Akun dihapus');
  },
  'reset-sandi': el => {
    const u = D().pengguna.find(x => x.ID === el.dataset.id), mu = u.Peran === 'murid';
    openModal({
      title: 'Reset Kata Sandi', icon: 'key', size: 'sm', sub: esc(u.Username),
      body: '<form id="mf" novalidate>' + (mu ? '<p style="margin-top:0">Kata sandi dikembalikan ke <b>NISN</b> murid.</p>' : '<div class="field"><label>Kata sandi sementara</label><input class="input" name="sandi" type="text" autocomplete="off" maxlength="100"><span class="help">Minimal 8 karakter. Pengguna wajib menggantinya.</span></div>') + '<div class="errtxt hide" id="mfErr" role="alert"></div></form>',
      foot: '<button type="button" class="btn btn-ghost" data-act="modal-x">Batal</button><button class="btn btn-primary" form="mf" type="submit">' + ic('refresh') + ' Reset</button>',
      onOpen: m => {
        $('#mf', m).onsubmit = async e => {
          e.preventDefault();
          const sb = $('[type=submit]', m); sb.disabled = true;
          try {
            await flush();
            const r = await rpc('apiResetSandi', S.token, u.ID, mu ? '' : new FormData(e.target).get('sandi'));
            if (!r.success) return showErr($('#mfErr', m), r.message);
            closeModal(); toast('ok', 'Sandi direset', r.message || '');
          } catch (x) { showErr($('#mfErr', m), 'Tidak dapat terhubung ke server.'); } finally { sb.disabled = false; }
        };
      }
    });
  }
});

/* ════════ EXCEL: impor & ekspor murid ════════ */
const XLSX_URL = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
const normHead = s => String(s || '').toLowerCase().replace(/[^a-z]/g, '');
const HEAD_MAP = { nama: 'Nama', namalengkap: 'Nama', namamurid: 'Nama', nisn: 'NISN', tempat: 'Tempat', tempatlahir: 'Tempat', tanggallahir: 'TglLahir', tgllahir: 'TglLahir', ttl: null, jk: 'JK', jeniskelamin: 'JK', gender: 'JK', lp: 'JK', status: 'Status' };
function tglExcel(v) {
  if (v === null || v === undefined || v === '') return '';
  if (typeof v === 'number') { const p = XLSX.SSF.parse_date_code(v); return p ? p.y + '-' + String(p.m).padStart(2, '0') + '-' + String(p.d).padStart(2, '0') : ''; }
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const s = String(v).trim(); let m;
  if ((m = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))) return m[1] + '-' + m[2].padStart(2, '0') + '-' + m[3].padStart(2, '0');
  if ((m = /^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})$/.exec(s))) return m[3] + '-' + m[2].padStart(2, '0') + '-' + m[1].padStart(2, '0');
  return s;
}
function jkNorm(v) { const s = String(v || '').trim().toUpperCase(); return /^(L|LAKI|LAKI-LAKI|PRIA|M)/.test(s) ? 'L' : /^(P|PEREMPUAN|WANITA|F)/.test(s) ? 'P' : s; }
function statusNorm(v) { const s = String(v || '').trim().toLowerCase(); return !s ? 'Aktif' : s.indexOf('mutasi') >= 0 ? 'Mutasi' : s.indexOf('tidak') >= 0 || s.indexOf('non') >= 0 ? 'Tidak Aktif' : 'Aktif'; }
async function imporExcel(btnEl) {
  const f = await pilihGambar('.xlsx,.xls,.csv'); if (!f) return;
  if (btnEl) btnEl.disabled = true;
  try {
    toast('ok', 'Membaca berkas…', f.name);
    await loadScript(XLSX_URL);
    const wb = XLSX.read(await f.arrayBuffer(), { type: 'array', cellDates: false });
    const rows = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, defval: '', raw: true });
    if (rows.length < 2) throw new Error('Berkas kosong atau tidak memiliki baris data.');
    const head = rows[0].map(h => HEAD_MAP[normHead(h)] || null);
    if (head.indexOf('Nama') < 0 || head.indexOf('NISN') < 0) throw new Error('Kolom "Nama" dan "NISN" wajib ada pada baris pertama.');
    const items = [], lokal = {}, gagal = [];
    const nisnAda = new Set(D().murid.map(m => m.NISN));
    rows.slice(1).forEach((r, i) => {
      if (r.every(c => String(c).trim() === '')) return;
      const o = { _baris: i + 2 };
      head.forEach((h, c) => { if (h) o[h] = r[c]; });
      o.NISN = String(o.NISN === undefined ? '' : o.NISN).replace(/\.0$/, '').trim();
      if (/^\d{9}$/.test(o.NISN)) o.NISN = '0' + o.NISN;
      o.TglLahir = tglExcel(o.TglLahir); o.JK = jkNorm(o.JK); o.Status = statusNorm(o.Status); o.Nama = String(o.Nama || '').trim();
      if (nisnAda.has(o.NISN) || lokal[o.NISN]) { gagal.push({ baris: o._baris, nama: o.Nama, alasan: 'NISN ganda.' }); return; }
      lokal[o.NISN] = 1; items.push(o);
    });
    if (!items.length && !gagal.length) throw new Error('Tidak ada baris data yang dapat diimpor.');
    let ok = 0;
    for (let i = 0; i < items.length; i += 50) {
      toast('ok', 'Mengimpor…', Math.min(i + 50, items.length) + ' / ' + items.length);
      await flush();
      const r = await rpc('apiImporMurid', S.token, items.slice(i, i + 50));
      if (!r.success) throw new Error(r.message);
      ok += r.data.berhasil; r.data.gagal.forEach(g => gagal.push(g));
    }
    await resync(true);
    hasilImpor(ok, gagal);
  } catch (e) { toast('err', 'Impor gagal', e.message); }
  finally { if (btnEl) btnEl.disabled = false; }
}
function hasilImpor(ok, gagal) {
  openModal({
    title: 'Hasil Impor', icon: 'upload', size: 'lg',
    body: '<div class="grid g2" style="margin-bottom:12px">' + stat('Berhasil', 'checkCircle', ok, 'Murid', '') + stat('Ditolak', 'alert', gagal.length, 'Baris', '') + '</div>' +
      (gagal.length ? '<div class="tbl-wrap"><div class="tbl-scroll"><table class="tbl"><thead><tr><th>Baris</th><th>Nama</th><th>Alasan</th></tr></thead><tbody>' + gagal.slice(0, 200).map(g => '<tr><td>' + esc(g.baris) + '</td><td>' + esc(g.nama) + '</td><td>' + esc(g.alasan) + '</td></tr>').join('') + '</tbody></table></div></div>' : '<p class="help">Semua baris berhasil diimpor. Kata sandi awal murid = NISN.</p>'),
    foot: '<button type="button" class="btn btn-primary" data-act="modal-x">Selesai</button>'
  });
}
async function eksporExcel(btnEl, kosongan) {
  if (btnEl) btnEl.disabled = true;
  try {
    await loadScript(XLSX_URL);
    const data = kosongan ? [['Nama', 'NISN', 'Tempat Lahir', 'Tanggal Lahir', 'JK', 'Status'], ['CONTOH NAMA MURID', '0123456789', 'Tegal', '2015-04-12', 'L', 'Aktif']]
      : [['Nama', 'NISN', 'Tempat Lahir', 'Tanggal Lahir', 'JK', 'Status']].concat(D().murid.slice().sort((a, b) => a.Nama.localeCompare(b.Nama, 'id')).map(m => [m.Nama, m.NISN, m.Tempat, m.TglLahir, m.JK, m.Status]));
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = [{ wch: 34 }, { wch: 14 }, { wch: 18 }, { wch: 14 }, { wch: 5 }, { wch: 12 }];
    if (!kosongan) for (let r = 1; r < data.length; r++) { const c = ws[XLSX.utils.encode_cell({ r: r, c: 1 })]; if (c) { c.t = 's'; c.z = '@'; } }
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, 'Murid');
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    saveBlob(new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), kosongan ? 'Template_Murid_5B.xlsx' : 'Data_Murid_5B.xlsx');
  } catch (e) { toast('err', 'Ekspor gagal', e.message); }
  finally { if (btnEl) btnEl.disabled = false; }
}
Object.assign(ACT, {
  'imp-murid': el => openModal({
    title: 'Impor Data Murid', icon: 'upload', size: 'sm',
    body: '<p style="margin-top:0">Unggah berkas <b>.xlsx</b> dengan kolom: Nama, NISN, Tempat Lahir, Tanggal Lahir, JK, Status. NISN yang sudah terdaftar akan ditolak.</p><button type="button" class="btn btn-soft btn-wide" data-act="tpl-murid">' + ic('download') + ' Unduh template</button>',
    foot: '<button type="button" class="btn btn-ghost" data-act="modal-x">Batal</button><button type="button" class="btn btn-primary" id="impGo">' + ic('upload') + ' Pilih berkas</button>',
    onOpen: m => { $('#impGo', m).onclick = () => { closeModal(); imporExcel(el); }; }
  }),
  'tpl-murid': el => eksporExcel(el, true),
  'exp-murid': el => eksporExcel(el, false)
});

/* ════════ Pengikatan elemen tetap & inisialisasi ════════ */
$('#loginForm').addEventListener('submit', doLogin);
$('#lgEye').addEventListener('click', () => { const i = $('#lgPass'), s = i.type === 'password'; i.type = s ? 'text' : 'password'; $('#lgEye').innerHTML = ic(s ? 'eyeOff' : 'eye'); });
$('#btnTheme').addEventListener('click', () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
$('#btnLogout').addEventListener('click', async () => {
  try { await flush(); } catch (e) { /* abaikan */ }
  forceLogout('');
});
$('#btnBurger').addEventListener('click', openSidebar);
$('#btnRefresh').addEventListener('click', async e => {
  const b = e.currentTarget; if (b.disabled) return; b.disabled = true; b.classList.add('spin');
  try { await flush(); await resync(false, true); toast('ok', 'Data diperbarui', 'Sesuai isi database terbaru.'); }
  finally { b.disabled = false; b.classList.remove('spin'); }
});
$('#sbScrim').addEventListener('click', closeSidebar);
$('#btnSandi').addEventListener('click', () => openGantiSandi(false));
setInterval(() => { if (document.visibilityState === 'visible') segarkan(); }, 90000);

(function init() {
  hydrate(document);
  let th = 'dark'; try { th = localStorage.getItem('p5b_theme') || 'dark'; } catch (e) { /* abaikan */ }
  setTheme(th === 'light' ? 'light' : 'dark');
  try { S.boot = JSON.parse(localStorage.getItem('p5b_boot') || '{}'); } catch (e) { S.boot = {}; }   // info publik dari kunjungan sebelumnya → layar login langsung bermerek
  if (S.boot.logo) S.logo = S.boot.logo;
  applyBranding();
  const sv = loadSaved();
  if (sv && sv.token && sv.me && sv.d) {
    // Stale-while-revalidate: tampilkan data tersimpan seketika, lalu cek versi ke server
    S.token = sv.token; S.me = sv.me; S.d = sv.d; S.ver = sv.ver || ''; S.q = sv.q || []; S.skew = sv.skew || 0;
    enterApp();
    if (S.me.wajibGanti) openGantiSandi(true);
    lastPoll = 0; segarkan();
    if (S.q.length) scheduleFlush(400);
  } else showLogin('');
  // Segarkan info publik di latar belakang (tidak menghalangi tampilan)
  fetch(CFG.GAS_URL + '?action=boot').then(r => r.json()).then(b => {
    S.boot = b || {};
    try { localStorage.setItem('p5b_boot', JSON.stringify(b)); } catch (e) { /* abaikan */ }
    if (b && b.siap === false) { if (!S.token) showLogin(b.pesan); return; }
    if (b.logo) S.logo = b.logo;
    applyBranding();
  }).catch(() => { /* offline: pakai cache */ });
})();
})();
