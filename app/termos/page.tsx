import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Termos de Uso (Rascunho)",
  description:
    "Rascunho dos Termos de Uso do projeto educativo Cosmos: propósito didático, regras de convivência, dados científicos e limites de responsabilidade.",
};

export default function TermosPage() {
  return (
    <article className="mx-auto max-w-[820px] px-4 pb-20 pt-28 sm:px-6">
      <div className="cosmos-toon-panel p-6 sm:p-10">
        <span className="cosmos-toon-chip inline-flex items-center bg-cosmos-gold px-3 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-cosmos-ink">
          Rascunho · Sujeito a revisão jurídica
        </span>
        <h1 className="mt-4 font-display text-3xl font-black text-cosmos-text sm:text-4xl">
          Termos de Uso
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
          Estes termos resumem as regras de uso do{" "}
          <strong className="text-cosmos-text">Cosmos</strong> em linguagem
          clara.{" "}
          <strong className="text-cosmos-gold">
            Este documento é um rascunho e precisa de revisão jurídica antes de
            uso comercial ou escolar formal.
          </strong>
        </p>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            1. Natureza educativa e independência
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            O Cosmos é uma plataforma educativa gratuita sobre espaço, sistema
            solar e astronomia. Não possui afiliação oficial com a NASA, JPL,
            NOAA, ESA ou The Space Devs. Viagens interestelares, cenários de
            ficção científica e áudios sintetizados são sempre rotulados como
            simulação ou ilustração.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            2. Regras de convivência nas salas multiplayer
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-cosmos-text-muted">
            <li>
              Não é permitido usar apelidos ofensivos, dados pessoais (e-mail,
              telefone, endereço) ou links externos.
            </li>
            <li>
              O site não oferece chat de texto livre — apenas emotes seguros
              pré-definidos e respostas às perguntas do quiz.
            </li>
            <li>
              Anfitriões podem silenciar ou expulsar participantes; qualquer
              participante pode bloquear ou denunciar conduta inadequada.
            </li>
            <li>
              É proibido tentar fraudar pontuação, automatizar requisições ou
              contornar os limites de taxa e autorização das salas.
            </li>
          </ul>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            3. Fontes de dados, créditos e disponibilidade
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            Os dados em tempo real dependem de APIs públicas externas (NASA,
            NOAA, JPL, Launch Library 2, Where the ISS at?). Elas podem ficar
            temporariamente indisponíveis ou apresentar atraso. Os créditos de
            modelos 3D, texturas e imagens estão listados em{" "}
            <Link
              href="/sobre#fontes"
              className="text-cosmos-cold underline underline-offset-4"
            >
              /sobre#fontes
            </Link>{" "}
            e em{" "}
            <code className="font-mono text-xs text-cosmos-text">
              docs/CREDITOS.md
            </code>
            .
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            4. Sem compras, anúncios ou loot boxes
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            O Cosmos não vende itens virtuais, não contém caixas de recompensa
            aleatória (loot boxes), não exibe publicidade direcionada e não
            penaliza quem deixa de acessar o site.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            5. Exclusão de conta e dados
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            Você pode encerrar o uso e apagar seus dados a qualquer momento pelo
            painel de conta em{" "}
            <Link
              href="/quiz"
              className="text-cosmos-cold underline underline-offset-4"
            >
              /quiz
            </Link>
            . Consulte também a{" "}
            <Link
              href="/privacidade"
              className="text-cosmos-cold underline underline-offset-4"
            >
              Política de Privacidade
            </Link>
            .
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3 border-t-2 border-cosmos-ink pt-6 font-mono text-xs">
          <Link href="/privacidade" className="text-cosmos-cold underline">
            Política de Privacidade (Rascunho)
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
