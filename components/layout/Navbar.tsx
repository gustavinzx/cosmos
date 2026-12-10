"use client";

import { ArrowUpRight, Gauge, Info, Menu, Search, X } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
} from "motion/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import { cn } from "@/lib/cn";
import {
  COSMOS_EASE,
  COSMOS_LINE_TRANSITION,
  drawerOverlayVariants,
  drawerPanelVariants,
} from "@/lib/motion";

interface NavItem {
  label: string;
  href: string;
}

/**
 * Cabeçalho global idêntico às 11 telas de referência:
 * Logo COSMOS à esquerda, 6 rotas centrais com sublinhado luminoso azul no ativo,
 * e botões circulares utilitários discretos à direita.
 */
const NAV_ITEMS: readonly NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Explorar 3D", href: "/explorar" },
  { label: "Hoje no espaço", href: "/hoje" },
  { label: "Universo", href: "/universo" },
  { label: "Exoplanetas", href: "/exoplanetas" },
  { label: "Quiz 3D", href: "/quiz" },
];

export interface NavbarProps {
  customLogoSrc?: string | null;
}

export function Navbar({ customLogoSrc }: NavbarProps) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const { liteMode, toggleLiteMode } = useObservatory();

  const [hidden, setHidden] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hasFocusInside, setHasFocusInside] = useState(false);

  const lastScrollY = useRef(0);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const wasDrawerOpen = useRef(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const previous = lastScrollY.current;
    const delta = latest - previous;
    lastScrollY.current = latest;

    if (drawerOpen || hasFocusInside || latest < 68) {
      setHidden(false);
      return;
    }

    if (delta > 10) {
      setHidden(true);
    } else if (delta < -6) {
      setHidden(false);
    }
  });

  useEffect(() => {
    if (!drawerOpen) {
      if (wasDrawerOpen.current) {
        menuButtonRef.current?.focus();
      }
      wasDrawerOpen.current = false;
      return;
    }

    wasDrawerOpen.current = true;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [drawerOpen]);

  function isActiveRoute(href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <>
      <motion.header
        initial={false}
        animate={{
          y: hidden && !drawerOpen && !hasFocusInside ? "-115%" : "0%",
        }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.24, ease: COSMOS_EASE }
        }
        onFocusCapture={() => {
          setHasFocusInside(true);
          setHidden(false);
        }}
        onBlurCapture={(event) => {
          if (
            !event.currentTarget.contains(event.relatedTarget as Node | null)
          ) {
            setHasFocusInside(false);
          }
        }}
        className="fixed inset-x-0 top-0 z-40 border-b border-cosmos-border/70 bg-cosmos-bg/85 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-[68px] max-w-content items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center rounded-full py-1 text-cosmos-text transition-opacity hover:opacity-90"
            aria-label="Cosmos — Ir para o início"
          >
            <CosmosLogo size={26} customSrc={customLogoSrc} />
          </Link>

          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex items-center gap-5 lg:gap-7">
              {NAV_ITEMS.map((item) => {
                const active = isActiveRoute(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex h-[68px] items-center text-[13px] font-medium transition-colors duration-150",
                        active
                          ? "font-semibold text-cosmos-text"
                          : "text-cosmos-text-muted hover:text-cosmos-text"
                      )}
                    >
                      {item.label}
                      {active &&
                        (prefersReducedMotion ? (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-cosmos-accent"
                          />
                        ) : (
                          <motion.span
                            layoutId="cosmos-nav-active-line"
                            aria-hidden="true"
                            transition={COSMOS_LINE_TRANSITION}
                            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-cosmos-accent shadow-[0_0_12px_rgba(77,166,255,0.85)]"
                          />
                        ))}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Ações rápidas circulares à direita (como na referência) */}
          <div className="hidden items-center gap-2 md:flex">
            <Link
              href="/exoplanetas"
              aria-label="Pesquisar exoplanetas e catálogos"
              title="Pesquisar exoplanetas"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cosmos-border/80 bg-cosmos-surface/75 text-cosmos-text-muted transition-colors hover:border-cosmos-accent/50 hover:text-cosmos-text"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={toggleLiteMode}
              aria-pressed={liteMode}
              aria-label={`Modo leve 3D: ${liteMode ? "ativado" : "desativado"}`}
              title={`Modo leve: ${liteMode ? "ON" : "OFF"}`}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                liteMode
                  ? "border-cosmos-accent bg-cosmos-cta/25 text-cosmos-accent"
                  : "border-cosmos-border/80 bg-cosmos-surface/75 text-cosmos-text-muted hover:border-cosmos-accent/50 hover:text-cosmos-text"
              )}
            >
              <Gauge className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <Link
              href="/sobre"
              aria-label="Sobre o projeto Cosmos"
              title="Sobre o Cosmos"
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                pathname === "/sobre"
                  ? "border-cosmos-accent bg-cosmos-cta/25 text-cosmos-accent"
                  : "border-cosmos-border/80 bg-cosmos-surface/75 text-cosmos-text-muted hover:border-cosmos-accent/50 hover:text-cosmos-text"
              )}
            >
              <Info className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-controls="cosmos-mobile-drawer"
            aria-label={
              drawerOpen
                ? "Fechar menu de navegação"
                : "Abrir menu de navegação"
            }
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface text-cosmos-text transition-colors hover:border-cosmos-border-strong md:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              variants={drawerOverlayVariants}
              initial={prefersReducedMotion ? false : "hidden"}
              animate="visible"
              exit={prefersReducedMotion ? undefined : "exit"}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-cosmos-bg/85 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.div
              id="cosmos-mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Menu de navegação"
              variants={drawerPanelVariants}
              initial={prefersReducedMotion ? false : "hidden"}
              animate="visible"
              exit={prefersReducedMotion ? undefined : "exit"}
              className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-cosmos-border bg-cosmos-surface p-6"
            >
              <div className="flex items-center justify-between border-b border-cosmos-border pb-4">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="text-cosmos-text"
                >
                  <CosmosLogo size={22} customSrc={customLogoSrc} />
                </Link>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Fechar menu de navegação"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-bg text-cosmos-text transition-colors hover:border-cosmos-border-strong"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Navegação mobile" className="mt-6 flex-1">
                <ul className="flex flex-col gap-1.5">
                  {[
                    ...NAV_ITEMS,
                    { label: "Sobre o Cosmos", href: "/sobre" },
                  ].map((item) => {
                    const active = isActiveRoute(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between rounded-control px-3.5 py-3 text-sm font-medium transition-colors",
                            active
                              ? "border border-cosmos-accent/45 bg-cosmos-cta/20 text-cosmos-text"
                              : "text-cosmos-text-muted hover:bg-cosmos-elevated hover:text-cosmos-text"
                          )}
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight
                            className="h-3.5 w-3.5 opacity-60"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <p className="border-t border-cosmos-border pt-4 text-xs leading-relaxed text-cosmos-text-muted">
                Explore. Aprenda. Descubra. Dados científicos abertos da NASA.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
