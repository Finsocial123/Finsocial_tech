"use client"

import { motion } from "framer-motion"
import { Button as ShadcnButton } from "@/components/ui/button"
import { forwardRef } from "react"
import type { ButtonProps } from "@/components/ui/button"
import type { VariantProps } from "class-variance-authority"

export interface EnhancedButtonProps extends ButtonProps, VariantProps<typeof ShadcnButton> {
  glowing?: boolean
  animated?: boolean
  arrowAnimation?: boolean
}

export const EnhancedButton = forwardRef<HTMLButtonElement, EnhancedButtonProps>(
  (
    {
      children,
      className,
      variant,
      size,
      glowing = false,
      animated = true,
      arrowAnimation = false,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <motion.div
        className={`relative ${glowing ? "group" : ""} ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        whileHover={animated && !disabled ? { scale: 1.05 } : {}}
        whileTap={animated && !disabled ? { scale: 0.95 } : {}}
      >
        {glowing && !disabled && (
          <motion.div
            className="absolute inset-0 rounded-md bg-primary/20 blur-md opacity-0 transition-opacity group-hover:opacity-100"
            initial={{ opacity: 0 }}
            whileHover={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          />
        )}
        <ShadcnButton
          ref={ref}
          variant={variant}
          size={size}
          className={`${className} ${variant === "outline" ? "hover:bg-primary/5 hover:border-primary/50 transition-colors" : ""}`}
          disabled={disabled}
          {...props}
        >
          <span className="relative z-10 flex items-center gap-2">
            {arrowAnimation && !disabled ? (
              <>
                {Array.isArray(children) ? (
                  <>
                    {children[0]}
                    <motion.span
                      className="relative"
                      whileHover={{
                        x: 8,
                        transition: { type: "spring", stiffness: 400, damping: 8, velocity: 10 },
                      }}
                    >
                      {children[1]}
                      <motion.span
                        className="absolute inset-0 opacity-0"
                        whileHover={{
                          x: -4,
                          opacity: [0, 0.5, 0],
                          transition: { duration: 0.3 },
                        }}
                      >
                        {children[1]}
                      </motion.span>
                    </motion.span>
                  </>
                ) : (
                  children
                )}
              </>
            ) : (
              children
            )}
          </span>
        </ShadcnButton>
      </motion.div>
    )
  },
)

EnhancedButton.displayName = "EnhancedButton"

