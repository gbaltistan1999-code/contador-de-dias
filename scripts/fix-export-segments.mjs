/**
 * Corrige os arquivos de prefetch de segmentos gerados pelo `next build` no Windows.
 *
 * O Next.js nomeia esses arquivos substituindo "/" por "." (ex.: `__next.sobre.__PAGE__.txt`),
 * mas no Windows o caminho usa "\" e o resultado vira uma pasta (`__next.sobre/__PAGE__.txt`).
 * O navegador pede o nome com pontos e recebe 404. Este script achata essas pastas.
 * Em Linux/macOS (Vercel, Cloudflare Pages, Netlify) não há nada para corrigir e ele não faz nada.
 */
import { promises as fs } from "node:fs";
import path from "node:path";

const OUT = path.resolve(process.argv[2] ?? "out");

async function listFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((e) => (e.isDirectory() ? listFiles(path.join(dir, e.name)) : [path.join(dir, e.name)])),
  );
  return files.flat();
}

async function walk(dir) {
  let fixed = 0;
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      for (const file of await listFiles(full)) {
        const rel = path.relative(full, file).split(path.sep).join(".");
        await fs.rename(file, path.join(dir, `${entry.name}.${rel}`));
        fixed++;
      }
      await fs.rm(full, { recursive: true, force: true });
    } else {
      fixed += await walk(full);
    }
  }
  return fixed;
}

try {
  const fixed = await walk(OUT);
  if (fixed) console.log(`fix-export-segments: ${fixed} arquivo(s) de prefetch corrigido(s) em ${OUT}`);
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}
