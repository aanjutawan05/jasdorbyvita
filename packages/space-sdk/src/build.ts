// buildClient(): bundles client/index.html -> client/dist with Bun + Tailwind.
import path from "node:path";
import { rm } from "node:fs/promises";
import tailwind from "bun-plugin-tailwind";

export async function buildClient(opts: { root?: string } = {}): Promise<void> {
  const clientDir = opts.root ?? path.resolve(import.meta.dir, "../../../client");
  const outdir = path.join(clientDir, "dist");
  await rm(outdir, { recursive: true, force: true });
  const result = await Bun.build({
    entrypoints: [path.join(clientDir, "index.html")],
    outdir,
    minify: true,
    target: "browser",
    publicPath: "./",
    naming: { asset: "assets/[name]-[hash].[ext]", chunk: "assets/[name]-[hash].[ext]", entry: "[name].[ext]" },
    define: { "process.env.NODE_ENV": JSON.stringify("production") },
    plugins: [tailwind],
  });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    throw new Error("Build client gagal.");
  }
  console.log(`client/dist: ${result.outputs.length} file`);
}
