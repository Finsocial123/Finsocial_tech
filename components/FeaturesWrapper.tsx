"use client";
import { useEffect, useState } from "react";
import Features from "./Features";

export default function FeaturesWrapper() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-full h-screen" />;

  return <Features />;
}
