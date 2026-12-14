#!/usr/bin/env node
/**
 * Pipeline oficial de otimização de modelos 3D do Cosmos 4.0 "Nave".
 *
 * Lê modelos `.glb` / `.gltf` colocados em `assets-brutos/`, aplica otimização
 * com glTF-Transform (`meshopt` ou `draco` + texturas WebP `1k/2k`), remove
 * nós/animações inúteis e grava o resultado otimizado em `public/models/`,
 * conferindo o orçamento máximo de tamanho (<= 2048 KB planeta/lua, <= 3072 KB missão).
 *
 * Uso:
 *   npm run assets:optimize
 *   node scripts/otimizar-modelos.mjs --dry-run
 *   node scripts/otimizar-modelos.mjs --max-texture=1024 --draco
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const RAW_DIR = path.join(ROOT, "assets-brutos");
const OUT_DIR = path.join(ROOT, "public", "models");

const args = process.argv.slice(2);
const dryRun = args.includes("--dry-run");
const useDraco = args.includes("--draco");
const texArg = args.find((a) => a.startsWith("--max-texture="));
const maxTexture = texArg ? Number(texArg.split("=")[1]) : 2048;

const PLANET_BUDGET_KB = 2048;
const MISSION_BUDGET_KB = 3072;

if (!fs.existsSync(RAW_DIR)) {
  console.log("ℹ Pasta assets-brutos/ ainda não existe. Criando...");
  fs.mkdirSync(RAW_DIR, { recursive: true });
}

const candidates = fs
  .readdirSync(RAW_DIR)
  .filter((name) => /\.(glb|gltf)$/i.test(name));

if (candidates.length === 0) {
  console.log(
    "ℹ Nenhum arquivo .glb/.gltf encontrado em assets-brutos/.\n" +
      "  Baixe os modelos aprovados listados em docs/ASSETS-3D.md e tente novamente."
  );
  process.exit(0);
}

fs.mkdirSync(OUT_DIR, { recursive: true });

let hasBudgetViolation = false;

for (const file of candidates) {
  const inputPath = path.join(RAW_DIR, file);
  const slug = path
    .basename(file, path.extname(file))
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");
  const outName = `${slug}.glb`;
  const outputPath = path.join(OUT_DIR, outName);

  const isMission = slug.startsWith("missao-") || slug.startsWith("nasa-");
  const budgetKb = isMission ? MISSION_BUDGET_KB : PLANET_BUDGET_KB;
  const rawKb = Math.round(fs.statSync(inputPath).size / 1024);

  const cliArgs = [
    "--yes",
    "@gltf-transform/cli",
    "optimize",
    inputPath,
    outputPath,
    "--compress",
    useDraco ? "draco" : "meshopt",
    "--texture-compress",
    "webp",
    "--texture-size",
    String(Number.isFinite(maxTexture) ? maxTexture : 2048),
  ];

  console.log(`→ ${file} (${rawKb} KB) -> public/models/${outName}`);
  if (dryRun) {
    console.log(`  [dry-run] npx ${cliArgs.join(" ")}`);
    continue;
  }

  const npxCmd = process.platform === "win32" ? "npx.cmd" : "npx";
  execFileSync(npxCmd, cliArgs, { stdio: "inherit" });

  const outKb = Math.round(fs.statSync(outputPath).size / 1024);
  if (outKb > budgetKb) {
    hasBudgetViolation = true;
    console.error(
      `✖ public/models/${outName} ficou com ${outKb} KB (acima do limite de ${budgetKb} KB). ` +
        `Rode novamente com --max-texture=1024 ou simplifique a malha.`
    );
  } else {
    console.log(
      `✓ public/models/${outName}: ${outKb} KB (limite ${budgetKb} KB)`
    );
  }
}

if (hasBudgetViolation) {
  process.exit(1);
}
