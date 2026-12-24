/**
 * Auditoria automática de estilo e voz do Cosmos (Estágio M8).
 *
 * Reprova (exit code 1) qualquer arquivo em `app/` ou `components/` que contenha:
 * 1. Cores hexadecimais hardcoded (`#RGB`, `#RRGGBB`, `#RRGGBBAA`) fora dos tokens
 *    (com as mesmas exceções técnicas de `check-design-tokens.ts`);
 * 2. Fontes legadas ou fora do Design System v5 (`Fredoka` / `Nunito` / `Space Mono`);
 * 3. Clichês genéricos de marketing contrários à voz do computador de bordo.
 *
 * Uso:
 *   npm run audit:style
 */

import fs from "node:fs";
import path from "node:path";

interface AuditViolation {
  file: string;
  line: number;
  kind: "hex-color" | "legacy-font" | "marketing-cliche";
  match: string;
  snippet: string;
}

const ROOT = process.cwd();
const SCAN_DIRS = ["app", "components"] as const;

const ALLOWED_CSS_OR_OG = new Set([
  "app/globals.css",
  "app/opengraph-image.tsx",
]);
const ALLOWED_DEV_SPECIMEN_FONTS = new Set(["app/design/page.tsx"]);
const WEBGL_SCENE_PATTERN =
  /(?:Scene\.tsx|SpaceCharacters\.tsx|LiveSunCanvas\.tsx)$/;

const HEX_COLOR_RE = /#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b/g;
const LEGACY_FONT_RE =
  /\b(?:Playfair_Display|Playfair Display|font-serif|Georgia|Unbounded|DM_Sans|Fredoka|Nunito)\b/g;
const MARKETING_CLICHE_RES = [
  /experiência\s+3d\s+imersiva/i,
  /descubra\s+os\s+mistérios/i,
  /jornada\s+inesquecível/i,
  /experiência\s+única/i,
  /\brevolucionári[oa]\b/i,
  /explore\s+o\s+universo\s+em\s+3d/i,
  /explore\.\s*aprenda\.\s*descubra/i,
  /plataforma\s+revolucionária/i,
] as const;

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

const violations: AuditViolation[] = [];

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

      if (!isAllowedSpecial && !isWebglScene) {
        const hexMatches = codeLine.match(HEX_COLOR_RE);
        if (hexMatches) {
          for (const match of hexMatches) {
            violations.push({
              file: relFile,
              line: idx + 1,
              kind: "hex-color",
              match,
              snippet: rawLine.trim().slice(0, 90),
            });
          }
        }
      }

      if (!ALLOWED_DEV_SPECIMEN_FONTS.has(relFile)) {
        const fontMatches = codeLine.match(LEGACY_FONT_RE);
        if (fontMatches) {
          for (const match of fontMatches) {
            violations.push({
              file: relFile,
              line: idx + 1,
              kind: "legacy-font",
              match,
              snippet: rawLine.trim().slice(0, 90),
            });
          }
        }
      }

      for (const re of MARKETING_CLICHE_RES) {
        const m = codeLine.match(re);
        if (m) {
          violations.push({
            file: relFile,
            line: idx + 1,
            kind: "marketing-cliche",
            match: m[0],
            snippet: rawLine.trim().slice(0, 90),
          });
        }
      }
    });
  }
}

if (violations.length === 0) {
  console.log(
    "✓ audit:style: 0 violações de cor, 0 fontes legadas e 0 clichês de marketing em app/ e components/."
  );
  process.exit(0);
}

console.error(
  `✗ audit:style reprovado: ${violations.length} ocorrência(s) encontrada(s).`
);
for (const v of violations) {
  console.error(
    `  ${v.file}:${v.line} [${v.kind}] "${v.match}" — ${v.snippet}`
  );
}
process.exit(1);
