"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"

interface ConfettiButtonProps {
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

export function ConfettiButton({ children, className = "", onClick }: ConfettiButtonProps) {
  const [isExploding, setIsExploding] = useState(false)
  const [confetti, setConfetti] = useState<
    Array<{ id: number; x: number; y: number; color: string; size: number; rotation: number }>
  >([])

  const colors = ["#FFC700", "#FF0000", "#2E7DF7", "#37E710"]

  const handleClick = () => {
    if (onClick) onClick()

    if (isExploding) return

    setIsExploding(true)

    const newConfetti = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      x: Math.random() * 200 - 100,
      y: Math.random() * -150 - 50,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 10 + 5,
      rotation: Math.random() * 360,
    }))

    setConfetti(newConfetti)

    setTimeout(() => {
      setConfetti([])
      setIsExploding(false)
    }, 2000)
  }

  return (
    <div className="relative inline-block">
      <div className={className} onClick={handleClick}>
        {children}
      </div>

      {confetti.map((particle) => (
        <motion.div
          key={particle.id}
          className="absolute top-0 left-1/2 w-2 h-2 pointer-events-none"
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{
            x: particle.x,
            y: particle.y,
            opacity: [1, 1, 0],
            rotate: particle.rotation,
          }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          style={{
            backgroundColor: particle.color,
            width: particle.size,
            height: particle.size,
          }}
        />
      ))}
    </div>
  )
}

