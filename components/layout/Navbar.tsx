"use client";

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

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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
    setScrolled(latest > 24);

    if (drawerOpen || hasFocusInside || latest < 64) {
      setHidden(false);
      return;
    }

    if (delta > 8) {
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
          y: hidden && !drawerOpen && !hasFocusInside ? "-125%" : "0%",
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
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-colors duration-200",
          scrolled || pathname !== "/"
            ? "bg-cosmos-bg/82 backdrop-blur-md"
            : "bg-gradient-to-b from-cosmos-bg/75 to-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between border-b border-cosmos-border/90 px-4 sm:h-[4.5rem] sm:px-6 lg:px-8">
          {/* Marca geométrica + COSMOS em Unbounded + OBS · NASA */}
          <Link
            href="/"
            className="flex items-center rounded-control py-1 text-cosmos-text transition-colors hover:text-white"
            aria-label="Cosmos — Ir para o início"
          >
            <CosmosLogo size={24} customSrc={customLogoSrc} showSubtitle />
          </Link>

          {/* Navegação desktop em Martian Mono com sublinhado solar no item ativo */}
          <nav aria-label="Navegação principal" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {NAV_ITEMS.map((item) => {
                const active = isActiveRoute(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "relative inline-flex items-center py-2 font-mono text-[12px] tracking-[0.015em] transition-colors duration-150",
                        active
                          ? "text-cosmos-text"
                          : "text-cosmos-text-muted hover:text-cosmos-text"
                      )}
                    >
                      {item.label}
                      {active &&
                        (prefersReducedMotion ? (
                          <span
                            aria-hidden="true"
                            className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-cosmos-accent"
                          />
                        ) : (
                          <motion.span
                            layoutId="cosmos-nav-active-line"
                            aria-hidden="true"
                            transition={COSMOS_LINE_TRANSITION}
                            className="absolute inset-x-0 -bottom-[1px] h-[1.5px] bg-cosmos-accent"
                          />
                        ))}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Botão menu mobile (ícone funcional) */}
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-surface text-cosmos-text transition-colors hover:border-cosmos-border-strong hover:bg-cosmos-elevated md:hidden"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="square"
              aria-hidden="true"
            >
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
          </button>
        </div>
      </motion.header>

      {/* Drawer mobile acessível */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              variants={drawerOverlayVariants}
              initial={prefersReducedMotion ? false : "hidden"}
              animate="visible"
              exit={prefersReducedMotion ? undefined : "exit"}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-cosmos-bg/85 backdrop-blur-xs"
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
              className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-cosmos-border bg-cosmos-surface p-5"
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-control border border-cosmos-border bg-cosmos-bg text-cosmos-text transition-colors hover:border-cosmos-border-strong hover:bg-cosmos-elevated"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="square"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12" />
                    <path d="M18 6l-12 12" />
                  </svg>
                </button>
              </div>

              <nav aria-label="Navegação mobile" className="mt-6 flex-1">
                <ul className="divide-y divide-cosmos-border/70">
                  {NAV_ITEMS.map((item) => {
                    const active = isActiveRoute(item.href);
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          onClick={() => setDrawerOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "block border-l-2 py-3.5 pl-3.5 text-base transition-colors",
                            active
                              ? "border-cosmos-accent font-medium text-cosmos-text"
                              : "border-transparent text-cosmos-text-muted hover:border-cosmos-border-strong hover:text-cosmos-text"
                          )}
                        >
                          {item.label}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <p className="border-t border-cosmos-border pt-4 font-mono text-[11px] leading-relaxed text-cosmos-text-subtle">
                Observatório educativo com dados abertos da NASA.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
