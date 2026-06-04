"use client";

import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import OurJourney from "./OurJourney";

gsap.registerPlugin(ScrollTrigger);

export default function PinnedOurJourney() {
  const wrapperRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!wrapperRef.current) return;

    const section = wrapperRef.current;

    // Keep a reference to ONLY the trigger this component creates.
    // NEVER use ScrollTrigger.getAll() in cleanup — that kills every other
    // component's triggers (Features, CoreValues, etc.)
    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "+=250vh",
      pin: true,
      scrub: true,
      pinSpacing: true,
      // Hide this section while the Features section (which comes before it)
      // is still pinned and scrolling over us. We do this by watching when
      // this section enters the viewport for real.
      onEnter: () => {
        gsap.set(section, { visibility: "visible", opacity: 1 });
      },
      onLeaveBack: () => {
        // User scrolled back up past us — keep visible so Features doesn't
        // show a gap, but reduce opacity so Features overlay looks clean
        gsap.set(section, { opacity: 1 });
      },
    });

    // ✅ Only kill THIS component's trigger on unmount
    return () => {
      st.kill();
    };
  }, []);

  return (
    <section
      ref={wrapperRef}
      // visibility:hidden initially so it doesn't bleed through while
      // Features is pinned above it. ScrollTrigger.onEnter makes it visible.
      className="rounded-t-3xl relative"
      style={{ visibility: "hidden" }}
    >
      <OurJourney />
    </section>
  );
}