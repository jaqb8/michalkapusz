// @ts-check
/**
 * Zdjęcia wpisów bloga leżą w public/ strony trenera (apps/kapusz-tenis/public). Akademia ich nie kopiuje do repo:
 * w dev serwuje je prosto stamtąd, a przy buildzie kopiuje do dist/. Brane są tylko pliki, do których odwołują się
 * wpisy (np. "/kapusz-cup/kapusz-cup-01.jpeg"), plus kilka plików używanych przez komponenty bloga.
 */
import { copyFile, mkdir, readFile, readdir, stat } from "node:fs/promises";
import { createReadStream } from "node:fs";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";

const TENIS = fileURLToPath(new URL("../../kapusz-tenis/", import.meta.url));
const POSTS = join(TENIS, "src/content/blog");
const PUBLIC = join(TENIS, "public");
// Pliki spoza treści wpisów: ikona kart z wynikami Advantage (ArticleLink) i grafiki do Story.
const EXTRA_ASSETS = ["/advantage-favicon.svg", "/brand-mark.webp", "/og-logo-v2.jpg"];
const ASSET_PATH = /["'(](\/[\w\-./]+\.(?:webp|jpe?g|png|svg|gif|avif))["')]/gi;
/** @type {Record<string, string>} */
const TYPES = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

/** Ścieżki (od "/") plików z public/ strony trenera, których używają wpisy. */
async function collectAssets() {
  const paths = new Set(EXTRA_ASSETS);
  for (const file of await readdir(POSTS)) {
    if (!file.endsWith(".mdx")) continue;
    const source = await readFile(join(POSTS, file), "utf8");
    for (const [, path] of source.matchAll(ASSET_PATH)) paths.add(path);
  }
  const existing = [];
  for (const path of paths) {
    const isFile = await stat(join(PUBLIC, path)).then((s) => s.isFile(), () => false);
    if (isFile) existing.push(path);
  }
  return existing;
}

/** @returns {import("astro").AstroIntegration} */
export default function blogAssets() {
  return {
    name: "kapusz:blog-assets",
    hooks: {
      "astro:server:setup": ({ server }) => {
        server.middlewares.use(async (req, res, next) => {
          const path = decodeURIComponent((req.url ?? "").split("?")[0]);
          if (!(await collectAssets()).includes(path)) return next();
          res.setHeader("Content-Type", TYPES[extname(path).toLowerCase()] ?? "application/octet-stream");
          createReadStream(join(PUBLIC, path)).pipe(res);
        });
      },
      "astro:build:done": async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const assets = await collectAssets();
        for (const path of assets) {
          await mkdir(dirname(join(out, path)), { recursive: true });
          await copyFile(join(PUBLIC, path), join(out, path));
        }
        logger.info(`Skopiowano ${assets.length} zdjęć bloga z apps/kapusz-tenis/public.`);
      },
    },
  };
}
