# Panduan Migrasi — Portal Kelas 5B: Backend GAS + Frontend GitHub Pages

Isi paket:
- `Kode.gs` + `appsscript.json` → **backend** (disalin ke editor Apps Script, TIDAK di-upload ke GitHub)
- `Portal5B-Frontend.zip` → **frontend** (satu-satunya yang masuk GitHub). `index.html` ada di root ZIP.

## A. Backend (Google Apps Script)
Ada dua kondisi:
1. **Baru dari nol:** buat proyek baru → tempel `Kode.gs` → jalankan `setupAppEnvironment()` sekali.
2. **Sudah memakai versi sebelumnya (data sudah ada):** buka proyek lama, **ganti seluruh isi `Kode.gs`** dengan yang baru, **hapus** `Index.html`, `Stylesheet.html`, `JavaScript.html` (tidak dipakai lagi). Data, Script Properties, dan akun tetap utuh — tidak perlu setup ulang.

Lalu: Project Settings → tampilkan manifest → samakan dengan `appsscript.json`.

**Deploy:** Deploy → New deployment (atau Manage deployments → Edit → *New version*) → Web app → *Execute as* **Me**, *Who has access* **Anyone** (bukan "Anyone with Google account", agar CORS dari GitHub Pages berjalan). Salin URL `/exec`.

Uji cepat: buka `URL/exec` di browser → harus muncul JSON `{"siap":true,"sekolah":...}`.

## B. Frontend (GitHub Pages)
Ekstrak ZIP → buka `js/config.js` → tempel URL `/exec` pada `GAS_URL` → simpan. Folder hasil ekstraksi (berisi `index.html`, `css`, `js`) adalah folder yang di-`git init`. Lalu ikuti langkah deploy di chat.

## C. Cara kerja & keamanan
- Frontend memanggil `POST URL/exec` dengan `Content-Type: text/plain` (menghindari preflight CORS), isi: `{fn, args}`.
- Backend hanya menerima 11 fungsi di daftar putih `RUTE`; fungsi lain (mis. setup/reset admin) tidak bisa dijangkau dari internet.
- Token sesi tetap bertanda tangan HMAC dan dicek server di tiap panggilan; `GAS_URL` publik tidak menyimpan rahasia.
- Layar login langsung bermerek dari cache lokal (nama sekolah/logo), diperbarui di latar belakang.

## D. Jika berubah
- Kode backend berubah → deploy **New version** (URL tetap).
- Frontend berubah → `git add .` → `git commit -m "..."` → `git push` → Ctrl+Shift+R.
- Pindah ke deployment baru (URL berubah) → edit `js/config.js` lalu push.
