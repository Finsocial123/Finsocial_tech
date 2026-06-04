import React from "react";
import StarPhone from "./StarPhone";
import GradientBorderPhone from "./GradientBorderPhone";

const textInfo = [
  {
    header: " Holistic Understanding",
    text1: "Clear and Thoughtful Context Interpretation",
    text2: "Cultural and Situational Awareness",
    text3: "Carefully Targeted Results",
    svg1: "/assets/Landing/MAAFramework/bulb.svg",
    svg2: "/assets/Landing/MAAFramework/peoples.svg",
    svg3: "/assets/Landing/MAAFramework/target.svg",
    starCenterSvg: "/assets/Landing/MAAFramework/center-1.svg",
    starOuterSvg: "/assets/Landing/MAAFramework/outer-circles-1.svg",
  },
  {
    header: "Multimodal Integration",
    text1: "Integrated Data Processing",
    text2: "Unified Analysis of Diverse Data",
    text3: "Efficient Format Conversion",
    svg1: "/assets/Landing/MAAFramework//processor.svg",
    svg2: "/assets/Landing/MAAFramework//carbon-flow.svg",
    svg3: "/assets/Landing/MAAFramework//magic-wand.svg",
    starCenterSvg: "/assets/Landing/MAAFramework/center-2.svg",
    starOuterSvg: "/assets/Landing/MAAFramework/outer-circles-1.svg",
  },
  {
    header: "Agentic Problem Solving",
    text1: "Independent Thinking Processes",
    text2: "Organized Task Division",
    text3: "Smart Solution Adjustment",
    svg1: "/assets/Landing/MAAFramework//adjustment.svg",
    svg2: "/assets/Landing/MAAFramework//parallel-task.svg",
    svg3: "/assets/Landing/MAAFramework//brain-circuit.svg",
    starCenterSvg: "/assets/Landing/MAAFramework/center-2.svg",
    starOuterSvg: "/assets/Landing/MAAFramework/outer-circles-2.svg",
  },
];

const MAAFrameworkPhone = ({ cardNumber }: { cardNumber: number }) => {
  return (
    <div className="w-screen h-screen grid place-items-center">
      <div className="max-w-96 backdrop-blur-md mx-2 rounded-3xl grid grid-rows-2">
        <div className=" row-start-1 grid grid-rows-3 gap-2 m-2">
          <GradientBorderPhone
            text={textInfo[cardNumber].text1}
            svgSrc={textInfo[cardNumber].svg1}
          />
          <GradientBorderPhone
            text={textInfo[cardNumber].text2}
            svgSrc={textInfo[cardNumber].svg2}
          />
          <GradientBorderPhone
            text={textInfo[cardNumber].text3}
            svgSrc={textInfo[cardNumber].svg3}
          />
        </div>
        <div className="backdrop-blur-3xl bg-white/10 row-start-2 flex justify-center rounded-3xl">
          <StarPhone
            centerSvg={textInfo[cardNumber].starCenterSvg}
            outerCircleSvg={textInfo[cardNumber].starOuterSvg}
          />
        </div>
      </div>
    </div>
  );
};

export default MAAFrameworkPhone;
