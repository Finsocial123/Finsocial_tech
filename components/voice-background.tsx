"use client"

import { useEffect, useRef } from "react"
import { motion } from "framer-motion"

export function VoiceBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    resizeCanvas()
    window.addEventListener("resize", resizeCanvas)

    // Sound wave particles
    class Particle {
      x: number
      y: number
      size: number
      speedY: number
      color: string
      amplitude: number
      frequency: number
      phase: number

      constructor(x: number, y: number) {
        this.x = x
        this.y = y
        this.size = Math.random() * 3 + 1
        this.speedY = 0
        this.color = `hsl(${Math.random() * 60 + 200}, 70%, 60%)`
        this.amplitude = Math.random() * 20 + 10
        this.frequency = Math.random() * 0.02 + 0.01
        this.phase = Math.random() * Math.PI * 2
      }

      update(time: number) {
        // Wave motion
        this.speedY = Math.sin(time * this.frequency + this.phase) * this.amplitude
        this.y += this.speedY
      }

      draw(ctx: CanvasRenderingContext2D) {
        ctx.fillStyle = this.color
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    const particles: Particle[] = []
    const particleCount = Math.floor(canvas.width / 10)

    for (let i = 0; i < particleCount; i++) {
      const x = (canvas.width / particleCount) * i
      const y = canvas.height / 2
      particles.push(new Particle(x, y))
    }

    let animationFrameId: number
    let time = 0

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw connecting lines
      ctx.strokeStyle = "rgba(100, 150, 255, 0.1)"
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(particles[0].x, particles[0].y)

      for (let i = 1; i < particles.length; i++) {
        ctx.lineTo(particles[i].x, particles[i].y)
      }

      ctx.stroke()

      // Update and draw particles
      particles.forEach((particle) => {
        particle.update(time)
        particle.draw(ctx)
      })

      time += 0.01
      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return (
    <motion.div
      className="fixed inset-0  opacity-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 0.5 }}
      transition={{ duration: 1 }}
    >
      <canvas ref={canvasRef} className="w-full h-full" />
    </motion.div>
  )
}

