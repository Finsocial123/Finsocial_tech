"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { MessageCircle, Mic, Users, FileText, LogIn } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FaFacebook, FaGoogle } from "react-icons/fa";
import HexagonPuzzle from "./HexagonPuzzle";
import ChatNativeTrading from "./ChatNativeTrading";

// Register once at module level — never inside a component
gsap.registerPlugin(ScrollTrigger);

// ─── Detect mobile once, outside render ──────────────────────────────────────
function isMobileDevice() {
  if (typeof window === "undefined") return false;
  return window.innerWidth < 768;
}

// ─── AnimatedCandlesticks — pulled OUT of Features so it never re-creates ────
const AnimatedCandlesticks = React.memo(() => {
  const svgRef = useRef<SVGSVGElement>(null);

  // Fixed seed so SSR and client match — no Math.random() on render
  const candleData = React.useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        height: 2 + ((i * 37 + 13) % 100),
        isBullish: i % 2 === 0,
      })),
    [],
  );

  useEffect(() => {
    if (!svgRef.current) return;
    const candleBodies =
      svgRef.current.querySelectorAll<SVGRectElement>(".candle-body");
    const even = Array.from(candleBodies).filter((_, i) => i % 2 === 0);
    const odd = Array.from(candleBodies).filter((_, i) => i % 2 !== 0);

    const t1 = gsap.to(even, {
      scaleY: 1.3,
      transformOrigin: "center center",
      duration: 0.7,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      stagger: { each: 0.08, from: "start" },
    });
    const t2 = gsap.to(odd, {
      scaleY: 0.7,
      transformOrigin: "center center",
      duration: 0.7,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      stagger: { each: 0.08, from: "end" },
    });
    const t3 = gsap.to(Array.from(candleBodies), {
      opacity: gsap.utils.wrap([0.85, 1]),
      duration: 0.4,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
      stagger: { each: 0.1, from: "random" },
    });

    return () => {
      t1.kill();
      t2.kill();
      t3.kill();
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      className="w-[200px] md:w-[280px] lg:w-[380px] h-auto"
      viewBox="0 0 520 240"
    >
      {candleData.map((candle, i) => {
        const x = 20 + i * 22;
        const halfH = candle.height / 2;
        const cy = 120;
        const y = cy - halfH;
        const color = candle.isBullish ? "#22c55e" : "#ef4444";
        return (
          <g key={i}>
            <line
              x1={x + 5} x2={x + 5}
              y1={y - 10} y2={y + candle.height + 10}
              stroke={color} strokeWidth="1.5"
              strokeLinecap="round" opacity="0.7"
            />
            <rect
              className="candle-body"
              x={x} y={y}
              width="10" height={candle.height}
              fill={color} rx="1"
              opacity="0.9"
            />
          </g>
        );
      })}
    </svg>
  );
});
AnimatedCandlesticks.displayName = "AnimatedCandlesticks";

// ─── Main Component ───────────────────────────────────────────────────────────
const Features = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const sectionsRef  = useRef<HTMLDivElement[]>([]);
  const stRef        = useRef<ScrollTrigger | null>(null);
  const headingTlRef = useRef<gsap.core.Timeline | null>(null);

  const [activeSection, setActiveSection] = useState(0);
  const [mounted, setMounted]             = useState(false);
  const [isSmall, setIsSmall]             = useState(false);

  // ── Mount + screen-size detection ──────────────────────────────────────────
  useEffect(() => {
    setMounted(true);
    const update = () => setIsSmall(window.innerWidth < 768);
    update();
    window.addEventListener("resize", update, { passive: true });
    return () => window.removeEventListener("resize", update);
  }, []);

  // ── Heading character animation (section 0 only) ────────────────────────────
  useEffect(() => {
    if (activeSection !== 0) {
      headingTlRef.current?.pause();
      return;
    }

    const chars = gsap.utils.toArray<HTMLElement>(".signup-heading .char");
    if (!chars.length) return;

    headingTlRef.current?.kill();

    gsap.set(chars, {
      autoAlpha: 1,
      yPercent: (i) => (i % 2 === 0 ? 150 : -150),
      rotateX: 90,
    });

    const even = chars.filter((_, i) => i % 2 === 0);
    const odd  = chars.filter((_, i) => i % 2 !== 0);

    const tl = gsap.timeline({ repeat: -1, repeatDelay: 0.8, delay: 0.4 });
    tl.to(even, { yPercent: -300, rotateX: -360, duration: 1, ease: "power2.inOut", stagger: 0.03 })
      .to(odd,  { yPercent: 300,  rotateX: 360,  duration: 1, ease: "power2.inOut", stagger: 0.03 }, "<")
      .to(chars,{ yPercent: 0,    rotateX: 0,    duration: 0.45, ease: "back.out(2)", stagger: 0.05 }, "+=0.05")
      .to({}, { duration: 1.2 })
      .to(even, { yPercent: 200,  rotateX: 180,  duration: 0.45, ease: "power2.in", stagger: { each: 0.02, from: "end" } }, "+=0.05")
      .to(odd,  { yPercent: -200, rotateX: -180, duration: 0.45, ease: "power2.in", stagger: { each: 0.02, from: "end" } }, "<");

    headingTlRef.current = tl;
    return () => tl.kill();
  }, [activeSection]);

  // ── Initial section visibility ──────────────────────────────────────────────
  useEffect(() => {
    if (!mounted) return;
    sectionsRef.current.forEach((s, i) => {
      if (!s) return;
      gsap.set(s, {
        autoAlpha: i === 0 ? 1 : 0,
        y: i === 0 ? 0 : 60,
        scale: i === 0 ? 1 : 0.96,
        pointerEvents: i === 0 ? "auto" : "none",
      });
    });
  }, [mounted]);

  // ── ScrollTrigger — the main glitch source on mobile ───────────────────────
  // FIX 1: scrub: true (not scrub:1) on mobile — integer scrub causes
  //         multiple rapid gsap.to calls per frame which fights the browser
  //         compositor and produces visible jank.
  // FIX 2: Use will-change only during scroll, remove after — prevents
  //         the GPU layer staying promoted and eating memory on mobile.
  // FIX 3: onUpdate now uses gsap.set() instead of gsap.to() for the
  //         non-active sections so there's no tween queue pile-up on mobile.
  useEffect(() => {
    if (!mounted || !containerRef.current) return;

    const mobile     = isMobileDevice();
    const totalH     = (sections.length - 1) * window.innerHeight;

    // Promote layers only while pinned to hint GPU compositing
    const promoteAll = () =>
      sectionsRef.current.forEach((s) => {
        if (s) s.style.willChange = "transform, opacity";
      });
    const demoteAll = () =>
      sectionsRef.current.forEach((s) => {
        if (s) s.style.willChange = "auto";
      });

    const st = ScrollTrigger.create({
      trigger: containerRef.current,
      start:   "top top",
      end:     `+=${totalH}`,
      pin:     true,
      // On mobile use scrub:true (boolean) — smoother than integer scrub
      scrub:   mobile ? true : 1,
      onToggle: (self) => {
        if (self.isActive) promoteAll(); else demoteAll();
      },
      onUpdate: (self) => {
        const progress = self.progress;
        const newIndex = Math.min(
          sections.length - 1,
          Math.floor(progress * sections.length),
        );

        if (newIndex !== activeSection) setActiveSection(newIndex);

        sectionsRef.current.forEach((section, i) => {
          if (!section) return;
          const sp = progress * sections.length - i; // section-local progress

          if (sp >= 0 && sp <= 1) {
            // Active section — use set() on mobile to avoid tween queuing
            if (mobile) {
              gsap.set(section, { autoAlpha: 1, y: 0, scale: 1, pointerEvents: "auto" });
            } else {
              gsap.to(section, { autoAlpha: 1, y: 0, scale: 1, pointerEvents: "auto", duration: 0.25, overwrite: true });
            }
          } else if (sp < 0) {
            // Upcoming section (below)
            if (mobile) {
              gsap.set(section, { autoAlpha: 0, y: 50, scale: 0.97, pointerEvents: "none" });
            } else {
              gsap.to(section, { autoAlpha: 0, y: 80, scale: 0.93, pointerEvents: "none", duration: 0.25, overwrite: true });
            }
          } else {
            // Past section (above)
            if (mobile) {
              gsap.set(section, { autoAlpha: 0, y: -50, scale: 0.97, pointerEvents: "none" });
            } else {
              gsap.to(section, { autoAlpha: 0, y: -80, scale: 0.93, pointerEvents: "none", duration: 0.25, overwrite: true });
            }
          }
        });
      },
    });

    stRef.current = st;
    return () => {
      st.kill();
      demoteAll();
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  // ── Manual nav (icon clicks) ────────────────────────────────────────────────
  const goToSection = useCallback(
    (index: number) => {
      if (index === activeSection || !stRef.current) return;

      const prev = sectionsRef.current[activeSection];
      const next = sectionsRef.current[index];
      if (!prev || !next) return;

      gsap.to(prev, { autoAlpha: 0, y: -80, scale: 0.93, pointerEvents: "none", duration: 0.5, ease: "power2.inOut", overwrite: true });
      gsap.fromTo(next, { autoAlpha: 0, y: 80, scale: 0.93 }, { autoAlpha: 1, y: 0, scale: 1, pointerEvents: "auto", duration: 0.5, ease: "power2.inOut" });
      setActiveSection(index);
    },
    [activeSection],
  );

  // ── Section content definitions ─────────────────────────────────────────────
  const sections = [
    {
      title: "Low-friction Onboarding",
      icon: LogIn,
      content: (
        <div className="w-full flex items-center justify-center px-4">
          <div className="relative flex flex-col items-center">
            {/* Phone frame */}
            <div className="relative bg-gradient-to-b from-white to-white/20 rounded-[2rem] w-[200px] h-[400px] md:w-[230px] md:h-[460px] flex flex-col items-center justify-start shadow-[0_0_50px_rgba(255,255,255,0.15)]">
              <div className="absolute top-2 w-[60px] h-[8px] bg-black rounded-full opacity-80" />
              <h2 className="signup-heading text-center text-2xl md:text-3xl font-extrabold mt-10 text-black overflow-hidden select-none">
                {"SIGN UP".split("").map((char, index) => (
                  <span key={index} className="char" style={{ display: "inline-block" }}>
                    {char === " " ? "\u00A0" : char}
                  </span>
                ))}
              </h2>
            </div>

            {/* Login card — overlapping the phone */}
            <div className="absolute top-[100px] md:top-[110px] bg-[#070025]/90 backdrop-blur-xl rounded-2xl border border-purple-500/30 shadow-[0_0_30px_rgba(75,0,255,0.5)] px-6 py-5 w-[270px] md:w-[300px]">
              <p className="text-xs text-gray-300 mb-3">
                Don't have an account?{" "}
                <span className="text-white font-semibold">Create now!</span>
              </p>
              <input
                type="text"
                placeholder="Username"
                className="w-full bg-white/5 border border-gray-600 rounded-lg px-3 py-2 text-sm mb-2 focus:outline-none focus:border-purple-500 text-white placeholder-gray-500 transition-colors"
                suppressHydrationWarning
              />
              <input
                type="password"
                placeholder="Password"
                className="w-full bg-white/5 border border-gray-600 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:border-purple-500 text-white placeholder-gray-500 transition-colors"
                suppressHydrationWarning
              />
              <div className="flex items-center gap-2 text-xs mb-4">
                <input type="checkbox" id="remember" className="accent-purple-500" />
                <label htmlFor="remember" className="text-gray-400">Remember Me</label>
              </div>
              <button
                suppressHydrationWarning
                className="w-full bg-gradient-to-r from-[#00FF5A] to-[#00cc48] text-black font-bold py-2 rounded-full shadow-lg hover:opacity-90 transition-opacity text-sm"
              >
                Sign Up
              </button>

              <div className="mt-3 flex flex-col items-center gap-2">
                <p className="text-xs text-gray-400">or sign up with</p>
                <div className="flex gap-3">
                  <button
                    suppressHydrationWarning
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    <FaGoogle size={16} />
                  </button>
                  <button
                    suppressHydrationWarning
                    className="p-2 rounded-full bg-white/10 hover:bg-white/20 transition-colors"
                  >
                    <FaFacebook size={16} color="#1877F2" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Voice & Video Assist",
      icon: Mic,
      content: (
        <div className="flex gap-4 md:gap-8 mt-16 md:mt-0 items-end mb-6 justify-center px-4">
          {/* Voice card */}
          <div className="w-40 h-[320px] md:w-60 md:h-[440px] border-2 border-white/30 bg-gradient-to-b from-[#060041] to-black/60 rounded-3xl px-3 py-6 md:px-4 md:py-8 shadow-2xl flex flex-col items-center justify-between relative overflow-hidden flex-shrink-0">
            <div className="absolute top-3 left-1/2 -translate-x-1/2 w-7 h-2 bg-black rounded-full" />
            <div className="flex-1 flex items-center justify-center">
              <img src="/assets/Group_35.png" alt="AI avatar" className="w-20 h-20 md:w-auto md:h-auto object-contain" />
            </div>
            <div className="text-center mb-4 md:mb-8 px-2">
              <h3 className="text-base md:text-2xl font-bold mb-1">Hello User!</h3>
              <p className="text-xs text-gray-300 leading-relaxed hidden md:block">
                How can I help you today — account info, bookings, or payments?
              </p>
            </div>
            <div className="relative w-10 h-10 md:w-14 md:h-14 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-2 border-blue-400 animate-ping" />
              <div className="w-10 h-10 md:w-14 md:h-14 bg-white rounded-full flex items-center justify-center shadow-lg relative z-10">
                <Mic className="w-5 h-5 md:w-6 md:h-6 text-black" />
              </div>
            </div>
          </div>

          {/* Video card */}
          <div className="w-32 h-52 md:w-40 md:h-64 bg-gray-900 rounded-3xl overflow-hidden shadow-2xl relative flex-shrink-0 border border-white/10">
            <video
              src="/assets/Hailuo_Video_A realistic mobile video call _433313253109002244.mp4"
              className="w-full h-full object-cover"
              autoPlay
              loop
              muted
              playsInline
            />
          </div>
        </div>
      ),
    },
    {
      title: "Broker Integration",
      icon: Users,
      content: (
        <div className="relative mt-16 md:mt-0 flex gap-4 items-end mb-6 justify-center px-4">
          <img
            src="/assets/mobile1.png"
            className="w-[220px] h-[320px] md:w-[28rem] md:h-[420px] lg:w-[34rem] lg:h-[480px] relative z-0 object-contain"
            alt="mobile trading app"
          />
          <img
            src="/assets/d9defec61295665d908f25f7776d8e6a63b8034c.png"
            className="absolute top-16 md:top-4 z-10 h-[80px] md:h-[180px] lg:h-[220px] w-auto"
            alt="bull"
          />
          <div className="absolute bottom-20 lg:bottom-0 z-20 -right-2 md:-right-8 lg:-right-12">
            <AnimatedCandlesticks />
          </div>
        </div>
      ),
    },
    {
      title: "Compliance-first",
      icon: FileText,
      content: (
        <div className="w-full flex items-center justify-center h-[60vh] md:h-[75vh] bg-transparent overflow-hidden relative px-4">
          <img
            src="/assets/mobile2.png"
            alt="trading chart"
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[220px] h-[320px] md:w-[28rem] md:h-[420px] lg:w-[34rem] lg:h-[480px] z-0 pointer-events-none object-contain"
          />
          <div className="relative z-10">
            <HexagonPuzzle />
          </div>
        </div>
      ),
    },
    {
      title: "Chat-native Trading",
      icon: MessageCircle,
      content: <ChatNativeTrading />,
    },
  ];

  // ── Nav icons (desktop sidebar, mobile bottom dots) ─────────────────────────
  const NavIcons = () => (
    <>
      {/* Desktop: vertical sidebar right */}
      {!isSmall && mounted && (
        <div className="absolute right-[8%] lg:right-[12%] top-1/2 -translate-y-1/2 flex flex-col gap-6 z-50">
          {sections.map((item, i) => {
            const isActive = i === activeSection;
            const Icon = item.icon;
            return (
              <div
                key={i}
                onClick={() => goToSection(i)}
                className="relative cursor-pointer transition-all duration-500"
                style={{ transform: isActive ? "scale(1.3)" : "scale(1)", opacity: isActive ? 1 : 0.4 }}
              >
                <div className="relative w-12 h-12">
                  {isActive ? (
                    <div className="absolute inset-0 rounded-full bg-gradient-to-b from-[#CF0CF6] to-[#2226FF] p-[2px]">
                      <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="w-full h-full rounded-full bg-blue-900/30 border border-blue-500/30 flex items-center justify-center hover:border-blue-400/60 transition-colors">
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  )}
                </div>
                {isActive && (
                  <>
                    <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping" />
                    <div className="absolute -inset-2 rounded-full border border-blue-400/40 animate-pulse" />
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile: horizontal dot bar at bottom */}
      {isSmall && mounted && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-3 z-50">
          {sections.map((_, i) => (
            <button
              key={i}
              onClick={() => goToSection(i)}
              className="transition-all duration-300"
              aria-label={`Go to section ${i + 1}`}
            >
              <div
                className={`rounded-full transition-all duration-300 ${
                  i === activeSection
                    ? "w-6 h-2 bg-white"
                    : "w-2 h-2 bg-white/30"
                }`}
              />
            </button>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="relative w-full mx-auto h-screen overflow-hidden"
      >
        {sections.map((section, i) => (
          <div
            key={i}
            ref={(el) => { sectionsRef.current[i] = el!; }}
            className="absolute inset-0 w-full h-screen flex items-center justify-center"
            // Start invisible — GSAP sets section 0 to visible after mount
            style={{ opacity: 0, visibility: "hidden", pointerEvents: "none" }}
          >
            <div className="relative z-10 w-full h-[90vh] flex flex-col">
              {/* Section title */}
              <div className="w-full flex pl-4 md:pl-8 lg:pl-32 pt-3 pb-1">
                <h1 className="text-base md:text-2xl lg:text-2xl font-semibold text-white tracking-wide">
                  {section.title}
                </h1>
              </div>

              {/* Section content */}
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                {section.content}
              </div>
            </div>
          </div>
        ))}

        <NavIcons />
      </div>
    </div>
  );
};

export default Features;