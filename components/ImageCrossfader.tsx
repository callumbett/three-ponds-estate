"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type TouchEvent,
} from "react";

export type CrossfadeImage = { src: string; alt: string };

type Props = {
  images: CrossfadeImage[];
  /**
   * Time spent on each image before crossfading to the next. Default
   * 4000ms — slow enough to read each frame, fast enough to feel alive.
   */
  intervalMs?: number;
  /**
   * Delay before this crossfader starts cycling (ms). Useful for
   * staggering several crossfaders so they don't all switch at once.
   */
  startDelayMs?: number;
  /**
   * Crossfade duration (ms). Default 700ms.
   */
  fadeDurationMs?: number;
  /**
   * If true, visitors can step through manually:
   *   - pointer devices: prev / next chevrons on the left and right edges
   *   - touch devices: horizontal swipe, with small position dots
   * Auto-advance still runs in the background and resets after each
   * manual step.
   */
  showControls?: boolean;
  /**
   * Forwarded to next/image — preload-priority for above-the-fold use.
   */
  priority?: boolean;
  /**
   * Forwarded to next/image — responsive `sizes` hint.
   */
  sizes?: string;
  className?: string;
  imageClassName?: string;
};

/** Swipe recognition thresholds (touch). */
const SWIPE_MIN_DISTANCE = 40; // px — a deliberate drag
const SWIPE_MIN_FLICK_DISTANCE = 20; // px — a short but fast flick…
const SWIPE_MIN_VELOCITY = 0.3; // px/ms — …counts if it's this fast
const SWIPE_HORIZONTAL_BIAS = 1.2; // |dx| must beat |dy| by this factor

/** Small directional drift on manual steps so the eye reads "next" vs "previous". */
const MANUAL_DRIFT_PX = 14;

/**
 * Auto-cycling image crossfader. Renders one image at a time and
 * crossfades to the next on a steady interval. Designed for fixed-shape
 * containers (pod archways, story circle, etc.) where a sliding
 * carousel would break the shape.
 *
 * Behaviour:
 *   - Pauses while the visitor hovers (pointer) or touches (touch) it.
 *   - Reduced motion: no auto-advance and no fade; manual steps are
 *     instant (MotionConfig also drops the directional drift).
 *   - Returns null gracefully if `images` is empty.
 *   - Optional manual controls (`showControls`): chevrons on pointer
 *     devices, swipe + dots on touch devices.
 *   - Usually lives inside a wrapping <Link>: a swipe or chevron click
 *     never triggers the link; a plain tap still does.
 */
export default function ImageCrossfader({
  images,
  intervalMs = 4000,
  startDelayMs = 0,
  fadeDurationMs = 700,
  showControls = false,
  priority = false,
  sizes,
  className = "",
  imageClassName = "object-cover",
}: Props) {
  const [index, setIndex] = useState(0);
  // -1 = stepped back, 1 = stepped forward, 0 = auto-advance (no drift).
  const [direction, setDirection] = useState<-1 | 0 | 1>(0);
  const [isPaused, setIsPaused] = useState(false);
  // `tick` lets manual navigation reset the auto-advance interval.
  const [tick, setTick] = useState(0);
  const reduceMotion = useReducedMotion() ?? false;

  const touchStart = useRef<{ x: number; y: number; t: number } | null>(null);
  // Set when a touch ended as a swipe, so the click the browser fires
  // afterwards doesn't follow the surrounding <Link>.
  const swallowNextClick = useRef(false);

  useEffect(() => {
    if (reduceMotion || isPaused || images.length <= 1) return;

    let intervalId: number | undefined;
    const timeoutId = window.setTimeout(() => {
      intervalId = window.setInterval(() => {
        setDirection(0);
        setIndex((i) => (i + 1) % images.length);
      }, intervalMs);
    }, startDelayMs);

    return () => {
      window.clearTimeout(timeoutId);
      if (intervalId !== undefined) window.clearInterval(intervalId);
    };
  }, [images.length, intervalMs, startDelayMs, isPaused, reduceMotion, tick]);

  if (images.length === 0) return null;
  const fadeSeconds = (reduceMotion ? 0 : fadeDurationMs) / 1000;
  const hasMultiple = images.length > 1;
  const manual = showControls && hasMultiple;

  const step = (delta: -1 | 1) => {
    setDirection(delta);
    setIndex((i) => (i + delta + images.length) % images.length);
    setTick((t) => t + 1);
  };

  /**
   * Chevron click: step, and stop the click reaching the wrapping link.
   */
  const stepBy = (delta: -1 | 1) => (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    step(delta);
  };

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!manual || e.touches.length !== 1) return;
    swallowNextClick.current = false;
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY, t: performance.now() };
    setIsPaused(true);
  };

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current;
    touchStart.current = null;
    setIsPaused(false);
    if (!manual || !start) return;

    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    const dt = Math.max(performance.now() - start.t, 1);
    const absX = Math.abs(dx);

    const isHorizontal = absX > Math.abs(dy) * SWIPE_HORIZONTAL_BIAS;
    const isDrag = absX >= SWIPE_MIN_DISTANCE;
    const isFlick =
      absX >= SWIPE_MIN_FLICK_DISTANCE && absX / dt >= SWIPE_MIN_VELOCITY;

    if (isHorizontal && (isDrag || isFlick)) {
      swallowNextClick.current = true;
      // Only the click that immediately follows this swipe is swallowed;
      // if the browser doesn't fire one, don't eat the visitor's next tap.
      window.setTimeout(() => {
        swallowNextClick.current = false;
      }, 400);
      // Swipe left (finger moves left) → next photo, like any gallery.
      step(dx < 0 ? 1 : -1);
    }
  };

  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (swallowNextClick.current) {
      swallowNextClick.current = false;
      e.preventDefault();
      e.stopPropagation();
    }
  };

  return (
    <div
      // touch-pan-y: vertical page scrolling stays native; horizontal
      // gestures come to us as swipes.
      className={[
        "relative h-full w-full",
        manual ? "touch-pan-y" : "",
        className,
      ].join(" ")}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      onTouchCancel={() => {
        touchStart.current = null;
        setIsPaused(false);
      }}
      onClickCapture={onClickCapture}
    >
      <AnimatePresence initial={false}>
        <motion.div
          key={`xf-${index}`}
          initial={{ opacity: 0, x: direction * MANUAL_DRIFT_PX }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0 }}
          transition={{
            // Manual steps answer a gesture, so they're quicker than the
            // ambient auto-advance crossfade.
            duration: direction === 0 ? fadeSeconds : Math.min(fadeSeconds, 0.35),
            ease: [0.22, 1, 0.36, 1],
          }}
          className="absolute inset-0"
        >
          <Image
            src={images[index].src}
            alt={images[index].alt}
            fill
            sizes={sizes}
            quality={85}
            priority={priority && index === 0}
            className={imageClassName}
            draggable={false}
          />
        </motion.div>
      </AnimatePresence>

      {manual && (
        <>
          <CrossfaderArrow
            direction="prev"
            onClick={stepBy(-1)}
            label="Previous image"
          />
          <CrossfaderArrow
            direction="next"
            onClick={stepBy(1)}
            label="Next image"
          />
          <CrossfaderDots count={images.length} active={index} />
        </>
      )}
    </div>
  );
}

/**
 * White chevron — pointer devices only (hidden on touch screens, where
 * swiping replaces it). 28px glyph inside a 44px hit area; a drop-shadow
 * keeps the stroke legible on bright photo regions.
 */
function CrossfaderArrow({
  direction,
  onClick,
  label,
}: {
  direction: "prev" | "next";
  onClick: (e: MouseEvent<HTMLButtonElement>) => void;
  label: string;
}) {
  const isPrev = direction === "prev";
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={[
        "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center",
        isPrev ? "left-1.5" : "right-1.5",
        "[@media(hover:none)]:hidden",
        "text-parchment opacity-85 transition-opacity duration-200 ease-out",
        "hover:opacity-100 focus-visible:opacity-100",
        "[filter:drop-shadow(0_1px_6px_rgba(0,0,0,0.6))]",
        "focus-visible:outline focus-visible:outline-1 focus-visible:outline-parchment focus-visible:outline-offset-2 focus-visible:rounded-full",
      ].join(" ")}
    >
      <svg
        width="28"
        height="28"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        {isPrev ? (
          <path d="M15 18L9 12L15 6" strokeLinecap="round" strokeLinejoin="round" />
        ) : (
          <path d="M9 18L15 12L9 6" strokeLinecap="round" strokeLinejoin="round" />
        )}
      </svg>
    </button>
  );
}

/**
 * Position dots — touch devices only, so visitors can see there are more
 * photos to swipe to. Purely visual (the chevrons and swipe are the
 * controls), so hidden from assistive tech.
 */
function CrossfaderDots({ count, active }: { count: number; active: number }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-3 z-10 hidden justify-center gap-1.5 [@media(hover:none)]:flex"
    >
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className={[
            "h-1.5 w-1.5 rounded-full transition-opacity duration-200 ease-out",
            "bg-parchment [filter:drop-shadow(0_1px_3px_rgba(0,0,0,0.6))]",
            i === active ? "opacity-100" : "opacity-45",
          ].join(" ")}
        />
      ))}
    </div>
  );
}
