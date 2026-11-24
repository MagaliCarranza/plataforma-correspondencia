#!/usr/bin/env node
/**
 * Wrapper para `shadcn add`. La version actual del CLI ignora
 * `aliases.utils` en components.json y genera `import { cn } from "cn"`
 * (paquete npm). Este script:
 *
 *   1. Ejecuta el CLI de shadcn (version fija) con los argumentos tal cual.
 *   2. Reescribe `from "cn"` -> `from "@/lib/utils"` en todos los
 *      archivos de src/components/ui.
 *   3. Desinstala el paquete `cn` si quedo en package.json.
 *
 * Uso: npm run ui:add -- button input label
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// Version pineada: la misma con la que se generaron los primitivos ya
// presentes en src/components/ui. Al actualizar, probar y confirmar
// que el patron `cn` sigue igual (o eliminar el wrapper si deja de
// ignorar components.json).
const SHADCN_VERSION = "4.23.0";

const __dirname = dirname(fileURLToPath(import.meta.url));
const raiz = join(__dirname, "..");
const uiDir = join(raiz, "src", "components", "ui");

function ejecutar(cmd, argv) {
  const res = spawnSync(cmd, argv, {
    stdio: "inherit",
    shell: true,
    cwd: raiz,
  });
  if (res.status !== 0) process.exit(res.status ?? 1);
}

function corregirImports() {
  let archivos;
  try {
    archivos = readdirSync(uiDir).filter((n) => n.endsWith(".jsx"));
  } catch {
    return;
  }
  for (const nombre of archivos) {
    const ruta = join(uiDir, nombre);
    const original = readFileSync(ruta, "utf8");
    const corregido = original.replace(
      /import \{ cn \} from ["']cn["'];?/g,
      'import { cn } from "@/lib/utils";',
    );
    if (corregido !== original) {
      writeFileSync(ruta, corregido);
      console.log(`[ui:add] cn import corregido en ${nombre}`);
    }
  }
}

const args = process.argv.slice(2);
if (args.length === 0) {
  console.error("Uso: npm run ui:add -- <primitivo> [primitivo...]");
  process.exit(1);
}

ejecutar("npx", ["--yes", `shadcn@${SHADCN_VERSION}`, "add", ...args, "--yes"]);
corregirImports();
ejecutar("npm", ["uninstall", "cn", "--silent"]);
console.log("[ui:add] listo");
