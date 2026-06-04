"use client";

import { useEffect, useRef, useState } from "react";

import ContactHero from "./ContactHero";
import ContactWorkSection from "./ContactWorkSection";
import useContactAnimations from "./hooks/useContactAnimations";
import ContactBackground from "./background/contact-background";

export default function ContactPageClient() {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const workSectionRef = useRef<HTMLElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useContactAnimations(rootRef);

  useEffect(() => {
    const handleScroll = () => {
      const heroHeight = window.innerHeight * 0.9;
      const y = window.scrollY;

      const progress = Math.max(0, Math.min(y / heroHeight, 1));
      setScrollProgress(progress);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <section className="relative min-h-screen isolate">
      <ContactBackground scrollProgress={scrollProgress} />

      <div ref={rootRef} className="relative z-10 overflow-x-hidden">
        <ContactHero workSectionRef={workSectionRef} />
        <ContactWorkSection sectionRef={workSectionRef} />
      </div>
    </section>
  );
}