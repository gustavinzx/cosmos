"use client";

import { ArrowUpRight, Eye, Gauge, Info, Menu, Search, X } from "lucide-react";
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
import { AccessibilityControls } from "@/components/accessibility/AccessibilityControls";
import { useAccessibility } from "@/components/accessibility/AccessibilityProvider";
import { AccessibleDialog } from "@/components/game/hub/AccessibleDialog";
import { useObservatory } from "@/components/signature/ObservatoryProvider";
import { CosmosLogo } from "@/components/ui/CosmosLogo";
import { cn } from "@/lib/cn";
import {
  COSMOS_EASE,
  drawerOverlayVariants,
  drawerPanelVariants,
} from "@/lib/motion";

interface NavItem {
  label: string;
  href: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { label: "Nave 3D", href: "/" },
  { label: "Explorar 3D", href: "/explorar" },
  { label: "Hoje no espaço", href: "/hoje" },
  { label: "Universo", href: "/universo" },
  { label: "Exoplanetas", href: "/exoplanetas" },
  { label: "Cultura & Enigmas", href: "/cultura" },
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
  const { activeCount: a11yActiveCount } = useAccessibility();

  const [hidden, setHidden] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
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
        className="fixed inset-x-0 top-0 z-40 border-b border-cosmos-line/60 bg-cosmos-night/80 backdrop-blur-xl"
      >
        <div className="mx-auto flex h-[68px] max-w-content items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center rounded-control py-1 text-cosmos-text transition-transform hover:-translate-y-0.5"
            aria-label="Cosmos — Voltar à Nave 3D"
          >
            <CosmosLogo size={30} customSrc={customLogoSrc} showSubtitle />
          </Link>

          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex items-center gap-1 lg:gap-1.5">
              {NAV_ITEMS.map((item) => {
                const active = isActiveRoute(item.href);
                return (
                  <li key={item.href} className="shrink-0">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "inline-flex items-center whitespace-nowrap rounded-control border px-2.5 py-1.5 font-sans text-[13px] font-medium transition-colors duration-150 lg:px-3",
                        active
                          ? "border-cosmos-cold/40 bg-cosmos-elevated/85 text-cosmos-text"
                          : "border-transparent text-cosmos-text-muted hover:bg-cosmos-surface/70 hover:text-cosmos-text"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Controles discretos de utilidade */}
          <div className="hidden items-center gap-1.5 md:flex">
            <Link
              href="/exoplanetas"
              aria-label="Pesquisar exoplanetas e catálogos"
              title="Pesquisar exoplanetas"
              className="inline-flex h-8 w-8 items-center justify-center rounded-control border border-cosmos-line/70 bg-cosmos-surface/70 text-cosmos-text-muted transition-colors hover:border-cosmos-cold/40 hover:text-cosmos-text"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={toggleLiteMode}
              aria-pressed={liteMode}
              aria-label={`Modo leve 3D: ${liteMode ? "ativado" : "desativado"}`}
              title={`Modo leve: ${liteMode ? "ON" : "OFF"}`}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-control border transition-colors",
                liteMode
                  ? "border-cosmos-gold/50 bg-cosmos-gold/15 text-cosmos-gold"
                  : "border-cosmos-line/70 bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-cold/40 hover:text-cosmos-text"
              )}
            >
              <Gauge className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setA11yOpen(true)}
              aria-label={`Acessibilidade${a11yActiveCount > 0 ? ` (${a11yActiveCount} ativos)` : ""}`}
              title="Acessibilidade"
              className={cn(
                "relative inline-flex h-8 w-8 items-center justify-center rounded-control border transition-colors",
                a11yActiveCount > 0
                  ? "border-cosmos-gold/50 bg-cosmos-gold/15 text-cosmos-gold"
                  : "border-cosmos-line/70 bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-cold/40 hover:text-cosmos-text"
              )}
            >
              <Eye className="h-4 w-4" aria-hidden="true" />
              {a11yActiveCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-cosmos-cold"
                />
              )}
            </button>
            <Link
              href="/sobre"
              aria-label="Sobre o projeto Cosmos"
              title="Sobre o Cosmos"
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-control border transition-colors",
                pathname === "/sobre"
                  ? "border-cosmos-cold/45 bg-cosmos-elevated text-cosmos-cold"
                  : "border-cosmos-line/70 bg-cosmos-surface/70 text-cosmos-text-muted hover:border-cosmos-cold/40 hover:text-cosmos-text"
              )}
            >
              <Info className="h-4 w-4" aria-hidden="true" />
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-cosmos-line/70 bg-cosmos-surface/80 text-cosmos-text md:hidden"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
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
              className="fixed inset-0 bg-cosmos-ink/80 backdrop-blur-sm"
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
              className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-cosmos-line/70 bg-cosmos-night/95 p-6 backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-cosmos-line/60 pb-4">
                <Link
                  href="/"
                  onClick={() => setDrawerOpen(false)}
                  className="text-cosmos-text"
                >
                  <CosmosLogo size={26} customSrc={customLogoSrc} />
                </Link>

                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Fechar menu de navegação"
                  className="cosmos-toon-btn inline-flex h-9 w-9 items-center justify-center bg-cosmos-elevated text-cosmos-text"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <nav aria-label="Navegação mobile" className="mt-6 flex-1">
                <ul className="flex flex-col gap-2">
                  {[
                    ...NAV_ITEMS,
                    { label: "Mapa Galáctico 2D", href: "/mapa-universo" },
                    { label: "Expedições", href: "/expedicoes" },
                    { label: "Construa seu Foguete", href: "/foguete" },
                    { label: "Zoom Hubble & Webb", href: "/universo/zoom" },
                    {
                      label: "Calendário do Céu",
                      href: "/universo/calendario",
                    },
                    { label: "Meu Céu Agora", href: "/meu-ceu" },
                    { label: "Comparador", href: "/universo/comparador" },
                    { label: "Brasil no Espaço", href: "/brasil-no-espaco" },
                    { label: "Sobre o Cosmos", href: "/sobre" },
                    { label: "Privacidade", href: "/privacidade" },
                    { label: "Termos de Uso", href: "/termos" },
                    { label: "Responsáveis", href: "/responsaveis" },
                  ].map((item) => {
                    const active = isActiveRoute(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center justify-between rounded-control border px-3.5 py-2.5 font-sans text-sm font-medium transition-colors",
                            active
                              ? "border-cosmos-cold/40 bg-cosmos-elevated text-cosmos-text"
                              : "border-cosmos-line/40 bg-cosmos-surface/60 text-cosmos-text-muted hover:text-cosmos-text"
                          )}
                        >
                          <span>{item.label}</span>
                          <ArrowUpRight
                            className="h-4 w-4"
                            aria-hidden="true"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <div className="mt-4 border-t-2 border-cosmos-ink pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(false);
                    setA11yOpen(true);
                  }}
                  className="cosmos-toon-btn flex w-full items-center justify-between bg-cosmos-elevated px-3.5 py-2.5 font-display text-sm font-semibold text-cosmos-text"
                >
                  <span className="inline-flex items-center gap-2">
                    <Eye
                      className="h-4 w-4 text-cosmos-cold"
                      aria-hidden="true"
                    />
                    <span>
                      Acessibilidade
                      {a11yActiveCount > 0 ? ` (${a11yActiveCount})` : ""}
                    </span>
                  </span>
                </button>
              </div>

              <p className="mt-4 border-t-2 border-cosmos-ink pt-4 font-mono text-xs leading-relaxed text-cosmos-text-muted">
                Computador de bordo Cosmos · Dados públicos da NASA, JPL e NOAA.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {a11yOpen && (
        <AccessibleDialog
          ariaLabelledBy="cosmos-a11y-dialog-title"
          maxWidthClass="max-w-[560px]"
          onClose={() => setA11yOpen(false)}
        >
          <div className="mb-4 flex items-center justify-between gap-3 border-b-2 border-cosmos-ink pb-3">
            <h2
              id="cosmos-a11y-dialog-title"
              className="font-display text-xl font-bold text-cosmos-text"
            >
              Opções de Acessibilidade
            </h2>
            <button
              type="button"
              onClick={() => setA11yOpen(false)}
              aria-label="Fechar opções de acessibilidade"
              className="cosmos-toon-btn inline-flex h-8 w-8 items-center justify-center bg-cosmos-elevated text-cosmos-text hover:bg-cosmos-gold hover:text-cosmos-ink"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          <AccessibilityControls />
        </AccessibleDialog>
      )}
    </>
  );
}
