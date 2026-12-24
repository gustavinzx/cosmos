import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Guia para Responsáveis (Rascunho)",
  description:
    "Rascunho de orientações para pais e responsáveis sobre o uso educativo e seguro do Cosmos por crianças e adolescentes.",
};

export default function ResponsaveisPage() {
  return (
    <article className="mx-auto max-w-[820px] px-4 pb-20 pt-28 sm:px-6">
      <div className="cosmos-toon-panel p-6 sm:p-10">
        <span className="cosmos-toon-chip inline-flex items-center bg-cosmos-gold px-3 py-1 font-mono text-[11px] font-extrabold uppercase tracking-wider text-cosmos-ink">
          Rascunho · Sujeito a revisão jurídica
        </span>
        <h1 className="mt-4 font-display text-3xl font-black text-cosmos-text sm:text-4xl">
          Guia para Responsáveis
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-cosmos-text-muted">
          O <strong className="text-cosmos-text">Cosmos</strong> foi pensado
          como um espaço educativo sobre astronomia e ciências. Abaixo
          explicamos o que crianças e adolescentes podem fazer na plataforma e
          quais proteções técnicas estão ativas.{" "}
          <strong className="text-cosmos-gold">
            Este texto é um rascunho informativo e não substitui orientação
            jurídica sobre o ECA Digital ou a LGPD.
          </strong>
        </p>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            1. O que é possível fazer sem conta
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            Explorar a nave 3D, o Sistema Solar, os 437 verbetes da
            enciclopédia, o comparador de tamanhos, o simulador de foguete, o
            zoom de imagens do Hubble e Webb, o calendário astronômico, o modo
            &ldquo;Meu Céu Agora&rdquo; (100% local no aparelho) e jogar o quiz
            como visitante — tudo sem cadastro e sem enviar dados pessoais.
          </p>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            2. Como funciona o multiplayer e as proteções
          </h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-cosmos-text-muted">
            <li>
              <strong className="text-cosmos-text">Sem chat livre:</strong> não
              é possível digitar mensagens para desconhecidos. Há apenas
              sinais/emotes pré-definidos.
            </li>
            <li>
              <strong className="text-cosmos-text">
                Salas privadas por código longo:
              </strong>{" "}
              cada sala tem um código aleatório de 8+ caracteres (cerca de 40
              bits de entropia) e canais privados no servidor protegidos por
              RLS. Só entra quem recebe o código e está autenticado.
            </li>
            <li>
              <strong className="text-cosmos-text">Apelidos protegidos:</strong>{" "}
              o padrão é gerado automaticamente (ex.:{" "}
              <code className="font-mono text-xs text-cosmos-text">
                Astronauta Azul 42
              </code>
              ) e apelidos personalizados passam por filtro que bloqueia
              e-mails, telefones, links e termos ofensivos.
            </li>
            <li>
              <strong className="text-cosmos-text">Moderação ativa:</strong> o
              anfitrião pode silenciar ou expulsar; qualquer jogador pode
              bloquear ou denunciar (sem texto livre).
            </li>
            <li>
              <strong className="text-cosmos-text">
                Expiração automática:
              </strong>{" "}
              as salas expiram em 30 minutos e são apagadas do banco após o
              prazo de tolerância (2 horas).
            </li>
            <li>
              <strong className="text-cosmos-text">
                Sem pressão ou monetização:
              </strong>{" "}
              sem anúncios, sem compras, sem loot boxes e sem notificações
              insistentes.
            </li>
          </ul>
        </section>

        <section className="mt-8 space-y-3">
          <h2 className="font-display text-xl font-bold text-cosmos-text">
            3. Ranking público (opt-in) e exclusão de dados
          </h2>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            Mesmo com conta criada, o perfil fica{" "}
            <strong className="text-cosmos-text">
              oculto do ranking por padrão
            </strong>
            . Só aparece quem ativar expressamente a caixa de opt-in, e mesmo
            assim apenas apelido, nível e pontuação são exibidos.
          </p>
          <p className="text-sm leading-relaxed text-cosmos-text-muted">
            Para apagar todos os dados de uma conta (perfil, progresso,
            tentativas de quiz, salas e dados salvos localmente no aparelho),
            entre na conta em{" "}
            <Link
              href="/quiz"
              className="text-cosmos-cold underline underline-offset-4"
            >
              /quiz
            </Link>{" "}
            e clique em{" "}
            <strong className="text-cosmos-text">
              &ldquo;Apagar meus dados&rdquo;
            </strong>
            . Para dúvidas adicionais, abra um contato em{" "}
            <a
              href="https://github.com/gustavinzx/cosmos/issues"
              target="_blank"
              rel="noopener noreferrer"
              className="text-cosmos-cold underline underline-offset-4"
            >
              github.com/gustavinzx/cosmos
            </a>
            .
          </p>
        </section>

        <div className="mt-10 flex flex-wrap gap-3 border-t-2 border-cosmos-ink pt-6 font-mono text-xs">
          <Link href="/privacidade" className="text-cosmos-cold underline">
            Política de Privacidade (Rascunho)
          </Link>
          <Link href="/termos" className="text-cosmos-cold underline">
            Termos de Uso (Rascunho)
          </Link>
          <Link href="/sobre" className="text-cosmos-cold underline">
            Sobre o Cosmos
          </Link>
        </div>
      </div>
    </article>
  );
}
