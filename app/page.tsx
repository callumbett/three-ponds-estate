import type { Metadata } from "next";
import { buildOpenGraph } from "@/lib/seo";
import Hero from "@/components/Hero";
import StatsStrip from "@/components/StatsStrip";
import PodSection from "@/components/PodSection";
import Reviews from "@/components/Reviews";
import CTA from "@/components/CTA";

// Explicit per-page metadata so Google sees a unique og:url and og:title
// for the homepage rather than inheriting the root-layout defaults.
export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: buildOpenGraph({
    path: "/",
    title: "Three Ponds Estate | Accommodation in Temora, NSW",
    description:
      "Boutique accommodation in Temora, NSW: three private Scandinavian-style pods in open Riverina country, 500 m from the Temora Aviation Museum.",
  }),
};

/**
 * Homepage section order (top → bottom):
 *
 *   Hero        — editorial masthead
 *   StatsStrip  — 3 / 1.8 km / 500 m / 3 mins
 *   PodSection  — three archways, the three pods
 *   Reviews     — Google / Airbnb / Booking.com aggregator
 *   CTA         — "The country is wide. Settle into your place within it." closing
 *
 * `components/Story.tsx` and `components/Amenities.tsx` are no longer
 * used on the homepage but are left in the codebase in case we want
 * to bring them back. Their data + photos are intact.
 */
export default function Home() {
  return (
    <>
      <Hero />
      <StatsStrip />
      <PodSection />
      <Reviews />
      <CTA />
    </>
  );
}
