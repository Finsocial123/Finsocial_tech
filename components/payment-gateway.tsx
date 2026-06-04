"use client"

import type React from "react"

import { useState } from "react"
import { motion } from "framer-motion"
import { EnhancedButton } from "@/components/ui-button"
import { EnhancedInput } from "@/components/enhanced-input"
import { X, CreditCard, Clock, Check, AlertCircle } from "lucide-react"

interface PaymentGatewayProps {
  modelName: string
  modelRate: number // Now rate per hour
  onClose: () => void
  onPaymentComplete: (amount: number) => void
}

export function PaymentGateway({ modelName, modelRate, onClose, onPaymentComplete }: PaymentGatewayProps) {
  const [amount, setAmount] = useState<number>(10)
  const [cardNumber, setCardNumber] = useState<string>("")
  const [cardName, setCardName] = useState<string>("")
  const [expiryDate, setExpiryDate] = useState<string>("")
  const [cvv, setCvv] = useState<string>("")
  const [isProcessing, setIsProcessing] = useState<boolean>(false)
  const [error, setError] = useState<string>("")

  // Calculate estimated usage time based on amount and hourly rate
  const estimatedHours = amount / modelRate
  const hours = Math.floor(estimatedHours)
  const minutes = Math.floor((estimatedHours - hours) * 60)

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = Number.parseFloat(e.target.value)
    if (!isNaN(value) && value >= 10) {
      setAmount(value)
      setError("")
    } else {
      setError("Minimum amount is $10")
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Basic validation
    if (amount < 10) {
      setError("Minimum amount is $10")
      return
    }

    if (cardNumber.length < 16) {
      setError("Please enter a valid card number")
      return
    }

    if (cardName.trim() === "") {
      setError("Please enter the cardholder name")
      return
    }

    if (expiryDate.length < 5) {
      setError("Please enter a valid expiry date (MM/YY)")
      return
    }

    if (cvv.length < 3) {
      setError("Please enter a valid CVV")
      return
    }

    // Simulate payment processing
    setIsProcessing(true)
    setError("")

    setTimeout(() => {
      setIsProcessing(false)
      onPaymentComplete(amount)
    }, 2000)
  }

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-md overflow-y-auto py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="w-full max-w-md bg-card border border-primary/20 rounded-xl shadow-xl my-auto"
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 20 }}
      >
        <div className="flex items-center justify-between p-4 border-b border-primary/10 sticky top-0 bg-card rounded-t-xl z-10">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-primary" />
            <h2 className="font-bold text-lg">Add Credits</h2>
          </div>

          <EnhancedButton
            size="sm"
            variant="ghost"
            onClick={onClose}
            className="rounded-full h-8 w-8 p-0"
            disabled={isProcessing}
          >
            <X className="h-4 w-4" />
          </EnhancedButton>
        </div>

        <div className="p-6 max-h-[calc(100vh-10rem)] overflow-y-auto">
          <div className="mb-6">
            <h3 className="font-medium text-lg mb-2">{modelName}</h3>
            <p className="text-muted-foreground text-sm mb-4">Rate: ${modelRate.toFixed(2)}/hour</p>

            <div className="flex items-center gap-2 bg-primary/10 p-3 rounded-lg mb-4">
              <Clock className="h-5 w-5 text-primary" />
              <span>
                Estimated usage time: {hours > 0 ? `${hours}h ` : ""}
                {minutes > 0 ? `${minutes}m` : ""}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="space-y-4">
              <div>
                <label htmlFor="amount" className="block text-sm font-medium mb-1">
                  Amount (min. $10)
                </label>
                <EnhancedInput
                  id="amount"
                  type="number"
                  min={10}
                  step={1}
                  value={amount}
                  onChange={handleAmountChange}
                  disabled={isProcessing}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="cardNumber" className="block text-sm font-medium mb-1">
                  Card Number
                </label>
                <EnhancedInput
                  id="cardNumber"
                  type="text"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardNumber(e.target.value.replace(/\D/g, "").slice(0, 16))}
                  disabled={isProcessing}
                  className="w-full"
                />
              </div>

              <div>
                <label htmlFor="cardName" className="block text-sm font-medium mb-1">
                  Cardholder Name
                </label>
                <EnhancedInput
                  id="cardName"
                  type="text"
                  placeholder="John Doe"
                  value={cardName}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCardName(e.target.value)}
                  disabled={isProcessing}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="expiryDate" className="block text-sm font-medium mb-1">
                    Expiry Date
                  </label>
                  <EnhancedInput
                    id="expiryDate"
                    type="text"
                    placeholder="MM/YY"
                    value={expiryDate}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 4)
                      if (value.length > 2) {
                        setExpiryDate(`${value.slice(0, 2)}/${value.slice(2)}`)
                      } else {
                        setExpiryDate(value)
                      }
                    }}
                    disabled={isProcessing}
                    className="w-full"
                  />
                </div>

                <div>
                  <label htmlFor="cvv" className="block text-sm font-medium mb-1">
                    CVV
                  </label>
                  <EnhancedInput
                    id="cvv"
                    type="text"
                    placeholder="123"
                    value={cvv}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                    disabled={isProcessing}
                    className="w-full"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-destructive text-sm">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}

              <EnhancedButton type="submit" className="w-full" disabled={isProcessing}>
                {isProcessing ? (
                  <span className="flex items-center gap-2">
                    <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Check className="h-4 w-4" />
                    Pay ${amount.toFixed(2)}
                  </span>
                )}
              </EnhancedButton>
            </div>
          </form>
        </div>
      </motion.div>
    </motion.div>
  )
}