import type { Metadata } from "next";
import Link from "next/link";
import { LOCAL_STORAGE_ITEMS, RETENTION_RULES } from "@/lib/privacy/retention";

export const metadata: Metadata = {
  title: "Política de Privacidade (Rascunho)",
  description:
    "Rascunho da Política de Privacidade do projeto educativo Cosmos: dados coletados, retenção, armazenamento local e direitos do titular.",
};

export default function PrivacidadePage() {
  return (
    <article className="mx-auto max-w-[820px] px-4 pb-20 pt-28 sm:px-6">
      <div className="cosmos-toon-panel p-6 sm:p-10">
        <span className="cosmos-toon-chip inline-flex items-center bg-cosmos-gold px-3 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-cosmos-ink">
          Rascunho · Sujeito a revisão jurídica
        </span>
        <h1 className="mt-4 font-display text-3xl font-black text-cosmos-text sm:text-4xl">
          Política de Privacidade
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
          Esta página explica em português simples quais informações o{" "}
          <strong className="text-cosmos-text">Cosmos</strong> trata, por que
          elas são usadas, por quanto tempo ficam guardadas e como você pode
          apagá-las.{" "}
          <strong className="text-cosmos-gold">
            Atenção: este texto é um rascunho técnico e não substitui revisão
            jurídica antes de divulgação ampla.
          </strong>
        </p>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            1. Quem mantém o Cosmos e contato
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            O Cosmos é um projeto educativo independente sobre astronomia e
            exploração espacial, sem afiliação institucional com a NASA, JPL ou
            NOAA. Para dúvidas ou solicitações de privacidade, utilize o canal
            do repositório público em{" "}
            <a
              href="https://github.com/gustavinzx/cosmos/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cosmos-cold underline underline-offset-4"
            >
              github.com/gustavinzx/cosmos
            </a>{" "}
            (um e-mail oficial do controlador / encarregado deve ser preenchido
            antes do lançamento definitivo — veja{" "}
            <code className="font-mono text-xs text-cosmos-text">
              docs/CONFORMIDADE.md
            </code>
            ).
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            2. Quais dados são tratados e por quê
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-cosmos-text-muted">
            <li>
              <strong className="text-cosmos-text">
                Navegação sem login (padrão):
              </strong>{" "}
              quase todo o Cosmos (enciclopédia, explorar 3D, foguete, zoom
              Hubble/Webb, calendário, meu céu agora) funciona sem criar conta.
            </li>
            <li>
              <strong className="text-cosmos-text">
                Conta opcional (Quiz e salas privadas):
              </strong>{" "}
              ao entrar por link mágico ou Google via Supabase Auth, são
              tratados o e-mail de autenticação (apenas para acesso, nunca
              exibido publicamente), um apelido filtrado (padrão automático{" "}
              <code className="font-mono text-xs text-cosmos-text">
                Astronauta Cor NN
              </code>
              ), pontuação e preferência de aparecer no ranking.
            </li>
            <li>
              <strong className="text-cosmos-text">
                Salas multiplayer (Kahoot e Esquadrão):
              </strong>{" "}
              código aleatório de 8+ caracteres, apelido temporário, respostas
              da rodada, bloqueios e denúncias com código pré-definido (sem
              texto livre).
            </li>
            <li>
              <strong className="text-cosmos-text">
                Geolocalização no &ldquo;Meu Céu Agora&rdquo;:
              </strong>{" "}
              calculada 100% no próprio aparelho. Coordenadas e orientação do
              giroscópio não são enviadas ao servidor.
            </li>
            <li>
              <strong className="text-cosmos-text">
                Telemetria técnica mínima:
              </strong>{" "}
              erros de execução têm parâmetros de consulta e e-mails removidos
              antes do registro.
            </li>
          </ul>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            3. Armazenamento local no aparelho
          </h2>
          <div className="overflow-x-auto rounded-xl border-2 border-cosmos-ink bg-cosmos-bg">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-cosmos-ink font-mono text-[10px] uppercase text-cosmos-text-muted">
                <tr>
                  <th className="px-3 py-2.5">Chave</th>
                  <th className="px-3 py-2.5">Finalidade</th>
                  <th className="px-3 py-2.5">Duração</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cosmos-border text-cosmos-text-muted">
                {LOCAL_STORAGE_ITEMS.map((item) => (
                  <tr key={item.key}>
                    <td className="px-3 py-2.5 font-mono text-cosmos-cold">
                      {item.key}
                    </td>
                    <td className="px-3 py-2.5">{item.purpose}</td>
                    <td className="px-3 py-2.5">{item.expires}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            4. Tempo de retenção e expurgo automático
          </h2>
          <div className="overflow-x-auto rounded-xl border-2 border-cosmos-ink bg-cosmos-bg">
            <table className="w-full text-left text-xs">
              <thead className="border-b-2 border-cosmos-ink font-mono text-[10px] uppercase text-cosmos-text-muted">
                <tr>
                  <th className="px-3 py-2.5">Dado</th>
                  <th className="px-3 py-2.5">Prazo</th>
                  <th className="px-3 py-2.5">Mecanismo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cosmos-border text-cosmos-text-muted">
                {RETENTION_RULES.map((rule) => (
                  <tr key={rule.id}>
                    <td className="px-3 py-2.5 font-semibold text-cosmos-text">
                      {rule.label}
                    </td>
                    <td className="px-3 py-2.5">{rule.maxAgeLabel}</td>
                    <td className="px-3 py-2.5 font-mono text-[11px]">
                      {rule.mechanism}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            5. Crianças, adolescentes e privacidade máxima por padrão
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-cosmos-text-muted">
            <li>
              Ranking público desligado por padrão (exige opt-in expresso).
            </li>
            <li>
              Sem chat de texto livre: apenas sinais/emotes pré-definidos e
              moderação (silenciar, bloquear, denunciar e expulsar).
            </li>
            <li>
              Sem publicidade, sem compras, sem loot boxes e sem rastreadores de
              anúncios.
            </li>
            <li>
              Veja orientações específicas em{" "}
              <Link
                href="/responsaveis"
                className="text-cosmos-cold underline underline-offset-4"
              >
                Guia para Responsáveis
              </Link>
              .
            </li>
          </ul>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            6. Ranking público e seus direitos (LGPD)
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            O ranking público exibe apenas{" "}
            <strong className="text-cosmos-text">
              apelido, nível e pontuação
            </strong>{" "}
            de quem marcou explicitamente a opção &ldquo;Aparecer no ranking
            público (opt-in)&rdquo; em{" "}
            <Link
              href="/quiz"
              className="text-cosmos-cold underline underline-offset-4"
            >
              /quiz
            </Link>
            . Nenhum ID de usuário ou e-mail é exposto.
          </p>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            Você tem direito a confirmar, acessar, corrigir, retirar o
            consentimento de ranking e apagar seus dados. Quem tem conta pode
            usar o botão{" "}
            <strong className="text-cosmos-text">
              &ldquo;Apagar meus dados&rdquo;
            </strong>{" "}
            no painel de conta em{" "}
            <Link
              href="/quiz"
              className="text-cosmos-cold underline underline-offset-4"
            >
              /quiz
            </Link>{" "}
            para excluir perfil, histórico, progresso, salas criadas e dados
            locais do navegador imediatamente.
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3 border-t-2 border-cosmos-ink pt-6 font-mono text-xs">
          <Link href="/termos" className="text-cosmos-cold underline">
            Termos de Uso (Rascunho)
          </Link>
          <Link href="/responsaveis" className="text-cosmos-cold underline">
            Guia para Responsáveis (Rascunho)
          </Link>
          <Link href="/sobre" className="text-cosmos-cold underline">
            Sobre o Cosmos
          </Link>
        </div>
      </div>
    </article>
  );
}
