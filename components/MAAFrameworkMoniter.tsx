// "use client";

// import gsap from "gsap";
// import { useRef, useState } from "react";
// import { useGSAP } from "@gsap/react";
// import { ScrollTrigger } from "gsap/ScrollTrigger";

// import InfoBox from "./MAAFrameworkComponent/InfoBox";
// import Star from "./MAAFrameworkComponent/Star";

// gsap.registerPlugin(ScrollTrigger);

// const MAAFrameworkMoniter = () => {
//   const outerBox = useRef<HTMLDivElement | null>(null);

//   const box1 = useRef<HTMLDivElement | null>(null);
//   const box2 = useRef<HTMLDivElement | null>(null);
//   const box3 = useRef<HTMLDivElement | null>(null);
//   const box4 = useRef<HTMLDivElement | null>(null);

//   const starBoxMask = useRef<HTMLDivElement | null>(null);
//   const textBoxMask1 = useRef<HTMLDivElement | null>(null);
//   const textBoxMask2 = useRef<HTMLDivElement | null>(null);

//   const tl = useRef<gsap.core.Timeline | null>(null);

//   const [changingCardNumber, setChangingCardNumber] = useState(0);

//   useGSAP(() => {
//     if (!box1.current) return;
//     if (!box2.current) return;
//     if (!box3.current) return;
//     if (!box4.current) return;

//     tl.current = gsap.timeline();

//     const target = box3.current.querySelector(".innerBox");

//     const box3Text = box3.current?.querySelectorAll<HTMLElement>(".text");
//     const innerbox1 = box1.current.querySelectorAll(".innerbox");
//     const disappearingStarBox = box2.current.querySelectorAll(".innerbox");

//     console.log(disappearingStarBox);
//     ScrollTrigger.create({
//       trigger: outerBox.current,
//       start: "top top",
//       end: "bottom bottom",
//       scrub: 0.4,
//       pin: true,
//       anticipatePin: 1,
//       animation: tl.current,
//       invalidateOnRefresh: true,
//       pinSpacing: false,
//     });

//     tl.current
//       .add("first")
//       .to(box1.current, {
//         scale: 0.9,
//         // opacity: 0,
//         onStart: () => {
//           gsap.set(box3.current, { zIndex: 10 });
//         },
//       })
//       .to(
//         innerbox1,
//         {
//           opacity: 0,
//         },
//         "first"
//       )
//       .to(
//         box2.current,
//         {
//           x: "-100%",
//           duration: 1,
//         },
//         "first"
//       )
//       .fromTo(
//         starBoxMask.current,
//         {
//           maskPosition: "0% -100%",
//         },
//         {
//           maskPosition: "0% 50%",
//           duration: 1,
//         },
//         "first"
//       )
//       .to(
//         box3.current,
//         {
//           y: "-100%",
//           duration: 1,
//         },
//         "first"
//       )
//       .addLabel("second")
//       .to(box2.current, {
//         scale: 0.9,
//         duration: 1,
//         // opacity: 0,
//         onStart: () => {
//           gsap.set(box3.current, { zIndex: 30 });
//         },
//       })
//       .to(
//         disappearingStarBox,
//         {
//           opacity: 0,
//           duration: 1,
//         },
//         "second"
//       )
//       .to(
//         box3.current,
//         {
//           x: "-100%",
//           duration: 1,
//         },
//         "second"
//       )
//       .to(
//         box4.current,
//         {
//           y: "-200%",
//           duration: 1,
//         },
//         "second"
//       )
//       .fromTo(
//         textBoxMask1.current,
//         {
//           maskPosition: "0% -100%",
//         },
//         {
//           maskPosition: "0% 50%",
//           duration: 1,
//           ease: "none",
//         },
//         "second"
//       )
//       .fromTo(
//         textBoxMask2.current,
//         {
//           maskPosition: "0% 50%",
//         },
//         {
//           maskPosition: "0% 200%",
//           duration: 1,
//           ease: "none",
//         },
//         "second"
//       );
//   }, []);

//   return (
//     <div className="w-screen relative hidden md:block">
//       <div className="w-full h-full flex justify-center">
//         <div
//           ref={outerBox}
//           className="h-[300vh] max-w-[79rem]  grid grid-cols-[5%_1fr_1fr_5%]  grid-rows-3 text-white"
//         >
//           <div className="col-start-1 col-end-5 row-span-1 row-start-1 flex items-center">
//             <div className="h-[90%] w-full bg-blur-md  rounded-3xl border-2 backdrop-blur-md"></div>
//           </div>

//           <div
//             ref={box1}
//             className="col-start-2 col-span-1 row-span-1 row-start-1 flex justify-center items-center"
//           >
//             <InfoBox number={0} className="backdrop-blur-md bg-white/10" />
//           </div>

//           {/*first image*/}
//           <div
//             ref={box2}
//             className="col-start-3 col-span-1 row-span-1 row-start-1 z-20  px-1 py-2 overflow-hidden relative "
//           >
// <div className="absolute inset-0 grid place-items-center">
//   <Star
//     className="backdrop-blur-md bg-white/10"
//     centerSvg="/assets/Landing/MAAFramework/center-1.svg"
//   />
// </div>
// <div
//   ref={starBoxMask}
//   className="maskStar absolute inset-0 grid place-items-center"
// >
//   <Star
//     centerSvg="/assets/Landing/MAAFramework/center-2.svg"
//     outerCircleSvg="/assets/Landing/MAAFramework/outer-circles-1.svg"
//   />
// </div>
//             {/* </div> */}
//           </div>

//           <div
//             ref={box3}
//             className="col-start-3 col-span-1 row-span-1 row-start-2 z-10 flex justify-center items-center relative"
//           >
// <div
//   ref={textBoxMask1}
//   className="maskBox absolute inset-0 grid place-items-center z-10"
// >
//   <InfoBox number={1} />
// </div>
// <div
//   ref={textBoxMask2}
//   className="maskBox absolute inset-0 grid place-items-center z-10"
// >
//   <InfoBox number={2} />
// </div>
//             <div className="absolute w-[88%] h-[80vh] rounded-3xl backdrop-blur-md bg-white/10"></div>

//             {/* <InfoBoxAnimated cardNumber={changingCardNumber} /> */}
//           </div>

//           {/*last image*/}
//           <div
//             ref={box4}
//             className="col-start-3 col-span-1 row-span-1 row-start-3 grid place-items-center"
//           >
// <Star
//   className="backdrop-blur-md bg-white/10"
//   centerSvg="/assets/Landing/MAAFramework/center-2.svg"
//   outerCircleSvg="/assets/Landing/MAAFramework/outer-circles-2.svg"
// />
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default MAAFrameworkMoniter;

"use client";

import gsap from "gsap";
import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import InfoBox from "./MAAFrameworkComponent/InfoBox";
import Star from "./MAAFrameworkComponent/Star";

gsap.registerPlugin(ScrollTrigger);

const MAAFrameworkMoniter = () => {
  const outerBox = useRef<HTMLDivElement | null>(null);

  const box1 = useRef<HTMLDivElement | null>(null);
  const box2 = useRef<HTMLDivElement | null>(null);
  const box3 = useRef<HTMLDivElement | null>(null);
  const box4 = useRef<HTMLDivElement | null>(null);

  const starBoxMask = useRef<HTMLDivElement | null>(null);
  const textBoxMask1 = useRef<HTMLDivElement | null>(null);
  const textBoxMask2 = useRef<HTMLDivElement | null>(null);

  const tl = useRef<gsap.core.Timeline | null>(null);

  const [changingCardNumber, setChangingCardNumber] = useState(0);

  useGSAP(() => {
    if (!box1.current) return;
    if (!box2.current) return;
    if (!box3.current) return;
    if (!box4.current) return;

    tl.current = gsap.timeline();

    const target = box3.current.querySelector(".innerBox");

    const box3Text = box3.current?.querySelectorAll<HTMLElement>(".text");
    const innerbox1 = box1.current.querySelectorAll(".innerbox");
    const disappearingStarBox = box2.current.querySelectorAll(".innerbox");

    console.log(disappearingStarBox);
    ScrollTrigger.create({
      trigger: outerBox.current,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.4,
      pin: true,
      anticipatePin: 1,
      animation: tl.current,
      invalidateOnRefresh: true,
      pinSpacing: false,
    });

    tl.current
      .add("first")
      .to(box1.current, {
        scale: 0.9,
        // opacity: 0,
        onStart: () => {
          gsap.set(box3.current, { zIndex: 10 });
        },
      })
      .to(
        innerbox1,
        {
          opacity: 0,
        },
        "first"
      )
      .to(
        box2.current,
        {
          x: "-100%",
          duration: 1,
        },
        "first"
      )
      .fromTo(
        starBoxMask.current,
        {
          maskPosition: "0% -100%",
        },
        {
          maskPosition: "0% 50%",
          duration: 1,
        },
        "first"
      )
      .to(
        box3.current,
        {
          y: "-100%",
          duration: 1,
        },
        "first"
      )
      .addLabel("second")
      .to(box2.current, {
        scale: 0.9,
        duration: 1,
        // opacity: 0,
        onStart: () => {
          gsap.set(box3.current, { zIndex: 30 });
        },
      })
      .to(
        disappearingStarBox,
        {
          opacity: 0,
          duration: 1,
        },
        "second"
      )
      .to(
        box3.current,
        {
          x: "-100%",
          duration: 1,
        },
        "second"
      )
      .to(
        box4.current,
        {
          y: "-200%",
          duration: 1,
        },
        "second"
      )
      .fromTo(
        textBoxMask1.current,
        {
          maskPosition: "0% -100%",
        },
        {
          maskPosition: "0% 50%",
          duration: 1,
          ease: "none",
        },
        "second"
      )
      .fromTo(
        textBoxMask2.current,
        {
          maskPosition: "0% 50%",
        },
        {
          maskPosition: "0% 200%",
          duration: 1,
          ease: "none",
        },
        "second"
      );
  }, []);

  return (
    // <div className="w-screen h-screen relative hidden md:block">
    // <div className="w-full h-full flex justify-center">
    <div
      ref={outerBox}
      className="h-[300vh] w-full  grid grid-cols-2  grid-rows-3  text-white"
    >
      <div
        ref={box1}
        className="col-start-1 col-span-1 row-span-1 row-start-1  p-2"
      >
        <div className="w-full h-full backdrop-blur-md  flex justify-center items-center rounded-3xl">
          <InfoBox number={0} />
        </div>
      </div>

      {/*first image*/}
      <div
        ref={box2}
        className="col-start-2 col-span-1 row-span-1 row-start-1 z-20 overflow-hidden relative  rounded-3xl p-2"
      >
        <div className="w-full h-full backdrop-blur-md  flex justify-center items-center rounded-3xl relative">
          <div className="absolute inset-0 grid place-items-center">
            <Star centerSvg="/assets/Landing/MAAFramework/center-1.svg" />
          </div>
          <div
            ref={starBoxMask}
            className="maskStar absolute inset-0 grid place-items-center"
          >
            <Star
              centerSvg="/assets/Landing/MAAFramework/center-2.svg"
              outerCircleSvg="/assets/Landing/MAAFramework/outer-circles-2.svg"
            />
          </div>
        </div>
      </div>
      <div
        ref={box3}
        className="col-start-2 col-span-1 row-span-1 row-start-2 z-20 overflow-hidden relative  rounded-3xl p-2"
      >
        <div className="w-full h-full backdrop-blur-md flex justify-center items-center rounded-3xl">
          <div
            ref={textBoxMask1}
            className="maskBox absolute inset-0 grid place-items-center z-10"
          >
            <InfoBox number={1} />
          </div>
          <div
            ref={textBoxMask2}
            className="maskBox absolute inset-0 grid place-items-center z-10"
          >
            <InfoBox number={2} />
          </div>
        </div>
      </div>
      <div
        ref={box4}
        className="col-start-2 col-span-1 row-span-1 row-start-3 z-20 overflow-hidden relative  rounded-3xl p-2"
      >
        <div className="w-full h-full backdrop-blur-md flex justify-center items-center rounded-3xl">
          <Star
            centerSvg="/assets/Landing/MAAFramework/center-2.svg"
            outerCircleSvg="/assets/Landing/MAAFramework/outer-circles-2.svg"
          />
        </div>
      </div>
    </div>
    // </div>
    // </div>
  );
};

export default MAAFrameworkMoniter;
