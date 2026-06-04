"use client"

import { useState, useEffect, useRef } from "react"
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from "framer-motion"
import Link from "next/link"
import { ArrowLeft, Compass } from "lucide-react"
import { EnhancedButton } from "@/components/ui-button"

// Generates random particles for the ambient background
const generateParticles = (count: number) => {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 20 + 10,
    delay: Math.random() * 5,
  }))
}

export default function NotFound() {
  const [mounted, setMounted] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const [particles, setParticles] = useState<any[]>([])

  // Mouse/Touch tracking values
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)

  // Smooth springs for the flashlight and tilt effects
  const springX = useSpring(mouseX, { stiffness: 100, damping: 30 })
  const springY = useSpring(mouseY, { stiffness: 100, damping: 30 })

  // 3D Tilt effect transformations
  const rotateX = useTransform(springY,[0, typeof window !== "undefined" ? window.innerHeight : 1000], [15, -15])
  const rotateY = useTransform(springX, [0, typeof window !== "undefined" ? window.innerWidth : 1000], [-15, 15])

  // Interactive radial gradient that follows the cursor
  const flashlightBackground = useTransform(
    [springX, springY],
    ([x, y]) => `radial-gradient(circle 600px at ${x}px ${y}px, rgba(59, 130, 246, 0.15), transparent 40%)`
  )

  useEffect(() => {
    setMounted(true)
    setParticles(generateParticles(30))

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX)
      mouseY.set(e.clientY)
    }

    const handleTouchMove = (e: TouchEvent) => {
      mouseX.set(e.touches[0].clientX)
      mouseY.set(e.touches[0].clientY)
    }

    // Set initial center position
    mouseX.set(window.innerWidth / 2)
    mouseY.set(window.innerHeight / 2)

    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("touchmove", handleTouchMove)

    return () => {
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("touchmove", handleTouchMove)
    }
  },[mouseX, mouseY])

  if (!mounted) return null

  return (
    <div 
      ref={containerRef}
      className="relative min-h-screen bg-[#030305] text-white overflow-hidden flex items-center justify-center selection:bg-blue-500/30"
    >
      {/* Interactive Flashlight Layer */}
      <motion.div 
        className="pointer-events-none absolute inset-0 z-0" 
        style={{ background: flashlightBackground as any }} 
      />

      {/* Grid Pattern Overlay */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:4rem_4rem][mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* Floating Particles */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full bg-blue-500/30 blur-[1px]"
            style={{
              width: particle.size,
              height: particle.size,
              left: `${particle.x}%`,
              top: `${particle.y}%`,
            }}
            animate={{
              y: [0, -100, 0],
              x:[0, Math.random() * 50 - 25, 0],
              opacity:[0, 1, 0],
            }}
            transition={{
              duration: particle.duration,
              repeat: Infinity,
              delay: particle.delay,
              ease: "linear",
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <section className="relative z-10 container py-24 md:py-32 flex flex-col items-center justify-center">
        
        {/* 3D Tilting 404 Text */}
        <motion.div
          style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="relative group cursor-pointer"
          whileTap={{ scale: 0.95 }}
        >
          <motion.h1 
            className="text-[120px] sm:text-[180px] md:text-[250px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-white via-white/80 to-transparent drop-shadow-2xl"
            initial={{ opacity: 0, scale: 0.5, filter: "blur(20px)" }}
            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
            transition={{ duration: 1, cubicBezier: [0.16, 1, 0.3, 1] }}
            style={{ transform: "translateZ(50px)" }}
          >
            404
          </motion.h1>

          {/* Glitch Shadow Effect on Hover/Touch */}
          <motion.h1 
            className="absolute inset-0 text-[120px] sm:text-[180px] md:text-[250px] font-black leading-none tracking-tighter text-blue-600/40 blur-lg -z-10 group-hover:text-blue-500/60 transition-colors duration-500"
            style={{ transform: "translateZ(-20px)" }}
          >
            404
          </motion.h1>
        </motion.div>

        {/* Text Details */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.8, ease: "easeOut" }}
          className="text-center max-w-2xl px-4 mt-4"
        >
          <div className="flex items-center justify-center gap-3 mb-6 text-blue-400">
            <Compass className="w-6 h-6 animate-pulse" />
            <h2 className="text-2xl md:text-3xl font-semibold tracking-wide uppercase">
              Signal Lost
            </h2>
          </div>
          
          <p className="text-lg md:text-xl text-gray-400 mb-12 leading-relaxed">
            The coordinates you're looking for have drifted into the digital void. 
            Let's get you back to safe space.
          </p>
          
          {/* Action Button */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="relative inline-block"
          >
            {/* Button Glow Effect */}
            <div className="absolute inset-0 bg-blue-500/40 blur-xl rounded-full scale-110 opacity-0 hover:opacity-100 transition-opacity duration-500" />
            
            <Link href="/">
              <EnhancedButton 
                size="lg" 
                glowing
                className="relative z-10 gap-3 px-8 py-6 rounded-full bg-white text-black hover:bg-gray-100 text-lg font-medium border border-white/10 shadow-[0_0_40px_rgba(255,255,255,0.1)] overflow-hidden group"
              >
                <span className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-black/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform duration-300" /> 
                Return to Base
              </EnhancedButton>
            </Link>
          </motion.div>
        </motion.div>
      </section>
      
      {/* Keyframes for internal button shimmer */}
      <style jsx global>{`
        @keyframes shimmer {
          100% {
            transform: translateX(100%);
          }
        }
      `}</style>
    </div>
  )
}