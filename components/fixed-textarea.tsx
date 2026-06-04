"use client"

import React, { useState } from "react"
import { motion } from "framer-motion"

interface FixedTextareaProps {
  id: string
  label?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  error?: string
  className?: string
}

export function FixedTextarea({
  id,
  label,
  value,
  onChange,
  placeholder,
  error,
  className = "",
}: FixedTextareaProps) {
  const [isFocused, setIsFocused] = useState(false)

  // Create a local handler for changes
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    // Get the current value from the event
    const newValue = e.target.value;
    // Call the parent's onChange function with the new value
    onChange(newValue);
  };

  return (
    <div className="relative w-full">
      {label && (
        <label
          htmlFor={id}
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
      >
        <motion.div
          className="absolute -inset-0.5 rounded-lg bg-primary/10 opacity-0 blur-sm"
          animate={{ opacity: isFocused ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        />
        <textarea
          id={id}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className={`w-full rounded-md border-2 bg-background px-4 py-2 text-foreground transition-shadow min-h-[120px] ${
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