"use client";

import { useBackground } from "./three/useBackground";

import WelcomeWrapper from "@/components/WelcomeWrapper";
import AIbillionLabs from "@/components/AIbillionLabs";
import AdvancedFusionModels from "@/components/AdvancedFusionModels";
import MAAFramework from "@/components/MAAFramework";
import Features from "@/components/Features";
import OurJourneySection from "@/components/OurJourneySection";
import CoreValues from "@/components/CoreValues";
import LoadingScreen from "@/components/LoadingScreen";
import { useAppSelector } from "@/store/hook";

export default function Home() {
  useBackground();
  const loading = useAppSelector((state) => state.loading);

  return (
    <>
      <LoadingScreen visible={loading} />

      <main className="relative min-h-screen text-white">
        <div id="overlay" className="relative z-10">
          <section className="min-h-screen flex items-center justify-center">
            <WelcomeWrapper />
          </section>

          <section className="h-full max-w-7xl mx-auto flex items-center justify-center">
            <AIbillionLabs />
          </section>

          <section className="h-full mt-10 max-w-7xl mx-auto flex items-center justify-center">
            <AdvancedFusionModels />
          </section>

          <section className="min-h-screen flex items-center justify-center">
            <MAAFramework />
          </section>

          {/*
            Features gets a higher stacking context than OurJourney.
            z-30 here means while Features is pinned and scrolling,
            it sits visually above OurJourney (which starts hidden anyway).
          */}
          <section
            className="min-h-screen flex items-center justify-center relative z-30"
          >
            <Features />
          </section>

          {/*
            OurJourney sits at z-20 — below Features while Features is active,
            but above CoreValues (z-10) so it pins cleanly.
            PinnedOurJourney sets visibility:hidden and reveals itself via
            ScrollTrigger.onEnter, so there is zero bleed-through.
          */}
          <section className="relative z-20">
            <OurJourneySection />
          </section>

          {/*
            CoreValues at z-10 — lowest of the three pinned sections.
            It scrolls in naturally on top of OurJourney after OurJourney unpins.
          */}
          <section className="min-h-screen hidden lg:flex items-center justify-center relative z-10">
            <CoreValues />
          </section>
        </div>
      </main>
    </>
  );
}