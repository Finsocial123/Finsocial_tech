"use client";

import { RefObject } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";

interface HeroIntroRefs {
  heroRef: RefObject<HTMLDivElement | null>;
  heroTitle: RefObject<HTMLHeadingElement | null>;
  heroDesc: RefObject<HTMLParagraphElement | null>;
  heroBtn: RefObject<HTMLButtonElement | null>;
}

export default function useHeroIntro({
  heroRef,
  heroTitle,
  heroDesc,
  heroBtn,
}: HeroIntroRefs) {
  useGSAP(
    () => {
      const tl = gsap.timeline({
        defaults: { ease: "power3.out" },
      });

      gsap.set([heroTitle.current, heroDesc.current, heroBtn.current], {
        autoAlpha: 0,
        y: 30,
      });

      tl.to(heroTitle.current, {
        autoAlpha: 1,
        y: 0,
        duration: 1,
      })
        .to(
          heroDesc.current,
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
          },
          "-=0.6"
        )
        .to(
          heroBtn.current,
          {
            autoAlpha: 1,
            y: 0,
            duration: 0.9,
          },
          "-=0.7"
        );
    },
    { scope: heroRef }
  );
}