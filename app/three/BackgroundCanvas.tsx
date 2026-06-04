// FIND and REPLACE the entire file with this:
"use client";

import { useEffect, useRef, useState } from "react";
import ThreeManager from "./ThreeManager";
import { useAppDispatch } from "@/store/hook";
import { loadingComplete } from "@/store/slices/loadingSlice";

export default function BackgroundCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dispatch  = useAppDispatch();
  // null = not yet measured (avoids SSR mismatch)
  const [mounted, setMounted] = useState(false);

  // Step 1: mark as mounted after hydration
  useEffect(() => {
    setMounted(true);
  }, []);

  // Step 2: bootstrap ThreeManager once canvas is ready
  // Runs on ALL screen sizes now — no desktop-only guard
  useEffect(() => {
    if (!mounted || !canvasRef.current) return;

    const manager = ThreeManager.instance;
    manager.bootstrap(canvasRef.current, () => {
      dispatch(loadingComplete());
    });

    return () => {
      manager.destroy();
    };
  }, [mounted, dispatch]);

  // Always render the canvas — mobile and desktop both get it
  if (!mounted) return null; // avoid SSR canvas flash

  return (
    <canvas
      ref={canvasRef}
      className="fixed top-0 left-0 w-full h-full z-0 pointer-events-none"
    />
  );
}