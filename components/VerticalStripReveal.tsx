"use client";

import React, { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Welcome from "./Welcome";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const VerticalStripReveal = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const textRef = useRef<HTMLHeadingElement>(null);
  const stripsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const ctx = gsap.context(() => {
      // Create timeline for the strip animation
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            // Fade out text as strips appear
            if (self.progress > 0.3) {
              gsap.to(textRef.current, {
                opacity: Math.max(0, 1 - (self.progress - 0.3) * 2),
                duration: 0.1,
              });
            }
          },
        },
      });

      // Animate each strip individually
      const strips = stripsRef.current?.children;
      if (strips) {
        Array.from(strips).forEach((strip, index) => {
          const stripElement = strip as HTMLElement;
          gsap.set(stripElement, {
            scaleX: 0,
            transformOrigin: "left center",
          });
          tl.to(
            stripElement,
            {
              scaleX: 1,
              duration: 0.8,
              ease: "power2.inOut",
            },
            index * 0.1
          );
        });
      }

      // Hold final black state
      tl.to({}, { duration: 0.5 });
    }, containerRef);

    return () => {
      ctx.revert();
    };
  }, []);

  const strips = 6;

  return (
    <>
      {/* Main container with proper height for scrolling */}
      <div ref={containerRef} className="relative w-full h-screen overflow-hidden">
        {/* Video Background */}
        <div className="absolute inset-0 w-full h-screen">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            autoPlay
            muted
            loop
            playsInline
          >
            <source src="/new.mp4" type="video/mp4" />
            Your browser does not support the video tag.
          </video>

          {/* Top navigation lines (without logo/button now) */}
          <div className="absolute inset-0 w-full h-full flex">
            {/* Spacer for logo area */}
            <div className="flex items-start justify-start w-1/4 pl-4 pt-2" />
            {/* Divider */}
            <div className="h-full w-[1px] bg-white/30 mx-2" />
            {/* Products */}
            <div className="flex items-start justify-center w-1/4 pt-3 cursor-pointer">
              <div className="text-white text-sm font-bold z-30 relative group cursor-pointer">
                PRODUCTS
              </div>
            </div>
            {/* Divider */}
            <div className="h-full w-[1px] bg-white/30 mx-2" />
            {/* Investors */}
            <div className="flex items-start justify-center w-1/4 pt-3 cursor-pointer">
              <div className="text-white text-sm font-bold z-30 relative group cursor-pointer">
                INVESTORS
              </div>
            </div>
            {/* Divider */}
            <div className="h-full w-[1px] bg-white/30 mx-2" />
            {/* Spacer for Get Started area */}
            <div className="flex items-start justify-start w-1/4 pr-4 pt-2" />
          </div>

          {/* Text Overlay */}
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <h1
              ref={textRef}
              className="text-white text-[40vw] md:text-9xl font-bold tracking-wider select-none w-screen h-screen flex items-center justify-center"
              style={{
                fontFamily: "system-ui, -apple-system, sans-serif",
                textShadow: "0 0 20px rgba(0,0,0,0.5)",
              }}
            >
              FINSOCIAL
            </h1>
          </div>

          {/* Animated Strips Overlay */}
          <div ref={stripsRef} className="absolute inset-0 flex z-20">
            {Array.from({ length: strips }, (_, index) => (
              <div
                key={index}
                className="h-full bg-black border-r border-white/5 last:border-r-0"
                style={{
                  width: `${100 / strips}%`,
                  transformOrigin: "left center",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Next section */}
      <section className="relative z-20 min-h-screen">
        <Welcome />
      </section>
    </>
  );
};

export default VerticalStripReveal;
