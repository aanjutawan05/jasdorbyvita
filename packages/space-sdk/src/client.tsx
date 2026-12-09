// Client side: typed action client, shared QueryClient, small helpers.
import { MutationCache, QueryClient } from "@tanstack/react-query";
import type { z } from "zod";
import "./styles.css";

type AnyAction = { request: z.ZodType; response: z.ZodType };
type ArgsOf<A extends AnyAction> = z.input<A["request"]>;

export type ActionClient<M extends Record<string, AnyAction>> = {
  [K in keyof M]: {} extends ArgsOf<M[K]>
    ? (args?: ArgsOf<M[K]>) => Promise<z.output<M[K]["response"]>>
    : (args: ArgsOf<M[K]>) => Promise<z.output<M[K]["response"]>>;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFn = (...args: any[]) => Promise<unknown>;
export type ApiRequest<C, K extends keyof C> = C[K] extends AnyFn ? NonNullable<Parameters<C[K]>[0]> : never;
export type ApiResponse<C, K extends keyof C> = C[K] extends AnyFn ? Awaited<ReturnType<C[K]>> : never;

export class SpaceActionError extends Error {
  status: number;
  code: string;
  constructor(message: string, status: number, code = "error") {
    super(message);
    this.name = "SpaceActionError";
    this.status = status;
    this.code = code;
  }
}

function endpointUrl(): string {
  const href = globalThis.location?.href;
  if (typeof href !== "string" || href.length === 0) return "./actions";
  const u = new URL(href);
  u.hash = "";
  u.search = "";
  return new URL("./actions", u).toString();
}

function newCallId(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") return globalThis.crypto.randomUUID();
  return `action-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function createActionClient<M extends Record<string, AnyAction>>(
  opts: { endpoint?: string; fetch?: typeof fetch } = {},
): ActionClient<M> {
  const doFetch = opts.fetch ?? globalThis.fetch.bind(globalThis);
  return new Proxy({} as ActionClient<M>, {
    get(_t, name) {
      if (typeof name !== "string" || name === "then" || name === "catch" || name === "finally") return undefined;
      return async (args?: unknown) => {
        const id = newCallId();
        let res: Response;
        try {
          res = await doFetch(opts.endpoint ?? endpointUrl(), {
            method: "POST",
            headers: { "content-type": "application/json", "x-request-id": id },
            body: JSON.stringify({ action: name, args: args ?? {}, actionCallId: id }),
          });
        } catch {
          throw new SpaceActionError("Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.", 0, "network");
        }
        const text = await res.text();
        let body: unknown = text;
        try {
          body = text ? JSON.parse(text) : "";
        } catch {
          /* bukan JSON */
        }
        const err = (body as { error?: { message?: string; code?: string } } | null)?.error;
        if (!res.ok || err) {
          const message =
            (typeof err === "object" && err?.message) ||
            (typeof err === "string" ? err : "") ||
            `Permintaan gagal (${res.status}).`;
          throw new SpaceActionError(message, res.status, (typeof err === "object" && err?.code) || "error");
        }
        return (body as { data: unknown }).data;
      };
    },
  });
}

// ---- failure notice (toast di bawah layar) --------------------------------

type NoticeFn = (error: unknown, fallback: string) => string | null | undefined;
let noticeFn: NoticeFn | null = null;
let noticeTimer: ReturnType<typeof setTimeout> | undefined;

export function setFailureNoticeText(fn: NoticeFn): void {
  noticeFn = fn;
}

function fallbackText(error: unknown): string {
  if (error instanceof SpaceActionError && error.message) return error.message;
  return "Terjadi kendala. Coba lagi.";
}

export function showFailureNotice(error: unknown): void {
  if (typeof document === "undefined" || document.body === null) return;
  const fallback = fallbackText(error);
  let text: string | null | undefined;
  try {
    text = noticeFn?.(error, fallback);
  } catch {
    text = undefined;
  }
  if (text === null || text === "") return;
  let el = document.getElementById("space-failure-notice");
  if (el === null) {
    el = document.createElement("div");
    el.id = "space-failure-notice";
    el.setAttribute("role", "alert");
    Object.assign(el.style, {
      position: "fixed",
      left: "16px",
      right: "16px",
      bottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
      width: "fit-content",
      maxWidth: "480px",
      marginInline: "auto",
      pointerEvents: "none",
      padding: "12px 16px",
      borderRadius: "12px",
      background: "var(--text, #1c1c1e)",
      color: "var(--bg, #ffffff)",
      font: "500 15px/1.4 system-ui, -apple-system, sans-serif",
      whiteSpace: "pre-line",
      boxShadow: "0 6px 24px rgba(0, 0, 0, 0.2)",
      zIndex: "2147483647",
    });
    document.body.appendChild(el);
  }
  el.textContent = text ?? fallback;
  el.hidden = false;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => {
    if (el) el.hidden = true;
  }, 6000);
}

// ---- shared QueryClient ----------------------------------------------------

const NO_RETRY = new Set([0, 400, 401, 403, 404, 409, 413, 415, 422, 500]);

export const spaceQueryClient: QueryClient = new QueryClient({
  mutationCache: new MutationCache({
    onSuccess: (_d, _v, _c, mutation) => {
      if (mutation.meta?.skipAutoInvalidate === true) return;
      if (mutation.options.onSuccess === undefined && mutation.options.onSettled === undefined) {
        void spaceQueryClient.invalidateQueries();
      }
    },
    onError: (error, _v, _c, mutation) => {
      if (mutation.options.onError === undefined && mutation.options.onSettled === undefined) {
        showFailureNotice(error);
      }
    },
  }),
  defaultOptions: {
    queries: {
      retry: (count, error) =>
        !(error instanceof SpaceActionError && NO_RETRY.has(error.status)) && count < 2,
      staleTime: 30_000,
      refetchOnWindowFocus: false,
    },
  },
});

// ---- helpers ---------------------------------------------------------------

export async function fileToBase64(file: Blob): Promise<{ dataBase64: string; mimeType: string }> {
  const buf = new Uint8Array(await file.arrayBuffer());
  let bin = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < buf.length; i += CHUNK) {
    bin += String.fromCharCode(...buf.subarray(i, i + CHUNK));
  }
  return { dataBase64: btoa(bin), mimeType: file.type || "application/octet-stream" };
}

export function SafeAreaTopScrim({ backgroundColor }: { backgroundColor: string }) {
  const inset = "var(--twsa-safe-area-inset-top, env(safe-area-inset-top, 0px))";
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        height: `calc(${inset} + min(2rem, ${inset}))`,
        background: backgroundColor,
        WebkitMaskImage: "linear-gradient(to bottom, #000 0%, #000 50%, transparent 100%)",
        maskImage: "linear-gradient(to bottom, #000 0%, #000 50%, transparent 100%)",
        pointerEvents: "none",
        zIndex: 40,
      }}
    />
  );
}
