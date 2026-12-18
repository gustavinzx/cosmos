import type { Transition, Variants } from "motion/react";
import { COSMOS_MOTION } from "@/lib/design/tokens";

/**
 * Constantes e variantes oficiais de movimento do Cosmos (espelham `lib/design/tokens.ts`).
 * Apenas `opacity` e `transform` são animados; respeita `prefers-reduced-motion`.
 */

export const COSMOS_EASE = COSMOS_MOTION.easing.standard;
export const COSMOS_EASE_OUT = COSMOS_MOTION.easing.exit;
export const COSMOS_DURATION = COSMOS_MOTION.durationSec;

export const COSMOS_TRAVEL_TRANSITION: Transition = {
  duration: COSMOS_DURATION.travel,
  ease: COSMOS_EASE,
};

export const COSMOS_LINE_TRANSITION: Transition = {
  duration: COSMOS_DURATION.line,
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
    transition: { duration: COSMOS_DURATION.fast, ease: COSMOS_EASE_OUT },
  },
};

export const drawerPanelVariants: Variants = {
  hidden: { opacity: 0, x: "100%" },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: COSMOS_DURATION.normal, ease: COSMOS_EASE },
  },
  exit: {
    opacity: 0,
    x: "100%",
    transition: { duration: 0.18, ease: COSMOS_EASE_OUT },
  },
};
