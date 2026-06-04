"use client";
import React, { useEffect, useState } from "react";

const AIbillionLabs = () => {
  const [hoveredBox, setHoveredBox] = useState<number | null>(null);
  const [isDesktop, setIsDesktop] = useState<boolean>(true);

  useEffect(() => {
    // set initial value and listen for changes so hover behavior is accurate on resize
    const mq = window.matchMedia("(min-width: 768px)");
    const handle = (e: MediaQueryListEvent | MediaQueryList) => {
      setIsDesktop(!!e.matches);
      setHoveredBox(null); // clear hover when switching breakpoints
    };

    handle(mq);
    if ("addEventListener" in mq) {
      mq.addEventListener("change", handle);
    } else {
      // @ts-ignore
      mq.addListener(handle);
    }

    const onResize = () => {
      // ensure fallback if matchMedia change doesn't fire in some envs
      setIsDesktop(window.innerWidth >= 768);
    };
    window.addEventListener("resize", onResize);

    return () => {
      if ("removeEventListener" in mq) {
        mq.removeEventListener("change", handle);
      } else {
        // @ts-ignore
        mq.removeListener(handle);
      }
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const boxData = [
    {
      id: 1,
      title: "Multilingual Mastery",
      icon: (
        <img
          src="/assets/Landing/Multi.png"
          alt="Puzzle"
          className="w-full h-full object-contain"
        />
      ),
      description:
        "Supporting 15 Indian languages to ensure culturally relevant interactions.",
    },
    {
      id: 2,
      title: "Tailored AI Solutions",
      icon: (
        <img
          src="/assets/Landing/Tailored.png"
          alt="Global"
          className="w-full h-full object-contain"
        />
      ),
      description:
        "Custom AI implementations designed specifically for your business needs.",
    },
    {
      id: 3,
      title: "Empowering Communities",
      icon: (
        <img
          src="/assets/Landing/empowering.png"
          alt="Network"
          className="w-full h-full object-contain"
        />
      ),
      description:
        "Building AI solutions that strengthen communities and create positive social impact.",
    },
    {
      id: 4,
      title: "Humanized reasoning",
      icon: (
        <img
          src="/assets/Landing/Humanized.png"
          alt="Brain"
          className="w-full h-full object-contain"
        />
      ),
      description:
        "AI that thinks and responds like humans, with emotional intelligence and contextual understanding.",
    },
    {
      id: 5,
      title: "Neural network",
      icon: (
        <img
          src="/assets/Landing/Neural.png"
          alt="Neural"
          className="w-full h-full object-contain"
        />
      ),
      description:
        "Advanced neural architectures that power our AI systems with deep learning capabilities.",
    },
    {
      id: 6,
      title: "Generative AI",
      icon: (
        <img
          src="/assets/Landing/Generative.png"
          alt="Sparkles"
          className="w-full h-full object-contain"
        />
      ),
      description:
        "Creative AI solutions that generate content, designs, and innovations to accelerate your processes.",
    },
  ];

  // helper to compute classes for cards. Now uses only 1-6 range.
  const getCardClasses = (boxId: number) => {
    // Determine the row for hover logic (1-3 or 4-6)
    const rowStart = boxId <= 3 ? 1 : 4;
    const rowEnd = boxId <= 3 ? 3 : 6;
    
    const hoveredInRow = hoveredBox && hoveredBox >= rowStart && hoveredBox <= rowEnd;
    const shouldHide =
      hoveredInRow && hoveredBox !== boxId && hoveredBox !== null;
    const isLeftOfHovered = hoveredInRow && hoveredBox! > boxId;
    const isRightOfHovered = hoveredInRow && hoveredBox! < boxId;

    // base classes
    let cls = "rounded-2xl bg-white/10 backdrop-blur-lg border border-white/30 shadow-xl p-6 h-36 lg:h-52 lg:w-52 w-full flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ease-in-out";

    if (shouldHide) cls += " opacity-0 scale-95";
    if (isLeftOfHovered) cls += " -translate-x-4";
    if (isRightOfHovered) cls += " translate-x-4";

    return cls;
  };

  return (
    <div className="w-full h-full flex flex-col items-center relative overflow-hidden py-8">
      {/* Glassmorphism bg */}
      <div className="absolute inset-0 rounded-3xl pointer-events-none"></div>

      <div className=" relative z-10 w-full max-w-5xl">
        {/* HEADING 1 */}
        <h1 className="text-white text-xl lg:text-4xl font-semibold text-center mb-2 lg:mb-0 px-4">
          AI for 1.5 Billion People
        </h1>

        {/* HEADING 2 (Mid title moved up for mobile flow) */}
        <div className="text-center mb-2 lg:my-3 px-4">
          <h2 className="text-white text-xl lg:text-4xl font-semibold">
            Foundational Reasoning Model
          </h2>
        </div>

        {/* COMBINED FEATURES GRID */}
        {/* Mobile: grid-cols-2 (3 rows of 2) | Desktop: md:grid-cols-3 (2 rows of 3) */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-8 lg:gap-12 px-4">
          {boxData.map((box) => {
            // Determine if it's the last box in the desktop row (3 or 6) for hover description positioning
            const isLastInDesktopRow = box.id === 3 || box.id === 6;
            
            // For mobile, no need for the col-span-2 hack. All boxes take 1 column.
            return (
              <div
                key={box.id}
                className="relative flex flex-col items-center"
              >
                <div
                  // Pass the box ID to the helper. Desktop columns (3 or 6) are still used for hover logic.
                  className={getCardClasses(box.id)}
                  onMouseEnter={() => isDesktop && setHoveredBox(box.id)}
                  onMouseLeave={() => isDesktop && setHoveredBox(null)}
                >
                  <div className="w-full h-28 flex items-center justify-center">
                    {box.icon}
                  </div>
                </div>

                {/* Hover description (desktop only). Positioned relative to this card. */}
                {isDesktop && hoveredBox === box.id && (
                  <div
                    className={`absolute top-0 ${
                      // Desktop: position description left if it's the last box in the row
                      isLastInDesktopRow ? "right-full mr-6 text-left" : "left-full ml-6"
                    } w-60 z-30 animate-fadeIn`}
                    style={{ pointerEvents: "none" }}
                  >
                    <p className="text-white text-base leading-relaxed mt-12">
                      {box.description}
                    </p>
                  </div>
                )}

                <h3 className="text-white text-sm font-medium text-center mt-4">
                  {box.title}
                </h3>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateX(12px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.22s ease-out;
        }
      `}</style>
    </div>
  );
};

export default AIbillionLabs;