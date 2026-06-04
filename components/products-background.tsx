"use client"

import { useTheme } from "next-themes"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import { Code, BrainCircuit, Cpu, Database, Network, Layers, IndianRupee, Bot, Sparkles, GitMerge } from "lucide-react"

export function ProductsBackground() {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) return null

  const isDark = theme === "dark"

  // Product-related words for the background
  const productWords = [
    "AI",
    "Innovation",
    "Technology",
    "Reasoning",
    "Intelligence",
    "Neural",
    "Machine",
    "Learning",
    "Algorithm",
    "Model",
    "Fusion",
    "Multimodal",
    "Agentic",
    "Framework",
    "Solution",
    "Platform",
  ]

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Base Background - different for dark/light modes */}
      <div
        className={`absolute inset-0 ${
          isDark
            ? "bg-gradient-to-br from-gray-900 via-indigo-900/40 to-gray-900"
            : "bg-gradient-to-br from-indigo-50 via-white to-blue-50"
        }`}
      />

      {/* Indian flag-inspired subtle gradient overlay */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 left-0 right-0 h-1/3 bg-gradient-to-b from-orange-500/20 to-transparent"></div>
        <div className="absolute top-1/3 left-0 right-0 h-1/3 bg-gradient-to-b from-white/10 to-transparent"></div>
        <div className="absolute top-2/3 left-0 right-0 h-1/3 bg-gradient-to-b from-green-500/20 to-transparent"></div>
      </div>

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

      {/* Product words floating in the background */}
      <div className="absolute inset-0">
        {productWords.map((word, i) => {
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

      {/* AI-related shapes */}
      <div className="absolute inset-0">
        {/* Brain circuit */}
        <motion.div
          className="absolute left-[10%] top-[15%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          <svg width="120" height="120" viewBox="0 0 100 100">
            <motion.circle
              cx="50"
              cy="50"
              r="30"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 2, delay: 0.5 }}
            />
            <motion.path
              d="M30 50 H70 M50 30 V70 M35 35 L65 65 M35 65 L65 35"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: 1 }}
            />
            <motion.circle
              cx="50"
              cy="50"
              r="10"
              fill="none"
              stroke={isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1, delay: 1.5 }}
            />
          </svg>
        </motion.div>

        {/* Neural network */}
        <motion.div
          className="absolute right-[10%] top-[20%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.3 }}
        >
          <svg width="150" height="150" viewBox="0 0 100 100">
            {/* Nodes */}
            {[
              { cx: 20, cy: 20 },
              { cx: 20, cy: 50 },
              { cx: 20, cy: 80 },
              { cx: 50, cy: 35 },
              { cx: 50, cy: 65 },
              { cx: 80, cy: 50 },
            ].map((node, i) => (
              <motion.circle
                key={`node-${i}`}
                cx={node.cx}
                cy={node.cy}
                r="5"
                fill={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              />
            ))}

            {/* Connections */}
            {[
              { x1: 20, y1: 20, x2: 50, y2: 35 },
              { x1: 20, y1: 20, x2: 50, y2: 65 },
              { x1: 20, y1: 50, x2: 50, y2: 35 },
              { x1: 20, y1: 50, x2: 50, y2: 65 },
              { x1: 20, y1: 80, x2: 50, y2: 35 },
              { x1: 20, y1: 80, x2: 50, y2: 65 },
              { x1: 50, y1: 35, x2: 80, y2: 50 },
              { x1: 50, y1: 65, x2: 80, y2: 50 },
            ].map((line, i) => (
              <motion.line
                key={`line-${i}`}
                x1={line.x1}
                y1={line.y1}
                x2={line.x2}
                y2={line.y2}
                stroke={isDark ? "rgba(255, 255, 255, 0.2)" : "rgba(0, 0, 0, 0.2)"}
                strokeWidth="1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 1, delay: 0.5 + i * 0.1 }}
              />
            ))}
          </svg>
        </motion.div>

        {/* Circuit board */}
        <motion.div
          className="absolute left-[25%] top-[70%]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.6 }}
        >
          <svg width="130" height="130" viewBox="0 0 100 100">
            <motion.rect
              x="20"
              y="20"
              width="60"
              height="60"
              rx="5"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5 }}
            />
            <motion.path
              d="M20 40 H40 V60 H60 V80"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: 0.3 }}
            />
            <motion.path
              d="M80 60 H60 V40 H40 V20"
              fill="none"
              stroke={isDark ? "rgba(96, 165, 250, 0.3)" : "rgba(59, 130, 246, 0.3)"}
              strokeWidth="2"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: 0.6 }}
            />
            {[
              { cx: 40, cy: 40 },
              { cx: 60, cy: 40 },
              { cx: 40, cy: 60 },
              { cx: 60, cy: 60 },
            ].map((node, i) => (
              <motion.circle
                key={`circuit-node-${i}`}
                cx={node.cx}
                cy={node.cy}
                r="3"
                fill={isDark ? "rgba(255, 255, 255, 0.3)" : "rgba(0, 0, 0, 0.3)"}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 1 + i * 0.1 }}
              />
            ))}
          </svg>
        </motion.div>
      </div>

      {/* Tech icons */}
      <div className="absolute inset-0">
        {[
          { Icon: Code, x: "75%", y: "15%", size: 80, opacity: 0.5 },
          { Icon: BrainCircuit, x: "25%", y: "70%", size: 90, opacity: 0.4 },
          { Icon: Cpu, x: "60%", y: "80%", size: 70, opacity: 0.5 },
          { Icon: Database, x: "85%", y: "60%", size: 75, opacity: 0.4 },
          { Icon: Network, x: "40%", y: "30%", size: 85, opacity: 0.5 },
          { Icon: IndianRupee, x: "60%", y: "80%", size: 75, opacity: 0.4 },
          { Icon: Layers, x: "10%", y: "50%", size: 65, opacity: 0.5 },
          { Icon: Bot, x: "70%", y: "40%", size: 80, opacity: 0.4 },
          { Icon: Sparkles, x: "30%", y: "20%", size: 70, opacity: 0.5 },
          { Icon: GitMerge, x: "80%", y: "30%", size: 75, opacity: 0.4 },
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

