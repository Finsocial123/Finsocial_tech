"use client";

import { useRef, RefObject } from "react";
import { ArrowRight } from "lucide-react";
import useHeroIntro from "./hooks/useHeroIntro";

interface ContactHeroProps {
  workSectionRef: RefObject<HTMLElement | null>;
}

export default function ContactHero({ workSectionRef }: ContactHeroProps) {
  const heroRef = useRef<HTMLDivElement | null>(null);
  const heroTitle = useRef<HTMLHeadingElement | null>(null);
  const heroDesc = useRef<HTMLParagraphElement | null>(null);
  const heroBtn = useRef<HTMLButtonElement | null>(null);

  useHeroIntro({
    heroRef,
    heroTitle,
    heroDesc,
    heroBtn,
  });

  const handleExplore = () => {
    if (!workSectionRef.current) return;
    workSectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      ref={heroRef}
      className="min-h-screen flex flex-col items-center justify-center px-4 text-center -translate-y-10 md:-translate-y-14"
    >
      <h2
        ref={heroTitle}
        className="text-4xl md:text-6xl font-bold text-white opacity-0"
      >
        Join Our Team
      </h2>

      <p
        ref={heroDesc}
        className="mt-4 text-gray-300 text-lg md:text-xl max-w-xl opacity-0"
      >
        Be part of a team shaping the future of AI-powered finance.
      </p>

      <button
        ref={heroBtn}
        onClick={handleExplore}
        className="group mt-6 px-8 py-3 flex items-center bg-blue-700 hover:bg-blue-600 text-white rounded-full opacity-0 transition-all duration-300 hover:translate-x-2 hover:gap-3"
      >
        <span>Explore Opportunities</span>
        <div className="w-0 overflow-hidden group-hover:w-6 transition-all duration-300 ease-out">
          <ArrowRight className="w-5 h-5 text-white -translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300" />
        </div>
      </button>
    </section>
  );
}