'use client';

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface ScrollAnimationOptions {
  trigger?: string | HTMLElement;
  start?: string;
  end?: string;
  scrub?: boolean | number;
  snap?: number | string | object;
  pin?: boolean;
  anticipatePin?: number;
  onUpdate?: (self: ScrollTrigger) => void;
  onEnter?: (self: ScrollTrigger) => void;
  onLeave?: (self: ScrollTrigger) => void;
}

export const useScrollAnimation = (
  animation: gsap.TweenVars,
  options: ScrollAnimationOptions = {}
) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const {
      trigger = ref.current,
      start = "top 80%",
      end = "bottom 20%",
      scrub = false,
      snap = false,
      pin = false,
      anticipatePin = 1,
      onUpdate,
      onEnter,
      onLeave,
    } = options;

    const scrollTriggerConfig: any = {
      trigger,
      start,
      end,
      scrub,
      pin,
      anticipatePin,
      onUpdate,
      onEnter,
      onLeave,
      animation: gsap.to(ref.current, animation),
    };

    if (snap) {
      scrollTriggerConfig.snap = snap;
    }

    const scrollTrigger = ScrollTrigger.create(scrollTriggerConfig);

    return () => scrollTrigger.kill();
  }, [animation, options]);

  return ref;
};

export const useParallaxEffect = (speed: number = 0.5) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const parallax = gsap.to(ref.current, {
      yPercent: -100 * speed,
      ease: "none",
      scrollTrigger: {
        trigger: ref.current,
        start: "top bottom",
        end: "bottom top",
        scrub: true,
      },
    });

    return () => parallax.scrollTrigger?.kill();
  }, [speed]);

  return ref;
};

export const useSmoothScaleAnimation = () => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const animation = gsap.fromTo(
      ref.current,
      { scale: 0.8, opacity: 0 },
      {
        scale: 1,
        opacity: 1,
        duration: 1.2,
        ease: "back.out(1.7)",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      }
    );

    return () => animation.scrollTrigger?.kill();
  }, []);

  return ref;
};

export const useStaggerAnimation = (stagger: number = 0.1) => {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const children = ref.current.children;
    if (children.length === 0) return;

    const animation = gsap.fromTo(
      children,
      { opacity: 0, y: 50 },
      {
        opacity: 1,
        y: 0,
        duration: 0.8,
        stagger,
        ease: "power2.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
      }
    );

    return () => animation.scrollTrigger?.kill();
  }, [stagger]);

  return ref;
};

// Utility for smooth section transitions
export const createSmoothSectionTransition = (
  sections: string[],
  options: {
    duration?: number;
    ease?: string;
    stagger?: number;
  } = {}
) => {
  const { duration = 1.5, ease = "power2.inOut", stagger = 0.2 } = options;

  sections.forEach((selector, index) => {
    const element = document.querySelector(selector);
    if (!element) return;

    gsap.fromTo(
      element,
      { opacity: 0, y: 100 },
      {
        opacity: 1,
        y: 0,
        duration,
        ease,
        delay: index * stagger,
        scrollTrigger: {
          trigger: element,
          start: "top 85%",
          toggleActions: "play none none reverse",
        },
      }
    );
  });
};

export default {
  useScrollAnimation,
  useParallaxEffect,
  useSmoothScaleAnimation,
  useStaggerAnimation,
  createSmoothSectionTransition,
};