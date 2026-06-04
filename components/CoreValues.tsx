"use client";

import React, { useRef, useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const CoreValues = () => {
  const sectionRef   = useRef<HTMLDivElement | null>(null);
  const headingRef   = useRef<HTMLHeadingElement | null>(null);
  const paragraphRef = useRef<HTMLParagraphElement | null>(null);
  const cardRefs     = useRef<Array<HTMLDivElement | null>>([]);

  useEffect(() => {
    if (!sectionRef.current) return;

    // ── Give ScrollTrigger one tick to recalculate all pinned section
    //    heights (Features + OurJourney) before we register our triggers.
    //    Without this, CoreValues' trigger positions are measured before
    //    the pinSpacing from OurJourney is accounted for, so GSAP fires
    //    the animations at the wrong scroll position (usually too early
    //    or never at all).
    const rafId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();

      const ctx = gsap.context(() => {

        // ── Set initial state via GSAP, NOT via Tailwind class ──────────
        // The cards have opacity-0 removed from their className.
        // GSAP owns the initial state so ctx.revert() can fully clean up.
        gsap.set([headingRef.current, paragraphRef.current], {
          opacity: 0,
          y: 40,
          clipPath: "inset(0% 0% 100% 0%)",
        });

        gsap.set(cardRefs.current.filter(Boolean), {
          opacity: 0,
          y: 60,
          scale: 0.9,
        });

        // ── Heading + paragraph ──────────────────────────────────────────
        gsap.to([headingRef.current, paragraphRef.current], {
          opacity: 1,
          y: 0,
          clipPath: "inset(0% 0% 0% 0%)",
          ease: "power3.out",
          duration: 1.2,
          stagger: 0.2,
          scrollTrigger: {
            trigger: headingRef.current,
            start: "top 85%",
            end: "top 40%",
            scrub: 1,
            // Higher priority = recalculated after pinned sections above it
            refreshPriority: -1,
          },
        });

        // ── Cards ────────────────────────────────────────────────────────
        gsap.to(cardRefs.current.filter(Boolean), {
          opacity: 1,
          y: 0,
          scale: 1,
          ease: "back.out(1.2)",
          duration: 1.4,
          stagger: 0.15,
          scrollTrigger: {
            trigger: cardRefs.current[0],
            start: "top 90%",
            end: "top 40%",
            scrub: 1,
            refreshPriority: -1,
          },
        });

      }, sectionRef);

      // Store ctx on the ref so cleanup can reach it
      (sectionRef.current as any).__gsapCtx = ctx;
    });

    return () => {
      cancelAnimationFrame(rafId);
      // revert cleans up tweens AND the gsap.set() initial states
      (sectionRef.current as any)?.__gsapCtx?.revert();
    };
  }, []);

  return (
    <div ref={sectionRef} className="relative">
      <div className="relative overflow-hidden py-16 lg:py-24">
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 min-h-[auto] lg:min-h-[600px] mt-10">

            {/* LEFT SECTION */}
            <div className="w-full lg:w-1/2 text-center lg:text-left">
              <h1
                ref={headingRef}
                className="text-3xl md:text-3xl lg:text-5xl font-bold text-white mb-6 md:mb-8"
                // ✅ No opacity-0 class — GSAP sets initial state via gsap.set()
              >
                Our Core Values
              </h1>
              <p
                ref={paragraphRef}
                className="text-gray-300 text-sm md:text-base lg:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0"
              >
                We bring you a choice of advanced platforms built to match your
                business needs. Every solution combines our core value to
                support your success. Pick the one that fits your path forward.
              </p>
            </div>

            {/* RIGHT SECTION - CARD GRID */}
            <div className="w-full lg:w-1/2 flex justify-center">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 md:gap-8 relative w-full max-w-xl">

                {/* Column 1 */}
                <div className="flex flex-col gap-6">
                  <div
                    ref={(el) => (cardRefs.current[0] = el)}
                    // ✅ opacity-0 removed — GSAP owns initial opacity
                    className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-8 md:p-10 flex flex-col justify-center items-center text-center hover:bg-white/10 transition-all duration-300 group min-h-[220px] md:min-h-[260px]"
                  >
                    <h3 className="text-white text-xl md:text-3xl font-semibold">
                      Innovation
                    </h3>
                  </div>

                  <div
                    ref={(el) => (cardRefs.current[1] = el)}
                    className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-8 md:p-10 flex flex-col justify-center items-center text-center hover:bg-white/10 transition-all duration-300 group min-h-[220px] md:min-h-[260px]"
                  >
                    <h3 className="text-white text-xl md:text-3xl font-semibold">
                      Empowerment
                    </h3>
                  </div>
                </div>

                {/* Column 2 */}
                <div className="flex flex-col gap-6 sm:mt-10">
                  <div
                    ref={(el) => (cardRefs.current[2] = el)}
                    className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-8 md:p-10 flex flex-col justify-center items-center text-center hover:bg-white/10 transition-all duration-300 group min-h-[220px] md:min-h-[260px]"
                  >
                    <h3 className="text-white text-xl md:text-3xl font-semibold">
                      Integrity
                    </h3>
                  </div>

                  <div
                    ref={(el) => (cardRefs.current[3] = el)}
                    className="bg-white/5 backdrop-blur-lg rounded-3xl border border-white/10 p-8 md:p-10 flex flex-col justify-center items-center text-center hover:bg-white/10 transition-all duration-300 group min-h-[220px] md:min-h-[260px]"
                  >
                    <h3 className="text-white text-xl md:text-3xl font-semibold">
                      Inclusion
                    </h3>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default CoreValues;