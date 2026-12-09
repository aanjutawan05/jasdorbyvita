-- Pilihan gula/es per baris pesanan (cth. "Less sugar, Tanpa es").
ALTER TABLE `order_items` ADD `options` text DEFAULT '' NOT NULL;
--> statement-breakpoint
-- Data awal (seed) lama mengarang angka stok per outlet dan secara acak
-- menandai menu "tidak dijual" di sebagian outlet. Itu bukan data asli:
-- kosongkan angka stok (stok 0 = ditandai habis lewat Cek stok, tetap
-- dipertahankan) dan buka kembali menu yang ditandai tidak dijual.
UPDATE `item_outlet_prices` SET `stock` = NULL WHERE `stock` IS NOT NULL AND `stock` > 0;
--> statement-breakpoint
UPDATE `item_outlet_prices` SET `is_available` = 1 WHERE `is_available` = 0;
--> statement-breakpoint
-- Baris penimpa yang tidak lagi mengubah apa pun dihapus (katalog jadi
-- jauh lebih ringan untuk dimuat).
DELETE FROM `item_outlet_prices` WHERE `original_price` IS NULL AND `sale_price` IS NULL AND `stock` IS NULL AND `is_available` = 1;
