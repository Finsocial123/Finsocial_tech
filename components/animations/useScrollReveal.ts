"use client";

import { RefObject, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function useScrollReveal(
  ref: RefObject<HTMLElement | null>
) {

  useEffect(() => {

    if (!ref.current) return;

    const ctx = gsap.context(() => {

      gsap.from(ref.current, {
        opacity: 0,
        y: 80,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 85%",
        },
      });

    }, ref);

    return () => ctx.revert();

  }, [ref]);

}