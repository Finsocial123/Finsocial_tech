"use client";
import { JSX, useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function HexPuzzle() {
  const containerRef = useRef<HTMLDivElement>(null);

  const [sizes, setSizes] = useState({
    HEX_H: 150,
    GAP_X: 20,
    GAP_Y: 10,
  });

    const hexContents: (string | JSX.Element)[] = [
    <img
      src="/assets/Book_Icon.svg"
      className="lg:w-10 lg:h-10 w-5 "
      alt="Standards"
    />,
    "Standards",
    <img
      src="/assets/Justice_Icon.svg"
      className="lg:w-10 lg:h-10 w-5 "
      alt="Rules"
    />,
    "Rules",
    <img
      src="/assets/Government_Icon.svg"
      className="lg:w-10 lg:h-10 w-5 "
      alt="Law"
    />,
    "Law",
    <img
      src="/assets/Law_Icon.svg"
      className="lg:w-10 lg:h-10 w-5 "
      alt="Requirements"
    />,
    "Requirements",
  ];

  const { HEX_H, GAP_X, GAP_Y } = sizes;

  /* ------------------ RESPONSIVE SIZES ------------------ */
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;

      if (w < 420)
        setSizes({ HEX_H: 75, GAP_X: 2, GAP_Y: 5 });
      else if (w < 600)
        setSizes({ HEX_H: 95, GAP_X: 6, GAP_Y: 6 });
      else if (w < 900)
        setSizes({ HEX_H: 120, GAP_X: 12, GAP_Y: 8 });
      else
        setSizes({ HEX_H: 150, GAP_X: 20, GAP_Y: 10 });
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  /* ------------------ HEX LAYOUT MATH ------------------ */
  const a = HEX_H / 2;
  const HEX_W = Math.round(Math.sqrt(3) * a);

  const horiz = HEX_W + GAP_X;
  const vert = HEX_H * 0.75 + GAP_Y;

  const axial = [
    { q: 0, r: -1 },
    { q: 1, r: -1 },
    { q: -1, r: 0 },
    { q: 0, r: 0 },
    { q: 1, r: 0 },
    { q: 2, r: 0 },
    { q: 0, r: 1 },
    { q: 1, r: 1 },
  ];

  const rawPositions = axial.map(({ q, r }) => ({
    x: horiz * (q + r / 2),
    y: vert * r,
  }));

  const avgX = rawPositions.reduce((s, p) => s + p.x, 0) / rawPositions.length;
  const avgY = rawPositions.reduce((s, p) => s + p.y, 0) / rawPositions.length;

  const positions = rawPositions.map((p) => ({
    x: p.x - avgX,
    y: p.y - avgY,
  }));

  /* ------------------ ORIGINAL GSAP ANIMATION (UNCHANGED) ------------------ */
  useEffect(() => {
    const hexes = containerRef.current?.querySelectorAll(".hex");
    if (!hexes) return;

    hexes.forEach((hex, i) => {
      gsap.set(hex, {
        x: positions[i].x,
        y: positions[i].y,
        zIndex: 0,
        scale: 1,
        rotationY: 0,
      });
    });

    const posOccupant = positions.map((_, i) => i);
    const hexPos = positions.map((_, i) => i);

    const tl = gsap.timeline({
      repeat: -1,
      defaults: { duration: 1.2, ease: "power3.inOut" },
    });

    const order = [7, 5, 4, 2, 3, 1, 0, 6];

    order.forEach((hexIndex, idx) => {
      const fromHex = hexes[hexIndex];
      const destPosIndex = (idx + 1) % positions.length;
      const toPos = positions[destPosIndex];

      const occupantHexIndex = posOccupant[destPosIndex];
      const occupantHex = hexes[occupantHexIndex];

      const occupantContent = occupantHex?.querySelector(".hex-content");
      const fromContent = fromHex?.querySelector(".hex-content");

      tl.addLabel(`move${idx}`);

      tl.to(fromHex, { zIndex: 10, scale: 1.2, rotationY: 180 }, `move${idx}`);
      if (occupantContent)
        tl.to(occupantContent, { autoAlpha: 0 }, `move${idx}`);

      tl.to(fromHex, { x: toPos.x, y: toPos.y }, `move${idx}+=0.1`);

      if (occupantContent)
        tl.to(occupantContent, { autoAlpha: 1 }, `move${idx}+=1`);

      tl.to(fromHex, {
        scale: 1,
        rotationY: 360,
        zIndex: 0,
      }, `move${idx}+=1.1`);

      const fromPosIndex = hexPos[hexIndex];
      hexPos[hexIndex] = destPosIndex;

      posOccupant[destPosIndex] = hexIndex;
      posOccupant[fromPosIndex] = occupantHexIndex;

      hexPos[occupantHexIndex] = fromPosIndex;
    });
  }, [HEX_H, GAP_X, GAP_Y]);

  /* ------------------ SVG POINTS ------------------ */
  const polyPoints = `
    ${HEX_W / 2},0 
    ${HEX_W},${HEX_H / 4} 
    ${HEX_W},${(3 * HEX_H) / 4}
    ${HEX_W / 2},${HEX_H} 
    0,${(3 * HEX_H) / 4} 
    0,${HEX_H / 4}
  `;

  /* ------------------ RESPONSIVE WRAPPER ------------------ */
  return (
    <div
      ref={containerRef}
      className="relative flex items-center justify-center mx-auto"
      style={{
        width: HEX_W * 4,
        height: HEX_H * 4,
        maxWidth: "100%",
        maxHeight: "90vh",
      }}
    >
      {hexContents.map((c, i) => (
        <svg
          key={i}
          className="hex absolute"
          width={HEX_W}
          height={HEX_H}
          viewBox={`0 0 ${HEX_W} ${HEX_H}`}
        >
          <polygon
            points={polyPoints}
            stroke="rgba(0,255,255,0.7)"
            strokeWidth="2"
            fill="rgba(10,10,30,0.6)"
          />
          <foreignObject x="0" y="0" width={HEX_W} height={HEX_H}>
            <div className="hex-content w-full h-full flex items-center justify-center text-white text-xs lg:text-sm">
              {c}
            </div>
          </foreignObject>
        </svg>
      ))}
    </div>
  );
}
