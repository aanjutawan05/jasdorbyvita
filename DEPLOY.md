# Deploy "Jasdor by Vita" ke Hostinger (jasdorbyvita.store)

Paket ini = build yang sudah jadi + adapter `server.mjs`. **Tidak ada
langkah build.** Yang dibutuhkan di server: Node.js 20, `npm install`,
env var, dan startup file `server.mjs`.

> Domain `jasdorbyvita.store` harus sudah terdaftar & ditambahkan ke akun
> Hostinger (hPanel → Domains → Add Domain). Bila belum ada, tambahkan
> dulu domainnya, lalu buat aplikasi Node.js di domain itu.

## Opsi A — deploy dari GitHub (cara utama)

Repo: `https://github.com/aanjutawan05/jasdorbyvita` (berisi source +
`server.mjs` + `client/dist/` + `server/dist/` + `drizzle/` + `.env.example`).

### 1. Buat aplikasi Node.js

Di hPanel, buka **Websites → jasdorbyvita.store → Dashboard** lalu buat
aplikasi Node.js (atau **Websites → Add Website → Web App → Node.js**).

- **Node.js version: 20.x** (18/22/24 juga bisa, tapi 20 yang ditargetkan).
- **Application root / folder aplikasi:** folder domain
  `jasdorbyvita.store` (hPanel yang menentukan path persisnya,
  contoh: `/home/u877205344/domains/jasdorbyvita.store`).
- **Startup file: `server.mjs`**
- **Application mode: production**

> Pelajaran dari deploy drama: dashboard subdomain tidak punya menu
> Node.js — bila dashboard domain ini juga tidak menampilkannya, buat
> aplikasi Node.js dulu di domain sementara lalu pindahkan domainnya ke
> aplikasi itu (lihat catatan akhir).

### 2. Ambil kode dari GitHub

Di hPanel → aplikasi Node.js, gunakan **Git deployment** (bila tersedia)
dengan repo di atas, atau clone manual lewat SSH/terminal dari folder
aplikasi:

```bash
git clone https://github.com/aanjutawan05/jasdorbyvita.git .
npm install
```

Hanya 2 dependensi runtime: `drizzle-orm 0.45.2` + `@libsql/client 0.14.0`
(`package-lock.json` ikut di repo, jadi versi terkunci).
**Jangan jalankan `npm run build`** — tidak ada build step di paket ini;
`dist/` sudah jadi di repo.

Update berikutnya: `git pull` + restart aplikasi (tidak perlu rebuild —
`dist/` sudah jadi di repo). Migrasi DB baru diterapkan otomatis saat
startup — restart wajib agar migrasi jalan sebelum kode baru dipakai.

### 3. Isi environment variables

Di hPanel → aplikasi Node.js → **Environment Variables**, isi:

| Variabel | Nilai |
| --- | --- |
| `STORAGE_DIR` | Path absolut folder data, contoh `/home/u877205344/domains/jasdorbyvita.store/data` (sesuaikan username/path dari hPanel). |
| `NODE_ENV` | `production` |
| `PORT` | **Diisi otomatis oleh Hostinger** — jangan isi manual. |

Catatan:

- **Jangan buat file `.env` di server** bila hPanel sudah menyediakan
  Environment Variables — pakai menu itu. File `.env` hanya untuk uji lokal.
- `STORAGE_DIR` harus writable oleh proses Node dan **di luar folder
  aplikasi** agar database + foto tidak hilang saat redeploy/pull.
  Folder `data/` dibuat otomatis saat startup (DB + blobs mulai kosong;
  katalog di-seed otomatis saat aplikasi pertama kali dibuka).
- Tidak ada API key / token env untuk aplikasi ini. Kata sandi admin
  dibuat sekali lewat form setup di halaman Admin situs dan tersimpan
  sebagai hash di `app.db` — jangan pernah menulis kata sandi di file,
  chat, atau laporan.

### 4. Start / restart

1. Pastikan **Startup file** = `server.mjs`.
2. Klik **Restart** (atau **Start**) pada aplikasi Node.js di hPanel.
   Catatan: tombol "Restart" di dashboard tidak selalu me-restart proses
   Node — bila ragu pakai **"Simpan dan deploy ulang"** (redeploy).
3. Tunggu sampai log menampilkan `ready`. Log startup yang benar:
   - `loaded 39 actions from server/dist/actions.js`
   - `migrations: schema OK`
   - `Jasdor by Vita listening on 0.0.0.0:<PORT> ...` lalu `ready`

### 5. Verifikasi (lakukan semua, dari HP + laptop)

1. `https://jasdorbyvita.store/` membuka halaman (judul "Jasdor by Vita").
2. `https://jasdorbyvita.store/healthz` menampilkan JSON
   (`ok: true`, `actions: 39`).
3. Katalog memuat: Kopi Kenangan, Janji Jiwa, Fore; tiap kartu menu
   menampilkan harga asli dicoret + harga jual di sebelahnya.
4. Pilih kota → daftar outlet kota itu sesuai dengan outlet asli
   (Kopi Kenangan 1.393 outlet, Fore 413 store, Janji Jiwa 880 cabang).
5. Pilih outlet → chip Buka/Tutup sesuai jam operasional; checkout
   ditolak saat outlet tutup.
6. Buat pesanan percobaan → muncul di daftar pesanan admin; tautan
   WhatsApp mengarah ke nomor admin 08974920111.
7. Tab **Admin** → buat kata sandi admin pertama (form setup) → masuk
   → Dashboard menampilkan grafik; ubah satu harga di "Harga per Kota"
   dan satu ubah harga massal → katalog berubah.
8. Restart aplikasi hPanel → situs kembali normal; pesanan & foto tetap ada.

### 6. Bila ada yang gagal

- **Halaman tidak terbuka / 503:** cek log aplikasi hPanel; pastikan
  `npm install` selesai dan startup file `server.mjs`.
- **Katalog kosong saat pertama dibuka:** tunggu — seed berjalan saat
  pertama kali aplikasi dibuka dan mengunduh foto menu resmi (±200 foto);
  muat ulang halaman setelah 1–2 menit.
- **Foto menu tidak tampil:** cek koneksi egress server ke CDN brand
  (static.fore.coffee, cdn.kopikenangan.com, i.gojekapi.com); foto
  bundel di `client/dist/assets` tetap tampil sebagai cadangan.
- **Lupa kata sandi admin:** tidak ada reset lewat env. Buat kode
  pemulihan dulu dari panel admin (Pengaturan) selagi masih bisa masuk;
  bila sudah terkunci total, hapus `data/app.db` (semua pesanan ikut
  hilang) lalu buat admin baru — jadikan ini jalan terakhir.

## Opsi B — upload ZIP via File Manager

Bila Git deployment tidak tersedia, buat ZIP dari isi repo ini (tanpa
`node_modules/`, tanpa `data/`, tanpa `.git/`) lalu upload lewat
**File Manager** ke folder aplikasi dan **Extract** di sana. Pastikan
hasil ekstrak langsung berisi `server.mjs`, `package.json`, `client/`,
`server/`, `drizzle/` di root folder aplikasi (bukan di dalam subfolder
tambahan). Lanjutkan dari langkah 2 (npm install) di atas.

## Yang TIDAK boleh dilakukan

- Jangan commit/upload `.env`, `data/`, `*.db`, atau `blobs/` ke GitHub —
  berisi hash kata sandi admin + data pelanggan (nama + nomor WhatsApp).
- Jangan ubah `client/dist/` atau `server/dist/` dengan tangan — rebuild
  hanya lewat builder Muse, lalu paket ulang.
- Jangan bagikan kata sandi admin di chat, issue, atau laporan.
