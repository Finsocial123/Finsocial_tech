"use client";

import React, { useEffect, useState } from "react";
import OurJourneyPhone from "./OurJourneyPhone";
import PinnedOurJourney from "./PinnedOurJourney";

const OurJourneySection = () => {
  // ✅ Never use react-responsive at this level without an SSR guard.
  // useMediaQuery returns wrong value on first render (SSR = no window),
  // which briefly mounts BOTH components and creates duplicate ScrollTriggers.
  // We use a useState(null) pattern: null = not yet measured, so render nothing.
  const [isMonitor, setIsMonitor] = useState<boolean | null>(null);

  useEffect(() => {
    const update = () => setIsMonitor(window.innerWidth >= 640);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  // While measuring, render nothing — avoids mounting both versions simultaneously
  if (isMonitor === null) return null;

  return isMonitor ? <PinnedOurJourney /> : <OurJourneyPhone />;
};

export default OurJourneySection;