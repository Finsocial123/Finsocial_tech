"use client";
import React from "react";
import { useEffect, useRef } from "react";
import gsap from "gsap";

const Carousal = () => {
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const textRefs = useRef<(HTMLDivElement | null)[]>([]);
  const images = [
    { image: "/assets/plug Ai/Host.jpg", details: "Desktop Hosting & Control" },
    {
      image: "/assets/plug Ai/Dashboard.jpg",
      details: "Monitoring Screen - Efficiently monitor live screens",
    },
    {
      image: "/assets/plug Ai/Teams.jpg",
      details: "Team Workspace Management",
    },
  ];

  useEffect(() => {
    const imgs = imgRefs.current;
    const texts = textRefs.current;

    // Initial styles
    gsap.set(imgs, {
      position: "absolute",
      top: "50%",
      left: "50%",
      xPercent: -50,
      yPercent: -50,
      transformOrigin: "center",
    });

    gsap.set(texts, {
      position: "absolute",
      bottom: "1%",
      left: "50%",
      xPercent: -50,
      opacity: 0,
    });

    // visual slot presets
    const visualStates = [
      {
        x: "-30vw",
        scale: 0.25,
        opacity: 0.35,
        filter: "blur(2px)",
        zIndex: 1,
      }, // left
      { x: "0vw", scale: 1, opacity: 1, filter: "blur(0px)", zIndex: 5 }, // center
      { x: "30vw", scale: 0.25, opacity: 0.35, filter: "blur(2px)", zIndex: 1 }, // right
    ];

    const rotate = () => {
      visualStates.unshift(visualStates.pop()!);
      imgs.forEach((img, i) => {
        gsap.to(img, {
          ...visualStates[i],
          duration: 1,
          ease: "power3.inOut",
        });
      });

      texts.forEach((txt, i) => {
        gsap.to(txt, {
          opacity: visualStates[i].zIndex === 5 ? 1 : 0,
          y: visualStates[i].zIndex === 5 ? 0 : 20,
          duration: 0.8,
          ease: "power2.out",
        });
      });
    };

    const loop = gsap.timeline({ repeat: -1, repeatDelay: 1 });
    loop.call(rotate).to({}, { duration: 4 });
  }, []);
  return (
    <div className="h-[90vh] text-center relative bg-white/5 rounded-3xl flex flex-col items-center justify-between bottom-6 mt-16 p-5">
      <h1 className="md:text-4xl text-xl font-bold text-white mt-1">
        The Next Generation Platform
      </h1>

      {/* Carousel Display Area */}
      <div className="relative w-full h-[80vh] flex items-center justify-center overflow-hidden">
        {images.map((item, i) => (
          <div key={i} className="absolute w-full h-full">
            <img
              ref={(el) => (imgRefs.current[i] = el)}
              src={item.image}
              alt={item.details}
              className="rounded-xl shadow-2xl  md:w-[700px] w-full md:h-[500px] object-cover border-4 border-white/10"
            />
            {/* Text positioned relative to the image */}
            <div
              ref={(el) => (textRefs.current[i] = el)}
              className="text-white md:text-lg text-base  font-medium px-4 pt-52 rounded-xl  pointer-events-none w-full text-center"
            >
              {item.details}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Carousal;
