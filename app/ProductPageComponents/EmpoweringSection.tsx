"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useEffect, useRef, useState } from "react";
gsap.registerPlugin(ScrollTrigger);

const EmpoweringSection = () => {
  const heroSectionRef = useRef<HTMLDivElement>(null);
  const globeImagesRef = useRef<(HTMLImageElement | null)[]>([]);

  const data = [
    { imageSrc: "/assets/products/globe1.png" },
    { imageSrc: "/assets/products/globe2.png" },
    { imageSrc: "/assets/products/globe3.png" },
    { imageSrc: "/assets/products/globe4.png" },
    { imageSrc: "/assets/products/globe5.png" },
    { imageSrc: "/assets/products/globe6.png" },
    { imageSrc: "/assets/products/globe7.png" },
  ];

  const [currentIndex, setCurrentIndex] = useState(0);
  const item = data[currentIndex];

  // --- 2. useEffect for the 2-Second Interval Animation ---
  useEffect(() => {
    // Set up the interval
    const intervalId = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % data.length);
    }, 2000);

    return () => {
      clearInterval(intervalId);
      ScrollTrigger.killAll();
    };
  }, []);
  return (
    <div
      ref={heroSectionRef}
      className="empowering-section relative z-[2] w-full h-screen  overflow-hidden flex flex-col items-center justify-center px-8"
    >
      <div className="text-center mb-10">
        <h1 className="text-2xl md:text-7xl font-bold text-white leading-tight">
          Empowering Traders,
          <br />
          <span className="bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            Maximizing Potential
          </span>
        </h1>
      </div>

      <div className="relative w-full max-w-3xl h-[450px]">
        <img
          // key={index}
          // ref={(el) => (globeImagesRef.current[index] = el)}
          src={item.imageSrc}
          className="absolute inset-0 w-full h-full object-contain transition-opacity duration-500"
        />
        {/* ))} */}
      </div>
    </div>
  );
};

export default EmpoweringSection;
