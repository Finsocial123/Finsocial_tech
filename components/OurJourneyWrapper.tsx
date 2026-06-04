"use client";
import { useEffect, useState } from "react";
import OurJourneySection from "./OurJourneySection";

export default function OurJourneyWrapper() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  // Prevent layout shift — keep reserved height!!
  if (!mounted) {
    return null;
  }

  return <OurJourneySection />;
}
