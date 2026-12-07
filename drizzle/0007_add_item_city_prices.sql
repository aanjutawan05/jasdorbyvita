CREATE TABLE `item_city_prices` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`item_id` integer NOT NULL,
	`city` text NOT NULL,
	`original_price` integer,
	`sale_price` integer,
	FOREIGN KEY (`item_id`) REFERENCES `menu_items`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `item_city_prices_item_city_unique` ON `item_city_prices` (`item_id`,`city`);
