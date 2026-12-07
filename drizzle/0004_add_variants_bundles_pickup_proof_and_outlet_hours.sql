ALTER TABLE outlets ADD COLUMN open_time TEXT NOT NULL DEFAULT '07:00';
--> statement-breakpoint
ALTER TABLE outlets ADD COLUMN close_time TEXT NOT NULL DEFAULT '22:00';
--> statement-breakpoint
ALTER TABLE outlets ADD COLUMN is_open INTEGER NOT NULL DEFAULT 1;
--> statement-breakpoint
CREATE TABLE item_variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL REFERENCES menu_items(id),
  name TEXT NOT NULL,
  price_delta INTEGER NOT NULL DEFAULT 0,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE bundles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand_id INTEGER NOT NULL REFERENCES brands(id),
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  original_price INTEGER NOT NULL DEFAULT 0,
  is_available INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE bundle_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  bundle_id INTEGER NOT NULL REFERENCES bundles(id),
  item_id INTEGER NOT NULL REFERENCES menu_items(id),
  qty INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
ALTER TABLE orders ADD COLUMN pickup_time TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE orders ADD COLUMN payment_proof_blob_key TEXT;
--> statement-breakpoint
ALTER TABLE order_items ADD COLUMN variant_name TEXT NOT NULL DEFAULT '';
--> statement-breakpoint
ALTER TABLE order_items ADD COLUMN bundle_id INTEGER REFERENCES bundles(id);
