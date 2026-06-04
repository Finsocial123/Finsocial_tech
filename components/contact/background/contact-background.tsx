"use client";

import InteractiveLandscapeScene from "./InteractiveLandscapeScene";

export default function ContactBackground({
  scrollProgress,
}: {
  scrollProgress: number;
}) {
  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
      <InteractiveLandscapeScene scrollProgress={scrollProgress} />
    </div>
  );
}