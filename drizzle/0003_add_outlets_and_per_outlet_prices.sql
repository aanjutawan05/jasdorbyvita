CREATE TABLE outlets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  brand_id INTEGER NOT NULL REFERENCES brands(id),
  name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
--> statement-breakpoint
CREATE TABLE item_outlet_prices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL REFERENCES menu_items(id),
  outlet_id INTEGER NOT NULL REFERENCES outlets(id),
  original_price INTEGER,
  sale_price INTEGER,
  stock INTEGER,
  is_available INTEGER NOT NULL DEFAULT 1
);
--> statement-breakpoint
CREATE UNIQUE INDEX item_outlet_prices_item_outlet_unique ON item_outlet_prices (item_id, outlet_id);
--> statement-breakpoint
ALTER TABLE orders ADD COLUMN outlet_id INTEGER REFERENCES outlets(id);
--> statement-breakpoint
ALTER TABLE orders ADD COLUMN outlet_name TEXT NOT NULL DEFAULT '';
