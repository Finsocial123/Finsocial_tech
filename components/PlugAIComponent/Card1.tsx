"use client";
import React from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";
import ScrollTrigger from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const Card1 = () => {
  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const solutionCardRef = useRef<HTMLDivElement | null>(null);
  const problemCardRef = useRef<HTMLDivElement | null>(null);

  useGSAP(() => {
    let mm = gsap.matchMedia();

    mm.add("(min-width: 1024px)", () => {
      const solutionText = solutionCardRef.current?.querySelector(".content");
      const problemText = problemCardRef.current?.querySelector(".content");

      if (!problemText) return;
      if (!solutionText) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: cardContainerRef.current,
          start: "top top",
          end: "bottom bottom",
          // markers: true,
        },
      });

      tl.addLabel("first")
        .to(problemCardRef.current, {
          y: -80,
          duration: 0.8,
          ease: "power2.inOut",
        })
        .to(problemCardRef.current, {
          x: -50,
          duration: 1,
          ease: "power2.inOut",
        })
        .to(
          problemCardRef.current,
          {
            width: 400,
            duration: 1,
            ease: "power2.inOut",
          },
          "<"
        )
        .to(problemText, {
          opacity: 1,
          duration: 0.6,
          ease: "power2.out",
        })
        .to(
          solutionCardRef.current,
          {
            y: 80,
            duration: 0.8,
            ease: "power2.inOut",
          },
          "first"
        )
        // .add("second")
        .to(
          solutionCardRef.current,
          {
            x: 50,
            duration: 1,
            ease: "power2.inOut",
          },
          "first+=0.8"
        )
        .to(
          solutionCardRef.current,
          {
            width: 400,
            duration: 1,
            ease: "power2.inOut",
          },
          "<"
        )
        .to(
          solutionText,
          {
            opacity: 1,
            duration: 0.6,
            ease: "power2.out",
          },
          "first+=1.8"
        );
    });
  }, []);

  return (
    <>
      <div
        ref={cardContainerRef}
        className="h-screen w-full  flex justify-center items-center"
      >
        <div className="h-[90vh] bg-white/5 rounded-3xl p-8 lg:w-[80rem] w-full flex flex-col">
          <div className="text-center">
            <h1 className="lg:text-5xl md:text-3xl text-xl font-bold text-white mb-2">
              One Solution To
            </h1>
            <h1 className="lg:text-5xl md:text-3xl text-xl font-bold text-white">
              All Your Problems
            </h1>
          </div>
          <div className="mt-[10%] md:mt-12 lg:mt-[7.5rem] flex flex-col lg:flex-row gap-5 w-full justify-center items-center ">
            <div
              ref={problemCardRef}
              className="lg:w-[20%] md:w-[40%] w-full bg-black rounded-3xl lg:h-[18rem]  flex flex-col border border-gray-700 shadow-2xl lg:p-8 p-4"
            >
              <div className="flex flex-col  gap-3 items-start mb-1">
                <div className="flex gap-4">
                  {/* ICON (spans both Problem + Heading) */}
                  <div className="bg-red-500/20 p-1.5 rounded-lg row-span-2 h-fit">
                    <svg
                      className="w-4 h-4 text-red-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M6 18L18 6M6 6l12 12"
                      ></path>
                    </svg>
                  </div>

                  {/* TEXT */}
                  <span className="text-gray-300 font-medium">Problem</span>
                </div>

                <h2 className="lg:text-2xl text-lg font-bold  text-white">
                  AI Infra is expensive
                </h2>
              </div>
              <div className="content lg:opacity-0">
                <p className="text-gray-400 leading-relaxed">
                  Building and maintaining Al infrastructure often requires significant investment, technical expertise, and constant optimization - making it challenging for teams to scale efficiently
                </p>
              </div>
            </div>
            <div
              ref={solutionCardRef}
              className="lg:w-[20%] md:w-[40%] w-full bg-gradient-to-br from-blue-600 to-blue-700 rounded-3xl lg:p-8 p-4  lg:h-[18rem] flex flex-col shadow-2xl"
            >
              {/* Badge */}
              <div className="flex flex-col  gap-3 items-start mb-1">
                <div className="flex gap-4">
                  {/* ICON (spans both Problem + Heading) */}
                  <div className="bg-green-500 p-1.5 rounded-lg row-span-2 h-fit">
                    <svg
                      className="w-4 h-4 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M5 13l4 4L19 7"
                      ></path>
                    </svg>
                  </div>

                  {/* TEXT */}
                  <span className="text-gray-300 font-medium">Solution</span>
                </div>

                <h2 className="lg:text-2xl text-lg font-bold text-white">
                  One click AI deploy
                </h2>
              </div>

              {/* Content */}
              <div className="content lg:opacity-0">
                <p className="text-blue-100 leading-relaxed">
                 Deploy and scale your Al models instantly with a single click - no complex setup or costly infrastructure required.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Card1;
