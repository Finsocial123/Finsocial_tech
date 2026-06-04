import GradientBorder from "./GradientBorder";

const textInfo = [
  {
    header: " Holistic Understanding",
    text1: "Clear and Thoughtful Context Interpretation",
    text2: "Cultural and Situational Awareness",
    text3: "Carefully Targeted Results",
    svg1: "/assets/Landing/MAAFramework/bulb.svg",
    svg2: "/assets/Landing/MAAFramework/peoples.svg",
    svg3: "/assets/Landing/MAAFramework/target.svg",
  },
  {
    header: "Multimodal Integration",
    text1: "Integrated Data Processing",
    text2: "Unified Analysis of Diverse Data",
    text3: "Efficient Format Conversion",
    svg1: "/assets/Landing/MAAFramework//processor.svg",
    svg2: "/assets/Landing/MAAFramework//carbon-flow.svg",
    svg3: "/assets/Landing/MAAFramework//magic-wand.svg",
  },
  {
    header: "Agentic Problem Solving",
    text1: "Independent Thinking Processes",
    text2: "Organized Task Division",
    text3: "Smart Solution Adjustment",
    svg1: "/assets/Landing/MAAFramework//adjustment.svg",
    svg2: "/assets/Landing/MAAFramework//parallel-task.svg",
    svg3: "/assets/Landing/MAAFramework//brain-circuit.svg",
  },
];

const InfoBox = ({
  number,
  className,
}: {
  number: number;
  className?: string;
}) => {
  return (
    <div
      style={{ willChange: "transform, opacity" }}
      className={`innerbox w-full  h-[80vh] grid place-items-center rounded-3xl  ${className}`}
    >
      <div className="flex flex-col gap-2">
        <div className="overflow-hidden">
          <h3 className="target text-2xl text-center pb-4 section-header text">
            {textInfo[number].header}
          </h3>
        </div>

        <div className="overflow-hidden w-full">
          <GradientBorder
            text={textInfo[number].text1}
            svgSrc={textInfo[number].svg1}
          />
        </div>

        <div className="overflow-hidden w-full">
          <GradientBorder
            text={textInfo[number].text2}
            svgSrc={textInfo[number].svg2}
          />
        </div>

        <div className="overflow-hidden w-full">
          <GradientBorder
            text={textInfo[number].text3}
            svgSrc={textInfo[number].svg3}
          />
        </div>
      </div>
    </div>
  );
};

export default InfoBox;
