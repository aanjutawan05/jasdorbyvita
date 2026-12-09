-- Lokasi outlet (diisi admin dari link Google Maps) untuk fitur "Outlet
-- terdekat". NULL = lokasi belum diisi.
ALTER TABLE `outlets` ADD `latitude` real;
--> statement-breakpoint
ALTER TABLE `outlets` ADD `longitude` real;
--> statement-breakpoint
-- Topping per brand, nama dan harga diisi admin.
CREATE TABLE `toppings` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`brand_id` integer NOT NULL,
	`name` text NOT NULL,
	`price` integer DEFAULT 0 NOT NULL,
	`is_available` integer DEFAULT true NOT NULL,
	`sort_order` integer DEFAULT 0 NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON UPDATE no action ON DELETE no action
);
