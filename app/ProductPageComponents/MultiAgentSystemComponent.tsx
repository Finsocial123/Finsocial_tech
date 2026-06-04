import { useRef } from "react";
import gsap from "gsap";

const cardsData = [
  {
    id: "01",
    title: "Market Analysis Agent",
    frontText: "Market Analysis Agent",
    backContent: (
      <>
        <h3 className="text-xl font-semibold mb-2">Market Analysis Agent</h3>
        <p className="text-sm text-neutral-400">
          Analyzes market trends, news, and data to identify potential trading
          opportunities and risks.
        </p>
      </>
    ),
  },
  {
    id: "02",
    title: "Backtesting Agent",
    frontText: "Backtesting Agent",
    backContent: (
      <>
        <h3 className="text-xl font-semibold mb-2">Backtesting Agent</h3>
        <p className="text-sm text-neutral-400">
          Evaluates trading strategies against historical data to assess their
          performance and robustness.
        </p>
      </>
    ),
  },
  {
    id: "03",
    title: "Execution Agent",
    frontText: "Execution Agent",
    backContent: (
      <>
        <h3 className="text-xl font-semibold mb-2">Execution Agent</h3>
        <p className="text-sm text-neutral-400">
          Executes trades based on validated strategies, managing orders and
          ensuring timely transactions.
        </p>
      </>
    ),
  },
  {
    id: "04",
    title: "Risk Management Agent",
    frontText: "Risk Management Agent",
    backContent: (
      <>
        <h3 className="text-xl font-semibold mb-2">Risk Management Agent</h3>
        <p className="text-sm text-neutral-400">
          Monitors portfolio risk in real-time, enforcing risk limits and
          adjusting positions as needed.
        </p>
      </>
    ),
  },
];

//FOr multi agents

const FlipCard = ({
  id,
  frontText,
  backContent,
}: {
  id: string;
  frontText: String;
  backContent: React.ReactNode;
}) => {
  const backCardContentRef = useRef<HTMLDivElement | null>(null);
  const frontCardContentRef = useRef<HTMLDivElement | null>(null);

  const cardRef = useRef<HTMLDivElement | null>(null);
  const isFlipped = useRef<Boolean>(false);

  // Function to handle the GSAP flip animation
  const handleFlip = (isEntering: boolean) => {
    const cardElement = cardRef.current;

    // Determine the target rotation: 180deg when entering (hovering), 0deg when leaving
    const targetRotation = isEntering ? 180 : 0;

    // Update the state flag immediately (though GSAP handles the visual change)
    isFlipped.current = isEntering;

    gsap.to(cardElement, {
      rotateY: targetRotation,
      duration: 0.7,
      ease: "power2.inOut",
      // Force the browser to render the rotation as 3D (often helps performance)
      force3D: true,
    });

    gsap.to(frontCardContentRef.current, {
      opacity: isEntering ? 0 : 1,
      duration: 0.7,
      ease: "power2.inOut",
    });

    gsap.to(backCardContentRef.current, {
      opacity: isEntering ? 1 : 0,
      duration: 0.7,
      ease: "power2.inOut",
    });
  };

  return (
    <div
      className="perspective-1000 group w-full h-64"
      onMouseEnter={() => handleFlip(true)}
      onMouseLeave={() => handleFlip(false)}
    >
      {/* 1. Card Inner Container - This element gets the GSAP transform */}
      <div
        ref={cardRef}
        className="relative w-full h-full preserve-3d  rounded-2xl border-2 border-blue-700 bg-blue-800/40 shadow-lg backdrop-blur-md"
        // Initial style set via Tailwind utility
      >
        {/* 2. Front of the card */}
        <div
          ref={frontCardContentRef}
          className="absolute inset-0 flex flex-col justify-between p-6"
        >
          <div className="text-5xl font-bold text-blue-400 opacity-60">
            {id}
          </div>
          <div className="text-lg font-medium">{frontText}</div>
        </div>

        {/* 3. Back of the card */}
        <div className="[transform:rotateY(180deg)] absolute inset-0  rotate-y-180 rounded-2xl border border-blue-700 bg-blue-800/40 flex flex-col justify-center items-center p-6 text-center shadow-lg ">
          <div
            ref={backCardContentRef}
            className="w-full h-full opacity-0 flex flex-col justify-center items-centerr"
          >
            {backContent}
          </div>
        </div>
      </div>
    </div>
  );
};

const MultiAgentSystemComponent = () => {
  return (
    <div className="min-h-screen hidden lg:flex text-white  flex-col items-center justify-center p-8 font-sans">
      <h1 className="text-2xl md:text-7xl font-bold text-white leading-tight mb-6 text-center">
        Multi-Agent System
      </h1>
      <p className="text-lg md:text-xl text-neutral-300 text-center max-w-3xl mb-16">
        Autonomous agents collaborating to analyze, test, execute, and manage
        trading strategies.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 w-full max-w-7xl">
        {cardsData.map((card) => (
          <FlipCard
            key={card.id}
            id={card.id}
            frontText={card.frontText}
            backContent={card.backContent}
          />
        ))}
      </div>
    </div>
  );
};

export default MultiAgentSystemComponent;
