"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"

interface EnhancedTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
}

export function EnhancedTextarea({ label, error, className = "", ...props }: EnhancedTextareaProps) {
  const [isFocused, setIsFocused] = useState(false)

  return (
    <div className="relative w-full">
      {label && (
        <label
          htmlFor={props.id}
          className={`text-sm font-medium transition-colors duration-200 ${
            isFocused ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {label}
        </label>
      )}
      <div
        className={`mt-1 relative rounded-md ${
          error ? "border-red-500" : isFocused ? "border-primary" : "border-input"
        } transition-colors duration-200`}
        style={{ position: "relative" }}
      >
        <motion.div
          className="absolute -inset-0.5 rounded-lg bg-primary/10 opacity-0 blur-sm"
          animate={{ opacity: isFocused ? 1 : 0 }}
          transition={{ duration: 0.2 }}
          style={{ pointerEvents: "none" }}
        />
        <textarea
          {...props}
          onFocus={(e) => {
            setIsFocused(true)
            props.onFocus?.(e)
          }}
          onBlur={(e) => {
            setIsFocused(false)
            props.onBlur?.(e)
          }}
          className={`w-full rounded-md border-2 bg-background px-4 py-2 text-foreground transition-shadow min-h-[120px] relative z-10 ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500/20"
              : "border-input focus:border-primary focus:ring-primary/20"
          } focus:outline-none focus:ring-4 ${className}`}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-500">{error}</p>}
    </div>
  )
}

