"use client";

import { RefObject, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/all";

gsap.registerPlugin(ScrollTrigger);

export default function useContactAnimations(
  rootRef: RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    if (!rootRef.current) return;

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px)",
        isMobile: "(max-width: 1023px)",
      },
      (context) => {
        const { isDesktop, isMobile } = context.conditions as {
          isDesktop: boolean;
          isMobile: boolean;
        };

        const workSection = rootRef.current?.querySelector(
          "[data-work=section]",
        ) as HTMLElement | null;
        if (!workSection) return;

        const workItems = Array.from(
          workSection.querySelectorAll("[data-work=item]"),
        ) as HTMLElement[];

        if (isMobile) {
          workItems.forEach((element) => {
            const itemBackground = element.querySelector(
              "[data-work=item-background]",
            ) as HTMLElement | null;

            const itemContainer = element.querySelector(
              "[data-work=item-container]",
            ) as HTMLElement | null;

            const itemOverlay = Array.from(
              element.querySelectorAll("[data-work=item-overlay]"),
            ) as HTMLElement[];

            const itemImages = Array.from(
              element.querySelectorAll("[data-work=item-image]"),
            ) as HTMLElement[];

            const lines = Array.from(
              element.querySelectorAll("[data-line]"),
            ) as HTMLElement[];

            gsap.set(element, {
              position: "relative",
              top: "auto",
              left: "auto",
              width: "100%",
              height: "auto",
              minHeight: "auto",
              clipPath: "none",
              xPercent: 0,
              yPercent: 0,
              clearProps: "transform",
            });

            if (itemContainer) {
              gsap.set(itemContainer, {
                xPercent: 0,
                clearProps: "transform",
              });
            }

            if (itemBackground) {
              gsap.set(itemBackground, {
                scale: 1,
                opacity: 1,
                filter: "brightness(0.55) blur(6px)",
                clearProps: "transform",
              });
            }

            if (itemOverlay.length) {
              gsap.set(itemOverlay, {
                opacity: 1,
                clearProps: "all",
              });
            }

            if (itemImages.length) {
              gsap.set(itemImages, {
                clearProps: "all",
              });
            }

            if (lines.length) {
              gsap.set(lines, {
                clearProps: "all",
              });
            }
          });

          gsap.set(workSection, {
            opacity: 1,
            clearProps: "transform",
          });

          const heroTexts = rootRef.current?.querySelector(".hero_texts");
          if (heroTexts) {
            gsap.to(heroTexts, {
              yPercent: -120,
              opacity: 0,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: heroTexts,
                start: "top top",
                end: "100% top",
                scrub: true,
              },
            });
          }

          requestAnimationFrame(() => {
            const header = rootRef.current?.querySelector(".header");
            if (header) {
              const heroSplit = new SplitText(header as any, {
                type: "chars, words",
              });

              gsap.from(heroSplit.chars, {
                yPercent: 100,
                duration: 0.6,
                ease: "expo.out",
                stagger: 0.04,
              });
            }
          });

          ScrollTrigger.refresh();
          return;
        }

        if (isDesktop) {
          const ghostContainer = document.createElement("div");
          ghostContainer.className = "ghost_work-container";
          workSection.appendChild(ghostContainer);

          const ghostItems = workItems.map(() => {
            const ghostItem = document.createElement("div");
            ghostItem.className = "ghost_work-item";
            ghostItem.style.cssText = "width:100%;height:180vh;";
            ghostContainer.appendChild(ghostItem);
            return ghostItem;
          });

          gsap.set(workItems, {
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            clipPath: "inset(0 0% 0 100%)",
          });

          const getBaseScrollTrigger = (ghostItem: Element) => ({
            trigger: ghostItem,
            scrub: true,
            start: "top bottom",
            end: "+200vh top",
          });

          const getImageInitialPosition = (
            index: number,
            imageIndex: number,
          ) => {
            const positions: Record<number, any> = {
              0: {
                scale: 0.8,
                y: index % 2 === 0 ? "175vh" : "-120vh",
                rotateZ: index % 2 === 0 ? "-5deg" : "5deg",
                zIndex: index % 2 === 0 ? 3 : 1,
              },
              1: {
                scale: 0.8,
                y: index % 2 === 0 ? "-225vh" : "300vh",
                zIndex: index % 2 === 0 ? 1 : 3,
                rotateZ: index % 2 === 0 ? "5deg" : "-5deg",
              },
              2: {
                scale: 0.8,
                y: index % 2 === 0 ? "300vh" : "-120vh",
                zIndex: 3,
                rotateZ: "5deg",
              },
              3: {
                scale: 0.8,
                y: index % 2 === 0 ? "-100vh" : "175vh",
                zIndex: 1,
                rotateZ: "-5deg",
              },
            };

            return positions[imageIndex] ?? { scale: 0.8 };
          };

          const getImageFinalPosition = (
            index: number,
            imageIndex: number,
          ) => ({
            scale: 1,
            y:
              index % 2 === 0
                ? imageIndex % 2 === 0
                  ? "2vh"
                  : "-2vh"
                : imageIndex % 2 === 0
                  ? "-2vh"
                  : "2vh",
            rotateZ:
              index % 2 === 0
                ? imageIndex % 2 === 0
                  ? "2.5deg"
                  : "-2.5deg"
                : imageIndex % 2 === 0
                  ? "-2.5deg"
                  : "2.5deg",
          });

          workItems.forEach((element, index) => {
            const lines = Array.from(
              element.querySelectorAll("[data-line]"),
            ) as HTMLElement[];

            const itemBackground = element.querySelector(
              "[data-work=item-background]",
            ) as HTMLElement | null;

            const itemContainer = element.querySelector(
              "[data-work=item-container]",
            ) as HTMLElement | null;

            const itemOverlay = Array.from(
              element.querySelectorAll("[data-work=item-overlay]"),
            ) as HTMLElement[];

            const itemImages = Array.from(
              element.querySelectorAll("[data-work=item-image]"),
            ) as HTMLElement[];

            if (itemBackground) gsap.set(itemBackground, { scale: 1.2 });
            if (itemContainer) gsap.set(itemContainer, { xPercent: 40 });

            gsap.to(element, {
              clipPath: "inset(0 0 0 0%)",
              scrollTrigger: getBaseScrollTrigger(ghostItems[index]),
            });

            if (itemContainer) {
              gsap.to(itemContainer, {
                xPercent: 0,
                scrollTrigger: getBaseScrollTrigger(ghostItems[index]),
              });
            }

            if (itemBackground) {
              gsap.to(itemBackground, {
                scale: 1,
                scrollTrigger: getBaseScrollTrigger(ghostItems[index]),
              });
            }

            [0, 1].forEach((i) => {
              const line = lines[i];
              if (!line) return;

              gsap.set(line, { zIndex: 2, opacity: 0.9 });

              gsap.from(line, {
                opacity: i === 0 ? 0.95 : 0.5,
                yPercent: i === 0 ? 125 : -125,
                ease: "power2.inOut",
                duration: 1.25,
                scrollTrigger: {
                  trigger: ghostItems[index],
                  scrub: true,
                  start: "-25% top",
                  end: "15% top",
                  toggleActions: "play reverse restart reverse",
                },
              });
            });

            itemImages.forEach((image, imageIndex) => {
              gsap.set(image, getImageInitialPosition(index, imageIndex));
              gsap.to(image, {
                ...getImageFinalPosition(index, imageIndex),
                scrollTrigger: {
                  trigger: ghostItems[index],
                  scrub: true,
                  start: "5% top",
                  end: "50% top",
                },
              });
            });

            if (itemBackground) {
              gsap.to(itemBackground, {
                filter: "brightness(0.2) blur(7.5px)",
                scrollTrigger: {
                  trigger: ghostItems[index],
                  scrub: true,
                  start: "20% top",
                  end: "55% top",
                },
              });
            }

            gsap.to(element, {
              xPercent: index === workItems.length - 1 ? 0 : -40,
              yPercent: index === workItems.length - 1 ? -40 : 0,
              scrollTrigger: {
                trigger: ghostItems[index],
                scrub: true,
                start: "100% bottom",
                toggleActions: "play reverse play reverse",
              },
            });

            gsap.to(itemOverlay, {
              opacity: 0.85,
              scrollTrigger: {
                trigger: ghostItems[index],
                scrub: true,
                start: "100% bottom",
                toggleActions: "play reverse play reverse",
              },
            });
          });

          gsap.to(workSection, {
            opacity: 0,
            scrollTrigger: {
              trigger: workSection,
              start: "bottom 90%",
              end: "bottom top",
              scrub: true,
            },
          });

          ScrollTrigger.create({
            trigger: workSection,
            start: "bottom 10%",
            onLeave: () => {
              gsap.set(workSection, { position: "relative", zIndex: 1 });
            },
          });

          const heroTexts = rootRef.current?.querySelector(".hero_texts");
          if (heroTexts) {
            gsap.to(heroTexts, {
              yPercent: -120,
              opacity: 0,
              ease: "power2.inOut",
              scrollTrigger: {
                trigger: heroTexts,
                start: "top top",
                end: "100% top",
                scrub: true,
              },
            });
          }

          requestAnimationFrame(() => {
            const header = rootRef.current?.querySelector(".header");
            if (header) {
              const heroSplit = new SplitText(header as any, {
                type: "chars, words",
              });

              gsap.from(heroSplit.chars, {
                yPercent: 100,
                duration: 0.6,
                ease: "expo.out",
                stagger: 0.04,
              });
            }
          });

          const contactSection = document.querySelector(".work_section");
          const nextSection = document.querySelector(".extra_section");
          const contactGlass = contactSection?.querySelector(".glass-bg");

          if (contactSection && nextSection && contactGlass) {
            gsap.set(nextSection, {
              clipPath: "inset(100% 0 0 0)",
              opacity: 0,
            });

            gsap
              .timeline({
                scrollTrigger: {
                  trigger: contactSection,
                  start: "bottom bottom",
                  end: "bottom top",
                  scrub: true,
                },
              })
              .to(contactGlass, {
                opacity: 0.12,
                filter: "blur(4px)",
                ease: "power1.inOut",
              })
              .to(
                contactSection,
                {
                  opacity: 1,
                  ease: "power1.inOut",
                },
                "<",
              )
              .to(
                nextSection,
                {
                  clipPath: "inset(0% 0 0 0)",
                  opacity: 1,
                  ease: "power1.inOut",
                },
                "<",
              );
          }

          ScrollTrigger.refresh();
        }
      },
    );

    return () => {
      mm.revert();
    };
  }, [rootRef]);
}