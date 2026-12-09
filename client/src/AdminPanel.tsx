import { useEffect, useMemo, useRef, useState, type ChangeEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowLeft,
  ChevronRight,
  Coffee,
  CupSoda,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  MapPinned,
  Package,
  Palette,
  ReceiptText,
  Settings,
  Store,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { fileToBase64 } from "@hatch/space-sdk/client";
import { actionFields } from "@hatch/space-sdk/fields" with { type: "macro" };
import { api, type ApiResponse } from "./api";
import type { Actions } from "../../server/src/actions";
import { adjustedPrice, rp, STATUS_LABEL } from "./App";
import qrisPoster from "./assets/qris-poster.jpeg";

const FIELDS = actionFields<typeof Actions>();
const ADMIN_TOKEN_KEY = "katalog-orderan:admin-token";

type AdminData = ApiResponse<typeof api, "adminGetData">;
type Brand = AdminData["brands"][number];
type Item = AdminData["items"][number];
type Variant = AdminData["variants"][number];
type Bundle = AdminData["bundles"][number];
type Outlet = AdminData["outlets"][number];
type Topping = AdminData["toppings"][number];
type Override = AdminData["overrides"][number];
type CityPrice = AdminData["cityPrices"][number];
type Payment = AdminData["payments"][number];
type Order = AdminData["orders"][number];
type Stats = AdminData["stats"];
type Appearance = AdminData["appearance"];

type Section =
  | "dashboard"
  | "pesanan"
  | "menu"
  | "topping"
  | "hargakota"
  | "bundling"
  | "outlet"
  | "brand"
  | "bayar"
  | "tampilan"
  | "pengaturan";

const SECTION_IDS: Section[] = [
  "dashboard",
  "pesanan",
  "menu",
  "topping",
  "hargakota",
  "bundling",
  "outlet",
  "brand",
  "bayar",
  "tampilan",
  "pengaturan",
];

// Bagian admin dari alamat #admin/<bagian>; #admin saja berarti daftar
// menu panel admin (belum ada bagian yang dipilih).
function sectionFromHash(): Section | null {
  const part = window.location.hash.replace(/^#admin\/?/, "");
  return SECTION_IDS.includes(part as Section) ? (part as Section) : null;
}

export function AdminPanel() {
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(ADMIN_TOKEN_KEY),
  );
  const status = useQuery({
    queryKey: ["admin-status"],
    queryFn: () => api.adminStatus({}),
  });
  const session = useQuery({
    queryKey: ["session", token],
    queryFn: () => (token ? api.getSession({ token }) : null),
    enabled: !!token,
  });
  const isAdmin = session.data?.isAdmin === true;

  function saveToken(t: string) {
    localStorage.setItem(ADMIN_TOKEN_KEY, t);
    setToken(t);
  }
  function clearToken() {
    if (token) void api.logout({ token }).catch(() => undefined);
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken(null);
  }

  if (status.isPending) {
    return <p className="pt-10 text-center text-sm text-[var(--dim)]">Memuat panel admin…</p>;
  }
  if (!isAdmin) {
    return (
      <AdminAuth
        hasPassword={status.data?.hasAdminPassword ?? false}
        hasRecoveryCode={status.data?.hasRecoveryCode ?? false}
        onLoggedIn={saveToken}
      />
    );
  }
  return <AdminMain token={token ?? ""} onLogout={clearToken} />;
}

function AdminAuth({
  hasPassword,
  hasRecoveryCode,
  onLoggedIn,
}: {
  hasPassword: boolean;
  hasRecoveryCode: boolean;
  onLoggedIn: (token: string) => void;
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"auth" | "reset" | "show-recovery">("auth");
  const [recoveryCode, setRecoveryCode] = useState("");
  const [pendingToken, setPendingToken] = useState("");
  const [resetCode, setResetCode] = useState("");
  const [resetPassword, setResetPassword] = useState("");
  const [resetConfirm, setResetConfirm] = useState("");
  const queryClient = useQueryClient();

  const setup = useMutation({
    mutationFn: async () => await api.setupAdmin({ password }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-status"] });
      // Kode pemulihan hanya tampil satu kali di sini — admin wajib
      // menyimpannya sebelum masuk ke panel.
      setRecoveryCode(res.recoveryCode);
      setPendingToken(res.token);
      setMode("show-recovery");
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal. Coba lagi."),
  });
  const login = useMutation({
    mutationFn: async () => await api.loginAdmin({ password }),
    onSuccess: (res) => onLoggedIn(res.token),
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal masuk."),
  });
  const reset = useMutation({
    mutationFn: async () =>
      await api.resetAdminPassword({
        recoveryCode: resetCode.trim(),
        newPassword: resetPassword,
      }),
    onSuccess: (res) => {
      void queryClient.invalidateQueries({ queryKey: ["admin-status"] });
      onLoggedIn(res.token);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal mereset kata sandi."),
  });

  if (mode === "show-recovery") {
    return (
      <section className="mx-auto max-w-sm pt-8" aria-label="Kode pemulihan admin">
        <h2 className="font-display text-center text-2xl font-bold">
          Simpan Kode Pemulihan Ini
        </h2>
        <p className="mt-1 text-center text-sm text-[var(--dim)]">
          Kode ini hanya tampil <strong>satu kali</strong>. Kalau suatu hari
          kamu lupa kata sandi admin, kode inilah satu-satunya cara masuk
          kembali. Catat atau screenshot sekarang.
        </p>
        <p className="price-num mt-4 rounded-xl border-2 border-dashed border-[var(--text)] bg-[var(--bg)] px-4 py-3 text-center text-xl font-extrabold tracking-widest">
          {recoveryCode}
        </p>
        <button
          type="button"
          onClick={() => onLoggedIn(pendingToken)}
          className="mt-4 w-full rounded-full bg-[var(--text)] px-5 py-3 text-base font-bold text-[var(--bg)]"
        >
          Sudah saya simpan — Masuk Panel Admin
        </button>
      </section>
    );
  }

  if (mode === "reset") {
    return (
      <section className="mx-auto max-w-sm pt-8" aria-label="Reset kata sandi admin">
        <h2 className="font-display text-center text-2xl font-bold">
          Reset Kata Sandi Admin
        </h2>
        <p className="mt-1 text-center text-sm text-[var(--dim)]">
          Masukkan kode pemulihan yang kamu simpan saat membuat kata sandi
          admin, lalu buat kata sandi baru. Kode pemulihan hangus setelah
          dipakai — buat yang baru nanti di Pengaturan.
        </p>
        <form
          className="mt-5 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            if (resetCode.trim().length < 8) {
              setError("Kode pemulihan tidak lengkap.");
              return;
            }
            if (resetPassword.length < 6) {
              setError("Kata sandi baru minimal 6 karakter.");
              return;
            }
            if (resetPassword !== resetConfirm) {
              setError("Konfirmasi kata sandi tidak sama.");
              return;
            }
            reset.mutate();
          }}
        >
          <div>
            <label htmlFor="reset-code" className="text-sm font-semibold">
              Kode pemulihan
            </label>
            <input
              id="reset-code"
              type="text"
              {...FIELDS.resetAdminPassword.recoveryCode}
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              placeholder="cth. AB3D-EF5H-JK7M"
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
              autoComplete="off"
            />
          </div>
          <div>
            <label htmlFor="reset-password" className="text-sm font-semibold">
              Kata sandi baru
            </label>
            <input
              id="reset-password"
              type="password"
              {...FIELDS.resetAdminPassword.newPassword}
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label htmlFor="reset-confirm" className="text-sm font-semibold">
              Konfirmasi kata sandi baru
            </label>
            <input
              id="reset-confirm"
              type="password"
              value={resetConfirm}
              onChange={(e) => setResetConfirm(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
              autoComplete="new-password"
            />
          </div>
          {error && (
            <p role="alert" className="text-sm font-medium text-red-600">{error}</p>
          )}
          <button
            type="submit"
            disabled={reset.isPending}
            className="w-full rounded-full bg-[var(--text)] px-5 py-3 text-base font-bold text-[var(--bg)] disabled:opacity-60"
          >
            {reset.isPending ? "Mereset…" : "Reset Kata Sandi & Masuk"}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("auth");
              setError("");
            }}
            className="w-full rounded-full px-5 py-2 text-sm font-semibold text-[var(--dim)]"
          >
            Kembali ke halaman masuk
          </button>
        </form>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-sm pt-8" aria-label="Masuk admin">
      <h2 className="font-display text-center text-2xl font-bold">Panel Admin</h2>
      <p className="mt-1 text-center text-sm text-[var(--dim)]">
        {hasPassword
          ? "Masuk untuk mengelola katalog, harga, logo, pembayaran, dan pesanan. Kata sandi ini adalah yang kamu buat sendiri saat pertama kali membuka panel admin."
          : "Buat kata sandi admin pertama untuk mulai mengelola katalog."}
      </p>
      <form
        className="mt-5 space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (password.length < 6) {
            setError("Kata sandi minimal 6 karakter.");
            return;
          }
          if (!hasPassword) {
            if (password !== confirm) {
              setError("Konfirmasi kata sandi tidak sama.");
              return;
            }
            setup.mutate();
          } else {
            login.mutate();
          }
        }}
      >
        <div>
          <label htmlFor="admin-password" className="text-sm font-semibold">
            Kata sandi admin
          </label>
          <input
            id="admin-password"
            type="password"
            {...FIELDS.setupAdmin.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
            autoComplete={hasPassword ? "current-password" : "new-password"}
          />
        </div>
        {!hasPassword && (
          <div>
            <label htmlFor="admin-confirm" className="text-sm font-semibold">
              Konfirmasi kata sandi
            </label>
            <input
              id="admin-confirm"
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
              autoComplete="new-password"
            />
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm font-medium text-red-600">{error}</p>
        )}
        <button
          type="submit"
          disabled={setup.isPending || login.isPending}
          className="w-full rounded-full bg-[var(--text)] px-5 py-3 text-base font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {hasPassword ? "Masuk Admin" : "Buat Kata Sandi & Masuk"}
        </button>
      </form>
      {hasPassword &&
        (hasRecoveryCode ? (
          <button
            type="button"
            onClick={() => {
              setMode("reset");
              setError("");
            }}
            className="mt-3 w-full rounded-full px-5 py-2 text-sm font-semibold text-[var(--dim)] underline"
          >
            Lupa kata sandi? Reset pakai kode pemulihan
          </button>
        ) : (
          <p className="mt-3 text-center text-xs leading-relaxed text-[var(--dim)]">
            Kode pemulihan belum dibuat untuk akun admin ini. Kalau kamu
            masih ingat kata sandinya, masuk lalu buat kode pemulihan di
            bagian Pengaturan agar bisa reset kalau lupa.
          </p>
        ))}
    </section>
  );
}

function AdminMain({
  token,
  onLogout,
}: {
  token: string;
  onLogout: () => void;
}) {
  // Menu panel admin terpisah per bagian: di HP panel dibuka sebagai
  // daftar menu, tiap bagian terbuka sebagai halaman sendiri (dengan
  // tombol kembali ke menu); di layar lebar menu jadi sidebar tetap.
  // Alamatnya mengikuti hash #admin/<bagian> agar bisa dibuka langsung.
  const [section, setSection] = useState<Section | null>(() =>
    sectionFromHash(),
  );
  const data = useQuery({
    queryKey: ["admin-data", token],
    queryFn: () => api.adminGetData({ token }),
  });

  useEffect(() => {
    const onHashChange = () => {
      if (window.location.hash.startsWith("#admin")) {
        setSection(sectionFromHash());
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  function openSection(id: Section) {
    setSection(id);
    window.location.hash = `admin/${id}`;
    window.scrollTo({ top: 0 });
  }

  function backToMenu() {
    setSection(null);
    window.location.hash = "admin";
    window.scrollTo({ top: 0 });
  }

  const sections: Array<{
    id: Section;
    label: string;
    desc: string;
    icon: LucideIcon;
  }> = [
    { id: "dashboard", label: "Dashboard", desc: "Ringkasan & grafik penjualan", icon: LayoutDashboard },
    { id: "pesanan", label: "Pesanan", desc: "Kelola pesanan yang masuk", icon: ReceiptText },
    { id: "menu", label: "Menu & Harga", desc: "Harga, foto & varian menu", icon: Coffee },
    { id: "topping", label: "Topping", desc: "Topping minuman & harganya", icon: CupSoda },
    { id: "hargakota", label: "Harga per Kota", desc: "Harga khusus tiap kota", icon: MapPinned },
    { id: "bundling", label: "Bundling", desc: "Paket bundling hemat", icon: Package },
    { id: "outlet", label: "Outlet & Stok", desc: "Outlet, jam buka & stok", icon: Store },
    { id: "brand", label: "Brand & Logo", desc: "Brand, logo & tagline", icon: ImageIcon },
    { id: "bayar", label: "Pembayaran", desc: "Metode pembayaran toko", icon: Wallet },
    { id: "tampilan", label: "Tampilan & Sambutan", desc: "Sambutan, tema & katalog", icon: Palette },
    { id: "pengaturan", label: "Pengaturan", desc: "WhatsApp admin & keamanan", icon: Settings },
  ];
  // Di layar lebar konten selalu tampil (bawaan Dashboard); di HP konten
  // baru tampil setelah menu dipilih.
  const activeSection: Section = section ?? "dashboard";
  const activeMeta =
    sections.find((s) => s.id === activeSection) ?? sections[0];
  const pendingCount = data.data
    ? data.data.orders.filter((o) => o.status === "pending").length
    : 0;

  return (
    <section className="pt-4" aria-label="Panel admin">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold">Panel Admin</h2>
          <p className="text-sm text-[var(--dim)]">
            {section
              ? activeMeta?.desc
              : "Pilih menu yang mau dikelola."}
          </p>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="flex shrink-0 items-center gap-1.5 rounded-full border border-[var(--border)] px-3.5 py-1.5 text-sm font-semibold text-[var(--dim)]"
        >
          <LogOut size={15} aria-hidden />
          Keluar
        </button>
      </div>

      <div className="mt-4 md:grid md:grid-cols-[248px_minmax(0,1fr)] md:items-start md:gap-6">
        {/* Menu panel admin: grid menu di HP, sidebar di layar lebar. */}
        <nav
          aria-label="Menu panel admin"
          className={section ? "hidden md:block" : "block"}
        >
          <div className="grid grid-cols-2 gap-3 md:sticky md:top-20 md:flex md:flex-col md:gap-1.5 md:rounded-[var(--radius)] md:border md:border-[var(--border)] md:bg-[var(--surface)] md:p-2.5">
            {sections.map((s) => {
              const Icon = s.icon;
              const active = activeSection === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => openSection(s.id)}
                  aria-current={active ? "page" : undefined}
                  className={`flex flex-col items-start gap-2 rounded-[var(--radius)] border p-3.5 text-left md:flex-row md:items-center md:gap-3 md:rounded-xl md:border-0 md:px-3 md:py-2.5 ${
                    active
                      ? "border-[var(--accent)] bg-[var(--accent-soft)] md:bg-[var(--accent)] md:text-white"
                      : "border-[var(--border)] bg-[var(--surface)]"
                  }`}
                >
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                      active
                        ? "bg-[var(--accent)] text-white md:bg-white/20"
                        : "bg-[var(--accent-soft)] text-[var(--accent)]"
                    }`}
                  >
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-sm font-bold leading-snug">
                      {s.label}
                      {s.id === "pesanan" && pendingCount > 0 && (
                        <span className="price-num rounded-full bg-[var(--deal)] px-1.5 py-0.5 text-[11px] font-extrabold leading-none text-white">
                          {pendingCount}
                        </span>
                      )}
                    </span>
                    <span
                      className={`mt-0.5 block text-xs leading-snug ${
                        active ? "text-[var(--dim)] md:text-white/80" : "text-[var(--dim)]"
                      }`}
                    >
                      {s.desc}
                    </span>
                  </span>
                  <ChevronRight
                    size={16}
                    aria-hidden
                    className="hidden shrink-0 text-[var(--dim)] md:block"
                  />
                </button>
              );
            })}
          </div>
        </nav>

        {/* Isi bagian yang dipilih: halaman terpisah per menu. */}
        <div className={section ? "min-w-0" : "hidden min-w-0 md:block"}>
          {section && (
            <button
              type="button"
              onClick={backToMenu}
              className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3.5 py-1.5 text-sm font-semibold md:hidden"
            >
              <ArrowLeft size={15} aria-hidden />
              Menu Admin
            </button>
          )}
          <h3 className="font-display mt-3 text-xl font-bold md:mt-0">
            {activeMeta?.label}
          </h3>

          {data.isPending && (
            <p className="mt-6 text-sm text-[var(--dim)]">Memuat data admin…</p>
          )}
          {data.isError && (
            <p className="mt-6 text-sm text-red-600">
              Gagal memuat data.{" "}
              <button type="button" className="underline" onClick={() => void data.refetch()}>
                Coba lagi
              </button>
            </p>
          )}
      {data.data && activeSection === "dashboard" && (
        <DashboardSection stats={data.data.stats} />
      )}
      {data.data && activeSection === "pesanan" && (
        <OrdersSection token={token} orders={data.data.orders} />
      )}
      {data.data && activeSection === "menu" && (
        <MenuSection
          token={token}
          brands={data.data.brands}
          items={data.data.items}
          variants={data.data.variants}
        />
      )}
      {data.data && activeSection === "topping" && (
        <ToppingSection
          token={token}
          brands={data.data.brands}
          toppings={data.data.toppings}
        />
      )}
      {data.data && activeSection === "hargakota" && (
        <CityPriceSection
          token={token}
          brands={data.data.brands}
          items={data.data.items}
          outlets={data.data.outlets}
          cityPrices={data.data.cityPrices}
        />
      )}
      {data.data && activeSection === "bundling" && (
        <BundleSection
          token={token}
          brands={data.data.brands}
          items={data.data.items}
          bundles={data.data.bundles}
        />
      )}
      {data.data && activeSection === "outlet" && (
        <OutletSection
          token={token}
          brands={data.data.brands}
          items={data.data.items}
          outlets={data.data.outlets}
          overrides={data.data.overrides}
        />
      )}
      {data.data && activeSection === "brand" && (
        <BrandSection token={token} brands={data.data.brands} />
      )}
      {data.data && activeSection === "bayar" && (
        <PaymentSection token={token} payments={data.data.payments} />
      )}
      {data.data && activeSection === "tampilan" && (
        <AppearanceSection token={token} appearance={data.data.appearance} />
      )}
      {data.data && activeSection === "pengaturan" && (
        <SettingsSection
          token={token}
          adminWhatsapp={data.data.adminWhatsapp}
          priceSyncNote={data.data.priceSyncNote}
          priceCheckedAt={data.data.priceCheckedAt}
          storeOpen={data.data.storeOpen}
        />
      )}
        </div>
      </div>
    </section>
  );
}

function useAdminRefresh() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: ["admin-data"] });
    void queryClient.invalidateQueries({ queryKey: ["catalog"] });
    void queryClient.invalidateQueries({ queryKey: ["payment-methods"] });
  };
}

// ---------------------------------------------------------------------------
// Dashboard: ringkasan & grafik penjualan
// ---------------------------------------------------------------------------

const STATUS_COLORS: Record<string, string> = {
  pending: "#f59e0b",
  processing: "#1e3a5f",
  ready: "#0ea5e9",
  done: "#16a34a",
  cancelled: "#e11d48",
};
const BRAND_CHART_COLORS = ["#1e3a5f", "#64748b", "#b45309", "#16a34a", "#be185d"];

function KpiCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <p className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]">
        {label}
      </p>
      <p className="price-num font-display mt-1 text-2xl font-extrabold leading-tight">
        {value}
      </p>
      {sub && <p className="mt-0.5 text-xs text-[var(--dim)]">{sub}</p>}
    </div>
  );
}

function DashboardSection({ stats }: { stats: Stats }) {
  const chartText = { fontSize: 11, fill: "var(--dim)" } as const;
  const hasSales = stats.totalOrders > 0;
  return (
    <div className="mt-4 space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiCard label="Total pendapatan" value={rp(stats.totalRevenue)} sub={`${stats.totalOrders} pesanan (di luar yang batal)`} />
        <KpiCard label="Pendapatan hari ini" value={rp(stats.revenueToday)} sub={`${stats.ordersToday} pesanan hari ini`} />
        <KpiCard label="Menunggu diproses" value={String(stats.pendingCount)} sub="Pesanan berstatus pending" />
        <KpiCard label="Item terjual" value={String(stats.itemsSold)} sub="Total cup/item dari semua pesanan" />
        <KpiCard label="Rata-rata pesanan" value={rp(stats.avgOrderValue)} sub="Per pesanan yang tidak batal" />
        <KpiCard label="Brand terlaris" value={stats.byBrand[0]?.brandName ?? "—"} sub={stats.byBrand[0] ? `${rp(stats.byBrand[0].revenue)} pendapatan` : "Belum ada penjualan"} />
      </div>

      {!hasSales && (
        <p className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] px-4 py-6 text-center text-sm text-[var(--dim)]">
          Belum ada pesanan yang tercatat. Grafik penjualan akan terisi
          otomatis begitu pelanggan mulai memesan.
        </p>
      )}

      <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
        <h3 className="font-display text-base font-bold">
          Pendapatan 14 hari terakhir
        </h3>
        <div className="mt-3 h-56" aria-label="Grafik pendapatan harian 14 hari terakhir" role="img">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={stats.daily} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="label" tick={chartText} tickLine={false} interval="preserveStartEnd" />
              <YAxis tick={chartText} tickLine={false} width={64} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}rb` : String(v))} />
              <Tooltip formatter={(value) => [rp(Number(value ?? 0)), "Pendapatan"]} labelFormatter={(label) => `Tanggal ${label}`} />
              <Area type="monotone" dataKey="revenue" stroke="#1e3a5f" fill="#1e3a5f" fillOpacity={0.18} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <h3 className="font-display text-base font-bold">
            Pesanan per hari (14 hari)
          </h3>
          <div className="mt-3 h-48" aria-label="Grafik jumlah pesanan harian 14 hari terakhir" role="img">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.daily} margin={{ top: 4, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={chartText} tickLine={false} interval="preserveStartEnd" />
                <YAxis tick={chartText} tickLine={false} width={32} allowDecimals={false} />
                <Tooltip formatter={(value) => [`${Number(value ?? 0)} pesanan`, "Pesanan"]} labelFormatter={(label) => `Tanggal ${label}`} />
                <Bar dataKey="orders" fill="#1e3a5f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <h3 className="font-display text-base font-bold">Pesanan per status</h3>
          <div className="mt-3 h-48" aria-label="Grafik pesanan berdasarkan status" role="img">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.byStatus} dataKey="count" nameKey="status" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {stats.byStatus.map((s) => (
                    <Cell key={s.status} fill={STATUS_COLORS[s.status] ?? "#64748b"} />
                  ))}
                </Pie>
                <Tooltip formatter={(value, name) => [`${Number(value ?? 0)} pesanan`, STATUS_LABEL[String(name)] ?? String(name)]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
            {stats.byStatus.map((s) => (
              <li key={s.status} className="flex items-center gap-1.5 text-xs font-medium text-[var(--dim)]">
                <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: STATUS_COLORS[s.status] ?? "#64748b" }} />
                {STATUS_LABEL[s.status] ?? s.status}: {s.count}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <h3 className="font-display text-base font-bold">Pendapatan per brand</h3>
          {stats.byBrand.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--dim)]">Belum ada penjualan per brand.</p>
          ) : (
            <div className="mt-3 h-48" aria-label="Grafik pendapatan per brand" role="img">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byBrand} layout="vertical" margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis type="number" tick={chartText} tickLine={false} tickFormatter={(v: number) => (v >= 1000 ? `${Math.round(v / 1000)}rb` : String(v))} />
                  <YAxis type="category" dataKey="brandName" tick={chartText} tickLine={false} width={96} />
                  <Tooltip formatter={(value) => [rp(Number(value ?? 0)), "Pendapatan"]} />
                  <Bar dataKey="revenue" radius={[0, 4, 4, 0]}>
                    {stats.byBrand.map((b, i) => (
                      <Cell key={b.brandName} fill={BRAND_CHART_COLORS[i % BRAND_CHART_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
          <h3 className="font-display text-base font-bold">Menu terlaris</h3>
          {stats.topItems.length === 0 ? (
            <p className="mt-3 text-sm text-[var(--dim)]">Belum ada menu yang terjual.</p>
          ) : (
            <ol className="mt-2 divide-y divide-[var(--border)]">
              {stats.topItems.map((t, i) => (
                <li key={t.itemName} className="flex items-baseline justify-between gap-3 py-2">
                  <span className="min-w-0 text-sm font-medium">
                    <span className="price-num mr-2 font-bold text-[var(--dim)]">{i + 1}.</span>
                    {t.itemName}
                  </span>
                  <span className="price-num shrink-0 text-sm text-[var(--dim)]">
                    {t.qty} terjual · {rp(t.revenue)}
                  </span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Harga per Kota: harga menu tiap brand memang berbeda antar kota, jadi
// admin menetapkan harga asli & harga jual khusus per kota di sini
// (berlaku ke semua outlet brand itu di kota tersebut). Kolom kosong =
// menu itu mengikuti harga dasar katalog di kota ini. Di bagian atas ada
// alat ubah harga jual massal berdasarkan harga asli untuk semua kota.
// ---------------------------------------------------------------------------

function parseCityPriceInput(s: string): number | null | undefined {
  const t = s.replace(/[.\s]/g, "");
  if (t === "") return null;
  if (!/^\d+$/.test(t)) return undefined;
  const n = Number(t);
  return Number.isSafeInteger(n) ? n : undefined;
}

function BulkPriceTool({
  token,
  brands,
  items,
}: {
  token: string;
  brands: Brand[];
  items: Item[];
}) {
  const refresh = useAdminRefresh();
  const [brandId, setBrandId] = useState(0); // 0 = semua brand
  const [originalPrice, setOriginalPrice] = useState("");
  const [newSale, setNewSale] = useState("");
  const [confirming, setConfirming] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const priceOptions = useMemo(() => {
    const map = new Map<number, number>();
    for (const i of items) {
      if (brandId !== 0 && i.brandId !== brandId) continue;
      map.set(i.originalPrice, (map.get(i.originalPrice) ?? 0) + 1);
    }
    return [...map.entries()].sort((a, b) => a[0] - b[0]);
  }, [items, brandId]);
  const selectedCount =
    priceOptions.find(([p]) => String(p) === originalPrice)?.[1] ?? 0;
  const parsedSale = parseCityPriceInput(newSale);

  const apply = useMutation({
    mutationFn: async () =>
      await api.adminBulkSetSalePrice({
        token,
        brandId: brandId === 0 ? null : brandId,
        originalPrice: Number(originalPrice),
        newSalePrice: parsedSale ?? 0,
      }),
    onSuccess: (r) => {
      refresh();
      setConfirming(false);
      setResult(
        `Berhasil diterapkan: ${r.itemsUpdated} harga jual dasar menu diubah` +
          (r.cityRowsUpdated > 0 ? `, ${r.cityRowsUpdated} harga khusus kota ikut diubah` : "") +
          (r.outletRowsUpdated > 0 ? `, ${r.outletRowsUpdated} harga khusus outlet ikut diubah` : "") +
          ". Harga asli tidak berubah dan tetap tampil dicoret di katalog.",
      );
    },
    onError: (e) => {
      setConfirming(false);
      setError(e instanceof Error ? e.message : "Gagal menerapkan harga massal.");
    },
  });

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5";

  return (
    <div className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <h3 className="font-display text-lg font-bold">Ubah harga jual massal — semua kota sekaligus</h3>
      <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
        Pilih harga asli, isi harga jual barunya, lalu terapkan: semua menu
        dengan harga asli itu langsung berganti harga jualnya di semua kota
        — tidak perlu mengubah satu per satu. Contoh: harga asli Rp25.000 →
        harga jual Rp15.000.
      </p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <label htmlFor="bulk-brand" className="text-sm font-semibold">Brand</label>
          <select
            id="bulk-brand"
            value={brandId}
            onChange={(e) => {
              setBrandId(Number(e.target.value));
              setOriginalPrice("");
              setConfirming(false);
            }}
            className={inputCls}
          >
            <option value={0}>Semua brand</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="bulk-original" className="text-sm font-semibold">Harga asli yang diubah</label>
          <select
            id="bulk-original"
            value={originalPrice}
            onChange={(e) => {
              setOriginalPrice(e.target.value);
              setConfirming(false);
            }}
            className={inputCls}
          >
            <option value="">— Pilih harga asli —</option>
            {priceOptions.map(([price, count]) => (
              <option key={price} value={price}>
                {rp(price)} ({count} menu)
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="bulk-sale" className="text-sm font-semibold">Harga jual baru</label>
          <input
            id="bulk-sale"
            {...FIELDS.adminBulkSetSalePrice.newSalePrice}
            inputMode="numeric"
            value={newSale}
            onChange={(e) => {
              setNewSale(e.target.value);
              setConfirming(false);
            }}
            placeholder="cth. 15000"
            className={inputCls}
          />
        </div>
      </div>
      {error && <p role="alert" className="mt-3 text-sm font-medium text-red-600">{error}</p>}
      {result && <p role="status" className="mt-3 text-sm font-medium text-emerald-700">{result}</p>}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        {!confirming ? (
          <button
            type="button"
            disabled={!originalPrice || parsedSale === undefined || parsedSale === null}
            onClick={() => {
              setError("");
              setResult("");
              setConfirming(true);
            }}
            className="btn-teal font-display rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-50"
          >
            Terapkan ke semua kota
          </button>
        ) : (
          <>
            <p className="w-full text-sm font-semibold">
              Terapkan harga jual {rp(parsedSale ?? 0)} ke {selectedCount} menu
              berharga asli {rp(Number(originalPrice))}
              {brandId === 0 ? " (semua brand)" : ""} di semua kota?
            </p>
            <button
              type="button"
              disabled={apply.isPending}
              onClick={() => apply.mutate()}
              className="btn-teal font-display rounded-full px-5 py-2.5 text-sm font-bold disabled:opacity-50"
            >
              {apply.isPending ? "Menerapkan…" : "Ya, terapkan"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold"
            >
              Batal
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function CityPriceSection({
  token,
  brands,
  items,
  outlets,
  cityPrices,
}: {
  token: string;
  brands: Brand[];
  items: Item[];
  outlets: Outlet[];
  cityPrices: CityPrice[];
}) {
  const refresh = useAdminRefresh();
  const [brandId, setBrandId] = useState<number>(brands[0]?.id ?? 0);
  const brand = brands.find((b) => b.id === brandId) ?? brands[0];
  const cities = useMemo(() => {
    const seen = new Set<string>();
    for (const o of outlets) {
      if (o.brandId === brand?.id && o.city) seen.add(o.city);
    }
    return [...seen];
  }, [outlets, brand]);
  const [city, setCity] = useState("");
  const activeCity = cities.includes(city) ? city : (cities[0] ?? "");
  const brandItems = items.filter((i) => i.brandId === brand?.id);
  const cpOf = (itemId: number) =>
    cityPrices.find((c) => c.itemId === itemId && c.city === activeCity);
  const [edits, setEdits] = useState<Record<number, { original: string; sale: string }>>({});
  useEffect(() => {
    setEdits({});
  }, [brand?.id, activeCity]);
  const [percent, setPercent] = useState("");
  const [copyFrom, setCopyFrom] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const fieldValue = (item: Item, field: "original" | "sale"): string => {
    const e = edits[item.id];
    if (e) return e[field];
    const cp = cpOf(item.id);
    if (!cp) return "";
    const v = field === "original" ? cp.originalPrice : cp.salePrice;
    return v === null ? "" : String(v);
  };
  const setField = (item: Item, field: "original" | "sale", value: string) => {
    setEdits((prev) => ({
      ...prev,
      [item.id]: {
        original: prev[item.id]?.original ?? fieldValue(item, "original"),
        sale: prev[item.id]?.sale ?? fieldValue(item, "sale"),
        [field]: value,
      },
    }));
  };

  const save = useMutation({
    mutationFn: async () => {
      const entries = brandItems.map((item) => {
        const o = parseCityPriceInput(fieldValue(item, "original"));
        const s = parseCityPriceInput(fieldValue(item, "sale"));
        if (o === undefined || s === undefined) {
          throw new Error(
            `Harga "${item.name}" harus bilangan bulat ≥ 0, atau kosongkan untuk mengikuti harga dasar.`,
          );
        }
        return { itemId: item.id, originalPrice: o, salePrice: s };
      });
      return await api.adminSetCityPrices({
        token,
        brandId: brand?.id ?? 0,
        city: activeCity,
        entries,
      });
    },
    onSuccess: () => {
      refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Gagal menyimpan harga per kota."),
  });

  const fillFromPercent = () => {
    const pct = Number(percent);
    if (!Number.isFinite(pct) || pct < -50 || pct > 200) {
      setError("Persentase pengisi harus antara −50 dan 200.");
      return;
    }
    setError("");
    const next: Record<number, { original: string; sale: string }> = {};
    for (const item of brandItems) {
      next[item.id] = {
        original: String(adjustedPrice(item.originalPrice, pct)),
        sale: String(adjustedPrice(item.salePrice, pct)),
      };
    }
    setEdits(next);
  };

  const copyFromCity = () => {
    if (!copyFrom || copyFrom === activeCity) return;
    const next: Record<number, { original: string; sale: string }> = {};
    for (const item of brandItems) {
      const cp = cityPrices.find((c) => c.itemId === item.id && c.city === copyFrom);
      next[item.id] = {
        original: cp?.originalPrice != null ? String(cp.originalPrice) : "",
        sale: cp?.salePrice != null ? String(cp.salePrice) : "",
      };
    }
    setEdits(next);
  };

  const inputCls =
    "w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2";
  const customCount = brandItems.filter((i) => cpOf(i.id)).length;

  return (
    <div className="mt-4 space-y-6">
      <BulkPriceTool token={token} brands={brands} items={items} />

      <div>
        <h3 className="font-display text-lg font-bold">Harga khusus per kota</h3>
        <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">
          Harga menu bisa berbeda di tiap kota. Pilih brand dan kota, lalu
          isi harga asli &amp; harga jual khusus kota itu — berlaku untuk
          semua outlet brand tersebut di kota itu. Kolom yang dikosongkan
          mengikuti harga dasar katalog (harga di bagian Menu &amp; Harga).
          Harga khusus per outlet di bagian Outlet &amp; Stok tetap menang
          bila diatur.
        </p>

        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Pilih brand untuk harga kota">
          {brands.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBrandId(b.id)}
              aria-pressed={brand?.id === b.id}
              className={`rounded-full px-4 py-2 text-sm font-semibold ${brand?.id === b.id ? "bg-[var(--text)] text-[var(--bg)]" : "border border-[var(--border)] text-[var(--dim)]"}`}
            >
              {b.name}
            </button>
          ))}
        </div>

        <div className="mt-3">
          <label htmlFor="cityprice-city" className="text-sm font-semibold">
            Kota ({cities.length} kota untuk {brand?.name ?? "brand ini"})
          </label>
          <select
            id="cityprice-city"
            value={activeCity}
            onChange={(e) => setCity(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
          >
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <p className="mt-1 text-xs text-[var(--dim)]">
            {customCount} dari {brandItems.length} menu sudah punya harga khusus di {activeCity || "kota ini"}.
          </p>
        </div>

        <div className="mt-4 grid gap-3 rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--bg)] p-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cityprice-percent" className="text-sm font-semibold">Bantuan isi otomatis dari harga dasar</label>
            <div className="mt-1 flex gap-2">
              <input
                id="cityprice-percent"
                type="number"
                min={-50}
                max={200}
                value={percent}
                onChange={(e) => setPercent(e.target.value)}
                placeholder="cth. 10 atau −5"
                className={inputCls}
              />
              <button
                type="button"
                onClick={fillFromPercent}
                className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold"
              >
                Isi semua menu
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--dim)]">Mengisi semua kolom dari harga dasar ± persen ini (dibulatkan Rp500). Periksa lagi sebelum menyimpan.</p>
          </div>
          <div>
            <label htmlFor="cityprice-copy" className="text-sm font-semibold">Salin harga dari kota lain</label>
            <div className="mt-1 flex gap-2">
              <select
                id="cityprice-copy"
                value={copyFrom}
                onChange={(e) => setCopyFrom(e.target.value)}
                className={inputCls}
              >
                <option value="">— Pilih kota sumber —</option>
                {cities.filter((c) => c !== activeCity).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="button"
                onClick={copyFromCity}
                disabled={!copyFrom}
                className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                Salin
              </button>
            </div>
            <p className="mt-1 text-xs text-[var(--dim)]">Menyalin harga khusus kota sumber ke formulir kota ini (belum tersimpan sampai tombol Simpan ditekan).</p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError("");
            if (!activeCity) return setError("Brand ini belum punya outlet berkota. Tambah outlet dulu di bagian Outlet & Stok.");
            save.mutate();
          }}
        >
          <ul className="mt-4 space-y-2">
            {brandItems.map((item) => {
              const cp = cpOf(item.id);
              return (
                <li
                  key={item.id}
                  className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-display text-sm font-bold">{item.name}</p>
                    {cp ? (
                      <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold">Khusus kota ini</span>
                    ) : (
                      <span className="text-xs text-[var(--dim)]">Ikut harga dasar</span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-[var(--dim)]">
                    Harga dasar: asli <s>{rp(item.originalPrice)}</s> · jual {rp(item.salePrice)}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor={`cp-o-${item.id}`} className="text-xs font-semibold text-[var(--dim)]">Harga asli di {activeCity}</label>
                      <input
                        id={`cp-o-${item.id}`}
                        {...FIELDS.adminSetCityPrices.entries.originalPrice}
                        inputMode="numeric"
                        value={fieldValue(item, "original")}
                        onChange={(e) => setField(item, "original", e.target.value)}
                        placeholder={String(item.originalPrice)}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label htmlFor={`cp-s-${item.id}`} className="text-xs font-semibold text-[var(--dim)]">Harga jual di {activeCity}</label>
                      <input
                        id={`cp-s-${item.id}`}
                        {...FIELDS.adminSetCityPrices.entries.salePrice}
                        inputMode="numeric"
                        value={fieldValue(item, "sale")}
                        onChange={(e) => setField(item, "sale", e.target.value)}
                        placeholder={String(item.salePrice)}
                        className={inputCls}
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          {error && <p role="alert" className="mt-3 text-sm font-medium text-red-600">{error}</p>}
          <button type="submit" disabled={save.isPending} className="btn-teal font-display mt-4 rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">
            {save.isPending ? "Menyimpan…" : saved ? "Tersimpan ✓" : `Simpan harga untuk ${activeCity || "kota ini"}`}
          </button>
        </form>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tampilan & Sambutan: pesan pembuka, banner promo, warna aksen, tata
// letak katalog — semua langsung berlaku di beranda pelanggan.
// ---------------------------------------------------------------------------

const ACCENT_PRESETS = [
  "#1e3a5f",
  "#0b7285",
  "#b45309",
  "#7c2d12",
  "#166534",
  "#1d4ed8",
  "#be185d",
  "#6d28d9",
  "#111827",
];

// Tema warna katalog: palet lengkap (latar, teks, aksen) per tema. "navy"
// adalah tema bawaan sekarang; "custom" memakai warna aksen bebas di
// bawah. Swatch menampilkan [aksen, latar, teks] untuk pratinjau cepat.
const THEME_OPTIONS = [
  {
    id: "navy",
    label: "Navy & Abu",
    desc: "Biru navy dipadu abu-abu — tema bawaan sekarang.",
    accent: "#1e3a5f",
    swatch: ["#1e3a5f", "#e8ecf1", "#16283f"],
  },
  {
    id: "teal",
    label: "Teal Klasik",
    desc: "Tema hijau-teal yang dipakai sebelumnya.",
    accent: "#0b7285",
    swatch: ["#0b7285", "#e9f3ef", "#14313a"],
  },
  {
    id: "custom",
    label: "Warna Bebas",
    desc: "Pakai warna aksen pilihanmu sendiri di bawah.",
    accent: "",
    swatch: ["#b45309", "#e8ecf1", "#16283f"],
  },
] as const;

function AppearanceSection({
  token,
  appearance,
}: {
  token: string;
  appearance: Appearance;
}) {
  const refresh = useAdminRefresh();
  const [storeName, setStoreName] = useState(appearance.storeName);
  const [storeTagline, setStoreTagline] = useState(appearance.storeTagline);
  const [welcomeTitle, setWelcomeTitle] = useState(appearance.welcomeTitle);
  const [welcomeMessage, setWelcomeMessage] = useState(appearance.welcomeMessage);
  const [welcomeButton, setWelcomeButton] = useState(appearance.welcomeButton);
  const [promoText, setPromoText] = useState(appearance.promoText);
  const [accentColor, setAccentColor] = useState(appearance.accentColor);
  const [theme, setTheme] = useState(appearance.theme);
  const effectiveAccent =
    theme === "navy"
      ? "#1e3a5f"
      : theme === "teal"
        ? "#0b7285"
        : accentColor;
  const [catalogLayout, setCatalogLayout] = useState(appearance.catalogLayout);
  const [showOriginalPrice, setShowOriginalPrice] = useState(appearance.showOriginalPrice);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSaveAppearance({
        token,
        storeName: storeName.trim(),
        storeTagline: storeTagline.trim(),
        welcomeTitle: welcomeTitle.trim(),
        welcomeMessage: welcomeMessage.trim(),
        welcomeButton: welcomeButton.trim(),
        promoText: promoText.trim(),
        accentColor,
        theme: theme === "teal" || theme === "custom" ? theme : "navy",
        catalogLayout: catalogLayout === "list" ? "list" : "grid",
        showOriginalPrice,
      }),
    onSuccess: () => {
      refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan tampilan."),
  });

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5";

  return (
    <div className="mt-4 space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (storeName.trim().length < 2) return setError("Nama toko minimal 2 karakter.");
          if (welcomeTitle.trim().length < 3) return setError("Judul sambutan minimal 3 karakter.");
          if (theme === "custom" && !/^#[0-9a-fA-F]{6}$/.test(accentColor)) return setError("Warna aksen harus format hex 6 digit, contoh #1e3a5f.");
          save.mutate();
        }}
      >
        <h3 className="font-display text-lg font-bold">Nama & tagline toko</h3>
        <div className="mt-3">
          <label htmlFor="app-store-name" className="text-sm font-semibold">Nama toko</label>
          <input id="app-store-name" {...FIELDS.adminSaveAppearance.storeName} value={storeName} onChange={(e) => setStoreName(e.target.value)} className={inputCls} />
        </div>
        <div className="mt-3">
          <label htmlFor="app-store-tagline" className="text-sm font-semibold">Tagline toko</label>
          <input id="app-store-tagline" {...FIELDS.adminSaveAppearance.storeTagline} value={storeTagline} onChange={(e) => setStoreTagline(e.target.value)} className={inputCls} />
          <p className="mt-1 text-xs text-[var(--dim)]">Muncul di bawah judul pada pesan sambutan pelanggan.</p>
        </div>

        <h3 className="font-display mt-6 text-lg font-bold">Pesan pembuka (selamat datang)</h3>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          Pesan ini tampil pertama kali saat pelanggan membuka katalog dan
          lewat tombol "Cara order". Tulis ulang sesukamu — perubahan
          langsung berlaku setelah disimpan.
        </p>
        <div className="mt-3">
          <label htmlFor="app-welcome-title" className="text-sm font-semibold">Judul sambutan</label>
          <input id="app-welcome-title" {...FIELDS.adminSaveAppearance.welcomeTitle} value={welcomeTitle} onChange={(e) => setWelcomeTitle(e.target.value)} className={inputCls} />
        </div>
        <div className="mt-3">
          <label htmlFor="app-welcome-message" className="text-sm font-semibold">Isi pesan sambutan</label>
          <textarea id="app-welcome-message" {...FIELDS.adminSaveAppearance.welcomeMessage} value={welcomeMessage} onChange={(e) => setWelcomeMessage(e.target.value)} rows={4} className={inputCls} placeholder="Kosongkan untuk memakai teks bawaan (daftar brand otomatis)" />
        </div>
        <div className="mt-3">
          <label htmlFor="app-welcome-button" className="text-sm font-semibold">Teks tombol sambutan</label>
          <input id="app-welcome-button" {...FIELDS.adminSaveAppearance.welcomeButton} value={welcomeButton} onChange={(e) => setWelcomeButton(e.target.value)} className={inputCls} />
        </div>

        <div className="mt-4 rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--bg)] p-4" aria-label="Pratinjau pesan sambutan">
          <p className="text-xs font-bold uppercase tracking-wide text-[var(--dim)]">Pratinjau</p>
          <p className="font-display mt-2 whitespace-pre-line text-center text-lg font-extrabold leading-snug">{welcomeTitle || "…"}</p>
          {storeTagline && (
            <p className="font-display mt-1 text-center text-sm font-bold" style={{ color: effectiveAccent }}>{storeTagline}</p>
          )}
          <p className="mt-1 whitespace-pre-line text-center text-sm text-[var(--dim)]">
            {welcomeMessage || "Hai! Temukan minuman favoritmu dari brand pilihan — semua dalam satu katalog, dengan harga jual spesial dari admin."}
          </p>
          <p className="mx-auto mt-3 w-full max-w-xs rounded-full py-2.5 text-center text-sm font-bold text-white" style={{ backgroundColor: effectiveAccent }}>
            {welcomeButton || "Mulai pesan"}
          </p>
        </div>

        <h3 className="font-display mt-6 text-lg font-bold">Desain beranda & katalog</h3>
        <div className="mt-3">
          <label htmlFor="app-promo" className="text-sm font-semibold">Banner promo di beranda</label>
          <input id="app-promo" {...FIELDS.adminSaveAppearance.promoText} value={promoText} onChange={(e) => setPromoText(e.target.value)} className={inputCls} placeholder="cth. Promo weekend: beli 2 gratis 1 untuk semua brand!" />
          <p className="mt-1 text-xs text-[var(--dim)]">Tampil sebagai pita di bagian atas beranda. Kosongkan untuk menyembunyikan.</p>
        </div>
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Tema warna website</legend>
          <p className="mt-1 text-xs text-[var(--dim)]">Tema mewarnai seluruh katalog pelanggan — latar, teks, tombol, dan harga. Pilihan langsung berlaku setelah disimpan.</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3" role="group" aria-label="Pilih tema warna website">
            {THEME_OPTIONS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTheme(t.id)}
                aria-pressed={theme === t.id}
                className={`rounded-[var(--radius)] border p-3 text-left ${theme === t.id ? "border-[var(--text)] bg-[var(--surface)] ring-1 ring-[var(--text)]" : "border-[var(--border)] bg-[var(--surface)]"}`}
              >
                <span className="flex gap-1.5" aria-hidden>
                  {t.swatch.map((c) => (
                    <span key={c} className="h-6 w-6 rounded-full border border-black/10" style={{ backgroundColor: c }} />
                  ))}
                </span>
                <span className="font-display mt-2 block text-sm font-bold">{t.label}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-[var(--dim)]">{t.desc}</span>
              </button>
            ))}
          </div>
        </fieldset>
        {theme === "custom" ? (
          <div className="mt-4">
            <span className="text-sm font-semibold" id="app-accent-label">Warna aksen katalog</span>
            <div className="mt-2 flex flex-wrap items-center gap-2" role="group" aria-labelledby="app-accent-label">
              {ACCENT_PRESETS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAccentColor(c)}
                  aria-label={`Warna aksen ${c}`}
                  aria-pressed={accentColor.toLowerCase() === c}
                  className={`h-10 w-10 rounded-full ring-2 ring-offset-2 ring-offset-[var(--bg)] ${accentColor.toLowerCase() === c ? "ring-[var(--text)]" : "ring-transparent"}`}
                  style={{ backgroundColor: c }}
                />
              ))}
              <input
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                aria-label="Pilih warna aksen sendiri"
                className="h-10 w-14 cursor-pointer rounded-xl border border-[var(--border)] bg-[var(--surface)] p-1"
              />
              <span className="price-num text-sm font-semibold">{accentColor}</span>
            </div>
            <p className="mt-1 text-xs text-[var(--dim)]">Warna aksen mewarnai harga jual, chip brand & kategori, tombol pesan, dan banner promo di katalog pelanggan.</p>
          </div>
        ) : (
          <p className="mt-3 text-xs text-[var(--dim)]">
            Tema {theme === "navy" ? "\"Navy & Abu\"" : "\"Teal Klasik\""} memakai palet warnanya sendiri (aksen {effectiveAccent}). Pilih tema "Warna Bebas" bila ingin menentukan warna aksen sendiri.
          </p>
        )}
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">Tata letak katalog</legend>
          <div className="mt-2 flex gap-2" role="group" aria-label="Tata letak katalog">
            {(
              [
                { id: "grid", label: "Grid (2–3 kolom)" },
                { id: "list", label: "Daftar lebar (1–2 kolom)" },
              ] as const
            ).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => setCatalogLayout(o.id)}
                aria-pressed={catalogLayout === o.id}
                className={`rounded-full px-4 py-2 text-sm font-semibold ${catalogLayout === o.id ? "bg-[var(--text)] text-[var(--bg)]" : "border border-[var(--border)] text-[var(--dim)]"}`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <span>
            <span className="block text-sm font-bold">Tampilkan harga asli (dicoret)</span>
            <span className="block text-xs text-[var(--dim)]">Matikan untuk menyembunyikan harga coret dan lencana diskon di semua kartu menu.</span>
          </span>
          <input type="checkbox" checked={showOriginalPrice} onChange={(e) => setShowOriginalPrice(e.target.checked)} className="h-6 w-6 shrink-0" aria-label="Tampilkan harga asli yang dicoret" />
        </label>

        {error && <p role="alert" className="mt-3 text-sm font-medium text-red-600">{error}</p>}
        <button type="submit" disabled={save.isPending} className="btn-teal font-display mt-5 rounded-full px-6 py-3 text-sm font-bold disabled:opacity-60">
          {save.isPending ? "Menyimpan…" : saved ? "Tersimpan ✓" : "Simpan Tampilan"}
        </button>
      </form>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Orders
// ---------------------------------------------------------------------------

function OrdersSection({ token, orders }: { token: string; orders: Order[] }) {
  const refresh = useAdminRefresh();
  const [error, setError] = useState("");
  const setStatus = useMutation({
    mutationFn: async (args: { orderId: number; status: Order["status"] }) =>
      await api.adminUpdateOrderStatus({
        token,
        orderId: args.orderId,
        status: args.status as "pending" | "processing" | "ready" | "done" | "cancelled",
      }),
    onSuccess: refresh,
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal mengubah status."),
  });

  if (orders.length === 0) {
    return (
      <p className="mt-6 py-8 text-center text-sm text-[var(--dim)]">
        Belum ada pesanan masuk. Pesanan dari website akan muncul otomatis di
        sini.
      </p>
    );
  }
  return (
    <div className="mt-4 space-y-3">
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {orders.map((o) => (
        <article
          key={o.id}
          className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-bold">
              {o.code} · {o.customerName}
            </p>
            <span className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-semibold">
              {STATUS_LABEL[o.status] ?? o.status}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-[var(--dim)]">
            {new Date(o.createdAt).toLocaleString("id-ID", {
              day: "numeric",
              month: "short",
              hour: "2-digit",
              minute: "2-digit",
            })}{" "}
            · WA {o.customerPhone} · Bayar via {o.paymentMethodName}
            {o.outletName ? ` · Outlet ${o.outletName}` : ""}
            {o.pickupTime ? ` · Ambil: ${o.pickupTime}` : ""}
          </p>
          <ul className="mt-2 space-y-1 text-sm">
            {o.items.map((l, idx) => (
              <li key={idx} className="flex justify-between gap-3">
                <span>
                  {l.itemName}{" "}
                  <span className="text-[var(--dim)]">
                    ({l.brandName}
                    {l.variantName ? ` · ${l.variantName}` : ""}
                    {l.options ? ` · ${l.options}` : ""}) x{l.qty}
                  </span>
                </span>
                <span className="price-num">{rp(l.unitPrice * l.qty)}</span>
              </li>
            ))}
          </ul>
          {o.note && <p className="mt-1 text-sm text-[var(--dim)]">Catatan: {o.note}</p>}
          {o.paymentProofUrl ? (
            <a
              href={o.paymentProofUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-emerald-400"
            >
              <img
                src={o.paymentProofUrl}
                alt={`Bukti bayar pesanan ${o.code}`}
                className="h-12 w-12 rounded-lg object-cover ring-1 ring-[var(--border)]"
              />
              Ada bukti bayar — ketuk untuk memeriksa
            </a>
          ) : (
            <p className="mt-2 text-xs font-medium text-[var(--dim)]">
              Bukti bayar belum diunggah pelanggan.
            </p>
          )}
          <StockCheckPanel token={token} order={o} />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
            <span className="price-num font-bold">{rp(o.total)}</span>
            <label className="flex items-center gap-2 text-sm">
              <span className="text-[var(--dim)]">Status</span>
              <select
                aria-label={`Status pesanan ${o.code}`}
                value={o.status}
                onChange={(e) =>
                  setStatus.mutate({
                    orderId: o.id,
                    status: e.target.value as Order["status"],
                  })
                }
                className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 py-1.5 text-sm font-medium"
              >
                <option value="pending">Menunggu Pembayaran</option>
                <option value="processing">Sedang Diproses</option>
                <option value="ready">Siap Diambil</option>
                <option value="done">Selesai</option>
                <option value="cancelled">Dibatalkan</option>
              </select>
            </label>
          </div>
          <a
            href={`https://wa.me/${o.customerPhone.replace(/[^0-9]/g, "").replace(/^0/, "62")}?text=${encodeURIComponent(`Halo ${o.customerName}, ini admin Katalog Orderan soal pesanan ${o.code} (${rp(o.total)}).`)}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
          >
            Chat Pelanggan via WA
          </a>
        </article>
      ))}
    </div>
  );
}

// Cek stok: admin membuka aplikasi brand, lalu menandai tiap baris pesanan
// "Ada" atau "Habis" dengan satu ketukan. Hasilnya tersimpan di pesanan,
// tampil di halaman lacak pelanggan, bisa sekaligus menandai menu habis di
// katalog outlet itu, dan menyiapkan pesan WhatsApp untuk pelanggan.
const STOCK_CHECK_LABEL: Record<string, string> = {
  unchecked: "Stok belum dicek",
  available: "Stok: semua ada",
  partial: "Stok: sebagian habis",
  unavailable: "Stok: semua habis",
};

function trackingUrl(code: string): string {
  const base = typeof window === "undefined" ? "" : `${window.location.origin}${window.location.pathname}`;
  return `${base}#lacak/${encodeURIComponent(code)}`;
}

function waNumber(phone: string): string {
  return phone.replace(/[^0-9]/g, "").replace(/^0/, "62");
}

function stockMessage(o: Order, soldOutNames: string[], result: string): string {
  const outlet = o.outletName ? ` di outlet ${o.outletName}` : "";
  const link = `Lacak pesanan: ${trackingUrl(o.code)}`;
  if (result === "available") {
    return `Halo ${o.customerName}, pesanan ${o.code} sudah kami cek${outlet}: semua menu tersedia. Pesananmu segera kami proses.\n\n${link}`;
  }
  const list = soldOutNames.map((n) => `- ${n}`).join("\n");
  if (result === "unavailable") {
    return `Halo ${o.customerName}, maaf, pesanan ${o.code} sudah kami cek${outlet} dan semua menunya sedang habis:\n${list}\n\nMau ganti menu lain atau outlet lain, atau dananya kami kembalikan?\n\n${link}`;
  }
  return `Halo ${o.customerName}, pesanan ${o.code} sudah kami cek${outlet}. Menu berikut sedang habis:\n${list}\n\nMau diganti menu lain, atau dana untuk menu itu kami kembalikan? Menu lainnya tetap kami proses.\n\n${link}`;
}

function lineLabel(l: Order["items"][number]): string {
  return `${l.itemName}${l.variantName ? ` (${l.variantName})` : ""}${l.options ? ` [${l.options}]` : ""} x${l.qty}`;
}

function StockCheckPanel({ token, order }: { token: string; order: Order }) {
  const refresh = useAdminRefresh();
  const [open, setOpen] = useState(false);
  const [soldOut, setSoldOut] = useState<Set<number>>(
    () => new Set(order.items.filter((l) => l.isUnavailable).map((l) => l.id)),
  );
  const [updateCatalog, setUpdateCatalog] = useState(true);
  const [error, setError] = useState("");
  const [savedNote, setSavedNote] = useState("");

  const save = useMutation({
    mutationFn: async (ids: number[]) =>
      await api.adminCheckOrderStock({
        token,
        orderId: order.id,
        unavailableLineIds: ids,
        updateCatalog,
      }),
    onSuccess: (r) => {
      setError("");
      setSavedNote(
        r.catalogUpdated > 0
          ? `Tersimpan. ${r.catalogUpdated} menu diperbarui di katalog outlet ini.`
          : "Tersimpan.",
      );
      setOpen(false);
      refresh();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan cek stok."),
  });

  function toggle(id: number, out: boolean) {
    setSoldOut((prev) => {
      const next = new Set(prev);
      if (out) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  const checked = order.stockCheck !== "unchecked";
  const soldOutNames = order.items.filter((l) => l.isUnavailable).map(lineLabel);
  const badgeCls =
    order.stockCheck === "available"
      ? "bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100"
      : order.stockCheck === "unchecked"
        ? "bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-100"
        : "bg-rose-100 text-rose-900 dark:bg-rose-950 dark:text-rose-100";

  return (
    <section aria-label={`Cek stok pesanan ${order.code}`} className="mt-3 rounded-xl border border-[var(--border)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${badgeCls}`}>
          {STOCK_CHECK_LABEL[order.stockCheck] ?? order.stockCheck}
        </span>
        <div className="flex flex-wrap gap-2">
          {!open && (
            <button
              type="button"
              onClick={() => {
                setSoldOut(new Set(order.items.filter((l) => l.isUnavailable).map((l) => l.id)));
                setSavedNote("");
                setOpen(true);
              }}
              className="rounded-full border border-[var(--border)] px-3 py-1.5 text-sm font-semibold"
            >
              {checked ? "Ubah cek stok" : "Cek stok"}
            </button>
          )}
          {!open && !checked && (
            <button
              type="button"
              disabled={save.isPending}
              onClick={() => save.mutate([])}
              className="rounded-full bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-60"
            >
              {save.isPending ? "Menyimpan…" : "Semua ada"}
            </button>
          )}
        </div>
      </div>

      {open && (
        <div className="mt-3">
          <p className="text-xs text-[var(--dim)]">
            Cek di aplikasi brand{order.outletName ? ` untuk outlet ${order.outletName}` : ""}, lalu tandai tiap menu.
          </p>
          <ul className="mt-2 space-y-2">
            {order.items.map((l) => {
              const out = soldOut.has(l.id);
              return (
                <li key={l.id} className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm">{lineLabel(l)}</span>
                  <div className="flex overflow-hidden rounded-full border border-[var(--border)]" role="group" aria-label={`Ketersediaan ${l.itemName}`}>
                    <button
                      type="button"
                      aria-pressed={!out}
                      onClick={() => toggle(l.id, false)}
                      className={`px-3 py-1 text-sm font-semibold ${!out ? "bg-emerald-600 text-white" : ""}`}
                    >
                      Ada
                    </button>
                    <button
                      type="button"
                      aria-pressed={out}
                      onClick={() => toggle(l.id, true)}
                      className={`px-3 py-1 text-sm font-semibold ${out ? "bg-rose-600 text-white" : ""}`}
                    >
                      Habis
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <label className="mt-3 flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={updateCatalog}
              onChange={(e) => setUpdateCatalog(e.target.checked)}
              className="mt-0.5 h-4 w-4"
            />
            <span>
              Perbarui katalog outlet ini juga (menu yang habis tampil &quot;Sedang habis&quot; untuk pelanggan lain; menu yang ada dibuka lagi)
            </span>
          </label>
          {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              disabled={save.isPending}
              onClick={() => save.mutate([...soldOut])}
              className="btn-teal rounded-full px-4 py-1.5 text-sm font-bold disabled:opacity-60"
            >
              {save.isPending ? "Menyimpan…" : "Simpan cek stok"}
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setError("");
              }}
              className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
            >
              Batal
            </button>
          </div>
        </div>
      )}

      {!open && checked && (
        <div className="mt-2">
          {soldOutNames.length > 0 && (
            <p className="text-sm">
              <span className="font-semibold">Habis:</span> {soldOutNames.join(", ")}
            </p>
          )}
          <a
            href={`https://wa.me/${waNumber(order.customerPhone)}?text=${encodeURIComponent(stockMessage(order, soldOutNames, order.stockCheck))}`}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-block rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-semibold text-white"
          >
            Kabari pelanggan via WA
          </a>
        </div>
      )}
      {savedNote && !open && (
        <p role="status" className="mt-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">{savedNote}</p>
      )}
      {error && !open && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
    </section>
  );
}

// ---------------------------------------------------------------------------
// Menu & prices
// ---------------------------------------------------------------------------

function MenuSection({
  token,
  brands,
  items,
  variants,
}: {
  token: string;
  brands: Brand[];
  items: Item[];
  variants: Variant[];
}) {
  const [brandId, setBrandId] = useState<number | null>(null);
  const active = brands.find((b) => b.id === brandId) ?? brands[0] ?? null;
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  function notifySaved(msg: string) {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  const brandItems = active
    ? items.filter((i) => i.brandId === active.id)
    : [];
  const editingItem = brandItems.find((i) => i.id === editingId) ?? null;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih brand untuk diedit">
        {brands.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              setBrandId(b.id);
              setEditingId(null);
              setAdding(false);
            }}
            aria-pressed={active?.id === b.id}
            className="rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{
              backgroundColor: b.accentColor,
              opacity: active?.id === b.id ? 1 : 0.45,
            }}
          >
            {b.name}
          </button>
        ))}
      </div>

      {active && (
        <>
          <div className="mt-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              Menu {active.name}
            </h3>
            <button
              type="button"
              onClick={() => {
                setAdding(true);
                setEditingId(null);
              }}
              className="rounded-full bg-[var(--text)] px-4 py-2 text-sm font-bold text-[var(--bg)]"
            >
              + Tambah Menu
            </button>
          </div>
          <p className="mt-1 text-xs text-[var(--dim)]">
            Ketuk tombol Ubah pada menu untuk mengganti nama, kategori, dan
            harganya. Harga asli = harga menu resmi brand (tampil dicoret).
            Harga jual = harga yang kamu tentukan dan dibayar pelanggan.
          </p>

          {savedMsg && (
            <p
              role="status"
              className="mt-3 rounded-xl bg-[#1faa55] px-4 py-2.5 text-sm font-semibold text-white"
            >
              ✓ {savedMsg}
            </p>
          )}

          {adding && (
            <ItemForm
              key="new"
              token={token}
              brandId={active.id}
              item={null}
              onClose={() => setAdding(false)}
              onSaved={notifySaved}
            />
          )}

          <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
            {brandItems.map((item) => (
              <li key={item.id} className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">
                      {item.name}
                      {!item.isAvailable && (
                        <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
                          Habis
                        </span>
                      )}
                    </p>
                    <p className="price-num text-sm text-[var(--dim)]">
                      Asli <span className="line-through">{rp(item.originalPrice)}</span>
                      {"  "}· Jual{" "}
                      <strong className="text-[var(--text)]">{rp(item.salePrice)}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(editingId === item.id ? null : item.id);
                      setAdding(false);
                    }}
                    aria-label={`Ubah ${item.name}`}
                    aria-expanded={editingId === item.id}
                    className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
                  >
                    {editingId === item.id ? "Tutup" : "Ubah"}
                  </button>
                </div>
                {editingItem?.id === item.id && (
                  <>
                    <ItemForm
                      key={item.id}
                      token={token}
                      brandId={active.id}
                      item={editingItem}
                      onClose={() => setEditingId(null)}
                      onSaved={notifySaved}
                    />
                    <VariantsEditor
                      key={`variants-${item.id}`}
                      token={token}
                      item={editingItem}
                      variants={variants.filter((v) => v.itemId === item.id)}
                      onSaved={notifySaved}
                    />
                    <ItemPhotoEditor
                      key={`photo-${item.id}`}
                      token={token}
                      item={editingItem}
                      onSaved={notifySaved}
                    />
                  </>
                )}
              </li>
            ))}
            {brandItems.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-[var(--dim)]">
                Belum ada menu. Tambahkan minimal dua menu untuk brand ini.
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}

// Parses a price the way an Indonesian user types it: "15000", "15.000",
// and "Rp 15.000" all mean 15000. Returns NaN when there are no digits.
function parsePriceInput(raw: string): number {
  const digits = raw.replace(/[^0-9]/g, "");
  return digits ? Number(digits) : NaN;
}

// Editor foto menu: foto bawaan seed berasal dari foto resmi brand
// (Fore Coffee & Kopi Kenangan); admin bisa menggantinya dengan unggahan
// sendiri atau menghapusnya (kartu kembali memakai gambar brand).
function ItemPhotoEditor({
  token,
  item,
  onSaved,
}: {
  token: string;
  item: Item;
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const remove = useMutation({
    mutationFn: async () => await api.adminRemoveItemImage({ token, itemId: item.id }),
    onSuccess: () => {
      refresh();
      onSaved(`Foto ${item.name} dihapus.`);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menghapus foto."),
  });

  async function onPhotoFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setBusy(true);
    try {
      const { dataBase64, mimeType } = await fileToBase64(file);
      await api.adminSetItemImage({ token, itemId: item.id, dataBase64, mimeType });
      refresh();
      onSaved(`Foto ${item.name} diperbarui.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah foto.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-4 border-t border-[var(--border)] pt-4">
      <p className="text-sm font-semibold">Foto menu</p>
      <div className="mt-2 flex items-center gap-3">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--accent-soft)]">
          {item.imageUrl ? (
            <img src={item.imageUrl} alt={`Foto ${item.name}`} className="h-full w-full object-cover" />
          ) : (
            <span className="font-display text-2xl font-bold text-[var(--dim)]">
              {item.name.charAt(0)}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
            className="rounded-full bg-[var(--text)] px-4 py-1.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
          >
            {busy ? "Mengunggah…" : item.imageUrl ? "Ganti Foto" : "Tambah Foto"}
          </button>
          {item.imageUrl && (
            <button
              type="button"
              onClick={() => remove.mutate()}
              disabled={remove.isPending}
              className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold text-[var(--dim)] disabled:opacity-60"
            >
              Hapus Foto
            </button>
          )}
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          className="hidden"
          aria-label={`Unggah foto untuk ${item.name}`}
          onChange={(e) => void onPhotoFile(e)}
        />
      </div>
      <p className="mt-1.5 text-xs text-[var(--dim)]">
        Foto tampil di kartu menu pelanggan. Foto bawaan berasal dari foto
        resmi brand; unggahanmu menggantikannya dan tidak ditimpa seed.
      </p>
      {error && <p role="alert" className="mt-1 text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}

function ItemForm({
  token,
  brandId,
  item,
  onClose,
  onSaved,
}: {
  token: string;
  brandId: number;
  item: Item | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState(item?.name ?? "");
  const [category, setCategory] = useState(item?.category ?? "Kopi");
  const [description, setDescription] = useState(item?.description ?? "");
  const [originalPrice, setOriginalPrice] = useState(String(item?.originalPrice ?? ""));
  const [salePrice, setSalePrice] = useState(String(item?.salePrice ?? ""));
  const [isAvailable, setIsAvailable] = useState(item?.isAvailable ?? true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // The form opens right under the tapped row; bring it into view so the
  // admin actually sees it (previously it rendered above the whole list).
  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const parsedOriginal = parsePriceInput(originalPrice);
  const parsedSale = parsePriceInput(salePrice);

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSaveItem({
        token,
        id: item?.id,
        brandId,
        name: name.trim(),
        category: category.trim(),
        description: description.trim(),
        originalPrice: parsedOriginal,
        salePrice: parsedSale,
        isAvailable,
      }),
    onSuccess: () => {
      refresh();
      onSaved(`Menu "${name.trim()}" tersimpan.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan menu."),
  });
  const del = useMutation({
    mutationFn: async () => await api.adminDeleteItem({ token, itemId: item!.id }),
    onSuccess: () => {
      refresh();
      onSaved(`Menu "${item?.name ?? ""}" dihapus.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menghapus menu."),
  });

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5";
  const idSuffix = item?.id ?? "new";

  return (
    <form
      ref={formRef}
      className="mt-3 rounded-[var(--radius)] border-2 border-[var(--text)] bg-[var(--surface)] p-4"
      aria-label={item ? `Ubah menu ${item.name}` : "Tambah menu baru"}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        if (name.trim().length < 2) return setError("Nama menu minimal 2 karakter.");
        if (!category.trim()) return setError("Kategori wajib diisi.");
        if (!Number.isFinite(parsedOriginal) || parsedOriginal < 0 || parsedOriginal > 10_000_000)
          return setError("Harga asli tidak valid. Isi angka saja, cth. 18000 atau 18.000.");
        if (!Number.isFinite(parsedSale) || parsedSale < 0 || parsedSale > 10_000_000)
          return setError("Harga jual tidak valid. Isi angka saja, cth. 15000 atau 15.000.");
        save.mutate();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`item-name-${idSuffix}`} className="text-sm font-semibold">Nama menu</label>
          <input id={`item-name-${idSuffix}`} {...FIELDS.adminSaveItem.name} value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`item-category-${idSuffix}`} className="text-sm font-semibold">Kategori</label>
          <input id={`item-category-${idSuffix}`} {...FIELDS.adminSaveItem.category} value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`item-desc-${idSuffix}`} className="text-sm font-semibold">Deskripsi</label>
          <input id={`item-desc-${idSuffix}`} {...FIELDS.adminSaveItem.description} value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`item-original-${idSuffix}`} className="text-sm font-semibold">
            Harga asli brand (Rp)
          </label>
          <input id={`item-original-${idSuffix}`} {...FIELDS.adminSaveItem.originalPrice} type="text" value={originalPrice} onChange={(e) => setOriginalPrice(e.target.value)} inputMode="numeric" className={inputCls} />
          {Number.isFinite(parsedOriginal) && (
            <p className="price-num mt-1 text-xs text-[var(--dim)]">= {rp(parsedOriginal)}</p>
          )}
        </div>
        <div>
          <label htmlFor={`item-sale-${idSuffix}`} className="text-sm font-semibold">
            Harga jual kamu (Rp)
          </label>
          <input id={`item-sale-${idSuffix}`} {...FIELDS.adminSaveItem.salePrice} type="text" value={salePrice} onChange={(e) => setSalePrice(e.target.value)} inputMode="numeric" className={inputCls} />
          {Number.isFinite(parsedSale) && (
            <p className="price-num mt-1 text-xs text-[var(--dim)]">= {rp(parsedSale)}</p>
          )}
        </div>
      </div>
      <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(e) => setIsAvailable(e.target.checked)}
          className="h-5 w-5"
        />
        Tersedia (bisa dipesan)
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {save.isPending ? "Menyimpan…" : "Simpan Menu"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold"
        >
          Batal
        </button>
        {item &&
          (confirmDelete ? (
            <button
              type="button"
              onClick={() => del.mutate()}
              disabled={del.isPending}
              className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              Yakin hapus menu ini?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-red-600"
            >
              Hapus Menu
            </button>
          ))}
      </div>
    </form>
  );
}

// Parses a signed price delta: "+6.000" -> 6000, "-2.000" -> -2000,
// "" -> 0. Returns NaN for non-empty input without digits.
function parseDeltaInput(raw: string): number {
  const trimmed = raw.trim();
  if (trimmed === "") return 0;
  const negative = trimmed.startsWith("-");
  const digits = trimmed.replace(/[^0-9]/g, "");
  if (!digits) return NaN;
  return negative ? -Number(digits) : Number(digits);
}

// Editor varian per menu (Regular/Large, Hot/Ice, dst.) — pelanggan memilih
// satu varian saat memesan; selisih harga ditambahkan ke harga menu.
function VariantsEditor({
  token,
  item,
  variants,
  onSaved,
}: {
  token: string;
  item: Item;
  variants: Variant[];
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const [rows, setRows] = useState<Array<{ name: string; delta: string }>>(
    variants.map((v) => ({ name: v.name, delta: String(v.priceDelta) })),
  );
  const [error, setError] = useState("");

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSetItemVariants({
        token,
        itemId: item.id,
        variants: rows.map((r) => ({
          name: r.name.trim(),
          priceDelta: parseDeltaInput(r.delta),
        })),
      }),
    onSuccess: () => {
      refresh();
      onSaved(`Varian "${item.name}" tersimpan.`);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan varian."),
  });

  const inputCls =
    "w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-sm";

  return (
    <form
      className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--bg)] p-4"
      aria-label={`Varian menu ${item.name}`}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        for (const r of rows) {
          if (r.name.trim().length < 1)
            return setError("Nama varian tidak boleh kosong.");
          const d = parseDeltaInput(r.delta);
          if (!Number.isFinite(d) || d < -100_000 || d > 1_000_000)
            return setError(
              `Selisih harga varian "${r.name}" tidak valid. Isi angka saja, cth. 6000 atau 6.000 (boleh negatif).`,
            );
        }
        save.mutate();
      }}
    >
      <p className="text-sm font-bold">Varian {item.name}</p>
      <p className="mt-0.5 text-xs text-[var(--dim)]">
        Pelanggan memilih satu varian saat memesan. Selisih harga ditambahkan
        ke harga menu (0 = harga sama). Contoh: Regular · Ice (0), Large ·
        Ice (6000).
      </p>
      <div className="mt-2 space-y-2">
        {rows.map((row, idx) => (
          <div key={idx} className="flex items-end gap-2">
            <div className="min-w-0 flex-1">
              <label
                htmlFor={`variant-name-${item.id}-${idx}`}
                className="text-xs font-semibold text-[var(--dim)]"
              >
                Nama varian
              </label>
              <input
                id={`variant-name-${item.id}-${idx}`}
                value={row.name}
                onChange={(e) =>
                  setRows((prev) =>
                    prev.map((r, i) =>
                      i === idx ? { ...r, name: e.target.value } : r,
                    ),
                  )
                }
                placeholder="cth. Large · Ice"
                className={inputCls}
              />
            </div>
            <div className="w-28 shrink-0">
              <label
                htmlFor={`variant-delta-${item.id}-${idx}`}
                className="text-xs font-semibold text-[var(--dim)]"
              >
                Selisih (Rp)
              </label>
              <input
                id={`variant-delta-${item.id}-${idx}`}
                type="text"
                inputMode="numeric"
                value={row.delta}
                onChange={(e) =>
                  setRows((prev) =>
                    prev.map((r, i) =>
                      i === idx ? { ...r, delta: e.target.value } : r,
                    ),
                  )
                }
                placeholder="0"
                className={inputCls}
              />
            </div>
            <button
              type="button"
              onClick={() =>
                setRows((prev) => prev.filter((_, i) => i !== idx))
              }
              aria-label={`Hapus varian ${row.name || idx + 1} dari ${item.name}`}
              className="shrink-0 rounded-lg px-3 py-2 text-sm font-semibold text-red-600"
            >
              Hapus
            </button>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="text-sm text-[var(--dim)]">
            Menu ini belum punya varian — pelanggan memesan harga dasar apa
            adanya.
          </p>
        )}
      </div>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, { name: "", delta: "0" }])}
          className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-semibold"
        >
          + Tambah Varian
        </button>
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-full bg-[var(--text)] px-5 py-2 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {save.isPending ? "Menyimpan…" : "Simpan Varian"}
        </button>
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Bundles (Paket Bundling Hemat)
// ---------------------------------------------------------------------------

function BundleSection({
  token,
  brands,
  items,
  bundles,
}: {
  token: string;
  brands: Brand[];
  items: Item[];
  bundles: Bundle[];
}) {
  const [brandId, setBrandId] = useState<number | null>(null);
  const active = brands.find((b) => b.id === brandId) ?? brands[0] ?? null;
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  function notifySaved(msg: string) {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  const brandBundles = active
    ? bundles.filter((b) => b.brandId === active.id)
    : [];
  const brandItems = active
    ? items.filter((i) => i.brandId === active.id)
    : [];
  const editingBundle = brandBundles.find((b) => b.id === editingId) ?? null;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih brand untuk bundling">
        {brands.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              setBrandId(b.id);
              setEditingId(null);
              setAdding(false);
            }}
            aria-pressed={active?.id === b.id}
            className="rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{
              backgroundColor: b.accentColor,
              opacity: active?.id === b.id ? 1 : 0.45,
            }}
          >
            {b.name}
          </button>
        ))}
      </div>

      {active && (
        <>
          <div className="mt-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              Paket Bundling {active.name}
            </h3>
            <button
              type="button"
              onClick={() => {
                setAdding(true);
                setEditingId(null);
              }}
              className="rounded-full bg-[var(--text)] px-4 py-2 text-sm font-bold text-[var(--bg)]"
            >
              + Tambah Paket
            </button>
          </div>
          <p className="mt-1 text-xs text-[var(--dim)]">
            Paket berisi beberapa menu dengan satu harga hemat. Harga normal
            paket (yang dicoret) otomatis dari total harga asli isi paketnya
            — bisa kamu sesuaikan. Paket hanya tampil di outlet yang menjual
            semua isi paketnya.
          </p>

          {savedMsg && (
            <p
              role="status"
              className="mt-3 rounded-xl bg-[#1faa55] px-4 py-2.5 text-sm font-semibold text-white"
            >
              ✓ {savedMsg}
            </p>
          )}

          {adding && (
            <BundleForm
              key="new-bundle"
              token={token}
              brandId={active.id}
              brandItems={brandItems}
              bundle={null}
              onClose={() => setAdding(false)}
              onSaved={notifySaved}
            />
          )}

          <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
            {brandBundles.map((bundle) => (
              <li key={bundle.id} className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">
                      {bundle.name}
                      {!bundle.isAvailable && (
                        <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
                          Nonaktif
                        </span>
                      )}
                    </p>
                    <p className="text-sm text-[var(--dim)]">
                      {bundle.items
                        .map((c) => `${c.itemName} x${c.qty}`)
                        .join(" + ")}
                    </p>
                    <p className="price-num text-sm text-[var(--dim)]">
                      Normal{" "}
                      <span className="line-through">{rp(bundle.originalPrice)}</span>
                      {"  "}· Paket{" "}
                      <strong className="text-[var(--text)]">{rp(bundle.price)}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(editingId === bundle.id ? null : bundle.id);
                      setAdding(false);
                    }}
                    aria-label={`Ubah paket ${bundle.name}`}
                    aria-expanded={editingId === bundle.id}
                    className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
                  >
                    {editingId === bundle.id ? "Tutup" : "Ubah"}
                  </button>
                </div>
                {editingBundle?.id === bundle.id && (
                  <BundleForm
                    key={bundle.id}
                    token={token}
                    brandId={active.id}
                    brandItems={brandItems}
                    bundle={editingBundle}
                    onClose={() => setEditingId(null)}
                    onSaved={notifySaved}
                  />
                )}
              </li>
            ))}
            {brandBundles.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-[var(--dim)]">
                Brand ini belum punya paket bundling.
              </li>
            )}
          </ul>
        </>
      )}
    </div>
  );
}

function BundleForm({
  token,
  brandId,
  brandItems,
  bundle,
  onClose,
  onSaved,
}: {
  token: string;
  brandId: number;
  brandItems: Item[];
  bundle: Bundle | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState(bundle?.name ?? "");
  const [description, setDescription] = useState(bundle?.description ?? "");
  const [price, setPrice] = useState(String(bundle?.price ?? ""));
  const [originalPrice, setOriginalPrice] = useState(
    String(bundle?.originalPrice ?? ""),
  );
  const [originalTouched, setOriginalTouched] = useState(!!bundle);
  const [isAvailable, setIsAvailable] = useState(bundle?.isAvailable ?? true);
  const [picked, setPicked] = useState<Record<number, number>>(() => {
    const out: Record<number, number> = {};
    for (const c of bundle?.items ?? []) out[c.itemId] = c.qty;
    return out;
  });
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const parsedPrice = parsePriceInput(price);
  // Harga normal paket bawaan = total harga asli item terpilih.
  const autoOriginal = brandItems.reduce(
    (s, i) => s + i.originalPrice * (picked[i.id] ?? 0),
    0,
  );
  const shownOriginal = originalTouched ? originalPrice : String(autoOriginal || "");
  const parsedOriginal = parsePriceInput(shownOriginal);

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSaveBundle({
        token,
        id: bundle?.id,
        brandId,
        name: name.trim(),
        description: description.trim(),
        price: parsedPrice,
        originalPrice: parsedOriginal,
        isAvailable,
        items: Object.entries(picked)
          .filter(([, q]) => q > 0)
          .map(([itemId, qty]) => ({ itemId: Number(itemId), qty })),
      }),
    onSuccess: () => {
      refresh();
      onSaved(`Paket "${name.trim()}" tersimpan.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan paket."),
  });
  const del = useMutation({
    mutationFn: async () =>
      await api.adminDeleteBundle({ token, bundleId: bundle!.id }),
    onSuccess: () => {
      refresh();
      onSaved(`Paket "${bundle?.name ?? ""}" dihapus.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menghapus paket."),
  });

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5";
  const idSuffix = bundle?.id ?? "new";

  return (
    <form
      ref={formRef}
      className="mt-3 rounded-[var(--radius)] border-2 border-[var(--text)] bg-[var(--surface)] p-4"
      aria-label={bundle ? `Ubah paket ${bundle.name}` : "Tambah paket bundling"}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        if (name.trim().length < 2) return setError("Nama paket minimal 2 karakter.");
        if (!Number.isFinite(parsedPrice) || parsedPrice < 0 || parsedPrice > 10_000_000)
          return setError("Harga paket tidak valid. Isi angka saja, cth. 32000 atau 32.000.");
        if (!Number.isFinite(parsedOriginal) || parsedOriginal < 0 || parsedOriginal > 10_000_000)
          return setError("Harga normal paket tidak valid.");
        if (Object.values(picked).every((q) => q <= 0))
          return setError("Pilih minimal satu menu isi paket.");
        save.mutate();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor={`bundle-name-${idSuffix}`} className="text-sm font-semibold">
            Nama paket
          </label>
          <input
            id={`bundle-name-${idSuffix}`}
            {...FIELDS.adminSaveBundle.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="cth. Paket Berdua Hemat"
            className={inputCls}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor={`bundle-desc-${idSuffix}`} className="text-sm font-semibold">
            Deskripsi
          </label>
          <input
            id={`bundle-desc-${idSuffix}`}
            {...FIELDS.adminSaveBundle.description}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor={`bundle-price-${idSuffix}`} className="text-sm font-semibold">
            Harga paket (Rp)
          </label>
          <input
            id={`bundle-price-${idSuffix}`}
            type="text"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className={inputCls}
          />
          {Number.isFinite(parsedPrice) && (
            <p className="price-num mt-1 text-xs text-[var(--dim)]">= {rp(parsedPrice)}</p>
          )}
        </div>
        <div>
          <label htmlFor={`bundle-original-${idSuffix}`} className="text-sm font-semibold">
            Harga normal paket (Rp, dicoret)
          </label>
          <input
            id={`bundle-original-${idSuffix}`}
            type="text"
            inputMode="numeric"
            value={shownOriginal}
            onChange={(e) => {
              setOriginalTouched(true);
              setOriginalPrice(e.target.value);
            }}
            className={inputCls}
          />
          <p className="mt-1 text-xs text-[var(--dim)]">
            Otomatis dari total harga asli isi paket — ubah bila perlu.
          </p>
        </div>
      </div>

      <fieldset className="mt-3">
        <legend className="text-sm font-semibold">Isi paket</legend>
        <ul className="mt-1 divide-y divide-[var(--border)]">
          {brandItems.map((item) => {
            const qty = picked[item.id] ?? 0;
            return (
              <li key={item.id} className="flex items-center gap-2 py-2">
                <label className="flex min-h-8 min-w-0 flex-1 cursor-pointer items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={qty > 0}
                    onChange={(e) =>
                      setPicked((prev) => ({
                        ...prev,
                        [item.id]: e.target.checked ? Math.max(1, qty) : 0,
                      }))
                    }
                    className="h-5 w-5 shrink-0"
                    aria-label={`Masukkan ${item.name} ke paket`}
                  />
                  <span className="min-w-0">
                    {item.name}{" "}
                    <span className="price-num text-[var(--dim)]">
                      ({rp(item.originalPrice)})
                    </span>
                  </span>
                </label>
                {qty > 0 && (
                  <span className="flex shrink-0 items-center gap-1">
                    <label
                      htmlFor={`bundle-qty-${idSuffix}-${item.id}`}
                      className="text-xs text-[var(--dim)]"
                    >
                      Jumlah
                    </label>
                    <input
                      id={`bundle-qty-${idSuffix}-${item.id}`}
                      type="number"
                      min={1}
                      max={20}
                      value={qty}
                      onChange={(e) =>
                        setPicked((prev) => ({
                          ...prev,
                          [item.id]: Math.max(
                            0,
                            Math.min(20, Number(e.target.value) || 0),
                          ),
                        }))
                      }
                      className="w-16 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2 py-1.5 text-sm"
                    />
                  </span>
                )}
              </li>
            );
          })}
          {brandItems.length === 0 && (
            <li className="py-3 text-sm text-[var(--dim)]">
              Brand ini belum punya menu untuk dijadikan isi paket.
            </li>
          )}
        </ul>
      </fieldset>

      <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={isAvailable}
          onChange={(e) => setIsAvailable(e.target.checked)}
          className="h-5 w-5"
        />
        Aktif (tampil di katalog)
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {save.isPending ? "Menyimpan…" : "Simpan Paket"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold"
        >
          Batal
        </button>
        {bundle &&
          (confirmDelete ? (
            <button
              type="button"
              onClick={() => del.mutate()}
              disabled={del.isPending}
              className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              Yakin hapus paket ini?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-red-600"
            >
              Hapus Paket
            </button>
          ))}
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Outlets & per-outlet prices/stock
// ---------------------------------------------------------------------------

function OutletSection({
  token,
  brands,
  items,
  outlets,
  overrides,
}: {
  token: string;
  brands: Brand[];
  items: Item[];
  outlets: Outlet[];
  overrides: Override[];
}) {
  const [brandId, setBrandId] = useState<number | null>(null);
  const active = brands.find((b) => b.id === brandId) ?? brands[0] ?? null;
  const [outletId, setOutletId] = useState<number | null>(null);
  const [editingOutletId, setEditingOutletId] = useState<number | null>(null);
  const [addingOutlet, setAddingOutlet] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [cityFilter, setCityFilter] = useState("");

  function notifySaved(msg: string) {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  const brandOutlets = active
    ? outlets.filter((o) => o.brandId === active.id)
    : [];
  const brandCities = [...new Set(brandOutlets.map((o) => o.city).filter(Boolean))];
  const visibleOutlets = cityFilter
    ? brandOutlets.filter((o) => o.city === cityFilter)
    : brandOutlets;
  const activeOutlet =
    brandOutlets.find((o) => o.id === outletId) ?? brandOutlets[0] ?? null;
  const brandItems = active
    ? items.filter((i) => i.brandId === active.id)
    : [];
  const editingOutlet =
    brandOutlets.find((o) => o.id === editingOutletId) ?? null;

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih brand untuk outlet">
        {brands.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              setBrandId(b.id);
              setOutletId(null);
              setEditingOutletId(null);
              setAddingOutlet(false);
              setCityFilter("");
            }}
            aria-pressed={active?.id === b.id}
            className="rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{
              backgroundColor: b.accentColor,
              opacity: active?.id === b.id ? 1 : 0.45,
            }}
          >
            {b.name}
          </button>
        ))}
      </div>

      {active && (
        <>
          <div className="mt-4 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold">
              Outlet {active.name}
            </h3>
            <button
              type="button"
              onClick={() => {
                setAddingOutlet(true);
                setEditingOutletId(null);
              }}
              className="rounded-full bg-[var(--text)] px-4 py-2 text-sm font-bold text-[var(--bg)]"
            >
              + Tambah Outlet
            </button>
          </div>
          <p className="mt-1 text-xs text-[var(--dim)]">
            Pelanggan memilih outlet di katalog — harga &amp; stok yang tampil
            mengikuti outlet itu. Atur harga dan stok khusus per outlet di
            daftar bawah; kosongkan kolom harga/stok untuk memakai harga
            bawaan menu.
          </p>

          {savedMsg && (
            <p
              role="status"
              className="mt-3 rounded-xl bg-[#1faa55] px-4 py-2.5 text-sm font-semibold text-white"
            >
              ✓ {savedMsg}
            </p>
          )}

          {addingOutlet && (
            <OutletForm
              key="new-outlet"
              token={token}
              brandId={active.id}
              outlet={null}
              onClose={() => setAddingOutlet(false)}
              onSaved={notifySaved}
            />
          )}

          <OutletLocationImport
            key={`loc-import-${active.id}`}
            token={token}
            brandName={active.name}
            outlets={brandOutlets}
            onSaved={notifySaved}
          />

          {brandCities.length > 1 && (
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <label
                htmlFor="admin-outlet-city-filter"
                className="text-sm font-semibold"
              >
                Filter kota
              </label>
              <select
                id="admin-outlet-city-filter"
                value={cityFilter}
                onChange={(e) => setCityFilter(e.target.value)}
                aria-label={`Filter outlet ${active.name} berdasarkan kota`}
                className="min-h-8 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-sm font-semibold"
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
              <span className="text-xs text-[var(--dim)]">
                {brandOutlets.length} outlet di {brandCities.length} kota
              </span>
            </div>
          )}

          <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
            {visibleOutlets.map((o) => (
              <li key={o.id} className="px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium leading-snug">
                      {o.name}
                      {!o.isActive && (
                        <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
                          Nonaktif
                        </span>
                      )}
                      <span
                        className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          o.isOpenNow
                            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                            : "bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        }`}
                      >
                        {o.isOpenNow ? "Buka sekarang" : "Tutup"}
                      </span>
                    </p>
                    <p className="text-sm text-[var(--dim)]">
                      {o.city || "Kota belum diisi"} · Jam {o.openTime}–
                      {o.closeTime}
                      {!o.isOpen ? " · Ditutup manual" : ""}
                      {o.priceAdjustPercent !== 0
                        ? ` · Harga ${o.priceAdjustPercent > 0 ? "+" : ""}${o.priceAdjustPercent}%`
                        : ""}{" "}
                      ·{" "}
                      {
                        overrides.filter((ov) => ov.outletId === o.id).length
                      }{" "}
                      menu diatur khusus ·{" "}
                      {o.latitude !== null && o.longitude !== null
                        ? "Lokasi terisi"
                        : "Lokasi belum diisi"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOutletId(o.id);
                      setEditingOutletId(null);
                    }}
                    aria-pressed={activeOutlet?.id === o.id}
                    className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                      activeOutlet?.id === o.id
                        ? "bg-[var(--text)] text-[var(--bg)]"
                        : "border border-[var(--border)]"
                    }`}
                  >
                    Atur Harga &amp; Stok
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingOutletId(editingOutletId === o.id ? null : o.id);
                      setAddingOutlet(false);
                    }}
                    aria-label={`Ubah outlet ${o.name}`}
                    aria-expanded={editingOutletId === o.id}
                    className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
                  >
                    {editingOutletId === o.id ? "Tutup" : "Ubah"}
                  </button>
                </div>
                {editingOutlet?.id === o.id && (
                  <OutletForm
                    key={o.id}
                    token={token}
                    brandId={active.id}
                    outlet={editingOutlet}
                    onClose={() => setEditingOutletId(null)}
                    onSaved={notifySaved}
                  />
                )}
              </li>
            ))}
            {brandOutlets.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-[var(--dim)]">
                Brand ini belum punya outlet. Tambahkan outlet pertama di
                atas.
              </li>
            )}
            {brandOutlets.length > 0 && visibleOutlets.length === 0 && (
              <li className="px-4 py-6 text-center text-sm text-[var(--dim)]">
                Tidak ada outlet di kota {cityFilter} untuk brand ini.
              </li>
            )}
          </ul>

          {activeOutlet && (
            <div className="mt-5">
              <h4 className="font-display text-base font-bold">
                Harga &amp; stok di {activeOutlet.name}
              </h4>
              <p className="mt-0.5 text-xs text-[var(--dim)]">
                Kolom kosong = ikut harga bawaan menu (yang tampil abu-abu),
                setelah penyesuaian persen outlet ini
                {activeOutlet.priceAdjustPercent !== 0
                  ? ` (${activeOutlet.priceAdjustPercent > 0 ? "+" : ""}${activeOutlet.priceAdjustPercent}%)`
                  : ""}
                . Stok kosong = tidak dilacak. Matikan &quot;Dijual di outlet
                ini&quot; untuk menyembunyikan menu dari outlet ini. Stok
                berkurang otomatis setiap ada pesanan.
              </p>
              <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
                {brandItems.map((item) => (
                  <OutletItemRow
                    key={`${activeOutlet.id}-${item.id}`}
                    token={token}
                    item={item}
                    outlet={activeOutlet}
                    override={
                      overrides.find(
                        (ov) =>
                          ov.itemId === item.id &&
                          ov.outletId === activeOutlet.id,
                      ) ?? null
                    }
                    onSaved={notifySaved}
                  />
                ))}
                {brandItems.length === 0 && (
                  <li className="px-4 py-6 text-center text-sm text-[var(--dim)]">
                    Brand ini belum punya menu.
                  </li>
                )}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Lokasi outlet dari link Google Maps / koordinat

type ParsedLocation =
  | { kind: "ok"; lat: number; lng: number }
  | { kind: "empty" }
  | { kind: "short" }
  | { kind: "invalid" };

// Membaca titik lintang/bujur dari link Google Maps (pin tempat "!3d..!4d",
// "?q=lat,lng", "@lat,lng") atau dari teks "lat, lng".
export function parseMapLocation(raw: string): ParsedLocation {
  const text = raw.trim();
  if (!text) return { kind: "empty" };
  let decoded = text;
  try {
    decoded = decodeURIComponent(text);
  } catch {
    // biarkan teks apa adanya
  }
  const num = "(-?\\d{1,3}(?:\\.\\d+)?)";
  const patterns = [
    new RegExp(`!3d${num}!4d${num}`),
    new RegExp(`[?&](?:q|query|ll|center|destination|daddr)=(?:loc:)?${num}\\s*,\\s*${num}`),
    new RegExp(`@${num},${num}`),
    new RegExp(`^${num}\\s*[,;\\s]\\s*${num}$`),
  ];
  for (const re of patterns) {
    const m = re.exec(decoded);
    if (!m) continue;
    const lat = Number(m[1]);
    const lng = Number(m[2]);
    if (
      Number.isFinite(lat) &&
      Number.isFinite(lng) &&
      Math.abs(lat) <= 90 &&
      Math.abs(lng) <= 180 &&
      !(lat === 0 && lng === 0)
    ) {
      return { kind: "ok", lat, lng };
    }
  }
  if (/goo\.gl\/|maps\.app\.goo\.gl/i.test(text)) return { kind: "short" };
  return { kind: "invalid" };
}

function locationErrorText(kind: "short" | "invalid"): string {
  return kind === "short"
    ? "Link pendek (maps.app.goo.gl) tidak memuat koordinat. Buka link itu dulu, lalu salin link panjang dari kolom alamat browser."
    : "Lokasi tidak terbaca. Tempel link Google Maps yang berisi angka koordinat, atau tulis seperti -6.2088, 106.8456.";
}

function normName(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, " ");
}

function OutletLocationImport({
  token,
  brandName,
  outlets,
  onSaved,
}: {
  token: string;
  brandName: string;
  outlets: Outlet[];
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const located = outlets.filter(
    (o) => o.latitude !== null && o.longitude !== null,
  ).length;
  const byName = useMemo(() => {
    const m = new Map<string, Outlet[]>();
    for (const o of outlets) {
      const k = normName(o.name);
      m.set(k, [...(m.get(k) ?? []), o]);
    }
    return m;
  }, [outlets]);
  const rows = text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((line) => {
      // Pemisah nama & lokasi: Tab, "|", atau ";" (lihat petunjuk).
      const m = /^(.+?)\s*(?:\t|\||;)\s*(.+)$/.exec(line);
      if (!m) return { line, status: "format" as const };
      const name = m[1]!;
      const loc = parseMapLocation(m[2]!);
      const matches = byName.get(normName(name)) ?? [];
      if (matches.length === 0) return { line, name, status: "unknown" as const };
      if (matches.length > 1) return { line, name, status: "ambiguous" as const };
      if (loc.kind !== "ok") return { line, name, status: "badloc" as const };
      return {
        line,
        name,
        status: "ok" as const,
        outletId: matches[0]!.id,
        lat: loc.lat,
        lng: loc.lng,
      };
    });
  const okRows = rows.flatMap((r) => (r.status === "ok" ? [r] : []));
  const badRows = rows.filter((r) => r.status !== "ok");
  const save = useMutation({
    mutationFn: async () =>
      await api.adminSetOutletLocations({
        token,
        entries: okRows.map((r) => ({
          outletId: r.outletId,
          latitude: r.lat,
          longitude: r.lng,
        })),
      }),
    onSuccess: (res) => {
      refresh();
      setText("");
      setOpen(false);
      onSaved(`Lokasi ${res.updated} outlet ${brandName} tersimpan.`);
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Gagal menyimpan lokasi."),
  });
  const reason = {
    format: "format baris salah",
    unknown: "nama outlet tidak ditemukan",
    ambiguous: "ada lebih dari satu outlet dengan nama ini",
    badloc: "lokasi tidak terbaca",
  } as const;
  return (
    <div className="mt-3 rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">
          <span className="font-semibold">Lokasi outlet:</span> {located} dari{" "}
          {outlets.length} outlet {brandName} sudah punya lokasi untuk fitur
          "Outlet terdekat".
        </p>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
        >
          {open ? "Tutup" : "Isi banyak lokasi sekaligus"}
        </button>
      </div>
      {open && (
        <div className="mt-3">
          <label htmlFor="outlet-location-import" className="text-sm font-semibold">
            Satu outlet per baris: nama outlet, lalu | atau ; atau Tab, lalu
            link Google Maps / koordinat
          </label>
          <textarea
            id="outlet-location-import"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={6}
            placeholder={`${outlets[0]?.name ?? "Nama Outlet"} | https://www.google.com/maps/place/.../@-6.20,106.84,17z\n${outlets[1]?.name ?? "Nama Outlet 2"} ; -6.2088, 106.8456`}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 font-mono text-xs"
          />
          <p className="mt-1 text-xs text-[var(--dim)]">
            Nama harus sama dengan nama outlet di daftar bawah (huruf besar/kecil
            tidak masalah). Bisa disalin dari Google Sheets: kolom A nama, kolom B
            link.
          </p>
          {rows.length > 0 && (
            <div className="mt-2 text-sm" role="status">
              <p className="font-semibold">
                {okRows.length} baris siap disimpan
                {badRows.length > 0 ? `, ${badRows.length} baris dilewati` : ""}.
              </p>
              {badRows.length > 0 && (
                <ul className="mt-1 max-h-40 list-disc overflow-y-auto pl-5 text-xs text-red-600">
                  {badRows.slice(0, 50).map((r, i) => (
                    <li key={i}>
                      {"name" in r && r.name ? r.name : r.line}: {reason[r.status]}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-red-600">
              {error}
            </p>
          )}
          <button
            type="button"
            disabled={okRows.length === 0 || save.isPending}
            onClick={() => {
              setError("");
              save.mutate();
            }}
            className="mt-2 rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] disabled:opacity-50"
          >
            {save.isPending ? "Menyimpan…" : `Simpan ${okRows.length} lokasi`}
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Topping per brand

function ToppingSection({
  token,
  brands,
  toppings,
}: {
  token: string;
  brands: Brand[];
  toppings: Topping[];
}) {
  const [brandId, setBrandId] = useState<number | null>(brands[0]?.id ?? null);
  const active = brands.find((b) => b.id === brandId) ?? brands[0] ?? null;
  const list = active ? toppings.filter((t) => t.brandId === active.id) : [];
  const [msg, setMsg] = useState("");
  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Pilih brand untuk topping">
        {brands.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => {
              setBrandId(b.id);
              setMsg("");
            }}
            aria-pressed={active?.id === b.id}
            className="rounded-full px-4 py-2 text-sm font-semibold text-white"
            style={{
              backgroundColor: b.accentColor,
              opacity: active?.id === b.id ? 1 : 0.45,
            }}
          >
            {b.name}
          </button>
        ))}
      </div>
      {active && (
        <>
          <h3 className="font-display mt-4 text-lg font-bold">
            Topping {active.name}
          </h3>
          <p className="mt-1 text-xs text-[var(--dim)]">
            Topping tampil sebagai pilihan di kartu menu minuman {active.name}.
            Harganya ditambahkan ke harga minuman. Isi sesuai topping dan harga
            yang benar-benar tersedia di aplikasi brand.
          </p>
          {msg && (
            <p
              role="status"
              className="mt-3 rounded-xl bg-[#1faa55] px-4 py-2.5 text-sm font-semibold text-white"
            >
              ✓ {msg}
            </p>
          )}
          <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
            {list.map((t) => (
              <li key={t.id} className="px-4 py-3">
                <ToppingRow
                  token={token}
                  brandId={active.id}
                  topping={t}
                  onSaved={setMsg}
                />
              </li>
            ))}
            <li className="px-4 py-3">
              <ToppingRow
                key={`new-${active.id}-${list.length}`}
                token={token}
                brandId={active.id}
                topping={null}
                onSaved={setMsg}
              />
            </li>
          </ul>
        </>
      )}
    </div>
  );
}

function ToppingRow({
  token,
  brandId,
  topping,
  onSaved,
}: {
  token: string;
  brandId: number;
  topping: Topping | null;
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const [name, setName] = useState(topping?.name ?? "");
  const [price, setPrice] = useState(topping ? String(topping.price) : "");
  const [isAvailable, setIsAvailable] = useState(topping?.isAvailable ?? true);
  const [error, setError] = useState("");
  const idSuffix = topping?.id ?? `new-${brandId}`;
  const save = useMutation({
    mutationFn: async () =>
      await api.adminSaveTopping({
        token,
        id: topping?.id,
        brandId,
        name: name.trim(),
        price: Math.trunc(Number(price) || 0),
        isAvailable,
      }),
    onSuccess: () => {
      refresh();
      onSaved(`Topping "${name.trim()}" tersimpan.`);
      if (!topping) {
        setName("");
        setPrice("");
      }
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Gagal menyimpan topping."),
  });
  const del = useMutation({
    mutationFn: async () =>
      await api.adminDeleteTopping({ token, toppingId: topping!.id }),
    onSuccess: () => {
      refresh();
      onSaved(`Topping "${topping?.name ?? ""}" dihapus.`);
    },
    onError: (e) =>
      setError(e instanceof Error ? e.message : "Gagal menghapus topping."),
  });
  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3 py-2";
  return (
    <form
      aria-label={topping ? `Ubah topping ${topping.name}` : "Tambah topping baru"}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        if (name.trim().length < 2) return setError("Nama topping minimal 2 karakter.");
        const n = Number(price);
        if (price.trim() === "" || !Number.isFinite(n) || n < 0 || n > 100000)
          return setError("Harga topping 0 sampai 100.000.");
        save.mutate();
      }}
    >
      {!topping && <p className="text-sm font-semibold">+ Tambah topping</p>}
      <div className="grid grid-cols-[1fr_8rem] gap-2">
        <div>
          <label htmlFor={`topping-name-${idSuffix}`} className="text-xs font-semibold">
            Nama
          </label>
          <input
            id={`topping-name-${idSuffix}`}
            {...FIELDS.adminSaveTopping.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="cth. Boba"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor={`topping-price-${idSuffix}`} className="text-xs font-semibold">
            Harga (Rp)
          </label>
          <input
            id={`topping-price-${idSuffix}`}
            {...FIELDS.adminSaveTopping.price}
            type="number"
            inputMode="numeric"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="5000"
            className={inputCls}
          />
        </div>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={isAvailable}
            onChange={(e) => setIsAvailable(e.target.checked)}
            className="h-5 w-5"
          />
          Tersedia
        </label>
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-full bg-[var(--text)] px-4 py-1.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {save.isPending ? "Menyimpan…" : topping ? "Simpan" : "Tambah"}
        </button>
        {topping && (
          <button
            type="button"
            disabled={del.isPending}
            onClick={() => del.mutate()}
            aria-label={`Hapus topping ${topping.name}`}
            className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold text-red-600"
          >
            Hapus
          </button>
        )}
      </div>
      {error && <p role="alert" className="mt-1 text-sm font-medium text-red-600">{error}</p>}
    </form>
  );
}

function OutletForm({
  token,
  brandId,
  outlet,
  onClose,
  onSaved,
}: {
  token: string;
  brandId: number;
  outlet: Outlet | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const formRef = useRef<HTMLFormElement>(null);
  const [name, setName] = useState(outlet?.name ?? "");
  const [city, setCity] = useState(outlet?.city ?? "");
  const [isActive, setIsActive] = useState(outlet?.isActive ?? true);
  const [openTime, setOpenTime] = useState(outlet?.openTime ?? "07:00");
  const [closeTime, setCloseTime] = useState(outlet?.closeTime ?? "22:00");
  const [isOpen, setIsOpen] = useState(outlet?.isOpen ?? true);
  const [priceAdjustPercent, setPriceAdjustPercent] = useState(
    outlet?.priceAdjustPercent ?? 0,
  );
  const [locationText, setLocationText] = useState(
    outlet && outlet.latitude !== null && outlet.longitude !== null
      ? `${outlet.latitude}, ${outlet.longitude}`
      : "",
  );
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const parsedLocation = parseMapLocation(locationText);

  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSaveOutlet({
        token,
        id: outlet?.id,
        brandId,
        name: name.trim(),
        city: city.trim(),
        isActive,
        openTime,
        closeTime,
        isOpen,
        priceAdjustPercent,
        latitude: parsedLocation.kind === "ok" ? parsedLocation.lat : null,
        longitude: parsedLocation.kind === "ok" ? parsedLocation.lng : null,
      }),
    onSuccess: () => {
      refresh();
      onSaved(`Outlet "${name.trim()}" tersimpan.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan outlet."),
  });
  const del = useMutation({
    mutationFn: async () =>
      await api.adminDeleteOutlet({ token, outletId: outlet!.id }),
    onSuccess: () => {
      refresh();
      onSaved(`Outlet "${outlet?.name ?? ""}" dihapus.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menghapus outlet."),
  });

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5";
  const idSuffix = outlet?.id ?? "new";

  return (
    <form
      ref={formRef}
      className="mt-3 rounded-[var(--radius)] border-2 border-[var(--text)] bg-[var(--surface)] p-4"
      aria-label={outlet ? `Ubah outlet ${outlet.name}` : "Tambah outlet baru"}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        if (name.trim().length < 2) return setError("Nama outlet minimal 2 karakter.");
        if (!/^\d{2}:\d{2}$/.test(openTime) || !/^\d{2}:\d{2}$/.test(closeTime))
          return setError("Jam buka dan jam tutup wajib diisi.");
        if (parsedLocation.kind !== "ok" && parsedLocation.kind !== "empty")
          return setError(locationErrorText(parsedLocation.kind));
        save.mutate();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`outlet-name-${idSuffix}`} className="text-sm font-semibold">
            Nama outlet
          </label>
          <input
            id={`outlet-name-${idSuffix}`}
            {...FIELDS.adminSaveOutlet.name}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="cth. Ruko Ambengan"
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor={`outlet-city-${idSuffix}`} className="text-sm font-semibold">
            Kota
          </label>
          <input
            id={`outlet-city-${idSuffix}`}
            {...FIELDS.adminSaveOutlet.city}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="cth. Surabaya"
            className={inputCls}
          />
        </div>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`outlet-open-${idSuffix}`} className="text-sm font-semibold">
            Jam buka
          </label>
          <input
            id={`outlet-open-${idSuffix}`}
            type="time"
            value={openTime}
            onChange={(e) => setOpenTime(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor={`outlet-close-${idSuffix}`} className="text-sm font-semibold">
            Jam tutup
          </label>
          <input
            id={`outlet-close-${idSuffix}`}
            type="time"
            value={closeTime}
            onChange={(e) => setCloseTime(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
      <p className="mt-1 text-xs text-[var(--dim)]">
        Status Buka/Tutup di katalog dihitung live dari jam ini (zona waktu
        Asia/Jakarta). Jam tutup lebih kecil dari jam buka berarti tutup
        lewat tengah malam.
      </p>
      <div className="mt-3">
        <label htmlFor={`outlet-percent-${idSuffix}`} className="text-sm font-semibold">
          Penyesuaian harga outlet (%)
        </label>
        <input
          id={`outlet-percent-${idSuffix}`}
          {...FIELDS.adminSaveOutlet.priceAdjustPercent}
          type="number"
          value={priceAdjustPercent}
          onChange={(e) =>
            setPriceAdjustPercent(
              Math.max(-50, Math.min(200, Math.trunc(Number(e.target.value) || 0))),
            )
          }
          className={inputCls}
        />
        <p className="mt-1 text-xs text-[var(--dim)]">
          Berlaku ke semua harga di outlet ini yang tidak diatur khusus per
          menu. Contoh: 10 = semua harga 10% lebih mahal dari harga dasar
          katalog, -5 = 5% lebih murah, 0 = sama persis.
        </p>
      </div>
      <div className="mt-3">
        <label htmlFor={`outlet-location-${idSuffix}`} className="text-sm font-semibold">
          Lokasi di peta (untuk fitur "Outlet terdekat")
        </label>
        <input
          id={`outlet-location-${idSuffix}`}
          value={locationText}
          onChange={(e) => setLocationText(e.target.value)}
          placeholder="Tempel link Google Maps, atau -6.2088, 106.8456"
          className={inputCls}
        />
        <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs">
          <button
            type="button"
            disabled={locating}
            onClick={() => {
              if (!("geolocation" in navigator)) {
                setError("Browser ini tidak bisa membaca lokasi.");
                return;
              }
              setLocating(true);
              navigator.geolocation.getCurrentPosition(
                (pos) => {
                  setLocating(false);
                  setLocationText(
                    `${pos.coords.latitude.toFixed(6)}, ${pos.coords.longitude.toFixed(6)}`,
                  );
                },
                () => {
                  setLocating(false);
                  setError("Lokasi HP belum terbaca. Izinkan akses lokasi lalu coba lagi.");
                },
                { enableHighAccuracy: true, timeout: 15000 },
              );
            }}
            className="rounded-full border border-[var(--border)] px-3 py-1 font-semibold disabled:opacity-60"
          >
            {locating ? "Membaca lokasi…" : "Pakai lokasi saya sekarang"}
          </button>
          {parsedLocation.kind === "ok" ? (
            <a
              href={`https://www.google.com/maps?q=${parsedLocation.lat},${parsedLocation.lng}`}
              target="_blank"
              rel="noreferrer"
              className="font-semibold underline"
            >
              Cek titik {parsedLocation.lat.toFixed(5)}, {parsedLocation.lng.toFixed(5)} di Google Maps
            </a>
          ) : parsedLocation.kind === "empty" ? (
            <span className="text-[var(--dim)]">Belum diisi</span>
          ) : (
            <span className="font-medium text-red-600">
              {locationErrorText(parsedLocation.kind)}
            </span>
          )}
        </div>
        <p className="mt-1 text-xs text-[var(--dim)]">
          Buka outlet di Google Maps, salin link dari kolom alamat browser
          (yang berisi angka koordinat), lalu tempel di sini. Atau tekan
          "Pakai lokasi saya sekarang" saat Anda berada di outlet.
        </p>
      </div>
      <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-5 w-5"
        />
        Aktif (tampil di pemilih outlet katalog)
      </label>
      <label className="mt-1 flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          checked={isOpen}
          onChange={(e) => setIsOpen(e.target.checked)}
          className="h-5 w-5"
        />
        Buka (matikan untuk menutup outlet sementara — libur/istirahat — di
        luar jam operasional)
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {save.isPending ? "Menyimpan…" : "Simpan Outlet"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold"
        >
          Batal
        </button>
        {outlet &&
          (confirmDelete ? (
            <button
              type="button"
              onClick={() => del.mutate()}
              disabled={del.isPending}
              className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              Yakin hapus outlet ini?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-red-600"
            >
              Hapus Outlet
            </button>
          ))}
      </div>
    </form>
  );
}

function OutletItemRow({
  token,
  item,
  outlet,
  override,
  onSaved,
}: {
  token: string;
  item: Item;
  outlet: Outlet;
  override: Override | null;
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const [originalPrice, setOriginalPrice] = useState(
    override?.originalPrice != null ? String(override.originalPrice) : "",
  );
  const [salePrice, setSalePrice] = useState(
    override?.salePrice != null ? String(override.salePrice) : "",
  );
  const [stock, setStock] = useState(
    override?.stock != null ? String(override.stock) : "",
  );
  const [sold, setSold] = useState(override?.isAvailable ?? true);
  const [error, setError] = useState("");

  const parsedOriginal = originalPrice.trim() === "" ? null : parsePriceInput(originalPrice);
  const parsedSale = salePrice.trim() === "" ? null : parsePriceInput(salePrice);
  const parsedStock = stock.trim() === "" ? null : parsePriceInput(stock);

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSetItemOutlet({
        token,
        itemId: item.id,
        outletId: outlet.id,
        originalPrice: parsedOriginal,
        salePrice: parsedSale,
        stock: parsedStock,
        isAvailable: sold,
      }),
    onSuccess: () => {
      refresh();
      onSaved(`"${item.name}" di ${outlet.name} tersimpan.`);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan."),
  });

  const inputCls =
    "mt-1 w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-2.5 py-2 text-sm";
  const effOriginal = override?.originalPrice ?? item.originalPrice;
  const effSale = override?.salePrice ?? item.salePrice;

  return (
    <li className="px-4 py-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-medium leading-snug">
          {item.name}
          {!sold && (
            <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
              Tidak dijual di sini
            </span>
          )}
        </p>
        <p className="price-num text-sm text-[var(--dim)]">
          Berlaku: Asli <span className="line-through">{rp(effOriginal)}</span>
          {"  "}· Jual{" "}
          <strong className="text-[var(--text)]">{rp(effSale)}</strong>
          {override?.stock != null ? ` · Stok ${override.stock}` : ""}
        </p>
      </div>
      <form
        aria-label={`Harga dan stok ${item.name} di ${outlet.name}`}
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (
            parsedOriginal !== null &&
            (!Number.isFinite(parsedOriginal) || parsedOriginal < 0 || parsedOriginal > 10_000_000)
          )
            return setError("Harga asli tidak valid.");
          if (
            parsedSale !== null &&
            (!Number.isFinite(parsedSale) || parsedSale < 0 || parsedSale > 10_000_000)
          )
            return setError("Harga jual tidak valid.");
          if (
            parsedStock !== null &&
            (!Number.isFinite(parsedStock) || parsedStock < 0 || parsedStock > 100_000)
          )
            return setError("Stok tidak valid.");
          save.mutate();
        }}
      >
        <div className="mt-2 grid grid-cols-3 gap-2">
          <div>
            <label
              htmlFor={`ov-original-${outlet.id}-${item.id}`}
              className="text-xs font-semibold text-[var(--dim)]"
            >
              Harga asli
            </label>
            <input
              id={`ov-original-${outlet.id}-${item.id}`}
              type="text"
              inputMode="numeric"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              placeholder={String(item.originalPrice)}
              className={inputCls}
            />
          </div>
          <div>
            <label
              htmlFor={`ov-sale-${outlet.id}-${item.id}`}
              className="text-xs font-semibold text-[var(--dim)]"
            >
              Harga jual
            </label>
            <input
              id={`ov-sale-${outlet.id}-${item.id}`}
              type="text"
              inputMode="numeric"
              value={salePrice}
              onChange={(e) => setSalePrice(e.target.value)}
              placeholder={String(item.salePrice)}
              className={inputCls}
            />
          </div>
          <div>
            <label
              htmlFor={`ov-stock-${outlet.id}-${item.id}`}
              className="text-xs font-semibold text-[var(--dim)]"
            >
              Stok
            </label>
            <input
              id={`ov-stock-${outlet.id}-${item.id}`}
              type="text"
              inputMode="numeric"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="∞"
              className={inputCls}
            />
          </div>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <label className="flex min-h-8 cursor-pointer items-center gap-2 text-sm font-medium">
            <input
              type="checkbox"
              checked={sold}
              onChange={(e) => setSold(e.target.checked)}
              className="h-5 w-5"
            />
            Dijual di outlet ini
          </label>
          <button
            type="submit"
            disabled={save.isPending}
            className="rounded-full bg-[var(--text)] px-4 py-1.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
          >
            {save.isPending ? "Menyimpan…" : "Simpan"}
          </button>
          {error && (
            <span role="alert" className="text-sm font-medium text-red-600">
              {error}
            </span>
          )}
        </div>
      </form>
    </li>
  );
}

// ---------------------------------------------------------------------------
// Brands & logos
// ---------------------------------------------------------------------------

function BrandSection({ token, brands }: { token: string; brands: Brand[] }) {
  const refresh = useAdminRefresh();
  const [newName, setNewName] = useState("");
  const [error, setError] = useState("");
  const addBrand = useMutation({
    mutationFn: async () => await api.adminAddBrand({ token, name: newName.trim() }),
    onSuccess: () => {
      setNewName("");
      refresh();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menambah brand."),
  });

  return (
    <div className="mt-4 space-y-3">
      <p className="text-sm text-[var(--dim)]">
        Unggah logo resmi tiap brand di sini — logo tampil menggantikan
        ilustrasi di ubin brand katalog.
      </p>
      {brands.map((b) => (
        <BrandEditor key={b.id} token={token} brand={b} />
      ))}
      <form
        className="rounded-[var(--radius)] border border-dashed border-[var(--border)] bg-[var(--surface)] p-4"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (newName.trim().length < 2) {
            setError("Nama brand minimal 2 karakter.");
            return;
          }
          addBrand.mutate();
        }}
      >
        <label htmlFor="new-brand" className="text-sm font-semibold">
          Tambah brand baru
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="new-brand"
            {...FIELDS.adminAddBrand.name}
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="cth. Kopi Lain"
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5"
          />
          <button
            type="submit"
            disabled={addBrand.isPending}
            className="shrink-0 rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
          >
            Tambah
          </button>
        </div>
        {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
      </form>
    </div>
  );
}

function BrandEditor({ token, brand }: { token: string; brand: Brand }) {
  const refresh = useAdminRefresh();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(brand.name);
  const [tagline, setTagline] = useState(brand.tagline);
  const [color, setColor] = useState(brand.accentColor);
  const [error, setError] = useState("");
  const [logoBusy, setLogoBusy] = useState(false);

  const update = useMutation({
    mutationFn: async () =>
      await api.adminUpdateBrand({
        token,
        brandId: brand.id,
        name: name.trim(),
        tagline: tagline.trim(),
        accentColor: color,
        isActive: brand.isActive,
      }),
    onSuccess: refresh,
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan brand."),
  });
  const toggle = useMutation({
    mutationFn: async () =>
      await api.adminUpdateBrand({ token, brandId: brand.id, isActive: !brand.isActive }),
    onSuccess: refresh,
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal mengubah status brand."),
  });
  const removeLogo = useMutation({
    mutationFn: async () => await api.adminRemoveBrandLogo({ token, brandId: brand.id }),
    onSuccess: refresh,
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menghapus logo."),
  });

  async function onLogoFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    setLogoBusy(true);
    try {
      const { dataBase64, mimeType } = await fileToBase64(file);
      await api.adminSetBrandLogo({ token, brandId: brand.id, dataBase64, mimeType });
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal mengunggah logo.");
    } finally {
      setLogoBusy(false);
    }
  }

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5";

  return (
    <article className="rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex items-start gap-4">
        <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[var(--accent-soft)]">
          {brand.logoUrl ? (
            <img src={brand.logoUrl} alt={`Logo ${brand.name}`} className="h-full w-full object-contain p-1.5" />
          ) : (
            <span className="font-display text-3xl font-bold" style={{ color: brand.accentColor }}>
              {brand.name.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-bold leading-tight">{brand.name}</p>
          <p className="text-xs text-[var(--dim)]">
            {brand.itemCount} menu · {brand.isActive ? "Tampil di katalog" : "Disembunyikan"}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={logoBusy}
              className="rounded-full px-4 py-1.5 text-sm font-bold text-white disabled:opacity-60"
              style={{ backgroundColor: brand.accentColor }}
            >
              {logoBusy ? "Mengunggah…" : brand.logoUrl ? "Ganti Logo" : "Unggah Logo"}
            </button>
            {brand.logoUrl && (
              <button
                type="button"
                onClick={() => removeLogo.mutate()}
                className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
              >
                Hapus Logo
              </button>
            )}
            <button
              type="button"
              onClick={() => toggle.mutate()}
              className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
            >
              {brand.isActive ? "Sembunyikan" : "Tampilkan"}
            </button>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label={`Unggah logo ${brand.name}`}
            onChange={(e) => void onLogoFile(e)}
          />
        </div>
      </div>
      <form
        className="mt-3 grid gap-3 sm:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (name.trim().length < 2) return setError("Nama brand minimal 2 karakter.");
          update.mutate();
        }}
      >
        <div>
          <label htmlFor={`brand-name-${brand.id}`} className="text-sm font-semibold">Nama</label>
          <input id={`brand-name-${brand.id}`} {...FIELDS.adminUpdateBrand.name} value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`brand-tagline-${brand.id}`} className="text-sm font-semibold">Tagline</label>
          <input id={`brand-tagline-${brand.id}`} {...FIELDS.adminUpdateBrand.tagline} value={tagline} onChange={(e) => setTagline(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor={`brand-color-${brand.id}`} className="text-sm font-semibold">Warna aksen</label>
          <div className="mt-1 flex items-center gap-2">
            <input
              id={`brand-color-${brand.id}`}
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-11 w-14 shrink-0 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-1"
            />
            <button
              type="submit"
              disabled={update.isPending}
              className="rounded-full bg-[var(--text)] px-4 py-2 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
            >
              Simpan
            </button>
          </div>
        </div>
      </form>
      {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
    </article>
  );
}

// ---------------------------------------------------------------------------
// Payment methods
// ---------------------------------------------------------------------------

function PaymentSection({ token, payments }: { token: string; payments: Payment[] }) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [adding, setAdding] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const editingMethod = payments.find((m) => m.id === editingId) ?? null;

  function notifySaved(msg: string) {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(""), 4000);
  }

  return (
    <div className="mt-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-lg font-bold">Metode Pembayaran</h3>
        <button
          type="button"
          onClick={() => {
            setAdding(true);
            setEditingId(null);
          }}
          className="rounded-full bg-[var(--text)] px-4 py-2 text-sm font-bold text-[var(--bg)]"
        >
          + Tambah Metode
        </button>
      </div>
      <p className="mt-1 text-xs text-[var(--dim)]">
        Ketuk tombol Ubah pada metode untuk mengisi nomor rekening / nomor
        e-wallet / instruksi QRIS — detail ini yang dilihat pelanggan saat
        checkout.
      </p>
      {savedMsg && (
        <p
          role="status"
          className="mt-3 rounded-xl bg-[#1faa55] px-4 py-2.5 text-sm font-semibold text-white"
        >
          ✓ {savedMsg}
        </p>
      )}
      {adding && (
        <PaymentForm
          key="new"
          token={token}
          method={null}
          onClose={() => setAdding(false)}
          onSaved={notifySaved}
        />
      )}
      <ul className="mt-3 divide-y divide-[var(--border)] rounded-[var(--radius)] border border-[var(--border)] bg-[var(--surface)]">
        {payments.map((m) => (
          <li key={m.id} className="px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="font-medium">
                  {m.name}
                  {!m.isActive && (
                    <span className="ml-2 rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--dim)]">
                      Nonaktif
                    </span>
                  )}
                </p>
                <p className="price-num truncate text-sm text-[var(--dim)]">
                  {m.accountNumber
                    ? `${m.accountNumber}${m.accountName ? ` a.n. ${m.accountName}` : ""}`
                    : "Nomor/instruksi belum diisi"}
                </p>
                {m.type === "qris" && (
                  <img
                    src={qrisPoster}
                    alt="Poster QRIS promo byvita, Service (NMID ID1026622986267) yang tampil ke pelanggan saat checkout"
                    className="mt-2 w-28 rounded-lg ring-1 ring-[var(--border)]"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingId(editingId === m.id ? null : m.id);
                  setAdding(false);
                }}
                aria-label={`Ubah metode ${m.name}`}
                aria-expanded={editingId === m.id}
                className="rounded-full border border-[var(--border)] px-4 py-1.5 text-sm font-semibold"
              >
                {editingId === m.id ? "Tutup" : "Ubah"}
              </button>
            </div>
            {editingMethod?.id === m.id && (
              <PaymentForm
                key={m.id}
                token={token}
                method={editingMethod}
                onClose={() => setEditingId(null)}
                onSaved={notifySaved}
              />
            )}
          </li>
        ))}
        {payments.length === 0 && (
          <li className="px-4 py-6 text-center text-sm text-[var(--dim)]">
            Belum ada metode pembayaran.
          </li>
        )}
      </ul>
    </div>
  );
}

function PaymentForm({
  token,
  method,
  onClose,
  onSaved,
}: {
  token: string;
  method: Payment | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const refresh = useAdminRefresh();
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, []);
  const [name, setName] = useState(method?.name ?? "");
  const [type, setType] = useState<"qris" | "bank" | "ewallet">(
    (method?.type as "qris" | "bank" | "ewallet") ?? "bank",
  );
  const [accountName, setAccountName] = useState(method?.accountName ?? "");
  const [accountNumber, setAccountNumber] = useState(method?.accountNumber ?? "");
  const [instructions, setInstructions] = useState(method?.instructions ?? "");
  const [isActive, setIsActive] = useState(method?.isActive ?? true);
  const [error, setError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSavePaymentMethod({
        token,
        id: method?.id,
        name: name.trim(),
        type,
        accountName: accountName.trim(),
        accountNumber: accountNumber.trim(),
        instructions: instructions.trim(),
        isActive,
      }),
    onSuccess: () => {
      refresh();
      onSaved(`Metode "${name.trim()}" tersimpan.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan metode."),
  });
  const del = useMutation({
    mutationFn: async () =>
      await api.adminDeletePaymentMethod({ token, methodId: method!.id }),
    onSuccess: () => {
      refresh();
      onSaved(`Metode "${method?.name ?? ""}" dihapus.`);
      onClose();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menghapus metode."),
  });

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5";

  return (
    <form
      ref={formRef}
      className="mt-3 rounded-[var(--radius)] border-2 border-[var(--text)] bg-[var(--surface)] p-4"
      aria-label={method ? `Ubah metode ${method.name}` : "Tambah metode pembayaran"}
      onSubmit={(e) => {
        e.preventDefault();
        setError("");
        if (name.trim().length < 2) return setError("Nama metode minimal 2 karakter.");
        save.mutate();
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pay-name" className="text-sm font-semibold">Nama metode</label>
          <input id="pay-name" {...FIELDS.adminSavePaymentMethod.name} value={name} onChange={(e) => setName(e.target.value)} placeholder="cth. Bank BCA" className={inputCls} />
        </div>
        <div>
          <label htmlFor="pay-type" className="text-sm font-semibold">Jenis</label>
          <select
            id="pay-type"
            value={type}
            onChange={(e) => setType(e.target.value as "qris" | "bank" | "ewallet")}
            className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5"
          >
            <option value="qris">QRIS</option>
            <option value="bank">Transfer Bank</option>
            <option value="ewallet">E-Wallet</option>
          </select>
        </div>
        <div>
          <label htmlFor="pay-number" className="text-sm font-semibold">
            Nomor rekening / e-wallet
          </label>
          <input id="pay-number" {...FIELDS.adminSavePaymentMethod.accountNumber} value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label htmlFor="pay-owner" className="text-sm font-semibold">Atas nama</label>
          <input id="pay-owner" {...FIELDS.adminSavePaymentMethod.accountName} value={accountName} onChange={(e) => setAccountName(e.target.value)} className={inputCls} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="pay-instructions" className="text-sm font-semibold">
            Instruksi pembayaran
          </label>
          <input id="pay-instructions" {...FIELDS.adminSavePaymentMethod.instructions} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="cth. Scan QRIS di kasir / kirim bukti transfer ke WA admin" className={inputCls} />
        </div>
      </div>
      <label className="mt-3 flex min-h-9 cursor-pointer items-center gap-2 text-sm font-medium">
        <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} className="h-5 w-5" />
        Aktif (tampil di checkout)
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-red-600">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={save.isPending}
          className="rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {save.isPending ? "Menyimpan…" : "Simpan Metode"}
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-semibold"
        >
          Batal
        </button>
        {method &&
          (confirmDelete ? (
            <button
              type="button"
              onClick={() => del.mutate()}
              disabled={del.isPending}
              className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-60"
            >
              Yakin hapus metode ini?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="rounded-full px-5 py-2.5 text-sm font-semibold text-red-600"
            >
              Hapus Metode
            </button>
          ))}
      </div>
    </form>
  );
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

function SettingsSection({
  token,
  adminWhatsapp,
  priceSyncNote,
  priceCheckedAt,
  storeOpen,
}: {
  token: string;
  adminWhatsapp: string;
  priceSyncNote: string;
  priceCheckedAt: string;
  storeOpen: boolean;
}) {
  const refresh = useAdminRefresh();
  const [wa, setWa] = useState(adminWhatsapp);
  const [note, setNote] = useState(priceSyncNote);
  const [storeOpenState, setStoreOpenState] = useState(storeOpen);
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [syncMsg, setSyncMsg] = useState("");
  const [recoveryCode, setRecoveryCode] = useState("");

  const save = useMutation({
    mutationFn: async () =>
      await api.adminSaveSettings({
        token,
        adminWhatsapp: wa.trim(),
        priceSyncNote: note.trim(),
        storeOpen: storeOpenState,
      }),
    onSuccess: () => {
      refresh();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal menyimpan pengaturan."),
  });
  const changePw = useMutation({
    mutationFn: async () => await api.changeAdminPassword({ token, newPassword }),
    onSuccess: () => {
      setNewPassword("");
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal mengganti kata sandi."),
  });
  const syncPrices = useMutation({
    mutationFn: async () => await api.refreshPrices({ token }),
    onSuccess: (res) => {
      refresh();
      setSyncMsg(
        `Sinkronisasi selesai: ${res.checkedBrands} brand dicek, ${res.updatedCount} harga asli diperbarui dari web.`,
      );
    },
    onError: (e) =>
      setSyncMsg(
        e instanceof Error
          ? `Sinkronisasi gagal: ${e.message}`
          : "Sinkronisasi gagal. Coba lagi.",
      ),
  });
  const genRecovery = useMutation({
    mutationFn: async () => await api.generateAdminRecoveryCode({ token }),
    onSuccess: (res) => {
      setRecoveryCode(res.recoveryCode);
      refresh();
    },
    onError: (e) => setError(e instanceof Error ? e.message : "Gagal membuat kode pemulihan."),
  });

  const inputCls =
    "mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5";

  return (
    <div className="mt-4 space-y-6">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          const digits = wa.replace(/[^0-9]/g, "");
          if (digits.length < 9) return setError("Nomor WhatsApp admin tidak valid.");
          save.mutate();
        }}
      >
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <span>
            <span className="block text-sm font-bold">
              Toko {storeOpenState ? "Buka" : "Tutup"}
            </span>
            <span className="block text-xs text-[var(--dim)]">
              {storeOpenState
                ? "Pelanggan bisa memesan. Matikan untuk menutup semua outlet sekaligus (mis. libur)."
                : "Semua outlet tampil tutup dan pesanan ditolak sampai toko dibuka lagi."}
            </span>
          </span>
          <input
            type="checkbox"
            checked={storeOpenState}
            onChange={(e) => setStoreOpenState(e.target.checked)}
            className="h-6 w-6 shrink-0"
            aria-label="Toko buka atau tutup"
          />
        </label>
        <div className="mt-4">
          <label htmlFor="set-wa" className="text-sm font-semibold">
            Nomor WhatsApp admin (tujuan pesanan)
          </label>
          <input
            id="set-wa"
            {...FIELDS.adminSaveSettings.adminWhatsapp}
            value={wa}
            onChange={(e) => setWa(e.target.value)}
            inputMode="tel"
            placeholder="cth. 62812xxxxxxx"
            className={inputCls}
          />
          <p className="mt-1 text-xs text-[var(--dim)]">
            Gunakan format kode negara tanpa +, contoh: 628974920111.
            Pesanan pelanggan dikirim ke nomor ini.
          </p>
        </div>
        <div className="mt-4">
          <label htmlFor="set-note" className="text-sm font-semibold">
            Catatan harga asli di katalog
          </label>
          <textarea
            id="set-note"
            {...FIELDS.adminSaveSettings.priceSyncNote}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={3}
            className={inputCls}
          />
          <p className="mt-1 text-xs text-[var(--dim)]">
            Catatan ini menjelaskan ke pelanggan dari mana harga asli (yang
            dicoret) berasal dan kapan terakhir dicek.
          </p>
        </div>
        <button
          type="submit"
          disabled={save.isPending}
          className="mt-4 rounded-full bg-[var(--text)] px-5 py-2.5 text-sm font-bold text-[var(--bg)] disabled:opacity-60"
        >
          {save.isPending ? "Menyimpan…" : saved ? "Tersimpan ✓" : "Simpan Pengaturan"}
        </button>
      </form>

      <div className="border-t border-[var(--border)] pt-5">
        <p className="text-sm font-semibold">Sinkronisasi harga asli dari web</p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          Brand tidak menyediakan API harga publik, jadi tombol ini mengecek
          daftar harga menu yang diterbitkan brand di web saat ini juga dan
          memperbarui harga asli menu yang cocok. Harga jual kamu tidak
          berubah.{" "}
          {priceCheckedAt
            ? `Terakhir disinkronkan: ${new Date(priceCheckedAt).toLocaleString("id-ID", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}.`
            : "Belum pernah disinkronkan dari web (harga awal dari riset Desember 2026)."}
        </p>
        <button
          type="button"
          onClick={() => {
            setSyncMsg("");
            syncPrices.mutate();
          }}
          disabled={syncPrices.isPending}
          className="mt-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-bold disabled:opacity-60"
        >
          {syncPrices.isPending
            ? "Mengecek harga di web…"
            : "Sinkronkan Harga Sekarang"}
        </button>
        {syncMsg && (
          <p role="status" className="mt-2 text-sm font-medium">
            {syncMsg}
          </p>
        )}
      </div>

      <form
        className="border-t border-[var(--border)] pt-5"
        onSubmit={(e) => {
          e.preventDefault();
          setError("");
          if (newPassword.length < 6) {
            setError("Kata sandi baru minimal 6 karakter.");
            return;
          }
          changePw.mutate();
        }}
      >
        <label htmlFor="set-password" className="text-sm font-semibold">
          Ganti kata sandi admin
        </label>
        <div className="mt-1 flex gap-2">
          <input
            id="set-password"
            type="password"
            {...FIELDS.changeAdminPassword.newPassword}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5"
            autoComplete="new-password"
          />
          <button
            type="submit"
            disabled={changePw.isPending}
            className="shrink-0 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-bold disabled:opacity-60"
          >
            Ganti
          </button>
        </div>
      </form>

      <div className="border-t border-[var(--border)] pt-5">
        <p className="text-sm font-semibold">Kode pemulihan admin</p>
        <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
          Kode pemulihan adalah satu-satunya cara masuk kembali kalau kamu
          lupa kata sandi admin (dipakai lewat tautan "Lupa kata sandi?" di
          halaman masuk admin). Membuat kode baru menonaktifkan kode lama,
          dan kode hangus setelah sekali dipakai.
        </p>
        {recoveryCode ? (
          <>
            <p className="price-num mt-2 rounded-xl border-2 border-dashed border-[var(--text)] bg-[var(--bg)] px-4 py-3 text-center text-lg font-extrabold tracking-widest">
              {recoveryCode}
            </p>
            <p className="mt-1 text-xs font-semibold text-red-600">
              Kode ini hanya tampil sekali di sini — catat atau screenshot
              sekarang.
            </p>
          </>
        ) : (
          <button
            type="button"
            onClick={() => genRecovery.mutate()}
            disabled={genRecovery.isPending}
            className="mt-2 rounded-full border border-[var(--border)] px-5 py-2.5 text-sm font-bold disabled:opacity-60"
          >
            {genRecovery.isPending
              ? "Membuat kode…"
              : "Buat Kode Pemulihan Baru"}
          </button>
        )}
      </div>
      {error && <p role="alert" className="text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}
