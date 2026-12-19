"use client";

import {
  Atom,
  BookOpen,
  CheckCircle2,
  Clapperboard,
  ExternalLink,
  HelpCircle,
  Newspaper,
  Radio,
  Rocket,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { SpaceNewsArticle } from "@/app/api/space-news/route";
import {
  ALIEN_ENIGMAS,
  COSMIC_BOOKS,
  COSMIC_FILMS,
  COSMIC_THEORIES,
  SPACE_MYTHS_VS_FACTS,
} from "@/lib/culture/cosmic-library";
import { cosmosSound } from "@/lib/game/sound-fx";

type CultureTabId =
  "mitos" | "enigmas" | "teorias" | "filmes" | "livros" | "noticias";

const ENIGMA_STORAGE_KEY = "cosmos:enigmas-solved-v1";

export interface CosmicCultureHubProps {
  embedded?: boolean;
  onCloseEmbedded?: () => void;
  onJumpToSpace?: () => void;
}

export function CosmicCultureHub({
  embedded = false,
  onCloseEmbedded,
  onJumpToSpace,
}: CosmicCultureHubProps = {}) {
  const [activeTab, setActiveTab] = useState<CultureTabId>("mitos");
  const [mythGuesses, setMythGuesses] = useState<
    Record<string, "fake" | "fato">
  >({});
  const [solvedIds, setSolvedIds] = useState<Set<string>>(() => new Set());
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});
  const [revealedHints, setRevealedHints] = useState<Record<string, boolean>>(
    {}
  );
  const [articles, setArticles] = useState<SpaceNewsArticle[]>([]);
  const [newsLoading, setNewsLoading] = useState(true);

  useEffect(() => {
    const raf = requestAnimationFrame(() => {
      try {
        const raw = window.localStorage.getItem(ENIGMA_STORAGE_KEY);
        if (raw) {
          const arr = JSON.parse(raw);
          if (Array.isArray(arr)) {
            setSolvedIds(new Set(arr.filter((v) => typeof v === "string")));
          }
        }
      } catch {
        // ignora storage bloqueado
      }
    });
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/space-news")
      .then(
        (r) =>
          r.json() as Promise<{ ok: boolean; articles?: SpaceNewsArticle[] }>
      )
      .then((data) => {
        if (!cancelled && data.ok && Array.isArray(data.articles)) {
          setArticles(data.articles);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setNewsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAnswerEnigma = (
    enigmaId: string,
    choiceIndex: number,
    correctIndex: number
  ) => {
    setSelectedAnswers((prev) => ({ ...prev, [enigmaId]: choiceIndex }));
    if (choiceIndex === correctIndex) {
      cosmosSound.playStarCollect();
      setSolvedIds((prev) => {
        if (prev.has(enigmaId)) return prev;
        const next = new Set(prev);
        next.add(enigmaId);
        try {
          window.localStorage.setItem(
            ENIGMA_STORAGE_KEY,
            JSON.stringify(Array.from(next))
          );
        } catch {
          // ignora storage bloqueado
        }
        return next;
      });
    } else {
      cosmosSound.playUiClick();
    }
  };

  const tabs: ReadonlyArray<{
    id: CultureTabId;
    label: string;
    badge: string;
    icon: typeof Radio;
  }> = [
    {
      id: "mitos",
      label: "Fato ou Fake?",
      badge: `${Object.keys(mythGuesses).length}/${SPACE_MYTHS_VS_FACTS.length}`,
      icon: HelpCircle,
    },
    {
      id: "enigmas",
      label: "Enigmas & Sinais Aliens",
      badge: `${solvedIds.size}/${ALIEN_ENIGMAS.length}`,
      icon: Radio,
    },
    {
      id: "teorias",
      label: "Teorias & Astrobiologia",
      badge: `${COSMIC_THEORIES.length}`,
      icon: Atom,
    },
    {
      id: "filmes",
      label: "Filmes vs. Ciência Real",
      badge: `${COSMIC_FILMS.length}`,
      icon: Clapperboard,
    },
    {
      id: "livros",
      label: "Livros Essenciais",
      badge: `${COSMIC_BOOKS.length}`,
      icon: BookOpen,
    },
    {
      id: "noticias",
      label: "Notícias Reais do Espaço",
      badge: "AO VIVO",
      icon: Newspaper,
    },
  ];

  return (
    <div
      className={
        embedded
          ? "w-full space-y-5"
          : "mx-auto w-full max-w-[1180px] px-4 pb-20 pt-24 sm:px-6"
      }
    >
      {/* Cabeçalho Editorial HQ Espacial */}
      <div className={embedded ? "space-y-4" : "cosmos-toon-panel p-6 sm:p-8"}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-[70ch]">
            <span className="cosmos-toon-chip inline-flex items-center gap-1.5 bg-cosmos-gold px-3 py-1 font-mono text-[11px] font-bold uppercase text-cosmos-ink">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Console da Biblioteca Cósmica</span>
            </span>
            <h1 className="mt-2.5 font-display text-2xl font-bold text-cosmos-text sm:text-3xl">
              Cultura Cósmica, Teorias & Enigmas Espaciais
            </h1>
            <p className="mt-2 text-xs leading-relaxed text-cosmos-text-muted sm:text-sm">
              Compare filmes famosos com a ciência real, explore livros
              essenciais, entenda teorias sobre aliens e cosmologia, leia
              notícias ao vivo e decodifique 5 enigmas cósmicos sem sair da
              nave!
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {embedded ? (
              <>
                {onJumpToSpace && (
                  <button
                    type="button"
                    onClick={onJumpToSpace}
                    className="cosmos-btn-glow inline-flex items-center gap-1.5 px-3.5 py-2 text-xs"
                  >
                    <Rocket className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Voar no Universo 3D</span>
                  </button>
                )}
                {onCloseEmbedded && (
                  <button
                    type="button"
                    onClick={onCloseEmbedded}
                    className="cosmos-toon-btn bg-cosmos-elevated px-3 py-2 font-mono text-xs font-bold text-cosmos-text"
                  >
                    Voltar à Nave [Esc]
                  </button>
                )}
              </>
            ) : (
              <>
                <Link
                  href="/sistema-solar"
                  className="cosmos-btn-glow inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm"
                >
                  <Rocket className="h-4 w-4" aria-hidden="true" />
                  <span>Voar no Universo 3D</span>
                </Link>
                <Link
                  href="/"
                  className="cosmos-toon-btn bg-cosmos-elevated px-3.5 py-2.5 font-display text-xs font-bold text-cosmos-text sm:text-sm"
                >
                  ← Voltar à Nave 3D
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Abas interativas */}
        <div
          role="tablist"
          aria-label="Seções de Cultura Cósmica"
          className="mt-6 flex flex-wrap gap-2 border-t-2 border-cosmos-ink pt-5"
        >
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => {
                  cosmosSound.playUiClick();
                  setActiveTab(tab.id);
                }}
                className={`cosmos-toon-btn inline-flex items-center gap-2 px-3.5 py-2 font-display text-xs font-bold sm:text-sm ${
                  active
                    ? "bg-cosmos-gold text-cosmos-ink"
                    : "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span>{tab.label}</span>
                <span className="rounded-tag border border-cosmos-ink bg-cosmos-cream px-1.5 py-0.5 font-mono text-[10px] font-bold text-cosmos-ink">
                  {tab.badge}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ============================================================
          ABA 1: ENIGMAS & DECODIFICADOR DE SINAIS ALIENÍGENAS
         ============================================================ */}
      {activeTab === "enigmas" && (
        <section className="mt-6 space-y-4" aria-label="Enigmas espaciais">
          <div className="cosmos-toon-chip flex flex-wrap items-center justify-between gap-3 bg-cosmos-surface px-4 py-3">
            <p className="font-display text-sm font-bold text-cosmos-text">
              Decodificador SETI · Resolva os 5 enigmas educativos sobre sinais
              cósmicos, filmes e astronomia real!
            </p>
            <span className="cosmos-toon-chip bg-cosmos-gold px-3 py-1 font-mono text-xs font-bold text-cosmos-ink">
              {solvedIds.size}/{ALIEN_ENIGMAS.length} decodificados
            </span>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            {ALIEN_ENIGMAS.map((enigma) => {
              const chosen = selectedAnswers[enigma.id];
              const isSolved = solvedIds.has(enigma.id);
              const showHint = Boolean(revealedHints[enigma.id]);
              return (
                <article
                  key={enigma.id}
                  className="cosmos-toon-panel flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="cosmos-toon-chip bg-cosmos-elevated px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-cold">
                        {enigma.code}
                      </span>
                      {isSolved && (
                        <span className="cosmos-toon-chip inline-flex items-center gap-1 bg-cosmos-success px-2 py-0.5 font-mono text-[10px] font-bold text-cosmos-ink">
                          <CheckCircle2
                            className="h-3 w-3"
                            aria-hidden="true"
                          />
                          <span>Decodificado</span>
                        </span>
                      )}
                    </div>

                    <h2 className="mt-2.5 font-display text-xl font-bold text-cosmos-text">
                      {enigma.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                      {enigma.signalPrompt}
                    </p>

                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedHints((prev) => ({
                            ...prev,
                            [enigma.id]: !prev[enigma.id],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 font-mono text-xs font-bold text-cosmos-gold underline"
                      >
                        <HelpCircle
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                        <span>
                          {showHint ? "Ocultar dica" : "Precisa de uma dica?"}
                        </span>
                      </button>
                      {showHint && (
                        <p className="cosmos-toon-chip mt-2 bg-cosmos-elevated/90 px-3 py-2 text-xs text-cosmos-cold">
                          Dica: {enigma.hint}
                        </p>
                      )}
                    </div>

                    <div className="mt-4 space-y-2">
                      {enigma.options.map((opt, idx) => {
                        const isPicked = chosen === idx;
                        const isRight = idx === enigma.correctIndex;
                        let style =
                          "bg-cosmos-surface text-cosmos-text hover:bg-cosmos-elevated";
                        if (isPicked && isRight) {
                          style = "bg-cosmos-success text-cosmos-ink";
                        } else if (isPicked && !isRight) {
                          style = "bg-cosmos-ignition text-cosmos-ink";
                        } else if (isSolved && isRight) {
                          style = "bg-cosmos-success/80 text-cosmos-ink";
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              handleAnswerEnigma(
                                enigma.id,
                                idx,
                                enigma.correctIndex
                              )
                            }
                            className={`cosmos-toon-btn w-full px-3.5 py-2.5 text-left text-xs font-semibold leading-snug sm:text-sm ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {(chosen !== undefined || isSolved) && (
                    <div className="cosmos-toon-chip mt-4 bg-cosmos-bg/90 p-3 text-xs leading-relaxed text-cosmos-text">
                      <p className="font-bold text-cosmos-gold">
                        {chosen === enigma.correctIndex || isSolved
                          ? "Explicação científica:"
                          : "Quase lá! Tente outra opção — olhe a dica acima."}
                      </p>
                      {(chosen === enigma.correctIndex || isSolved) && (
                        <>
                          <p className="mt-1 text-cosmos-text-muted">
                            {enigma.explanation}
                          </p>
                          <p className="mt-1.5 font-mono text-[10px] font-bold text-cosmos-cold">
                            Referência: {enigma.sourceLabel}
                          </p>
                        </>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ============================================================
          ABA 2: TEORIAS DO UNIVERSO & VIDA EXTRATERRESTRE
         ============================================================ */}
      {activeTab === "teorias" && (
        <section
          className="mt-6 grid gap-4 md:grid-cols-2"
          aria-label="Teorias científicas e astrobiologia"
        >
          {COSMIC_THEORIES.map((t) => (
            <article key={t.id} className="cosmos-toon-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="cosmos-toon-chip bg-cosmos-gold px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
                  {t.category}
                </span>
                <span className="cosmos-toon-chip bg-cosmos-elevated px-2.5 py-0.5 font-mono text-[10px] font-bold text-cosmos-cold">
                  {t.statusLabel}
                </span>
              </div>
              <h2 className="mt-3 font-display text-xl font-bold text-cosmos-text">
                {t.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cosmos-text-muted">
                {t.summary}
              </p>
              <div className="cosmos-toon-chip mt-3 bg-cosmos-bg/85 p-3 text-xs leading-relaxed text-cosmos-text">
                <strong className="text-cosmos-gold">
                  O que a ciência diz:{" "}
                </strong>
                {t.keyInsight}
              </div>
              <a
                href={t.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 font-mono text-[11px] font-bold text-cosmos-cold underline"
              >
                <span>Fonte: {t.sourceName}</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </article>
          ))}
        </section>
      )}

      {/* ============================================================
          ABA 3: FILMES & SÉRIES ESPACIAIS (CIÊNCIA REAL VS FICÇÃO)
         ============================================================ */}
      {activeTab === "filmes" && (
        <section
          className="mt-6 grid gap-4 md:grid-cols-2"
          aria-label="Filmes espaciais comparados à ciência real"
        >
          {COSMIC_FILMS.map((film) => (
            <article key={film.id} className="cosmos-toon-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="cosmos-toon-chip bg-cosmos-ignition px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
                  {film.year} · {film.director}
                </span>
                <span className="font-mono text-[11px] font-bold text-cosmos-gold">
                  {film.scienceScore}
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-2xl font-bold text-cosmos-text">
                {film.title}
              </h2>
              <p className="mt-1 font-mono text-xs font-bold text-cosmos-cold">
                Tema central: {film.keyConcept}
              </p>
              <div className="mt-3.5 space-y-2.5">
                <div className="cosmos-toon-chip bg-cosmos-elevated/90 p-3 text-xs leading-relaxed text-cosmos-text">
                  <p className="font-mono text-[10px] font-bold uppercase text-cosmos-success">
                    O que é Ciência Real
                  </p>
                  <p className="mt-1 text-cosmos-text-muted">
                    {film.realScience}
                  </p>
                </div>
                <div className="cosmos-toon-chip bg-cosmos-bg/85 p-3 text-xs leading-relaxed text-cosmos-text">
                  <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                    Licença Poética do Cinema
                  </p>
                  <p className="mt-1 text-cosmos-text-muted">
                    {film.poeticLicense}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* ============================================================
          ABA 4: LIVROS ESSENCIAIS DE ESPAÇO & FICÇÃO CIENTÍFICA
         ============================================================ */}
      {activeTab === "livros" && (
        <section
          className="mt-6 grid gap-4 md:grid-cols-2"
          aria-label="Livros recomendados sobre o espaço"
        >
          {COSMIC_BOOKS.map((book) => (
            <article key={book.id} className="cosmos-toon-panel p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="cosmos-toon-chip bg-cosmos-cold px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-ink">
                  {book.category}
                </span>
                <span className="font-mono text-xs font-bold text-cosmos-gold">
                  {book.year}
                </span>
              </div>
              <h2 className="mt-2.5 font-display text-xl font-bold text-cosmos-text">
                {book.title}
              </h2>
              <p className="font-mono text-xs font-bold text-cosmos-text-muted">
                por {book.author}
              </p>
              <p className="mt-2.5 text-sm leading-relaxed text-cosmos-text-muted">
                {book.summary}
              </p>
              <div className="cosmos-toon-chip mt-3.5 bg-cosmos-elevated/90 p-3 text-xs">
                <p className="font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                  O que você aprende: {book.scienceTopic}
                </p>
                <p className="mt-1 text-cosmos-text">{book.whyRead}</p>
              </div>
            </article>
          ))}
        </section>
      )}

      {/* ============================================================
          ABA 5: NOTÍCIAS REAIS DO ESPAÇO (SPACEFLIGHT NEWS API V4)
         ============================================================ */}
      {activeTab === "mitos" && (
        <section
          aria-label="Fato ou Fake: mitos e verdades sobre o espaço"
          className="mt-6 grid gap-4 md:grid-cols-2"
        >
          {SPACE_MYTHS_VS_FACTS.map((item) => {
            const guess = mythGuesses[item.id];
            const revealed = Boolean(guess);
            const right = guess === item.verdict;
            return (
              <article
                key={item.id}
                className="cosmos-toon-panel flex flex-col justify-between p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="cosmos-toon-chip bg-cosmos-elevated px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                      Verificador Científico
                    </span>
                    {revealed && (
                      <span
                        className={`cosmos-toon-chip px-2.5 py-0.5 font-mono text-[10px] font-extrabold uppercase text-cosmos-ink ${
                          item.verdict === "fato"
                            ? "bg-cosmos-success"
                            : "bg-cosmos-ignition"
                        }`}
                      >
                        {item.verdict === "fato" ? "É FATO" : "É FAKE"}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 font-display text-base font-bold leading-snug text-cosmos-text">
                    &ldquo;{item.claim}&rdquo;
                  </p>
                </div>

                {!revealed ? (
                  <div className="mt-4 flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setMythGuesses((prev) => ({
                          ...prev,
                          [item.id]: "fato",
                        }));
                        if (item.verdict === "fato") {
                          cosmosSound.playStarCollect();
                        } else {
                          cosmosSound.playSolarAlert();
                        }
                      }}
                      className="cosmos-toon-btn flex-1 bg-cosmos-success py-2 font-mono text-xs font-extrabold text-cosmos-ink"
                    >
                      É FATO
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMythGuesses((prev) => ({
                          ...prev,
                          [item.id]: "fake",
                        }));
                        if (item.verdict === "fake") {
                          cosmosSound.playStarCollect();
                        } else {
                          cosmosSound.playSolarAlert();
                        }
                      }}
                      className="cosmos-toon-btn flex-1 bg-cosmos-ignition py-2 font-mono text-xs font-extrabold text-cosmos-ink"
                    >
                      É FAKE
                    </button>
                  </div>
                ) : (
                  <div className="mt-4 rounded-xl border-2 border-cosmos-ink bg-cosmos-bg p-3.5">
                    <p className="font-mono text-[11px] font-extrabold uppercase text-cosmos-gold">
                      {right ? "Você acertou · " : "Mito desmascarado · "}
                      {item.shortVerdict}
                    </p>
                    <p className="mt-1.5 text-xs leading-relaxed text-cosmos-text-muted">
                      {item.explanation}
                    </p>
                    <p className="mt-2 font-mono text-[10px] font-bold text-cosmos-cold">
                      Fonte: {item.sourceLabel}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}

      {activeTab === "noticias" && (
        <section
          className="mt-6 space-y-4"
          aria-label="Notícias espaciais em tempo real"
        >
          <div className="cosmos-toon-chip flex flex-wrap items-center justify-between gap-2 bg-cosmos-surface px-4 py-3 text-xs">
            <span className="font-display text-sm font-bold text-cosmos-text">
              Últimas notícias da exploração espacial (feed público ao vivo)
            </span>
            <span className="font-mono text-[11px] font-bold text-cosmos-cold">
              Fonte: Spaceflight News API v4
            </span>
          </div>

          {newsLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="cosmos-toon-panel h-52 animate-pulse bg-cosmos-surface p-5"
                />
              ))}
            </div>
          ) : articles.length === 0 ? (
            <div className="cosmos-toon-panel p-6 text-sm text-cosmos-text-muted">
              O feed ao vivo da Spaceflight News API está temporariamente
              indisponível. Continue explorando as outras abas de livros,
              filmes, teorias e enigmas!
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((art) => (
                <article
                  key={art.id}
                  className="cosmos-toon-panel flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] font-bold uppercase text-cosmos-gold">
                      <span>{art.newsSite}</span>
                      <span>
                        {new Date(art.publishedAt).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold leading-snug text-cosmos-text">
                      {art.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-cosmos-text-muted">
                      {art.summary}
                    </p>
                  </div>
                  <a
                    href={art.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="cosmos-toon-btn mt-4 inline-flex items-center justify-center gap-1.5 bg-cosmos-elevated px-3 py-2 font-display text-xs font-bold text-cosmos-cold hover:bg-cosmos-gold hover:text-cosmos-ink"
                  >
                    <span>Ler matéria completa</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
