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
  { label: "Planetas", href: "/" },
  { label: "Hoje no Espaço", href: "/hoje" },
  { label: "Universo", href: "/universo" },
  { label: "Exoplanetas", href: "/exoplanetas" },
  { label: "Quiz 3D", href: "/quiz" },
  { label: "Sobre", href: "/sobre" },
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
            ? "bg-[#071020]/88 backdrop-blur-xl shadow-cosmos-nav"
            : "bg-transparent"
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between border-b border-white/12 px-4 sm:h-[4.75rem] sm:px-6 lg:px-8">
          <Link
            href="/"
            className="flex items-center rounded-control py-1 text-cosmos-text transition-opacity hover:opacity-90"
            aria-label="Cosmos — Ir para o início"
          >
            <CosmosLogo size={22} customSrc={customLogoSrc} />
          </Link>

          <div className="hidden items-center gap-7 md:flex lg:gap-8">
            <nav aria-label="Navegação principal">
              <ul className="flex items-center gap-5 lg:gap-7">
                {NAV_ITEMS.map((item) => {
                  const active = isActiveRoute(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "relative inline-flex h-[4.75rem] items-center text-[13px] font-normal tracking-[0.02em] transition-colors duration-150",
                          active
                            ? "text-white"
                            : "text-cosmos-text-muted hover:text-white"
                        )}
                      >
                        {item.label}
                        {active &&
                          (prefersReducedMotion ? (
                            <span
                              aria-hidden="true"
                              className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-cosmos-cyan"
                            />
                          ) : (
                            <motion.span
                              layoutId="cosmos-nav-active-line"
                              aria-hidden="true"
                              transition={COSMOS_LINE_TRANSITION}
                              className="absolute inset-x-0 bottom-[-1px] h-[2px] bg-cosmos-cyan"
                            />
                          ))}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <Link
              href="/explorar"
              aria-current={isActiveRoute("/explorar") ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center justify-center rounded-full px-5 text-xs font-semibold tracking-[0.04em] transition-all duration-200",
                isActiveRoute("/explorar")
                  ? "bg-cosmos-cyan text-[#071020] shadow-[0_0_24px_rgba(56,217,245,0.45)]"
                  : "bg-white text-[#071020] shadow-[0_0_22px_rgba(255,255,255,0.22)] hover:bg-[#eef6ff] hover:shadow-[0_0_30px_rgba(255,255,255,0.38)]"
              )}
            >
              Explorar 3D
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
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-surface/80 text-cosmos-text transition-colors hover:border-cosmos-sky/40 hover:bg-cosmos-elevated md:hidden"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </svg>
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
              className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col border-l border-cosmos-border bg-cosmos-surface/95 p-5 backdrop-blur-xl"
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
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cosmos-border bg-cosmos-bg text-cosmos-text transition-colors hover:border-cosmos-sky/40"
                >
                  <svg
                    className="h-4 w-4"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12" />
                    <path d="M18 6l-12 12" />
                  </svg>
                </button>
              </div>

              <nav aria-label="Navegação mobile" className="mt-6 flex-1">
                <ul className="flex flex-col gap-1">
                  {[
                    ...NAV_ITEMS,
                    { label: "Explorar 3D", href: "/explorar" },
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
                              ? "bg-cosmos-deep/75 text-cosmos-sky"
                              : "text-cosmos-text-muted hover:bg-white/[0.04] hover:text-cosmos-text"
                          )}
                        >
                          <span>{item.label}</span>
                          {active && (
                            <span
                              aria-hidden="true"
                              className="h-1.5 w-1.5 rounded-full bg-cosmos-cyan"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>

              <p className="border-t border-cosmos-border pt-4 font-mono text-[11px] leading-relaxed text-cosmos-text-subtle">
                Observatório espacial interativo com dados abertos da NASA.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
