"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { pods } from "@/lib/pods";
import ImageCrossfader from "./ImageCrossfader";
import SectionEyebrow from "./SectionEyebrow";

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Arch reveal — the site's one bespoke scroll moment (motion audit,
 * Dec 2026). Each pod's arch "rises" into view through its own shape:
 * a clip-path wipe from the ground up, so the curved top arrives last,
 * while the photograph inside settles from a slight zoom. Card text
 * below is NOT animated — it's simply there.
 *
 * Reduced motion: the wipe is instant and MotionConfig (see
 * components/MotionProvider.tsx) drops the scale. IMPORTANT: both the
 * `hidden` and `visible` states are always defined and the component
 * always animates to `visible` — never branch `initial` on
 * useReducedMotion(). The server can't know the visitor's setting, so
 * it renders `hidden`; branching on the client left reduced-motion
 * visitors stuck on the invisible server state (the Dec 2026 bug).
 */
function archVariants(reduce: boolean) {
  return {
    hidden: { clipPath: "inset(100% 0% 0% 0%)" },
    visible: (i: number) => ({
      clipPath: "inset(0% 0% 0% 0%)",
      transition: reduce
        ? { duration: 0 }
        : { duration: 0.9, ease: EASE, delay: i * 0.12 },
    }),
  };
}

const settleVariants = {
  hidden: { scale: 1.08 },
  visible: (i: number) => ({
    scale: 1,
    transition: { duration: 1.3, ease: EASE, delay: i * 0.12 },
  }),
};

export default function PodSection() {
  const reduce = useReducedMotion() ?? false;
  const arch = archVariants(reduce);

  return (
    <section id="pods" className="bg-parchment py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 sm:px-10">
        <div className="max-w-2xl">
          <SectionEyebrow>The Three Pods</SectionEyebrow>
          <h2 className="mt-5 font-serif text-4xl leading-tight sm:text-5xl">
            Three vantages on the same wide horizon.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-charcoal-soft">
            Each pod sits alone with its own deck and private parking, sharing
            only the fire pit and the long view. Pick the room that suits the
            time of day you want to keep.
          </p>
        </div>

        <div className="mt-16 grid gap-10 md:grid-cols-3">
          {pods.map((pod, idx) => {
            // Cycle the cover + every gallery shot for each card. Stagger
            // the start delays so the three cards don't all switch at once
            // — gives the row a more relaxed, breathing rhythm.
            const slideshowImages = [pod.cover, ...pod.gallery];
            const startDelayMs = idx * 1300;

            return (
              // The in-view trigger lives on the (unclipped) article and
              // propagates `visible` to the arch. It can't sit on the arch
              // itself: a fully clipped element reports no intersection,
              // so it would never reveal.
              <motion.article
                key={pod.slug}
                className="group flex flex-col"
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.25 }}
              >
                <Link href={`/stay/${pod.slug}`} className="block">
                  {/*
                   * Archway shape — top corners use a 50% radius so they
                   * curve to meet at the apex (Romanesque arch); the
                   * bottom is flat. Crossfading images live inside.
                   */}
                  <motion.div
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-t-full rounded-b-none bg-parchment-deep"
                    custom={idx}
                    variants={arch}
                  >
                    <motion.div
                      className="absolute inset-0"
                      custom={idx}
                      variants={settleVariants}
                    >
                    <div className="absolute inset-0 transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
                      <ImageCrossfader
                        images={slideshowImages}
                        intervalMs={4500}
                        startDelayMs={startDelayMs}
                        fadeDurationMs={800}
                        priority={idx === 0}
                        sizes="(min-width: 768px) 33vw, 100vw"
                        showControls
                      />
                    </div>
                    </motion.div>
                  </motion.div>

                  <div className="mt-6 flex items-baseline justify-between gap-4">
                    <h3 className="font-serif text-2xl text-charcoal">
                      {pod.name}
                    </h3>
                    <span className="metadata">
                      From AU${pod.fromAud}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-charcoal-soft">{pod.tagline}</p>
                  <p className="mt-4 text-sm leading-relaxed text-charcoal-soft/90">
                    {pod.intro}
                  </p>

                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-corten transition-[gap] duration-200 ease-out group-hover:gap-3">
                    Discover {pod.name.replace("The ", "")}
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <path
                        d="M5 12h14M13 6l6 6-6 6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                </Link>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
