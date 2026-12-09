import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  SafeAreaTopScrim,
  fileToBase64,
  setFailureNoticeText,
} from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Clock,
  Info,
  LocateFixed,
  MapPin,
  Minus,
  Package,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBasket,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { api, type ApiResponse } from "./api";
import { MENU_PHOTOS } from "./menuPhotos";
import type { Actions } from "../../server/src/actions";
import { AdminPanel } from "./AdminPanel";
import kenanganArt from "./assets/kenangan.webp";
import janjiArt from "./assets/janji.webp";
import foreArt from "./assets/fore.webp";
import qrisPoster from "./assets/qris-poster.jpeg";

const FIELDS = actionFields<typeof Actions>();

setFailureNoticeText((error) =>
  error instanceof Error && error.message
    ? error.message
    : "Terjadi kendala. Periksa koneksi lalu coba lagi.",
);

const BRAND_ART: Record<string, string> = {
  "kopi-kenangan": kenanganArt,
  "janji-jiwa": janjiArt,
  "fore-coffee": foreArt,
};

type Catalog = ApiResponse<typeof api, "getCatalog">;
type Brand = Catalog["brands"][number];
type Item = Catalog["items"][number];
type Variant = Catalog["variants"][number];
type Bundle = Catalog["bundles"][number];
type Outlet = Catalog["outlets"][number];
type Topping = Catalog["toppings"][number];
type Override = Catalog["overrides"][number];
type CityPrice = Catalog["cityPrices"][number];
type Appearance = Catalog["appearance"];
// Item setelah harga/stok outlet yang dipilih diterapkan: harga efektif,
// stok terlacak (null = tidak dilacak), dan flag dijual di outlet ini.
type EffectiveItem = Item & { stock: number | null; soldAtOutlet: boolean };
type Method = ApiResponse<typeof api, "listPaymentMethods">["methods"][number];
type MyOrder = ApiResponse<typeof api, "listMyOrders">["orders"][number];
type Customer = { id: number; name: string; phone: string };

type View = "katalog" | "checkout" | "akun" | "pesanan" | "admin";
// Keranjang disimpan sebagai peta kunci baris -> jumlah. Kunci baris menu:
// "i:{itemId}:{variantId|0}[:{gula}:{es}[:{toppingId.toppingId}]]"; kunci baris paket bundling:
// "b:{bundleId}". Varian atau pilihan gula/es yang berbeda dari menu yang
// sama adalah baris keranjang yang berbeda. Gula/es "normal" tidak ditulis,
// jadi kunci lama tetap terbaca.
export type DrinkLevel = "normal" | "less" | "none";
const DRINK_LEVELS: DrinkLevel[] = ["normal", "less", "none"];
function asDrinkLevel(v: string | undefined): DrinkLevel {
  return v === "less" || v === "none" ? v : "normal";
}
export function itemCartKey(
  itemId: number,
  variantId: number | null,
  sugar: DrinkLevel = "normal",
  ice: DrinkLevel = "normal",
  toppingIds: number[] = [],
): string {
  const base = `i:${itemId}:${variantId ?? 0}`;
  const tops = [...new Set(toppingIds)].sort((a, b) => a - b);
  if (sugar === "normal" && ice === "normal" && tops.length === 0) return base;
  return tops.length > 0
    ? `${base}:${sugar}:${ice}:${tops.join(".")}`
    : `${base}:${sugar}:${ice}`;
}
// Teks pilihan minuman, sama dengan yang disimpan server di pesanan.
export function drinkOptionsLabel(
  sugar: DrinkLevel,
  ice: DrinkLevel,
  toppings: { name: string }[] = [],
): string {
  const parts: string[] = [];
  if (sugar === "less") parts.push("Less sugar");
  if (sugar === "none") parts.push("Tanpa gula");
  if (ice === "less") parts.push("Less ice");
  if (ice === "none") parts.push("Tanpa es");
  for (const t of toppings) parts.push(`+ ${t.name}`);
  return parts.join(", ");
}
function lineOptionsLabel(line: CartLine): string {
  return line.kind === "item"
    ? drinkOptionsLabel(line.sugar, line.ice, line.toppings)
    : "";
}
function toppingsTotal(toppings: { price: number }[]): number {
  return toppings.reduce((s, t) => s + t.price, 0);
}
function isIcedVariant(v: { name: string } | null): boolean {
  return v === null || /\bice\b|\bes\b|iced/i.test(v.name);
}
// Jarak garis lurus (km) antara dua titik lintang/bujur.
export function distanceKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number },
): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
export function formatKm(km: number): string {
  return km < 1
    ? `${Math.max(10, Math.round((km * 1000) / 10) * 10)} m`
    : `${km.toLocaleString("id-ID", { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;
}
function outletDistance(
  o: { latitude: number | null; longitude: number | null },
  from: { lat: number; lng: number } | null,
): number | null {
  if (!from || o.latitude === null || o.longitude === null) return null;
  return distanceKm(from, { lat: o.latitude, lng: o.longitude });
}
// Nama kota/kabupaten dinormalkan untuk dicocokkan: "Kota Bekasi",
// "Bekasi Kota" dan "Bekasi" sama-sama jadi "bekasi"; "Kabupaten Bogor"
// jadi "bogor".
export function normCity(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/[.,]/g, " ")
    .replace(/\b(kota administrasi|kota adm|kabupaten|kab|kota|city|regency)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
// Mencocokkan nama-nama wilayah dari peta dengan daftar kota outlet.
// Yang lebih spesifik (kota, lalu kabupaten, lalu provinsi) diutamakan.
function cityKind(raw: string): "kota" | "kab" | "none" {
  const t = raw.toLowerCase();
  if (/\bkota\b|\bcity\b/.test(t)) return "kota";
  if (/\bkabupaten\b|\bkab\b|\bregency\b/.test(t)) return "kab";
  return "none";
}
export function matchOutletCity(
  placeNames: string[],
  outletCities: string[],
): string | null {
  for (const name of placeNames) {
    const base = normCity(name);
    if (!base) continue;
    const same = outletCities.filter((c) => normCity(c) === base);
    if (same.length === 0) continue;
    // "Kabupaten Bekasi" -> "Bekasi" (bukan "Bekasi Kota"), dan sebaliknya.
    const kind = cityKind(name);
    const order =
      kind === "kab"
        ? (["kab", "none", "kota"] as const)
        : (["kota", "none", "kab"] as const);
    for (const k of order) {
      const hit = same.find((c) => cityKind(c) === k);
      if (hit) return hit;
    }
  }
  return null;
}
type ReverseGeo = { label: string; names: string[] };
const reverseGeoCache = new Map<string, ReverseGeo>();
// Nama wilayah dari titik lokasi lewat OpenStreetMap (Nominatim). Dipanggil
// sekali per tombol, dari browser pelanggan sendiri.
async function reverseGeocode(lat: number, lng: number): Promise<ReverseGeo> {
  const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
  const cached = reverseGeoCache.get(key);
  if (cached) return cached;
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=id&lat=${lat}&lon=${lng}`;
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  if (!res.ok) throw new Error(`reverse ${res.status}`);
  const body = (await res.json()) as {
    address?: Record<string, string | undefined>;
  };
  const a = body.address ?? {};
  const names = [
    a.city,
    a.town,
    a.municipality,
    a.city_district,
    a.county,
    a.state_district,
    a.state,
  ].filter((x): x is string => typeof x === "string" && x.length > 0);
  const out = { label: names[0] ?? "", names };
  reverseGeoCache.set(key, out);
  return out;
}
// Link Google Maps resmi (Maps URLs): membuka peta di HP pelanggan dan
// mencari outlet brand di sekitar lokasinya.
export function mapsSearchUrl(
  query: string,
  near: { lat: number; lng: number } | null,
): string {
  const q = encodeURIComponent(query);
  return near
    ? `https://www.google.com/maps/search/${q}/@${near.lat.toFixed(5)},${near.lng.toFixed(5)},14z`
    : `https://www.google.com/maps/search/?api=1&query=${q}`;
}
export function outletMapsUrl(
  brandName: string,
  o: { name: string; city: string; latitude: number | null; longitude: number | null },
): string {
  return o.latitude !== null && o.longitude !== null
    ? `https://www.google.com/maps/search/?api=1&query=${o.latitude},${o.longitude}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${brandName} ${o.name} ${o.city}`.trim())}`;
}
export function bundleCartKey(bundleId: number): string {
  return `b:${bundleId}`;
}
type CartLine =
  | {
      key: string;
      kind: "item";
      item: EffectiveItem;
      variant: Variant | null;
      sugar: DrinkLevel;
      ice: DrinkLevel;
      toppings: Topping[];
      qty: number;
    }
  | { key: string; kind: "bundle"; bundle: Bundle; qty: number };

export function lineUnitPrice(line: CartLine): number {
  return line.kind === "item"
    ? line.item.salePrice +
        (line.variant?.priceDelta ?? 0) +
        toppingsTotal(line.toppings)
    : line.bundle.price;
}
export function lineUnitOriginal(line: CartLine): number {
  return line.kind === "item"
    ? line.item.originalPrice +
        (line.variant?.priceDelta ?? 0) +
        toppingsTotal(line.toppings)
    : line.bundle.originalPrice;
}
type PlacedLine = {
  name: string;
  brandName: string;
  variantName: string;
  options: string;
  qty: number;
  salePrice: number;
};
type PlacedOrder = {
  code: string;
  total: number;
  adminWhatsapp: string;
  name: string;
  phone: string;
  paymentName: string;
  outletName: string;
  pickupTime: string;
  note: string;
  lines: PlacedLine[];
};

const CUSTOMER_TOKEN_KEY = "katalog-orderan:customer-token";
const CART_KEY = "katalog-orderan:cart";
const WELCOME_KEY = "katalog-orderan:welcome-seen";
// Pesanan terakhir di perangkat ini, untuk mengisi otomatis form lacak.
const LAST_ORDER_KEY = "jasdor:last-order";
const OUTLET_KEY = "katalog-orderan:outlet-by-brand";
// Versi seed katalog: berubah setiap kali menu/outlet seed diperluas,
// supaya katalog lama ikut ter-backfill sekali saat aplikasi dibuka.
const SEED_VERSION_KEY = "katalog-orderan:seed-version";
const SEED_VERSION = "outlet-resmi-foto-menu-tema-navy-v5-foto-lengkap";

// Palet tema katalog yang bisa dipilih admin di panel "Tampilan &
// Sambutan". "navy" = biru navy dipadu abu-abu (bawaan), "teal" = tema
// lama. Nilai terang/gelap mengikuti mode perangkat pelanggan.
const THEME_PRESETS = {
  navy: {
    light: {
      "--bg": "#e8ecf1",
      "--surface": "#ffffff",
      "--text": "#16283f",
      "--dim": "#5f7086",
      "--border": "#cbd5e1",
      "--accent": "#1e3a5f",
      "--accent-deep": "#142a47",
      "--accent-soft": "#dde5ee",
    },
    dark: {
      "--bg": "#0a1220",
      "--surface": "#131f33",
      "--text": "#e8eef6",
      "--dim": "#93a5bb",
      "--border": "#263650",
      "--accent": "#6ea8e8",
      "--accent-deep": "#9cc2f2",
      "--accent-soft": "#1b2c47",
    },
  },
  teal: {
    light: {
      "--bg": "#e9f3ef",
      "--surface": "#ffffff",
      "--text": "#14313a",
      "--dim": "#5d7a80",
      "--border": "#d3e4de",
      "--accent": "#0b7285",
      "--accent-deep": "#095a6a",
      "--accent-soft": "#d9efec",
    },
    dark: {
      "--bg": "#0b181c",
      "--surface": "#15262c",
      "--text": "#eaf6f3",
      "--dim": "#9db4b8",
      "--border": "#27414a",
      "--accent": "#2fb3c9",
      "--accent-deep": "#57c7da",
      "--accent-soft": "#1b353d",
    },
  },
} as const;

// Harga dasar setelah penyesuaian persen menyeluruh milik outlet,
// dibulatkan ke kelipatan Rp500 terdekat (sama seperti perhitungan di
// server). Penimpa harga per item selalu menang atas penyesuaian ini.
export function adjustedPrice(base: number, percent: number): number {
  if (percent === 0) return base;
  return Math.max(
    0,
    Math.round((base * (100 + percent)) / 100 / 500) * 500,
  );
}

// Menerapkan penimpa harga/stok outlet ke daftar item sebuah brand.
// Urutan menang per harga: penimpa per outlet > harga khusus kota outlet
// > penyesuaian persen outlet > harga dasar item.
export function applyOutlet(
  items: Item[],
  overrides: Override[],
  outlet: Outlet | null,
  cityPrices: CityPrice[] = [],
): EffectiveItem[] {
  const percent = outlet?.priceAdjustPercent ?? 0;
  return items.map((item) => {
    const ov =
      outlet === null
        ? undefined
        : overrides.find(
            (o) => o.itemId === item.id && o.outletId === outlet.id,
          );
    const cp =
      outlet === null || !outlet.city
        ? undefined
        : cityPrices.find(
            (c) => c.itemId === item.id && c.city === outlet.city,
          );
    if (!ov) {
      return {
        ...item,
        originalPrice:
          cp?.originalPrice ?? adjustedPrice(item.originalPrice, percent),
        salePrice: cp?.salePrice ?? adjustedPrice(item.salePrice, percent),
        stock: null,
        soldAtOutlet: true,
      };
    }
    return {
      ...item,
      originalPrice:
        ov.originalPrice ??
        cp?.originalPrice ??
        adjustedPrice(item.originalPrice, percent),
      salePrice:
        ov.salePrice ??
        cp?.salePrice ??
        adjustedPrice(item.salePrice, percent),
      stock: ov.stock,
      soldAtOutlet: ov.isAvailable,
    };
  });
}

function loadOutletSel(): Record<number, number> {
  try {
    const raw = localStorage.getItem(OUTLET_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, number>;
    const out: Record<number, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      const id = Number(k);
      if (Number.isFinite(id) && typeof v === "number") out[id] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function rp(n: number): string {
  return `Rp${n.toLocaleString("id-ID")}`;
}

// --- Status buka/tutup live -------------------------------------------------
// Dihitung dari jam operasional outlet terhadap jam saat ini di
// Asia/Jakarta (zona waktu outlet), sama seperti perhitungan di server.
// isOpen=false adalah penutupan manual oleh admin (libur/istirahat).
function minutesOf(hhmm: string): number {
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
  return ((Number.isFinite(hour) ? hour : 0) % 24) * 60 +
    (Number.isFinite(minute) ? minute : 0);
}

export function outletOpenNow(o: {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}): boolean {
  if (!o.isOpen) return false;
  const now = jakartaMinutesNow();
  const open = minutesOf(o.openTime);
  const close = minutesOf(o.closeTime);
  if (close > open) return now >= open && now < close;
  return now >= open || now < close;
}

function fmtMinutes(total: number): string {
  const h = Math.floor(total / 60) % 24;
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Pilihan waktu pengambilan di checkout: "Secepatnya" + slot 30 menit
// dalam jam operasional outlet (hari ini, lalu besok pagi).
export function pickupOptions(openTime: string, closeTime: string): string[] {
  const opts = ["Secepatnya"];
  const open = minutesOf(openTime || "07:00");
  const close = minutesOf(closeTime || "22:00");
  const now = jakartaMinutesNow();
  const start = Math.max(open, Math.ceil((now + 30) / 30) * 30);
  for (let t = start; t < close && opts.length < 9; t += 30) {
    opts.push(`Hari ini, ${fmtMinutes(t)}`);
  }
  let tomorrowCount = 0;
  for (let t = open; t < Math.min(close, open + 180) && tomorrowCount < 6; t += 30) {
    opts.push(`Besok, ${fmtMinutes(t)}`);
    tomorrowCount += 1;
  }
  return opts;
}

export const STATUS_LABEL: Record<string, string> = {
  pending: "Menunggu Pembayaran",
  processing: "Sedang Diproses",
  ready: "Siap Diambil",
  done: "Selesai",
  cancelled: "Dibatalkan",
};

function loadCart(): Record<string, number> {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (
        typeof v === "number" &&
        v > 0 &&
        (/^i:\d+:\d+$/.test(k) || /^b:\d+$/.test(k))
      ) {
        out[k] = v;
      }
    }
    return out;
  } catch {
    return {};
  }
}

export function App() {
  const queryClient = useQueryClient();
  // Panel admin terpisah dari toko pelanggan: tidak ada tombol/tab admin
  // di navigasi pelanggan. Aksesnya hanya lewat alamat langsung
  // berakhiran #admin (mis. jasdorbyvita.store/#admin) yang diketahui
  // pemilik, dan tetap wajib login kata sandi admin.
  const [view, setView] = useState<View>(() => viewFromHash());
  const [trackCode, setTrackCode] = useState<string>(() => trackCodeFromHash());
  const [brandId, setBrandId] = useState<number | null>(null);
  const [category, setCategory] = useState<string>("Semua");
  const [search, setSearch] = useState("");
  const [cart, setCart] = useState<Record<string, number>>(loadCart);
  const [customerToken, setCustomerToken] = useState<string | null>(() =>
    localStorage.getItem(CUSTOMER_TOKEN_KEY),
  );
  const [outletSel, setOutletSel] = useState<Record<number, number>>(loadOutletSel);
  const [cityFilter, setCityFilter] = useState("");
  // Lokasi HP pelanggan (hanya di memori, tidak dikirim ke server) untuk
  // fitur "Outlet terdekat".
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(
    null,
  );
  const [locating, setLocating] = useState(false);
  const [nearestNote, setNearestNote] = useState("");
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);
  const [welcomeOpen, setWelcomeOpen] = useState(
    () => localStorage.getItem(WELCOME_KEY) !== "1",
  );
  const seededRef = useRef(false);

  const catalog = useQuery({
    queryKey: ["catalog"],
    queryFn: () => api.getCatalog({}),
  });
  const methods = useQuery({
    queryKey: ["payment-methods"],
    queryFn: () => api.listPaymentMethods({}),
  });
  const session = useQuery({
    queryKey: ["session", customerToken],
    queryFn: () =>
      customerToken ? api.getSession({ token: customerToken }) : null,
    enabled: !!customerToken,
  });
  const customer: Customer | null = session.data?.customer ?? null;

  const seed = useMutation({
    mutationFn: () => api.seedCatalog({}),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["catalog"] });
      void queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
    },
  });

  // Seed the researched catalog once, the first time the app opens empty;
  // also backfill menu items, outlets, variants, and bundles for catalogs
  // seeded before those expansions existed (seedCatalog is idempotent and
  // never overwrites admin edits). The seed-version key makes every
  // catalog expansion backfill once per browser.
  useEffect(() => {
    if (
      catalog.data &&
      !seededRef.current &&
      (catalog.data.brands.length === 0 ||
        catalog.data.outlets.length === 0 ||
        (catalog.data.variants.length === 0 &&
          catalog.data.bundles.length === 0) ||
        localStorage.getItem(SEED_VERSION_KEY) !== SEED_VERSION)
    ) {
      seededRef.current = true;
      localStorage.setItem(SEED_VERSION_KEY, SEED_VERSION);
      seed.mutate();
    }
  }, [catalog.data, seed]);

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(OUTLET_KEY, JSON.stringify(outletSel));
  }, [outletSel]);

  const brands = catalog.data?.brands ?? [];
  const items = catalog.data?.items ?? [];
  const allVariants = catalog.data?.variants ?? [];
  const allBundles = catalog.data?.bundles ?? [];
  const allOutlets = catalog.data?.outlets ?? [];
  const allToppings = catalog.data?.toppings ?? [];
  const allOverrides = catalog.data?.overrides ?? [];
  const allCityPrices = catalog.data?.cityPrices ?? [];
  const storeOpen = catalog.data?.storeOpen ?? true;
  const appearance = catalog.data?.appearance;
  const accentColor = appearance?.accentColor ?? "#1e3a5f";
  const theme = appearance?.theme ?? "navy";

  // Tema warna yang dipilih admin di panel diterapkan ke variabel tema
  // toko (mengikuti mode terang/gelap perangkat). Tema "custom" hanya
  // menimpa warna aksen dengan warna bebas pilihan admin; variabel lain
  // mengikuti palet bawaan stylesheet.
  useEffect(() => {
    const root = document.documentElement.style;
    const presetVars = [
      "--bg",
      "--surface",
      "--text",
      "--dim",
      "--border",
      "--accent",
      "--accent-deep",
      "--accent-soft",
    ] as const;
    const apply = () => {
      if (theme === "navy" || theme === "teal") {
        const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        const preset = THEME_PRESETS[theme][dark ? "dark" : "light"];
        for (const [key, value] of Object.entries(preset)) {
          root.setProperty(key, value);
        }
      } else {
        for (const key of presetVars) {
          if (key === "--accent" || key === "--accent-deep" || key === "--accent-soft") continue;
          root.removeProperty(key);
        }
        root.setProperty("--accent", accentColor);
        root.setProperty("--accent-deep", accentColor);
        root.setProperty("--accent-soft", `${accentColor}2b`);
      }
    };
    apply();
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme, accentColor]);
  const activeBrand: Brand | null =
    brands.find((b) => b.id === brandId) ?? brands[0] ?? null;

  const brandOutlets: Outlet[] = activeBrand
    ? allOutlets.filter((o) => o.brandId === activeBrand.id)
    : [];
  // Daftar kota brand ini (urut sesuai urutan outlet) untuk pemilih kota.
  const brandCities: string[] = useMemo(() => {
    const seen = new Set<string>();
    for (const o of brandOutlets) {
      if (o.city) seen.add(o.city);
    }
    return [...seen];
  }, [brandOutlets]);
  const outletsInCity: Outlet[] = cityFilter
    ? brandOutlets.filter((o) => o.city === cityFilter)
    : brandOutlets;
  // Setelah lokasi HP diketahui, outlet yang lokasinya sudah diisi admin
  // diurutkan dari yang terdekat.
  const visibleOutlets: Outlet[] = userLoc
    ? [...outletsInCity].sort(
        (a, b) =>
          (outletDistance(a, userLoc) ?? Infinity) -
          (outletDistance(b, userLoc) ?? Infinity),
      )
    : outletsInCity;

  const activeOutlet: Outlet | null =
    brandOutlets.find((o) => o.id === outletSel[activeBrand?.id ?? -1]) ??
    brandOutlets[0] ??
    null;

  // Status buka/tutup dihitung ulang tiap menit agar label "Buka/Tutup"
  // selalu mengikuti jam saat ini, bukan snapshot saat halaman dibuka.
  const [, setNowTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setNowTick((n) => n + 1), 60_000);
    return () => clearInterval(t);
  }, []);
  const outletIsOpen = activeOutlet ? outletOpenNow(activeOutlet) : true;
  const orderingClosed = !storeOpen || !outletIsOpen;

  const variantsByItem = useMemo(() => {
    const map = new Map<number, Variant[]>();
    for (const v of allVariants) {
      const list = map.get(v.itemId) ?? [];
      list.push(v);
      map.set(v.itemId, list);
    }
    return map;
  }, [allVariants]);

  // Harga & stok yang tampil selalu mengikuti outlet yang dipilih.
  const effectiveItems: EffectiveItem[] = useMemo(
    () =>
      activeBrand
        ? applyOutlet(
            items.filter((i) => i.brandId === activeBrand.id),
            allOverrides,
            activeOutlet,
            allCityPrices,
          )
        : [],
    [items, allOverrides, allCityPrices, activeBrand, activeOutlet],
  );
  const effectiveById = useMemo(
    () => new Map(effectiveItems.map((i) => [i.id, i])),
    [effectiveItems],
  );

  // Paket bundling brand ini yang bisa dipesan di outlet terpilih: semua
  // isi paketnya harus dijual di outlet ini.
  const brandBundles: Bundle[] = useMemo(
    () =>
      activeBrand
        ? allBundles.filter(
            (b) =>
              b.brandId === activeBrand.id &&
              b.isAvailable &&
              b.items.length > 0 &&
              b.items.every((c) => {
                const eff = effectiveById.get(c.itemId);
                return eff !== undefined && eff.soldAtOutlet && eff.isAvailable;
              }),
          )
        : [],
    [allBundles, activeBrand, effectiveById],
  );
  const bundlesById = useMemo(
    () => new Map(brandBundles.map((b) => [b.id, b])),
    [brandBundles],
  );
  const brandToppings: Topping[] = useMemo(
    () =>
      activeBrand
        ? allToppings.filter((t) => t.brandId === activeBrand.id && t.isAvailable)
        : [],
    [allToppings, activeBrand],
  );

  const cartLines: CartLine[] = useMemo(
    () =>
      Object.entries(cart).flatMap(([key, qty]): CartLine[] => {
        if (key.startsWith("b:")) {
          const bundle = bundlesById.get(Number(key.slice(2)));
          return bundle ? [{ key, kind: "bundle", bundle, qty }] : [];
        }
        const parts = key.split(":");
        const item = effectiveById.get(Number(parts[1]));
        if (!item) return [];
        const variantId = Number(parts[2] ?? 0);
        const sugar = asDrinkLevel(parts[3]);
        const ice = asDrinkLevel(parts[4]);
        const toppingIds = (parts[5] ?? "")
          .split(".")
          .filter(Boolean)
          .map(Number);
        const toppings = toppingIds.flatMap((id) => {
          const t = brandToppings.find((x) => x.id === id);
          return t ? [t] : [];
        });
        // Topping yang sudah dihapus/dinonaktifkan admin: baris ikut hilang.
        if (toppings.length !== toppingIds.length) return [];
        if (variantId === 0) {
          return [
            { key, kind: "item", item, variant: null, sugar, ice, toppings, qty },
          ];
        }
        const variant =
          (variantsByItem.get(item.id) ?? []).find((v) => v.id === variantId) ??
          null;
        // Varian yang sudah dihapus admin: baris keranjang ikut hilang.
        if (!variant) return [];
        return [{ key, kind: "item", item, variant, sugar, ice, toppings, qty }];
      }),
    [cart, effectiveById, bundlesById, variantsByItem, brandToppings],
  );
  const cartTotal = cartLines.reduce(
    (s, l) => s + lineUnitPrice(l) * l.qty,
    0,
  );
  const cartCount = cartLines.reduce((s, l) => s + l.qty, 0);

  function setQty(key: string, qty: number) {
    let cap = 50;
    if (key.startsWith("i:")) {
      const itemId = Number(key.split(":")[1]);
      const stock = effectiveById.get(itemId)?.stock ?? null;
      if (stock !== null) cap = Math.min(50, stock);
    }
    setCart((prev) => {
      const next = { ...prev };
      if (qty <= 0) delete next[key];
      else next[key] = Math.min(qty, cap);
      return next;
    });
  }

  function selectBrand(id: number) {
    // Keranjang terikat pada brand + outlet yang sedang dipilih (harga dan
    // stoknya beda), jadi ganti brand/outlet mengosongkan keranjang.
    setCart({});
    setBrandId(id);
    setCategory("Semua");
    setCityFilter("");
    setNearestNote("");
  }

  function selectCity(city: string) {
    setCityFilter(city);
    if (!city) return;
    // Memilih kota langsung mengarahkan ke outlet pertama di kota itu.
    const first = brandOutlets.find((o) => o.city === city);
    if (first) selectOutlet(first.id);
  }

  // Outlet yang titik lokasinya diisi admin dan cukup dekat (≤ 15 km)
  // dipilih langsung; selain itu kota pelanggan dicari dari peta.
  async function locateNearest(from: { lat: number; lng: number }) {
    if (!activeBrand) return;
    const ranked = brandOutlets
      .map((o) => ({ o, km: outletDistance(o, from) }))
      .filter((x): x is { o: Outlet; km: number } => x.km !== null && x.km <= 15)
      .sort((a, b) => a.km - b.km);
    const best = ranked.find((x) => outletOpenNow(x.o)) ?? ranked[0];
    if (best) {
      setCityFilter(best.o.city);
      selectOutlet(best.o.id);
      setNearestNote(
        `Outlet terdekat: ${best.o.name} (±${formatKm(best.km)})${outletOpenNow(best.o) ? "" : " · sedang tutup"}`,
      );
      return;
    }
    setLocating(true);
    try {
      const geo = await reverseGeocode(from.lat, from.lng);
      const city = matchOutletCity(geo.names, brandCities);
      if (city) {
        setCityFilter(city);
        const inCity = brandOutlets.filter((o) => o.city === city);
        const first = inCity.find((o) => outletOpenNow(o)) ?? inCity[0];
        if (first) selectOutlet(first.id);
        setNearestNote(
          `Lokasi Anda: ${geo.label || city}. Ada ${inCity.length} outlet ${activeBrand.name} di ${city}. Cek yang paling dekat lewat Google Maps, lalu pilih outletnya di bawah. (Nama wilayah: © OpenStreetMap)`,
        );
      } else {
        setNearestNote(
          `Belum ada outlet ${activeBrand.name} di daftar untuk ${geo.label || "kota Anda"}. Cek lewat Google Maps, atau pilih kota lain. (Nama wilayah: © OpenStreetMap)`,
        );
      }
    } catch {
      setNearestNote(
        "Nama kota dari lokasi Anda belum terbaca. Cek lewat Google Maps, atau pilih kota secara manual.",
      );
    } finally {
      setLocating(false);
    }
  }

  function findNearestOutlet() {
    if (!activeBrand) return;
    if (userLoc) {
      void locateNearest(userLoc);
      return;
    }
    if (!("geolocation" in navigator)) {
      setNearestNote("Browser ini tidak bisa membaca lokasi. Pilih kota secara manual ya.");
      return;
    }
    setLocating(true);
    setNearestNote("");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const here = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLoc(here);
        void locateNearest(here);
      },
      (err) => {
        setLocating(false);
        setNearestNote(
          err.code === err.PERMISSION_DENIED
            ? "Izin lokasi ditolak. Aktifkan izin lokasi untuk situs ini, atau pilih kota secara manual."
            : "Lokasi HP belum terbaca. Coba lagi di tempat terbuka, atau pilih kota secara manual.",
        );
      },
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 300000 },
    );
  }

  function selectOutlet(outletId: number) {
    if (!activeBrand || activeOutlet?.id === outletId) return;
    setCart({});
    setOutletSel((prev) => ({ ...prev, [activeBrand.id]: outletId }));
  }

  function handleLogout() {
    if (customerToken) {
      void api.logout({ token: customerToken }).catch(() => undefined);
    }
    localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setCustomerToken(null);
    setView("katalog");
  }

  function closeWelcome() {
    localStorage.setItem(WELCOME_KEY, "1");
    setWelcomeOpen(false);
  }

  // Hash #admin (dan #admin/<bagian>) adalah alamat panel admin yang
  // terpisah; tombol Back browser / ganti hash mengikuti alamat itu.
  useEffect(() => {
    const onHashChange = () => {
      setView(viewFromHash());
      setTrackCode(trackCodeFromHash());
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function backToStore() {
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${window.location.search}`,
    );
    setView("katalog");
    window.scrollTo({ top: 0 });
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />

      {/* Navigasi pelanggan dan panel admin terpisah: di toko hanya ada
          tab pelanggan (tanpa pintu masuk admin); di dalam panel admin
          tab pelanggan hilang, diganti tombol kembali ke toko. */}
      <header className="sticky top-0 z-20 border-b border-[var(--border)] bg-[var(--bg)]/95 pt-safe backdrop-blur">
        {view === "admin" ? (
          <nav
            aria-label="Navigasi panel admin"
            className="mx-auto flex max-w-6xl items-center gap-2 px-3 py-2"
          >
            <button
              type="button"
              onClick={backToStore}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-[var(--dim)]"
            >
              <ArrowLeft size={16} aria-hidden />
              Kembali ke Toko
            </button>
            <span className="ml-auto flex items-center gap-1.5 rounded-full bg-[var(--accent)] px-3.5 py-1.5 text-sm font-bold text-white">
              <ShieldCheck size={16} aria-hidden />
              Panel Admin
            </span>
          </nav>
        ) : (
          <nav
            aria-label="Navigasi utama"
            className="mx-auto flex max-w-3xl items-center gap-1 px-3 py-2"
          >
            <TabButton active={view === "katalog" || view === "checkout"} onClick={() => setView("katalog")}>
              Katalog
            </TabButton>
            <TabButton active={view === "pesanan"} onClick={() => setView("pesanan")}>
              Pesanan Saya
            </TabButton>
            <div className="ml-auto flex shrink-0 items-center gap-1">
              {customer ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="max-w-28 truncate rounded-full px-2.5 py-1.5 text-sm font-medium text-[var(--dim)]"
                  aria-label={`Keluar dari akun ${customer.name}`}
                >
                  {customer.name.split(" ")[0]} · Keluar
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView("akun")}
                  className={`rounded-full px-2.5 py-1.5 text-sm font-semibold ${view === "akun" ? "bg-[var(--accent)] text-white" : "text-[var(--text)]"}`}
                >
                  Masuk
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      <main
        className={`mx-auto px-4 pb-32 ${view === "admin" ? "max-w-6xl" : "max-w-3xl"}`}
      >
        {view === "admin" ? (
          <AdminPanel />
        ) : view === "akun" ? (
          <AuthView
            onLoggedIn={(token) => {
              localStorage.setItem(CUSTOMER_TOKEN_KEY, token);
              setCustomerToken(token);
              setView("katalog");
            }}
          />
        ) : view === "pesanan" ? (
          <MyOrdersView
            token={customerToken}
            customer={customer}
            trackCode={trackCode}
            onLoginClick={() => setView("akun")}
          />
        ) : view === "checkout" ? (
          <CheckoutView
            lines={cartLines}
            methods={methods.data?.methods ?? []}
            customer={customer}
            customerToken={customerToken}
            outletId={activeOutlet?.id ?? null}
            outletName={
              activeOutlet
                ? `${activeOutlet.name}${activeOutlet.city ? `, ${activeOutlet.city}` : ""}`
                : ""
            }
            outletOpenTime={activeOutlet?.openTime ?? "07:00"}
            outletCloseTime={activeOutlet?.closeTime ?? "22:00"}
            onBack={() => setView("katalog")}
            onPlaced={(order) => {
              setPlaced(order);
              setCart({});
              try {
                localStorage.setItem(
                  LAST_ORDER_KEY,
                  JSON.stringify({ code: order.code, phone: order.phone }),
                );
              } catch {
                /* penyimpanan penuh/diblokir: lacak tetap bisa manual */
              }
            }}
            placed={placed}
            onDone={() => {
              setPlaced(null);
              setView("katalog");
            }}
            onTrack={(code) => {
              setPlaced(null);
              setTrackCode(code);
              setView("pesanan");
              window.scrollTo({ top: 0 });
            }}
          />
        ) : (
          <>
            {/* Promo banner: teks diatur admin di panel (kosong = sembunyi) */}
            {appearance?.promoText ? (
              <p className="mt-4 flex items-center justify-center gap-2 rounded-full bg-[var(--accent)] px-4 py-2.5 text-center text-sm font-bold text-white shadow-sm">
                <Sparkles size={16} aria-hidden className="shrink-0" />
                {appearance.promoText}
              </p>
            ) : null}
            {/* Hero card for the active brand */}
            <section
              aria-label="Brand aktif"
              className={appearance?.promoText ? "pt-3" : "pt-4"}
            >
              {catalog.isPending || seed.isPending ? (
                <p className="py-10 text-center text-sm text-[var(--dim)]">
                  Menyiapkan katalog…
                </p>
              ) : catalog.isError ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-[var(--dim)]">
                    Katalog gagal dimuat. Periksa koneksi lalu coba lagi.
                  </p>
                  <button
                    type="button"
                    onClick={() => void catalog.refetch()}
                    className="btn-teal mt-3 rounded-full px-5 py-2 text-sm font-semibold"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : activeBrand ? (
                <div className="relative overflow-hidden rounded-[var(--radius)] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--border)]">
                  <div className="p-5 pr-28 sm:pr-44">
                    <h1 className="font-display text-[26px] font-extrabold leading-tight">
                      {activeBrand.name}
                    </h1>
                    <p className="font-display mt-0.5 text-lg font-bold leading-snug text-[var(--accent)]">
                      {activeBrand.tagline || "Harga spesial bikin nyaman"}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {storeOpen ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                          <span aria-hidden className="h-2 w-2 rounded-full bg-emerald-500" />
                          Admin online
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                          <span aria-hidden className="h-2 w-2 rounded-full bg-rose-500" />
                          Toko sedang tutup
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => setWelcomeOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[var(--dim)] ring-1 ring-[var(--border)]"
                      >
                        <Info size={13} aria-hidden />
                        Cara order
                      </button>
                    </div>
                  </div>
                  {BRAND_ART[activeBrand.slug] && (
                    <img
                      src={BRAND_ART[activeBrand.slug]}
                      alt=""
                      className="absolute right-3 top-1/2 aspect-square w-24 -translate-y-1/2 rounded-2xl object-cover sm:right-5 sm:w-32"
                    />
                  )}
                </div>
              ) : null}
            </section>

            {/* Brand selector + search */}
            {brands.length > 0 && (
              <section aria-label="Pilih brand dan cari menu" className="mt-4">
                <div
                  className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
                  role="group"
                  aria-label="Pilih brand"
                >
                  {brands.map((b) => {
                    const active = activeBrand?.id === b.id;
                    const art = BRAND_ART[b.slug];
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => selectBrand(b.id)}
                        aria-pressed={active}
                        aria-label={`Katalog ${b.name}, ${b.itemCount} menu`}
                        className={`flex shrink-0 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-sm font-semibold shadow-sm ring-1 ${
                          active
                            ? "bg-[var(--accent)] text-white ring-[var(--accent)]"
                            : "bg-[var(--surface)] text-[var(--text)] ring-[var(--border)]"
                        }`}
                      >
                        {b.logoUrl ? (
                          <img
                            src={b.logoUrl}
                            alt=""
                            className="h-8 w-8 rounded-full bg-white object-contain p-0.5"
                          />
                        ) : art ? (
                          <img
                            src={art}
                            alt=""
                            className="h-8 w-8 rounded-full object-cover"
                          />
                        ) : (
                          <span
                            aria-hidden
                            className="font-display flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white"
                            style={{ backgroundColor: b.accentColor }}
                          >
                            {b.name.charAt(0)}
                          </span>
                        )}
                        {b.name}
                      </button>
                    );
                  })}
                </div>

                {brandOutlets.length > 0 && activeOutlet && (
                  <div className="mt-3">
                    <div className="mb-2 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={findNearestOutlet}
                        disabled={locating}
                        className="flex min-h-8 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold shadow-sm ring-1 ring-[var(--border)] disabled:opacity-60"
                      >
                        <LocateFixed size={15} aria-hidden />
                        {locating ? "Mencari lokasi…" : "Outlet terdekat"}
                      </button>
                      <a
                        href={mapsSearchUrl(activeBrand?.name ?? "", userLoc)}
                        target="_blank"
                        rel="noreferrer"
                        className="flex min-h-8 items-center gap-1.5 rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold shadow-sm ring-1 ring-[var(--border)]"
                      >
                        <MapPin size={15} aria-hidden />
                        Cari di Google Maps
                      </a>
                      {nearestNote && (
                        <span
                          role="status"
                          className="basis-full text-xs font-medium text-[var(--dim)]"
                        >
                          {nearestNote}
                        </span>
                      )}
                    </div>
                    {brandCities.length > 1 && (
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <label
                          htmlFor="city-filter"
                          className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]"
                        >
                          Kota
                        </label>
                        <select
                          id="city-filter"
                          value={cityFilter}
                          onChange={(e) => selectCity(e.target.value)}
                          aria-label={`Pilih kota untuk outlet ${activeBrand?.name ?? ""}`}
                          className="min-h-8 rounded-full bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold shadow-sm ring-1 ring-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                        >
                          <option value="">
                            Semua kota ({brandCities.length})
                          </option>
                          {brandCities.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <span className="text-xs font-medium text-[var(--dim)]">
                          {brandOutlets.length} outlet di {brandCities.length}{" "}
                          kota
                        </span>
                      </div>
                    )}
                    <div
                      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1"
                      role="group"
                      aria-label={`Pilih outlet ${activeBrand?.name ?? ""}`}
                    >
                      {visibleOutlets.map((o) => {
                        const active = o.id === activeOutlet.id;
                        const open = outletOpenNow(o);
                        const km = outletDistance(o, userLoc);
                        return (
                          <button
                            key={o.id}
                            type="button"
                            onClick={() => selectOutlet(o.id)}
                            aria-pressed={active}
                            aria-label={`Outlet ${o.name}${o.city ? `, ${o.city}` : ""}${km !== null ? `, ${formatKm(km)}` : ""}, ${open ? "buka" : "tutup"}, jam operasional ${o.openTime} sampai ${o.closeTime}`}
                            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-semibold shadow-sm ring-1 ${
                              active
                                ? "bg-[var(--text)] text-[var(--bg)] ring-[var(--text)]"
                                : "bg-[var(--surface)] text-[var(--dim)] ring-[var(--border)]"
                            }`}
                          >
                            <MapPin size={14} aria-hidden />
                            {o.name}
                            {km !== null && (
                              <span className="text-xs font-medium">
                                · {formatKm(km)}
                              </span>
                            )}
                            <span
                              aria-hidden
                              className={`h-1.5 w-1.5 rounded-full ${open ? "bg-emerald-500" : "bg-rose-500"}`}
                            />
                            <span className="text-xs font-medium">
                              {open ? "Buka" : "Tutup"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                    {!storeOpen ? (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                        Toko sedang tutup — menu tetap bisa dilihat, pesanan
                        dibuka lagi setelah toko dibuka admin.
                      </p>
                    ) : outletIsOpen ? (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--dim)]">
                        <span
                          aria-hidden
                          className="h-1.5 w-1.5 shrink-0 animate-pulse rounded-full bg-emerald-500"
                        />
                        Harga untuk outlet {activeOutlet.name}
                        {activeOutlet.city ? ` · ${activeOutlet.city}` : ""} ·
                        Buka sampai {activeOutlet.closeTime} ·{" "}
                        <a
                          href={outletMapsUrl(activeBrand?.name ?? "", activeOutlet)}
                          target="_blank"
                          rel="noreferrer"
                          className="font-semibold underline"
                        >
                          Lihat lokasi di Maps
                        </a>
                      </p>
                    ) : (
                      <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        <span aria-hidden className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                        Outlet {activeOutlet.name} sedang tutup · Jam
                        operasional {activeOutlet.openTime}–
                        {activeOutlet.closeTime}. Pilih outlet lain yang buka
                        untuk memesan.
                      </p>
                    )}
                  </div>
                )}

                <div className="relative mt-3">
                  <Search
                    size={18}
                    aria-hidden
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--dim)]"
                  />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari menu favoritmu…"
                    aria-label="Cari menu di brand ini"
                    className="w-full rounded-full bg-[var(--surface)] py-3 pl-11 pr-4 text-sm shadow-sm ring-1 ring-[var(--border)] placeholder:text-[var(--dim)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
                  />
                </div>

                {cartCount > 0 && (
                  <div className="mt-3 flex items-center justify-between rounded-full bg-[var(--surface)] py-1.5 pl-4 pr-1.5 shadow-sm ring-1 ring-[var(--border)]">
                    <span className="flex items-center gap-2 text-sm text-[var(--dim)]">
                      <ShoppingBasket size={16} aria-hidden />
                      {cartCount} item di keranjang
                    </span>
                    <button
                      type="button"
                      onClick={() => setCart({})}
                      aria-label="Kosongkan keranjang"
                      className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-semibold text-[var(--deal)]"
                    >
                      <Trash2 size={15} aria-hidden />
                      Kosongkan
                    </button>
                  </div>
                )}
              </section>
            )}

            {activeBrand && (
              <CatalogSection
                brand={activeBrand}
                items={effectiveItems}
                variantsByItem={variantsByItem}
                toppings={brandToppings}
                bundles={brandBundles}
                outletName={activeOutlet?.name ?? null}
                category={category}
                onCategory={setCategory}
                search={search}
                onClearSearch={() => setSearch("")}
                cart={cart}
                onSetQty={setQty}
                orderingClosed={orderingClosed}
                priceSyncNote={catalog.data?.priceSyncNote ?? ""}
                priceCheckedAt={catalog.data?.priceCheckedAt ?? ""}
                layout={appearance?.catalogLayout ?? "grid"}
                showOriginalPrice={appearance?.showOriginalPrice ?? true}
              />
            )}
          </>
        )}
      </main>

      {/* Cart bar */}
      {view === "katalog" && cartCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-20 pb-safe">
          <div className="mx-auto max-w-3xl px-4 pb-4">
            {orderingClosed ? (
              <p className="rounded-full bg-rose-600 px-5 py-3.5 text-center text-sm font-bold text-white shadow-lg">
                {storeOpen
                  ? "Outlet ini sedang tutup — pesanan belum bisa dibuat"
                  : "Toko sedang tutup — pesanan belum bisa dibuat"}
              </p>
            ) : (
              <button
                type="button"
                onClick={() => setView("checkout")}
                className="btn-teal flex w-full items-center justify-between rounded-full px-5 py-3.5 text-left shadow-lg"
                aria-label={`Checkout, ${cartCount} item, total ${rp(cartTotal)}`}
              >
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <ShoppingBasket size={19} aria-hidden />
                  {cartCount} item
                </span>
                <span className="price-num font-display flex items-center gap-1 text-base font-extrabold">
                  {rp(cartTotal)} · Checkout
                  <ChevronRight size={18} aria-hidden />
                </span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Welcome / ordering-terms modal: shown on first visit and again
          from the "Cara order" button in the hero card. */}
      {view === "katalog" && welcomeOpen && brands.length > 0 && (
        <WelcomeModal
          brands={brands}
          appearance={appearance}
          onClose={closeWelcome}
        />
      )}
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-semibold sm:px-4 ${
        active ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"
      }`}
    >
      {children}
    </button>
  );
}

function WelcomeModal({
  brands,
  appearance,
  onClose,
}: {
  brands: Brand[];
  appearance?: Appearance;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-[#7d9c8f]/60 p-4 pb-safe sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-title"
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-md overflow-y-auto rounded-[24px] bg-[var(--surface)] p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center">
          <img
            src={kenanganArt}
            alt=""
            className="h-20 w-20 rounded-full object-cover ring-4 ring-[var(--accent-soft)]"
          />
        </div>
        <h2
          id="welcome-title"
          className="font-display mt-3 whitespace-pre-line text-center text-xl font-extrabold leading-snug"
        >
          {appearance?.welcomeTitle || "Selamat Datang di Jasdor by Vita"}
        </h2>
        {appearance?.storeTagline ? (
          <p className="font-display mt-1 text-center text-sm font-bold text-[var(--accent)]">
            {appearance.storeTagline}
          </p>
        ) : null}
        <p className="mt-2 whitespace-pre-line text-center text-sm leading-relaxed text-[var(--dim)]">
          {appearance?.welcomeMessage ||
            `Hai! Temukan minuman favoritmu dari ${brands.map((b) => b.name).join(", ")} — semua dalam satu katalog, dengan harga jual spesial dari admin.`}
        </p>
        <p className="mt-4 text-sm font-bold">
          Sebelum order, perhatikan ketentuan berikut:
        </p>
        <div className="mt-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900/60 dark:bg-rose-950/30">
          <ul className="space-y-2.5">
            {brands.map((b) => (
              <li key={b.id} className="flex gap-2.5 text-sm leading-snug">
                <span
                  aria-hidden
                  className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white"
                >
                  <Check size={12} strokeWidth={3.5} />
                </span>
                <span>
                  <strong>{b.name}</strong> —{" "}
                  {b.slug === "kopi-kenangan"
                    ? "Minimal pemesanan 2 cup (bebas pilih dan campur menu)."
                    : "Tidak ada minimal pemesanan."}
                </span>
              </li>
            ))}
            <li className="flex gap-2.5 text-sm leading-snug">
              <span
                aria-hidden
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white"
              >
                <Check size={12} strokeWidth={3.5} />
              </span>
              <span>
                Tiap menu bisa dipilih varian Regular/Large dan Hot/Ice, ada
                Paket Bundling Hemat, dan kamu bisa memilih waktu pengambilan
                saat checkout.
              </span>
            </li>
            <li className="flex gap-2.5 text-sm leading-snug">
              <span
                aria-hidden
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white"
              >
                <Check size={12} strokeWidth={3.5} />
              </span>
              <span>
                Pembayaran via QRIS, transfer bank, atau e-wallet — detailnya
                muncul setelah checkout, lalu upload bukti bayarnya di halaman
                pesanan.
              </span>
            </li>
            <li className="flex gap-2.5 text-sm leading-snug">
              <span
                aria-hidden
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white"
              >
                <Check size={12} strokeWidth={3.5} />
              </span>
              <span>
                Setelah checkout, pesananmu diteruskan ke WhatsApp admin untuk
                diproses.
              </span>
            </li>
          </ul>
        </div>
        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-sm text-[var(--dim)]">
          Terima kasih, selamat memesan!
          <Sparkles size={15} aria-hidden className="text-[var(--accent)]" />
        </p>
        <button
          type="button"
          onClick={onClose}
          className="btn-teal font-display mt-3 w-full rounded-full py-3.5 text-base font-bold"
        >
          {appearance?.welcomeButton || "Siap, mulai pesan"}
        </button>
      </div>
    </div>
  );
}

function CatalogSection({
  brand,
  items,
  variantsByItem,
  toppings,
  bundles,
  outletName,
  category,
  onCategory,
  search,
  onClearSearch,
  cart,
  onSetQty,
  orderingClosed,
  priceSyncNote,
  priceCheckedAt,
  layout,
  showOriginalPrice,
}: {
  brand: Brand;
  items: EffectiveItem[];
  variantsByItem: Map<number, Variant[]>;
  toppings: Topping[];
  bundles: Bundle[];
  outletName: string | null;
  category: string;
  onCategory: (c: string) => void;
  search: string;
  onClearSearch: () => void;
  cart: Record<string, number>;
  onSetQty: (key: string, qty: number) => void;
  orderingClosed: boolean;
  priceSyncNote: string;
  priceCheckedAt: string;
  layout: string;
  showOriginalPrice: boolean;
}) {
  // Menu yang tidak dijual di outlet terpilih tidak tampil sama sekali —
  // jadi jumlah menu berubah mengikuti outlet, seperti di situs referensi.
  const soldHere = useMemo(() => items.filter((i) => i.soldAtOutlet), [items]);
  const categories = useMemo(
    () => ["Semua", ...Array.from(new Set(soldHere.map((i) => i.category)))],
    [soldHere],
  );
  const query = search.trim().toLowerCase();
  const searching = query.length > 0;
  const visible = searching
    ? soldHere.filter((i) => i.name.toLowerCase().includes(query))
    : category === "Semua"
      ? soldHere
      : soldHere.filter((i) => i.category === category);
  const heading = searching
    ? `Hasil pencarian "${search.trim()}"`
    : category === "Semua"
      ? `Menu ${brand.name}`
      : category;
  return (
    <section aria-label={`Menu ${brand.name}`} className="pt-5">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Kategori menu">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => onCategory(c)}
            aria-pressed={category === c}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold shadow-sm ring-1 ${
              category === c
                ? "bg-[var(--accent)] text-white ring-[var(--accent)]"
                : "bg-[var(--surface)] text-[var(--dim)] ring-[var(--border)]"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-baseline justify-between gap-3">
        <h2 className="font-display truncate text-xl font-extrabold">
          {heading}
        </h2>
        <span className="shrink-0 text-sm text-[var(--dim)]">
          {visible.length} menu
          {outletName ? ` di ${outletName}` : ""}
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="mt-3 rounded-[var(--radius)] bg-[var(--surface)] px-4 py-8 text-center shadow-sm ring-1 ring-[var(--border)]">
          <p className="text-sm text-[var(--dim)]">
            {searching
              ? `Tidak ada menu yang cocok dengan "${search.trim()}".`
              : outletName
                ? `Belum ada menu yang dijual di outlet ${outletName} untuk kategori ini.`
                : "Belum ada menu di kategori ini."}
          </p>
          {searching && (
            <button
              type="button"
              onClick={onClearSearch}
              className="btn-teal mt-3 rounded-full px-5 py-2 text-sm font-semibold"
            >
              Hapus pencarian
            </button>
          )}
        </div>
      ) : (
        <ul
          className={`mt-3 grid gap-3 ${
            layout === "list"
              ? "grid-cols-1 sm:grid-cols-2"
              : "grid-cols-2 sm:grid-cols-3"
          }`}
        >
          {visible.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              brand={brand}
              variants={variantsByItem.get(item.id) ?? []}
              toppings={toppings}
              cart={cart}
              onSetQty={onSetQty}
              orderingClosed={orderingClosed}
              showOriginalPrice={showOriginalPrice}
            />
          ))}
        </ul>
      )}

      {bundles.length > 0 && !searching && (
        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-display flex items-center gap-2 text-lg font-extrabold">
              <Package size={19} aria-hidden className="text-[var(--accent)]" />
              Paket Bundling Hemat
            </h3>
            <span className="shrink-0 text-sm text-[var(--dim)]">
              {bundles.length} paket
              {outletName ? ` di ${outletName}` : ""}
            </span>
          </div>
          <ul className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {bundles.map((bundle) => (
              <BundleCard
                key={bundle.id}
                bundle={bundle}
                brand={brand}
                qty={cart[bundleCartKey(bundle.id)] ?? 0}
                onSetQty={onSetQty}
                orderingClosed={orderingClosed}
                showOriginalPrice={showOriginalPrice}
              />
            ))}
          </ul>
        </div>
      )}

      {priceSyncNote && showOriginalPrice && (
        <p className="mt-3 text-xs leading-relaxed text-[var(--dim)]">
          Harga yang dicoret adalah harga asli brand. Harga &amp; stok
          mengikuti outlet yang dipilih di atas dan dapat berbeda antar
          outlet. {priceSyncNote}{" "}
          {priceCheckedAt
            ? `Harga asli terakhir disinkronkan dari web pada ${new Date(priceCheckedAt).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}.`
            : "Harga asli mengikuti menu resmi brand."}
        </p>
      )}
    </section>
  );
}

function ItemCard({
  item,
  brand,
  variants,
  toppings,
  cart,
  onSetQty,
  orderingClosed,
  showOriginalPrice,
}: {
  item: EffectiveItem;
  brand: Brand;
  variants: Variant[];
  toppings: Topping[];
  cart: Record<string, number>;
  onSetQty: (key: string, qty: number) => void;
  orderingClosed: boolean;
  showOriginalPrice: boolean;
}) {
  const art = BRAND_ART[brand.slug];
  const [variantId, setVariantId] = useState<number | null>(null);
  const selectedVariant =
    variants.find((v) => v.id === variantId) ?? variants[0] ?? null;
  // Pilihan gula/es hanya untuk minuman (menu yang punya varian Hot/Ice);
  // es hanya berlaku untuk varian dingin.
  const isDrink = variants.length > 0;
  const [sugar, setSugar] = useState<DrinkLevel>("normal");
  const [iceLevel, setIceLevel] = useState<DrinkLevel>("normal");
  const iced = isDrink && isIcedVariant(selectedVariant);
  const effSugar: DrinkLevel = isDrink ? sugar : "normal";
  const effIce: DrinkLevel = iced ? iceLevel : "normal";
  // Topping (dari admin) hanya untuk minuman.
  const [toppingSel, setToppingSel] = useState<number[]>([]);
  const chosenToppings = isDrink
    ? toppings.filter((t) => toppingSel.includes(t.id))
    : [];
  const delta =
    (selectedVariant?.priceDelta ?? 0) + toppingsTotal(chosenToppings);
  const salePrice = item.salePrice + delta;
  const originalPrice = item.originalPrice + delta;
  const cartKey = itemCartKey(
    item.id,
    selectedVariant?.id ?? null,
    effSugar,
    effIce,
    chosenToppings.map((t) => t.id),
  );
  const qty = cart[cartKey] ?? 0;
  const discount =
    originalPrice > salePrice
      ? Math.round((1 - salePrice / originalPrice) * 100)
      : 0;
  const outOfStock = !item.isAvailable || item.stock === 0;
  const atStockCap = item.stock !== null && qty >= item.stock;
  return (
    <li className="flex flex-col overflow-hidden rounded-[var(--radius)] bg-[var(--surface)] shadow-sm ring-1 ring-[var(--border)]">
      <div className="relative aspect-[4/3] w-full bg-[var(--accent-soft)]">
        {item.imageUrl || MENU_PHOTOS[`${brand.slug}:${item.name}`] ? (
          <img
            src={item.imageUrl ?? MENU_PHOTOS[`${brand.slug}:${item.name}`]}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : brand.logoUrl ? (
          <img
            src={brand.logoUrl}
            alt=""
            className="h-full w-full object-contain p-4"
          />
        ) : art ? (
          <img src={art} alt="" className="h-full w-full object-cover" />
        ) : (
          <span
            aria-hidden
            className="font-display flex h-full items-center justify-center text-4xl font-extrabold"
            style={{ color: brand.accentColor }}
          >
            {item.name.charAt(0)}
          </span>
        )}
        {discount > 0 && showOriginalPrice && !outOfStock && (
          <span className="absolute left-2 top-2 rounded-full bg-[var(--deal)] px-2 py-0.5 text-[11px] font-bold text-white shadow">
            −{discount}%
          </span>
        )}
        {outOfStock && (
          <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] font-bold text-white">
            Habis
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-3">
        <p className="font-display line-clamp-2 text-sm font-bold leading-snug">
          {item.name}
        </p>
        {item.description && (
          <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
            {item.description}
          </p>
        )}
        {variants.length > 0 && !outOfStock && (
          <div
            className="mt-2 flex flex-wrap gap-1"
            role="group"
            aria-label={`Varian ${item.name}`}
          >
            {variants.map((v) => {
              const active = selectedVariant?.id === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  aria-pressed={active}
                  aria-label={`Varian ${v.name} untuk ${item.name}${v.priceDelta > 0 ? `, tambah ${rp(v.priceDelta)}` : ""}`}
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold ring-1 ${
                    active
                      ? "bg-[var(--accent)] text-white ring-[var(--accent)]"
                      : "text-[var(--dim)] ring-[var(--border)]"
                  }`}
                >
                  {v.name}
                  {v.priceDelta > 0 ? ` +${rp(v.priceDelta)}` : ""}
                </button>
              );
            })}
          </div>
        )}
        {isDrink && !outOfStock && (
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            <label className="text-[11px] font-semibold text-[var(--dim)]">
              Gula
              <select
                value={sugar}
                onChange={(e) => setSugar(asDrinkLevel(e.target.value))}
                aria-label={`Tingkat gula ${item.name}`}
                className="mt-0.5 w-full rounded-lg bg-[var(--bg)] px-1.5 py-1 text-[12px] font-medium text-[var(--text)] ring-1 ring-[var(--border)]"
              >
                {DRINK_LEVELS.map((lv) => (
                  <option key={lv} value={lv}>
                    {lv === "normal" ? "Normal" : lv === "less" ? "Less" : "Tanpa"}
                  </option>
                ))}
              </select>
            </label>
            {iced && (
              <label className="text-[11px] font-semibold text-[var(--dim)]">
                Es
                <select
                  value={iceLevel}
                  onChange={(e) => setIceLevel(asDrinkLevel(e.target.value))}
                  aria-label={`Banyaknya es ${item.name}`}
                  className="mt-0.5 w-full rounded-lg bg-[var(--bg)] px-1.5 py-1 text-[12px] font-medium text-[var(--text)] ring-1 ring-[var(--border)]"
                >
                  {DRINK_LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv === "normal" ? "Normal" : lv === "less" ? "Less" : "Tanpa"}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        )}
        {isDrink && !outOfStock && toppings.length > 0 && (
          <div
            className="mt-2 flex flex-wrap gap-1"
            role="group"
            aria-label={`Topping ${item.name}`}
          >
            {toppings.map((t) => {
              const on = toppingSel.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setToppingSel((prev) =>
                      on
                        ? prev.filter((x) => x !== t.id)
                        : prev.length >= 5
                          ? prev
                          : [...prev, t.id],
                    )
                  }
                  aria-label={`Topping ${t.name} untuk ${item.name}${t.price > 0 ? `, tambah ${rp(t.price)}` : ""}`}
                  className={`rounded-full px-2 py-1 text-[11px] font-semibold ring-1 ${
                    on
                      ? "bg-[var(--accent)] text-white ring-[var(--accent)]"
                      : "text-[var(--dim)] ring-[var(--border)]"
                  }`}
                >
                  {on ? "✓ " : "+ "}
                  {t.name}
                  {t.price > 0 ? ` ${rp(t.price)}` : ""}
                </button>
              );
            })}
          </div>
        )}
        <div className="mt-auto pt-2">
          {!outOfStock ? (
            <>
              {item.stock !== null && (
                <p className="text-xs font-medium text-[var(--dim)]">
                  Stok: {item.stock}
                </p>
              )}
              {/* Harga asli (dicoret) di kiri, harga jual di kanan,
                  selalu berdampingan dalam satu baris. */}
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                {showOriginalPrice && originalPrice > salePrice && (
                  <span className="price-num text-sm font-semibold text-[var(--dim)] line-through">
                    {rp(originalPrice)}
                  </span>
                )}
                <span className="price-num font-display text-lg font-extrabold leading-tight text-[var(--accent-deep)]">
                  {rp(salePrice)}
                </span>
              </div>
              {orderingClosed ? (
                <p className="mt-2 text-center text-sm font-semibold text-rose-600 dark:text-rose-400">
                  Sedang tutup
                </p>
              ) : qty === 0 ? (
                <button
                  type="button"
                  onClick={() => onSetQty(cartKey, 1)}
                  aria-label={`Tambah ${item.name}${selectedVariant ? ` varian ${selectedVariant.name}` : ""} ke keranjang`}
                  className="btn-teal mt-2 flex w-full items-center justify-center gap-1 rounded-full py-2 text-sm font-bold"
                >
                  <Plus size={16} strokeWidth={3} aria-hidden />
                  Tambah
                </button>
              ) : (
                <div className="mt-2 flex items-center justify-between rounded-full border-2 border-[var(--accent)]">
                  <button
                    type="button"
                    onClick={() => onSetQty(cartKey, qty - 1)}
                    aria-label={`Kurangi ${item.name}`}
                    className="px-3 py-1.5 text-[var(--accent)]"
                  >
                    <Minus size={16} strokeWidth={3} aria-hidden />
                  </button>
                  <span
                    className="price-num font-display min-w-6 text-center font-extrabold"
                    aria-label={`Jumlah ${item.name}: ${qty}`}
                  >
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onSetQty(cartKey, qty + 1)}
                    disabled={atStockCap}
                    aria-label={`Tambah jumlah ${item.name}`}
                    className="px-3 py-1.5 text-[var(--accent)] disabled:opacity-30"
                  >
                    <Plus size={16} strokeWidth={3} aria-hidden />
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-sm font-semibold text-[var(--dim)]">
              Sedang habis
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

function BundleCard({
  bundle,
  brand,
  qty,
  onSetQty,
  orderingClosed,
  showOriginalPrice,
}: {
  bundle: Bundle;
  brand: Brand;
  qty: number;
  onSetQty: (key: string, qty: number) => void;
  orderingClosed: boolean;
  showOriginalPrice: boolean;
}) {
  const art = BRAND_ART[brand.slug];
  const key = bundleCartKey(bundle.id);
  const discount =
    bundle.originalPrice > bundle.price
      ? Math.round((1 - bundle.price / bundle.originalPrice) * 100)
      : 0;
  const contents = bundle.items
    .map((c) => `${c.itemName} x${c.qty}`)
    .join(" + ");
  return (
    <li className="flex gap-3 rounded-[var(--radius)] bg-[var(--surface)] p-3 shadow-sm ring-1 ring-[var(--border)]">
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[var(--accent-soft)]">
        {brand.logoUrl ? (
          <img
            src={brand.logoUrl}
            alt=""
            className="h-full w-full object-contain p-2"
          />
        ) : art ? (
          <img src={art} alt="" className="h-full w-full object-cover" />
        ) : (
          <span
            aria-hidden
            className="font-display flex h-full items-center justify-center text-2xl font-extrabold"
            style={{ color: brand.accentColor }}
          >
            {bundle.name.charAt(0)}
          </span>
        )}
        {discount > 0 && showOriginalPrice && (
          <span className="absolute left-1 top-1 rounded-full bg-[var(--deal)] px-1.5 py-0.5 text-[10px] font-bold text-white shadow">
            −{discount}%
          </span>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="font-display text-sm font-bold leading-snug">
          {bundle.name}
        </p>
        <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-[var(--dim)]">
          {contents}
        </p>
        {bundle.description && (
          <p className="mt-0.5 line-clamp-1 text-xs text-[var(--dim)]">
            {bundle.description}
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1.5">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
            {showOriginalPrice && bundle.originalPrice > 0 && (
              <span className="price-num text-sm font-semibold text-[var(--dim)] line-through">
                {rp(bundle.originalPrice)}
              </span>
            )}
            <span className="price-num font-display text-base font-extrabold leading-tight text-[var(--accent-deep)]">
              {rp(bundle.price)}
            </span>
          </div>
          {orderingClosed ? (
            <p className="text-sm font-semibold text-rose-600 dark:text-rose-400">
              Sedang tutup
            </p>
          ) : qty === 0 ? (
            <button
              type="button"
              onClick={() => onSetQty(key, 1)}
              aria-label={`Tambah paket ${bundle.name} ke keranjang`}
              className="btn-teal flex items-center gap-1 rounded-full px-4 py-2 text-sm font-bold"
            >
              <Plus size={16} strokeWidth={3} aria-hidden />
              Tambah
            </button>
          ) : (
            <div className="flex items-center justify-between gap-1 rounded-full border-2 border-[var(--accent)]">
              <button
                type="button"
                onClick={() => onSetQty(key, qty - 1)}
                aria-label={`Kurangi paket ${bundle.name}`}
                className="px-2.5 py-1.5 text-[var(--accent)]"
              >
                <Minus size={16} strokeWidth={3} aria-hidden />
              </button>
              <span
                className="price-num font-display min-w-5 text-center font-extrabold"
                aria-label={`Jumlah paket ${bundle.name}: ${qty}`}
              >
                {qty}
              </span>
              <button
                type="button"
                onClick={() => onSetQty(key, qty + 1)}
                aria-label={`Tambah jumlah paket ${bundle.name}`}
                className="px-2.5 py-1.5 text-[var(--accent)]"
              >
                <Plus size={16} strokeWidth={3} aria-hidden />
              </button>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Checkout
// ---------------------------------------------------------------------------

function buildWaLink(order: PlacedOrder): string {
  const lines = order.lines.map(
    (l) =>
      `• ${l.name}${l.variantName ? ` (${l.variantName})` : ""}${l.options ? ` [${l.options}]` : ""} (${l.brandName}) x${l.qty} — ${rp(l.salePrice * l.qty)}`,
  );
  const text = [
    `Halo Admin, saya *${order.name}* mau pesan:`,
    `Kode Pesanan: *${order.code}*`,
    order.outletName ? `Outlet: *${order.outletName}*` : "",
    order.pickupTime ? `Waktu ambil: *${order.pickupTime}*` : "",
    "",
    ...lines,
    "",
    `Total: *${rp(order.total)}*`,
    `Pembayaran: ${order.paymentName}`,
    order.note ? `Catatan: ${order.note}` : "",
    `Nomor WA saya: ${order.phone}`,
  ]
    .filter((l) => l !== "")
    .join("\n");
  return `https://wa.me/${order.adminWhatsapp}?text=${encodeURIComponent(text)}`;
}

// Upload bukti bayar untuk satu pesanan. Dipakai di halaman sukses
// checkout dan di daftar "Pesanan Saya". Otorisasi di server memakai kode
// pesanan + nomor WA checkout (atau sesi pelanggan pemilik pesanan).
export function PaymentProofUpload({
  code,
  phone,
  token,
}: {
  code: string;
  phone?: string;
  token?: string | null;
}) {
  const queryClient = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setState("busy");
    try {
      const { dataBase64, mimeType } = await fileToBase64(file);
      await api.uploadPaymentProof({
        code,
        phone: phone || undefined,
        token: token ?? undefined,
        dataBase64,
        mimeType,
      });
      setState("done");
      void queryClient.invalidateQueries({ queryKey: ["my-orders"] });
      void queryClient.invalidateQueries({ queryKey: ["admin-data"] });
    } catch (err) {
      setState("idle");
      setError(
        err instanceof Error ? err.message : "Gagal mengunggah bukti bayar.",
      );
    }
  }

  if (state === "done") {
    return (
      <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
        <Check size={16} strokeWidth={3} aria-hidden />
        Bukti bayar terkirim — admin akan mengecek pembayaranmu.
      </p>
    );
  }
  return (
    <div>
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={state === "busy"}
        className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-bold ring-1 ring-[var(--border)] disabled:opacity-60"
        aria-label={`Upload bukti bayar pesanan ${code}`}
      >
        <Upload size={15} aria-hidden />
        {state === "busy" ? "Mengunggah…" : "Upload Bukti Bayar"}
      </button>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        aria-label={`Pilih gambar bukti bayar pesanan ${code}`}
        onChange={(e) => void onFile(e)}
      />
      {error && (
        <p role="alert" className="mt-1.5 text-sm font-medium text-[var(--deal)]">
          {error}
        </p>
      )}
    </div>
  );
}

const MIN_ORDER_MSG =
  "Kopi Kenangan minimal pemesanan 2 cup — keranjangmu baru berisi 1 cup Kopi Kenangan. Tambah 1 cup lagi dari katalog ya.";

function CheckoutView({
  lines,
  methods,
  customer,
  customerToken,
  outletId,
  outletName,
  outletOpenTime,
  outletCloseTime,
  onBack,
  onPlaced,
  placed,
  onTrack,
  onDone,
}: {
  lines: CartLine[];
  methods: Method[];
  customer: Customer | null;
  customerToken: string | null;
  outletId: number | null;
  outletName: string;
  outletOpenTime: string;
  outletCloseTime: string;
  onBack: () => void;
  onPlaced: (o: PlacedOrder) => void;
  placed: PlacedOrder | null;
  onTrack: (code: string) => void;
  onDone: () => void;
}) {
  const queryClient = useQueryClient();
  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [note, setNote] = useState("");
  const [pickup, setPickup] = useState("Secepatnya");
  const [methodId, setMethodId] = useState<number | null>(null);
  const [formError, setFormError] = useState("");
  const [copied, setCopied] = useState(false);
  const brandOf = useRef(new Map<number, string>());
  const brandSlugOf = useRef(new Map<number, string>());
  const itemBrandOf = useRef(new Map<number, number>());

  const catalog = useQuery({
    queryKey: ["catalog"],
    queryFn: () => api.getCatalog({}),
  });
  for (const b of catalog.data?.brands ?? []) {
    brandOf.current.set(b.id, b.name);
    brandSlugOf.current.set(b.id, b.slug);
  }
  for (const i of catalog.data?.items ?? []) {
    itemBrandOf.current.set(i.id, i.brandId);
  }
  const brandNameOfBrand = (brandId: number) =>
    brandOf.current.get(brandId) ?? "";
  const lineBrandId = (l: CartLine) =>
    l.kind === "item" ? l.item.brandId : l.bundle.brandId;
  const lineDisplayName = (l: CartLine) =>
    l.kind === "item" ? l.item.name : `Paket: ${l.bundle.name}`;

  const selectedMethod =
    methods.find((m) => m.id === methodId) ?? methods[0] ?? null;
  const total = lines.reduce((s, l) => s + lineUnitPrice(l) * l.qty, 0);
  const totalOriginal = lines.reduce(
    (s, l) => s + lineUnitOriginal(l) * l.qty,
    0,
  );
  // Ketentuan toko: Kopi Kenangan minimal pemesanan 2 cup (server juga
  // menegakkan aturan yang sama di createOrder). Isi paket bundling ikut
  // dihitung dari komponennya.
  const kenanganQty = lines.reduce((s, l) => {
    if (l.kind === "item") {
      return brandSlugOf.current.get(l.item.brandId) === "kopi-kenangan"
        ? s + l.qty
        : s;
    }
    return (
      s +
      l.bundle.items.reduce((bs, c) => {
        const cBrand = itemBrandOf.current.get(c.itemId);
        return brandSlugOf.current.get(cBrand ?? -1) === "kopi-kenangan"
          ? bs + c.qty * l.qty
          : bs;
      }, 0)
    );
  }, 0);
  const minOrderBlocked = kenanganQty === 1;
  const pickupOpts = pickupOptions(outletOpenTime, outletCloseTime);

  const createOrder = useMutation({
    mutationFn: async () =>
      await api.createOrder({
        token: customerToken ?? undefined,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        paymentMethodId: selectedMethod!.id,
        outletId: outletId ?? undefined,
        pickupTime: pickup,
        note: note.trim(),
        items: lines.map((l) =>
          l.kind === "item"
            ? {
                itemId: l.item.id,
                variantId: l.variant?.id,
                qty: l.qty,
                sugar: l.sugar,
                ice: l.ice,
                toppingIds:
                  l.toppings.length > 0 ? l.toppings.map((t) => t.id) : undefined,
              }
            : { bundleId: l.bundle.id, qty: l.qty },
        ),
      }),
    onSuccess: (res) => {
      onPlaced({
        code: res.code,
        total: res.total,
        adminWhatsapp: res.adminWhatsapp,
        name: name.trim(),
        phone: phone.trim(),
        paymentName: selectedMethod?.name ?? "",
        outletName,
        pickupTime: pickup,
        note: note.trim(),
        lines: lines.map((l) => ({
          name: lineDisplayName(l),
          brandName: brandNameOfBrand(lineBrandId(l)),
          variantName: l.kind === "item" ? (l.variant?.name ?? "") : "",
          options: lineOptionsLabel(l),
          qty: l.qty,
          salePrice: lineUnitPrice(l),
        })),
      });
      void queryClient.invalidateQueries({ queryKey: ["my-orders"] });
    },
    onError: (e) =>
      setFormError(
        e instanceof Error ? e.message : "Gagal membuat pesanan. Coba lagi.",
      ),
  });

  if (placed) {
    const wa = buildWaLink(placed);
    const method = methods.find((m) => m.name === placed.paymentName);
    return (
      <section className="pt-6" aria-label="Pesanan berhasil dibuat">
        <div className="rounded-[var(--radius)] bg-[var(--surface)] p-5 text-center shadow-sm ring-1 ring-[var(--border)]">
          <span
            aria-hidden
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/50 dark:text-emerald-300"
          >
            <Check size={30} strokeWidth={3} />
          </span>
          <h2 className="font-display mt-3 text-xl font-extrabold">
            Pesanan {placed.code} tercatat!
          </h2>
          <p className="mt-1 text-sm text-[var(--dim)]">
            Pesananmu sudah masuk ke daftar pesanan admin. Terakhir, kirim
            detailnya ke WhatsApp admin agar langsung diproses:
          </p>
          {placed.outletName && (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold">
              <MapPin size={13} aria-hidden />
              Diambil di outlet {placed.outletName}
            </p>
          )}
          {placed.pickupTime && (
            <p className="mt-2 ml-1 inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold">
              <Clock size={13} aria-hidden />
              Waktu ambil: {placed.pickupTime}
            </p>
          )}
          <a
            href={wa}
            target="_blank"
            rel="noreferrer"
            className="mt-4 block rounded-full bg-[#1faa55] px-5 py-3.5 text-base font-bold text-white"
          >
            Kirim Pesanan ke WhatsApp Admin
          </a>
          <div className="mt-5 border-t border-[var(--border)] pt-4 text-left">
            <p className="text-sm font-semibold">
              Bayar {rp(placed.total)} via {placed.paymentName}
            </p>
            {method?.accountNumber ? (
              <p className="price-num mt-1 text-sm">
                {method.name}: <strong>{method.accountNumber}</strong>
                {method.accountName ? ` a.n. ${method.accountName}` : ""}
              </p>
            ) : null}
            {method?.instructions ? (
              <p className="mt-1 text-sm text-[var(--dim)]">
                {method.instructions}
              </p>
            ) : null}
            {method?.type === "qris" ? (
              <img
                src={qrisPoster}
                alt="Poster QRIS promo byvita, Service (NMID ID1026622986267) — scan untuk membayar"
                className="mx-auto mt-3 w-full max-w-[320px] rounded-xl ring-1 ring-[var(--border)]"
              />
            ) : null}
            {!method?.accountNumber && !method?.instructions && (
              <p className="mt-1 text-sm text-[var(--dim)]">
                Detail pembayaran akan dikirim admin lewat WhatsApp.
              </p>
            )}
            <div className="mt-4 border-t border-[var(--border)] pt-3">
              <p className="text-sm font-semibold">Sudah bayar?</p>
              <p className="mt-0.5 text-sm text-[var(--dim)]">
                Upload bukti bayar (screenshot/foto transfer) di sini supaya
                admin bisa langsung mengecek dan memproses pesananmu:
              </p>
              <div className="mt-2">
                <PaymentProofUpload
                  code={placed.code}
                  phone={placed.phone}
                  token={customerToken}
                />
              </div>
            </div>
          </div>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => onTrack(placed.code)}
              className="btn-teal rounded-full px-5 py-2.5 text-sm font-semibold"
            >
              Lacak Pesanan
            </button>
            <button
              type="button"
              onClick={onDone}
              className="rounded-full px-5 py-2.5 text-sm font-semibold ring-1 ring-[var(--border)]"
            >
              Kembali ke Katalog
            </button>
          </div>
          <p className="mt-2 text-xs text-[var(--dim)]">
            Simpan kode {placed.code}: dengan kode ini dan nomor WhatsApp-mu,
            status pesanan bisa dicek kapan saja dari menu Pesanan Saya.
          </p>
        </div>
      </section>
    );
  }

  if (lines.length === 0) {
    return (
      <section className="pt-10 text-center" aria-label="Keranjang kosong">
        <p className="text-[var(--dim)]">Keranjangmu masih kosong.</p>
        <button
          type="button"
          onClick={onBack}
          className="btn-teal mt-3 rounded-full px-5 py-2.5 text-sm font-semibold"
        >
          Lihat Katalog
        </button>
      </section>
    );
  }

  return (
    <section className="pt-4" aria-label="Checkout">
      <button
        type="button"
        onClick={onBack}
        className="text-sm font-semibold text-[var(--dim)]"
      >
        ← Kembali ke katalog
      </button>
      <h2 className="font-display mt-2 text-2xl font-extrabold">Checkout</h2>
      {outletName && (
        <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-[var(--dim)]">
          <MapPin size={15} aria-hidden />
          Diambil di outlet {outletName} — harga &amp; stok mengikuti outlet
          ini.
        </p>
      )}

      <ul className="mt-4 divide-y divide-[var(--border)] rounded-[var(--radius)] bg-[var(--surface)] px-4 shadow-sm ring-1 ring-[var(--border)]">
        {lines.map((l) => (
          <li key={l.key} className="flex items-baseline justify-between gap-3 py-2.5">
            <span className="text-sm">
              <span className="font-medium">{lineDisplayName(l)}</span>{" "}
              <span className="text-[var(--dim)]">
                ({brandNameOfBrand(lineBrandId(l))})
                {l.kind === "item" && l.variant
                  ? ` · ${l.variant.name}`
                  : ""}
                {lineOptionsLabel(l)
                  ? ` · ${lineOptionsLabel(l)}`
                  : ""}{" "}
                x{l.qty}
              </span>
            </span>
            <span className="price-num text-sm font-semibold">
              {rp(lineUnitPrice(l) * l.qty)}
            </span>
          </li>
        ))}
        <li className="flex items-baseline justify-between py-3">
          <span className="font-semibold">Total</span>
          <span className="text-right">
            <span className="price-num text-lg font-bold">{rp(total)}</span>
            {totalOriginal > total && (
              <span className="price-num ml-2 text-sm text-[var(--dim)] line-through">
                {rp(totalOriginal)}
              </span>
            )}
          </span>
        </li>
      </ul>

      {minOrderBlocked && (
        <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
          {MIN_ORDER_MSG}
        </p>
      )}

      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setFormError("");
          if (name.trim().length < 2) {
            setFormError("Isi nama kamu dulu ya.");
            return;
          }
          if (phone.trim().length < 9) {
            setFormError("Nomor WhatsApp minimal 9 digit.");
            return;
          }
          if (!selectedMethod) {
            setFormError("Pilih metode pembayaran dulu.");
            return;
          }
          if (minOrderBlocked) {
            setFormError(MIN_ORDER_MSG);
            return;
          }
          createOrder.mutate();
        }}
      >
        <div>
          <label htmlFor="co-name" className="text-sm font-semibold">
            Nama kamu
          </label>
          <input
            id="co-name"
            {...FIELDS.createOrder.customerName}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="cth. Aan"
            className="mt-1 w-full rounded-xl bg-[var(--surface)] px-3.5 py-2.5 ring-1 ring-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>
        <div>
          <label htmlFor="co-phone" className="text-sm font-semibold">
            Nomor WhatsApp
          </label>
          <input
            id="co-phone"
            {...FIELDS.createOrder.customerPhone}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="cth. 0812xxxxxxx"
            inputMode="tel"
            className="mt-1 w-full rounded-xl bg-[var(--surface)] px-3.5 py-2.5 ring-1 ring-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>
        <div>
          <label htmlFor="co-note" className="text-sm font-semibold">
            Catatan (opsional)
          </label>
          <input
            id="co-note"
            {...FIELDS.createOrder.note}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="cth. less sugar, es sedikit"
            className="mt-1 w-full rounded-xl bg-[var(--surface)] px-3.5 py-2.5 ring-1 ring-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>

        <fieldset>
          <legend className="flex items-center gap-1.5 text-sm font-semibold">
            <Clock size={15} aria-hidden />
            Waktu pengambilan
          </legend>
          <div
            className="mt-2 flex flex-wrap gap-2"
            role="group"
            aria-label="Pilih waktu pengambilan"
          >
            {pickupOpts.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setPickup(opt)}
                aria-pressed={pickup === opt}
                className={`rounded-full px-3.5 py-2 text-sm font-semibold ring-1 ${
                  pickup === opt
                    ? "bg-[var(--accent)] text-white ring-[var(--accent)]"
                    : "bg-[var(--surface)] text-[var(--dim)] ring-[var(--border)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          <p className="mt-1.5 text-xs text-[var(--dim)]">
            Slot mengikuti jam operasional outlet
            {outletName ? ` ${outletName}` : ""} ({outletOpenTime}–
            {outletCloseTime}).
          </p>
        </fieldset>

        <fieldset>
          <legend className="text-sm font-semibold">Metode pembayaran</legend>
          <div className="mt-2 space-y-2">
            {methods.map((m) => (
              <label
                key={m.id}
                className={`flex cursor-pointer items-start gap-3 rounded-xl bg-[var(--surface)] px-4 py-3 ring-1 ${
                  selectedMethod?.id === m.id
                    ? "ring-2 ring-[var(--accent)]"
                    : "ring-[var(--border)]"
                }`}
              >
                <input
                  type="radio"
                  name="payment-method"
                  checked={selectedMethod?.id === m.id}
                  onChange={() => setMethodId(m.id)}
                  className="mt-1"
                />
                <span className="flex-1">
                  <span className="block font-semibold">{m.name}</span>
                  {m.accountNumber ? (
                    <span className="price-num block text-sm text-[var(--dim)]">
                      {m.accountNumber}
                      {m.accountName ? ` a.n. ${m.accountName}` : ""}
                    </span>
                  ) : (
                    <span className="block text-sm text-[var(--dim)]">
                      Detail pembayaran dari admin via WhatsApp
                    </span>
                  )}
                  {m.instructions && (
                    <span
                      className={
                        m.type === "ewallet"
                          ? "mt-1 block rounded-lg bg-amber-50 px-2.5 py-1.5 text-sm font-medium text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"
                          : "block text-sm text-[var(--dim)]"
                      }
                    >
                      {m.instructions}
                    </span>
                  )}
                  {m.type === "qris" && selectedMethod?.id === m.id && (
                    <img
                      src={qrisPoster}
                      alt="Poster QRIS promo byvita, Service (NMID ID1026622986267) — scan untuk membayar"
                      className="mt-3 w-full max-w-[300px] rounded-xl ring-1 ring-[var(--border)]"
                    />
                  )}
                </span>
                {m.accountNumber && selectedMethod?.id === m.id && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      void navigator.clipboard
                        ?.writeText(m.accountNumber)
                        .then(() => {
                          setCopied(true);
                          setTimeout(() => setCopied(false), 1500);
                        })
                        .catch(() => undefined);
                    }}
                    className="rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-[var(--border)]"
                    aria-label={`Salin nomor ${m.name}`}
                  >
                    {copied ? "Tersalin" : "Salin"}
                  </button>
                )}
              </label>
            ))}
            {methods.length === 0 && (
              <p className="text-sm text-[var(--dim)]">
                Metode pembayaran belum diatur admin.
              </p>
            )}
          </div>
        </fieldset>

        {formError && (
          <p role="alert" className="text-sm font-medium text-[var(--deal)]">
            {formError}
          </p>
        )}
        <button
          type="submit"
          disabled={createOrder.isPending}
          className="btn-teal font-display w-full rounded-full px-5 py-3.5 text-base font-bold disabled:opacity-60"
        >
          {createOrder.isPending
            ? "Menyimpan pesanan…"
            : `Buat Pesanan · ${rp(total)}`}
        </button>
        <p className="text-center text-xs text-[var(--dim)]">
          Setelah pesanan dibuat, kamu diarahkan mengirim detailnya ke
          WhatsApp admin untuk diproses.
        </p>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Customer auth + orders
// ---------------------------------------------------------------------------

function AuthView({ onLoggedIn }: { onLoggedIn: (token: string) => void }) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const login = useMutation({
    mutationFn: async () =>
      await api.loginCustomer({ phone: phone.trim(), password }),
    onSuccess: (res) => onLoggedIn(res.token),
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Gagal masuk. Coba lagi."),
  });
  const register = useMutation({
    mutationFn: async () =>
      await api.registerCustomer({
        name: name.trim(),
        phone: phone.trim(),
        password,
      }),
    onSuccess: (res) => onLoggedIn(res.token),
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Gagal daftar. Coba lagi."),
  });

  return (
    <section className="mx-auto max-w-sm pt-8" aria-label="Masuk pelanggan">
      <h2 className="font-display text-center text-2xl font-extrabold">
        {mode === "login" ? "Masuk" : "Daftar Akun"}
      </h2>
      <p className="mt-1 text-center text-sm text-[var(--dim)]">
        Akun pelanggan untuk melihat riwayat pesananmu.
      </p>
      <div className="mt-5 grid grid-cols-2 rounded-full bg-[var(--surface)] p-1 ring-1 ring-[var(--border)]" role="group" aria-label="Pilih mode">
        {(["login", "register"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => {
              setMode(m);
              setError("");
            }}
            aria-pressed={mode === m}
            className={`rounded-full py-2 text-sm font-semibold ${
              mode === m ? "bg-[var(--accent)] text-white" : "text-[var(--dim)]"
            }`}
          >
            {m === "login" ? "Masuk" : "Daftar"}
          </button>
        ))}
      </div>
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (mode === "register" && name.trim().length < 2) {
            setError("Isi nama kamu dulu ya.");
            return;
          }
          if (phone.trim().length < 9) {
            setError("Nomor WhatsApp minimal 9 digit.");
            return;
          }
          if (password.length < 6) {
            setError("Kata sandi minimal 6 karakter.");
            return;
          }
          if (mode === "login") login.mutate();
          else register.mutate();
        }}
      >
        {mode === "register" && (
          <div>
            <label htmlFor="auth-name" className="text-sm font-semibold">Nama</label>
            <input
              id="auth-name"
              {...FIELDS.registerCustomer.name}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full rounded-xl bg-[var(--surface)] px-3.5 py-2.5 ring-1 ring-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
            />
          </div>
        )}
        <div>
          <label htmlFor="auth-phone" className="text-sm font-semibold">Nomor WhatsApp</label>
          <input
            id="auth-phone"
            {...FIELDS.registerCustomer.phone}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            className="mt-1 w-full rounded-xl bg-[var(--surface)] px-3.5 py-2.5 ring-1 ring-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>
        <div>
          <label htmlFor="auth-password" className="text-sm font-semibold">Kata sandi</label>
          <input
            id="auth-password"
            type="password"
            {...FIELDS.registerCustomer.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl bg-[var(--surface)] px-3.5 py-2.5 ring-1 ring-[var(--border)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]"
          />
        </div>
        {error && (
          <p role="alert" className="text-sm font-medium text-[var(--deal)]">{error}</p>
        )}
        <button
          type="submit"
          disabled={login.isPending || register.isPending}
          className="btn-teal font-display w-full rounded-full px-5 py-3 text-base font-bold disabled:opacity-60"
        >
          {mode === "login" ? "Masuk" : "Daftar & Masuk"}
        </button>
      </form>
    </section>
  );
}

function MyOrdersView({
  token,
  customer,
  trackCode,
  onLoginClick,
}: {
  token: string | null;
  customer: Customer | null;
  trackCode: string;
  onLoginClick: () => void;
}) {
  const orders = useQuery({
    queryKey: ["my-orders", token],
    queryFn: () => api.listMyOrders({ token: token ?? "" }),
    enabled: !!token && !!customer,
  });
  if (!customer) {
    return (
      <section className="pt-4" aria-label="Pesanan saya">
        <h2 className="font-display text-2xl font-extrabold">Pesanan Saya</h2>
        <OrderTracker initialCode={trackCode} />
        <div className="mt-6 text-center">
          <p className="text-sm text-[var(--dim)]">
            Punya akun? Masuk untuk melihat semua riwayat pesananmu.
          </p>
          <button
            type="button"
            onClick={onLoginClick}
            className="mt-3 rounded-full px-5 py-2.5 text-sm font-semibold ring-1 ring-[var(--border)]"
          >
            Masuk
          </button>
        </div>
      </section>
    );
  }
  return (
    <section className="pt-4" aria-label="Pesanan saya">
      <h2 className="font-display text-2xl font-extrabold">Pesanan Saya</h2>
      {trackCode && <OrderTracker initialCode={trackCode} />}
      {orders.isPending && (
        <p className="mt-4 text-sm text-[var(--dim)]">Memuat pesanan…</p>
      )}
      {orders.isError && (
        <p className="mt-4 text-sm text-[var(--deal)]">
          Gagal memuat pesanan.{" "}
          <button type="button" className="underline" onClick={() => void orders.refetch()}>
            Coba lagi
          </button>
        </p>
      )}
      <div className="mt-4 space-y-3">
        {(orders.data?.orders ?? []).map((o: MyOrder) => (
          <OrderCard key={o.id} order={o} token={token} />
        ))}
        {orders.data && orders.data.orders.length === 0 && (
          <p className="py-8 text-center text-sm text-[var(--dim)]">
            Belum ada pesanan. Yuk, pesan kopi pertamamu!
          </p>
        )}
      </div>
    </section>
  );
}

export function OrderCard({
  order,
  token,
}: {
  order: MyOrder;
  token?: string | null;
}) {
  return (
    <article className="rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="font-bold">{order.code}</p>
        <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold">
          {STATUS_LABEL[order.status] ?? order.status}
        </span>
      </div>
      <p className="mt-0.5 text-xs text-[var(--dim)]">
        {new Date(order.createdAt).toLocaleString("id-ID", {
          day: "numeric",
          month: "short",
          hour: "2-digit",
          minute: "2-digit",
        })}{" "}
        · {order.paymentMethodName}
        {order.outletName ? ` · Outlet ${order.outletName}` : ""}
        {order.pickupTime ? ` · Ambil: ${order.pickupTime}` : ""}
      </p>
      <OrderSteps status={order.status} stockCheck={order.stockCheck} />
      <StockCheckNote stockCheck={order.stockCheck} />
      <ul className="mt-2 space-y-1 text-sm">
        {order.items.map((l, idx) => (
          <li key={idx} className="flex justify-between gap-3">
            <span className={l.isUnavailable ? "line-through decoration-rose-500" : ""}>
              {l.itemName}{" "}
              <span className="text-[var(--dim)]">
                ({l.brandName}
                {l.variantName ? ` · ${l.variantName}` : ""}
                {l.options ? ` · ${l.options}` : ""}) x{l.qty}
              </span>
              {l.isUnavailable && <SoldOutTag />}
            </span>
            <span className="price-num">{rp(l.unitPrice * l.qty)}</span>
          </li>
        ))}
      </ul>
      <p className="price-num mt-2 border-t border-[var(--border)] pt-2 text-right font-bold">
        {rp(order.total)}
      </p>
      <div className="mt-2">
        {order.paymentProofUrl ? (
          <a
            href={order.paymentProofUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400"
          >
            <img
              src={order.paymentProofUrl}
              alt={`Bukti bayar pesanan ${order.code}`}
              className="h-10 w-10 rounded-lg object-cover ring-1 ring-[var(--border)]"
            />
            Bukti bayar terkirim — ketuk untuk melihat
          </a>
        ) : order.status === "pending" ? (
          <PaymentProofUpload code={order.code} token={token} />
        ) : null}
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Lacak pesanan (tanpa login): kode pesanan + nomor WhatsApp saat checkout
// ---------------------------------------------------------------------------

function viewFromHash(): View {
  const h = window.location.hash;
  if (h.startsWith("#admin")) return "admin";
  if (h.startsWith("#lacak")) return "pesanan";
  return "katalog";
}

function trackCodeFromHash(): string {
  const m = /^#lacak\/([^/?#]+)/.exec(window.location.hash);
  if (!m || !m[1]) return "";
  try {
    return decodeURIComponent(m[1]).toUpperCase();
  } catch {
    return "";
  }
}

function loadLastOrder(): { code: string; phone: string } | null {
  try {
    const raw = localStorage.getItem(LAST_ORDER_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as { code?: unknown; phone?: unknown };
    if (typeof v.code === "string" && typeof v.phone === "string") {
      return { code: v.code, phone: v.phone };
    }
  } catch {
    /* abaikan data rusak */
  }
  return null;
}

const STEP_LABELS = ["Diterima", "Cek stok", "Diproses", "Siap diambil", "Selesai"] as const;

function stepIndex(status: string, stockCheck: string): number {
  switch (status) {
    case "done":
      return 4;
    case "ready":
      return 3;
    case "processing":
      return 2;
    default:
      return stockCheck === "unchecked" ? 0 : 1;
  }
}

export function OrderSteps({ status, stockCheck }: { status: string; stockCheck: string }) {
  if (status === "cancelled") {
    return (
      <p className="mt-2 rounded-lg bg-rose-50 px-3 py-2 text-sm font-semibold text-rose-900 dark:bg-rose-950 dark:text-rose-100">
        Pesanan ini dibatalkan.
      </p>
    );
  }
  const current = stepIndex(status, stockCheck);
  return (
    <ol className="mt-3 grid grid-cols-5 gap-1" aria-label="Status pesanan">
      {STEP_LABELS.map((label, i) => {
        const done = i <= current;
        return (
          <li key={label} className="flex flex-col items-center gap-1 text-center" aria-current={i === current ? "step" : undefined}>
            <span
              aria-hidden
              className={`h-1.5 w-full rounded-full ${done ? "bg-emerald-500" : "bg-[var(--border)]"}`}
            />
            <span className={`text-[11px] leading-tight ${i === current ? "font-bold" : done ? "font-medium" : "text-[var(--dim)]"}`}>
              {label}
              <span className="sr-only">{done ? " (sudah)" : " (belum)"}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

function StockCheckNote({ stockCheck }: { stockCheck: string }) {
  const text: Record<string, string> = {
    unchecked: "Admin sedang mengecek ketersediaan menu di outlet.",
    available: "Semua menu tersedia di outlet.",
    partial: "Sebagian menu habis di outlet. Admin akan menghubungimu lewat WhatsApp untuk ganti menu atau pengembalian dana.",
    unavailable: "Semua menu sedang habis di outlet. Admin akan menghubungimu lewat WhatsApp.",
  };
  const tone =
    stockCheck === "available"
      ? "text-emerald-700 dark:text-emerald-400"
      : stockCheck === "unchecked"
        ? "text-[var(--dim)]"
        : "text-rose-700 dark:text-rose-300";
  return <p className={`mt-2 text-sm font-medium ${tone}`}>{text[stockCheck] ?? ""}</p>;
}

function SoldOutTag() {
  return (
    <span className="ml-1.5 inline-block rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-semibold text-rose-900 no-underline dark:bg-rose-950 dark:text-rose-100">
      Habis
    </span>
  );
}

function OrderTracker({ initialCode }: { initialCode: string }) {
  const last = useMemo(loadLastOrder, []);
  const [code, setCode] = useState(initialCode || last?.code || "");
  const [phone, setPhone] = useState(
    last && (!initialCode || last.code === initialCode) ? last.phone : "",
  );
  const [query, setQuery] = useState<{ code: string; phone: string } | null>(() =>
    initialCode && last && last.code === initialCode ? { code: last.code, phone: last.phone } : null,
  );

  useEffect(() => {
    if (initialCode) setCode(initialCode);
  }, [initialCode]);

  const result = useQuery({
    queryKey: ["track-order", query?.code, query?.phone],
    queryFn: () => api.trackOrder({ code: query!.code, phone: query!.phone }),
    enabled: query !== null,
    retry: false,
    refetchInterval: (q) => {
      const st = q.state.data?.order.status;
      return st === "done" || st === "cancelled" ? false : 30_000;
    },
  });

  const o = result.data?.order;
  return (
    <div className="mt-4 rounded-[var(--radius)] bg-[var(--surface)] p-4 shadow-sm ring-1 ring-[var(--border)]">
      <h3 className="font-display text-lg font-bold">Lacak pesanan</h3>
      <form
        className="mt-2 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery({ code: code.trim().toUpperCase(), phone: phone.trim() });
        }}
      >
        <div>
          <label htmlFor="track-code" className="text-sm font-semibold">
            Kode pesanan
          </label>
          <input
            id="track-code"
            name="code"
            required
            minLength={4}
            maxLength={20}
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="cth. KO-AB12CD"
            autoCapitalize="characters"
            className="mt-1 w-full rounded-xl bg-[var(--bg)] px-3.5 py-2.5 uppercase ring-1 ring-[var(--border)]"
          />
        </div>
        <div>
          <label htmlFor="track-phone" className="text-sm font-semibold">
            Nomor WhatsApp
          </label>
          <input
            id="track-phone"
            name="phone"
            required
            minLength={9}
            maxLength={20}
            inputMode="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="nomor saat checkout"
            className="mt-1 w-full rounded-xl bg-[var(--bg)] px-3.5 py-2.5 ring-1 ring-[var(--border)]"
          />
        </div>
        <button
          type="submit"
          disabled={result.isFetching}
          className="btn-teal rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
        >
          {result.isFetching && !o ? "Mencari…" : "Lacak"}
        </button>
      </form>

      {result.isError && (
        <p role="alert" className="mt-3 text-sm font-medium text-red-600">
          {result.error instanceof Error ? result.error.message : "Pesanan tidak ditemukan."}
        </p>
      )}

      {o && (
        <div className="mt-4 border-t border-[var(--border)] pt-3" aria-live="polite">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-bold">
              {o.code} · {o.customerName}
            </p>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold">
              {STATUS_LABEL[o.status] ?? o.status}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--dim)]">
            {o.outletName ? `Outlet ${o.outletName}` : "Outlet belum dipilih"}
            {o.pickupTime ? ` · Ambil: ${o.pickupTime}` : ""} · {o.paymentMethodName}
            {o.hasPaymentProof ? " · bukti bayar diterima" : " · bukti bayar belum diunggah"}
          </p>
          <OrderSteps status={o.status} stockCheck={o.stockCheck} />
          <StockCheckNote stockCheck={o.stockCheck} />
          <ul className="mt-2 space-y-1 text-sm">
            {o.items.map((l, idx) => (
              <li key={idx} className="flex justify-between gap-3">
                <span className={l.isUnavailable ? "line-through decoration-rose-500" : ""}>
                  {l.itemName}{" "}
                  <span className="text-[var(--dim)]">
                    ({l.brandName}
                    {l.variantName ? ` · ${l.variantName}` : ""}
                {l.options ? ` · ${l.options}` : ""}) x{l.qty}
                  </span>
                  {l.isUnavailable && <SoldOutTag />}
                </span>
                <span className="price-num">{rp(l.unitPrice * l.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex items-center justify-between border-t border-[var(--border)] pt-2">
            <button
              type="button"
              onClick={() => void result.refetch()}
              className="text-sm font-semibold underline"
            >
              {result.isFetching ? "Memperbarui…" : "Perbarui"}
            </button>
            <span className="price-num font-bold">{rp(o.total)}</span>
          </div>
        </div>
      )}
    </div>
  );
}
