"use client";
// app/three/useBackground.ts
// Drop into any page that uses the shared WebGPU canvas.
// For pages with their own backgrounds (careers, contact etc.) you don't
// need this hook — ThreeManager automatically hides its canvas for those routes.

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import ThreeManager from "./ThreeManager";

export function useBackground() {
  const pathname = usePathname();

  useEffect(() => {
    ThreeManager.instance.transition(pathname);
  }, [pathname]);
}