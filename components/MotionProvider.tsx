"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/**
 * Site-wide motion settings.
 *
 * `reducedMotion="user"` makes every motion/react animation respect the
 * visitor's "reduce motion" OS setting: transform animations (slides,
 * scales, parallax) are dropped and opacity fades are kept. The CSS rule
 * in globals.css only covers CSS transitions — motion/react runs in JS,
 * so without this any component that forgot its own useReducedMotion()
 * check (the booking modal did) would still animate for those visitors.
 *
 * Added Dec 2026 (motion audit, critical finding).
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
