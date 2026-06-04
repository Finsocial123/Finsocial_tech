// "use client";
// import { useEffect, useRef } from "react";

// type Props = {
//   children?: React.ReactNode;
//   strokeWidth?: number;
//   radius?: number;
//   className?: string;
//   text: string;
//   svgSrc: string;
// };

// const GradientBorder: React.FC<Props> = ({
//   children,
//   strokeWidth = 2,
//   radius = 10,
//   text,
//   svgSrc,
// }) => {
//   const containerRef = useRef<HTMLDivElement | null>(null);
//   const svgRef = useRef<SVGSVGElement | null>(null);
//   const rectRef = useRef<SVGRectElement | null>(null);

//   useEffect(() => {
//     const update = () => {
//       const container = containerRef.current;
//       const svg = svgRef.current;
//       const rect = rectRef.current;
//       if (!container || !svg || !rect) return;

//       const w = Math.max(0, Math.round(container.clientWidth));
//       const h = Math.max(0, Math.round(container.clientHeight));
//       const s = Number(strokeWidth);

//       svg.setAttribute("width", `${w}`);
//       svg.setAttribute("height", `${h}`);
//       svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
//       svg.setAttribute("preserveAspectRatio", "none");

//       const inset = s / 2;
//       rect.setAttribute("x", `${inset}`);
//       rect.setAttribute("y", `${inset}`);
//       rect.setAttribute("width", `${Math.max(0, w - s)}`);
//       rect.setAttribute("height", `${Math.max(0, h - s)}`);
//       rect.setAttribute("rx", `${radius}`);
//       rect.setAttribute("ry", `${radius}`);
//       rect.setAttribute("stroke-width", `${s}`);
//     };

//     let ro: ResizeObserver | null = null;
//     if (typeof ResizeObserver !== "undefined") {
//       ro = new ResizeObserver(() => {
//         update();
//       });
//       if (containerRef.current) ro.observe(containerRef.current);
//     } else {
//       window.addEventListener("resize", update);
//     }

//     update();

//     return () => {
//       if (ro && containerRef.current) ro.unobserve(containerRef.current);
//       if (!ro) window.removeEventListener("resize", update);
//     };
//   }, [strokeWidth, radius]);

//   return (
//     <div
//       ref={containerRef}
//       className="overflow-hidden lg:w-[24rem] md:[w-18rem] relative m-5 h-24 "
//     >
//       <svg
//         ref={svgRef}
//         className="absolute inset-0 w-full h-full pointer-events-none"
//       >
//         <defs>
//           <linearGradient
//             id="gradient-border"
//             x1="0%"
//             y1="0%"
//             x2="100%"
//             y2="100%"
//           >
//             <stop offset="0%" stopColor="#9c37fd" />
//             <stop offset="100%" stopColor=" #15bffd" />
//           </linearGradient>
//         </defs>

//         <rect
//           ref={rectRef}
//           fill="transparent"
//           stroke="url(#gradient-border)"
//           strokeWidth={strokeWidth}
//         />
//       </svg>
//       <div className="p-4 flex w-full h-full">
//         <div className="w-[15%]  grid place-items-center">
//           <img className="" src={svgSrc} alt="" />
//         </div>
//         <div className="w-[85%] flex items-center">
//           <p className="p-2 lg:text-xl md:text-lg pl-5">{text}</p>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default GradientBorder;

"use client";
import { useEffect, useRef } from "react";

type Props = {
  children?: React.ReactNode;
  strokeWidth?: number;
  radius?: number;
  className?: string;
  text: string;
  svgSrc: string;
};

const GradientBorder: React.FC<Props> = ({
  children,
  strokeWidth = 2,
  radius = 10,
  text,
  svgSrc,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const rectRef = useRef<SVGRectElement | null>(null);

  useEffect(() => {
    const update = () => {
      const container = containerRef.current;
      const svg = svgRef.current;
      const rect = rectRef.current;
      if (!container || !svg || !rect) return;

      const w = Math.max(0, Math.round(container.clientWidth));
      const h = Math.max(0, Math.round(container.clientHeight));
      const s = Number(strokeWidth);

      svg.setAttribute("width", `${w}`);
      svg.setAttribute("height", `${h}`);
      svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
      svg.setAttribute("preserveAspectRatio", "none");

      const inset = s / 2;
      rect.setAttribute("x", `${inset}`);
      rect.setAttribute("y", `${inset}`);
      rect.setAttribute("width", `${Math.max(0, w - s)}`);
      rect.setAttribute("height", `${Math.max(0, h - s)}`);
      rect.setAttribute("rx", `${radius}`);
      rect.setAttribute("ry", `${radius}`);
      rect.setAttribute("stroke-width", `${s}`);
    };

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      ro = new ResizeObserver(() => {
        update();
      });
      if (containerRef.current) ro.observe(containerRef.current);
    } else {
      window.addEventListener("resize", update);
    }

    update();

    return () => {
      if (ro && containerRef.current) ro.unobserve(containerRef.current);
      if (!ro) window.removeEventListener("resize", update);
    };
  }, [strokeWidth, radius]);

  return (
    <div
      ref={containerRef}
      className="overflow-hidden lg:w-[35rem] lg:max-[1150px]:w-[95%] md:w-[90%] mx-auto my-5 relative my- h-24"
    >
      <svg
        ref={svgRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
      >
        <defs>
          <linearGradient
            id="gradient-border"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#9c37fd" />
            <stop offset="100%" stopColor=" #15bffd" />
          </linearGradient>
        </defs>

        <rect
          ref={rectRef}
          fill="transparent"
          stroke="url(#gradient-border)"
          strokeWidth={strokeWidth}
        />
      </svg>
      <div className="p-4 flex w-full h-full">
        <div className="w-[10%]  grid place-items-center">
          <img className="" src={svgSrc} alt="" />
        </div>
        <div className="w-[90%] flex items-center">
          <p className="py-2 lg:text-xl md:text-lg pl-5">{text}</p>
        </div>
      </div>
    </div>
  );
};

export default GradientBorder;
