# Build log

| ID | tanggal | status | yang belum | catatan |
| --- | --- | --- | --- | --- |
| shell | 2026-12-09 | done | — | Lebih besar dari perkiraan: SDK build lama (`@hatch/space-sdk`) tidak ada di npm, jadi kode tidak bisa di-build ulang. Dibuat pengganti lokal `packages/space-sdk`; build baru diuji berdampingan dengan build lama (beranda identik piksel, alur admin sama). |
| S08 status pesanan | 2026-12-09 | done | Notifikasi WA otomatis (perlu WhatsApp Business API) | Lacak tanpa login lewat `#lacak/KODE` + nomor WA; tombol "Lacak Pesanan" di layar sukses checkout; langkah status + tanda menu habis. |
| Admin cek stok | 2026-12-09 | done | — | Pengganti stok live: admin cek di aplikasi brand, tandai Ada/Habis per menu, katalog outlet ikut diperbarui, pesan WA disiapkan. Status baru "Siap Diambil". |
| S05 kustomisasi gula/es/topping | 2026-12-09 | done | — | Topping: admin isi per brand (nama + harga) di menu Topping; pelanggan centang di kartu minuman, harga ditambahkan di server. |
| S05 gula/es (awal) | 2026-12-09 | done | — | Pilihan Gula (Normal/Less/Tanpa) dan Es (Normal/Less/Tanpa, hanya varian Ice) di kartu menu; tersimpan per baris pesanan, tampil di checkout, WA, admin, dan lacak. |
| S03 outlet terdekat | 2026-12-09 | done | — | Tombol "Outlet terdekat" memakai lokasi HP (tidak dikirim ke server), memilih outlet terdekat yang buka dan menampilkan jarak. Tanpa titik outlet pun jalan: kota pelanggan dibaca dari lokasi HP lewat OpenStreetMap (Nominatim, dari browser pelanggan) lalu outlet di kota itu ditampilkan; tombol "Cari di Google Maps" membuka peta pelanggan untuk mencari outlet brand di sekitarnya; tiap outlet punya link "Lihat lokasi di Maps". Titik outlet dari admin (link Google Maps / tempel banyak) membuat pilihan lebih tepat (≤ 15 km dipilih langsung). |

Catatan data: angka stok contoh dari seed lama dan tanda "tidak dijual" acak sudah dihapus (migrasi 0009). Status habis sekarang hanya dari cek stok admin.

Data preview: situs preview PR (*.hostingersite.com) sekarang memakai folder data sendiri (`previews/<domain>`), tidak lagi berbagi database dengan situs live.
