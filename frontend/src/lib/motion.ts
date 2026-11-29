import type { Transition, Variants } from "framer-motion";

/**
 * Luxury editorial easing curve: smooth deceleration without bounce.
 */
export const LUXURY_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const TRANSITIONS = {
  fast: { duration: 0.25, ease: LUXURY_EASE } satisfies Transition,
  base: { duration: 0.45, ease: LUXURY_EASE } satisfies Transition,
  slow: { duration: 0.75, ease: LUXURY_EASE } satisfies Transition,
} as const;

export const FADE_UP_VARIANTS: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: TRANSITIONS.base,
  },
};

export const FADE_IN_VARIANTS: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: TRANSITIONS.base,
  },
};

export const STAGGER_CONTAINER_VARIANTS: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

