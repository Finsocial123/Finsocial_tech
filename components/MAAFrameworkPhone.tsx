import { useRef } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import MAAFrameworkCardPhone from "./MAAFrameworkComponent/MAAFrameworkCardPhone";

gsap.registerPlugin(ScrollTrigger);

const MAAFrameworkPhone = () => {
  const container = useRef<HTMLDivElement | null>(null);
  useGSAP(() => {
    gsap.to(container.current, {
      scrollTrigger: {
        trigger: container.current,
        start: "top top",
        end: "bottom bottom",
        // snap: {
        //   snapTo: [0, 0.5, 1],
        //   duration: { min: 0.1, max: 0.2 },
        //   ease: "power1.out",
        // },
        anticipatePin: 1,
        invalidateOnRefresh: true,
        // markers: true,
      },
    });
  }, []);
  return (
    <div className="">
      <div ref={container} className=" ">
        {/* <div ref={container} className="block md:hidden bg-yellow-500"> */}
        <MAAFrameworkCardPhone cardNumber={0} />
        <MAAFrameworkCardPhone cardNumber={1} />
        <MAAFrameworkCardPhone cardNumber={2} />
      </div>
    </div>
  );
};

export default MAAFrameworkPhone;
