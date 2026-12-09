// Schema for Katalog Orderan: multi-brand coffee catalog with dual pricing
// (original brand price + admin selling price), customers, orders, payments.

import {
  integer,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const brands = sqliteTable("brands", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  accentColor: text("accent_color").notNull().default("#2B1A12"),
  logoBlobKey: text("logo_blob_key"),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const menuItems = sqliteTable("menu_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  brandId: integer("brand_id")
    .notNull()
    .references(() => brands.id),
  name: text("name").notNull(),
  category: text("category").notNull().default("Kopi"),
  description: text("description").notNull().default(""),
  // Harga asli dari menu resmi brand (ditampilkan dicoret di katalog).
  originalPrice: integer("original_price").notNull(),
  // Harga jual yang ditentukan admin (yang dibayar pelanggan).
  salePrice: integer("sale_price").notNull(),
  // Foto menu (blob milik aplikasi). Seed mengisinya dari foto resmi
  // brand (Fore Coffee & Kopi Kenangan); admin bisa menggantinya kapan
  // saja dari panel admin. NULL = tampilkan gambar brand bawaan.
  imageBlobKey: text("image_blob_key"),
  isAvailable: integer("is_available", { mode: "boolean" })
    .notNull()
    .default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Outlet fisik per brand. Harga & stok bisa berbeda per outlet: baris di
// item_outlet_prices menimpa harga/stok bawaan item untuk outlet itu.
export const outlets = sqliteTable("outlets", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  brandId: integer("brand_id")
    .notNull()
    .references(() => brands.id),
  name: text("name").notNull(),
  city: text("city").notNull().default(""),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  // Jam operasional outlet (format "HH:MM", zona waktu Asia/Jakarta) dan
  // saklar manual buka/tutup yang diatur admin. isOpen=false berarti outlet
  // ditutup manual (libur/istirahat) walau masih dalam jam operasional.
  openTime: text("open_time").notNull().default("07:00"),
  closeTime: text("close_time").notNull().default("22:00"),
  isOpen: integer("is_open", { mode: "boolean" }).notNull().default(true),
  // Penyesuaian harga menyeluruh outlet ini dalam persen (cth. 10 = semua
  // harga 10% lebih mahal dari harga dasar katalog, -5 = 5% lebih murah).
  // Berlaku hanya untuk harga yang tidak ditimpa per item di
  // item_outlet_prices (penimpa per item selalu menang).
  priceAdjustPercent: integer("price_adjust_percent").notNull().default(0),
  // Titik lokasi outlet (diisi admin dari link Google Maps) untuk fitur
  // "Outlet terdekat". NULL = belum diisi.
  latitude: real("latitude"),
  longitude: real("longitude"),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Topping per brand (cth. boba, extra shot), nama & harga diisi admin.
// Harga topping ditambahkan ke harga satuan minuman.
export const toppings = sqliteTable("toppings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  brandId: integer("brand_id")
    .notNull()
    .references(() => brands.id),
  name: text("name").notNull(),
  price: integer("price").notNull().default(0),
  isAvailable: integer("is_available", { mode: "boolean" })
    .notNull()
    .default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Varian per menu (Regular/Large, Hot/Ice, dst). priceDelta adalah selisih
// harga dari harga dasar item (positif = lebih mahal, 0 = sama).
export const itemVariants = sqliteTable("item_variants", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  itemId: integer("item_id")
    .notNull()
    .references(() => menuItems.id),
  name: text("name").notNull(),
  priceDelta: integer("price_delta").notNull().default(0),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

// Paket bundling hemat: satu harga paket untuk beberapa menu sekaligus.
export const bundles = sqliteTable("bundles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  brandId: integer("brand_id")
    .notNull()
    .references(() => brands.id),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  // Harga paket yang dibayar pelanggan.
  price: integer("price").notNull(),
  // Total harga normal isi paket (ditampilkan dicoret).
  originalPrice: integer("original_price").notNull().default(0),
  isAvailable: integer("is_available", { mode: "boolean" })
    .notNull()
    .default(true),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const bundleItems = sqliteTable("bundle_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  bundleId: integer("bundle_id")
    .notNull()
    .references(() => bundles.id),
  itemId: integer("item_id")
    .notNull()
    .references(() => menuItems.id),
  qty: integer("qty").notNull().default(1),
});

// Penimpa harga/stok per item per outlet. Kolom harga NULL = pakai harga
// bawaan item; stok NULL = tidak dilacak (dianggap selalu tersedia);
// is_available 0 = menu tidak dijual di outlet ini.
export const itemOutletPrices = sqliteTable(
  "item_outlet_prices",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    itemId: integer("item_id")
      .notNull()
      .references(() => menuItems.id),
    outletId: integer("outlet_id")
      .notNull()
      .references(() => outlets.id),
    originalPrice: integer("original_price"),
    salePrice: integer("sale_price"),
    stock: integer("stock"),
    isAvailable: integer("is_available", { mode: "boolean" })
      .notNull()
      .default(true),
  },
  (t) => [
    uniqueIndex("item_outlet_prices_item_outlet_unique").on(
      t.itemId,
      t.outletId,
    ),
  ],
);

// Penimpa harga per kota: harga menu memang berbeda antar kota, jadi
// admin bisa menetapkan harga asli & harga jual khusus untuk satu kota
// (berlaku ke semua outlet brand itu di kota tersebut). Kolom NULL = pakai
// harga dasar item. Urutan menang: penimpa per outlet > harga per kota >
// penyesuaian persen outlet > harga dasar item.
export const itemCityPrices = sqliteTable(
  "item_city_prices",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    itemId: integer("item_id")
      .notNull()
      .references(() => menuItems.id),
    city: text("city").notNull(),
    originalPrice: integer("original_price"),
    salePrice: integer("sale_price"),
  },
  (t) => [
    uniqueIndex("item_city_prices_item_city_unique").on(t.itemId, t.city),
  ],
);

export const customers = sqliteTable("customers", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  phone: text("phone").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const sessions = sqliteTable("sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  token: text("token").notNull().unique(),
  role: text("role", { enum: ["customer", "admin"] }).notNull(),
  customerId: integer("customer_id").references(() => customers.id),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const paymentMethods = sqliteTable("payment_methods", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  type: text("type", { enum: ["qris", "bank", "ewallet"] }).notNull(),
  accountName: text("account_name").notNull().default(""),
  accountNumber: text("account_number").notNull().default(""),
  instructions: text("instructions").notNull().default(""),
  isActive: integer("is_active", { mode: "boolean" }).notNull().default(true),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const orders = sqliteTable("orders", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  code: text("code").notNull().unique(),
  // Nullable: checkout bisa sebagai tamu (nama + nomor WA diisi di form).
  customerId: integer("customer_id").references(() => customers.id),
  customerName: text("customer_name").notNull().default(""),
  customerPhone: text("customer_phone").notNull().default(""),
  // Outlet tempat pesanan diambil (satu pesanan = satu outlet).
  outletId: integer("outlet_id").references(() => outlets.id),
  outletName: text("outlet_name").notNull().default(""),
  // Waktu pengambilan yang dipilih pelanggan (label slot, cth. "Secepatnya"
  // atau "Hari ini, 14:30"). Kosong = tidak dipilih (pesanan lama).
  pickupTime: text("pickup_time").notNull().default(""),
  // Bukti bayar yang diunggah pelanggan setelah checkout (blob milik app).
  paymentProofBlobKey: text("payment_proof_blob_key"),
  paymentMethodId: integer("payment_method_id").references(
    () => paymentMethods.id,
  ),
  paymentMethodName: text("payment_method_name").notNull().default(""),
  total: integer("total").notNull(),
  status: text("status", {
    enum: ["pending", "processing", "ready", "done", "cancelled"],
  })
    .notNull()
    .default("pending"),
  // Hasil cek ketersediaan oleh admin di aplikasi brand: unchecked (belum
  // dicek), available (semua ada), partial (sebagian habis), unavailable
  // (semua habis). Diisi lewat adminCheckOrderStock.
  stockCheck: text("stock_check", {
    enum: ["unchecked", "available", "partial", "unavailable"],
  })
    .notNull()
    .default("unchecked"),
  stockCheckedAt: integer("stock_checked_at", { mode: "timestamp_ms" }),
  statusUpdatedAt: integer("status_updated_at", { mode: "timestamp_ms" }),
  note: text("note").notNull().default(""),
  createdAt: integer("created_at", { mode: "timestamp_ms" })
    .notNull()
    .$defaultFn(() => new Date()),
});

export const orderItems = sqliteTable("order_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: integer("order_id")
    .notNull()
    .references(() => orders.id),
  itemId: integer("item_id").references(() => menuItems.id),
  itemName: text("item_name").notNull(),
  brandName: text("brand_name").notNull().default(""),
  qty: integer("qty").notNull(),
  unitPrice: integer("unit_price").notNull(),
  originalPrice: integer("original_price").notNull().default(0),
  // Nama varian yang dipilih (Regular/Large, Hot/Ice) untuk baris menu
  // biasa; kosong untuk baris paket bundling.
  variantName: text("variant_name").notNull().default(""),
  // Terisi untuk baris paket bundling (itemId kosong pada baris itu).
  bundleId: integer("bundle_id").references(() => bundles.id),
  // Ditandai admin saat cek stok: baris ini habis di outlet.
  isUnavailable: integer("is_unavailable", { mode: "boolean" })
    .notNull()
    .default(false),
  // Pilihan minuman dari pelanggan, cth. "Less sugar, Tanpa es".
  options: text("options").notNull().default(""),
});

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull().default(""),
});
