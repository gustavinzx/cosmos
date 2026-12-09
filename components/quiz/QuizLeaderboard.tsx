import type { LeaderboardEntry } from "@/app/api/quiz/leaderboard/route";
import { cn } from "@/lib/cn";
import { formatNumberPtBr } from "@/lib/dashboard/format";

export interface QuizLeaderboardProps {
  entries: readonly LeaderboardEntry[];
  currentNickname?: string | null;
}

export function QuizLeaderboard({
  entries,
  currentNickname,
}: QuizLeaderboardProps) {
  return (
    <section
      aria-labelledby="quiz-leaderboard-heading"
      className="cosmos-glass rounded-card p-6"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-cosmos-sky">
            Ranking público
          </p>
          <h2
            id="quiz-leaderboard-heading"
            className="mt-1 text-lg font-semibold tracking-[-0.02em] text-cosmos-text"
          >
            Maiores pontuações validadas
          </h2>
        </div>
        <span className="font-mono text-[11px] text-cosmos-text-subtle">
          Apenas apelido e pontuação
        </span>
      </div>

      {entries.length === 0 ? (
        <p className="mt-4 text-sm text-cosmos-text-subtle">
          Nenhuma pontuação registrada ainda. Complete uma rodada e entre para
          inaugurar o ranking.
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Ranking público do quiz de habitabilidade exibindo posição,
              apelido, nível, melhor sequência e pontuação total.
            </caption>
            <thead>
              <tr className="border-b border-cosmos-border font-mono text-[11px] text-cosmos-text-subtle">
                <th scope="col" className="py-2 pr-3 font-normal">
                  #
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  APELIDO
                </th>
                <th scope="col" className="py-2 pr-3 font-normal">
                  NÍVEL
                </th>
                <th scope="col" className="py-2 pr-3 text-right font-normal">
                  SEQ. MÁX.
                </th>
                <th scope="col" className="py-2 text-right font-normal">
                  PONTOS
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cosmos-border/75 font-mono text-xs">
              {entries.map((entry) => {
                const isSelf =
                  Boolean(currentNickname) &&
                  entry.nickname.toLowerCase() ===
                    currentNickname?.toLowerCase();
                return (
                  <tr
                    key={`${entry.posicao}-${entry.nickname}`}
                    className={cn(isSelf && "bg-cosmos-accent/8")}
                  >
                    <td className="py-2.5 pr-3 text-cosmos-text-subtle">
                      {String(entry.posicao).padStart(2, "0")}
                    </td>
                    <td
                      className={cn(
                        "py-2.5 pr-3",
                        isSelf
                          ? "font-medium text-cosmos-accent"
                          : "text-cosmos-text"
                      )}
                    >
                      {entry.nickname}
                      {isSelf ? " (você)" : ""}
                    </td>
                    <td className="py-2.5 pr-3 text-cosmos-text-muted">
                      {entry.nivel}
                    </td>
                    <td className="py-2.5 pr-3 text-right text-cosmos-text-muted">
                      {entry.melhor_sequencia}
                    </td>
                    <td className="py-2.5 text-right text-cosmos-text">
                      {formatNumberPtBr(entry.pontos_totais)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
