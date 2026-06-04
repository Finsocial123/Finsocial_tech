'use client';

import { useEffect } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

interface SmoothScrollProviderProps {
  children: React.ReactNode;
}

export const SmoothScrollProvider = ({ children }: SmoothScrollProviderProps) => {
  useEffect(() => {
    // Enhanced smooth scrolling configuration
    const initSmoothScrolling = () => {
      // Set up global scroll behavior
      gsap.config({
        force3D: true,
        nullTargetWarn: false,
      });

      // Smooth scroll for anchor links
      const links = document.querySelectorAll('a[href^="#"]');
      links.forEach((link) => {
        link.addEventListener('click', (e) => {
          e.preventDefault();
          const targetId = link.getAttribute('href')?.substring(1);
          const target = document.getElementById(targetId || '');
          
          if (target) {
            gsap.to(window, {
              duration: 1.2,
              scrollTo: {
                y: target,
                offsetY: 80, // Account for fixed header
              },
              ease: "power2.inOut",
            });
          }
        });
      });

      // Enhanced scroll performance
      ScrollTrigger.config({
        autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
        limitCallbacks: true,
      });

      // Add cinematic scroll reveals for elements
      const revealElements = document.querySelectorAll('.scroll-reveal');
      revealElements.forEach((element) => {
        gsap.fromTo(element, 
          {
            opacity: 0,
            y: 100,
            scale: 0.95,
          },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.2,
            ease: "power2.out",
            scrollTrigger: {
              trigger: element,
              start: "top 85%",
              end: "bottom 15%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Parallax effects for background elements
      const parallaxElements = document.querySelectorAll('.parallax-bg');
      parallaxElements.forEach((element) => {
        gsap.to(element, {
          yPercent: -50,
          ease: "none",
          scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom top",
            scrub: 0.5,
          },
        });
      });

      // Smooth scale animations
      const scaleElements = document.querySelectorAll('.scale-on-scroll');
      scaleElements.forEach((element) => {
        gsap.fromTo(element,
          { scale: 0.8, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 1,
            ease: "back.out(1.7)",
            scrollTrigger: {
              trigger: element,
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      });

      // Stagger animations for multiple elements
      const staggerElements = document.querySelectorAll('.stagger-reveal');
      if (staggerElements.length > 0) {
        gsap.fromTo(staggerElements,
          { opacity: 0, y: 50 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: staggerElements[0],
              start: "top 80%",
              toggleActions: "play none none reverse",
            },
          }
        );
      }
    };

    // Initialize after DOM is ready
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initSmoothScrolling);
    } else {
      initSmoothScrolling();
    }

    return () => {
      ScrollTrigger.getAll().forEach(trigger => trigger.kill());
    };
  }, []);

  return <>{children}</>;
};

// Utility hook for smooth scrolling to elements
export const useSmoothScroll = () => {
  const scrollToElement = (
    target: string | HTMLElement,
    options?: {
      duration?: number;
      offset?: number;
      ease?: string;
    }
  ) => {
    const { duration = 1.2, offset = 80, ease = "power2.inOut" } = options || {};
    
    const element = typeof target === 'string' 
      ? document.querySelector(target) as HTMLElement
      : target;

    if (element) {
      gsap.to(window, {
        duration,
        scrollTo: {
          y: element,
          offsetY: offset,
        },
        ease,
      });
    }
  };

  const scrollToTop = (duration = 1) => {
    gsap.to(window, {
      duration,
      scrollTo: { y: 0 },
      ease: "power2.inOut",
    });
  };

  return { scrollToElement, scrollToTop };
};

export default SmoothScrollProvider;