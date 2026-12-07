"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** Delay before the element animates in, in seconds. */
  delay?: number;
  /** How far the element travels in pixels. */
  distance?: number;
  /** Tailwind className passthrough. */
  className?: string;
  /** Use `false` for elements that should remain animated each time they enter view. */
  once?: boolean;
};

/**
 * Lightweight scroll-reveal wrapper. Reduced motion is handled globally by
 * MotionConfig (components/MotionProvider.tsx): the rise is dropped and only
 * the fade remains. Do NOT branch on useReducedMotion() here — the server
 * renders the hidden state, and a client-only branch left reduced-motion
 * visitors with permanently invisible content (Dec 2026 bug).
 *
 * Dec 2026 motion audit: use for photography / visual blocks only —
 * never around headings, body copy or utility pages (Terms, FAQ, Contact).
 * Defaults tightened from 900ms / 24px to 500ms / 12px.
 * Children gently float up and fade in as they enter the viewport.
 */
export default function MotionReveal({
  children,
  delay = 0,
  distance = 12,
  className,
  once = true,
}: Props) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: distance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.2, margin: "0px 0px -10% 0px" }}
      transition={{
        duration: 0.5,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {children}
    </motion.div>
  );
}
