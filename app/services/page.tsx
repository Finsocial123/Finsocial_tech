"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  ShieldCheck, Globe, Workflow, Code2,
  X, CheckCircle2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import CalendlyPopupButton from "@/components/schedule/CalendlyPopupButton";

/* ─────────────────────────────────────────
   Interactive Particle Canvas
   - Particles flee cursor within 120px
   - Lines glow purple near cursor
   - Cursor ripple ring on click
───────────────────────────────────────── */
type Particle = {
  x: number; y: number;
  r: number;
  sx: number; sy: number;
  vx: number; vy: number;
};

type Ripple = { x: number; y: number; age: number };

function ParticleCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef   = useRef<number>(0);
  const mouseRef  = useRef({ x: -9999, y: -9999 });
  const ripplesRef = useRef<Ripple[]>([]);

  const stateRef = useRef<{
    particles: Particle[];
    w: number; h: number;
  }>({ particles: [], w: 0, h: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;

    const resize = () => {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
      stateRef.current.w = canvas.width;
      stateRef.current.h = canvas.height;
      // Reduce particle count on small screens for performance
      const count = window.innerWidth < 640 ? 100 : 220;
      createParticles(count);
    };

    const createParticles = (n: number) => {
      const { w, h } = stateRef.current;
      stateRef.current.particles = Array.from({ length: n }, () => {
        const sx = (Math.random() - 0.5) * 0.55;
        const sy = (Math.random() - 0.5) * 0.55;
        return { x: Math.random() * w, y: Math.random() * h,
                 r: Math.random() * 2.2 + 1,
                 sx, sy, vx: sx, vy: sy };
      });
    };

    const onMove = (cx: number, cy: number) => {
      mouseRef.current = { x: cx, y: cy };
    };
    const onClick = (cx: number, cy: number) => {
      ripplesRef.current.push({ x: cx, y: cy, age: 0 });
    };

    const onMouseMove  = (e: MouseEvent)  => onMove(e.clientX, e.clientY);
    const onTouchMove  = (e: TouchEvent)  => {
      onMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onMouseClick = (e: MouseEvent)  => onClick(e.clientX, e.clientY);
    const onTouchStart = (e: TouchEvent)  => {
      onClick(e.touches[0].clientX, e.touches[0].clientY);
    };
    const onMouseLeave = () => { mouseRef.current = { x: -9999, y: -9999 }; };

    window.addEventListener("mousemove",  onMouseMove);
    window.addEventListener("touchmove",  onTouchMove,  { passive: true });
    window.addEventListener("click",      onMouseClick);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("mouseleave", onMouseLeave);
    window.addEventListener("resize",     resize);

    const REPEL_RADIUS = 120;
    const REPEL_FORCE  = 2.8;
    const CONNECT_DIST = 110;
    const CURSOR_GLOW  = 160;

    const draw = () => {
      const { particles, w, h } = stateRef.current;
      const { x: mx, y: my } = mouseRef.current;
      ctx.clearRect(0, 0, w, h);

      ripplesRef.current = ripplesRef.current.filter(rp => rp.age < 60);
      for (const rp of ripplesRef.current) {
        const progress = rp.age / 60;
        const radius   = progress * 140;
        const alpha    = (1 - progress) * 0.5;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(168,85,247,${alpha})`;
        ctx.lineWidth   = 1.5;
        ctx.stroke();
        rp.age++;
      }

      if (mx > 0) {
        const grad = ctx.createRadialGradient(mx, my, 0, mx, my, CURSOR_GLOW);
        grad.addColorStop(0,   "rgba(168,85,247,0.12)");
        grad.addColorStop(1,   "rgba(168,85,247,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(mx, my, CURSOR_GLOW, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const p of particles) {
        const dx   = p.x - mx;
        const dy   = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < REPEL_RADIUS && dist > 0) {
          const force = (1 - dist / REPEL_RADIUS) * REPEL_FORCE;
          p.vx += (dx / dist) * force;
          p.vy += (dy / dist) * force;
        }

        p.vx += (p.sx - p.vx) * 0.04;
        p.vy += (p.sy - p.vy) * 0.04;
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < -p.r) p.x = w; else if (p.x > w + p.r) p.x = -p.r;
        if (p.y < -p.r) p.y = h; else if (p.y > h + p.r) p.y = -p.r;

        const cursorDist = Math.sqrt((p.x - mx) ** 2 + (p.y - my) ** 2);
        const nearCursor  = cursorDist < CURSOR_GLOW;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + (nearCursor ? 0.8 : 0), 0, Math.PI * 2);
        ctx.fillStyle = nearCursor
          ? `rgba(200,160,255,0.95)`
          : `rgba(255,255,255,0.82)`;
        ctx.fill();
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const p1 = particles[i], p2 = particles[j];
          const dx = p1.x - p2.x, dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist >= CONNECT_DIST) continue;

          const fade = 1 - dist / CONNECT_DIST;
          const d1 = Math.sqrt((p1.x - mx) ** 2 + (p1.y - my) ** 2);
          const d2 = Math.sqrt((p2.x - mx) ** 2 + (p2.y - my) ** 2);
          const nearMouse = Math.min(d1, d2) < CURSOR_GLOW;

          if (nearMouse) {
            ctx.strokeStyle = `rgba(168,85,247,${fade * 0.85})`;
            ctx.lineWidth   = 0.9;
          } else {
            ctx.strokeStyle = `rgba(255,255,255,${fade * 0.5})`;
            ctx.lineWidth   = 0.4;
          }
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }

      animRef.current = requestAnimationFrame(draw);
    };

    resize();
    draw();

    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener("mousemove",  onMouseMove);
      window.removeEventListener("touchmove",  onTouchMove);
      window.removeEventListener("click",      onMouseClick);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("mouseleave", onMouseLeave);
      window.removeEventListener("resize",     resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ position: "fixed", inset: 0, zIndex: 0,
               background: "black", display: "block" }}
    />
  );
}

/* ─────────────────────────────────────────
   Main Page Component
───────────────────────────────────────── */
export default function AIProductPageWithParticles() {
  const [selectedService, setSelectedService] = useState<(typeof services)[0] | null>(null);
  const servicesSectionRef = useRef<HTMLElement>(null);

  const scrollToServices = () => {
    servicesSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Lock body scroll when modal is open
  useEffect(() => {
    if (selectedService) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [selectedService]);

  const services = [
    {
      id: "ecommerce",
      title: "E-commerce Order Management",
      shortDesc: "AI-driven workflows for inventory synchronization and demand forecasting.",
      icon: <Workflow className="w-6 h-6" />,
      stats: "46% Faster Cycles",
      // On mobile: full width. On md+: span 2 cols.
      className: "col-span-1 md:col-span-2",
      details: {
        headline: "Intelligent Fulfillment Ecosystem",
        description:
          "Transform your logistics from reactive to proactive with agents that manage the entire lifecycle.",
        benefits: [
          "Real-time synchronization across Shopify, Amazon, and Flipkart",
          "Automated order routing reducing cycle times by 46%",
          "Cost reduction of up to $15 per order through automation",
          "Conversational Slack-integrated bots for natural language inventory commands",
        ],
        tech: "ZBrain, Kibo Commerce, Voiceflow",
      },
    },
    {
      id: "qa-security",
      title: "QA & Security Intelligence",
      shortDesc: "Self-healing automation and real-time vulnerability scanning.",
      icon: <ShieldCheck className="w-6 h-6" />,
      stats: "200% Remediation Speed",
      className: "col-span-1",
      details: {
        headline: "Autonomous Quality Assurance",
        description:
          "Shift-left your security and testing with AI that fixes itself and predicts breaches.",
        benefits: [
          "Self-healing scripts that automatically adapt to UI changes",
          "Visual AI (Applitools) to detect layout bugs across all device types",
          "IDE-integrated vulnerability scanning (SQL Injection, etc.)",
          "Automated code patching with tools like Veracode Fix",
        ],
        tech: "Snyk, Applitools, Testim, Veracode",
      },
    },
    {
      id: "dot-net",
      title: "Full-Stack .NET & React AI",
      shortDesc: "Intelligent apps built with ML.NET and Azure, reducing dev time by 40%.",
      icon: <Code2 className="w-6 h-6" />,
      stats: "40% Dev Efficiency",
      className: "col-span-1",
      details: {
        headline: "Next-Gen Application Stack",
        description:
          "Bridging enterprise-grade .NET backends with dynamic React frontends using native AI.",
        benefits: [
          "Native C# machine learning via ML.NET (No Python required)",
          "Azure Cognitive Services integration for Vision and NLP",
          "Design-to-code automation converting Figma to React instantly",
          "AI-driven performance logs to predict and prevent system downtime",
        ],
        tech: "ML.NET, Azure, TensorFlow.js, Anima",
      },
    },
    {
      id: "web-ecosystems",
      title: "Custom AI Web Ecosystems",
      shortDesc: "Adaptive platforms featuring Generative AI and predictive UX optimization.",
      icon: <Globe className="w-6 h-6" />,
      stats: "Real-time Personalization",
      className: "col-span-1 md:col-span-2",
      details: {
        headline: "Thinking Web Platforms",
        description:
          "Traditional websites evolve into adaptive environments that understand user intent.",
        benefits: [
          "Generative AI integration (ChatGPT API) for dynamic content creation",
          "AI-powered SEO optimization via SurferSEO and SEMrush integration",
          "24/7 Virtual Assistants that understand complex user intent",
          "Real-time UI/UX adjustments based on live user behavior analysis",
        ],
        tech: "OpenAI, LangChain, SurferSEO, AWS/GCP",
      },
    },
  ];

  const router = useRouter();

  return (
    <>
      <ParticleCanvas />

      <div
        className="relative z-10 min-h-screen text-zinc-100 font-sans selection:bg-purple-500/30"
        style={{ background: "transparent" }}
      >
        {/* Depth overlays */}
        <div className="fixed inset-0 z-0 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[40%] sm:w-[40%] bg-purple-900/10 blur-[120px] rounded-full" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[40%] sm:w-[40%] bg-blue-900/10 blur-[120px] rounded-full" />
        </div>

        {/* ── Hero ── */}
        <section className="relative pt-28 sm:pt-36 md:pt-44 pb-16 sm:pb-20 px-4 sm:px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="text-5xl sm:text-6xl md:text-8xl font-black tracking-tighter bg-gradient-to-b from-white to-zinc-500 bg-clip-text text-transparent leading-[0.9] mb-6 sm:mb-8"
          >
            DEPLOY <br /> INTELLIGENCE.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="max-w-2xl mx-auto text-zinc-400 text-base sm:text-lg mb-8 sm:mb-10 px-2"
          >
            Transforming legacy infrastructure with pre-built models and custom neural workflows.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <Button
              size="lg"
              onClick={scrollToServices}
              className="rounded-full bg-white text-black font-bold uppercase tracking-widest px-8 py-6 sm:px-10 sm:py-7 text-sm sm:text-base hover:bg-zinc-200"
            >
              Explore Services
            </Button>
          </motion.div>
        </section>

        {/* ── Services Grid ── */}
        <section ref={servicesSectionRef} className="relative py-16 sm:py-24 px-4 sm:px-6 max-w-7xl mx-auto">
          {/*
            Mobile:  single column (each card full-width)
            md+:     3-column grid (col-span-2 cards are wide)
          */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {services.map((s, i) => (
              <motion.div
                key={s.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i, duration: 0.5 }}
                whileHover={{ y: -5 }}
                onClick={() => setSelectedService(s)}
                className={`${s.className} group cursor-pointer relative p-6 sm:p-8 md:p-10 rounded-[24px] sm:rounded-[32px] border border-white/10 bg-black/40 backdrop-blur-sm hover:bg-white/[0.06] transition-all`}
              >
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-purple-500/10 flex items-center justify-center mb-4 sm:mb-6 text-purple-400">
                  {s.icon}
                </div>
                <span className="text-[10px] font-black text-purple-500 uppercase tracking-[0.2em] mb-2 block">
                  {s.stats}
                </span>
                <h4 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">{s.title}</h4>
                <p className="text-zinc-500 text-sm mb-4 sm:mb-6">{s.shortDesc}</p>
                <div className="text-[10px] font-black uppercase text-white/20 group-hover:text-white transition-colors">
                  Tap to explore details →
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── Modal ── */}
        <AnimatePresence>
          {selectedService && (
            <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6">
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setSelectedService(null)}
                className="absolute inset-0 bg-black/80 backdrop-blur-md"
              />

              {/*
                Mobile: slides up from bottom as a sheet (rounded top corners only)
                sm+:    centered card with full rounded corners
              */}
              <motion.div
                initial={{ scale: 1, opacity: 0, y: "100%" }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 1, opacity: 0, y: "100%" }}
                transition={{ type: "spring", damping: 30, stiffness: 300 }}
                className="relative w-full sm:max-w-3xl bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-t-[32px] sm:rounded-[40px] overflow-hidden shadow-2xl max-h-[92vh] sm:max-h-[85vh] flex flex-col"
              >
                {/* Drag handle visible on mobile */}
                <div className="flex justify-center pt-3 pb-1 sm:hidden flex-shrink-0">
                  <div className="w-10 h-1 rounded-full bg-white/20" />
                </div>

                {/* Scrollable content */}
                <div className="overflow-y-auto flex-1">
                  <div className="p-6 sm:p-8 md:p-12">
                    {/* Close button */}
                    <button
                      onClick={() => setSelectedService(null)}
                      className="absolute top-4 right-4 sm:top-8 sm:right-8 p-2 rounded-full bg-white/5 hover:bg-white/10 transition-colors z-10"
                    >
                      <X className="w-5 h-5 text-zinc-400" />
                    </button>

                    {/* Header */}
                    <div className="flex items-start gap-3 sm:gap-4 mb-6 sm:mb-8 pr-10">
                      <div className="p-2.5 sm:p-3 bg-purple-500/10 rounded-xl sm:rounded-2xl text-purple-400 flex-shrink-0">
                        {selectedService.icon}
                      </div>
                      <div>
                        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
                          {selectedService.details.headline}
                        </h2>
                        <p className="text-purple-500 font-bold text-xs uppercase tracking-widest mt-1">
                          {selectedService.stats}
                        </p>
                      </div>
                    </div>

                    <p className="text-zinc-400 text-base sm:text-lg mb-6 sm:mb-8 leading-relaxed">
                      {selectedService.details.description}
                    </p>

                    {/* Benefits — 1 col on mobile, 2 cols on sm+ */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-10">
                      {selectedService.details.benefits.map((benefit, idx) => (
                        <div key={idx} className="flex gap-3 text-sm text-zinc-300">
                          <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>{benefit}</span>
                        </div>
                      ))}
                    </div>

                    {/* Tech stack */}
                    <div className="pt-6 sm:pt-8 border-t border-white/5 flex flex-wrap items-center gap-3 sm:gap-4">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-zinc-500">
                        Technology Stack:
                      </span>
                      <span className="px-3 sm:px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium italic">
                        {selectedService.details.tech}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* ── CTA ── */}
        <section className="py-20 sm:py-28 md:py-32 px-4 sm:px-6">
          <div className="max-w-5xl mx-auto relative rounded-[32px] sm:rounded-[40px] md:rounded-[48px] p-8 sm:p-14 md:p-24 overflow-hidden border border-white/10 bg-black/50 backdrop-blur-sm text-center shadow-2xl shadow-purple-500/10">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(120,0,255,0.1),transparent)]" />
            <h2 className="relative z-10 text-3xl sm:text-4xl md:text-6xl font-bold mb-5 sm:mb-8 tracking-tighter">
              BUILD THE FUTURE
            </h2>
            <p className="relative z-10 text-zinc-400 text-base sm:text-lg mb-8 sm:mb-12 max-w-xl mx-auto">
              Partner with us to create intelligent, adaptive platforms that offer a competitive edge
              in the market.
            </p>
            <CalendlyPopupButton
              className="relative z-10 rounded-full bg-purple-600 hover:bg-purple-500 text-white px-8 sm:px-12 py-6 sm:py-8 text-xs sm:text-sm font-black uppercase tracking-widest shadow-[0_0_40px_rgba(147,51,234,0.4)] transition-all hover:scale-105"
            >
              Book AI Strategy Session
            </CalendlyPopupButton>
          </div>
        </section>
      </div>
    </>
  );
}