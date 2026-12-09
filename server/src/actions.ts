// Actions for Katalog Orderan.
//
// Model: several coffee brands, each with its own catalog. Every menu item
// carries TWO prices: `originalPrice` (the brand's published menu price,
// shown struck-through in the catalog) and `salePrice` (the admin's own
// selling price, editable in the admin panel — this is what customers pay).
// Checkout collects name + WhatsApp number, records the order in the DB
// (it appears automatically in the admin order list) and hands the customer
// a wa.me link that sends the order summary to the admin's WhatsApp.

import { defineAction, z, type ActionsModule, type Ctx } from "@hatch/space-sdk";
import { and, asc, desc, eq, inArray } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import * as schema from "./schema";
import { KK_OFFICIAL_OUTLET_ROWS } from "./kkOfficialOutlets";
import { FORE_OFFICIAL_OUTLET_ROWS } from "./foreOfficialOutlets";
import { JJ_OUTLET_ROWS } from "./jjOutlets";
import { FORE_ITEM_IMAGE_URLS } from "./foreItemImages";
import { KK_ITEM_IMAGE_URLS } from "./kkItemImages";
import { JJ_ITEM_IMAGE_URLS } from "./jjItemImages";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function sha256Hex(text: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(text),
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomUUID();
  return `${salt}:${await sha256Hex(`${salt}:${password}`)}`;
}

async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  const [salt, expected] = stored.split(":");
  if (!salt || !expected) return false;
  return (await sha256Hex(`${salt}:${password}`)) === expected;
}

function newToken(): string {
  return `${crypto.randomUUID()}${crypto.randomUUID()}`.replaceAll("-", "");
}

function newOrderCode(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `KO-${rand}`;
}

function getDb(ctx: Ctx) {
  return ctx.db<typeof schema>();
}

type Db = ReturnType<typeof getDb>;

async function requireAdmin(ctx: Ctx, token: string) {
  const db = getDb(ctx);
  const rows = await db
    .select()
    .from(schema.sessions)
    .where(eq(schema.sessions.token, token))
    .limit(1);
  const session = rows[0];
  if (!session || session.role !== "admin") {
    throw new Error("Sesi admin tidak valid. Silakan masuk lagi.");
  }
  return db;
}

async function optionalCustomer(ctx: Ctx, token: string | undefined) {
  if (!token) return null;
  const db = ctx.db<typeof schema>();
  const rows = await db
    .select({
      session: schema.sessions,
      customer: schema.customers,
    })
    .from(schema.sessions)
    .innerJoin(
      schema.customers,
      eq(schema.sessions.customerId, schema.customers.id),
    )
    .where(eq(schema.sessions.token, token))
    .limit(1);
  const row = rows[0];
  if (!row || row.session.role !== "customer") return null;
  return row.customer;
}

async function getSetting(db: Db, key: string): Promise<string> {
  const rows = await db
    .select()
    .from(schema.settings)
    .where(eq(schema.settings.key, key))
    .limit(1);
  return rows[0]?.value ?? "";
}

async function setSetting(db: Db, key: string, value: string) {
  await db
    .insert(schema.settings)
    .values({ key, value })
    .onConflictDoUpdate({
      target: schema.settings.key,
      set: { value },
    });
}

// Jam operasional outlet dihitung dalam zona waktu Asia/Jakarta (semua
// outlet seed berada di Surabaya). Mendukung jam tutup lewat tengah malam
// (closeTime <= openTime berarti tutup keesokan harinya).
function minutesOfDay(hhmm: string): number {
  const [h = 0, m = 0] = hhmm.split(":").map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

function jakartaMinutesNow(): number {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(new Date());
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return (Number.isFinite(hour) ? hour % 24 : 0) * 60 +
    (Number.isFinite(minute) ? minute : 0);
}

function isOutletOpenNow(outlet: {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}): boolean {
  if (!outlet.isOpen) return false;
  const now = jakartaMinutesNow();
  const open = minutesOfDay(outlet.openTime);
  const close = minutesOfDay(outlet.closeTime);
  if (close > open) return now >= open && now < close;
  return now >= open || now < close;
}

// Harga dasar setelah penyesuaian persen menyeluruh milik outlet
// (priceAdjustPercent). Dibulatkan ke kelipatan Rp500 terdekat seperti
// pola harga seed. Penimpa harga per item selalu menang atas penyesuaian
// ini (pemanggil hanya menerapkannya bila harga penimpa kosong).
function adjustedPrice(base: number, percent: number): number {
  if (percent === 0) return base;
  return Math.max(
    0,
    Math.round((base * (100 + percent)) / 100 / 500) * 500,
  );
}

// Normalisasi nomor WA Indonesia: buang non-digit, awalan 0 -> 62.
function normalizePhone(raw: string): string {
  const digits = raw.replace(/[^0-9]/g, "");
  return digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
}

// Kode pemulihan admin: ditampilkan SATU KALI saat dibuat (di setup / di
// Pengaturan), yang tersimpan di DB hanya hash-nya.
function newRecoveryCode(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  const raw = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8, 12)}`;
}

// ---------------------------------------------------------------------------
// Seed data — original prices are the brands' published menu prices as
// researched from their published menu listings (Dec 2026; see DATA-PLAN.md).
// Sale prices start equal to the original price; the admin adjusts them.
// ---------------------------------------------------------------------------

const SEED_BRANDS: Array<{
  slug: string;
  name: string;
  tagline: string;
  accentColor: string;
  items: Array<{
    name: string;
    category: string;
    description: string;
    price: number;
  }>;
}> = [
  {
    slug: "kopi-kenangan",
    name: "Kopi Kenangan",
    tagline: "Kopi susu gula aren yang selalu dirindukan",
    accentColor: "#7A1E2B",
    items: [
      { name: "Kopi Kenangan Mantan", category: "Kopi", description: "Kopi susu dengan gula aren asli Indonesia", price: 18000 },
      { name: "Light Kopi Kenangan Mantan", category: "Kopi", description: "Susu, gula aren, dan biji arabika low acid dari Bumi Banjarnegara", price: 18000 },
      { name: "Light Americano", category: "Kopi", description: "100% biji arabika low acid single origin Banjarnegara", price: 15000 },
      { name: "Kopi Kelapa", category: "Kopi", description: "Espresso dan air kelapa", price: 19000 },
      { name: "Mocha Latte", category: "Kopi", description: "Perpaduan espresso, susu, dan cokelat asli", price: 28000 },
      { name: "Avocado Coffee", category: "Kopi", description: "Kelembutan alpukat dipadu espresso", price: 24000 },
      { name: "Kopi Susu Black Aren", category: "Kopi", description: "Kopi susu dengan gula aren hitam yang lebih pekat", price: 19500 },
      { name: "Creamy Aren Latte", category: "Kopi", description: "Latte gula aren dengan tekstur ekstra creamy", price: 20500 },
      { name: "Butterscotch Aren Latte", category: "Kopi", description: "Latte gula aren dengan sentuhan butterscotch", price: 18500 },
      { name: "Pistachio Aren Latte", category: "Kopi", description: "Latte gula aren dengan rasa pistachio gurih", price: 18500 },
      { name: "Spanish Latte", category: "Kopi", description: "Latte manis creamy ala Spanyol", price: 18000 },
      { name: "Americano", category: "Kopi", description: "Espresso dan air mineral, bold dan bersih", price: 17000 },
      { name: "Cappuccino", category: "Kopi", description: "Espresso dengan foam susu lembut", price: 20500 },
      { name: "Latte", category: "Kopi", description: "Espresso dan susu segar klasik", price: 20500 },
      { name: "Hazelnut Latte", category: "Kopi", description: "Latte dengan sirup hazelnut gurih", price: 23500 },
      { name: "Vanilla Latte", category: "Kopi", description: "Latte dengan aroma vanilla lembut", price: 23500 },
      { name: "Caramel Latte", category: "Kopi", description: "Latte dengan saus karamel manis", price: 23500 },
      { name: "Caramel Macchiato", category: "Kopi", description: "Latte berlapis karamel dan vanilla", price: 25500 },
      { name: "Matcha Espresso", category: "Kopi", description: "Perpaduan matcha dan double shot espresso", price: 23500 },
      { name: "Dua Shot Iced Shaken", category: "Kopi", description: "Double shot espresso dikocok dengan es", price: 23500 },
      { name: "Dua Shot OG Aren", category: "Kopi", description: "Double shot espresso dengan gula aren original", price: 23500 },
      { name: "OG Aren Speculoos Latte", category: "Kopi", description: "Latte gula aren dengan remah speculoos", price: 20500 },
      { name: "Butterscotch Sea Salt Latte", category: "Kopi", description: "Latte butterscotch dengan krim sea salt gurih", price: 23000 },
      { name: "Cafe Malt Latte", category: "Kopi", description: "Latte dengan rasa malt susu panggang", price: 22000 },
      { name: "Banana Americano", category: "Kopi", description: "Americano dengan sentuhan pisang manis", price: 18500 },
      { name: "Korean Banana Latte", category: "Kopi", description: "Latte susu pisang ala Korea", price: 22000 },
      { name: "Marie Regal Latte", category: "Kopi", description: "Espresso, susu, dan sirup vanilla dengan remah Marie Regal", price: 28000 },
      { name: "Oatside Latte", category: "Kopi", description: "Latte dengan susu oat Oatside", price: 23000 },
      { name: "Oatside Kopi Kenangan Mantan", category: "Kopi", description: "Kopi Kenangan Mantan dengan susu oat Oatside", price: 23000 },
      { name: "Kopi Kenangan Mantan Frappe", category: "Frappe", description: "Kopi Kenangan Mantan diblend creamy ala frappe", price: 26500 },
      { name: "Dutch Choco Kenangan Frappe", category: "Frappe", description: "Frappe cokelat Belanda yang pekat", price: 28000 },
      { name: "Vanilla Kenangan Frappe", category: "Frappe", description: "Frappe vanilla lembut diblend halus", price: 24500 },
      { name: "Butterscotch Kenangan Frappe", category: "Frappe", description: "Frappe butterscotch manis gurih", price: 28000 },
      { name: "Matcha Kenangan Frappe", category: "Frappe", description: "Frappe matcha creamy diblend halus", price: 29500 },
      { name: "Kopi Kenangan Mantan with Sultan Boba", category: "Boba Series", description: "Kopi Kenangan Mantan dengan boba sultan yang kenyal", price: 24000 },
      { name: "Susu Sultan Boba Gula Aren", category: "Boba Series", description: "Susu dan gula aren asli dengan sultan boba", price: 24000 },
      { name: "Kenangan Milk Tea with Sultan Boba", category: "Boba Series", description: "Black tea dan susu segar dengan sultan boba", price: 22000 },
      { name: "Cokelat Salted Caramel with Sultan Boba", category: "Boba Series", description: "Cokelat asli, saus karamel gurih, dan sultan boba", price: 30000 },
      { name: "Mocha Latte with Sultan Boba", category: "Boba Series", description: "Mocha latte dengan sultan boba kenyal", price: 32000 },
      { name: "Taro Milk", category: "Non-Kopi", description: "Susu taro ungu yang creamy", price: 18500 },
      { name: "Taro Cloud Milk Tea", category: "Non-Kopi", description: "Milk tea dengan krim taro macchiato", price: 18500 },
      { name: "Taro Cloud Latte", category: "Non-Kopi", description: "Latte susu dengan krim taro di atasnya", price: 21000 },
      { name: "Taro Cloud Matcha", category: "Non-Kopi", description: "Matcha dengan krim taro macchiato", price: 21000 },
      { name: "100% Cokelat", category: "Non-Kopi", description: "Perpaduan bubuk cokelat asli dengan susu", price: 24000 },
      { name: "Dutch Chocolate", category: "Non-Kopi", description: "Cokelat Belanda klasik dengan susu", price: 22000 },
      { name: "Caramel Dutch Choco", category: "Non-Kopi", description: "Cokelat Belanda dengan saus karamel", price: 26500 },
      { name: "Hazelnut Dutch Choco", category: "Non-Kopi", description: "Cokelat Belanda dengan hazelnut", price: 26500 },
      { name: "Hazelnut Choco Milk Tea", category: "Non-Kopi", description: "Milk tea cokelat hazelnut", price: 19500 },
      { name: "Kenangan Milk Tea", category: "Non-Kopi", description: "Teh susu klasik Kopi Kenangan", price: 18000 },
      { name: "Avocado Caramel", category: "Non-Kopi", description: "Alpukat creamy dengan saus karamel", price: 25500 },
      { name: "Avocado Milk", category: "Non-Kopi", description: "Alpukat diblend dengan susu segar", price: 22000 },
      { name: "Matcha Latte", category: "Non-Kopi", description: "Matcha premium dengan susu segar", price: 23000 },
      { name: "Oatside Matcha Latte", category: "Non-Kopi", description: "Matcha latte dengan susu oat Oatside", price: 23000 },
      { name: "Milo Dinosaurus", category: "Non-Kopi", description: "Es Milo dengan taburan Milo melimpah", price: 19500 },
      { name: "Banana Choco", category: "Non-Kopi", description: "Susu pisang cokelat yang manis creamy", price: 23000 },
      { name: "Oreo Shake", category: "Non-Kopi", description: "Milkshake Oreo diblend creamy", price: 22000 },
      { name: "Milk Oreo Crumble", category: "Non-Kopi", description: "Susu dengan remah Oreo crunchy", price: 24500 },
      { name: "Butterscotch Sea Salt Crumble", category: "Non-Kopi", description: "Susu butterscotch sea salt dengan crumble biskuit", price: 21000 },
      { name: "OG Aren Milky Speculoos", category: "Non-Kopi", description: "Susu gula aren dengan remah speculoos", price: 22000 },
      { name: "Susu Grass Jelly", category: "Non-Kopi", description: "Susu segar dengan cincau hitam", price: 20500 },
      { name: "Lemon Black Tea", category: "Teh & Segar", description: "Teh hitam dengan perasan lemon segar", price: 16000 },
      { name: "Fresh Lemonade", category: "Teh & Segar", description: "Lemonade segar pelepas dahaga", price: 17000 },
      { name: "Raspberry Hibiscus", category: "Teh & Segar", description: "Teh hibiscus dengan raspberry asam segar", price: 18500 },
      { name: "OG Thai Tea", category: "Teh & Segar", description: "Thai tea original creamy", price: 18500 },
      { name: "Thai Tea Loaded", category: "Teh & Segar", description: "Thai tea dengan topping melimpah", price: 25500 },
      { name: "Seliter Kenangan — Kopi Kenangan Mantan", category: "1 Liter", description: "Kopi susu gula aren kemasan 1 liter", price: 85000 },
      { name: "Seliter Kenangan — Kopi Susu Black Aren", category: "1 Liter", description: "Kopi susu black aren kemasan 1 liter", price: 89000 },
      { name: "Seliter Kenangan — Caramel Macchiato", category: "1 Liter", description: "Caramel macchiato kemasan 1 liter", price: 93000 },
      { name: "Seliter Kenangan — Americano", category: "1 Liter", description: "Americano kemasan 1 liter", price: 68000 },
      { name: "Seliter Kenangan — Latte", category: "1 Liter", description: "Latte kemasan 1 liter", price: 84500 },
      { name: "Seliter Kenangan — Thai Tea", category: "1 Liter", description: "Thai tea kemasan 1 liter", price: 76500 },
      { name: "Roti Coklat Klasik", category: "Roti & Kue", description: "Roti cokelat klasik Cerita Roti, selembut awan", price: 10000 },
      { name: "Roti Srikaya", category: "Roti & Kue", description: "Roti lembut isi selai srikaya", price: 14500 },
      { name: "Roti Keju Manis", category: "Roti & Kue", description: "Roti lembut dengan taburan keju manis", price: 13500 },
      { name: "Butter Croissant", category: "Roti & Kue", description: "Croissant renyah beraroma butter", price: 14500 },
      { name: "Chocolate Croissant", category: "Roti & Kue", description: "Croissant renyah isi cokelat", price: 18000 },
      { name: "Chocolate Donut", category: "Roti & Kue", description: "Donat lembut lapis cokelat", price: 12500 },
      { name: "Sugar Donut", category: "Roti & Kue", description: "Donat lembut tabur gula halus", price: 10000 },
      { name: "Donut Almond", category: "Roti & Kue", description: "Donat dengan taburan almond panggang", price: 14500 },
      { name: "Salt Bread Original", category: "Roti & Kue", description: "Roti garam gurih renyah di luar, lembut di dalam", price: 12500 },
      { name: "Salt Bread Choco Butter", category: "Roti & Kue", description: "Salt bread dengan cokelat butter", price: 12500 },
      { name: "Vanilla Choux Puff", category: "Roti & Kue", description: "Kue sus isi krim vanilla", price: 13500 },
      { name: "Chocolate Choux Puff", category: "Roti & Kue", description: "Kue sus isi krim cokelat", price: 13500 },
      { name: "Strawberry Choux Puff", category: "Roti & Kue", description: "Kue sus isi krim stroberi", price: 13500 },
      { name: "Sweet Honey Soft Baked Cookie", category: "Roti & Kue", description: "Cookie lembut rasa madu manis", price: 18000 },
      { name: "Bananachoco Soft Baked Cookie", category: "Roti & Kue", description: "Cookie lembut pisang cokelat", price: 18500 },
      { name: "Oatmeal Raisin Soft Baked Cookie", category: "Roti & Kue", description: "Cookie oatmeal dengan kismis", price: 18500 },
      { name: "Choco Chip Cookies", category: "Roti & Kue", description: "Cookie klasik dengan choco chip", price: 13500 },
      { name: "Friend Chip Cookie", category: "Roti & Kue", description: "Cookie choco chip ukuran berbagi", price: 16000 },
      { name: "Adam Ayam Toast", category: "Roti & Kue", description: "Roti panggang isi ayam gurih", price: 21000 },
      { name: "Wahyu Sapi Toast", category: "Roti & Kue", description: "Roti panggang isi daging sapi", price: 21000 },
      { name: "Bambang Choco Cheese Toast", category: "Roti & Kue", description: "Roti panggang cokelat keju", price: 18500 },
      { name: "Sandwich Smoked Beef and Cheese", category: "Roti & Kue", description: "Sandwich daging asap dan keju", price: 21000 },
      { name: "Beef & Cheese Jalapeño Bagel", category: "Roti & Kue", description: "Bagel isi daging sapi, keju, dan jalapeño", price: 20500 },
      { name: "Triple Cheese Bagel", category: "Roti & Kue", description: "Bagel dengan tiga jenis keju", price: 18500 },
      { name: "Double Choco Bagel", category: "Roti & Kue", description: "Bagel cokelat ganda", price: 18500 },
      { name: "Strawberry Peanut Butter Panini", category: "Roti & Kue", description: "Panini selai kacang dan stroberi", price: 19500 },
      { name: "Choco Peanut Butter Panini", category: "Roti & Kue", description: "Panini selai kacang dan cokelat", price: 19500 },
      { name: "Classic Peanut Butter Panini", category: "Roti & Kue", description: "Panini selai kacang klasik", price: 18000 },
      { name: "Thai Chicken Spaghetti", category: "Roti & Kue", description: "Spaghetti ayam bumbu Thai", price: 22000 },
    ],
  },
  {
    slug: "janji-jiwa",
    name: "Janji Jiwa",
    tagline: "Kopi dari hati untuk #TemanSejiwa",
    accentColor: "#0E6B5C",
    items: [
      { name: "Es Kopi Susu", category: "Kopi", description: "Espresso, susu segar, dan gula aren", price: 18000 },
      { name: "Es Kopi Hitam", category: "Kopi", description: "Espresso dan gula, disajikan dingin", price: 15000 },
      { name: "Americano", category: "Kopi", description: "Espresso dan air mineral", price: 15000 },
      { name: "Hazelnut Latte", category: "Kopi", description: "Espresso, susu segar, dan hazelnut", price: 23000 },
      { name: "Vanilla Latte", category: "Kopi", description: "Espresso, susu segar, dan vanilla", price: 23000 },
      { name: "Caramel Macchiato", category: "Kopi", description: "Espresso, susu, dan karamel", price: 23000 },
      { name: "Kopi Milo", category: "Kopi", description: "Espresso, susu segar, dan Milo", price: 22000 },
      { name: "Kopi Pokat", category: "Kopi", description: "Espresso, alpukat, dan es krim cokelat", price: 28000 },
      { name: "Kopi Hitam Manis", category: "Kopi", description: "Espresso dan gula, manis seimbang", price: 15000 },
      { name: "Kopi Dolce", category: "Kopi", description: "Espresso dan susu dolce manis", price: 20000 },
      { name: "Latte", category: "Kopi", description: "Espresso dan susu segar", price: 20000 },
      { name: "Kopi Pandan", category: "Kopi", description: "Espresso, susu segar, dan pandan", price: 22000 },
      { name: "Kopi Soklat", category: "Kopi", description: "Espresso, susu segar, dan cokelat", price: 22000 },
      { name: "Kopi Susu Arome", category: "Kopi", description: "Espresso, susu segar, dan sirup arome", price: 23000 },
      { name: "Caramel Latte", category: "Kopi", description: "Espresso, susu segar, dan karamel", price: 23000 },
      { name: "Caramel Creamy", category: "Kopi", description: "Espresso dengan saus karamel dan susu creamy", price: 23000 },
      { name: "Hazelnut Mocha", category: "Kopi", description: "Espresso, hazelnut, dan Milo", price: 23000 },
      { name: "Coco Creamy Latte", category: "Kopi", description: "Espresso dan susu dengan sirup kelapa", price: 23000 },
      { name: "Java Caramel with OREO", category: "Kopi", description: "Kopi karamel creamy dengan remah Oreo", price: 25000 },
      { name: "Kopi Milo Macchiato", category: "Kopi", description: "Espresso, susu, Milo, dan krim macchiato", price: 25000 },
      { name: "Es Koplo", category: "Kopi", description: "Espresso, soklat, dan teh hijau", price: 25000 },
      { name: "Soy Coffee Latte", category: "Kopi", description: "Espresso dan susu kedelai", price: 28000 },
      { name: "Cold Brew", category: "Cold Brew", description: "100% arabika, diseduh dingin", price: 23000 },
      { name: "Sweetened Cold Brew", category: "Cold Brew", description: "Cold brew arabika dengan gula", price: 23000 },
      { name: "Cold Brew Crème Macchiato", category: "Cold Brew", description: "Cold brew dengan vanilla dan krim macchiato", price: 25000 },
      { name: "Salted Caramel Macchiato", category: "Cold Brew", description: "Cold brew karamel dengan krim macchiato", price: 25000 },
      { name: "Soklat", category: "Non-Kopi", description: "Cokelat klasik Janji Jiwa", price: 18000 },
      { name: "Es Susu Matcha", category: "Non-Kopi", description: "Matcha dengan susu segar", price: 25000 },
      { name: "Hazelnut Choco", category: "Non-Kopi", description: "Cokelat dengan hazelnut", price: 20000 },
      { name: "Milo Macchiato", category: "Non-Kopi", description: "Milo dengan krim macchiato", price: 22000 },
      { name: "Susu Arome Regal", category: "Non-Kopi", description: "Susu segar, sirup arome, dan biskuit Regal", price: 22000 },
      { name: "Susu Cincau", category: "Non-Kopi", description: "Susu segar, gula aren, dan cincau", price: 22000 },
      { name: "Susu Kopi Jelly", category: "Non-Kopi", description: "Susu segar, gula aren, dan jeli kopi", price: 22000 },
      { name: "Caramelo", category: "Non-Kopi", description: "Milo dengan karamel", price: 23000 },
      { name: "Cookies n Cream with OREO", category: "Non-Kopi", description: "Cookies and cream klasik dengan Oreo", price: 25000 },
      { name: "Berry Caramel with OREO", category: "Non-Kopi", description: "Karamel creamy, mixed berries, dan remah Oreo", price: 25000 },
      { name: "Dirty Matcha Regal", category: "Non-Kopi", description: "Matcha, susu segar, butterscotch, dan Regal", price: 25000 },
      { name: "Sweet Hazelnut Matcha", category: "Non-Kopi", description: "Matcha, susu segar, hazelnut, dan vanilla", price: 25000 },
      { name: "Sugem", category: "Non-Kopi", description: "Susu, berry, dan karamel", price: 25000 },
      { name: "Soklat Berry", category: "Non-Kopi", description: "Susu segar, cokelat, dan berry", price: 28000 },
      { name: "Soya Pandan", category: "Non-Kopi", description: "Susu kedelai dan pandan", price: 28000 },
      { name: "Soy Matcha Latte", category: "Non-Kopi", description: "Susu kedelai dan matcha", price: 28000 },
      { name: "Earl Grey", category: "Teh", description: "Teh earl grey manis", price: 18000 },
      { name: "Teh Cincau Pandan", category: "Teh", description: "Teh, pandan, dan cincau", price: 20000 },
      { name: "Teh Dolce", category: "Teh", description: "Teh dan susu dolce manis", price: 20000 },
      { name: "Brown Sugar Milk Tea With Cincau", category: "Teh", description: "Milk tea brown sugar dengan cincau", price: 23000 },
      { name: "Brown Sugar Milk Tea With Coffee Jelly", category: "Teh", description: "Milk tea brown sugar dengan jeli kopi", price: 23000 },
      { name: "Brown Sugar Earl Grey Milk Tea", category: "Teh", description: "Brown sugar dan teh susu earl grey", price: 25000 },
      { name: "1 Liter Americano", category: "1 Liter", description: "Americano kemasan 1 liter #SatuJanji", price: 55000 },
      { name: "1 Liter Hitam Manis", category: "1 Liter", description: "Kopi hitam manis kemasan 1 liter #SatuJanji", price: 55000 },
      { name: "1 Liter Latte", category: "1 Liter", description: "Latte kemasan 1 liter #SatuJanji", price: 65000 },
      { name: "1 Liter Soklat", category: "1 Liter", description: "Soklat kemasan 1 liter #SatuJanji", price: 75000 },
      { name: "1 Liter Kopi Susu", category: "1 Liter", description: "Kopi susu kemasan 1 liter #SatuJanji", price: 89000 },
      { name: "1 Liter Kopi Milo", category: "1 Liter", description: "Kopi Milo kemasan 1 liter #SatuJanji", price: 90000 },
      { name: "1 Liter Caramel Latte", category: "1 Liter", description: "Caramel latte kemasan 1 liter #SatuJanji", price: 95000 },
      { name: "1 Liter Vanilla Latte", category: "1 Liter", description: "Vanilla latte kemasan 1 liter #SatuJanji", price: 95000 },
      { name: "1 Liter Hazelnut Latte", category: "1 Liter", description: "Hazelnut latte kemasan 1 liter #SatuJanji", price: 95000 },
      { name: "1 Liter Kurma Tea Latte", category: "1 Liter", description: "Teh susu kurma kemasan 1 liter", price: 99000 },
      { name: "Egg and Cheese Toast", category: "Jiwa Toast", description: "Omelet dan keju dengan saus ala Jiwa Toast", price: 22000 },
      { name: "Egg Curry Mayo Toast", category: "Jiwa Toast", description: "Omelet, coleslaw, dan saus kari mayo Jepang", price: 22000 },
      { name: "Curry Tuna Toast", category: "Jiwa Toast", description: "Tuna, coleslaw, omelet, keju, dan saus kare", price: 28000 },
      { name: "Tuna Mayo Toast", category: "Jiwa Toast", description: "Tuna, coleslaw, omelet, keju, dan saus ala Jiwa Toast", price: 28000 },
      { name: "Crispy Chicken Toast", category: "Jiwa Toast", description: "Ayam crispy, coleslaw, omelet keju, dan saus BBQ", price: 32000 },
      { name: "Crispy Chicken Mentai Toast", category: "Jiwa Toast", description: "Ayam crispy, coleslaw, keju, dan saus mentai", price: 32000 },
      { name: "Chicken Katsu Curry Mayo Toast", category: "Jiwa Toast", description: "Ayam katsu, coleslaw, keju, dan saus kari mayo Jepang", price: 32000 },
      { name: "Spicy Bulgogi Toast", category: "Jiwa Toast", description: "Daging sapi, coleslaw, omelet, keju, dan saus bulgogi", price: 32000 },
      { name: "Smoked Beef and Cheese Toast", category: "Jiwa Toast", description: "Daging asap premium, coleslaw, omelet, dan keju", price: 32000 },
      { name: "Hamburg Curry Mayo Toast", category: "Jiwa Toast", description: "Daging sapi, coleslaw, keju, dan saus kari mayo Jepang", price: 32000 },
      { name: "Crunchy Choco Toast", category: "Jiwa Toast", description: "Roti panggang selai cokelat crunchy dan corn flakes", price: 32000 },
      { name: "Cheezy Crispy Chicken Mentai Toast", category: "Jiwa Toast", description: "Ayam crispy, coleslaw, omelet, saus mentai, dan saus keju", price: 35000 },
      { name: "Beef Truffle Mayo Toast", category: "Jiwa Toast", description: "Daging sapi, omelette, keju, garlic, dan saus truffle mayo", price: 35000 },
      { name: "Crunchy Choco Cheese Toast", category: "Jiwa Toast", description: "Roti panggang selai cokelat crunchy dan keju", price: 35000 },
      { name: "Double Cheese Hamburg Toast", category: "Jiwa Toast", description: "Daging sapi, coleslaw, omelet, keju, dan saus keju spesial", price: 35000 },
      { name: "Shrimp Tartar Mayo Toast", category: "Jiwa Toast", description: "Udang, keju, saus tartar, dan taburan parsley", price: 38000 },
      { name: "ChitaToast Truffle Chicken", category: "Jiwa Toast", description: "Ayam, omelette, keripik Chitato, dan saus truffle mayo", price: 38000 },
      { name: "ChitaToast Beef Bulgogi", category: "Jiwa Toast", description: "Kornet sapi, coleslaw, omelette, keripik Chitato, dan saus bulgogi", price: 38000 },
      { name: "Shrimp Truffle Aioli Toast", category: "Jiwa Toast", description: "Udang, keju, saus truffle bawang putih, dan parsley", price: 42000 },
      { name: "Tuna Lado Mudo Toast", category: "Jiwa Toast", description: "Tuna dengan sambal ijo khas Jiwa Toast", price: 50000 },
      { name: "Beef Rendang Toast", category: "Jiwa Toast", description: "Daging sapi dengan bumbu rendang spesial", price: 50000 },
      { name: "Keripik Oebi Pedas", category: "Camilan", description: "Keripik ubi kayu pedas yang bikin nagih, 100% vegan-friendly", price: 18000 },
    ],
  },
  {
    slug: "fore-coffee",
    name: "Fore Coffee",
    tagline: "Kopi premium dari biji pilihan Indonesia",
    accentColor: "#1E7A46",
    items: [
      { name: "Iced Aren Latte", category: "Fore Signature", description: "Gula aren alami berpadu espresso premium — menu terlaris Fore", price: 31000 },
      { name: "Iced Butterscotch Sea Salt Latte", category: "Fore Signature", description: "Butterscotch dan house blend dengan topping krim sea salt", price: 35000 },
      { name: "Iced Kopi Dari Tani", category: "Fore Signature", description: "Kopi Indonesia yang kuat dengan gula aren khas Nusantara", price: 27000 },
      { name: "Iced Buttercream Latte", category: "Fore Signature", description: "Buttercream coffee di atas kopi susu karamel", price: 33000 },
      { name: "Iced Pandan Latte", category: "Fore Signature", description: "Latte dengan ekstrak pandan alami", price: 31000 },
      { name: "Pandan Cloud Macchiato", category: "Fore Signature", description: "Kopi susu dengan lapisan krim pandan dan taburan gula aren", price: 33000 },
      { name: "Coconut Crunch Latte", category: "Fore Signature", description: "Kopi susu gula aren dan kelapa dengan topping coconut flakes", price: 33000 },
      { name: "Granola Almondmilk Cocoa", category: "Fore Signature", description: "Cokelat susu almond dengan renyahnya choco granola", price: 36000 },
      { name: "Iced Bumi Latte", category: "Coffee", description: "Saus karamel dan butterscotch dengan kopi autentik Indonesia", price: 27000 },
      { name: "Crunchy Cereal Latte", category: "Coffee", description: "Kopi susu sereal manis gurih dengan taburan cornflakes renyah", price: 31000 },
      { name: "Salted Spanish Latte", category: "Coffee", description: "Kopi susu khas Spanyol, manis lembut dan gurih seimbang", price: 27000 },
      { name: "Malty Latte", category: "Coffee", description: "Latte dengan cita rasa malt susu panggang yang creamy", price: 27000 },
      { name: "Café Latte", category: "Coffee", description: "Paduan seimbang espresso dan susu segar", price: 29000 },
      { name: "Cappuccino", category: "Coffee", description: "Espresso dan susu segar dengan lapisan busa tebal", price: 29000 },
      { name: "Dirty Matchapresso", category: "Coffee", description: "Lapisan matcha pekat bertemu espresso bold", price: 31000 },
      { name: "Double Iced Shaken Latte", category: "Coffee", description: "Dua shot espresso dikocok dingin bersama susu dan krim", price: 33000 },
      { name: "Buttercream Tiramisu Latte", category: "Coffee", description: "Kopi susu praline dengan mahkota buttercream tiramisu", price: 34000 },
      { name: "Caramel Praline Macchiato", category: "Coffee", description: "Latte dengan sirup praline kacang dan saus karamel", price: 34000 },
      { name: "Nutty Oat Latte", category: "Coffee", description: "Espresso dengan susu oat dan sirup hazelnut gurih", price: 39000 },
      { name: "Espresso", category: "Coffee", description: "Sari pati biji kopi arabika murni", price: 21000 },
      { name: "Iced Americano", category: "Americano Series", description: "Satu shot espresso dengan segelas air, seimbang dan bold", price: 23000 },
      { name: "Manuka Americano", category: "Americano Series", description: "Americano dengan madu Manuka, energy booster alami", price: 29000 },
      { name: "Triple Peach Americano", category: "Americano Series", description: "Americano dengan tiga jenis buah persik dan elderflower", price: 29000 },
      { name: "Berry Manuka Americano", category: "Americano Series", description: "Stroberi manis asam, madu Manuka, dan espresso", price: 31000 },
      { name: "Sunrise Mont-Black", category: "Americano Series", description: "Espresso Americano dengan sari jeruk segar dan lapisan krim", price: 29000 },
      { name: "Starrycano", category: "Americano Series", description: "Americano bold dengan sari belimbing dan apel manis", price: 29000 },
      { name: "Aceh Gayo", category: "Coffee of The Day", description: "Single origin Gayo: cokelat hitam, rempah, dan butterscotch", price: 24000 },
      { name: "Toraja Sapan", category: "Coffee of The Day", description: "Single origin Toraja: citrus segar, molases, dan rempah", price: 24000 },
      { name: "Bali Kintamani", category: "Coffee of The Day", description: "Single origin Kintamani dengan keasaman jeruk segar", price: 24000 },
      { name: "Classic Milo", category: "Non-Coffee", description: "Minuman malt cokelat nostalgia yang kental dan creamy", price: 25000 },
      { name: "Dark Chocolate", category: "Non-Coffee", description: "Dibuat dari 100% kakao cokelat hitam murni", price: 34000 },
      { name: "Matcha Green Tea", category: "Non-Coffee", description: "Bubuk teh hijau Jepang pilihan dengan susu segar", price: 34000 },
      { name: "Matcha Butter Salt Cream", category: "Non-Coffee", description: "Matcha dengan krim mentega garam gurih di atasnya", price: 31000 },
      { name: "Almond Choco", category: "Non-Coffee", description: "Kakao premium dengan gurihnya susu almond", price: 39000 },
      { name: "Choco Cookie Shake", category: "Fore Junior", description: "Cokelat manis dengan kocokan susu dan biskuit", price: 29000 },
      { name: "Butterscotch Milk Crumble", category: "Fore Junior", description: "Susu butterscotch bertabur remah biskuit karamel", price: 29000 },
      { name: "Vanilla O' Crumbs", category: "Fore Junior", description: "Susu vanila dan remahan biskuit cokelat hitam", price: 29000 },
      { name: "Choco Caramel Cloud", category: "Fore Junior", description: "Cokelat lembut berselimut krim karamel", price: 29000 },
      { name: "Caramel Praline Coffee Ice Blended", category: "Ice Blended", description: "Blended kopi dingin dengan saus karamel dan praline", price: 34000 },
      { name: "Matcha Ice Blended", category: "Ice Blended", description: "Frappe matcha lembut dengan tekstur es halus", price: 34000 },
      { name: "Strawberry Ice Blended", category: "Ice Blended", description: "Susu dingin dengan sari stroberi manis asam", price: 34000 },
      { name: "Chocolate Ice Blended", category: "Ice Blended", description: "Cokelat pekat diblender lembut bersama susu", price: 37000 },
      { name: "Coco Peach Fusion", category: "Refresher", description: "Peach, leci, jeruk citrus, dan air kelapa segar", price: 29000 },
      { name: "Hibiscus Lychee Peach Yakult", category: "Refresher", description: "Teh hibiscus, peach, dan Yakult menyegarkan", price: 29000 },
      { name: "Sunny Citrus Jasmine", category: "Refresher", description: "Teh melati dengan ekstrak jeruk tropis dan madu Manuka", price: 31000 },
      { name: "Golden Sweet Kurma", category: "Refresher", description: "Jujube (kurma Korea), ubi, dan salted caramel", price: 24000 },
      { name: "English Breakfast", category: "Tea", description: "Teh hitam klasik beraroma pekat dan harum", price: 29000 },
      { name: "Green Tea Jasmine", category: "Tea", description: "Teh hijau sejuk dengan aroma melati", price: 29000 },
      { name: "Pure Chamomile", category: "Tea", description: "Seduhan bunga kamomil bebas kafein dengan sentuhan madu", price: 29000 },
      { name: "Green Tea Mint", category: "Tea", description: "Teh hijau dengan sensasi dingin daun mint", price: 29000 },
      { name: "Aren Latte 1L", category: "FOREveryone 1L", description: "Aren latte kemasan botol 1 liter", price: 90000 },
      { name: "Kopi Dari Tani 1L", category: "FOREveryone 1L", description: "Kopi Dari Tani kemasan botol 1 liter", price: 89000 },
      { name: "Bumi Latte 1L", category: "FOREveryone 1L", description: "Bumi Latte kemasan botol 1 liter", price: 89000 },
      { name: "Coco Peach Fusion 1L", category: "FOREveryone 1L", description: "Coco Peach Fusion kemasan botol 1 liter", price: 89000 },
      { name: "Salted Spanish Latte 1L", category: "FOREveryone 1L", description: "Salted Spanish Latte kemasan botol 1 liter", price: 90000 },
      { name: "Pandan Latte 1L", category: "FOREveryone 1L", description: "Pandan Latte kemasan botol 1 liter", price: 99000 },
      { name: "Café Latte 1L", category: "FOREveryone 1L", description: "Café Latte kemasan botol 1 liter", price: 99000 },
      { name: "Dark Chocolate 1L", category: "FOREveryone 1L", description: "Dark Chocolate kemasan botol 1 liter", price: 109000 },
      { name: "Matcha Green Tea 1L", category: "FOREveryone 1L", description: "Matcha Green Tea kemasan botol 1 liter", price: 109000 },
      { name: "Caramel Praline Macchiato 1L", category: "FOREveryone 1L", description: "Caramel Praline Macchiato kemasan botol 1 liter", price: 109000 },
      { name: "Crunchy Cereal Latte 1L", category: "FOREveryone 1L", description: "Crunchy Cereal Latte kemasan botol 1 liter", price: 109000 },
      { name: "Butterscotch Sea Salt Latte 1L", category: "FOREveryone 1L", description: "Butterscotch Sea Salt Latte kemasan botol 1 liter", price: 129000 },
      { name: "Nutty Oat Latte 1L", category: "FOREveryone 1L", description: "Nutty Oat Latte kemasan botol 1 liter", price: 139000 },
      { name: "Almond Choco 1L", category: "FOREveryone 1L", description: "Almond Choco kemasan botol 1 liter", price: 139000 },
      { name: "Butter Croissant", category: "Fore Deli", description: "Croissant renyah berlapis aroma butter Prancis", price: 24000 },
      { name: "Banana Chocolate Cake", category: "Fore Deli", description: "Bolu lembut pisang dan cokelat", price: 27000 },
      { name: "Cempedak Cake", category: "Fore Deli", description: "Bolu wangi dengan serpihan buah cempedak", price: 27000 },
      { name: "Roll Cake Cheese Pandan", category: "Fore Deli", description: "Bolu gulung pandan dengan krim vanila dan keju", price: 27000 },
      { name: "Roll Cake Peanut Butter & Jam", category: "Fore Deli", description: "Bolu gulung selai kacang dan stroberi", price: 27000 },
      { name: "Roll Cake Mocha", category: "Fore Deli", description: "Bolu gulung moka dengan taburan meses cokelat", price: 27000 },
      { name: "Pain au Chocolat", category: "Fore Deli", description: "Pastry lipat renyah berisi batangan cokelat", price: 29000 },
      { name: "Kouign-Amann", category: "Fore Deli", description: "Pastry bundar berlapis karamel gula dan kayu manis", price: 29000 },
      { name: "Klapertart Croissant", category: "Fore Deli", description: "Croissant dengan isian klapertart kelapa muda", price: 33000 },
      { name: "Pain au Tiramisu", category: "Fore Deli", description: "Pastry isi pasta almond tiramisu dan remah kakao", price: 36000 },
      { name: "Cakalang Quiche", category: "Fore Deli", description: "Pai gurih khas Manado isi cakalang asap, telur, krim, dan keju", price: 36000 },
      { name: "Beef & Omelette Toast", category: "Fore Deli", description: "English muffin dengan daging asap, telur dadar, dan keju leleh", price: 36000 },
      { name: "Blueberry Cheese Muffin", category: "Fore Deli", description: "Muffin vanila berisi selai keju blueberry", price: 36000 },
      { name: "Choco Melt Muffin", category: "Fore Deli", description: "Muffin cokelat berisi lelehan cokelat dan choco chips", price: 36000 },
      { name: "Triple Cheese Danish", category: "Fore Deli", description: "Danish renyah dengan krim keju tiga rasa", price: 36000 },
      { name: "Almond Croissant", category: "Fore Deli", description: "Croissant dengan irisan almond panggang dan gula halus", price: 36000 },
      { name: "Beef Mentai Sandwich", category: "Fore Deli", description: "Sandwich daging sapi dengan saus mentai dan cheddar merah", price: 39000 },
      { name: "Cheesy Tuna Sandwich", category: "Fore Deli", description: "Roti wijen hitam isi tuna mayo, mozzarella, dan sayuran", price: 39000 },
      { name: "Chicken Teriyaki Sandwich", category: "Fore Deli", description: "Sandwich ayam teriyaki manis gurih dan mayones", price: 39000 },
      { name: "Smoked Beef & Cheese Sandwich", category: "Fore Deli", description: "Focaccia herba isi daging asap, mozzarella, dan mayones", price: 39000 },
      { name: "Mushroom Truffle Sandwich", category: "Fore Deli", description: "Tumisan jamur dengan saus minyak truffle aromatik", price: 42000 },
    ],
  },
];

// Outlet seed per brand. Cakupan kota mengikuti jejak nasional yang
// diterbitkan ketiga brand (Kopi Kenangan 1.289 gerai di 141+ kota,
// Janji Jiwa 900+ outlet di 100+ kota, Fore 360+
// gerai di 50+ kota — lihat DATA-PLAN.md): semua ibu kota provinsi dan
// kota besar tempat ketiga brand beroperasi, tanpa memprioritaskan kota
// tertentu. Enam outlet Surabaya pertama adalah outlet contoh asli dari
// permintaan pemilik; sisanya adalah lokasi perwakilan per kota (mal /
// stasiun / kawasan yang menjadi lokasi gerai brand-brand ini) yang
// dimiliki dan dikelola admin dari panel admin — admin bisa
// menambah/mengubah/menghapus outlet kapan pun. Jam operasional awal
// mengikuti pola jam terbit resmi brand (direktori store Fore Coffee:
// gerai mandiri 07.00–22.00, gerai di mal 10.00–22.00, stasiun
// 06.00–23.00); status buka/tutup dihitung live dari jam ini.
// priceAdjustPercent = penyesuaian harga menyeluruh outlet itu (stasiun
// & mal premium di kota besar lebih mahal); bisa diubah admin per outlet.
type SeedOutlet = {
  name: string;
  city: string;
  openTime: string;
  closeTime: string;
  priceAdjustPercent: number;
};

function mallOutlet(name: string, city: string, pct: number): SeedOutlet {
  return { name, city, openTime: "10:00", closeTime: "22:00", priceAdjustPercent: pct };
}
function standaloneOutlet(
  name: string,
  city: string,
  pct = 0,
  closeTime = "22:00",
): SeedOutlet {
  return { name, city, openTime: "07:00", closeTime, priceAdjustPercent: pct };
}
function stationOutlet(name: string, city: string, pct: number): SeedOutlet {
  return { name, city, openTime: "06:00", closeTime: "23:00", priceAdjustPercent: pct };
}

// Enam outlet Surabaya asli (nama dari permintaan pemilik).
const SURABAYA_OUTLETS: SeedOutlet[] = [
  { name: "Ruko Ambengan", city: "Surabaya", openTime: "07:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Stasiun Gubeng", city: "Surabaya", openTime: "06:00", closeTime: "23:00", priceAdjustPercent: 0 },
  { name: "Tunjungan Plaza 1", city: "Surabaya", openTime: "10:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Royal Plaza", city: "Surabaya", openTime: "10:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Pakuwon City Mall", city: "Surabaya", openTime: "10:00", closeTime: "22:00", priceAdjustPercent: 0 },
  { name: "Siwalankerto", city: "Surabaya", openTime: "07:00", closeTime: "21:00", priceAdjustPercent: 0 },
];

// Outlet nasional di luar Surabaya (mal/stasiun/kawasan bernama di kota
// besar). Kopi Kenangan dan Janji Jiwa memakai daftar ini plus
// daftar kota tambahan masing-masing di bawah; Fore hanya memakai kota
// dalam FORE_CITIES plus daftar kota tambahannya sendiri.
const NATIONAL_OUTLETS: Array<SeedOutlet & { fore?: boolean }> = [
  // Jabodetabek
  mallOutlet("Grand Indonesia", "Jakarta", 10),
  mallOutlet("Kota Kasablanka", "Jakarta", 10),
  mallOutlet("Gandaria City", "Jakarta", 10),
  mallOutlet("Pondok Indah Mall", "Jakarta", 10),
  stationOutlet("Stasiun Gambir", "Jakarta", 15),
  mallOutlet("Mall Artha Gading", "Jakarta", 5),
  mallOutlet("Central Park", "Jakarta", 10),
  mallOutlet("Summarecon Mall Serpong", "Tangerang", 10),
  mallOutlet("AEON Mall BSD City", "Tangerang", 10),
  mallOutlet("Summarecon Mall Bekasi", "Bekasi", 5),
  mallOutlet("Botani Square", "Bogor", 5),
  mallOutlet("Margo City", "Depok", 5),
  // Jawa Barat & Banten di luar Jabodetabek
  mallOutlet("Paris Van Java", "Bandung", 10),
  mallOutlet("Trans Studio Mall Bandung", "Bandung", 5),
  mallOutlet("Cihampelas Walk", "Bandung", 5),
  mallOutlet("Cirebon Super Block", "Cirebon", 0),
  // Jawa Tengah & Yogyakarta
  mallOutlet("Paragon City Mall", "Semarang", 5),
  mallOutlet("DP Mall", "Semarang", 5),
  mallOutlet("Ambarrukmo Plaza", "Yogyakarta", 5),
  standaloneOutlet("Jalan Malioboro", "Yogyakarta"),
  mallOutlet("Solo Paragon Mall", "Surakarta", 5),
  mallOutlet("Rita Supermall", "Purwokerto", 0),
  mallOutlet("Rita Supermall Tegal", "Tegal", 0),
  // Jawa Timur di luar Surabaya
  mallOutlet("Grand City", "Surabaya", 5),
  mallOutlet("Ciputra World", "Surabaya", 10),
  mallOutlet("Mal Olympic Garden", "Malang", 5),
  mallOutlet("Kediri Town Square", "Kediri", 0),
  mallOutlet("Sun City Mall", "Madiun", 0),
  mallOutlet("Lippo Plaza Jember", "Jember", 0),
  standaloneOutlet("Banyuwangi Kota", "Banyuwangi", 0, "21:00"),
  // Sumatera
  mallOutlet("Sun Plaza", "Medan", 10),
  mallOutlet("DeliPark", "Medan", 10),
  mallOutlet("Palembang Square", "Palembang", 5),
  mallOutlet("Palembang Icon", "Palembang", 5),
  mallOutlet("Mall SKA", "Pekanbaru", 5),
  mallOutlet("Grand Batam Mall", "Batam", 5),
  mallOutlet("Transmart Padang", "Padang", 0),
  mallOutlet("Mall Boemi Kedaton", "Bandar Lampung", 5),
  mallOutlet("Jambi Town Square", "Jambi", 0),
  mallOutlet("Bencoolen Mall", "Bengkulu", 0),
  standaloneOutlet("Kota Banda Aceh", "Banda Aceh"),
  mallOutlet("Transmart Pangkal Pinang", "Pangkal Pinang", 0),
  mallOutlet("Tanjung Pinang City Center", "Tanjung Pinang", 0),
  // Kalimantan
  mallOutlet("Duta Mall", "Banjarmasin", 5),
  mallOutlet("Ayani Megamall", "Pontianak", 5),
  mallOutlet("eWalk Balikpapan Superblock", "Balikpapan", 5),
  mallOutlet("Big Mall", "Samarinda", 5),
  mallOutlet("Palma", "Palangkaraya", 0),
  // Sulawesi
  mallOutlet("Trans Studio Mall Makassar", "Makassar", 10),
  mallOutlet("Nipah Park", "Makassar", 5),
  mallOutlet("Manado Town Square", "Manado", 5),
  mallOutlet("Lippo Plaza Kendari", "Kendari", 0),
  mallOutlet("Palu Grand Mall", "Palu", 0),
  standaloneOutlet("Kota Gorontalo", "Gorontalo"),
  // Bali & Nusa Tenggara
  mallOutlet("Level 21 Mall", "Denpasar", 5),
  mallOutlet("Beachwalk", "Badung", 10),
  mallOutlet("Lombok Epicentrum Mall", "Mataram", 0),
  mallOutlet("Lippo Plaza Kupang", "Kupang", 0),
  // Maluku & Papua
  mallOutlet("Maluku City Mall", "Ambon", 0),
  mallOutlet("Mal Jayapura", "Jayapura", 0),
  standaloneOutlet("Kota Sorong", "Sorong"),
];

// Jejak kota ASLI tiap brand berbeda-beda, jadi daftar kota tidak lagi
// disamakan antar brand (perbaikan 2026-12-07 atas permintaan pemilik:
// "daftar kota tiap brand berbeda sesuai kenyataannya"):
// - Kopi Kenangan: daftar outletnya kini memakai SELURUH direktori
//   resmi brand (kenanganglobal.com/id/outlets): 1.393 outlet di 171
//   kota/kabupaten (lihat KK_OFFICIAL_OUTLETS di bawah), ditambah daftar
//   kota tambahan lama di bawah sebagai cadangan untuk kota yang belum
//   ada di direktori.
// - Janji Jiwa: 900+ outlet di 100+ kota (Jiwa Group) — 109 kota.
// - Fore Coffee: 360+ gerai di 50+ kota, paling terpusat di kota besar
//   — 59 kota.
// Kota di luar daftar mal nasional di atas diwakili satu outlet mandiri
// per kota ("Kota <nama kota>", jam 07.00–22.00, sebagian 07.00–21.00
// mengikuti pola gerai mandiri brand). Semua outlet ini dimiliki admin:
// bisa ditambah/diubah/dihapus dari panel admin.
const KK_EXTRA_CITIES = [
  // Jawa Barat & Banten
  "Cimahi", "Tasikmalaya", "Garut", "Sukabumi", "Cianjur", "Karawang",
  "Purwakarta", "Subang", "Indramayu", "Majalengka", "Kuningan",
  "Sumedang", "Banjar", "Serang", "Cilegon", "Tangerang Selatan",
  "Cikarang",
  // Jawa Tengah & DIY
  "Salatiga", "Magelang", "Pekalongan", "Cilacap", "Kebumen", "Kudus",
  "Jepara", "Pati", "Demak", "Kendal", "Klaten", "Wonosobo",
  "Temanggung", "Sragen", "Boyolali", "Sukoharjo", "Karanganyar",
  "Blora", "Brebes", "Pemalang", "Batang", "Bantul", "Sleman",
  // Jawa Timur
  "Mojokerto", "Pasuruan", "Probolinggo", "Sidoarjo", "Gresik",
  "Lamongan", "Tuban", "Bojonegoro", "Nganjuk", "Tulungagung",
  "Blitar", "Jombang", "Situbondo", "Lumajang", "Bondowoso",
  "Bangkalan", "Pamekasan", "Sumenep", "Batu", "Ngawi", "Magetan",
  "Ponorogo",
  // Sumatera
  "Lhokseumawe", "Langsa", "Binjai", "Pematangsiantar", "Tebing Tinggi",
  "Tanjungbalai", "Sibolga", "Padangsidimpuan", "Bukittinggi",
  "Payakumbuh", "Solok", "Pariaman", "Dumai", "Lubuklinggau",
  "Prabumulih", "Pagar Alam", "Metro", "Baturaja",
  // Kalimantan
  "Singkawang", "Banjarbaru", "Bontang", "Tarakan", "Sampit",
  "Pangkalan Bun", "Ketapang",
  // Sulawesi
  "Parepare", "Palopo", "Bitung", "Tomohon", "Kotamobagu", "Baubau",
  "Mamuju",
  // Bali & Nusa Tenggara
  "Gianyar", "Tabanan", "Buleleng", "Bima",
  // Maluku & Papua
  "Ternate", "Manokwari", "Merauke", "Timika",
];

const JJ_EXTRA_CITIES = [
  "Cimahi", "Tasikmalaya", "Garut", "Sukabumi", "Cianjur", "Karawang",
  "Purwakarta", "Subang", "Indramayu", "Serang", "Cilegon",
  "Tangerang Selatan", "Cikarang", "Salatiga", "Magelang", "Pekalongan",
  "Cilacap", "Kebumen", "Kudus", "Jepara", "Pati", "Kendal", "Klaten",
  "Sleman", "Bantul", "Mojokerto", "Pasuruan", "Probolinggo", "Sidoarjo",
  "Gresik", "Lamongan", "Tuban", "Bojonegoro", "Tulungagung", "Blitar",
  "Jombang", "Batu", "Ngawi", "Binjai", "Pematangsiantar",
  "Tebing Tinggi", "Bukittinggi", "Payakumbuh", "Dumai", "Lubuklinggau",
  "Prabumulih", "Metro", "Baturaja", "Singkawang", "Banjarbaru",
  "Bontang", "Tarakan", "Sampit", "Parepare", "Palopo", "Bitung",
  "Tomohon", "Baubau", "Gianyar", "Tabanan", "Buleleng", "Bima",
  "Ternate",
];


// Kota tambahan Fore di daftar lama (satu outlet mandiri per kota) —
// hanya dipakai untuk menghitung nama outlet seed lama yang harus
// dibersihkan; daftar resmi Fore sekarang datang dari direktori brand.
const FORE_EXTRA_CITIES = [
  "Tangerang Selatan", "Cimahi", "Serang", "Karawang", "Tasikmalaya",
  "Sukabumi", "Sidoarjo", "Gresik", "Magelang", "Kudus", "Binjai",
  "Bontang", "Parepare", "Gianyar", "Buleleng", "Banjarbaru",
  "Singkawang", "Sleman", "Mojokerto", "Pasuruan", "Ternate",
];

// SEMUA outlet Kopi Kenangan dari direktori resmi brand
// (https://kenanganglobal.com/id/outlets, ditarik penuh 2026-12-07):
// halaman itu merender seluruh direktori sebagai payload data tertanam,
// jadi ke-1.393 outlet (171 kota/kabupaten) berhasil disalin persis —
// nama, kota, dan jam operasional resmi per outlet — ke
// kkOfficialOutlets.ts. Daftar ini khusus Kopi Kenangan dan didahulukan
// sebelum daftar Surabaya/nasional/kota tambahan di bawah: nama outlet
// yang sama (mis. "Kota Kasablanka") tidak dibuat dua kali, jadi data
// resmi direktori yang dipakai. Baris 24 outlet parafrase dari bacaan
// tampilan pertama direktori (versi seed sebelumnya) digantikan daftar
// lengkap ini; baris lama yang sudah terlanjur ada di database produksi
// tidak dihapus seed dan tetap milik admin.
const KK_OFFICIAL_OUTLETS: SeedOutlet[] = KK_OFFICIAL_OUTLET_ROWS.map(
  ([name, city, openTime, closeTime]) => ({
    name,
    city,
    openTime,
    closeTime,
    priceAdjustPercent: 0,
  }),
);

// Satu outlet mandiri perwakilan per kota tambahan. Setiap kota ketiga
// tutup lebih awal (21.00), mengikuti pola gerai mandiri di kota kecil.
function cityOutlets(cities: string[]): SeedOutlet[] {
  return cities.map((city, i) =>
    standaloneOutlet(`Kota ${city}`, city, 0, i % 3 === 2 ? "21:00" : "22:00"),
  );
}

// Daftar store Fore Coffee dari direktori resmi brand
// (fore.coffee/id/lokasi-store -> api.fore.coffee/store/all_with_token,
// ditarik penuh 2026-12-07): 413 store aktif di 88 kota dengan jam buka
// resmi per store — lihat foreOfficialOutlets.ts.
const FORE_OFFICIAL_OUTLETS: SeedOutlet[] = FORE_OFFICIAL_OUTLET_ROWS.map(
  ([name, city, openTime, closeTime]) => ({
    name,
    city,
    openTime,
    closeTime,
    priceAdjustPercent: 0,
  }),
);

// Daftar outlet Janji Jiwa dari daftar cabang terbit berkota
// (carikulinerindonesia.com/cabang/kopi-janji-jiwa, ditarik 2026-12-07):
// 880 outlet asli di 112 kota — lihat jjOutlets.ts. Jam memakai pola
// standar gerai Janji Jiwa karena sumbernya tidak menerbitkan jam.
const JJ_OFFICIAL_OUTLETS: SeedOutlet[] = JJ_OUTLET_ROWS.map(
  ([name, city]) => ({
    name,
    city,
    openTime: "07:00",
    closeTime: "22:00",
    priceAdjustPercent: 0,
  }),
);

// Perbaikan pemetaan kota->outlet (permintaan pemilik 2026-12-07): daftar
// outlet seed sekarang HANYA berisi outlet asli dari direktori/daftar
// resmi tiap brand — Kopi Kenangan dari direktori resmi brand, Fore dari
// direktori resmi brand, Janji Jiwa dari daftar cabang terbit berkota.
// Daftar lama yang dipakai bersama antar brand (SURABAYA_OUTLETS,
// NATIONAL_OUTLETS, dan outlet perwakilan "Kota <nama kota>") membuat
// outlet tampil di kota yang salah dan untuk brand yang tidak punya
// outlet itu; daftar lama tidak lagi diseed, dan barisnya yang sudah
// terlanjur ada di database dibersihkan oleh removeLegacySeedOutlets.
const SEED_OUTLETS_BY_BRAND: Record<string, SeedOutlet[]> = {
  "kopi-kenangan": [...KK_OFFICIAL_OUTLETS],
  "janji-jiwa": [...JJ_OFFICIAL_OUTLETS],
  "fore-coffee": [...FORE_OFFICIAL_OUTLETS],
};

// Nama-nama outlet seed lama (per brand) yang harus dibersihkan dari
// database: semua nama dari daftar bersama lama yang TIDAK ada di daftar
// resmi brand itu sekarang. Outlet yang dibuat sendiri oleh admin dengan
// nama di luar daftar lama tidak disentuh.
// Nama outlet Kopi Kenangan dari blok parafrase lama (24 outlet bacaan
// tampilan pertama direktori, sebelum direktori penuh ditarik): barisnya
// duplikat dari entri resmi direktori dengan nama/kota tidak resmi.
const KK_PARAPHRASE_LEGACY_NAMES = [
  "BP Meruya (Container)",
  "Citraland Mall",
  "Lippo Mall Puri @ The St. Moritz",
  "Mall Taman Anggrek",
  "NEO SOHO",
  "Pancoran China Town Poin",
  "SPBU 34-11609 Joglo (Container)",
  "SPBU 34-11708 Duri Kosambi",
  "SPBU 34.11711 Cendrawasih Cengkareng (Container)",
  "SPBU Jalan Panjang",
  "SPBU Pertamina 34.114.05 Palmerah Utara (Container)",
  "SPBU Pertamina 34.115.08 Panjang Kelapa Dua (Container)",
  "SPBU Pertamina 34.118.06 Satu Maret Taman Surya (Container)",
  "SPBU Pertamina COCO S Parman",
  "SPBU Pertamina Meruya Utara 34.116.12",
];

const LEGACY_OUTLET_NAMES_BY_BRAND: Record<string, string[]> = {
  "kopi-kenangan": [
    ...SURABAYA_OUTLETS.map((o) => o.name),
    ...NATIONAL_OUTLETS.map((o) => o.name),
    ...cityOutlets(KK_EXTRA_CITIES).map((o) => o.name),
    ...KK_PARAPHRASE_LEGACY_NAMES,
  ],
  "janji-jiwa": [
    ...SURABAYA_OUTLETS.map((o) => o.name),
    ...NATIONAL_OUTLETS.map((o) => o.name),
    ...cityOutlets(JJ_EXTRA_CITIES).map((o) => o.name),
  ],
  "fore-coffee": [
    ...SURABAYA_OUTLETS.map((o) => o.name),
    ...NATIONAL_OUTLETS.map((o) => o.name),
    ...cityOutlets(FORE_EXTRA_CITIES).map((o) => o.name),
  ],
};

// Menghapus outlet seed lama yang salah kota / bukan outlet asli brand
// dari database yang sudah berjalan. Riwayat pesanan dipertahankan:
// orders.outlet_id untuk outlet yang dihapus di-NULL-kan (baris pesanan
// menyimpan nama outlet sebagai teks). Mengembalikan jumlah terhapus.
async function removeLegacySeedOutlets(db: Db): Promise<number> {
  const brandRows = await db.select().from(schema.brands);
  let removed = 0;
  for (const brand of brandRows) {
    const legacy = LEGACY_OUTLET_NAMES_BY_BRAND[brand.slug];
    if (!legacy) continue;
    const keep = new Set(
      (SEED_OUTLETS_BY_BRAND[brand.slug] ?? []).map((o) => o.name),
    );
    const removeNames = [...new Set(legacy)].filter((n) => !keep.has(n));
    if (removeNames.length === 0) continue;
    const outletRows = await db
      .select({ id: schema.outlets.id, name: schema.outlets.name })
      .from(schema.outlets)
      .where(eq(schema.outlets.brandId, brand.id));
    const ids = outletRows
      .filter((o) => removeNames.includes(o.name))
      .map((o) => o.id);
    if (ids.length === 0) continue;
    await db
      .update(schema.orders)
      .set({ outletId: null })
      .where(inArray(schema.orders.outletId, ids));
    await db
      .delete(schema.itemOutletPrices)
      .where(inArray(schema.itemOutletPrices.outletId, ids));
    await db.delete(schema.outlets).where(inArray(schema.outlets.id, ids));
    removed += ids.length;
  }
  return removed;
}

// Koreksi kota outlet yang diketahui salah petakan di data sumber:
// "Kota Kisaran" (Janji Jiwa) tercatat di kota Palembang pada daftar
// cabang terbit, padahal Kisaran berada di Kabupaten Asahan, Sumatera
// Utara. Koreksi hanya diterapkan selama nilai kota tersimpan masih
// nilai yang salah — kota lain yang diatur admin sendiri tidak disentuh.
const OUTLET_CITY_CORRECTIONS: Array<{
  brandSlug: string;
  outletName: string;
  wrongCity: string;
  correctCity: string;
}> = [
  {
    brandSlug: "janji-jiwa",
    outletName: "Kota Kisaran",
    wrongCity: "Palembang",
    correctCity: "Kisaran",
  },
];

async function fixOutletCityMappings(db: Db): Promise<number> {
  let fixed = 0;
  for (const c of OUTLET_CITY_CORRECTIONS) {
    const brandRows = await db
      .select({ id: schema.brands.id })
      .from(schema.brands)
      .where(eq(schema.brands.slug, c.brandSlug));
    const brand = brandRows[0];
    if (!brand) continue;
    const updated = await db
      .update(schema.outlets)
      .set({ city: c.correctCity })
      .where(
        and(
          eq(schema.outlets.brandId, brand.id),
          eq(schema.outlets.name, c.outletName),
          eq(schema.outlets.city, c.wrongCity),
        ),
      )
      .returning({ id: schema.outlets.id });
    fixed += updated.length;
  }
  return fixed;
}

// Penegakan satu kali direktori resmi Kopi Kenangan (permintaan pemilik
// 2026-12-07): setelah pembersihan nama warisan di atas, katalog masih
// menyisakan 15 outlet parafrase non-resmi di data produksi, jadi jumlah
// outlet Kopi Kenangan harus tepat 1.393 sesuai direktori resmi brand
// (kenanganglobal.com/id/outlets). Fungsi ini menghapus SETIAP outlet
// Kopi Kenangan yang namanya tidak ada di direktori resmi — bukan hanya
// nama-nama warisan yang sudah dikenal — lalu menandai penegakan selesai
// di settings (kk_directory_enforced) supaya hanya berjalan satu kali:
// outlet yang ditambahkan admin sendiri sesudahnya tidak dihapus lagi.
// Riwayat pesanan dipertahankan seperti pembersihan warisan: outlet_id
// di-NULL-kan, baris pesanan menyimpan nama outlet sebagai teks.
async function enforceKopiKenanganDirectory(db: Db): Promise<number> {
  if ((await getSetting(db, "kk_directory_enforced")) === "1") return 0;
  const brandRows = await db
    .select({ id: schema.brands.id })
    .from(schema.brands)
    .where(eq(schema.brands.slug, "kopi-kenangan"));
  const brand = brandRows[0];
  let removed = 0;
  if (brand) {
    const officialNames = new Set(KK_OFFICIAL_OUTLET_ROWS.map((r) => r[0]));
    const outletRows = await db
      .select({ id: schema.outlets.id, name: schema.outlets.name })
      .from(schema.outlets)
      .where(eq(schema.outlets.brandId, brand.id));
    const ids = outletRows
      .filter((o) => !officialNames.has(o.name))
      .map((o) => o.id);
    if (ids.length > 0) {
      await db
        .update(schema.orders)
        .set({ outletId: null })
        .where(inArray(schema.orders.outletId, ids));
      await db
        .delete(schema.itemOutletPrices)
        .where(inArray(schema.itemOutletPrices.outletId, ids));
      await db.delete(schema.outlets).where(inArray(schema.outlets.id, ids));
      removed = ids.length;
    }
  }
  await setSetting(db, "kk_directory_enforced", "1");
  return removed;
}

// Mengisi foto menu dari foto resmi brand untuk menu Fore Coffee, Kopi
// Kenangan & Janji Jiwa yang belum punya foto: server mengunduh foto dari
// URL resmi (foreItemImages.ts / kkItemImages.ts / jjItemImages.ts) dan
// menyimpannya sebagai blob milik aplikasi. Menu yang sudah punya foto
// (termasuk hasil unggahan admin) tidak disentuh. Kegagalan unduh per
// menu tidak menggagalkan seed — menu itu tetap tampil dengan gambar
// brand.
async function seedItemImages(ctx: Ctx, db: Db): Promise<number> {
  const maps: Record<string, Record<string, string>> = {
    "kopi-kenangan": KK_ITEM_IMAGE_URLS,
    "fore-coffee": FORE_ITEM_IMAGE_URLS,
    "janji-jiwa": JJ_ITEM_IMAGE_URLS,
  };
  const brandRows = await db.select().from(schema.brands);
  let filled = 0;
  for (const brand of brandRows) {
    const map = maps[brand.slug];
    if (!map) continue;
    const itemRows = await db
      .select()
      .from(schema.menuItems)
      .where(eq(schema.menuItems.brandId, brand.id));
    const missing = itemRows.filter(
      (item) => !item.imageBlobKey && map[item.name],
    );
    // Unduh paralel per kelompok kecil supaya seed selesai jauh lebih
    // cepat daripada satu per satu.
    for (let start = 0; start < missing.length; start += 8) {
      const chunk = missing.slice(start, start + 8);
      const results = await Promise.all(
        chunk.map(async (item) => {
          const url = map[item.name];
          if (!url) return false;
          try {
            const res = await fetch(url);
            if (!res.ok) return false;
            const contentType = res.headers.get("content-type") ?? "";
            if (!contentType.startsWith("image/")) return false;
            const bytes = new Uint8Array(await res.arrayBuffer());
            if (bytes.length === 0 || bytes.length > 3_000_000) return false;
            const key = `menu-${brand.slug}-${item.id}`;
            await ctx.blobs.put(key, bytes, { contentType });
            await db
              .update(schema.menuItems)
              .set({ imageBlobKey: key })
              .where(eq(schema.menuItems.id, item.id));
            return true;
          } catch {
            // Foto gagal diunduh (jaringan/URL berubah): lewati menu ini.
            return false;
          }
        }),
      );
      filled += results.filter(Boolean).length;
    }
  }
  return filled;
}

// Variasi harga/stok awal per outlet supaya mengganti outlet langsung
// terasa bedanya di katalog. Enam outlet Surabaya asli memakai pola
// khususnya sendiri (stasiun & mal premium lebih mahal, beberapa menu
// tidak dijual / stoknya terbatas di outlet tertentu). Outlet nasional
// memakai pola jarang yang deterministik: penyesuaian harga menyeluruh
// outlet (priceAdjustPercent) membedakan harga antar kota, sebagian menu
// stoknya terlacak, dan sebagian kecil menu tidak dijual di sebagian
// outlet — jadi jumlah menu dan harga tetap berubah mengikuti outlet
// tanpa perlu ribuan baris penimpa. Semua nilai ini bisa diubah admin
// per outlet dari panel admin.
function seedOutletOverride(
  outlet: SeedOutlet,
  outletIndex: number,
  itemIndex: number,
  itemCount: number,
  basePrice: number,
): {
  originalPrice: number | null;
  salePrice: number | null;
  stock: number | null;
  isAvailable: boolean;
} {
  const none = {
    originalPrice: null,
    salePrice: null,
    stock: null,
    isAvailable: true,
  };
  if (
    outlet.city === "Surabaya" &&
    SURABAYA_OUTLETS.some((s) => s.name === outlet.name)
  ) {
    switch (outlet.name) {
      case "Stasiun Gubeng":
        // Outlet stasiun: harga premium.
        return {
          originalPrice: Math.round((basePrice * 1.3) / 500) * 500,
          salePrice: Math.round((basePrice * 1.18) / 500) * 500,
          stock: null,
          isAvailable: true,
        };
      case "Tunjungan Plaza 1":
        return {
          originalPrice: Math.round((basePrice * 1.2) / 500) * 500,
          salePrice: Math.round((basePrice * 1.12) / 500) * 500,
          stock: null,
          isAvailable: true,
        };
      case "Pakuwon City Mall":
        return {
          ...none,
          stock: null,
          isAvailable: true,
        };
      case "Royal Plaza":
        return none;
      case "Siwalankerto":
        return none;
      default:
        return none;
    }
  }
  // Outlet nasional: tidak ada penimpa. Stok asli tidak diketahui dari
  // seed; admin menandai menu habis lewat Cek stok di pesanan.
  void outletIndex;
  void itemIndex;
  void itemCount;
  return none;
}

async function seedOutletsForBrand(
  db: Db,
  brandId: number,
  brandSlug: string,
): Promise<number> {
  const seedOutlets =
    SEED_OUTLETS_BY_BRAND[brandSlug] ?? SURABAYA_OUTLETS;
  const itemRows = await db
    .select()
    .from(schema.menuItems)
    .where(eq(schema.menuItems.brandId, brandId))
    .orderBy(asc(schema.menuItems.sortOrder), asc(schema.menuItems.id));
  // Idempotent per outlet name: outlets that already exist for this brand
  // (and their admin-edited overrides) are left untouched; only missing
  // seed outlets are created.
  const existingOutlets = await db
    .select()
    .from(schema.outlets)
    .where(eq(schema.outlets.brandId, brandId));
  const existingNames = new Set(existingOutlets.map((o) => o.name));
  let created = 0;
  for (const [oi, o] of seedOutlets.entries()) {
    if (existingNames.has(o.name)) continue;
    const inserted = await db
      .insert(schema.outlets)
      .values({
        brandId,
        name: o.name,
        city: o.city,
        openTime: o.openTime,
        closeTime: o.closeTime,
        priceAdjustPercent: o.priceAdjustPercent,
        sortOrder: oi,
      })
      .returning({ id: schema.outlets.id });
    const outlet = inserted[0];
    if (!outlet) continue;
    // Catat nama yang baru dibuat supaya nama yang sama di daftar seed
    // berikutnya (mis. daftar nasional vs direktori resmi Kopi Kenangan)
    // tidak dibuat dua kali dalam satu kali seed.
    existingNames.add(o.name);
    created += 1;
    // Penimpa harga/stok per item dikumpulkan lalu ditulis sekaligus per
    // outlet (batch): daftar outlet Kopi Kenangan dari direktori resmi
    // berisi 1.393 outlet, jadi penulisan satu-satu akan sangat lambat.
    const statements: BatchItem<"sqlite">[] = [];
    for (const [ii, item] of itemRows.entries()) {
      const ov = seedOutletOverride(o, oi, ii, itemRows.length, item.originalPrice);
      if (
        ov.originalPrice === null &&
        ov.salePrice === null &&
        ov.stock === null &&
        ov.isAvailable
      ) {
        continue;
      }
      statements.push(
        db.insert(schema.itemOutletPrices).values({
          itemId: item.id,
          outletId: outlet.id,
          originalPrice: ov.originalPrice,
          salePrice: ov.salePrice,
          stock: ov.stock,
          isAvailable: ov.isAvailable,
        }),
      );
    }
    const [first, ...rest] = statements;
    if (first) await db.batch([first, ...rest]);
  }
  return created;
}

// Mengisi menu seed yang belum ada untuk brand yang sudah terdaftar
// (idempotent per nama menu): menu hasil editan admin tidak ditimpa,
// hanya menu seed baru yang ditambahkan. Mengembalikan jumlah menu baru.
async function seedItemsForBrand(
  db: Db,
  brand: { id: number; slug: string },
): Promise<number> {
  const seed = SEED_BRANDS.find((b) => b.slug === brand.slug);
  if (!seed) return 0;
  const existing = await db
    .select()
    .from(schema.menuItems)
    .where(eq(schema.menuItems.brandId, brand.id));
  const names = new Set(existing.map((i) => i.name));
  let created = 0;
  for (const [ii, item] of seed.items.entries()) {
    if (names.has(item.name)) continue;
    await db.insert(schema.menuItems).values({
      brandId: brand.id,
      name: item.name,
      category: item.category,
      description: item.description,
      originalPrice: item.price,
      salePrice: item.price,
      sortOrder: ii,
    });
    created += 1;
  }
  return created;
}

// Varian baku untuk menu minuman, mengikuti struktur varian di listing
// resmi brand (GoFood): ukuran Regular gratis, Large +Rp6.000 (Avocado
// Coffee +Rp8.000), Ice/Hot tanpa selisih. Kemasan 1 liter tidak punya
// varian ukuran/suhu. Admin bisa mengubah/menambah varian per menu.
// Kategori makanan padat: tidak punya varian ukuran/suhu minuman.
const FOOD_CATEGORIES = new Set([
  "Roti & Kue",
  "Jiwa Toast",
  "Food & Bakery",
  "Fore Deli",
  "Camilan",
]);

function seedVariantsForItem(itemName: string, category: string) {
  if (/liter/i.test(category) || /liter/i.test(itemName)) return [];
  if (FOOD_CATEGORIES.has(category)) return [];
  const largeDelta = /avocado|pokat/i.test(itemName) ? 8000 : 6000;
  return [
    { name: "Regular · Ice", priceDelta: 0 },
    { name: "Regular · Hot", priceDelta: 0 },
    { name: "Large · Ice", priceDelta: largeDelta },
    { name: "Large · Hot", priceDelta: largeDelta },
  ];
}

// Idempotent: item yang sudah punya varian (termasuk hasil editan admin)
// tidak disentuh; hanya item tanpa varian yang diisi varian baku.
async function seedVariantsForBrand(db: Db, brandId: number): Promise<number> {
  const itemRows = await db
    .select()
    .from(schema.menuItems)
    .where(eq(schema.menuItems.brandId, brandId));
  const existing = await db.select().from(schema.itemVariants);
  const withVariants = new Set(existing.map((v) => v.itemId));
  let created = 0;
  for (const item of itemRows) {
    if (withVariants.has(item.id)) continue;
    const variants = seedVariantsForItem(item.name, item.category);
    for (const [vi, v] of variants.entries()) {
      await db.insert(schema.itemVariants).values({
        itemId: item.id,
        name: v.name,
        priceDelta: v.priceDelta,
        sortOrder: vi,
      });
      created += 1;
    }
  }
  return created;
}

// Paket bundling hemat awal per brand (isi paket memakai menu yang sudah
// ada di katalog brand itu; harga paket di bawah total harga normalnya).
// Admin bisa mengubah/menambah/menghapus paket dari panel admin.
const SEED_BUNDLES: Array<{
  brandSlug: string;
  name: string;
  description: string;
  price: number;
  items: Array<{ itemName: string; qty: number }>;
}> = [
  {
    brandSlug: "kopi-kenangan",
    name: "Paket Berdua Kenangan",
    description: "2 cup Kopi Kenangan Mantan untuk berdua — lebih hemat dari beli satuan.",
    price: 32000,
    items: [{ itemName: "Kopi Kenangan Mantan", qty: 2 }],
  },
  {
    brandSlug: "janji-jiwa",
    name: "Paket Duo Sejiwa",
    description: "2 Es Kopi Susu Janji Jiwa, pas untuk diminum berdua.",
    price: 32000,
    items: [{ itemName: "Es Kopi Susu", qty: 2 }],
  },
  {
    brandSlug: "fore-coffee",
    name: "Paket Duo Signature Fore",
    description: "Iced Aren Latte + Iced Pandan Latte, dua signature Fore dalam satu paket.",
    price: 55000,
    items: [
      { itemName: "Iced Aren Latte", qty: 1 },
      { itemName: "Iced Pandan Latte", qty: 1 },
    ],
  },
];

// Idempotent per nama paket per brand: paket yang sudah ada (termasuk
// editan admin) tidak ditimpa; hanya paket seed yang belum ada dibuat.
async function seedBundles(db: Db): Promise<number> {
  const brandRows = await db.select().from(schema.brands);
  const itemRows = await db.select().from(schema.menuItems);
  const existing = await db.select().from(schema.bundles);
  let created = 0;
  for (const b of SEED_BUNDLES) {
    const brand = brandRows.find((r) => r.slug === b.brandSlug);
    if (!brand) continue;
    if (existing.some((x) => x.brandId === brand.id && x.name === b.name)) {
      continue;
    }
    const components: Array<{ itemId: number; qty: number }> = [];
    let originalTotal = 0;
    let complete = true;
    for (const c of b.items) {
      const item = itemRows.find(
        (i) => i.brandId === brand.id && i.name === c.itemName,
      );
      if (!item) {
        complete = false;
        break;
      }
      components.push({ itemId: item.id, qty: c.qty });
      originalTotal += item.originalPrice * c.qty;
    }
    if (!complete || components.length === 0) continue;
    const inserted = await db
      .insert(schema.bundles)
      .values({
        brandId: brand.id,
        name: b.name,
        description: b.description,
        price: b.price,
        originalPrice: originalTotal,
      })
      .returning({ id: schema.bundles.id });
    const bundle = inserted[0];
    if (!bundle) continue;
    for (const c of components) {
      await db.insert(schema.bundleItems).values({
        bundleId: bundle.id,
        itemId: c.itemId,
        qty: c.qty,
      });
    }
    created += 1;
  }
  return created;
}

// Metode pembayaran toko (diberikan pemilik 2026-12-07, a.n. Adelia
// Pravitasari): QRIS "promo byvita, Service" (NMID ID1026622986267, A01 —
// poster QRIS-nya dibundel di aplikasi dan ditampilkan saat checkout),
// Bank BCA, SeaBank, DANA, dan GoPay. Catatan wajib untuk e-wallet:
// transfer dari bank ke e-wallet wajib dilebihkan Rp1.000 karena saldo
// terpotong otomatis (dari DANA) — catatan ini disimpan sebagai instruksi
// metode e-wallet dan selalu tampil ke pelanggan.
const EWALLET_TOPUP_NOTE =
  "Penting: kalau transfer dari bank ke e-wallet ini, wajib lebihkan Rp1.000 (saldo kepotong otomatis dari DANA). Contoh: total Rp50.000 → transfer Rp51.000.";

const SEED_PAYMENTS: Array<{
  name: string;
  type: "qris" | "bank" | "ewallet";
  accountName: string;
  accountNumber: string;
  instructions: string;
}> = [
  {
    name: "QRIS",
    type: "qris",
    accountName: "promo byvita, Service",
    accountNumber: "ID1026622986267",
    instructions:
      "Scan poster QRIS (NMID: ID1026622986267 · A01) dengan aplikasi pembayaran apa pun, lalu bayar sesuai total pesanan.",
  },
  {
    name: "Bank BCA",
    type: "bank",
    accountName: "Adelia Pravitasari",
    accountNumber: "1160890441",
    instructions: "",
  },
  {
    name: "SeaBank",
    type: "bank",
    accountName: "Adelia Pravitasari",
    accountNumber: "901384413184",
    instructions: "",
  },
  {
    name: "DANA",
    type: "ewallet",
    accountName: "Adelia Pravitasari",
    accountNumber: "089510726016",
    instructions: EWALLET_TOPUP_NOTE,
  },
  {
    name: "GoPay",
    type: "ewallet",
    accountName: "Adelia Pravitasari",
    accountNumber: "089525798362",
    instructions: EWALLET_TOPUP_NOTE,
  },
];

// Menghapus tuntas satu brand beserta seluruh datanya (menu, varian,
// penimpa harga/stok, outlet, paket bundling). Dipakai untuk brand
// Tomoro Coffee yang dihentikan pemilik (2026-12-07): brand, menu, dan
// outletnya tidak boleh tampil lagi di katalog maupun panel admin.
// Riwayat pesanan lama TIDAK dihapus: baris order_items/orders hanya
// dilepas tautan foreign key-nya (nama item/outlet/paket sudah tersimpan
// sebagai teks snapshot di baris pesanan itu sendiri).
async function removeBrandCompletely(db: Db, slug: string): Promise<boolean> {
  const brandRows = await db
    .select()
    .from(schema.brands)
    .where(eq(schema.brands.slug, slug));
  const brand = brandRows[0];
  if (!brand) return false;
  const itemRows = await db
    .select({ id: schema.menuItems.id })
    .from(schema.menuItems)
    .where(eq(schema.menuItems.brandId, brand.id));
  const outletRows = await db
    .select({ id: schema.outlets.id })
    .from(schema.outlets)
    .where(eq(schema.outlets.brandId, brand.id));
  const bundleRows = await db
    .select({ id: schema.bundles.id })
    .from(schema.bundles)
    .where(eq(schema.bundles.brandId, brand.id));
  const itemIds = itemRows.map((r) => r.id);
  const outletIds = outletRows.map((r) => r.id);
  const bundleIds = bundleRows.map((r) => r.id);
  if (itemIds.length > 0) {
    await db
      .update(schema.orderItems)
      .set({ itemId: null })
      .where(inArray(schema.orderItems.itemId, itemIds));
    await db
      .delete(schema.itemVariants)
      .where(inArray(schema.itemVariants.itemId, itemIds));
    await db
      .delete(schema.itemOutletPrices)
      .where(inArray(schema.itemOutletPrices.itemId, itemIds));
    await db
      .delete(schema.bundleItems)
      .where(inArray(schema.bundleItems.itemId, itemIds));
  }
  if (bundleIds.length > 0) {
    await db
      .update(schema.orderItems)
      .set({ bundleId: null })
      .where(inArray(schema.orderItems.bundleId, bundleIds));
    await db
      .delete(schema.bundleItems)
      .where(inArray(schema.bundleItems.bundleId, bundleIds));
    await db
      .delete(schema.bundles)
      .where(inArray(schema.bundles.id, bundleIds));
  }
  if (outletIds.length > 0) {
    await db
      .update(schema.orders)
      .set({ outletId: null })
      .where(inArray(schema.orders.outletId, outletIds));
    await db
      .delete(schema.itemOutletPrices)
      .where(inArray(schema.itemOutletPrices.outletId, outletIds));
    await db
      .delete(schema.outlets)
      .where(inArray(schema.outlets.id, outletIds));
  }
  await db
    .delete(schema.menuItems)
    .where(eq(schema.menuItems.brandId, brand.id));
  await db.delete(schema.brands).where(eq(schema.brands.id, brand.id));
  return true;
}

// Mengisi detail metode pembayaran seed (nomor rekening / nomor e-wallet /
// a.n. / instruksi) untuk baris yang sudah ada di database tetapi detailnya
// masih kosong bawaan seed lama. Baris yang sudah diisi/diubah admin tidak
// disentuh. Mengembalikan true bila ada baris yang diperbarui/dibuat.
async function backfillPaymentDetails(db: Db): Promise<boolean> {
  const rows = await db.select().from(schema.paymentMethods);
  let changed = false;
  for (const [i, p] of SEED_PAYMENTS.entries()) {
    const existing = rows.find((r) => r.name === p.name);
    if (!existing) {
      await db.insert(schema.paymentMethods).values({
        name: p.name,
        type: p.type,
        accountName: p.accountName,
        accountNumber: p.accountNumber,
        instructions: p.instructions,
        sortOrder: i,
      });
      changed = true;
      continue;
    }
    if (
      existing.accountNumber === "" &&
      existing.accountName === "" &&
      existing.instructions === ""
    ) {
      await db
        .update(schema.paymentMethods)
        .set({
          type: p.type,
          accountName: p.accountName,
          accountNumber: p.accountNumber,
          instructions: p.instructions,
          isActive: true,
        })
        .where(eq(schema.paymentMethods.id, existing.id));
      changed = true;
    }
  }
  // Metode seed lama yang tidak lagi dipakai toko (Bank Jago, Bank BNI,
  // OVO — tidak ada dalam daftar pembayaran pemilik 2026-12-07) dan belum
  // pernah diisi detailnya oleh admin dinonaktifkan supaya tidak tampil
  // sebagai pilihan kosong di checkout. Admin bisa mengaktifkannya lagi
  // dari panel admin bila memang dipakai.
  for (const r of rows) {
    if (
      (r.name === "Bank Jago" || r.name === "Bank BNI" || r.name === "OVO") &&
      r.accountNumber === "" &&
      r.accountName === "" &&
      r.isActive
    ) {
      await db
        .update(schema.paymentMethods)
        .set({ isActive: false })
        .where(eq(schema.paymentMethods.id, r.id));
      changed = true;
    }
  }
  return changed;
}

// ---------------------------------------------------------------------------
// Shared response shapes
// ---------------------------------------------------------------------------

const brandShape = z.object({
  id: z.number(),
  slug: z.string(),
  name: z.string(),
  tagline: z.string(),
  accentColor: z.string(),
  logoUrl: z.string().nullable(),
  isActive: z.boolean(),
  itemCount: z.number(),
});

const itemShape = z.object({
  id: z.number(),
  brandId: z.number(),
  name: z.string(),
  category: z.string(),
  description: z.string(),
  originalPrice: z.number(),
  salePrice: z.number(),
  isAvailable: z.boolean(),
  // Foto menu milik aplikasi (dari foto resmi brand atau unggahan
  // admin); null = kartu menu memakai gambar brand bawaan.
  imageUrl: z.string().nullable(),
});

const outletShape = z.object({
  id: z.number(),
  brandId: z.number(),
  name: z.string(),
  city: z.string(),
  isActive: z.boolean(),
  openTime: z.string(),
  closeTime: z.string(),
  isOpen: z.boolean(),
  priceAdjustPercent: z.number(),
  // Dihitung live saat respons dibuat: saklar manual admin DAN jam
  // operasional (Asia/Jakarta) pada menit ini juga.
  isOpenNow: z.boolean(),
  // Titik lokasi outlet dari admin; null = belum diisi.
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
});

const toppingShape = z.object({
  id: z.number(),
  brandId: z.number(),
  name: z.string(),
  price: z.number(),
  isAvailable: z.boolean(),
});

function toTopping(t: typeof schema.toppings.$inferSelect) {
  return {
    id: t.id,
    brandId: t.brandId,
    name: t.name,
    price: t.price,
    isAvailable: t.isAvailable,
  };
}

async function loadToppings(db: ReturnType<Ctx["db"]>) {
  return db
    .select()
    .from(schema.toppings)
    .orderBy(asc(schema.toppings.sortOrder), asc(schema.toppings.id));
}

const variantShape = z.object({
  id: z.number(),
  itemId: z.number(),
  name: z.string(),
  priceDelta: z.number(),
});

const bundleShape = z.object({
  id: z.number(),
  brandId: z.number(),
  name: z.string(),
  description: z.string(),
  price: z.number(),
  originalPrice: z.number(),
  isAvailable: z.boolean(),
  items: z.array(
    z.object({
      itemId: z.number(),
      itemName: z.string(),
      qty: z.number(),
    }),
  ),
});

const overrideShape = z.object({
  itemId: z.number(),
  outletId: z.number(),
  originalPrice: z.number().nullable(),
  salePrice: z.number().nullable(),
  stock: z.number().nullable(),
  isAvailable: z.boolean(),
});

const cityPriceShape = z.object({
  itemId: z.number(),
  city: z.string(),
  originalPrice: z.number().nullable(),
  salePrice: z.number().nullable(),
});

const paymentShape = z.object({
  id: z.number(),
  name: z.string(),
  type: z.string(),
  accountName: z.string(),
  accountNumber: z.string(),
  instructions: z.string(),
  isActive: z.boolean(),
});

const orderShape = z.object({
  id: z.number(),
  code: z.string(),
  customerName: z.string(),
  customerPhone: z.string(),
  outletName: z.string(),
  pickupTime: z.string(),
  paymentMethodName: z.string(),
  paymentProofUrl: z.string().nullable(),
  total: z.number(),
  status: z.string(),
  stockCheck: z.string(),
  stockCheckedAt: z.string().nullable(),
  statusUpdatedAt: z.string().nullable(),
  note: z.string(),
  createdAt: z.string(),
  items: z.array(
    z.object({
      id: z.number(),
      itemName: z.string(),
      brandName: z.string(),
      qty: z.number(),
      unitPrice: z.number(),
      originalPrice: z.number(),
      variantName: z.string(),
      options: z.string(),
      isUnavailable: z.boolean(),
    }),
  ),
});

// Pilihan minuman: tingkat gula dan es. "normal" tidak ditulis.
const DRINK_LEVELS = ["normal", "less", "none"] as const;
type DrinkLevel = (typeof DRINK_LEVELS)[number];

function drinkOptionsText(sugar?: DrinkLevel, ice?: DrinkLevel): string {
  const parts: string[] = [];
  if (sugar === "less") parts.push("Less sugar");
  if (sugar === "none") parts.push("Tanpa gula");
  if (ice === "less") parts.push("Less ice");
  if (ice === "none") parts.push("Tanpa es");
  return parts.join(", ");
}

// Lokasi outlet: keduanya diisi atau keduanya kosong.
function locationValues(
  latitude: number | null | undefined,
  longitude: number | null | undefined,
): { latitude: number | null; longitude: number | null } {
  if (latitude == null && longitude == null) {
    return { latitude: null, longitude: null };
  }
  if (latitude == null || longitude == null) {
    throw new Error("Lokasi outlet harus berisi garis lintang dan bujur.");
  }
  return { latitude, longitude };
}

const ORDER_STATUSES = [
  "pending",
  "processing",
  "ready",
  "done",
  "cancelled",
] as const;

// Kunci pembanding nomor WA untuk lacak pesanan: 0812.., +62812.., 62812..
// dan 812.. dianggap nomor yang sama.
function phoneKey(raw: string): string {
  const n = normalizePhone(raw);
  return n.startsWith("8") ? `62${n}` : n;
}

const okResponse = z.object({ ok: z.literal(true) });

// Tampilan beranda & katalog yang bisa diubah admin dari panel (tersimpan
// sebagai settings): nama toko, pesan pembuka/selamat datang, banner promo,
// warna aksen, tata letak grid katalog, dan tampil/sembunyi harga coret.
const appearanceShape = z.object({
  storeName: z.string(),
  storeTagline: z.string(),
  welcomeTitle: z.string(),
  welcomeMessage: z.string(),
  welcomeButton: z.string(),
  promoText: z.string(),
  accentColor: z.string(),
  theme: z.string(),
  catalogLayout: z.string(),
  showOriginalPrice: z.boolean(),
});

// Tema warna katalog yang bisa dipilih admin di panel: "navy" (biru navy
// dipadu abu-abu, tema bawaan sekarang), "teal" (tema lama), atau "custom"
// (warna aksen bebas pilihan admin). Palet lengkap tiap tema diterapkan
// di sisi klien dari nilai ini.
const THEME_IDS = ["navy", "teal", "custom"] as const;
type ThemeId = (typeof THEME_IDS)[number];
const THEME_ACCENTS: Record<Exclude<ThemeId, "custom">, string> = {
  navy: "#1e3a5f",
  teal: "#0b7285",
};

const APPEARANCE_DEFAULTS = {
  storeName: "Jasdor by Vita",
  storeTagline: "Kopi favoritmu dari brand pilihan, harga spesial dari admin",
  welcomeTitle: "Selamat Datang di Jasdor by Vita",
  welcomeMessage: "",
  welcomeButton: "Siap, mulai pesan",
  promoText: "",
  accentColor: "#1e3a5f",
  theme: "navy",
  catalogLayout: "grid",
} as const;

type Appearance = z.infer<typeof appearanceShape>;

async function getAppearance(db: Db): Promise<Appearance> {
  const d = APPEARANCE_DEFAULTS;
  const layout = await getSetting(db, "catalog_layout");
  const accentColor = (await getSetting(db, "accent_color")) || d.accentColor;
  const storedTheme = await getSetting(db, "theme");
  // Tema belum pernah dipilih: bila warna aksen tersimpan bukan warna
  // bawaan tema mana pun, admin dulu memilih warna sendiri → "custom";
  // selain itu pakai tema bawaan baru "navy".
  const theme: ThemeId =
    storedTheme === "teal" || storedTheme === "custom" || storedTheme === "navy"
      ? storedTheme
      : accentColor.toLowerCase() !== THEME_ACCENTS.navy &&
          accentColor.toLowerCase() !== THEME_ACCENTS.teal
        ? "custom"
        : "navy";
  return {
    storeName: (await getSetting(db, "store_name")) || d.storeName,
    storeTagline: (await getSetting(db, "store_tagline")) || d.storeTagline,
    welcomeTitle: (await getSetting(db, "welcome_title")) || d.welcomeTitle,
    welcomeMessage: await getSetting(db, "welcome_message"),
    welcomeButton: (await getSetting(db, "welcome_button")) || d.welcomeButton,
    promoText: await getSetting(db, "promo_text"),
    accentColor,
    theme,
    catalogLayout: layout === "list" ? "list" : "grid",
    showOriginalPrice:
      (await getSetting(db, "show_original_price")) !== "0",
  };
}

// Statistik penjualan untuk dashboard panel admin (grafik & ringkasan).
const statsShape = z.object({
  totalRevenue: z.number(),
  totalOrders: z.number(),
  revenueToday: z.number(),
  ordersToday: z.number(),
  pendingCount: z.number(),
  itemsSold: z.number(),
  avgOrderValue: z.number(),
  daily: z.array(
    z.object({
      date: z.string(),
      label: z.string(),
      orders: z.number(),
      revenue: z.number(),
    }),
  ),
  byBrand: z.array(
    z.object({
      brandName: z.string(),
      orders: z.number(),
      qty: z.number(),
      revenue: z.number(),
    }),
  ),
  byStatus: z.array(z.object({ status: z.string(), count: z.number() })),
  topItems: z.array(
    z.object({ itemName: z.string(), qty: z.number(), revenue: z.number() }),
  ),
});

// Kunci tanggal (YYYY-MM-DD) dalam zona waktu Asia/Jakarta.
function jakartaDateKey(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export const Actions = {
  // -------------------------------------------------------------------------
  // Catalog (public)
  // -------------------------------------------------------------------------

  seedCatalog: defineAction({
    description:
      "Seeds the three coffee brand catalogs (Kopi Kenangan, Janji Jiwa, Fore) with their complete published menus (with per-brand outlets across all Indonesian cities the brands operate in, per-outlet price adjustments and price/stock variations, per-item size/temperature variants, and hemat bundles), the store's payment methods with their account details, and default settings if the database is still empty. Also backfills any missing seed menu items, outlets, variants, and bundles for brands that already exist (idempotent per name; admin edits are never overwritten), fills in the store's payment account details on still-empty seeded payment rows, and permanently removes the retired Tomoro Coffee brand (with all its menus, outlets, variants, and bundles) from the database — order history rows keep their text snapshots. It also enforces the official Kopi Kenangan outlet directory exactly once (any Kopi Kenangan outlet whose name is not in the brand's official directory is removed, leaving exactly 1,393 outlets) and corrects known wrong-city outlet mappings in the source data (the Janji Jiwa Kota Kisaran outlet was listed under Palembang; Kisaran is in North Sumatra). Declared as the post-submit action so the durable production database receives the complete menus and the all-city outlet coverage on publish.",
    request: z.object({}),
    response: z.object({
      seeded: z.boolean(),
      brandCount: z.number(),
      itemCount: z.number(),
      outletCount: z.number(),
      variantCount: z.number(),
      bundleCount: z.number(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      // Brand Tomoro Coffee dihentikan pemilik (2026-12-07): hapus tuntas
      // dari database (termasuk data produksi yang sudah terlanjur
      // terseed) supaya tidak tampil lagi di katalog maupun panel admin.
      const removedTomoro = await removeBrandCompletely(db, "tomoro-coffee");
      const existing = await db.select().from(schema.brands);
      if (existing.length > 0) {
        // Backfill: brands that already exist receive any seed menu items
        // and seed outlets they are still missing. seedItemsForBrand and
        // seedOutletsForBrand are idempotent per name, so existing rows
        // and admin edits are left untouched. Items are backfilled first
        // so new outlets get overrides for the full menu, then variants.
        let backfilled = false;
        let variantCount = 0;
        // Bersihkan outlet seed lama yang salah kota / bukan outlet asli
        // brand (daftar bersama lama) sebelum backfill daftar resmi.
        if ((await removeLegacySeedOutlets(db)) > 0) backfilled = true;
        // Tegakkan direktori resmi Kopi Kenangan secara persis (satu
        // kali): hapus outlet Kopi Kenangan mana pun yang namanya tidak
        // ada di direktori resmi, supaya jumlahnya tepat 1.393.
        if ((await enforceKopiKenanganDirectory(db)) > 0) backfilled = true;
        // Betulkan kota outlet yang salah petakan di data sumber
        // (Janji Jiwa "Kota Kisaran" tercatat di Palembang; Kisaran
        // berada di Sumatera Utara).
        if ((await fixOutletCityMappings(db)) > 0) backfilled = true;
        for (const b of existing) {
          const addedItems = await seedItemsForBrand(db, b);
          if (addedItems > 0) backfilled = true;
          const addedOutlets = await seedOutletsForBrand(db, b.id, b.slug);
          if (addedOutlets > 0) backfilled = true;
          const addedVariants = await seedVariantsForBrand(db, b.id);
          if (addedVariants > 0) backfilled = true;
          variantCount += addedVariants;
        }
        const bundleCount = await seedBundles(db);
        if (bundleCount > 0) backfilled = true;
        if (removedTomoro) backfilled = true;
        // Isi foto menu resmi Fore & Kopi Kenangan untuk menu yang belum
        // punya foto (foto unggahan admin tidak ditimpa).
        if ((await seedItemImages(ctx, db)) > 0) backfilled = true;
        // Isi detail rekening/e-wallet/QRIS toko pada metode pembayaran
        // seed yang masih kosong (diberikan pemilik 2026-12-07).
        if (await backfillPaymentDetails(db)) backfilled = true;
        // Nomor WhatsApp admin tujuan pesanan diganti pemilik menjadi
        // 08974920111 (format internasional untuk wa.me: 628974920111).
        // Ganti hanya bila nilai tersimpan masih nomor lama bawaan seed
        // (6285159809665); nomor lain yang diatur admin sendiri lewat
        // panel tidak disentuh.
        if ((await getSetting(db, "admin_whatsapp")) === "6285159809665") {
          await setSetting(db, "admin_whatsapp", "628974920111");
          backfilled = true;
        }
        // Isi nilai bawaan tampilan & sambutan hanya untuk kunci yang
        // belum pernah disimpan — teks/warna yang sudah diatur admin di
        // panel tidak pernah ditimpa seed.
        // Migrasi tema: tema belum pernah dipilih dan warna aksen masih
        // warna bawaan lama (#0b7285) → terapkan tema bawaan baru "navy"
        // (navy + abu). Warna aksen lain pilihan admin tidak disentuh —
        // getAppearance menafsirkannya sebagai tema "custom".
        if ((await getSetting(db, "theme")) === "") {
          const storedAccent = (await getSetting(db, "accent_color")).toLowerCase();
          if (
            storedAccent !== "" &&
            storedAccent !== THEME_ACCENTS.navy &&
            storedAccent !== THEME_ACCENTS.teal
          ) {
            // Admin dulu memilih warna aksen sendiri → tema "custom".
            await setSetting(db, "theme", "custom");
          } else {
            await setSetting(db, "theme", APPEARANCE_DEFAULTS.theme);
            if (storedAccent === THEME_ACCENTS.teal) {
              await setSetting(db, "accent_color", APPEARANCE_DEFAULTS.accentColor);
            }
          }
          backfilled = true;
        }
        const appearanceSeed: Array<[string, string]> = [
          ["store_name", APPEARANCE_DEFAULTS.storeName],
          ["store_tagline", APPEARANCE_DEFAULTS.storeTagline],
          ["welcome_title", APPEARANCE_DEFAULTS.welcomeTitle],
          ["welcome_button", APPEARANCE_DEFAULTS.welcomeButton],
          ["accent_color", APPEARANCE_DEFAULTS.accentColor],
          ["theme", APPEARANCE_DEFAULTS.theme],
          ["catalog_layout", APPEARANCE_DEFAULTS.catalogLayout],
          ["show_original_price", "1"],
        ];
        for (const [key, value] of appearanceSeed) {
          if ((await getSetting(db, key)) === "") {
            await setSetting(db, key, value);
            backfilled = true;
          }
        }
        const allItems = await db.select().from(schema.menuItems);
        const allOutlets = await db.select().from(schema.outlets);
        if (backfilled) ctx.invalidateQueries();
        return {
          seeded: backfilled,
          brandCount: existing.length,
          itemCount: allItems.length,
          outletCount: allOutlets.length,
          variantCount,
          bundleCount,
        };
      }
      let itemCount = 0;
      let outletCount = 0;
      let variantCount = 0;
      for (const [bi, b] of SEED_BRANDS.entries()) {
        const inserted = await db
          .insert(schema.brands)
          .values({
            slug: b.slug,
            name: b.name,
            tagline: b.tagline,
            accentColor: b.accentColor,
            sortOrder: bi,
          })
          .returning({ id: schema.brands.id });
        const brand = inserted[0];
        if (!brand) continue;
        for (const [ii, item] of b.items.entries()) {
          await db.insert(schema.menuItems).values({
            brandId: brand.id,
            name: item.name,
            category: item.category,
            description: item.description,
            originalPrice: item.price,
            salePrice: item.price,
            sortOrder: ii,
          });
          itemCount += 1;
        }
        outletCount += await seedOutletsForBrand(db, brand.id, b.slug);
        variantCount += await seedVariantsForBrand(db, brand.id);
      }
      const bundleCount = await seedBundles(db);
      for (const [pi, p] of SEED_PAYMENTS.entries()) {
        await db.insert(schema.paymentMethods).values({
          name: p.name,
          type: p.type,
          accountName: p.accountName,
          accountNumber: p.accountNumber,
          instructions: p.instructions,
          sortOrder: pi,
        });
      }
      await setSetting(
        db,
        "price_sync_note",
        "Harga asli mengacu pada daftar menu yang diterbitkan masing-masing brand (dicek Desember 2026) dan dapat berbeda antar gerai. Harga jual adalah harga khusus di katalog ini.",
      );
      // Nomor WhatsApp admin tujuan pesanan: 08974920111 dalam format
      // internasional untuk wa.me (bisa diganti di panel admin).
      await setSetting(db, "admin_whatsapp", "628974920111");
      // Saklar toko global: "1" = toko buka (default), "0" = tutup semua.
      await setSetting(db, "store_open", "1");
      // Penanda kapan harga asli terakhir disinkronkan dari web (diisi oleh
      // aksi refreshPrices; seed awal memakai riset Desember 2026).
      await setSetting(db, "price_checked_at", "");
      // Tampilan beranda & pesan sambutan bawaan (bisa diubah admin di
      // panel admin bagian "Tampilan & Sambutan").
      await setSetting(db, "store_name", APPEARANCE_DEFAULTS.storeName);
      await setSetting(db, "store_tagline", APPEARANCE_DEFAULTS.storeTagline);
      await setSetting(db, "welcome_title", APPEARANCE_DEFAULTS.welcomeTitle);
      await setSetting(db, "welcome_message", APPEARANCE_DEFAULTS.welcomeMessage);
      await setSetting(db, "welcome_button", APPEARANCE_DEFAULTS.welcomeButton);
      await setSetting(db, "promo_text", APPEARANCE_DEFAULTS.promoText);
      await setSetting(db, "accent_color", APPEARANCE_DEFAULTS.accentColor);
      await setSetting(db, "theme", APPEARANCE_DEFAULTS.theme);
      await setSetting(db, "catalog_layout", APPEARANCE_DEFAULTS.catalogLayout);
      await setSetting(db, "show_original_price", "1");
      // Foto menu resmi Fore & Kopi Kenangan diunduh dari situs resmi
      // brand dan disimpan sebagai blob milik aplikasi.
      await seedItemImages(ctx, db);
      ctx.invalidateQueries();
      return {
        seeded: true,
        brandCount: SEED_BRANDS.length,
        itemCount,
        outletCount,
        variantCount,
        bundleCount,
      };
    },
  }),

  getCatalog: defineAction({
    description:
      "Returns all active brands with their menu items (dual prices), per-item variants (Regular/Large, Hot/Ice with price deltas), hemat bundles, each brand's outlets with operating hours and live-computed open/closed status, the per-outlet price/stock overrides, the global store open switch, the price-sync note and last live price-check time, and the admin WhatsApp number used at checkout.",
    request: z.object({}),
    response: z.object({
      brands: z.array(brandShape),
      items: z.array(itemShape),
      variants: z.array(variantShape),
      bundles: z.array(bundleShape),
      outlets: z.array(outletShape),
      toppings: z.array(toppingShape),
      overrides: z.array(overrideShape),
      cityPrices: z.array(cityPriceShape),
      priceSyncNote: z.string(),
      priceCheckedAt: z.string(),
      storeOpen: z.boolean(),
      adminWhatsapp: z.string(),
      appearance: appearanceShape,
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const brandRows = await db
        .select()
        .from(schema.brands)
        .orderBy(asc(schema.brands.sortOrder), asc(schema.brands.id));
      const itemRows = await db
        .select()
        .from(schema.menuItems)
        .orderBy(asc(schema.menuItems.sortOrder), asc(schema.menuItems.id));
      const variantRows = await db
        .select()
        .from(schema.itemVariants)
        .orderBy(asc(schema.itemVariants.sortOrder), asc(schema.itemVariants.id));
      const bundleRows = await db
        .select()
        .from(schema.bundles)
        .orderBy(asc(schema.bundles.sortOrder), asc(schema.bundles.id));
      const bundleItemRows = await db.select().from(schema.bundleItems);
      const outletRows = await db
        .select()
        .from(schema.outlets)
        .orderBy(asc(schema.outlets.sortOrder), asc(schema.outlets.id));
      const overrideRows = await db.select().from(schema.itemOutletPrices);
      const cityPriceRows = await db.select().from(schema.itemCityPrices);
      const itemName = new Map(itemRows.map((i) => [i.id, i.name]));
      const brands = await Promise.all(
        brandRows
          .filter((b) => b.isActive)
          .map(async (b) => ({
            id: b.id,
            slug: b.slug,
            name: b.name,
            tagline: b.tagline,
            accentColor: b.accentColor,
            logoUrl: b.logoBlobKey
              ? await ctx.blobs.getUrl(b.logoBlobKey)
              : null,
            isActive: b.isActive,
            itemCount: itemRows.filter((i) => i.brandId === b.id).length,
          })),
      );
      return {
        brands,
        items: await Promise.all(
          itemRows.map(async (i) => ({
            id: i.id,
            brandId: i.brandId,
            name: i.name,
            category: i.category,
            description: i.description,
            originalPrice: i.originalPrice,
            salePrice: i.salePrice,
            isAvailable: i.isAvailable,
            imageUrl: i.imageBlobKey
              ? await ctx.blobs.getUrl(i.imageBlobKey)
              : null,
          })),
        ),
        variants: variantRows.map((v) => ({
          id: v.id,
          itemId: v.itemId,
          name: v.name,
          priceDelta: v.priceDelta,
        })),
        bundles: bundleRows.map((b) => ({
          id: b.id,
          brandId: b.brandId,
          name: b.name,
          description: b.description,
          price: b.price,
          originalPrice: b.originalPrice,
          isAvailable: b.isAvailable,
          items: bundleItemRows
            .filter((bi) => bi.bundleId === b.id)
            .map((bi) => ({
              itemId: bi.itemId,
              itemName: itemName.get(bi.itemId) ?? "",
              qty: bi.qty,
            })),
        })),
        outlets: outletRows
          .filter((o) => o.isActive)
          .map((o) => ({
            id: o.id,
            brandId: o.brandId,
            name: o.name,
            city: o.city,
            isActive: o.isActive,
            openTime: o.openTime,
            closeTime: o.closeTime,
            isOpen: o.isOpen,
            priceAdjustPercent: o.priceAdjustPercent,
            isOpenNow: isOutletOpenNow(o),
            latitude: o.latitude,
            longitude: o.longitude,
          })),
        toppings: (await loadToppings(db))
          .filter((t) => t.isAvailable)
          .map(toTopping),
        overrides: overrideRows.map((o) => ({
          itemId: o.itemId,
          outletId: o.outletId,
          originalPrice: o.originalPrice,
          salePrice: o.salePrice,
          stock: o.stock,
          isAvailable: o.isAvailable,
        })),
        cityPrices: cityPriceRows.map((c) => ({
          itemId: c.itemId,
          city: c.city,
          originalPrice: c.originalPrice,
          salePrice: c.salePrice,
        })),
        priceSyncNote: await getSetting(db, "price_sync_note"),
        priceCheckedAt: await getSetting(db, "price_checked_at"),
        storeOpen: (await getSetting(db, "store_open")) !== "0",
        adminWhatsapp: await getSetting(db, "admin_whatsapp"),
        appearance: await getAppearance(db),
      };
    },
  }),

  listPaymentMethods: defineAction({
    description: "Lists active payment methods customers can pay with.",
    request: z.object({}),
    response: z.object({ methods: z.array(paymentShape) }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.paymentMethods)
        .orderBy(asc(schema.paymentMethods.sortOrder), asc(schema.paymentMethods.id));
      return {
        methods: rows
          .filter((m) => m.isActive)
          .map((m) => ({
            id: m.id,
            name: m.name,
            type: m.type,
            accountName: m.accountName,
            accountNumber: m.accountNumber,
            instructions: m.instructions,
            isActive: m.isActive,
          })),
      };
    },
  }),

  // -------------------------------------------------------------------------
  // Customer accounts
  // -------------------------------------------------------------------------

  registerCustomer: defineAction({
    description: "Registers a customer account and returns a session token.",
    request: z.object({
      name: z.string().trim().min(2).max(80),
      phone: z.string().trim().min(9).max(20),
      password: z.string().min(6).max(72),
    }),
    response: z.object({
      token: z.string(),
      customer: z.object({ id: z.number(), name: z.string(), phone: z.string() }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await db
        .select()
        .from(schema.customers)
        .where(eq(schema.customers.phone, args.phone))
        .limit(1);
      if (existing.length > 0) {
        throw new Error("Nomor WhatsApp ini sudah terdaftar. Silakan masuk.");
      }
      const inserted = await db
        .insert(schema.customers)
        .values({
          name: args.name,
          phone: args.phone,
          passwordHash: await hashPassword(args.password),
        })
        .returning({ id: schema.customers.id });
      const customer = inserted[0];
      if (!customer) throw new Error("Gagal membuat akun. Coba lagi.");
      const token = newToken();
      await db.insert(schema.sessions).values({
        token,
        role: "customer",
        customerId: customer.id,
      });
      ctx.invalidateQueries();
      return {
        token,
        customer: { id: customer.id, name: args.name, phone: args.phone },
      };
    },
  }),

  loginCustomer: defineAction({
    description: "Logs a customer in with phone number and password.",
    request: z.object({
      phone: z.string().trim().min(9).max(20),
      password: z.string().min(1).max(72),
    }),
    response: z.object({
      token: z.string(),
      customer: z.object({ id: z.number(), name: z.string(), phone: z.string() }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.customers)
        .where(eq(schema.customers.phone, args.phone))
        .limit(1);
      const customer = rows[0];
      if (!customer || !(await verifyPassword(args.password, customer.passwordHash))) {
        throw new Error("Nomor WhatsApp atau kata sandi salah.");
      }
      const token = newToken();
      await db.insert(schema.sessions).values({
        token,
        role: "customer",
        customerId: customer.id,
      });
      return {
        token,
        customer: { id: customer.id, name: customer.name, phone: customer.phone },
      };
    },
  }),

  getSession: defineAction({
    description: "Resolves a stored session token to the logged-in customer or admin flag.",
    request: z.object({ token: z.string().min(1).max(200) }),
    response: z.object({
      customer: z
        .object({ id: z.number(), name: z.string(), phone: z.string() })
        .nullable(),
      isAdmin: z.boolean(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const rows = await db
        .select()
        .from(schema.sessions)
        .where(eq(schema.sessions.token, args.token))
        .limit(1);
      const session = rows[0];
      if (!session) return { customer: null, isAdmin: false };
      if (session.role === "admin") return { customer: null, isAdmin: true };
      const customer = await optionalCustomer(ctx, args.token);
      return {
        customer: customer
          ? { id: customer.id, name: customer.name, phone: customer.phone }
          : null,
        isAdmin: false,
      };
    },
  }),

  logout: defineAction({
    description: "Deletes a session token (customer or admin logout).",
    request: z.object({ token: z.string().min(1).max(200) }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      await db
        .delete(schema.sessions)
        .where(eq(schema.sessions.token, args.token));
      return { ok: true };
    },
  }),

  // -------------------------------------------------------------------------
  // Orders
  // -------------------------------------------------------------------------

  createOrder: defineAction({
    description:
      "Creates an order from the checkout form (customer name, WhatsApp number, chosen payment method, cart lines — menu items with an optional variant, or hemat bundles — the selected outlet, and the chosen pickup time). Rejects orders while the store is globally closed or the outlet is outside its operating hours / manually closed. Prices and stock are resolved per outlet server-side (per-outlet overrides win over the item defaults; variant price deltas are added), tracked stock is decremented for plain item lines, and the order is stored immediately so it appears in the admin order list. The response includes the admin WhatsApp number for the send-to-WhatsApp step.",
    request: z.object({
      token: z.string().max(200).optional(),
      customerName: z.string().trim().min(2).max(80),
      customerPhone: z.string().trim().min(9).max(20),
      paymentMethodId: z.number().int().positive(),
      outletId: z.number().int().positive().optional(),
      pickupTime: z.string().trim().max(60).default(""),
      note: z.string().trim().max(300).default(""),
      items: z
        .array(
          z.object({
            itemId: z.number().int().positive().optional(),
            variantId: z.number().int().positive().optional(),
            bundleId: z.number().int().positive().optional(),
            qty: z.number().int().min(1).max(50),
            sugar: z.enum(DRINK_LEVELS).optional(),
            ice: z.enum(DRINK_LEVELS).optional(),
            toppingIds: z.array(z.number().int().positive()).max(5).optional(),
          }),
        )
        .min(1)
        .max(50),
    }),
    response: z.object({
      code: z.string(),
      total: z.number(),
      adminWhatsapp: z.string(),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const customer = await optionalCustomer(ctx, args.token);
      const methodRows = await db
        .select()
        .from(schema.paymentMethods)
        .where(eq(schema.paymentMethods.id, args.paymentMethodId))
        .limit(1);
      const method = methodRows[0];
      if (!method || !method.isActive) {
        throw new Error("Metode pembayaran tidak tersedia. Pilih yang lain.");
      }
      // Satu pesanan = satu outlet dari satu brand. Outlet divalidasi milik
      // brand yang sama dengan semua item di keranjang.
      let outlet: typeof schema.outlets.$inferSelect | null = null;
      if (args.outletId) {
        const outletRows = await db
          .select()
          .from(schema.outlets)
          .where(eq(schema.outlets.id, args.outletId))
          .limit(1);
        outlet = outletRows[0] ?? null;
        if (!outlet || !outlet.isActive) {
          throw new Error("Outlet yang dipilih tidak tersedia. Pilih outlet lain.");
        }
      }
      // Status buka/tutup dicek live saat pesanan dibuat: saklar toko
      // global, lalu jam operasional + saklar manual outlet (Asia/Jakarta).
      if ((await getSetting(db, "store_open")) === "0") {
        throw new Error(
          "Toko sedang tutup dan belum menerima pesanan. Coba lagi nanti ya.",
        );
      }
      if (outlet && !isOutletOpenNow(outlet)) {
        throw new Error(
          outlet.isOpen
            ? `Outlet ${outlet.name} sedang tutup (jam operasional ${outlet.openTime}–${outlet.closeTime}). Pilih outlet lain atau coba lagi saat sudah buka.`
            : `Outlet ${outlet.name} sedang ditutup sementara oleh admin. Pilih outlet lain ya.`,
        );
      }
      const brandRows = await db.select().from(schema.brands);
      const brandName = new Map(brandRows.map((b) => [b.id, b.name]));
      const brandSlug = new Map(brandRows.map((b) => [b.id, b.slug]));
      let total = 0;
      let kenanganQty = 0;
      const lines: Array<{
        itemId: number | null;
        bundleId: number | null;
        itemName: string;
        brandName: string;
        variantName: string;
        options: string;
        qty: number;
        unitPrice: number;
        originalPrice: number;
        overrideId: number | null;
        stockAfter: number | null;
      }> = [];
      // Peta "dijual di outlet ini" untuk validasi isi paket bundling.
      const outletSold = new Map<number, boolean>();
      const toppingById = new Map(
        (await loadToppings(db)).map((t) => [t.id, t]),
      );
      if (outlet) {
        const allOv = await db
          .select()
          .from(schema.itemOutletPrices)
          .where(eq(schema.itemOutletPrices.outletId, outlet.id));
        for (const ov of allOv) outletSold.set(ov.itemId, ov.isAvailable);
      }
      for (const line of args.items) {
        if (line.bundleId) {
          // Baris paket bundling: harga paket yang berlaku; isi paket
          // divalidasi masih tersedia dan dijual di outlet terpilih. Stok
          // per item tidak dikurangi untuk baris paket.
          const bundleRows = await db
            .select()
            .from(schema.bundles)
            .where(eq(schema.bundles.id, line.bundleId))
            .limit(1);
          const bundle = bundleRows[0];
          if (!bundle || !bundle.isAvailable) {
            throw new Error(
              "Ada paket bundling yang sudah tidak tersedia. Segarkan katalog.",
            );
          }
          if (outlet && outlet.brandId !== bundle.brandId) {
            throw new Error(
              "Keranjang berisi menu dari brand berbeda. Selesaikan pesanan per brand & outlet dulu ya.",
            );
          }
          const compRows = await db
            .select()
            .from(schema.bundleItems)
            .where(eq(schema.bundleItems.bundleId, bundle.id));
          for (const comp of compRows) {
            const compRowsItem = await db
              .select()
              .from(schema.menuItems)
              .where(eq(schema.menuItems.id, comp.itemId))
              .limit(1);
            const compItem = compRowsItem[0];
            if (!compItem || !compItem.isAvailable) {
              throw new Error(
                `Isi paket "${bundle.name}" ada yang sudah tidak tersedia. Segarkan katalog.`,
              );
            }
            if (outlet && outletSold.get(comp.itemId) === false) {
              throw new Error(
                `Menu "${compItem.name}" dalam paket "${bundle.name}" tidak dijual di outlet ${outlet.name}.`,
              );
            }
            if (brandSlug.get(compItem.brandId) === "kopi-kenangan") {
              kenanganQty += comp.qty * line.qty;
            }
          }
          total += bundle.price * line.qty;
          lines.push({
            itemId: null,
            bundleId: bundle.id,
            itemName: bundle.name,
            brandName: brandName.get(bundle.brandId) ?? "",
            variantName: "",
            options: "",
            qty: line.qty,
            unitPrice: bundle.price,
            originalPrice: bundle.originalPrice,
            overrideId: null,
            stockAfter: null,
          });
          continue;
        }
        if (!line.itemId) {
          throw new Error("Baris pesanan tidak valid. Segarkan katalog.");
        }
        const itemRows = await db
          .select()
          .from(schema.menuItems)
          .where(eq(schema.menuItems.id, line.itemId))
          .limit(1);
        const item = itemRows[0];
        if (!item || !item.isAvailable) {
          throw new Error("Ada menu yang sudah tidak tersedia. Segarkan katalog.");
        }
        if (outlet && outlet.brandId !== item.brandId) {
          throw new Error(
            "Keranjang berisi menu dari brand berbeda. Selesaikan pesanan per brand & outlet dulu ya.",
          );
        }
        // Varian (Regular/Large, Hot/Ice): selisih harganya ditambahkan ke
        // harga dasar item (dan ke harga aslinya, sama seperti di listing
        // resmi brand).
        let variantName = "";
        let variantDelta = 0;
        if (line.variantId) {
          const variantRows = await db
            .select()
            .from(schema.itemVariants)
            .where(eq(schema.itemVariants.id, line.variantId))
            .limit(1);
          const variant = variantRows[0];
          if (!variant || variant.itemId !== item.id) {
            throw new Error(
              `Varian untuk menu "${item.name}" tidak ditemukan. Segarkan katalog.`,
            );
          }
          variantName = variant.name;
          variantDelta = variant.priceDelta;
        }
        let unitPrice = item.salePrice;
        let originalPrice = item.originalPrice;
        let overrideId: number | null = null;
        let stockAfter: number | null = null;
        let saleOverridden = false;
        let originalOverridden = false;
        if (outlet) {
          const ovRows = await db
            .select()
            .from(schema.itemOutletPrices)
            .where(
              and(
                eq(schema.itemOutletPrices.itemId, item.id),
                eq(schema.itemOutletPrices.outletId, outlet.id),
              ),
            )
            .limit(1);
          const ov = ovRows[0];
          if (ov) {
            if (!ov.isAvailable) {
              throw new Error(
                `Menu "${item.name}" tidak dijual di outlet ${outlet.name}.`,
              );
            }
            if (ov.salePrice !== null) {
              unitPrice = ov.salePrice;
              saleOverridden = true;
            }
            if (ov.originalPrice !== null) {
              originalPrice = ov.originalPrice;
              originalOverridden = true;
            }
            if (ov.stock !== null) {
              if (ov.stock < line.qty) {
                throw new Error(
                  `Stok "${item.name}" di outlet ${outlet.name} tinggal ${ov.stock}. Kurangi jumlahnya ya.`,
                );
              }
              overrideId = ov.id;
              stockAfter = ov.stock - line.qty;
            }
          }
        }
        // Harga khusus kota outlet ini (diatur admin per kota) menang
        // atas penyesuaian persen dan harga dasar, tapi kalah dari
        // penimpa per outlet di atas.
        if (outlet && outlet.city && (!saleOverridden || !originalOverridden)) {
          const cpRows = await db
            .select()
            .from(schema.itemCityPrices)
            .where(
              and(
                eq(schema.itemCityPrices.itemId, item.id),
                eq(schema.itemCityPrices.city, outlet.city),
              ),
            )
            .limit(1);
          const cp = cpRows[0];
          if (cp) {
            if (!saleOverridden && cp.salePrice !== null) {
              unitPrice = cp.salePrice;
              saleOverridden = true;
            }
            if (!originalOverridden && cp.originalPrice !== null) {
              originalPrice = cp.originalPrice;
              originalOverridden = true;
            }
          }
        }
        // Penyesuaian harga menyeluruh outlet (persen) berlaku untuk
        // harga yang tidak ditimpa per item di outlet ini.
        if (outlet && outlet.priceAdjustPercent !== 0) {
          if (!saleOverridden) {
            unitPrice = adjustedPrice(unitPrice, outlet.priceAdjustPercent);
          }
          if (!originalOverridden) {
            originalPrice = adjustedPrice(
              originalPrice,
              outlet.priceAdjustPercent,
            );
          }
        }
        unitPrice += variantDelta;
        originalPrice += variantDelta;
        // Topping: harga dari admin ditambahkan ke harga satuan minuman.
        const toppingNames: string[] = [];
        for (const tid of new Set(line.toppingIds ?? [])) {
          const t = toppingById.get(tid);
          if (!t || !t.isAvailable || t.brandId !== item.brandId) {
            throw new Error(
              `Topping untuk "${item.name}" sudah tidak tersedia. Segarkan katalog.`,
            );
          }
          unitPrice += t.price;
          originalPrice += t.price;
          toppingNames.push(`+ ${t.name}`);
        }
        total += unitPrice * line.qty;
        if (brandSlug.get(item.brandId) === "kopi-kenangan") {
          kenanganQty += line.qty;
        }
        lines.push({
          itemId: item.id,
          bundleId: null,
          itemName: item.name,
          brandName: brandName.get(item.brandId) ?? "",
          variantName,
          options: [drinkOptionsText(line.sugar, line.ice), ...toppingNames]
            .filter(Boolean)
            .join(", "),
          qty: line.qty,
          unitPrice,
          originalPrice,
          overrideId,
          stockAfter,
        });
      }
      // Ketentuan toko: Kopi Kenangan minimal pemesanan 2 cup (boleh campur
      // menu) — sama seperti yang tertulis di modal ketentuan katalog.
      if (kenanganQty === 1) {
        throw new Error(
          "Kopi Kenangan minimal pemesanan 2 cup. Tambah 1 cup Kopi Kenangan lagi ya.",
        );
      }
      const code = newOrderCode();
      const inserted = await db
        .insert(schema.orders)
        .values({
          code,
          customerId: customer?.id ?? null,
          customerName: args.customerName,
          customerPhone: args.customerPhone,
          outletId: outlet?.id ?? null,
          outletName: outlet ? outlet.name : "",
          pickupTime: args.pickupTime,
          paymentMethodId: method.id,
          paymentMethodName: method.name,
          total,
          note: args.note,
        })
        .returning({ id: schema.orders.id });
      const order = inserted[0];
      if (!order) throw new Error("Gagal menyimpan pesanan. Coba lagi.");
      for (const line of lines) {
        await db.insert(schema.orderItems).values({
          orderId: order.id,
          itemId: line.itemId,
          itemName: line.itemName,
          brandName: line.brandName,
          qty: line.qty,
          unitPrice: line.unitPrice,
          originalPrice: line.originalPrice,
          variantName: line.variantName,
          options: line.options,
          bundleId: line.bundleId,
        });
        if (line.overrideId !== null && line.stockAfter !== null) {
          await db
            .update(schema.itemOutletPrices)
            .set({ stock: line.stockAfter })
            .where(eq(schema.itemOutletPrices.id, line.overrideId));
        }
      }
      ctx.invalidateQueries();
      return {
        code,
        total,
        adminWhatsapp: await getSetting(db, "admin_whatsapp"),
      };
    },
  }),

  uploadPaymentProof: defineAction({
    description:
      "Uploads a customer's payment proof image for an existing order. Authorized by the order code plus either the customer's session token (own order) or the WhatsApp number used at checkout. The image is stored as an owned blob and linked to the order so the admin sees it in the order list.",
    request: z.object({
      code: z.string().trim().min(4).max(20),
      token: z.string().max(200).optional(),
      phone: z.string().trim().max(20).optional(),
      dataBase64: z.string().min(10).max(8_000_000),
      mimeType: z.string().min(3).max(60),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = ctx.db<typeof schema>();
      if (!args.mimeType.startsWith("image/")) {
        throw new Error("Bukti bayar harus berupa gambar (foto/screenshot).");
      }
      const rows = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.code, args.code))
        .limit(1);
      const order = rows[0];
      if (!order) throw new Error("Pesanan tidak ditemukan.");
      let authorized = false;
      if (args.token) {
        const customer = await optionalCustomer(ctx, args.token);
        if (customer && order.customerId === customer.id) authorized = true;
      }
      if (
        !authorized &&
        args.phone &&
        normalizePhone(args.phone) === normalizePhone(order.customerPhone)
      ) {
        authorized = true;
      }
      if (!authorized) {
        throw new Error(
          "Tidak bisa mengunggah bukti untuk pesanan ini. Pastikan kode pesanan dan nomor WhatsApp sesuai dengan yang dipakai saat checkout.",
        );
      }
      const bytes = Buffer.from(args.dataBase64, "base64");
      const key = `payment-proof-${order.id}-${Date.now()}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db
        .update(schema.orders)
        .set({ paymentProofBlobKey: key })
        .where(eq(schema.orders.id, order.id));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  listMyOrders: defineAction({
    description: "Lists orders belonging to the logged-in customer, newest first.",
    request: z.object({ token: z.string().min(1).max(200) }),
    response: z.object({ orders: z.array(orderShape) }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const customer = await optionalCustomer(ctx, args.token);
      if (!customer) throw new Error("Silakan masuk untuk melihat pesanan.");
      const rows = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.customerId, customer.id))
        .orderBy(desc(schema.orders.id))
        .limit(50);
      const allLines = await db.select().from(schema.orderItems);
      const orders = await Promise.all(
        rows.map(async (o) => ({
          id: o.id,
          code: o.code,
          customerName: o.customerName,
          customerPhone: o.customerPhone,
          outletName: o.outletName,
          pickupTime: o.pickupTime,
          paymentMethodName: o.paymentMethodName,
          paymentProofUrl: o.paymentProofBlobKey
            ? await ctx.blobs.getUrl(o.paymentProofBlobKey)
            : null,
          total: o.total,
          status: o.status,
          stockCheck: o.stockCheck,
          stockCheckedAt: o.stockCheckedAt ? o.stockCheckedAt.toISOString() : null,
          statusUpdatedAt: o.statusUpdatedAt
            ? o.statusUpdatedAt.toISOString()
            : null,
          note: o.note,
          createdAt: o.createdAt.toISOString(),
          items: allLines
            .filter((l) => l.orderId === o.id)
            .map((l) => ({
              id: l.id,
              itemName: l.itemName,
              brandName: l.brandName,
              qty: l.qty,
              unitPrice: l.unitPrice,
              originalPrice: l.originalPrice,
              variantName: l.variantName,
              options: l.options,
              isUnavailable: l.isUnavailable,
            })),
        })),
      );
      return { orders };
    },
  }),

  // -------------------------------------------------------------------------
  // Admin auth
  // -------------------------------------------------------------------------

  adminStatus: defineAction({
    description:
      "Reports whether an admin password has been set up yet, and whether an admin recovery code exists for the forgot-password flow.",
    request: z.object({}),
    response: z.object({
      hasAdminPassword: z.boolean(),
      hasRecoveryCode: z.boolean(),
    }),
    async handler(ctx) {
      const db = ctx.db<typeof schema>();
      const hash = await getSetting(db, "admin_password_hash");
      const recovery = await getSetting(db, "admin_recovery_hash");
      return {
        hasAdminPassword: hash.length > 0,
        hasRecoveryCode: recovery.length > 0,
      };
    },
  }),

  setupAdmin: defineAction({
    description:
      "Sets the first admin password (only works while none is set) and returns a one-time recovery code the admin must save — it is the only way back in if the password is forgotten.",
    request: z.object({ password: z.string().min(6).max(72) }),
    response: z.object({ token: z.string(), recoveryCode: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const existing = await getSetting(db, "admin_password_hash");
      if (existing) {
        throw new Error("Kata sandi admin sudah dibuat. Silakan masuk.");
      }
      await setSetting(db, "admin_password_hash", await hashPassword(args.password));
      const recoveryCode = newRecoveryCode();
      await setSetting(
        db,
        "admin_recovery_hash",
        await sha256Hex(recoveryCode.replace(/[^A-Z0-9]/gi, "").toUpperCase()),
      );
      const token = newToken();
      await db.insert(schema.sessions).values({ token, role: "admin" });
      ctx.invalidateQueries();
      return { token, recoveryCode };
    },
  }),

  generateAdminRecoveryCode: defineAction({
    description:
      "Generates a fresh admin recovery code (admin session required). The code is returned once and only its hash is stored; any previous recovery code stops working.",
    request: z.object({ token: z.string().min(1).max(200) }),
    response: z.object({ recoveryCode: z.string() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const recoveryCode = newRecoveryCode();
      await setSetting(
        db,
        "admin_recovery_hash",
        await sha256Hex(recoveryCode.replace(/[^A-Z0-9]/gi, "").toUpperCase()),
      );
      return { recoveryCode };
    },
  }),

  resetAdminPassword: defineAction({
    description:
      "Resets the admin password using the one-time recovery code shown when the code was created. On success all existing admin sessions are invalidated and a fresh admin session token is returned.",
    request: z.object({
      recoveryCode: z.string().trim().min(8).max(40),
      newPassword: z.string().min(6).max(72),
    }),
    response: z.object({ token: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const stored = await getSetting(db, "admin_recovery_hash");
      if (!stored) {
        throw new Error(
          "Kode pemulihan belum dibuat. Masuk dengan kata sandi admin saat ini, lalu buat kode pemulihan di Pengaturan.",
        );
      }
      const given = await sha256Hex(
        args.recoveryCode.replace(/[^A-Z0-9]/gi, "").toUpperCase(),
      );
      if (given !== stored) {
        throw new Error("Kode pemulihan salah. Periksa lagi kode yang kamu simpan.");
      }
      await setSetting(
        db,
        "admin_password_hash",
        await hashPassword(args.newPassword),
      );
      // Kode pemulihan sekali pakai: hapus agar tidak bisa dipakai ulang,
      // dan cabut semua sesi admin lama.
      await setSetting(db, "admin_recovery_hash", "");
      await db
        .delete(schema.sessions)
        .where(eq(schema.sessions.role, "admin"));
      const token = newToken();
      await db.insert(schema.sessions).values({ token, role: "admin" });
      ctx.invalidateQueries();
      return { token };
    },
  }),

  loginAdmin: defineAction({
    description: "Logs the admin in with the admin password.",
    request: z.object({ password: z.string().min(1).max(72) }),
    response: z.object({ token: z.string() }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const stored = await getSetting(db, "admin_password_hash");
      if (!stored || !(await verifyPassword(args.password, stored))) {
        throw new Error("Kata sandi admin salah.");
      }
      const token = newToken();
      await db.insert(schema.sessions).values({ token, role: "admin" });
      return { token };
    },
  }),

  changeAdminPassword: defineAction({
    description: "Changes the admin password (requires a valid admin session).",
    request: z.object({
      token: z.string().min(1).max(200),
      newPassword: z.string().min(6).max(72),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await setSetting(
        db,
        "admin_password_hash",
        await hashPassword(args.newPassword),
      );
      return { ok: true };
    },
  }),

  // -------------------------------------------------------------------------
  // Admin: brands, items, payments, orders, settings
  // -------------------------------------------------------------------------

  adminGetData: defineAction({
    description:
      "Returns everything the admin panel needs: all brands (including inactive), all items with their variants, all bundles, all outlets (with operating hours and open switches) with per-outlet price/stock overrides, all payment methods, recent orders (with pickup time and payment proof), and settings.",
    request: z.object({ token: z.string().min(1).max(200) }),
    response: z.object({
      brands: z.array(brandShape),
      items: z.array(itemShape),
      variants: z.array(variantShape),
      bundles: z.array(bundleShape),
      outlets: z.array(outletShape),
      toppings: z.array(toppingShape),
      overrides: z.array(overrideShape),
      cityPrices: z.array(cityPriceShape),
      payments: z.array(paymentShape),
      orders: z.array(orderShape),
      adminWhatsapp: z.string(),
      priceSyncNote: z.string(),
      priceCheckedAt: z.string(),
      storeOpen: z.boolean(),
      appearance: appearanceShape,
      stats: statsShape,
    }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const brandRows = await db
        .select()
        .from(schema.brands)
        .orderBy(asc(schema.brands.sortOrder), asc(schema.brands.id));
      const itemRows = await db
        .select()
        .from(schema.menuItems)
        .orderBy(asc(schema.menuItems.sortOrder), asc(schema.menuItems.id));
      const variantRows = await db
        .select()
        .from(schema.itemVariants)
        .orderBy(asc(schema.itemVariants.sortOrder), asc(schema.itemVariants.id));
      const bundleRows = await db
        .select()
        .from(schema.bundles)
        .orderBy(asc(schema.bundles.sortOrder), asc(schema.bundles.id));
      const bundleItemRows = await db.select().from(schema.bundleItems);
      const paymentRows = await db
        .select()
        .from(schema.paymentMethods)
        .orderBy(asc(schema.paymentMethods.sortOrder), asc(schema.paymentMethods.id));
      const outletRows = await db
        .select()
        .from(schema.outlets)
        .orderBy(asc(schema.outlets.sortOrder), asc(schema.outlets.id));
      const overrideRows = await db.select().from(schema.itemOutletPrices);
      const cityPriceRows = await db.select().from(schema.itemCityPrices);
      const orderRows = await db
        .select()
        .from(schema.orders)
        .orderBy(desc(schema.orders.id))
        .limit(100);
      const allOrderRows = await db.select().from(schema.orders);
      const allLines = await db.select().from(schema.orderItems);
      // Statistik dashboard: pesanan batal tidak dihitung sebagai
      // pendapatan/penjualan; tanggal dibucket per hari Asia/Jakarta.
      const liveOrders = allOrderRows.filter((o) => o.status !== "cancelled");
      const liveOrderIds = new Set(liveOrders.map((o) => o.id));
      const todayKey = jakartaDateKey(new Date());
      const dailyMap = new Map<string, { orders: number; revenue: number }>();
      for (let i = 13; i >= 0; i--) {
        const d = new Date(Date.now() - i * 86_400_000);
        dailyMap.set(jakartaDateKey(d), { orders: 0, revenue: 0 });
      }
      let revenueToday = 0;
      let ordersToday = 0;
      let totalRevenue = 0;
      for (const o of liveOrders) {
        totalRevenue += o.total;
        const key = jakartaDateKey(o.createdAt);
        if (key === todayKey) {
          ordersToday += 1;
          revenueToday += o.total;
        }
        const bucket = dailyMap.get(key);
        if (bucket) {
          bucket.orders += 1;
          bucket.revenue += o.total;
        }
      }
      const daily = [...dailyMap.entries()].map(([date, v]) => {
        const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
        return {
          date,
          label: new Intl.DateTimeFormat("id-ID", {
            timeZone: "Asia/Jakarta",
            weekday: "short",
            day: "numeric",
            month: "short",
          }).format(new Date(Date.UTC(y, m - 1, d))),
          orders: v.orders,
          revenue: v.revenue,
        };
      });
      const brandMap = new Map<
        string,
        { orders: Set<number>; qty: number; revenue: number }
      >();
      const itemMap = new Map<string, { qty: number; revenue: number }>();
      let itemsSold = 0;
      for (const l of allLines) {
        if (!liveOrderIds.has(l.orderId)) continue;
        itemsSold += l.qty;
        const bKey = l.brandName || "Lainnya";
        const b = brandMap.get(bKey) ?? {
          orders: new Set<number>(),
          qty: 0,
          revenue: 0,
        };
        b.orders.add(l.orderId);
        b.qty += l.qty;
        b.revenue += l.qty * l.unitPrice;
        brandMap.set(bKey, b);
        const it = itemMap.get(l.itemName) ?? { qty: 0, revenue: 0 };
        it.qty += l.qty;
        it.revenue += l.qty * l.unitPrice;
        itemMap.set(l.itemName, it);
      }
      const stats = {
        totalRevenue,
        totalOrders: liveOrders.length,
        revenueToday,
        ordersToday,
        pendingCount: allOrderRows.filter((o) => o.status === "pending")
          .length,
        itemsSold,
        avgOrderValue:
          liveOrders.length > 0
            ? Math.round(totalRevenue / liveOrders.length)
            : 0,
        daily,
        byBrand: [...brandMap.entries()]
          .map(([brandName, v]) => ({
            brandName,
            orders: v.orders.size,
            qty: v.qty,
            revenue: v.revenue,
          }))
          .sort((a, b) => b.revenue - a.revenue),
        byStatus: (
          ORDER_STATUSES
        ).map((status) => ({
          status,
          count: allOrderRows.filter((o) => o.status === status).length,
        })),
        topItems: [...itemMap.entries()]
          .map(([itemName, v]) => ({
            itemName,
            qty: v.qty,
            revenue: v.revenue,
          }))
          .sort((a, b) => b.qty - a.qty)
          .slice(0, 8),
      };
      const itemName = new Map(itemRows.map((i) => [i.id, i.name]));
      const brands = await Promise.all(
        brandRows.map(async (b) => ({
          id: b.id,
          slug: b.slug,
          name: b.name,
          tagline: b.tagline,
          accentColor: b.accentColor,
          logoUrl: b.logoBlobKey
            ? await ctx.blobs.getUrl(b.logoBlobKey)
            : null,
          isActive: b.isActive,
          itemCount: itemRows.filter((i) => i.brandId === b.id).length,
        })),
      );
      const orders = await Promise.all(
        orderRows.map(async (o) => ({
          id: o.id,
          code: o.code,
          customerName: o.customerName,
          customerPhone: o.customerPhone,
          outletName: o.outletName,
          pickupTime: o.pickupTime,
          paymentMethodName: o.paymentMethodName,
          paymentProofUrl: o.paymentProofBlobKey
            ? await ctx.blobs.getUrl(o.paymentProofBlobKey)
            : null,
          total: o.total,
          status: o.status,
          stockCheck: o.stockCheck,
          stockCheckedAt: o.stockCheckedAt ? o.stockCheckedAt.toISOString() : null,
          statusUpdatedAt: o.statusUpdatedAt
            ? o.statusUpdatedAt.toISOString()
            : null,
          note: o.note,
          createdAt: o.createdAt.toISOString(),
          items: allLines
            .filter((l) => l.orderId === o.id)
            .map((l) => ({
              id: l.id,
              itemName: l.itemName,
              brandName: l.brandName,
              qty: l.qty,
              unitPrice: l.unitPrice,
              originalPrice: l.originalPrice,
              variantName: l.variantName,
              options: l.options,
              isUnavailable: l.isUnavailable,
            })),
        })),
      );
      return {
        brands,
        items: await Promise.all(
          itemRows.map(async (i) => ({
            id: i.id,
            brandId: i.brandId,
            name: i.name,
            category: i.category,
            description: i.description,
            originalPrice: i.originalPrice,
            salePrice: i.salePrice,
            isAvailable: i.isAvailable,
            imageUrl: i.imageBlobKey
              ? await ctx.blobs.getUrl(i.imageBlobKey)
              : null,
          })),
        ),
        variants: variantRows.map((v) => ({
          id: v.id,
          itemId: v.itemId,
          name: v.name,
          priceDelta: v.priceDelta,
        })),
        bundles: bundleRows.map((b) => ({
          id: b.id,
          brandId: b.brandId,
          name: b.name,
          description: b.description,
          price: b.price,
          originalPrice: b.originalPrice,
          isAvailable: b.isAvailable,
          items: bundleItemRows
            .filter((bi) => bi.bundleId === b.id)
            .map((bi) => ({
              itemId: bi.itemId,
              itemName: itemName.get(bi.itemId) ?? "",
              qty: bi.qty,
            })),
        })),
        outlets: outletRows.map((o) => ({
          id: o.id,
          brandId: o.brandId,
          name: o.name,
          city: o.city,
          isActive: o.isActive,
          openTime: o.openTime,
          closeTime: o.closeTime,
          isOpen: o.isOpen,
          priceAdjustPercent: o.priceAdjustPercent,
          isOpenNow: isOutletOpenNow(o),
          latitude: o.latitude,
          longitude: o.longitude,
        })),
        toppings: (await loadToppings(db)).map(toTopping),
        overrides: overrideRows.map((o) => ({
          itemId: o.itemId,
          outletId: o.outletId,
          originalPrice: o.originalPrice,
          salePrice: o.salePrice,
          stock: o.stock,
          isAvailable: o.isAvailable,
        })),
        cityPrices: cityPriceRows.map((c) => ({
          itemId: c.itemId,
          city: c.city,
          originalPrice: c.originalPrice,
          salePrice: c.salePrice,
        })),
        payments: paymentRows.map((m) => ({
          id: m.id,
          name: m.name,
          type: m.type,
          accountName: m.accountName,
          accountNumber: m.accountNumber,
          instructions: m.instructions,
          isActive: m.isActive,
        })),
        orders,
        adminWhatsapp: await getSetting(db, "admin_whatsapp"),
        priceSyncNote: await getSetting(db, "price_sync_note"),
        priceCheckedAt: await getSetting(db, "price_checked_at"),
        storeOpen: (await getSetting(db, "store_open")) !== "0",
        appearance: await getAppearance(db),
        stats,
      };
    },
  }),

  adminAddBrand: defineAction({
    description: "Adds a new brand catalog (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      name: z.string().trim().min(2).max(60),
      tagline: z.string().trim().max(120).default(""),
      accentColor: z.string().trim().min(4).max(9).default("#2B1A12"),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const slug =
        args.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") || `brand-${Date.now()}`;
      const inserted = await db
        .insert(schema.brands)
        .values({
          slug: `${slug}-${Math.floor(Math.random() * 10000)}`,
          name: args.name,
          tagline: args.tagline,
          accentColor: args.accentColor,
          sortOrder: 99,
        })
        .returning({ id: schema.brands.id });
      const brand = inserted[0];
      if (!brand) throw new Error("Gagal menambah brand.");
      ctx.invalidateQueries();
      return { id: brand.id };
    },
  }),

  adminUpdateBrand: defineAction({
    description: "Edits a brand's name, tagline, accent color, or active flag (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      brandId: z.number().int().positive(),
      name: z.string().trim().min(2).max(60).optional(),
      tagline: z.string().trim().max(120).optional(),
      accentColor: z.string().trim().min(4).max(9).optional(),
      isActive: z.boolean().optional(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      const patch: Partial<{
        name: string;
        tagline: string;
        accentColor: string;
        isActive: boolean;
      }> = {};
      if (args.name !== undefined) patch.name = args.name;
      if (args.tagline !== undefined) patch.tagline = args.tagline;
      if (args.accentColor !== undefined) patch.accentColor = args.accentColor;
      if (args.isActive !== undefined) patch.isActive = args.isActive;
      await db
        .update(schema.brands)
        .set(patch)
        .where(eq(schema.brands.id, args.brandId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSetBrandLogo: defineAction({
    description: "Uploads/replaces a brand logo image (admin). Stored as an owned blob.",
    request: z.object({
      token: z.string().min(1).max(200),
      brandId: z.number().int().positive(),
      dataBase64: z.string().min(10).max(6_000_000),
      mimeType: z.string().min(3).max(60),
    }),
    response: z.object({ logoUrl: z.string() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      if (!args.mimeType.startsWith("image/")) {
        throw new Error("File logo harus berupa gambar.");
      }
      const bytes = Buffer.from(args.dataBase64, "base64");
      const key = `brand-logo-${args.brandId}-${Date.now()}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db
        .update(schema.brands)
        .set({ logoBlobKey: key })
        .where(eq(schema.brands.id, args.brandId));
      ctx.invalidateQueries();
      return { logoUrl: await ctx.blobs.getUrl(key) };
    },
  }),

  adminRemoveBrandLogo: defineAction({
    description: "Removes a brand's uploaded logo (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      brandId: z.number().int().positive(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .update(schema.brands)
        .set({ logoBlobKey: null })
        .where(eq(schema.brands.id, args.brandId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSetItemImage: defineAction({
    description:
      "Uploads/replaces a menu item's photo (admin). Stored as an owned blob; replaces the seeded official brand photo for that item.",
    request: z.object({
      token: z.string().min(1).max(200),
      itemId: z.number().int().positive(),
      dataBase64: z.string().min(10).max(6_000_000),
      mimeType: z.string().min(3).max(60),
    }),
    response: z.object({ imageUrl: z.string() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      if (!args.mimeType.startsWith("image/")) {
        throw new Error("File foto harus berupa gambar.");
      }
      const bytes = Buffer.from(args.dataBase64, "base64");
      const key = `menu-photo-${args.itemId}-${Date.now()}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      await db
        .update(schema.menuItems)
        .set({ imageBlobKey: key })
        .where(eq(schema.menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { imageUrl: await ctx.blobs.getUrl(key) };
    },
  }),

  adminRemoveItemImage: defineAction({
    description:
      "Removes a menu item's photo (admin); the card falls back to the brand artwork.",
    request: z.object({
      token: z.string().min(1).max(200),
      itemId: z.number().int().positive(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .update(schema.menuItems)
        .set({ imageBlobKey: null })
        .where(eq(schema.menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSaveItem: defineAction({
    description:
      "Creates or updates a menu item, including its original (brand) price and the admin selling price (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      id: z.number().int().positive().optional(),
      brandId: z.number().int().positive(),
      name: z.string().trim().min(2).max(90),
      category: z.string().trim().min(1).max(40),
      description: z.string().trim().max(200).default(""),
      originalPrice: z.number().int().min(0).max(10_000_000),
      salePrice: z.number().int().min(0).max(10_000_000),
      isAvailable: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        brandId: args.brandId,
        name: args.name,
        category: args.category,
        description: args.description,
        originalPrice: args.originalPrice,
        salePrice: args.salePrice,
        isAvailable: args.isAvailable,
      };
      if (args.id) {
        await db
          .update(schema.menuItems)
          .set(values)
          .where(eq(schema.menuItems.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const inserted = await db
        .insert(schema.menuItems)
        .values({ ...values, sortOrder: 99 })
        .returning({ id: schema.menuItems.id });
      const item = inserted[0];
      if (!item) throw new Error("Gagal menyimpan menu.");
      ctx.invalidateQueries();
      return { id: item.id };
    },
  }),

  adminDeleteItem: defineAction({
    description: "Deletes a menu item from a brand catalog (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      itemId: z.number().int().positive(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .delete(schema.itemOutletPrices)
        .where(eq(schema.itemOutletPrices.itemId, args.itemId));
      await db
        .delete(schema.itemCityPrices)
        .where(eq(schema.itemCityPrices.itemId, args.itemId));
      await db
        .delete(schema.itemVariants)
        .where(eq(schema.itemVariants.itemId, args.itemId));
      await db
        .delete(schema.bundleItems)
        .where(eq(schema.bundleItems.itemId, args.itemId));
      await db
        .delete(schema.menuItems)
        .where(eq(schema.menuItems.id, args.itemId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSetItemVariants: defineAction({
    description:
      "Replaces a menu item's variant list (Regular/Large, Hot/Ice, etc.) with the given names and price deltas (admin). An empty list removes all variants from the item.",
    request: z.object({
      token: z.string().min(1).max(200),
      itemId: z.number().int().positive(),
      variants: z
        .array(
          z.object({
            name: z.string().trim().min(1).max(40),
            priceDelta: z.number().int().min(-100_000).max(1_000_000),
          }),
        )
        .max(12),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      const itemRows = await db
        .select()
        .from(schema.menuItems)
        .where(eq(schema.menuItems.id, args.itemId))
        .limit(1);
      if (!itemRows[0]) throw new Error("Menu tidak ditemukan.");
      await db
        .delete(schema.itemVariants)
        .where(eq(schema.itemVariants.itemId, args.itemId));
      for (const [vi, v] of args.variants.entries()) {
        await db.insert(schema.itemVariants).values({
          itemId: args.itemId,
          name: v.name,
          priceDelta: v.priceDelta,
          sortOrder: vi,
        });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSaveBundle: defineAction({
    description:
      "Creates or updates a hemat bundle: name, description, bundle price, struck-through normal total, availability, and its component items with quantities (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      id: z.number().int().positive().optional(),
      brandId: z.number().int().positive(),
      name: z.string().trim().min(2).max(90),
      description: z.string().trim().max(200).default(""),
      price: z.number().int().min(0).max(10_000_000),
      originalPrice: z.number().int().min(0).max(10_000_000),
      isAvailable: z.boolean().default(true),
      items: z
        .array(
          z.object({
            itemId: z.number().int().positive(),
            qty: z.number().int().min(1).max(20),
          }),
        )
        .min(1)
        .max(20),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        brandId: args.brandId,
        name: args.name,
        description: args.description,
        price: args.price,
        originalPrice: args.originalPrice,
        isAvailable: args.isAvailable,
      };
      let bundleId = args.id;
      if (bundleId) {
        await db
          .update(schema.bundles)
          .set(values)
          .where(eq(schema.bundles.id, bundleId));
      } else {
        const inserted = await db
          .insert(schema.bundles)
          .values({ ...values, sortOrder: 99 })
          .returning({ id: schema.bundles.id });
        bundleId = inserted[0]?.id;
        if (!bundleId) throw new Error("Gagal menyimpan paket bundling.");
      }
      await db
        .delete(schema.bundleItems)
        .where(eq(schema.bundleItems.bundleId, bundleId));
      for (const c of args.items) {
        await db.insert(schema.bundleItems).values({
          bundleId,
          itemId: c.itemId,
          qty: c.qty,
        });
      }
      ctx.invalidateQueries();
      return { id: bundleId };
    },
  }),

  adminDeleteBundle: defineAction({
    description: "Deletes a hemat bundle and its component list (admin). Past orders keep their bundle name snapshot.",
    request: z.object({
      token: z.string().min(1).max(200),
      bundleId: z.number().int().positive(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .update(schema.orderItems)
        .set({ bundleId: null })
        .where(eq(schema.orderItems.bundleId, args.bundleId));
      await db
        .delete(schema.bundleItems)
        .where(eq(schema.bundleItems.bundleId, args.bundleId));
      await db
        .delete(schema.bundles)
        .where(eq(schema.bundles.id, args.bundleId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSaveOutlet: defineAction({
    description:
      "Creates or updates an outlet for a brand (name, city, active flag, operating hours, the manual open/closed switch, and the outlet-wide price adjustment percent applied to prices not overridden per item) (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      id: z.number().int().positive().optional(),
      brandId: z.number().int().positive(),
      name: z.string().trim().min(2).max(60),
      city: z.string().trim().max(60).default(""),
      isActive: z.boolean().default(true),
      openTime: z
        .string()
        .regex(/^\d{2}:\d{2}$/, "Format jam HH:MM")
        .default("07:00"),
      closeTime: z
        .string()
        .regex(/^\d{2}:\d{2}$/, "Format jam HH:MM")
        .default("22:00"),
      isOpen: z.boolean().default(true),
      priceAdjustPercent: z.number().int().min(-50).max(200).default(0),
      // Titik lokasi outlet. Dikosongkan (null) = hapus lokasi; tidak
      // dikirim = lokasi lama tetap.
      latitude: z.number().min(-90).max(90).nullable().optional(),
      longitude: z.number().min(-180).max(180).nullable().optional(),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        brandId: args.brandId,
        name: args.name,
        city: args.city,
        isActive: args.isActive,
        openTime: args.openTime,
        closeTime: args.closeTime,
        isOpen: args.isOpen,
        priceAdjustPercent: args.priceAdjustPercent,
        ...(args.latitude !== undefined || args.longitude !== undefined
          ? locationValues(args.latitude, args.longitude)
          : {}),
      };
      if (args.id) {
        await db
          .update(schema.outlets)
          .set(values)
          .where(eq(schema.outlets.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const inserted = await db
        .insert(schema.outlets)
        .values({ ...values, sortOrder: 99 })
        .returning({ id: schema.outlets.id });
      const outlet = inserted[0];
      if (!outlet) throw new Error("Gagal menyimpan outlet.");
      ctx.invalidateQueries();
      return { id: outlet.id };
    },
  }),

  adminSetOutletLocations: defineAction({
    description:
      "Sets the map location (latitude/longitude) of many outlets at once, e.g. from a pasted list of outlet names and Google Maps links (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      entries: z
        .array(
          z.object({
            outletId: z.number().int().positive(),
            latitude: z.number().min(-90).max(90),
            longitude: z.number().min(-180).max(180),
          }),
        )
        .min(1)
        .max(3000),
    }),
    response: z.object({ updated: z.number() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      let updated = 0;
      for (const e of args.entries) {
        const res = await db
          .update(schema.outlets)
          .set(locationValues(e.latitude, e.longitude))
          .where(eq(schema.outlets.id, e.outletId))
          .returning({ id: schema.outlets.id });
        updated += res.length;
      }
      ctx.invalidateQueries();
      return { updated };
    },
  }),

  adminSaveTopping: defineAction({
    description:
      "Creates or updates a topping for a brand (name, price added to the drink, available flag) (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      id: z.number().int().positive().optional(),
      brandId: z.number().int().positive(),
      name: z.string().trim().min(2).max(40),
      price: z.number().int().min(0).max(100000),
      isAvailable: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        brandId: args.brandId,
        name: args.name,
        price: args.price,
        isAvailable: args.isAvailable,
      };
      if (args.id) {
        await db
          .update(schema.toppings)
          .set(values)
          .where(eq(schema.toppings.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const inserted = await db
        .insert(schema.toppings)
        .values(values)
        .returning({ id: schema.toppings.id });
      const row = inserted[0];
      if (!row) throw new Error("Gagal menyimpan topping.");
      ctx.invalidateQueries();
      return { id: row.id };
    },
  }),

  adminDeleteTopping: defineAction({
    description: "Deletes a topping (admin). Past orders keep its name and price.",
    request: z.object({
      token: z.string().min(1).max(200),
      toppingId: z.number().int().positive(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .delete(schema.toppings)
        .where(eq(schema.toppings.id, args.toppingId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminDeleteOutlet: defineAction({
    description:
      "Deletes an outlet and all of its per-item price/stock overrides (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      outletId: z.number().int().positive(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .delete(schema.itemOutletPrices)
        .where(eq(schema.itemOutletPrices.outletId, args.outletId));
      await db
        .delete(schema.outlets)
        .where(eq(schema.outlets.id, args.outletId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSetItemOutlet: defineAction({
    description:
      "Sets (or clears, when all price/stock fields are null and the item stays available) one menu item's per-outlet override: original price, selling price, stock (null = untracked), and whether the item is sold at that outlet (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      itemId: z.number().int().positive(),
      outletId: z.number().int().positive(),
      originalPrice: z.number().int().min(0).max(10_000_000).nullable(),
      salePrice: z.number().int().min(0).max(10_000_000).nullable(),
      stock: z.number().int().min(0).max(100_000).nullable(),
      isAvailable: z.boolean(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      const itemRows = await db
        .select()
        .from(schema.menuItems)
        .where(eq(schema.menuItems.id, args.itemId))
        .limit(1);
      const outletRows = await db
        .select()
        .from(schema.outlets)
        .where(eq(schema.outlets.id, args.outletId))
        .limit(1);
      const item = itemRows[0];
      const outlet = outletRows[0];
      if (!item || !outlet || outlet.brandId !== item.brandId) {
        throw new Error("Menu atau outlet tidak ditemukan untuk brand ini.");
      }
      const isDefault =
        args.originalPrice === null &&
        args.salePrice === null &&
        args.stock === null &&
        args.isAvailable;
      if (isDefault) {
        await db
          .delete(schema.itemOutletPrices)
          .where(
            and(
              eq(schema.itemOutletPrices.itemId, args.itemId),
              eq(schema.itemOutletPrices.outletId, args.outletId),
            ),
          );
      } else {
        await db
          .insert(schema.itemOutletPrices)
          .values({
            itemId: args.itemId,
            outletId: args.outletId,
            originalPrice: args.originalPrice,
            salePrice: args.salePrice,
            stock: args.stock,
            isAvailable: args.isAvailable,
          })
          .onConflictDoUpdate({
            target: [
              schema.itemOutletPrices.itemId,
              schema.itemOutletPrices.outletId,
            ],
            set: {
              originalPrice: args.originalPrice,
              salePrice: args.salePrice,
              stock: args.stock,
              isAvailable: args.isAvailable,
            },
          });
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSetCityPrices: defineAction({
    description:
      "Saves a batch of per-city price overrides for one brand and one city (admin): each entry sets an item's original and/or selling price for every outlet of that brand in that city; an entry with both prices null clears the item's city override so it falls back to the base catalog price. City prices win over the outlet percent adjustment and base prices, but lose to per-outlet overrides.",
    request: z.object({
      token: z.string().min(1).max(200),
      brandId: z.number().int().positive(),
      city: z.string().trim().min(1).max(120),
      entries: z
        .array(
          z.object({
            itemId: z.number().int().positive(),
            originalPrice: z.number().int().min(0).max(10_000_000).nullable(),
            salePrice: z.number().int().min(0).max(10_000_000).nullable(),
          }),
        )
        .max(400),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      const cityOutlets = await db
        .select()
        .from(schema.outlets)
        .where(
          and(
            eq(schema.outlets.brandId, args.brandId),
            eq(schema.outlets.city, args.city),
          ),
        )
        .limit(1);
      if (cityOutlets.length === 0) {
        throw new Error(
          `Brand ini tidak punya outlet di kota "${args.city}".`,
        );
      }
      const brandItems = await db
        .select()
        .from(schema.menuItems)
        .where(eq(schema.menuItems.brandId, args.brandId));
      const validItemIds = new Set(brandItems.map((i) => i.id));
      for (const entry of args.entries) {
        if (!validItemIds.has(entry.itemId)) {
          throw new Error("Ada menu yang bukan milik brand ini.");
        }
        if (entry.originalPrice === null && entry.salePrice === null) {
          await db
            .delete(schema.itemCityPrices)
            .where(
              and(
                eq(schema.itemCityPrices.itemId, entry.itemId),
                eq(schema.itemCityPrices.city, args.city),
              ),
            );
        } else {
          await db
            .insert(schema.itemCityPrices)
            .values({
              itemId: entry.itemId,
              city: args.city,
              originalPrice: entry.originalPrice,
              salePrice: entry.salePrice,
            })
            .onConflictDoUpdate({
              target: [schema.itemCityPrices.itemId, schema.itemCityPrices.city],
              set: {
                originalPrice: entry.originalPrice,
                salePrice: entry.salePrice,
              },
            });
        }
      }
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminBulkSetSalePrice: defineAction({
    description:
      "Bulk selling-price change (admin): sets the selling price of every menu item whose original price equals the given amount — optionally limited to one brand — across all cities at once. Updates the items' base selling price plus every per-city and per-outlet price row whose effective original price matches (an explicitly stored original price, or the item's base original price when the row stores none), so the new selling price applies in every city without editing items one by one. Original prices themselves are never changed.",
    request: z.object({
      token: z.string().min(1).max(200),
      brandId: z.number().int().positive().nullable().default(null),
      originalPrice: z.number().int().min(0).max(10_000_000),
      newSalePrice: z.number().int().min(0).max(10_000_000),
    }),
    response: z.object({
      ok: z.literal(true),
      itemsUpdated: z.number(),
      cityRowsUpdated: z.number(),
      outletRowsUpdated: z.number(),
    }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const allItems = await db.select().from(schema.menuItems);
      // Menu dalam cakupan filter brand; harga asli efektif sebuah baris
      // harga = harga asli yang tersimpan di baris itu, atau harga asli
      // dasar menunya bila baris tidak menyimpannya.
      const inScope = new Map(
        allItems
          .filter((i) => args.brandId === null || i.brandId === args.brandId)
          .map((i) => [i.id, i]),
      );
      let itemsUpdated = 0;
      for (const item of inScope.values()) {
        if (item.originalPrice !== args.originalPrice) continue;
        if (item.salePrice !== args.newSalePrice) {
          await db
            .update(schema.menuItems)
            .set({ salePrice: args.newSalePrice })
            .where(eq(schema.menuItems.id, item.id));
          itemsUpdated += 1;
        }
      }
      const cityRows = await db.select().from(schema.itemCityPrices);
      let cityRowsUpdated = 0;
      for (const row of cityRows) {
        const item = inScope.get(row.itemId);
        if (!item) continue;
        const effectiveOriginal = row.originalPrice ?? item.originalPrice;
        if (effectiveOriginal !== args.originalPrice) continue;
        if (row.salePrice !== args.newSalePrice) {
          await db
            .update(schema.itemCityPrices)
            .set({ salePrice: args.newSalePrice })
            .where(eq(schema.itemCityPrices.id, row.id));
          cityRowsUpdated += 1;
        }
      }
      const outletRows = await db.select().from(schema.itemOutletPrices);
      let outletRowsUpdated = 0;
      for (const row of outletRows) {
        const item = inScope.get(row.itemId);
        if (!item) continue;
        const effectiveOriginal = row.originalPrice ?? item.originalPrice;
        if (effectiveOriginal !== args.originalPrice) continue;
        if (row.salePrice !== args.newSalePrice) {
          await db
            .update(schema.itemOutletPrices)
            .set({ salePrice: args.newSalePrice })
            .where(eq(schema.itemOutletPrices.id, row.id));
          outletRowsUpdated += 1;
        }
      }
      ctx.invalidateQueries();
      return {
        ok: true as const,
        itemsUpdated,
        cityRowsUpdated,
        outletRowsUpdated,
      };
    },
  }),

  adminSavePaymentMethod: defineAction({
    description:
      "Creates or updates a payment method (QRIS/bank/e-wallet) with account name, number, and instructions (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      id: z.number().int().positive().optional(),
      name: z.string().trim().min(2).max(50),
      type: z.enum(["qris", "bank", "ewallet"]),
      accountName: z.string().trim().max(80).default(""),
      accountNumber: z.string().trim().max(60).default(""),
      instructions: z.string().trim().max(300).default(""),
      isActive: z.boolean().default(true),
    }),
    response: z.object({ id: z.number() }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const values = {
        name: args.name,
        type: args.type,
        accountName: args.accountName,
        accountNumber: args.accountNumber,
        instructions: args.instructions,
        isActive: args.isActive,
      };
      if (args.id) {
        await db
          .update(schema.paymentMethods)
          .set(values)
          .where(eq(schema.paymentMethods.id, args.id));
        ctx.invalidateQueries();
        return { id: args.id };
      }
      const inserted = await db
        .insert(schema.paymentMethods)
        .values({ ...values, sortOrder: 99 })
        .returning({ id: schema.paymentMethods.id });
      const method = inserted[0];
      if (!method) throw new Error("Gagal menyimpan metode pembayaran.");
      ctx.invalidateQueries();
      return { id: method.id };
    },
  }),

  adminDeletePaymentMethod: defineAction({
    description: "Deletes a payment method (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      methodId: z.number().int().positive(),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .delete(schema.paymentMethods)
        .where(eq(schema.paymentMethods.id, args.methodId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminUpdateOrderStatus: defineAction({
    description:
      "Updates an order's status (pending/processing/ready/done/cancelled) (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      orderId: z.number().int().positive(),
      status: z.enum(ORDER_STATUSES),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await db
        .update(schema.orders)
        .set({ status: args.status, statusUpdatedAt: new Date() })
        .where(eq(schema.orders.id, args.orderId));
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminCheckOrderStock: defineAction({
    description:
      "Records the admin's availability check for an order (admin checked the brand's own app): marks which order lines are sold out, sets the order's stock-check result, and optionally mirrors it to the catalog for that outlet (sold-out lines get stock 0 there; lines found available clear a stock-0 mark).",
    request: z.object({
      token: z.string().min(1).max(200),
      orderId: z.number().int().positive(),
      unavailableLineIds: z.array(z.number().int().positive()).max(200),
      updateCatalog: z.boolean(),
    }),
    response: z.object({
      ok: z.literal(true),
      stockCheck: z.enum(["available", "partial", "unavailable"]),
      catalogUpdated: z.number(),
    }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const [order] = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.id, args.orderId));
      if (!order) throw new Error("Pesanan tidak ditemukan.");
      const lines = await db
        .select()
        .from(schema.orderItems)
        .where(eq(schema.orderItems.orderId, order.id));
      if (lines.length === 0) throw new Error("Pesanan ini tidak punya item.");
      const soldOut = new Set(
        args.unavailableLineIds.filter((id) => lines.some((l) => l.id === id)),
      );
      for (const l of lines) {
        await db
          .update(schema.orderItems)
          .set({ isUnavailable: soldOut.has(l.id) })
          .where(eq(schema.orderItems.id, l.id));
      }
      const stockCheck =
        soldOut.size === 0
          ? ("available" as const)
          : soldOut.size === lines.length
            ? ("unavailable" as const)
            : ("partial" as const);
      await db
        .update(schema.orders)
        .set({ stockCheck, stockCheckedAt: new Date() })
        .where(eq(schema.orders.id, order.id));

      let catalogUpdated = 0;
      if (args.updateCatalog && order.outletId !== null) {
        const outletId = order.outletId;
        // Baris paket bundling tidak punya itemId; hanya menu biasa.
        const byItem = new Map<number, boolean>();
        for (const l of lines) {
          if (l.itemId === null) continue;
          const out = soldOut.has(l.id);
          byItem.set(l.itemId, (byItem.get(l.itemId) ?? false) || out);
        }
        for (const [itemId, isSoldOut] of byItem) {
          const [existing] = await db
            .select()
            .from(schema.itemOutletPrices)
            .where(
              and(
                eq(schema.itemOutletPrices.itemId, itemId),
                eq(schema.itemOutletPrices.outletId, outletId),
              ),
            );
          if (isSoldOut) {
            if (existing) {
              if (existing.stock !== 0) {
                await db
                  .update(schema.itemOutletPrices)
                  .set({ stock: 0 })
                  .where(eq(schema.itemOutletPrices.id, existing.id));
                catalogUpdated += 1;
              }
            } else {
              await db
                .insert(schema.itemOutletPrices)
                .values({ itemId, outletId, stock: 0, isAvailable: true });
              catalogUpdated += 1;
            }
          } else if (existing && existing.stock === 0) {
            // Ternyata ada lagi: kembalikan ke "tidak dilacak".
            await db
              .update(schema.itemOutletPrices)
              .set({ stock: null })
              .where(eq(schema.itemOutletPrices.id, existing.id));
            catalogUpdated += 1;
          }
        }
      }
      ctx.invalidateQueries();
      return { ok: true as const, stockCheck, catalogUpdated };
    },
  }),

  trackOrder: defineAction({
    description:
      "Public order tracking: returns one order's status, stock-check result and lines when the order code and the WhatsApp number used at checkout both match. No login needed.",
    request: z.object({
      code: z.string().trim().min(4).max(20),
      phone: z.string().trim().min(9).max(20),
    }),
    response: z.object({
      order: z.object({
        code: z.string(),
        customerName: z.string(),
        outletName: z.string(),
        pickupTime: z.string(),
        paymentMethodName: z.string(),
        hasPaymentProof: z.boolean(),
        total: z.number(),
        status: z.string(),
        stockCheck: z.string(),
        stockCheckedAt: z.string().nullable(),
        statusUpdatedAt: z.string().nullable(),
        createdAt: z.string(),
        items: z.array(
          z.object({
            itemName: z.string(),
            brandName: z.string(),
            variantName: z.string(),
            options: z.string(),
            qty: z.number(),
            unitPrice: z.number(),
            isUnavailable: z.boolean(),
          }),
        ),
      }),
    }),
    async handler(ctx, args) {
      const db = ctx.db<typeof schema>();
      const code = args.code.trim().toUpperCase();
      const [o] = await db
        .select()
        .from(schema.orders)
        .where(eq(schema.orders.code, code));
      // Pesan yang sama untuk kode salah atau nomor salah, supaya kode
      // pesanan orang lain tidak bisa ditebak-tebak.
      const notFound = "Pesanan tidak ditemukan. Periksa kode pesanan dan nomor WhatsApp yang dipakai saat checkout.";
      if (!o) throw new Error(notFound);
      if (phoneKey(o.customerPhone) !== phoneKey(args.phone)) {
        throw new Error(notFound);
      }
      const lines = await db
        .select()
        .from(schema.orderItems)
        .where(eq(schema.orderItems.orderId, o.id));
      return {
        order: {
          code: o.code,
          customerName: o.customerName,
          outletName: o.outletName,
          pickupTime: o.pickupTime,
          paymentMethodName: o.paymentMethodName,
          hasPaymentProof: o.paymentProofBlobKey !== null,
          total: o.total,
          status: o.status,
          stockCheck: o.stockCheck,
          stockCheckedAt: o.stockCheckedAt ? o.stockCheckedAt.toISOString() : null,
          statusUpdatedAt: o.statusUpdatedAt
            ? o.statusUpdatedAt.toISOString()
            : null,
          createdAt: o.createdAt.toISOString(),
          items: lines.map((l) => ({
            itemName: l.itemName,
            brandName: l.brandName,
            variantName: l.variantName,
            options: l.options,
            qty: l.qty,
            unitPrice: l.unitPrice,
            isUnavailable: l.isUnavailable,
          })),
        },
      };
    },
  }),

  adminSaveSettings: defineAction({
    description:
      "Saves the admin WhatsApp number (order destination), the price-sync note shown in the catalog, and the global store open/closed switch (admin).",
    request: z.object({
      token: z.string().min(1).max(200),
      adminWhatsapp: z.string().trim().min(9).max(20),
      priceSyncNote: z.string().trim().max(400),
      storeOpen: z.boolean().default(true),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await setSetting(db, "admin_whatsapp", args.adminWhatsapp.replace(/[^0-9]/g, ""));
      await setSetting(db, "price_sync_note", args.priceSyncNote);
      await setSetting(db, "store_open", args.storeOpen ? "1" : "0");
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  adminSaveAppearance: defineAction({
    description:
      "Saves the storefront appearance settings (admin): store name and tagline, the welcome/opening message (title, body, button label), the promo banner text, the accent color, the catalog layout (grid or list), and whether struck-through original prices are shown. Changes apply to the customer catalog immediately.",
    request: z.object({
      token: z.string().min(1).max(200),
      storeName: z.string().trim().min(2).max(60),
      storeTagline: z.string().trim().max(160).default(""),
      welcomeTitle: z.string().trim().min(3).max(120),
      welcomeMessage: z.string().trim().max(600).default(""),
      welcomeButton: z.string().trim().min(2).max(40),
      promoText: z.string().trim().max(200).default(""),
      accentColor: z
        .string()
        .trim()
        .regex(/^#[0-9a-fA-F]{6}$/, "Warna harus format hex, contoh #1e3a5f"),
      theme: z.enum(THEME_IDS).default("navy"),
      catalogLayout: z.enum(["grid", "list"]),
      showOriginalPrice: z.boolean().default(true),
    }),
    response: okResponse,
    async handler(ctx, args): Promise<z.infer<typeof okResponse>> {
      const db = await requireAdmin(ctx, args.token);
      await setSetting(db, "store_name", args.storeName);
      await setSetting(db, "store_tagline", args.storeTagline);
      await setSetting(db, "welcome_title", args.welcomeTitle);
      await setSetting(db, "welcome_message", args.welcomeMessage);
      await setSetting(db, "welcome_button", args.welcomeButton);
      await setSetting(db, "promo_text", args.promoText);
      await setSetting(db, "theme", args.theme);
      // Tema preset menentukan warna aksennya sendiri; tema "custom"
      // memakai warna aksen bebas yang dikirim admin.
      await setSetting(
        db,
        "accent_color",
        args.theme === "custom"
          ? args.accentColor.toLowerCase()
          : THEME_ACCENTS[args.theme],
      );
      await setSetting(db, "catalog_layout", args.catalogLayout);
      await setSetting(
        db,
        "show_original_price",
        args.showOriginalPrice ? "1" : "0",
      );
      ctx.invalidateQueries();
      return { ok: true };
    },
  }),

  refreshPrices: defineAction({
    description:
      "Live price sync (admin): searches the web for each brand's currently published menu prices, distills the results, and updates the matching items' original (brand) prices. Records when the check ran and how many items were updated. Brands publish no public price API, so this is a best-effort check against published menu/delivery listings — items whose price cannot be confirmed keep their previous value.",
    request: z.object({ token: z.string().min(1).max(200) }),
    response: z.object({
      checkedAt: z.string(),
      updatedCount: z.number(),
      checkedBrands: z.number(),
    }),
    async handler(ctx, args) {
      const db = await requireAdmin(ctx, args.token);
      const brandRows = await db
        .select()
        .from(schema.brands)
        .orderBy(asc(schema.brands.sortOrder), asc(schema.brands.id));
      const itemRows = await db.select().from(schema.menuItems);
      let updatedCount = 0;
      let checkedBrands = 0;
      for (const brand of brandRows) {
        const brandItems = itemRows.filter((i) => i.brandId === brand.id);
        if (brandItems.length === 0) continue;
        try {
          const searchResult = await ctx.tool.web_search(
            `daftar harga menu ${brand.name} terbaru harga resmi`,
          );
          const rawContent: unknown =
            (searchResult as { content?: unknown })?.content ?? searchResult;
          const searchText = (
            typeof rawContent === "string"
              ? rawContent
              : JSON.stringify(rawContent)
          ).slice(0, 12000);
          const found = await ctx.inference.complete(
            `Ekstrak harga menu ${brand.name} dari hasil pencarian web di bawah ini. Ambil harga (dalam Rupiah, angka saja tanpa titik) hanya untuk menu-menu berikut dan hanya bila harga persisnya disebut jelas di hasil pencarian: ${brandItems.map((i) => i.name).join("; ")}. Abaikan menu yang harganya tidak disebut.\n\nHasil pencarian:\n${searchText}`,
            {
              schema: z.object({
                prices: z.array(
                  z.object({
                    name: z.string(),
                    price: z.number(),
                  }),
                ),
              }),
            },
          );
          checkedBrands += 1;
          for (const p of found.prices) {
            const item = brandItems.find(
              (i) => i.name.toLowerCase() === p.name.trim().toLowerCase(),
            );
            if (
              item &&
              Number.isFinite(p.price) &&
              p.price >= 1000 &&
              p.price <= 1_000_000 &&
              p.price !== item.originalPrice
            ) {
              await db
                .update(schema.menuItems)
                .set({ originalPrice: Math.round(p.price) })
                .where(eq(schema.menuItems.id, item.id));
              item.originalPrice = Math.round(p.price);
              updatedCount += 1;
            }
          }
        } catch {
          // Satu brand gagal dicek tidak menggagalkan brand lain; harga
          // lama dipertahankan dan dilaporkan apa adanya lewat checkedAt.
        }
      }
      const checkedAt = new Date().toISOString();
      await setSetting(db, "price_checked_at", checkedAt);
      ctx.invalidateQueries();
      return { checkedAt, updatedCount, checkedBrands };
    },
  }),
} satisfies ActionsModule;
