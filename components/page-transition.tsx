"use client"

import { motion } from "framer-motion"
import { useEffect, useState } from "react"

export function PageTransition() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false)
    }, 1500)
  }, [])

  return (
    <>
      <motion.div
        className="fixed inset-0 bg-background z-[100] flex items-center justify-center"
        initial={{ opacity: 1 }}
        animate={{
          opacity: 0,
          transitionEnd: {
            display: "none",
          },
        }}
        transition={{ duration: 0.8, delay: 1 }}
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="relative"
        >
          <motion.div
            className="w-16 h-16 border-4 border-primary rounded-full"
            animate={{
              scale: [1, 1.2, 1],
              rotate: 360,
              borderColor: ["hsl(var(--primary))", "hsl(var(--primary-foreground))", "hsl(var(--primary))"],
            }}
            transition={{
              duration: 2,
              repeat: Number.POSITIVE_INFINITY,
              ease: "easeInOut",
            }}
          />
          <motion.div
            className="absolute inset-0 flex items-center justify-center text-xl font-bold"
            animate={{ opacity: [0, 1, 0] }}
            transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
          >
            F
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  )
}

