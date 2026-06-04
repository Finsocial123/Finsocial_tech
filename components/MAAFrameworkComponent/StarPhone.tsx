"use client";
import React from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

const Star = ({
  centerSvg = "/svg/ai-networking.svg",
  outerCircleSvg,
  className = "",
}: {
  centerSvg: string;
  outerCircleSvg?: string;
  className?: string;
}) => {
  const tl = useRef<gsap.core.Timeline | null>(null);

  const bgStar = useRef<HTMLImageElement | null>(null);
  const smallerCircles = useRef<HTMLImageElement | null>(null);

  useGSAP(() => {
    tl.current = gsap.timeline({ repeat: -1, repeatDelay: 0.5 });
    tl.current.to(smallerCircles.current, {
      rotation: 360,
      duration: 8,
      ease: "none",
      delay: 1,
    });

    gsap.to(bgStar.current, {
      rotation: 360,
      duration: 10,
      ease: "none",
      repeat: -1,
    });
  });
  return (
    <div className="relative w-[70%] flex">
      <img
        ref={bgStar}
        className="block w-full p-[5%]"
        src="/assets/Landing/MAAFramework/starBg.svg"
        alt=""
      />
      <div className="absolute inset-0 grid place-items-center">
        <div className="w-[25%] relative ">
          <img
            src={centerSvg}
            className="w-full h-full absolute p-[15%] "
            alt=""
          />
          <img
            className="w-full h-full"
            src={"/assets/Landing/MAAFramework/center-bg.svg"}
            alt=""
          />
        </div>
      </div>

      <img
        ref={smallerCircles}
        className="absolute z-10 top-[7%]"
        src={outerCircleSvg}
      />
    </div>
  );
};

export default Star;
