import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  ALL_CLASSIFIED_CLASSES,
  CLASSIFIED_CLASS_META,
  CLASSIFIED_FILES,
} from "../lib/culture/classified-files.ts";
import {
  ENCYCLOPEDIA_CATEGORY_LABELS,
  ENCYCLOPEDIA_ENTRIES,
  getEncyclopediaStats,
  M4_ACCESS_DATE,
} from "../lib/encyclopedia/index.ts";

const stats = getEncyclopediaStats();
const lines: string[] = [
  "# Revisão de Conteúdo — Estágio M4",
  "",
  `Data de acesso de referência: \`${M4_ACCESS_DATE}\``,
  "",
  "## 1. Enciclopédia Expandida",
  "",
  `- **Total de verbetes únicos validados (Zod + HTTPS obrigatório):** **${stats.total}**`,
  "",
  "| Categoria | Verbetes |",
  "| --- | ---: |",
];

for (const [cat, count] of Object.entries(stats.byCategory)) {
  const label =
    ENCYCLOPEDIA_CATEGORY_LABELS[
      cat as keyof typeof ENCYCLOPEDIA_CATEGORY_LABELS
    ] ?? cat;
  lines.push(`| ${label} | ${count} |`);
}

lines.push(
  "",
  "### Amostra de verbetes",
  "",
  "| ID | Título | Classe | Fonte |",
  "| --- | --- | --- | --- |"
);

const sampleIds = [
  "core-terra",
  "const-cru",
  "const-ori",
  "messier-31",
  "messier-42",
  "moon-saturno-mimas",
  "sb-101955-bennu",
  "star-sirius-alpha-cma",
  "br-programa-cbers",
  "br-agencia-espacial-brasileira-aeb",
];

for (const sid of sampleIds) {
  const e = ENCYCLOPEDIA_ENTRIES.find((x) => x.id === sid);
  if (e) {
    lines.push(
      `| \`${e.id}\` | ${e.titlePt} | ${e.contentClass} | [${e.source.name}](${e.source.url}) |`
    );
  }
}

lines.push(
  "",
  "## 2. Arquivos Classificados",
  "",
  `- **Total de dossiês:** **${CLASSIFIED_FILES.length}** (mínimo 2 fontes HTTPS de domínios independentes e ao menos 1 primária por dossiê).`,
  "",
  "| Classe oficial | Quantidade |",
  "| --- | ---: |"
);

for (const cls of ALL_CLASSIFIED_CLASSES) {
  const count = CLASSIFIED_FILES.filter((f) => f.verdictClass === cls).length;
  lines.push(`| ${CLASSIFIED_CLASS_META[cls].label} | ${count} |`);
}

lines.push(
  "",
  "## 3. Fontes e Termos de Uso",
  "",
  "- **IAU (Constelações):** domínio público / referência científica aberta.",
  "- **NASA / JPL / NSSDCA / Earth Observatory:** domínio público (U.S. Government Works, sem endosso).",
  "- **ESA / Gaia / Webb:** uso educativo com crédito.",
  "- **AEB / INPE:** dados institucionais públicos do programa espacial brasileiro.",
  ""
);

const out = resolve(process.cwd(), "docs/REVISAO-CONTEUDO-M4.md");
writeFileSync(out, lines.join("\n"), "utf8");
console.log(
  `Gerado ${out} (${stats.total} verbetes + ${CLASSIFIED_FILES.length} dossiês).`
);
