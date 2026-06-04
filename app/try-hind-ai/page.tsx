"use client"

import { useState, useEffect, useRef } from "react"
import { motion, useMotionValue, useTransform, AnimatePresence } from "framer-motion"
import { AnimatedText } from "@/components/animated-text"
import { EnhancedButton } from "@/components/ui-button"
import { ArrowRight, Sparkles } from "lucide-react"
import Image from "next/image"

/* ── Floating geometric shapes in background ── */
function GeometricBg() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Large ring top-right */}
      <motion.div
        className="absolute -top-32 -right-32 w-[520px] h-[520px] rounded-full border border-amber-400/10"
        animate={{ rotate: 360 }}
        transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
      />
      <motion.div
        className="absolute -top-20 -right-20 w-[380px] h-[380px] rounded-full border border-amber-400/8"
        animate={{ rotate: -360 }}
        transition={{ duration: 45, repeat: Infinity, ease: "linear" }}
      />

      {/* Diagonal slash lines */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.04]" xmlns="http://www.w3.org/2000/svg">
        {Array.from({ length: 12 }).map((_, i) => (
          <line
            key={i}
            x1={-200 + i * 160}
            y1="0"
            x2={i * 160 + 400}
            y2="100%"
            stroke="#f59e0b"
            strokeWidth="1"
          />
        ))}
      </svg>

      {/* Bottom-left glow blob */}
      <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full bg-amber-500/5 blur-[100px]" />
      {/* Center subtle glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] rounded-full bg-amber-400/3 blur-[120px]" />

      {/* Small floating squares */}
      {[
        { top: "15%", left: "8%", size: 8, delay: 0 },
        { top: "72%", left: "5%", size: 5, delay: 1.2 },
        { top: "40%", right: "6%", size: 10, delay: 0.6 },
        { top: "85%", right: "12%", size: 6, delay: 2 },
        { top: "25%", left: "45%", size: 4, delay: 1.8 },
      ].map((s, i) => (
        <motion.div
          key={i}
          className="absolute border border-amber-400/20 rotate-45"
          style={{
            top: s.top,
            left: (s as any).left,
            right: (s as any).right,
            width: s.size,
            height: s.size,
          }}
          animate={{ y: [0, -12, 0], opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 4 + i, repeat: Infinity, delay: s.delay, ease: "easeInOut" }}
        />
      ))}
    </div>
  )
}

/* ── Tilt card wrapper ── */
function TiltCard({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useTransform(y, [-0.5, 0.5], [6, -6])
  const rotateY = useTransform(x, [-0.5, 0.5], [-6, 6])

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = ref.current!.getBoundingClientRect()
    x.set((e.clientX - rect.left) / rect.width - 0.5)
    y.set((e.clientY - rect.top) / rect.height - 0.5)
  }
  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1000 }}
      transition={{ type: "spring", stiffness: 300, damping: 30 }}
    >
      {children}
    </motion.div>
  )
}

/* ── Animated counter ── */
function Counter({ to, suffix = "" }: { to: number; suffix?: string }) {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const step = Math.ceil(to / 60)
    const timer = setInterval(() => {
      start += step
      if (start >= to) { setCount(to); clearInterval(timer) }
      else setCount(start)
    }, 20)
    return () => clearInterval(timer)
  }, [to])
  return <span>{count}{suffix}</span>
}

/* ── Main page ── */
export default function TryHindAIPage() {
  const features = ["Content ideation", "Creative writing", "Design concepts"]
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className="relative min-h-screen overflow-hidden"
      style={{ background: "#0d0d0f", fontFamily: "'DM Sans', sans-serif" }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,700;0,9..40,900;1,9..40,300&family=DM+Serif+Display:ital@0;1&display=swap');

        .hind-serif { font-family: 'DM Serif Display', serif; }

        .amber-glow {
          box-shadow:
            0 0 0 1px rgba(245,158,11,0.2),
            0 0 40px rgba(245,158,11,0.08),
            0 0 80px rgba(245,158,11,0.04);
        }

        .amber-glow-hover:hover {
          box-shadow:
            0 0 0 1px rgba(245,158,11,0.4),
            0 0 60px rgba(245,158,11,0.15),
            0 0 120px rgba(245,158,11,0.06);
        }

        .noise-overlay::after {
          content: '';
          position: absolute;
          inset: 0;
          background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='0.04'/%3E%3C/svg%3E");
          pointer-events: none;
          z-index: 1;
          border-radius: inherit;
        }

        .feature-pill {
          background: rgba(245,158,11,0.06);
          border: 1px solid rgba(245,158,11,0.15);
          transition: all 0.2s ease;
        }
        .feature-pill:hover {
          background: rgba(245,158,11,0.12);
          border-color: rgba(245,158,11,0.35);
        }

        .cta-btn {
          background: linear-gradient(135deg, #f59e0b, #d97706);
          color: #0d0d0f;
          font-weight: 800;
          letter-spacing: 0.05em;
          font-size: 0.85rem;
          transition: all 0.25s ease;
          box-shadow: 0 4px 24px rgba(245,158,11,0.3);
        }
        .cta-btn:hover {
          box-shadow: 0 8px 40px rgba(245,158,11,0.5);
          transform: translateY(-2px);
        }
        .cta-btn:active { transform: translateY(0); }

        .stat-box {
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(255,255,255,0.06);
          transition: border-color 0.2s;
        }
        .stat-box:hover { border-color: rgba(245,158,11,0.25); }
      `}</style>

      <GeometricBg />

      {/* ── Top label strip ── */}
      {/* <motion.div
        className="relative z-10 flex items-center justify-center pt-8"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="flex items-center gap-2 px-4 py-1.5 rounded-full border border-amber-400/20 bg-amber-400/5 text-amber-400 text-xs font-medium tracking-widest uppercase">
          <motion.div
            className="w-1.5 h-1.5 rounded-full bg-amber-400"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          Now in Beta
        </div>
      </motion.div> */}

      {/* ── Hero ── */}
      <div className="relative z-10 container mx-auto px-6 pt-14 pb-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[70vh]">

          {/* Left — editorial text block */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-[1px] bg-amber-400/60" />
              <span className="text-amber-400/80 text-xs font-medium tracking-[0.2em] uppercase">
                FinSocial Intelligence
              </span>
            </div>

            {/* Title */}
            <h1 className="hind-serif text-[clamp(3rem,7vw,5.5rem)] leading-[0.92] text-white mb-2">
              Meet
            </h1>
            <h1 className="hind-serif text-[clamp(3rem,7vw,5.5rem)] leading-[0.92] mb-6">
              <span className="text-amber-400">Hind</span>
              <span className="text-white italic">AI</span>
            </h1>

            <p className="text-zinc-400 text-lg leading-relaxed max-w-md mb-8 font-light">
              A specialized creative intelligence built for finance professionals.
              Generate, ideate, and create — at the speed of thought.
            </p>

            {/* Stats row */}
            <div className="flex gap-4 mb-10">
              {[
                { value: 10, suffix: "x", label: "Faster output" },
                { value: 98, suffix: "%", label: "Accuracy rate" },
                { value: 3, suffix: "s", label: "Avg. response" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  className="stat-box rounded-xl px-4 py-3 flex-1"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.1 }}
                >
                  <div className="text-amber-400 text-xl font-black leading-none">
                    <Counter to={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-zinc-600 text-[11px] mt-1 font-medium">{stat.label}</div>
                </motion.div>
              ))}
            </div>            
          </motion.div>

          {/* Right — the card */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
          >
            <TiltCard>
              <div
                className="relative rounded-2xl overflow-hidden amber-glow amber-glow-hover noise-overlay cursor-default"
                style={{
                  background: "linear-gradient(145deg, #161618, #111113)",
                  border: "1px solid rgba(255,255,255,0.06)",
                }}
                onMouseEnter={() => setHovered(true)}
                onMouseLeave={() => setHovered(false)}
              >
                {/* Inner top accent bar */}
                <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

                {/* Glow orb that follows hover */}
                <motion.div
                  className="absolute top-0 right-0 w-48 h-48 rounded-full bg-amber-400/6 blur-3xl pointer-events-none"
                  animate={{ opacity: hovered ? 1 : 0.3, scale: hovered ? 1.3 : 1 }}
                  transition={{ duration: 0.4 }}
                />

                <div className="relative z-10 p-8">
                  {/* Card header */}
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ background: "rgba(245,158,11,0.12)", border: "1px solid rgba(245,158,11,0.2)" }}
                      >
                        <Image src="/favicon.ico" alt="Hind AI" width={20} height={20}/>
                      </div>
                      <div>
                        <div className="text-white font-bold text-base leading-tight">HindAI</div>
                        <div className="text-zinc-500 text-xs">Creative Studio</div>
                      </div>
                    </div>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 12, repeat: Infinity, ease: "linear" }}
                    >
                      <Sparkles className="w-4 h-4 text-amber-400/50" />
                    </motion.div>
                  </div>

                  {/* Divider */}
                  <div className="h-[1px] bg-white/5 mb-6" />

                  {/* Description */}
                  <p className="text-zinc-400 text-sm leading-relaxed mb-6 font-light">
                    Unleash your creativity with AI-powered content generation designed for the financial world.
                  </p>

                  {/* Feature pills */}
                  <div className="flex flex-wrap gap-2 mb-8">
                    {features.map((f, i) => (
                      <motion.span
                        key={i}
                        className="feature-pill px-3 py-1 rounded-full text-amber-300/70 text-xs font-medium"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6 + i * 0.08 }}
                      >
                        {f}
                      </motion.span>
                    ))}
                  </div>

                  {/* CTA */}
                  <motion.a
                    href="https://hindai.finsocial.tech/"
                    target="_blank"
                    rel="noopener noreferrer"
                    whileTap={{ scale: 0.97 }}
                  >
                    <button className="cta-btn w-full py-3.5 rounded-xl flex items-center justify-center gap-2 group">
                      <span>Access Model</span>
                      <motion.div
                        animate={{ x: hovered ? 4 : 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        <ArrowRight className="w-4 h-4" />
                      </motion.div>
                    </button>
                  </motion.a>

                  {/* Fine print */}
                  <p className="text-center text-zinc-600 text-[11px] mt-3">
                    Free during beta · No credit card required
                  </p>
                </div>
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </div>

      {/* ── Bottom marquee strip ── */}
      <div className="relative z-10 border-t border-white/5 overflow-hidden py-4">
        <motion.div
          className="flex gap-12 whitespace-nowrap text-zinc-700 text-xs font-medium tracking-widest uppercase"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
        >
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="flex items-center gap-4">
              <span className="w-1 h-1 rounded-full bg-amber-400/30 inline-block" />
              AI-Powered Finance
              <span className="w-1 h-1 rounded-full bg-amber-400/30 inline-block" />
              Creative Intelligence
              <span className="w-1 h-1 rounded-full bg-amber-400/30 inline-block" />
              FinSocial Technology
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  )
}