"use client"

import { useTheme } from "next-themes"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import {
  BarChart4,
  PieChart,
  LineChart,
  CandlestickChart,
  TrendingUp,
  Percent,
  Briefcase,
  Building2,
} from "lucide-react"

export function InvestorBackground() {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const isDark = theme === "dark"

  // Investment-related words for the background
  const investmentWords = [
    "Investment",
    "ROI",
    "Venture",
    "Capital",
    "Growth",
    "Equity",
    "Funding",
    "Portfolio",
    "Fintech",
    "Blockchain",
    "AI",
    "Finance",
    "Startup",
    "Valuation",
    "Dividend",
    "Yield",
  ]

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base Background - different for dark/light modes */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? "bg-gradient-to-br from-gray-900 via-blue-900/20 to-gray-900"
            : "bg-gradient-to-br from-blue-50 via-white to-blue-50"
        }`}
      />

      {/* Grid overlay */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10" />

      {/* Animated grid lines */}
      <div className="absolute inset-0">
        {/* Horizontal lines */}
        {Array.from({ length: 8 }).map((_, i) => (
          <motion.div
            key={`h-line-${i}`}
            className="absolute left-0 right-0 h-px"
            style={{
              top: `${(i + 1) * 12}%`,
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.07)" : "rgba(0, 0, 0, 0.05)",
            }}
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: i * 0.1 }}
          />
        ))}

        {/* Vertical lines */}
        {Array.from({ length: 10 }).map((_, i) => (
          <motion.div
            key={`v-line-${i}`}
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${(i + 1) * 9}%`,
              backgroundColor: isDark ? "rgba(255, 255, 255, 0.07)" : "rgba(0, 0, 0, 0.05)",
            }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{ duration: 1.5, delay: i * 0.1 }}
          />
        ))}
      </div>

      {/* Investment words floating in the background */}
      <div className="absolute inset-0">
        {investmentWords.map((word, i) => {
          const x = (i % 4) * 25 + Math.random() * 10
          const y = Math.floor(i / 4) * 25 + Math.random() * 10
          const size = Math.random() * 0.5 + 0.8 // 0.8 to 1.3 scale
          const delay = Math.random() * 5
          const duration = Math.random() * 5 + 8 // 8-13 seconds

          return (
            <motion.div
              key={`word-${i}`}
              className="absolute font-bold"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                color: isDark
                  ? i % 3 === 0
                    ? "rgba(96, 165, 250, 0.3)"
                    : "rgba(255, 255, 255, 0.1)"
                  : i % 3 === 0
                    ? "rgba(59, 130, 246, 0.3)"
                    : "rgba(0, 0, 0, 0.07)",
                fontSize: `${Math.floor(size * 2 + 1)}rem`,
                opacity: 0,
              }}
              animate={{
                opacity: [0, 0.7, 0],
                scale: [0.9, 1, 0.95],
                y: [0, -10, 0],
              }}
              transition={{
                duration,
                delay,
                repeat: Number.POSITIVE_INFINITY,
                repeatDelay: Math.random() * 5 + 5,
              }}
            >
              {word}
            </motion.div>
          )
        })}
      </div>

      {/* Animated gradient blobs */}
      <div className="absolute inset-0 overflow-hidden">
        {/* Blue blob */}
        <motion.div
          className="absolute rounded-full blur-3xl"
          style={{
            width: "40vw",
            height: "40vw",
            background: isDark
              ? "radial-gradient(circle, rgba(96, 165, 250, 0.15) 0%, rgba(96, 165, 250, 0) 70%)"
              : "radial-gradient(circle, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0) 70%)",
            top: "20%",
            right: "10%",
          }}
          animate={{
            x: [0, 30, 0, -30, 0],
            y: [0, -30, 0, 30, 0],
          }}
          transition={{
            duration: 20,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "mirror",
          }}
        />

        {/* Primary blob */}
        <motion.div
          className="absolute rounded-full blur-3xl"
          style={{
            width: "35vw",
            height: "35vw",
            background: isDark
              ? "radial-gradient(circle, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0) 70%)"
              : "radial-gradient(circle, rgba(0, 0, 0, 0.05) 0%, rgba(0, 0, 0, 0) 70%)",
            bottom: "10%",
            left: "15%",
          }}
          animate={{
            x: [0, -40, 0, 40, 0],
            y: [0, 40, 0, -40, 0],
          }}
          transition={{
            duration: 25,
            repeat: Number.POSITIVE_INFINITY,
            repeatType: "mirror",
          }}
        />
      </div>

      {/* Investment-related shapes */}
      <div className="absolute inset-0">
        {/* Abstract briefcase shape */}
        <motion.div
          className="absolute left-[10%] top-[15%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <svg width="120" height="120" viewBox="0 0 100 100">
            <motion.rect
              x="20"
              y="30"
              width="60"
              height="50"
              rx="5"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, delay: 0.5 }}
            />
            <motion.path
              d="M35 30 V20 H65 V30"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: 1 }}
            />
            <motion.line
              x1="20"
              y1="45"
              x2="80"
              y2="45"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 1.5 }}
            />
          </svg>
        </motion.div>

        {/* Abstract growth chart */}
        <motion.div
          className="absolute right-[10%] top-[20%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <svg width="150" height="150" viewBox="0 0 100 100">
            <motion.path
              d="M10 80 L30 60 L50 65 L70 40 L90 20"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2 }}
            />
            <motion.line
              x1="10"
              y1="10"
              x2="10"
              y2="80"
              stroke={isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
            />
            <motion.line
              x1="10"
              y1="80"
              x2="90"
              y2="80"
              stroke={isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 0.5 }}
            />
          </svg>
        </motion.div>

        {/* Dollar symbol */}
        <motion.div
          className="absolute right-[25%] top-[60%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
        >
          <svg width="130" height="130" viewBox="0 0 100 100">
            <motion.path
              d="M50 20 V80"
              stroke={isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)"}
              strokeWidth="3"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5 }}
            />
            <motion.path
              d="M35 30 H65 C75 30 75 50 65 50 H35 C25 50 25 70 35 70 H65"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, delay: 0.5 }}
            />
          </svg>
        </motion.div>
      </div>

      {/* Financial icons */}
      <div className="absolute inset-0">
        {[
          { Icon: CandlestickChart, x: "75%", y: "15%", size: 80, opacity: 0.5 },
          { Icon: PieChart, x: "20%", y: "70%", size: 90, opacity: 0.4 },
          { Icon: LineChart, x: "60%", y: "80%", size: 70, opacity: 0.5 },
          { Icon: BarChart4, x: "85%", y: "60%", size: 75, opacity: 0.4 },
          { Icon: TrendingUp, x: "40%", y: "40%", size: 85, opacity: 0.5 },
          { Icon: Percent, x: "15%", y: "40%", size: 65, opacity: 0.4 },
          { Icon: Building2, x: "50%", y: "25%", size: 80, opacity: 0.5 },
          { Icon: Briefcase, x: "30%", y: "85%", size: 70, opacity: 0.4 },
        ].map((item, i) => (
          <motion.div
            key={`icon-${i}`}
            className="absolute"
            style={{
              left: item.x,
              top: item.y,
              color: isDark ? "rgba(255, 255, 255, 0.15)" : "rgba(0, 0, 0, 0.15)",
              opacity: 0,
            }}
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{
              opacity: item.opacity,
              scale: [0.5, 1.2, 1],
              rotate: [isDark ? -10 : 10, 0],
            }}
            transition={{ duration: 2, delay: i * 0.3 }}
          >
            <item.Icon size={item.size} />
          </motion.div>
        ))}
      </div>

      {/* Light gradient overlay to ensure text readability */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? "bg-gradient-to-t from-gray-900/90 via-transparent to-transparent"
            : "bg-gradient-to-t from-white/80 via-transparent to-transparent"
        }`}
      />
    </div>
  )
}

