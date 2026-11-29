"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { LUXURY_EASE } from "@/lib/motion";

interface MotionProviderProps {
  children: ReactNode;
}

/**
 * Configures global Framer Motion defaults and respects OS reduced-motion preferences.
 */
export function MotionProvider({ children }: MotionProviderProps) {
  return (
    <MotionConfig
      reducedMotion="user"
      transition={{ duration: 0.45, ease: LUXURY_EASE }}
    >
      {children}
    </MotionConfig>
  );
}

