"use client";

import React, { startTransition, useState } from "react";
import "../styles/globals.css";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

export default function CombinedHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const router = useRouter();
  const rawPath = usePathname();

  const menuItems = [
    { name: "Home",     path: "/" },
    { name: "Product",  path: "/products" },
    // { name: "Hind AI",  path: "*" },
    { name: "Investor", path: "/investor" },
    { name: "Services", path: "/services" },
    { name: "Plug AI",  path: "/plugAi" },
    { name: "Career",   path: "/careers" },
    { name: "Contact",  path: "/contact" },
  ];

  const normalize = (p: string) => {
    const s = p.toLowerCase();
    return s === "/" ? "/" : s.replace(/\/+$/, "");
  };
  const pathname = normalize(rawPath);

  const getButtonText = () => {
    if (pathname.startsWith("/products"))  return "Get Started";
    if (pathname.startsWith("/investor"))  return "Join Us";
    if (pathname.startsWith("/career"))    return "Join Us";
    if (pathname.startsWith("/contact"))   return "Join Us";
    if (pathname.startsWith("/plugai"))    return "Enquire";
    return "Get Started";
  };

  const handleMenuClick = (path: string) => {
    setIsOpen(false);
    if (path === "*") return;
    if (path.startsWith("#")) {
      document.querySelector(path)?.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    startTransition(() => router.push(path));
  };

  return (
    <>
      {/* ── Header bar ── */}
      <header className="fixed top-0 left-0 w-full z-[60] pointer-events-none">
        <div className="flex items-center justify-between px-5 md:px-8 pt-4 pointer-events-auto">

          {/* Logo */}
          <div className="text-white text-sm md:text-base font-bold tracking-widest cursor-pointer">
            <button onClick={()=>router.push("/")}>
            FINSOCIAL
            </button>
          </div>

          {/* Burger — always centred between logo and CTA */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle menu"
            className="flex flex-col justify-center items-center gap-[5px] w-10 h-10 rounded-full bg-white/10 backdrop-blur-md border border-white/20 hover:bg-white/20 transition-all duration-300"
          >
            <span
              className="block h-[1.5px] bg-white rounded-full transition-all duration-300 origin-center"
              style={{
                width: "18px",
                transform: isOpen ? "translateY(6.5px) rotate(45deg)" : "none",
              }}
            />
            <span
              className="block h-[1.5px] bg-white rounded-full transition-all duration-300"
              style={{
                width: "18px",
                opacity: isOpen ? 0 : 1,
                transform: isOpen ? "scaleX(0)" : "none",
              }}
            />
            <span
              className="block h-[1.5px] bg-white rounded-full transition-all duration-300 origin-center"
              style={{
                width: isOpen ? "18px" : "12px",
                transform: isOpen ? "translateY(-6.5px) rotate(-45deg)" : "none",
              }}
            />
          </button>

          {/* CTA button */}
          <Link href="/contact" className="fancy-btn pointer-events-auto">
            <div className="button-outer">
              <div className="button-inner">
                <span>{getButtonText()}</span>
              </div>
            </div>
          </Link>
        </div>
      </header>

      {/* ── Full-width dropdown menu ── */}
      <div
        className="fixed top-0 left-0 w-full z-[55] pointer-events-none"
        style={{
          transform: isOpen ? "translateY(0)" : "translateY(-100%)",
          opacity: isOpen ? 1 : 0,
          transition: "transform 0.45s cubic-bezier(0.16,1,0.3,1), opacity 0.3s ease",
        }}
      >
        <div
          className="pointer-events-auto w-full px-5 md:px-8 pt-24 pb-8"
          style={{
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(24px)",
            WebkitBackdropFilter: "blur(24px)",
            borderBottom: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          {/* Desktop — horizontal pill row */}
          <div className="hidden md:flex flex-wrap gap-3 justify-center">
            {menuItems.map((item, i) => (
              <button
                key={item.name}
                onClick={() => handleMenuClick(item.path)}
                className="px-5 py-2 rounded-full text-sm text-white/70 hover:text-white border border-white/15 hover:border-white/40 hover:bg-white/10 transition-all duration-200"
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? "translateY(0)" : "translateY(-8px)",
                  transition: `opacity 0.3s ease ${i * 0.04}s, transform 0.3s ease ${i * 0.04}s, background 0.2s, border-color 0.2s`,
                }}
              >
                {item.name}
              </button>
            ))}
          </div>

          {/* Mobile — vertical list */}
          <div className="md:hidden flex flex-col gap-1">
            {menuItems.map((item, i) => (
              <button
                key={item.name}
                onClick={() => handleMenuClick(item.path)}
                className="text-left px-4 py-3 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition-all duration-200 text-sm font-medium"
                style={{
                  opacity: isOpen ? 1 : 0,
                  transform: isOpen ? "translateX(0)" : "translateX(-12px)",
                  transition: `opacity 0.3s ease ${i * 0.04}s, transform 0.3s ease ${i * 0.04}s`,
                }}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── Backdrop (click outside to close) ── */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[50]"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
}