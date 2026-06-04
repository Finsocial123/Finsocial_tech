"use client"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"

import { Button } from "@/components/ui/button"

import { motion, AnimatePresence } from "framer-motion"

export function ThemeToggle() {
  const { setTheme, theme } = useTheme()
  const [mounted, setMounted] = useState(false)
  const [isChanging, setIsChanging] = useState(false)

  // Ensure component is mounted before accessing theme
  // Also set dark theme as default on initial mount if no theme is set yet
  useEffect(() => {
    setMounted(true)
    
    // Check if theme is already set in localStorage
    const savedTheme = localStorage.getItem("theme")
    if (!savedTheme) {
      // Set dark mode as default only if no theme is already saved
      setTheme("dark")
    }
  }, [setTheme])

  const handleThemeChange = (newTheme: string) => {
    setIsChanging(true)
    setTimeout(() => {
      setTheme(newTheme)
      // Explicitly save theme to localStorage to ensure persistence
      localStorage.setItem("theme", newTheme)
      setTimeout(() => {
        setIsChanging(false)
      }, 500)
    }, 100)
  }

  if (!mounted) {
    return (
      <Button variant="outline" size="icon" className="h-9 w-9 relative overflow-hidden">
        <Moon className="h-[1.2rem] w-[1.2rem]" />
        <span className="sr-only">Toggle theme</span>
      </Button>
    )
  }

  return (
    <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
      <Button
        variant="outline"
        size="icon"
        className="h-9 w-9 relative overflow-hidden border-2 transition-colors hover:border-primary/50 hover:bg-primary/5"
        onClick={() => handleThemeChange(theme === "dark" ? "light" : "dark")}
      >
        <AnimatePresence mode="wait" initial={false}>
          {theme === "light" ? (
            <motion.div
              key="sun"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <Sun className={`h-[1.2rem] w-[1.2rem] text-yellow-500 ${isChanging ? "animate-spin-out" : ""}`} />
            </motion.div>
          ) : (
            <motion.div
              key="moon"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, rotate: 180 }}
              transition={{ duration: 0.5 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <Moon className={`h-[1.2rem] w-[1.2rem] text-primary ${isChanging ? "animate-spin-out" : ""}`} />
            </motion.div>
          )}
        </AnimatePresence>
        <span className="sr-only">Toggle theme</span>
      </Button>
    </motion.div>
  )
}

