import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  getKnowledgeQuestionBank,
  selectKnowledgeQuizRound,
} from "../lib/quiz/generator.ts";

const solarSample = selectKnowledgeQuizRound({
  mode: "sistema-solar",
  count: 12,
  seedKey: "amostra-oficial-v1",
});
const galaxySample = selectKnowledgeQuizRound({
  mode: "galaxias",
  count: 10,
  seedKey: "amostra-oficial-v1",
});
const mixedSample = selectKnowledgeQuizRound({
  mode: "misto",
  count: 8,
  seedKey: "amostra-oficial-misto-v1",
});

// Garante exatamente 30 perguntas distintas
const seen = new Set<string>();
const thirty = [...solarSample, ...galaxySample, ...mixedSample].filter((q) => {
  if (seen.has(q.id)) return false;
  seen.add(q.id);
  return true;
});

if (thirty.length < 30) {
  for (const q of getKnowledgeQuestionBank()) {
    if (thirty.length >= 30) break;
    if (seen.has(q.id)) continue;
    seen.add(q.id);
    thirty.push(q);
  }
}

const sample30 = thirty.slice(0, 30);

const DIFF_NAME = {
  1: "Iniciante (1)",
  2: "Explorador (2)",
  3: "Astrônomo (3)",
} as const;

const lines: string[] = [
  "# Amostra de Perguntas Geradas — Cosmos Quiz (30 perguntas)",
  "",
  "Gerado automaticamente a partir da base verificada (`lib/universe/`) pelo gerador em `lib/quiz/generator.ts`.",
  `Total atual no banco de perguntas: **${getKnowledgeQuestionBank().length}** perguntas com fonte verificada.`,
  "",
  "---",
  "",
];

sample30.forEach((q, idx) => {
  lines.push(
    `## ${String(idx + 1).padStart(2, "0")}. [${q.mode} · ${DIFF_NAME[q.difficulty]} · ${q.kind}]`,
    "",
    `**Pergunta:** ${q.prompt}`,
    "",
    "**Opções:**",
    ...q.options.map((opt) =>
      opt === q.correctOption ? `- **${opt}** *(correta)*` : `- ${opt}`
    ),
    "",
    `**Explicação:** ${q.explanation}`,
    "",
    `**Fonte:** [${q.source.name}](${q.source.url}) · **Ficha:** \`${q.objectHref}\``,
    "",
    "---",
    ""
  );
});

const outPath = resolve(process.cwd(), "docs", "QUIZ-AMOSTRA.md");
writeFileSync(outPath, lines.join("\n"), "utf8");
console.log(`Gerado ${outPath} com ${sample30.length} perguntas de amostra.`);
