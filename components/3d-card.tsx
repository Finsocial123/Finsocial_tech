"use client"

import type React from "react"

import { useState, useRef } from "react"
import { motion } from "framer-motion"

interface ThreeDCardProps {
  children: React.ReactNode
  className?: string
  intensity?: number
}

export function ThreeDCard({ children, className = "", intensity = 10 }: ThreeDCardProps) {
  const [rotateX, setRotateX] = useState(0)
  const [rotateY, setRotateY] = useState(0)
  const [mouseX, setMouseX] = useState(0)
  const [mouseY, setMouseY] = useState(0)
  const cardRef = useRef<HTMLDivElement>(null)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return

    const rect = cardRef.current.getBoundingClientRect()
    const width = rect.width
    const height = rect.height

    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const centerX = width / 2
    const centerY = height / 2

    const percentX = (mouseX - centerX) / centerX
    const percentY = (mouseY - centerY) / centerY

    setRotateX(-percentY * intensity)
    setRotateY(percentX * intensity)
    setMouseX(percentX * 0.1)
    setMouseY(percentY * 0.1)
  }

  const handleMouseLeave = () => {
    setRotateX(0)
    setRotateY(0)
    setMouseX(0)
    setMouseY(0)
  }

  return (
    <motion.div
      ref={cardRef}
      className={`relative overflow-hidden group ${className}`}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: "preserve-3d",
        transform: `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
        transition: "transform 0.1s ease-out, border-color 0.3s ease, box-shadow 0.3s ease",
      }}
      whileHover={{
        boxShadow: "0 0 20px 5px rgba(59, 130, 246, 0.3)",
        borderColor: "rgba(59, 130, 246, 0.5)",
      }}
    >
      <div
        className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{
          transform: `translateX(${mouseX * 20}px) translateY(${mouseY * 20}px)`,
        }}
      />
      <div
        className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/30 to-blue-500/0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-md"
        style={{
          transform: `translateX(${mouseX * 10}px) translateY(${mouseY * 10}px)`,
        }}
      />
      <div
        className="relative z-10"
        style={{
          transform: `translateX(${mouseX * 10}px) translateY(${mouseY * 10}px)`,
          transition: "transform 0.1s ease-out",
        }}
      >
        {children}
      </div>
    </motion.div>
  )
}

