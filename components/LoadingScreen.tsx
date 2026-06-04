"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";

interface LoadingScreenProps {
  visible: boolean;
}

const LoadingScreen = ({ visible }: LoadingScreenProps) => {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(false);
  const hasAnimatedOut = useRef(false);

  // On mount: check sessionStorage — only show on FIRST visit this session
  useEffect(() => {
    const alreadySeen = sessionStorage.getItem("loadingScreenSeen");
    if (!alreadySeen) {
      setShouldRender(true);
      document.body.style.overflow = "hidden";
    }
  }, []);

  useEffect(() => {
    if (!shouldRender) return;
    if (!visible) return; // Not ready yet, keep showing
    if (hasAnimatedOut.current) return; // Already animated out

    const overlay = overlayRef.current;
    if (!overlay) return;

    hasAnimatedOut.current = true;

    gsap.to(overlay, {
      opacity: 0,
      duration: 1.5,
      ease: "power2.inOut",
      onComplete: () => {
        // Mark as seen so it won't show again this session
        sessionStorage.setItem("loadingScreenSeen", "true");
        // Restore scroll
        document.body.style.overflow = "";
        // Remove from DOM
        setShouldRender(false);
      },
    });
  }, [visible, shouldRender]);

  if (!shouldRender) return null;

  return (
    <div
      ref={overlayRef}
      style={{ opacity: 1 }}
      className="grid place-items-center bg-black fixed inset-0 w-screen h-screen z-[9999]"
    >
      <h1 className="text-white text-2xl font-bold tracking-widest animate-pulse">
        WELCOME TO FINSOCIAL
      </h1>
    </div>
  );
};

export default LoadingScreen;