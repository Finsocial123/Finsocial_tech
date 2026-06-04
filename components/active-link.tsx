"use client"

import type React from "react"

import { motion } from "framer-motion"
import { useState, useEffect } from "react"
import Link from "next/link"

interface ActiveLinkProps {
  href: string
  children: React.ReactNode
  className?: string
  onClick?: () => void
}

export function ActiveLink({ href, children, className = "", onClick }: ActiveLinkProps) {
  const [isActive, setIsActive] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  useEffect(() => {
    // Check if the current hash matches this link
    const checkIfActive = () => {
      const currentHash = window.location.hash || "#"
      setIsActive(currentHash === href)
    }

    // Initial check
    checkIfActive()

    // Add event listener for hash changes
    window.addEventListener("hashchange", checkIfActive)

    return () => {
      window.removeEventListener("hashchange", checkIfActive)
    }
  }, [href])

  return (
    <motion.div
      className="relative"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <Link
        href={href}
        className={`relative text-sm font-medium ${
          isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        } transition-colors ${className}`}
        onClick={onClick}
      >
        <span className="relative z-10">{children}</span>
        {(isActive || isHovered) && (
          <motion.span
            className="absolute -bottom-1 left-0 right-0 h-[2px] bg-gradient-to-r from-primary/80 via-primary to-primary/80"
            layoutId="navunderline"
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        )}
      </Link>
      <motion.div
        className="absolute -inset-3 -z-10 rounded-lg bg-primary/5 opacity-0"
        animate={{ opacity: isHovered || isActive ? 1 : 0 }}
        transition={{ duration: 0.2 }}
      />
    </motion.div>
  )
}

