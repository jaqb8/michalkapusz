// Wstawia do nagłówka Content-Security-Policy hashe skryptów inline z gotowego buildu,
// żeby script-src obywał się bez 'unsafe-inline'.
//
// Użycie (po `astro build`): node ../../scripts/csp.mjs dist
//
// W public/_headers w miejscu hashy wpisz znacznik 'inline-script-hashes', np.
//   Content-Security-Policy: default-src 'self'; script-src 'self' 'inline-script-hashes'; ...
// Skrypt liczy SHA-256 każdego wykonywalnego <script> bez src we wszystkich plikach HTML
// i podmienia znacznik w dist/_headers. Przerywa build, gdy znajdzie atrybut on…= albo
// link javascript:, bo CSP i tak by je zablokował.
import { createHash } from "node:crypto";
import { readFile, readdir, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";

const PLACEHOLDER = "'inline-script-hashes'";
// Bloki danych (JSON-LD itp.) nie są wykonywane, więc CSP ich nie dotyczy.
const EXECUTABLE_TYPES = new Set(["", "module", "text/javascript", "application/javascript"]);

const dist = process.argv[2];
if (!dist) {
  console.error("Użycie: node scripts/csp.mjs <katalog dist>");
  process.exit(1);
}

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

const hashes = new Set();
const problems = [];

for await (const file of htmlFiles(dist)) {
  const html = await readFile(file, "utf8");
  for (const [, attrs, body] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (/\ssrc\s*=/i.test(attrs)) continue;
    const type = (attrs.match(/\stype\s*=\s*["']?([^"'\s>]+)/i)?.[1] ?? "").toLowerCase();
    if (!EXECUTABLE_TYPES.has(type)) continue;
    // Przeglądarka hashuje dokładną treść elementu (UTF-8), bez dekodowania encji.
    hashes.add(`'sha256-${createHash("sha256").update(body, "utf8").digest("base64")}'`);
  }
  const rel = relative(dist, file);
  for (const [attr] of html.matchAll(/<[a-z][^>]*?\son[a-z]+\s*=/gi)) problems.push(`${rel}: ${attr.slice(0, 80)}`);
  for (const [attr] of html.matchAll(/href\s*=\s*["']\s*javascript:/gi)) problems.push(`${rel}: ${attr}`);
}

if (problems.length) {
  console.error("[csp] Kod inline, którego CSP nie przepuści (przenieś go do <script>):");
  for (const p of problems) console.error(`  ${p}`);
  process.exit(1);
}

const headersPath = join(dist, "_headers");
const headers = await readFile(headersPath, "utf8");
if (!headers.includes(PLACEHOLDER)) {
  console.error(`[csp] Brak znacznika ${PLACEHOLDER} w ${headersPath}.`);
  process.exit(1);
}
const sources = [...hashes].sort().join(" ");
await writeFile(headersPath, headers.replaceAll(PLACEHOLDER, sources));
console.log(`[csp] ${hashes.size} hashy skryptów inline w ${relative(process.cwd(), headersPath)}.`);
