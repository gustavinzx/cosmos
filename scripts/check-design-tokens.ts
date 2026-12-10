/**
 * Verificação automática de tokens do Design 3.0 ("Embarque").
 *
 * Reprova (exit code 1) qualquer arquivo em `app/` ou `components/` que contenha:
 * 1. Cores hexadecimais hardcoded (`#RGB`, `#RRGGBB`, `#RRGGBBAA`) fora de `lib/design/tokens.ts`;
 * 2. Famílias tipográficas legadas/fora dos tokens (`Playfair_Display`, `Geist`, `IBM_Plex`, `Georgia`, `font-serif`).
 *
 * Uso:
 *   npm run check:tokens
 *
 * Exceções técnicas restritas:
 * - `app/globals.css`: definição das variáveis CSS derivadas dos tokens;
 * - `app/opengraph-image.tsx`: renderizador Satori (ImageResponse) que não lê variáveis CSS;
 * - Cenas/shaders 3D puramente WebGL (`*Scene.tsx`, `SpaceCharacters.tsx`, `LiveSunCanvas.tsx`),
 *   que consomem cores de materiais/luzes 3D em GPU (também sinalizadas em relatório informativo).
 */

import fs from "node:fs";
import path from "node:path";

interface TokenViolation {
  file: string;
  line: number;
  kind: "hex-color" | "disallowed-font";
  match: string;
  snippet: string;
}

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "components"] as const;

const ALLOWED_CSS_OR_OG = new Set([
  "app/globals.css",
  "app/opengraph-image.tsx",
]);

/** Rota apenas de desenvolvimento (404 em produção) para o specimen comparativo de fontes (Estágio H1). */
const ALLOWED_DEV_SPECIMEN_FONTS = new Set(["app/design/page.tsx"]);

/** Arquivos puramente 3D/WebGL (materiais e luzes de cena; ainda reportados como aviso para migração gradual). */
const WEBGL_SCENE_PATTERN =
  /(?:Scene\.tsx|SpaceCharacters\.tsx|LiveSunCanvas\.tsx)$/;

const HEX_COLOR_RE = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
const DISALLOWED_FONT_RE =
  /\b(?:Playfair_Display|Playfair Display|Geist|IBM_Plex_Sans|IBM_Plex_Mono|font-serif|Georgia)\b/g;

function walkFiles(relDir: string): string[] {
  const absDir = path.join(ROOT, relDir);
  if (!fs.existsSync(absDir)) return [];

  const results: string[] = [];
  for (const entry of fs.readdirSync(absDir, { withFileTypes: true })) {
    const relPath = path.join(relDir, entry.name).replace(/\\/g, "/");
    if (entry.isDirectory()) {
      results.push(...walkFiles(relPath));
    } else if (/\.(ts|tsx|css)$/.test(entry.name)) {
      results.push(relPath);
    }
  }
  return results;
}

function stripCommentLines(line: string): string {
  const trimmed = line.trim();
  if (
    trimmed.startsWith("//") ||
    trimmed.startsWith("/*") ||
    trimmed.startsWith("*")
  ) {
    return "";
  }
  return line;
}

const violations: TokenViolation[] = [];
const webglWarnings: TokenViolation[] = [];

for (const dir of SCAN_DIRS) {
  for (const relFile of walkFiles(dir)) {
    const lines = fs
      .readFileSync(path.join(ROOT, relFile), "utf8")
      .split(/\r?\n/);

    const isAllowedSpecial = ALLOWED_CSS_OR_OG.has(relFile);
    const isWebglScene = WEBGL_SCENE_PATTERN.test(relFile);

    lines.forEach((rawLine, idx) => {
      const codeLine = stripCommentLines(rawLine);
      if (!codeLine) return;

      // 1. Verificação de cores hexadecimais hardcoded
      if (!isAllowedSpecial) {
        const hexMatches = codeLine.match(HEX_COLOR_RE);
        if (hexMatches) {
          for (const match of hexMatches) {
            const entry: TokenViolation = {
              file: relFile,
              line: idx + 1,
              kind: "hex-color",
              match,
              snippet: rawLine.trim().slice(0, 90),
            };
            if (isWebglScene) {
              webglWarnings.push(entry);
            } else {
              violations.push(entry);
            }
          }
        }
      }

      // 2. Verificação de fontes fora dos tokens Design 3.0
      if (!ALLOWED_DEV_SPECIMEN_FONTS.has(relFile)) {
        const fontMatches = codeLine.match(DISALLOWED_FONT_RE);
        if (fontMatches) {
          for (const match of fontMatches) {
            violations.push({
              file: relFile,
              line: idx + 1,
              kind: "disallowed-font",
              match,
              snippet: rawLine.trim().slice(0, 90),
            });
          }
        }
      }
    });
  }
}

const hexViolations = violations.filter((v) => v.kind === "hex-color");
const fontViolations = violations.filter((v) => v.kind === "disallowed-font");

if (violations.length === 0) {
  console.log(
    "✓ check:tokens: 0 cores hexadecimais hardcoded e 0 fontes fora dos tokens em app/ e components/."
  );
  if (webglWarnings.length > 0) {
    console.log(
      `ℹ ${webglWarnings.length} cores de cena WebGL 3D em arquivos *Scene.tsx (informativo).`
    );
  }
  process.exit(0);
}

const byFile = new Map<string, TokenViolation[]>();
for (const v of violations) {
  const list = byFile.get(v.file) ?? [];
  list.push(v);
  byFile.set(v.file, list);
}

console.error(
  `✗ check:tokens reprovado: ${violations.length} violações em ${byFile.size} arquivos (${hexViolations.length} hex hardcoded, ${fontViolations.length} fontes fora dos tokens).`
);
console.error(
  `  (Informativo: +${webglWarnings.length} cores em cenas/shaders 3D WebGL).`
);
console.error("");

for (const [file, items] of byFile.entries()) {
  console.error(`  ${file} (${items.length}):`);
  for (const item of items.slice(0, 6)) {
    console.error(
      `    L${item.line} [${item.kind}] ${item.match} — ${item.snippet}`
    );
  }
  if (items.length > 6) {
    console.error(`    ... (+${items.length - 6} ocorrências neste arquivo)`);
  }
}

process.exit(1);
