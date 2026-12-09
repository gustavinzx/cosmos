import type { Transition, Variants } from "motion/react";

/**
 * Constantes e variantes oficiais de movimento do Cosmos (ver DESIGN.md §6).
 * Apenas `opacity` e `transform` são animados; respeita `prefers-reduced-motion`.
 */

export const COSMOS_EASE = [0.22, 1, 0.36, 1] as const;
export const COSMOS_EASE_OUT = [0.16, 1, 0.3, 1] as const;

export const COSMOS_DURATION = {
  fast: 0.14,
  normal: 0.24,
  page: 0.28,
  reveal: 0.32,
  travel: 0.95,
} as const;

export const COSMOS_TRAVEL_TRANSITION: Transition = {
  duration: COSMOS_DURATION.travel,
  ease: COSMOS_EASE,
};

export const COSMOS_LINE_TRANSITION: Transition = {
  duration: 0.22,
  ease: COSMOS_EASE,
};

export const COSMOS_VIEWPORT = {
  once: true,
  amount: 0.15,
} as const;

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      duration: COSMOS_DURATION.normal,
      ease: COSMOS_EASE,
    },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: COSMOS_DURATION.reveal,
      ease: COSMOS_EASE,
    },
  },
};

export const pageTransitionVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: COSMOS_DURATION.page,
      ease: COSMOS_EASE,
    },
  },
};

export const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.03,
    },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: COSMOS_DURATION.normal,
      ease: COSMOS_EASE,
    },
  },
};

export const drawerOverlayVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.18, ease: COSMOS_EASE_OUT },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.14, ease: COSMOS_EASE_OUT },
  },
};

export const drawerPanelVariants: Variants = {
  hidden: { opacity: 0, x: "100%" },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.24, ease: COSMOS_EASE },
  },
  exit: {
    opacity: 0,
    x: "100%",
    transition: { duration: 0.18, ease: COSMOS_EASE_OUT },
  },
};
