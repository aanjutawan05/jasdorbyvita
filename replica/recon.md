# Recon: Kopi Kenangan Indonesia (Android) — untuk Jasdor by Vita

Dibuat 2026-12-09 dengan `/replica-recon`. Hanya dari sumber publik:
tidak ada login, tidak ada API privat, tidak ada dekompilasi aplikasi,
tidak ada penyadapan jaringan.

## 1. Cakupan

| | |
| --- | --- |
| Aplikasi | Kopi Kenangan Indonesia, Android (`com.kopikenangan`), PT Bumi Berkah Boga |
| Bagian | Alur pesan: pilih Pick Up/Delivery → outlet → menu & kustomisasi → keranjang → bayar → status pesanan → ambil |
| Untuk | jasdorbyvita.store, jasa order (jastip) kopi multi-brand milik pengguna |
| Tujuan | Membuat alur pesan di website terasa seperti aplikasi asli, dan tahu persis fitur mana yang sudah/belum ada |

## 2. Sumber

| sumber | URL | isi |
| --- | --- | --- |
| Listing Play Store | https://play.google.com/store/apps/details?id=com.kopikenangan&hl=id | Rating 4,9 (217 rb ulasan), 5 jt+ unduhan, update 4 Des 2026 ("new UI"), daftar fitur |
| FAQ resmi | https://kenanganglobal.com/id/faq | Langkah pesan 10 langkah, pembayaran, refund, pickup, delivery, poin |
| Menu publik | https://kenanganglobal.com/id/menu | Kategori menu, paket promo, catatan harga beda per outlet & kota |
| Loyalty | https://kenanganglobal.com/id/loyalty | Level Silver/Gold/Black dan benefit |
| Direktori outlet | https://kenanganglobal.com/id/outlets | Daftar outlet + jam operasional |
| Syarat & Ketentuan | https://kenanganglobal.com/id/terms | Aturan pakai aplikasi dan website (lihat bagian 8) |
| kopikenangan.com | https://kopikenangan.com | Sekarang diarahkan ke kenanganglobal.com |

Screenshot aplikasi tidak disimpan di `replica/screens/` pada putaran ini;
layar di bawah disimpulkan dari teks listing dan FAQ (keyakinan ditandai).

## 3. Inventaris layar

| ID | layar | cara masuk | tujuan | komponen kunci | state terlihat |
| --- | --- | --- | --- | --- | --- |
| S01 | Login / daftar | buka aplikasi pertama kali | akun via nomor HP + PIN | input no. HP, PIN, OTP | lupa PIN, ganti PIN |
| S02 | Beranda | tab utama | pilih Pick Up / Delivery, promo, poin | toggle mode, banner promo, saldo poin, level | promo kosong |
| S03 | Pilih outlet | dari S02 | outlet terdekat + jam buka | daftar outlet, jarak, status buka/tutup, peta | outlet tutup, tidak melayani delivery |
| S04 | Menu outlet | pilih outlet | lihat menu outlet itu | tab kategori, kartu menu, harga | menu habis, harga beda per outlet |
| S05 | Detail & kustomisasi | ketuk menu | atur suhu, ukuran, gula, es, topping, varian | pilihan opsi, jumlah, harga live | opsi wajib belum dipilih |
| S06 | Keranjang / troli | ikon troli | cek pesanan, pilih mode & jadwal pickup | daftar item, catatan, waktu pickup, kode voucher | voucher tidak valid |
| S07 | Pembayaran | dari S06 | pilih metode | GoPay, OVO, DANA, ShopeePay, JeniusPay, kartu, QRIS, blu, Kenangan Points | batas waktu bayar habis, QRIS tidak muncul (dari ulasan) |
| S08 | Status pesanan | setelah bayar | lacak real time | langkah status, nomor order, QR | Selesai tapi belum diambil |
| S09 | QR pickup | dari S08 | ditunjukkan/di-scan barista | QR + nomor order | diwakilkan ojek (pakai screenshot) |
| S10 | Riwayat pesanan | profil | pesanan lama | daftar pesanan | kosong |
| S11 | Profil & VIP | tab profil | level, poin, Daily Check-In, pengaturan | kartu level, progres, poin | — |
| S12 | Voucher / promo | beranda / troli | lihat & pakai voucher | kartu voucher, S&K | kuota habis |
| S13 | Bantuan / Live Chat | profil | hubungi CS | chat | — |

## 4. Alur pengguna

```
F01 Pesan pickup (inti)
    S02 pilih Pick Up -> S03 pilih outlet -> S04 menu -> S05 kustomisasi
    -> S06 troli (atur waktu pickup, catatan) -> S07 bayar -> S08 status -> S09 ambil
    happy path ± 8 ketukan
    edge: outlet tutup padahal buka; menu habis; salah outlet (tidak bisa diubah
          setelah bayar); tidak diambil = hangus; ambil harus di hari yang sama

F02 Pesan delivery
    S02 pilih Delivery (alamat + no. HP) -> S03 -> S04 -> S05 -> S06 pilih
    GrabExpress / GoSend -> S07 -> S08
    edge: outlet tidak melayani delivery; ongkir tergantung jarak

F03 Pakai voucher / poin
    S06 masukkan kode voucher / pilih poin -> S07
    edge: voucher cashback = tidak dapat poin tambahan

F04 Diwakilkan
    S08 screenshot QR + nomor order -> kirim ke ojek/kerabat -> S09 di-scan

F05 Big order
    aplikasi, atau email events@, atau formulir bulk order
```

## 5. Komponen

| komponen | varian / state | dipakai di |
| --- | --- | --- |
| Toggle Pick Up / Delivery | aktif, nonaktif | S02, S06 |
| Kartu outlet | buka, tutup, tanpa delivery, jarak | S03 |
| Tab kategori menu | Promo & Combo, Baru!, Coffee, Non Coffee, Frappe, Toast, Food, Manual Brew, At Home, Merchandise | S04 |
| Kartu menu | normal, habis, promo | S04 |
| Pemilih opsi | radio (ukuran, suhu), stepper (gula, es), checkbox (topping) | S05 |
| Pemilih waktu pickup | sekarang / jadwal | S06 |
| Kolom catatan | kosong, terisi | S06 |
| Input voucher | valid, tidak valid | S06 |
| Daftar metode bayar | 9 metode + poin | S07 |
| Langkah status pesanan | diterima, dibuat, siap, selesai | S08 |
| QR pesanan | — | S09 |
| Kartu level VIP | Silver, Gold, Black | S11 |

## 6. Model data yang disimpulkan

```
Outlet      id, nama, kota, jam_buka, jam_tutup, bisa_delivery, lat/lng
            bukti: S03, FAQ "Jam Operasional", direktori outlet      keyakinan: tinggi
MenuItem    id, kategori, nama, deskripsi, harga (beda per outlet & kota)
            bukti: halaman menu "Harga dapat berbeda berdasarkan outlet & kota"  tinggi
OutletMenu  outlet_id, item_id, harga, tersedia (habis/ada)
            bukti: FAQ "selama produk tersedia di outlet pilihanmu"   sedang (tebakan bentuk)
Option      item_id, grup (suhu|ukuran|gula|es|topping|varian), nilai, selisih_harga
            bukti: listing "suhu, ukuran, gula, es, topping, atau varian"  tinggi
Order       id, nomor_order, user_id, outlet_id, mode (pickup|delivery),
            waktu_pickup, catatan, status, total, metode_bayar, voucher, poin_dipakai
            bukti: FAQ langkah pesan, status "Selesai", 1x24 jam auto-selesai  tinggi
User        no_hp, PIN, level (silver|gold|black), poin (Rp1/poin, hangus 1 th)
            bukti: FAQ Profil & Kenangan Points, halaman loyalty      tinggi
```

## 7. Perbandingan dengan jasdorbyvita.store

| fitur aplikasi | di website sekarang |
| --- | --- |
| Pilih outlet + jam buka/tutup | ada (dari direktori, bukan live) |
| Harga beda per outlet/kota | ada (penyesuaian per outlet & per kota) |
| Varian Regular/Large, Hot/Ice | ada |
| Gula / es / topping terstruktur | belum — hanya kolom catatan bebas |
| Menu habis per outlet | ada (stok & is_available per outlet), diisi manual admin |
| Atur waktu pickup | ada |
| Catatan pesanan | ada |
| Paket bundling / promo | ada (Bundling Hemat) |
| Outlet terdekat dari lokasi HP | belum |
| Status pesanan untuk pelanggan | sebagian (riwayat untuk yang login) |
| Delivery | belum |
| Voucher / poin | belum |
| Pembayaran | upload bukti bayar + WhatsApp admin |

## 8. Yang tidak bisa ditiru (skip)

- **Stok live per outlet, status buka/tutup live, harga live dari aplikasi.**
  Itu data milik Kopi Kenangan di server privat mereka. Aturan skill ini
  melarang API privat, dan S&K mereka (kenanganglobal.com/id/terms) melarang
  "kegiatan perambanan (crawling/scraping)" dan "otomatisasi dalam transaksi"
  pada Aplikasi.
- **Sinkron otomatis dari website resmi.** S&K Situs Web melarang robot,
  scraper, crawler untuk mengambil data, dan melarang menyalin atau
  mempublikasikan ulang teks menu, nama/deskripsi produk, foto, dan logo untuk
  tujuan komersial tanpa izin tertulis. Ini juga berlaku untuk foto menu dan
  daftar outlet yang sekarang sudah ada di website (lihat catatan risiko).
- Loyalty Kenangan VIP, Kenangan Points, voucher resmi, pembayaran di
  aplikasi, QR pickup resmi: milik sistem mereka.
- Jaringan 1.400+ gerai dan barista.

### Catatan risiko untuk website sekarang
Website memakai foto menu brand (`client/src/assets/menu/`,
`server/src/*ItemImages.ts`) dan daftar outlet yang ditarik dari
direktori resmi. Menurut S&K Situs Web, pemakaian komersial konten itu butuh
izin tertulis. Jalan aman: minta izin ke partnerships@kopikenangan.com /
WA kemitraan +62 877-8530-8199, atau ganti dengan foto sendiri dan daftar
outlet yang Anda kelola sendiri (outlet yang memang Anda layani).

## 9. Ukuran

- 13 layar, 5 alur, 6 entitas.
- Bagian tersulit: (1) ketersediaan menu yang akurat tanpa data live —
  harus lewat cek manual admin; (2) delivery dengan ongkir per jarak;
  (3) pembayaran otomatis (payment gateway) pengganti upload bukti bayar.
- Ukuran untuk menutup celah di bagian 7 (tanpa bagian skip): **M** (beberapa minggu).
- Langkah berikutnya: `/replica-architect`.
