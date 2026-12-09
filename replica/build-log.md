# Build log

| ID | tanggal | status | yang belum | catatan |
| --- | --- | --- | --- | --- |
| shell | 2026-12-09 | done | — | Lebih besar dari perkiraan: SDK build lama (`@hatch/space-sdk`) tidak ada di npm, jadi kode tidak bisa di-build ulang. Dibuat pengganti lokal `packages/space-sdk`; build baru diuji berdampingan dengan build lama (beranda identik piksel, alur admin sama). |
| S08 status pesanan | 2026-12-09 | done | Notifikasi WA otomatis (perlu WhatsApp Business API) | Lacak tanpa login lewat `#lacak/KODE` + nomor WA; tombol "Lacak Pesanan" di layar sukses checkout; langkah status + tanda menu habis. |
| Admin cek stok | 2026-12-09 | done | — | Pengganti stok live: admin cek di aplikasi brand, tandai Ada/Habis per menu, katalog outlet ikut diperbarui, pesan WA disiapkan. Status baru "Siap Diambil". |
| S05 kustomisasi gula/es/topping | — | belum | semua | Langkah berikutnya. |
| S03 outlet terdekat | — | belum | semua | Butuh koordinat outlet; data outlet sekarang hanya nama + kota. |

Catatan data: stok angka per outlet yang terisi saat seed (mis. 6, 11, 14) adalah angka contoh dari seed lama, bukan stok asli.
