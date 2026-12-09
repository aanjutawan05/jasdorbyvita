# Jasdor by Vita

Aplikasi katalog pemesanan kopi multi-brand: **Kopi Kenangan**, **Janji Jiwa**,
dan **Fore Coffee** dalam satu aplikasi. Setiap brand punya katalog sendiri,
harga asli brand (ditampilkan dicoret) + harga jual admin, varian
Regular/Large & Hot/Ice, paket Bundling Hemat, pilihan waktu pickup, upload
bukti bayar, status buka/tutup outlet (dihitung live dari jam operasional),
dan panel admin profesional (dashboard + grafik, ubah harga per kota,
ubah harga massal, ubah pembayaran, tambah brand/menu, ubah pesan sambutan
dan tema tampilan).

Pelanggan checkout dengan nama + nomor WhatsApp; pesanan tercatat otomatis
di daftar pesanan admin dan dikirim ke WhatsApp admin lewat tautan wa.me.

## Menjalankan

```sh
npm install
npm start          # node server.mjs — http://localhost:3000
```

Build ulang (butuh Bun, hanya untuk pengembangan):

```sh
npm install        # termasuk paket lokal packages/space-sdk
bun run build      # menghasilkan client/dist + server/dist
```

`@hatch/space-sdk` adalah paket lokal di `packages/space-sdk` (pengganti
SDK build lama yang tidak tersedia di npm). Isinya hanya yang dipakai
aplikasi ini: `defineAction`/`z` (server), klien aksi + QueryClient +
`fileToBase64` (client), macro `actionFields` (atribut input form dari
skema zod) dan `buildClient` (Bun + Tailwind). Setelah mengubah kode di
`client/src` atau `server/src`, jalankan `bun run build` lalu commit
`client/dist` dan `server/dist`.

## Arsitektur

- `client/` — React 19 + Tailwind, bundle statis di `client/dist`.
- `server/src/actions.ts` — semua aksi (katalog, pesanan, admin) via
  `@hatch/space-sdk`; di-build ke `server/dist/actions.js`.
- `server.mjs` — adapter Node.js mandiri: menyajikan `client/dist`,
  `POST /actions`, `GET /blobs/:token`, `GET /healthz`; SQLite lewat
  `@libsql/client` + Drizzle; migrasi otomatis dari `drizzle/`.
- `drizzle/` — migrasi SQL 0001–0007.
- Data (SQLite `app.db` + blob foto) tinggal di `STORAGE_DIR`
  (default `<folder aplikasi>/data`). Database **tidak** ikut repo.

## Konfigurasi

Lihat `.env.example`. Yang wajib di Hostinger:

- `PORT` — diisi otomatis oleh hPanel.
- `STORAGE_DIR` — path absolut di luar folder aplikasi agar data tidak
  hilang saat redeploy (mis. `/home/u877205344/domains/jasdorbyvita.store/data`).
- `NODE_ENV=production`.

## Admin pertama

Buka situs → tab **Admin** → buat kata sandi admin pertama di formulir
setup (hanya sekali; kata sandi tersimpan sebagai hash di `app.db`).
Jangan pernah membagikan kata sandi ini atau menulisnya di repo.

## Batasan yang diketahui

- `refreshPrices` (sinkronisasi harga live di panel admin) tidak berfungsi
  di server mandiri ini: ia memakai pencarian web + inference yang hanya
  ada di dalam Muse. Tombolnya akan melaporkan 0 brand tercentang.
  Harga tetap bisa diubah manual per kota / massal dari panel admin.
- Daftar outlet & jam operasional berasal dari direktori resmi tiap brand
  (Kopi Kenangan 1.393 outlet, Fore 413 store, Janji Jiwa 880 cabang);
  status buka/tutup dihitung dari jam tersebut, bukan dari API live brand.
