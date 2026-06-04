import React from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

const nodes = [
  {
    date: "02/24",
    heading: "AI Breakthroughs: Setting Industry Benchmarks",
    text: "Developed breakthrough generative AI models that set new industry benchmarks.",
  },
  {
    date: "04/24",
    heading: "Launching Hind AI: Revolutionizing Intelligent Automation",
    text: "Officially launched Hind AI, marking the beginning of a new era in intelligent automation and creative problem solving.",
  },
  {
    date: "05/24",
    heading: "Foundation in the US: Initiating Advanced AI Research",
    text: "Registered in the US and kick-started our research into advanced generative AI.",
  },
  {
    date: "05/24",
    heading: "Building Excellence: Forming Our World-Class AI Team",
    text: "Initiated the process of building a world-class team and deepening our AI research.",
  },
  {
    date: "06/24",
    heading: "Accelerating Innovation: Expanding Vision & Leadership",
    text: "Expanded our vision by hiring a dedicated team and welcoming new co-founders, accelerating innovation.",
  },
  {
    date: "07/24",
    heading: "Commitment to India: Establishing Finsocial Digital Systems",
    text: "Registered in India as Finsocial Digital Systems, cementing our commitment to local innovation.",
  },
  {
    date: "09/24",
    heading: "First Growth Milestone: Achieving a 10-member Team",
    text: "Reached a pivotal milestone with a 10-member team, laying the foundation for rapid growth.",
  },
  {
    date: "12/24",
    heading: "Scaling Ambition: Growing to 25 Passionate Members",
    text: "Expanded our team to 25 passionate members, driving forward our research and developement.",
  },
];

const OurJourneyPhone = () => {
  const total = nodes.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const dateRef = useRef<HTMLDivElement | null>(null);
  const textRef = useRef<HTMLDivElement | null>(null);

  console.log(currentIndex);

  useGSAP(() => {
    const textBox = textRef.current?.querySelectorAll(".textBox");
    if (!textBox) return;

    const prevNode = textBox[(currentIndex - 1 + total) % total];
    const nextNode = textBox[(currentIndex + 1 + total) % total];

    const currentNode = textBox[((currentIndex % total) + total) % total];

    gsap
      .timeline()
      .to(dateRef.current, {
        y: `${currentIndex * -12.5}%`,
        duration: 0.5,
        ease: "power2.out",
      })
      .to(
        textRef.current,
        {
          y: `${currentIndex * -12.5}%`,
          duration: 0.5,
          ease: "power2.out",
        },
        "<"
      )
      .to(
        currentNode,
        {
          scale: 1,
          opacity: 1,
          duration: 0.5,
        },
        "<"
      )
      .to(prevNode, { scale: 0.6, opacity: 0.7, x: 0, duration: 0.5 }, "<")
      .to(nextNode, { scale: 0.6, opacity: 0.7, x: 0, duration: 0.5 }, "<");
  }, [currentIndex]);

  return (
    <>
      <div className="flex justify-center">
        <div className=" lg:w-[80rem] lg:mx-5 md:w-[80%] w-[90%] h-[90vh] rounded-3xl flex flex-col ">
          <div className="flex flex-col items-center justify-center m-2">
            <h3 className="text-xl font-extrabold">OUR JOURNEY</h3>
            <p className="font-semibold text-center text-sm">
              Pioneering the future of AI through innovation and technology
            </p>
          </div>
          <div className="flex-1 relative">
            {/* card */}
            <div className=" w-full pointer-events-none h-full flex justify-end items-center px-2">
              <div className="w-full h-[33rem]  grid justify-center overflow-hidden">
                <div
                  ref={textRef}
                  className="flex flex-col mt-[11rem] items-center mx-[2%]"
                >
                  {nodes.map((content, index) => (
                    <div
                      className="backdrop-blur-md  rounded-3xl w-full px-2 h-[11rem] textBox flex flex-col text-center"
                      key={index}
                    >
                      <div className="font-bold self-start text-sm p-2">
                        {content.date}
                      </div>
                      <div className=" text-base font-bold">
                        <p>{content.heading}</p>
                      </div>
                      <div className="text-sm pt-2">
                        <p>{content.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* button */}
            <div className="absolute bottom-0 left-0 flex flex-col justify-between">
              <div className="flex flex-col gap-4 m-5 mt-auto">
                <button
                  onClick={() =>
                    setCurrentIndex((currentIndex - 1 + total) % total)
                  }
                  className="w-8 h-8 backdrop-blur-3xl border-2 rounded-lg  border-white flex justify-center items-center"
                >
                  <ArrowUp />
                </button>
                <button
                  onClick={() => setCurrentIndex((currentIndex + 1) % total)}
                  className="w-8 h-8  backdrop-blur-3xl border-2 rounded-lg border-white flex justify-center items-center"
                >
                  <ArrowDown />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default OurJourneyPhone;
