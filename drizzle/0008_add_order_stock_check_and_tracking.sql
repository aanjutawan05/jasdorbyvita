ALTER TABLE `orders` ADD `stock_check` text DEFAULT 'unchecked' NOT NULL;
--> statement-breakpoint
ALTER TABLE `orders` ADD `stock_checked_at` integer;
--> statement-breakpoint
ALTER TABLE `orders` ADD `status_updated_at` integer;
--> statement-breakpoint
ALTER TABLE `order_items` ADD `is_unavailable` integer DEFAULT 0 NOT NULL;
