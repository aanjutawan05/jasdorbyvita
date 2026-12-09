// server.mjs — Standalone adapter for "Jasdor by Vita" (katalog-orderan)
// on Hostinger (Node.js 20, hPanel Node app).
//
// What this file does:
//   * Replaces the Muse daemon layer that used to surround the built bundles:
//     - HTTP server (static client/dist + POST /actions + GET /blobs/:token)
//     - ctx.db      -> libsql SQLite file + Drizzle (schema lives inside the
//                      actions bundle; this adapter only supplies the driver)
//     - ctx.blobs   -> filesystem blob store (index.sqlite + sha256-sharded
//                      objects), same layout the daemon used
//     - ctx.invalidateQueries -> no-op (client refetches on focus/actions)
//     - ctx.tool / ctx.inference -> stubs that throw a clear error. Only the
//                      `refreshPrices` action uses them (live price sync via
//                      web search + inference); it catches failures per
//                      brand, so on this server it honestly reports
//                      checkedBrands 0 / updatedCount 0 instead of crashing.
//   * Applies Drizzle migrations from ./drizzle in order on a fresh DB and
//     records them in _migrations_applied (idempotent on restart).
//   * Starts with an EMPTY database + empty blob store. The client seeds the
//     catalog automatically on first open (api.seedCatalog, idempotent),
//     downloading the official menu photos into the blob store.
//
// What this file does NOT do:
//   * It never reads, prints, or logs any password, token, or secret.
//   * It does not rebuild or modify client/dist or server/dist.
//   * It does not serve anything except this site (no proxy, no extra API).
//
// Admin auth: the actions themselves validate the DB-stored admin token
// (setupAdmin creates the first admin on first visit to the Admin page;
// loginAdmin checks it). No ADMIN_TOKEN env var is needed for this app.
//
// Required env (see .env.example):
//   PORT (set by hPanel), STORAGE_DIR
// Optional: NODE_ENV

import { createHash, randomUUID } from "node:crypto";
import { createReadStream, existsSync } from "node:fs";
import {
  mkdir,
  readFile,
  readdir,
  rm,
  stat,
  writeFile,
} from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIST = path.join(ROOT, "client", "dist");
const SERVER_DIST = path.join(ROOT, "server", "dist");
const DRIZZLE_DIR = path.join(ROOT, "drizzle");

// ---------------------------------------------------------------------------
// Config (no secret values are ever logged)
// ---------------------------------------------------------------------------

const PORT = Number(process.env.PORT || 3000);
// Preview pull request Hostinger (domain *.hostingersite.com) mewarisi env
// situs utama, termasuk STORAGE_DIR, sehingga tanpa ini preview menulis ke
// database live. Bila folder aplikasi berada di domain *.hostingersite.com,
// data disimpan di subfolder previews/<domain> yang terpisah.
const PREVIEW_DOMAIN = /\/domains\/([^/]+\.hostingersite\.com)(\/|$)/.exec(ROOT)?.[1] ?? null;
const BASE_STORAGE_DIR = path.resolve(
  process.env.STORAGE_DIR || path.join(ROOT, "data"),
);
const STORAGE_DIR = PREVIEW_DOMAIN
  ? path.join(BASE_STORAGE_DIR, "previews", PREVIEW_DOMAIN)
  : BASE_STORAGE_DIR;
const DB_PATH = path.join(STORAGE_DIR, "app.db");
const BLOBS_DIR = path.join(STORAGE_DIR, "blobs");
const BLOB_INDEX_PATH = path.join(BLOBS_DIR, "index.sqlite");
const NODE_ENV = process.env.NODE_ENV || "development";

function log(...args) {
  console.log(`[jasdor] ${new Date().toISOString()}`, ...args);
}

// ---------------------------------------------------------------------------
// Imports that need the env above (dynamic, after config)
// ---------------------------------------------------------------------------

const { createClient } = await import("@libsql/client");
const { drizzle } = await import("drizzle-orm/libsql");
const { Actions } = await import(path.join(SERVER_DIST, "actions.js"));

if (!Actions || typeof Actions !== "object") {
  throw new Error("server/dist/actions.js did not export Actions");
}
const ACTION_NAMES = Object.keys(Actions);
log(`loaded ${ACTION_NAMES.length} actions from server/dist/actions.js`);

// ---------------------------------------------------------------------------
// SQLite (app.db) + Drizzle + migrations
// ---------------------------------------------------------------------------

await mkdir(STORAGE_DIR, { recursive: true });
const dbClient = createClient({ url: `file:${DB_PATH}` });
await dbClient.execute("PRAGMA journal_mode=WAL");
await dbClient.execute("PRAGMA busy_timeout = 5000");
await dbClient.execute("PRAGMA foreign_keys = ON");
const db = drizzle(dbClient);

async function tableExists(name) {
  const r = await dbClient.execute({
    sql: "SELECT name FROM sqlite_master WHERE type='table' AND name=?",
    args: [name],
  });
  return r.rows.length > 0;
}

async function runMigrationFile(file) {
  const sql = await readFile(path.join(DRIZZLE_DIR, file), "utf8");
  const cleaned = sql
    .split("\n")
    .filter((l) => !l.trimStart().startsWith("-->"))
    .join("\n");
  // libsql executeMultiple runs a multi-statement script.
  if (typeof dbClient.executeMultiple === "function") {
    await dbClient.executeMultiple(cleaned);
  } else {
    for (const stmt of cleaned.split(";")) {
      if (stmt.trim()) await dbClient.execute(stmt);
    }
  }
  await dbClient.execute({
    sql: "INSERT INTO _migrations_applied(name, applied_at_ms) VALUES(?, ?)",
    args: [file, Date.now()],
  });
  log(`migration applied: ${file}`);
}

const REQUIRED_TABLES = [
  "brands",
  "menu_items",
  "outlets",
  "item_variants",
  "bundles",
  "bundle_items",
  "customers",
  "sessions",
  "payment_methods",
  "orders",
  "order_items",
  "settings",
  "item_outlet_prices",
  "item_city_prices",
];

async function migrateIfNeeded() {
  await dbClient.execute(
    "CREATE TABLE IF NOT EXISTS _migrations_applied (name TEXT PRIMARY KEY, applied_at_ms INTEGER)",
  );
  const applied = new Set(
    (
      await dbClient.execute({
        sql: "SELECT name FROM _migrations_applied",
        args: [],
      })
    ).rows.map((r) => r.name),
  );
  const files = (await readdir(DRIZZLE_DIR))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  for (const f of files) {
    if (!applied.has(f)) await runMigrationFile(f);
  }
  for (const t of REQUIRED_TABLES) {
    if (!(await tableExists(t)))
      throw new Error(`migration incomplete: table ${t} missing`);
  }
  log("migrations: schema OK");
}

await migrateIfNeeded();

// ---------------------------------------------------------------------------
// Blob store (filesystem, same layout as the Muse daemon)
//   index:  blobs/index.sqlite  (table `blobs`)
//   object: blobs/objects/<sha256(key)[0:2]>/<sha256(key)>
//   URL:    ./blobs/<base64url(key)>   (reversible token, same as daemon)
// ---------------------------------------------------------------------------

await mkdir(path.join(BLOBS_DIR, "objects"), { recursive: true });
const blobClient = createClient({ url: `file:${BLOB_INDEX_PATH}` });
await blobClient.execute("PRAGMA journal_mode=WAL");
await blobClient.execute("PRAGMA busy_timeout = 5000");
await blobClient.execute(
  `CREATE TABLE IF NOT EXISTS blobs (
     key TEXT PRIMARY KEY,
     content_type TEXT,
     size_bytes INTEGER,
     etag TEXT,
     visibility TEXT,
     created_at_ms INTEGER,
     updated_at_ms INTEGER,
     object_id TEXT
   )`,
);

function sha256Hex(s) {
  return createHash("sha256").update(s).digest("hex");
}
function objectPathFor(key) {
  const h = sha256Hex(key);
  return path.join(BLOBS_DIR, "objects", h.slice(0, 2), h);
}
function encodeBlobToken(key) {
  return Buffer.from(key, "utf8").toString("base64url");
}
function decodeBlobToken(token) {
  return Buffer.from(token, "base64url").toString("utf8");
}
function toBuffer(data) {
  if (Buffer.isBuffer(data)) return data;
  if (typeof data === "string") return Buffer.from(data, "utf8");
  if (data instanceof Uint8Array) return Buffer.from(data);
  if (data instanceof ArrayBuffer) return Buffer.from(data);
  return Buffer.from(String(data));
}

const blobs = {
  async put(key, data, opts = {}) {
    const buf = toBuffer(data);
    const objPath = objectPathFor(key);
    await mkdir(path.dirname(objPath), { recursive: true });
    await writeFile(objPath, buf);
    const now = Date.now();
    const etag = createHash("sha256").update(buf).digest("hex");
    await blobClient.execute({
      sql: `INSERT INTO blobs(key, content_type, size_bytes, etag, visibility,
              created_at_ms, updated_at_ms, object_id)
            VALUES(?, ?, ?, ?, 'public', ?, ?, ?)
            ON CONFLICT(key) DO UPDATE SET
              content_type=excluded.content_type,
              size_bytes=excluded.size_bytes,
              etag=excluded.etag,
              updated_at_ms=excluded.updated_at_ms,
              object_id=excluded.object_id`,
      args: [
        key,
        opts.contentType || "application/octet-stream",
        buf.length,
        etag,
        now,
        now,
        sha256Hex(key),
      ],
    });
  },

  async get(key) {
    const head = await this.head(key);
    if (!head) return null;
    return readFile(objectPathFor(key));
  },

  getUrl(key) {
    return `./blobs/${encodeBlobToken(key)}`;
  },

  async head(key) {
    const r = await blobClient.execute({
      sql: "SELECT key, content_type, size_bytes, etag FROM blobs WHERE key=?",
      args: [key],
    });
    const row = r.rows[0];
    if (!row) return null;
    return {
      key: row.key,
      contentType: row.content_type,
      size: row.size_bytes,
      etag: row.etag,
    };
  },

  async delete(key) {
    await rm(objectPathFor(key), { force: true }).catch(() => {});
    await blobClient.execute({
      sql: "DELETE FROM blobs WHERE key=?",
      args: [key],
    });
  },

  async list(prefix = "") {
    const r = await blobClient.execute({
      sql: "SELECT key FROM blobs WHERE key LIKE ? ORDER BY key",
      args: [`${prefix}%`],
    });
    return r.rows.map((row) => row.key);
  },
};

// ---------------------------------------------------------------------------
// ctx per request (only what the app actually uses)
// ---------------------------------------------------------------------------

function unavailableTool(name) {
  return async () => {
    throw new Error(
      `${name} tidak tersedia di server mandiri ini (hanya tersedia di dalam Muse).`,
    );
  };
}

function makeCtx(req) {
  return {
    slug: "katalog-orderan",
    invocationId: randomUUID(),
    spaceDir: ROOT,
    db: () => db,
    blobs,
    invalidateQueries: () => {},
    tool: {
      web_search: unavailableTool("web_search"),
    },
    inference: {
      complete: unavailableTool("inference.complete"),
    },
  };
}

// ---------------------------------------------------------------------------
// HTTP helpers
// ---------------------------------------------------------------------------

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
};

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store",
  });
  res.end(body);
}

function sendError(res, status, message, code) {
  sendJson(res, status, { error: { message, code: code || "error", status } });
}

function readBody(req, maxBytes = 20 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (c) => {
      size += c.length;
      if (size > maxBytes) {
        reject(new Error("Body permintaan terlalu besar."));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

async function serveStatic(req, res, pathname) {
  // SPA: unknown non-API paths fall back to index.html.
  let file = path.join(CLIENT_DIST, decodeURIComponent(pathname));
  if (!file.startsWith(CLIENT_DIST))
    return sendError(res, 403, "Forbidden", "forbidden");
  try {
    const st = await stat(file);
    if (st.isDirectory()) file = path.join(file, "index.html");
  } catch {
    file = path.join(CLIENT_DIST, "index.html");
  }
  try {
    const data = await readFile(file);
    const ext = path.extname(file).toLowerCase();
    const headers = {
      "content-type": MIME[ext] || "application/octet-stream",
      "content-length": data.length,
    };
    if (file.includes(`${path.sep}assets${path.sep}`)) {
      headers["cache-control"] = "public, max-age=31536000, immutable";
    } else if (ext === ".html") {
      headers["cache-control"] = "no-cache";
    }
    res.writeHead(200, headers);
    res.end(data);
  } catch {
    sendError(res, 404, "Tidak ditemukan.", "not_found");
  }
}

async function serveBlob(req, res, token) {
  let key;
  try {
    key = decodeBlobToken(token);
  } catch {
    return sendError(res, 404, "Blob tidak ditemukan.", "not_found");
  }
  // Keys are server-generated relative POSIX paths; reject anything odd.
  if (!key || key.includes("..") || key.startsWith("/") || key.includes("\\")) {
    return sendError(res, 404, "Blob tidak ditemukan.", "not_found");
  }
  const head = await blobs.head(key).catch(() => null);
  if (!head) return sendError(res, 404, "Blob tidak ditemukan.", "not_found");
  const objPath = objectPathFor(key);
  let size;
  try {
    size = (await stat(objPath)).size;
  } catch {
    return sendError(res, 404, "Blob tidak ditemukan.", "not_found");
  }
  const headers = {
    "content-type": head.contentType || "application/octet-stream",
    "content-security-policy": "sandbox",
    "x-content-type-options": "nosniff",
    "accept-ranges": "bytes",
    "cache-control": "public, max-age=31536000",
  };
  const range = req.headers.range;
  if (range) {
    const m = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (m) {
      const start = m[1] ? Number(m[1]) : 0;
      const end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1;
      if (start < size && end >= start) {
        headers["content-range"] = `bytes ${start}-${end}/${size}`;
        headers["content-length"] = end - start + 1;
        res.writeHead(206, headers);
        createReadStream(objPath, { start, end }).pipe(res);
        return;
      }
    }
    res.writeHead(416, { "content-range": `bytes */${size}` });
    res.end();
    return;
  }
  headers["content-length"] = size;
  res.writeHead(200, headers);
  createReadStream(objPath).pipe(res);
}

async function handleActions(req, res) {
  let body;
  try {
    body = JSON.parse(await readBody(req));
  } catch {
    return sendError(res, 400, "Body JSON tidak valid.", "bad_request");
  }
  const { action, args } = body || {};
  if (typeof action !== "string" || !action) {
    return sendError(res, 400, "Field 'action' wajib diisi.", "bad_request");
  }
  const def = Actions[action];
  if (!def || def.__brand !== "@hatch/space-sdk/action/v1") {
    return sendError(res, 404, `Action tidak dikenal: ${action}`, "not_found");
  }
  // Validate request args with the action's own zod schema.
  const parsedArgs = def.request.safeParse(args ?? {});
  if (!parsedArgs.success) {
    return sendError(
      res,
      400,
      `Argumen tidak valid: ${parsedArgs.error.message}`,
      "bad_request",
    );
  }
  try {
    const ctx = makeCtx(req);
    const result = await def.handler(ctx, parsedArgs.data);
    const parsedRes = def.response.safeParse(result);
    if (!parsedRes.success) {
      log(`WARNING: response schema mismatch for ${action}: ${parsedRes.error.message}`);
      return sendError(res, 500, "Respons server tidak valid.", "internal");
    }
    sendJson(res, 200, { data: parsedRes.data });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Terjadi kesalahan di server.";
    log(`action ${action} failed: ${message}`);
    sendError(res, 500, message, "internal");
  }
}

// ---------------------------------------------------------------------------
// Server
// ---------------------------------------------------------------------------

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(
      req.url || "/",
      `http://${req.headers.host || "localhost"}`,
    );
    const pathname = url.pathname;
    if (pathname === "/healthz") {
      return sendJson(res, 200, {
        ok: true,
        actions: ACTION_NAMES.length,
        node: process.version,
        env: NODE_ENV,
        storageDir: STORAGE_DIR,
        preview: PREVIEW_DOMAIN !== null,
      });
    }
    if (pathname === "/actions" || pathname === "./actions") {
      if (req.method !== "POST")
        return sendError(res, 405, "Gunakan POST /actions.", "method_not_allowed");
      return await handleActions(req, res);
    }
    if (pathname.startsWith("/blobs/")) {
      if (req.method !== "GET" && req.method !== "HEAD") {
        return sendError(res, 405, "Gunakan GET /blobs/:token.", "method_not_allowed");
      }
      return await serveBlob(req, res, pathname.slice("/blobs/".length));
    }
    if (req.method === "GET" || req.method === "HEAD") {
      return await serveStatic(req, res, pathname);
    }
    return sendError(res, 405, "Metode tidak diizinkan.", "method_not_allowed");
  } catch (e) {
    log("request error:", e instanceof Error ? e.message : e);
    if (!res.headersSent)
      sendError(res, 500, "Terjadi kesalahan di server.", "internal");
  }
});

server.listen(PORT, "0.0.0.0", () => {
  log(`Jasdor by Vita listening on 0.0.0.0:${PORT} (NODE_ENV=${NODE_ENV})`);
  log(`storage: ${STORAGE_DIR} | db: ${DB_PATH}`);
  log("ready");
});
