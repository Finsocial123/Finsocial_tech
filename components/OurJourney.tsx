"use client";

import React, { useRef, useEffect, useState, useMemo } from "react";
import { gsap } from "gsap";
import { horizontalLoop, TimelineCard } from "./TimelineCard";

// ✅ No Club plugins needed — no gsap.registerPlugin call

interface Slide {
  heading: string;
  description: string;
  caption: string;
  timelineDate: { month: string; year: string };
}

const slidesData: Slide[] = [
  {
    heading: "AI Breakthroughs: Setting Industry Benchmarks",
    description:
      "Developed breakthrough generative AI models that set new industry benchmarks.",
    caption: "Layout nº001",
    timelineDate: { month: "02", year: "24" },
  },
  {
    heading: "Launching Hind AI: Revolutionizing Intelligent Automation",
    description:
      "Officially launched Hind AI, marking the beginning of a new era in intelligent automation and creative problem solving.",
    caption: "Layout nº001",
    timelineDate: { month: "04", year: "24" },
  },
  {
    heading: "Building Excellence: Forming Our World-Class AI Team",
    description:
      "Initiated the process of building a world-class team and deepening our AI research.",
    caption: "Layout nº001",
    timelineDate: { month: "05", year: "24" },
  },
  {
    heading: "Accelerating Innovation: Expanding Vision & Leadership",
    description:
      "Expanded our vision by hiring a dedicated team and welcoming new co-founders, accelerating innovation.",
    caption: "Layout nº002",
    timelineDate: { month: "06", year: "24" },
  },
  {
    heading: "Commitment to India: Establishing Finsocial Digital Systems",
    description:
      "Registered in India as Finsocial Digital Systems, cementing our commitment to local innovation.",
    caption: "Layout nº003",
    timelineDate: { month: "07", year: "24" },
  },
  {
    heading: "First Growth Milestone: Achieving a 10-Member Team",
    description:
      "Reached a pivotal milestone with a 10-member team, laying the foundation for rapid growth.",
    caption: "Layout nº004",
    timelineDate: { month: "09", year: "24" },
  },
  {
    heading: "Scaling Ambition: Growing to 25 Passionate Members",
    description:
      "Expanded our team to 25 passionate members, driving forward our research and development.",
    caption: "Layout nº005",
    timelineDate: { month: "12", year: "24" },
  },
];

const Slider: React.FC = () => {
  const sliderListRef = useRef<HTMLDivElement>(null);
  const monthStepsParentRef = useRef<HTMLDivElement>(null);
  const yearStepsParentRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const loopRef = useRef<TimelineCard | null>(null);

  const totalSlides = slidesData.length;
  const formattedTotal = totalSlides < 10 ? `0${totalSlides}` : totalSlides;

  const { monthStepElements, yearStepElements } = useMemo(() => {
    const monthElements = slidesData.map((slide, index) => (
      <h2
        key={index}
        data-slide-count="month-step"
        className="count-heading text-white text-[1em] leading-none m-0 w-[2ch]"
      >
        {slide.timelineDate.month}
      </h2>
    ));

    const yearElements = slidesData.map((slide, index) => (
      <h2
        key={index}
        data-slide-count="year-step"
        className="count-heading text-white text-[1em] leading-none m-0 w-[2ch]"
      >
        {slide.timelineDate.year}
      </h2>
    ));

    return { monthStepElements: monthElements, yearStepElements: yearElements };
  }, []);

  useEffect(() => {
    const slides = gsap.utils
      .toArray(slideRefs.current)
      .filter((e) => e !== null) as HTMLElement[];

    if (
      !slides.length ||
      !monthStepsParentRef.current ||
      !yearStepsParentRef.current
    )
      return;

    const allMonths = Array.from(
      monthStepsParentRef.current.children,
    ) as HTMLElement[];
    const allYears = Array.from(
      yearStepsParentRef.current.children,
    ) as HTMLElement[];

    slides[1]?.classList.add("active");

    const loop = horizontalLoop(slides as Element[], {
      paused: true,
      draggable: true,
      center: false,
      onChange: (element, index) => {
        slides.forEach((slide) => slide.classList.remove("active"));

        const nextSibling =
          (slides[index].nextElementSibling as HTMLElement) || slides[0];
        nextSibling.classList.add("active");

        const visualActiveIndex = slides.indexOf(nextSibling);
        setCurrentStepIndex(visualActiveIndex);

        gsap.to(allMonths, {
          y: `${-100 * visualActiveIndex}%`,
          ease: "power3",
          duration: 0.45,
        });

        gsap.to(allYears, {
          y: `${-100 * visualActiveIndex}%`,
          ease: "power3",
          duration: 0.45,
        });
      },
    });

    // ✅ loopRef is set right after horizontalLoop returns — buttons work now
    loopRef.current = loop;

    // Initial counter sync
    gsap.set(allMonths, { y: `${-100 * 1}%` });
    gsap.set(allYears, { y: `${-100 * 1}%` });
    setCurrentStepIndex(1);

    // Click handlers for individual slides
    slides.forEach((slide, i) => {
      slide.addEventListener("click", () => {
        loop.toIndex(i - 1, { ease: "power3", duration: 0.725 });
      });
    });

    return () => {
      // ✅ Correct cleanup — GSAP timelines use pause() not kill()
      gsap.killTweensOf(loop);
      loop.pause();
    };
  }, []);

  const handleNext = () => {
    loopRef.current?.next({ ease: "power3", duration: 0.725 });
  };

  const handlePrev = () => {
    loopRef.current?.previous({ ease: "power3", duration: 0.725 });
  };

  const ArrowSVG = ({ className = "" }: { className?: string }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="100%"
      viewBox="0 0 17 12"
      fill="none"
      className={`button-arrow flex-none w-[1em] h-[.75em] ${className}`}
    >
      <path
        d="M6.28871 12L7.53907 10.9111L3.48697 6.77778H16.5V5.22222H3.48697L7.53907 1.08889L6.28871 0L0.5 6L6.28871 12Z"
        fill="currentColor"
      />
    </svg>
  );

  return (
    <section className="justify-center items-center min-h-screen flex relative text-[1.1vw]">

      {/*
        Overlay: pointer-events-none so the drag on the slider track works
        underneath it. Buttons get pointer-events-auto to restore their clicks.
      */}
      <div className="overlay z-10 rounded-t-3xl bg-gradient-to-r from-black via-black/95 to-transparent justify-start items-center w-1/2 h-full pl-[2em] flex absolute inset-0 pointer-events-none">
        <div className="overlay-inner flex-col justify-between items-start h-[28.125em] flex">

          {/* Date Counter */}
          <div className="gap-x-[.2em] flex-row justify-start items-center font-pp-neue-corp text-[5.625em] font-bold flex">
            {/* Month column */}
            <div
              className="count-column h-[1em] overflow-hidden"
              ref={monthStepsParentRef}
            >
              {monthStepElements}
            </div>

            {/* Divider */}
            <div className="count-row-divider bg-white w-[2px] h-[.75em] rotate-[15deg]" />

            {/* Year column */}
            <div
              className="count-column h-[1em] overflow-hidden"
              ref={yearStepsParentRef}
            >
              {yearStepElements}
            </div>

            {/* Second divider */}
            {/* <div className="count-row-divider bg-white w-[2px] h-[.75em] rotate-[15deg]" /> */}
          </div>

          {/*
            Buttons: pointer-events-auto overrides the parent's none,
            so clicks register correctly even though the overlay is none.
          */}
          <div className="overlay-nav-row-custom gap-x-[2em] flex pointer-events-auto">
            <button
              aria-label="previous slide"
              data-slider="button-prev"
              onClick={handlePrev}
              className="button-custom bg-transparent text-white border border-solid border-white/20 hover:border-white/50 rounded-[.4em] justify-center items-center w-[4em] h-[4em] p-0 flex relative text-inherit transition-colors duration-200"
            >
              <ArrowSVG />
            </button>

            <button
              aria-label="next slide"
              data-slider="button-next"
              onClick={handleNext}
              className="button-custom bg-transparent text-white border border-solid border-white/20 hover:border-white/50 rounded-[.4em] justify-center items-center w-[4em] h-[4em] p-0 flex relative text-inherit transition-colors duration-200"
            >
              <ArrowSVG className="rotate-180" />
            </button>
          </div>

        </div>
      </div>

      {/* Slider Track */}
      <div className="main z-0 w-full h-full absolute inset-0 overflow-hidden">
        <div className="slider-wrap justify-start items-center w-full h-full flex">
          <div
            data-slider="list"
            className="slider-list flex-row justify-start items-stretch flex relative"
            ref={sliderListRef}
          >
            {slidesData.map((slide, index) => (
              <div
                key={index}
                data-slider="slide"
                className={`slider-slide flex-none w-[42.5em] h-[28em] px-[1.25em] relative transition-opacity duration-400 ${
                  index === 1 ? "active" : ""
                }`}
                ref={(el) => {
                  slideRefs.current[index] = el;
                }}
              >
                {/* Card */}
                <div
                  className="
                    slide-inner
                    rounded-[.8em]
                    w-full h-full
                    relative
                    overflow-hidden
                    backdrop-blur-sm
                    bg-white/5
                    border border-neutral-700
                    shadow-2xl
                    p-[2.5em]
                    flex flex-col
                    justify-center
                    select-none
                  "
                >
                  <div className="content-area">
                    <h3 className="text-white text-[1.8em] font-extrabold leading-tight mb-[.5em]">
                      {slide.heading}
                    </h3>
                    <p className="text-white/70 text-[1em] leading-relaxed">
                      {slide.description}
                    </p>
                  </div>

                  <div className="card-timeline-date z-10 self-end mt-auto pt-4">
                    <span className="text-neutral-500 font-bold text-[1em]">
                      MILESTONE DATE:
                    </span>
                    <span className="text-white font-bold text-[1.5em] ml-[.5em]">
                      {slide.timelineDate.month}/{slide.timelineDate.year}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </section>
  );
};

export default Slider;