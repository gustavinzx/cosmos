import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  getAllUniverseObjects,
  getUniverseStats,
  UNIVERSE_TYPE_SINGULAR,
} from "../lib/universe/index.ts";

function escapeMd(value: string): string {
  return value.replace(/\|/g, "\\|").replace(/\r?\n/g, " ");
}

const objects = getAllUniverseObjects();
const stats = getUniverseStats();

const lines: string[] = [
  "# Revisão de Conteúdo — Base do Universo (Cosmos)",
  "",
  "Documento gerado automaticamente a partir de `lib/universe/` para conferência científica por amostragem.",
  "",
  `- **Total de objetos:** ${stats.totalObjects}`,
  `- **Total de fatos verificados:** ${stats.totalFacts}`,
  `- **Distribuição:** ${stats.byType.star ?? 0} estrela · ${stats.byType.planet ?? 0} planetas · ${stats.byType.moon ?? 0} luas · ${stats.byType["dwarf-planet"] ?? 0} planetas anões · ${stats.byType["small-body-region"] ?? 0} regiões de pequenos corpos · ${stats.byType.galaxy ?? 0} galáxias · ${stats.byType.mission ?? 0} missões espaciais (modelos 3D NASA)`,
  "- **Validação automática:** Zod (`lib/universe/schema.ts`) exige URL `https://` em todos os fatos e dados-chave, e crédito + licença + URL de origem em todas as mídias e modelos 3D.",
  "",
  "---",
  "",
  "## 1. Resumo de Objetos e Mídias",
  "",
  "| # | Objeto | Tipo | Fatos | Mídia (tipo / crédito / licença) |",
  "| :-: | :--- | :--- | :-: | :--- |",
];

objects.forEach((obj, idx) => {
  const mediaSummary =
    obj.media.length > 0
      ? obj.media
          .map(
            (m) =>
              `${m.type}: ${escapeMd(m.credit)} (${escapeMd(m.license)}) — [origem](${m.sourceUrl})`
          )
          .join("; ")
      : `Omitida (${escapeMd(obj.mediaOmissionNote ?? "sem mídia verificada")})`;

  lines.push(
    `| ${idx + 1} | **${escapeMd(obj.namePt)}** (${escapeMd(obj.nameEn)}) | ${UNIVERSE_TYPE_SINGULAR[obj.type]} | ${obj.facts.length} | ${mediaSummary} |`
  );
});

lines.push(
  "",
  "---",
  "",
  "## 2. Todos os Fatos e Fontes",
  "",
  "| Objeto | ID do fato | Nível | Tópico | Fato | Fonte verificada |",
  "| :--- | :--- | :-: | :--- | :--- | :--- |"
);

for (const obj of objects) {
  for (const fact of obj.facts) {
    lines.push(
      `| ${escapeMd(obj.namePt)} | \`${fact.id}\` | ${fact.difficulty} | ${escapeMd(fact.topic)} | ${escapeMd(fact.text)} | [${escapeMd(fact.source.name)}](${fact.source.url}) |`
    );
  }
}

lines.push(
  "",
  "---",
  "",
  "## 3. Itens Omitidos por Transparência",
  "",
  "- **Haumea (`media`):** sem imagem dedicada confirmada na NASA Image and Video Library e sem visita de sonda espacial — mídia omitida e explicada na ficha.",
  "- **Makemake (`media`):** sem imagem dedicada confirmada na NASA Image and Video Library e sem visita de sonda espacial — mídia omitida e explicada na ficha.",
  "- **Contagens exatas de luas em mudança contínua (Saturno/Urano/Netuno):** omitidas como número absoluto congelado quando a NASA/IAU revisa frequentemente o catálogo, mantendo apenas valores estáveis ou com atribuição explícita.",
  '- **Planetas em galáxias externas (Andrômeda, M81, M104, etc.):** nenhum planeta extragaláctico confirmado é apresentado; a seção "E os planetas?" explica o limite atual de detecção e menciona apenas o candidato M51-ULS-1b com nota explícita de que ainda não foi confirmado.',
  "- **Modelos 3D omitidos em `/universo/missoes`:** Mars 2020 Perseverance Rover (4,76 MB, acima do teto leve de 2 MB) e páginas de Hubble/Webb/Voyager/Cassini/New Horizons em `science.nasa.gov/3d-resources/` que atualmente distribuem arquivos STL de impressão 3D em vez de GLB web leve.",
  ""
);

const outputPath = resolve(process.cwd(), "docs", "REVISAO-CONTEUDO.md");
writeFileSync(outputPath, lines.join("\n"), "utf8");
console.log(
  `Gerado ${outputPath} com ${stats.totalObjects} objetos e ${stats.totalFacts} fatos.`
);
