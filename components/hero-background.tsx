"use client"

import type React from "react"

import { useTheme } from "next-themes"
import { motion } from "framer-motion"
import { useEffect, useState } from "react"
import { LineChart, BarChart, PieChart, DollarSign, TrendingUp, Percent } from "lucide-react"

interface AnimatedElementProps {
  x: number
  y: number
  rotate: number
  scale: number
  duration: number
  delay: number
  theme: string | undefined
  icon: React.ElementType
  size: number
}

const AnimatedElement = ({ x, y, rotate, scale, duration, delay, theme, icon: Icon, size }: AnimatedElementProps) => {
  const isDark = theme === "dark"
  const color = isDark ? "rgba(255, 255, 255, 0.05)" : "rgba(0, 0, 0, 0.04)"

  return (
    <motion.div
      className="absolute"
      initial={{
        x,
        y,
        rotate,
        scale,
        opacity: 0,
      }}
      animate={{
        x: [x, x + 20, x - 10, x],
        y: [y, y - 15, y + 10, y],
        rotate: [rotate, rotate + 10, rotate - 5, rotate],
        scale: [scale, scale * 1.05, scale * 0.98, scale],
        opacity: [0, 0.7, 0.7, 0],
      }}
      transition={{
        duration,
        delay,
        repeat: Number.POSITIVE_INFINITY,
        ease: "easeInOut",
      }}
    >
      <Icon size={size} color={color} strokeWidth={1} />
    </motion.div>
  )
}

export function HeroBackground() {
  const { theme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [elements, setElements] = useState<React.ReactNode[]>([])

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return

    const icons = [LineChart, BarChart, PieChart, DollarSign, TrendingUp, Percent]
    const newElements = []

    // Generate 15 random elements
    for (let i = 0; i < 15; i++) {
      const x = Math.random() * 100 - 10 // -10% to 90% of container width
      const y = Math.random() * 100 - 10 // -10% to 90% of container height
      const rotate = Math.random() * 30 - 15 // -15 to 15 degrees
      const scale = Math.random() * 0.5 + 0.5 // 0.5 to 1
      const duration = Math.random() * 15 + 20 // 20-35s
      const delay = Math.random() * 10 // 0-10s
      const icon = icons[Math.floor(Math.random() * icons.length)]
      const size = Math.floor(Math.random() * 40) + 20 // 20-60px

      newElements.push(
        <AnimatedElement
          key={i}
          x={x}
          y={y}
          rotate={rotate}
          scale={scale}
          duration={duration}
          delay={delay}
          theme={theme}
          icon={icon}
          size={size}
        />,
      )
    }

    setElements(newElements)
  }, [mounted, theme])

  if (!mounted) return null

  return (
    <div className="absolute inset-0 overflow-hidden">
      {elements}
      <div className="absolute inset-0 bg-gradient-to-b from-background/0 via-background/70 to-background pointer-events-none" />
    </div>
  )
}

