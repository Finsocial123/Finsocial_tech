"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { motion, useMotionValue, useSpring } from "framer-motion"

interface ParallaxMouseProps {
  children: React.ReactNode
  intensity?: number
  className?: string
}

export function ParallaxMouse({ children, intensity = 20, className = "" }: ParallaxMouseProps) {
  const [mounted, setMounted] = useState(false)

  const x = useMotionValue(0)
  const y = useMotionValue(0)

  const springX = useSpring(x, { stiffness: 100, damping: 30 })
  const springY = useSpring(y, { stiffness: 100, damping: 30 })

  useEffect(() => {
    setMounted(true)

    const handleMouseMove = (e: MouseEvent) => {
      if (typeof window === "undefined") return

      // Calculate mouse position relative to the center of the screen
      const centerX = window.innerWidth / 2
      const centerY = window.innerHeight / 2

      // Calculate the offset from center (normalized to -1 to 1)
      const offsetX = (e.clientX - centerX) / centerX
      const offsetY = (e.clientY - centerY) / centerY

      // Apply the intensity factor
      x.set(offsetX * intensity)
      y.set(offsetY * intensity)
    }

    window.addEventListener("mousemove", handleMouseMove)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
    }
  }, [intensity, x, y])

  if (!mounted) return <div className={className}>{children}</div>

  return (
    <motion.div
      className={className}
      style={{
        x: springX,
        y: springY,
      }}
    >
      {children}
    </motion.div>
  )
}

