'use client'

import { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { withdraw, checkBalance } from '@/app/actions/wallet'
import { AnimatedNumber } from './AnimatedNumber'

interface WithdrawModalProps {
  isOpen: boolean
  onClose: () => void
  availableBalance: string
  tokenSymbol: string
}

export function WithdrawModal({ isOpen, onClose, availableBalance, tokenSymbol }: WithdrawModalProps) {
  const [amount, setAmount] = useState('')
  const [address, setAddress] = useState('')
  const [isPending, startTransition] = useTransition()
  const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!amount || parseFloat(amount) <= 0) {
      setStatus('error')
      setMessage('Please enter a valid amount')
      return
    }

    if (!address || !address.startsWith('0x') || address.length !== 42) {
      setStatus('error')
      setMessage('Please enter a valid Ethereum address')
      return
    }

    startTransition(async () => {
      const balanceCheck = await checkBalance(amount)
      
      if (!balanceCheck.success || !balanceCheck.hasEnough) {
        setStatus('error')
        setMessage('Insufficient balance')
        return
      }

      const result = await withdraw(address, amount)
      
      if (result.success) {
        setStatus('success')
        setMessage(result.data?.message || 'Withdrawal successful!')
        setAmount('')
        setAddress('')
        setTimeout(() => {
          onClose()
          setStatus('idle')
          setMessage('')
        }, 2000)
      } else {
        setStatus('error')
        setMessage(result.error || 'Transaction failed')
      }
    })
  }

  const handleClose = () => {
    if (!isPending) {
      setAmount('')
      setAddress('')
      setStatus('idle')
      setMessage('')
      onClose()
    }
  }

  const handleMaxClick = () => {
    setAmount(availableBalance)
  }

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/50 backdrop-blur-sm"
          onClick={handleClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md z-10"
        >
          <button
            onClick={handleClose}
            disabled={isPending}
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <h2 className="text-2xl font-bold text-text-primary mb-6">Withdraw {tokenSymbol}</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Recipient Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                disabled={isPending}
                placeholder="0x..."
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed font-mono text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Amount
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.000001"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={isPending}
                  placeholder="0.00"
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                />
                <button
                  type="button"
                  onClick={handleMaxClick}
                  disabled={isPending}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-primary text-sm font-medium hover:text-primary/80 transition-colors disabled:opacity-50"
                >
                  MAX
                </button>
              </div>
              <p className="mt-2 text-sm text-text-secondary">
                Available: <AnimatedNumber value={parseFloat(availableBalance) || 0} format="decimal" decimals={2} className="inline-block" /> {tokenSymbol}
              </p>
            </div>

            {message && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 rounded-xl ${
                  status === 'success'
                    ? 'bg-green-50 text-green-700 border border-green-200'
                    : 'bg-red-50 text-red-700 border border-red-200'
                }`}
              >
                <p className="text-sm">{message}</p>
              </motion.div>
            )}

            <motion.button
              type="submit"
              disabled={isPending || !amount || !address}
              className="w-full bg-primary text-white font-semibold py-3 px-6 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              whileHover={!isPending ? { scale: 1.02 } : {}}
              whileTap={!isPending ? { scale: 0.98 } : {}}
            >
              {isPending ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                  Processing...
                </span>
              ) : (
                'Withdraw'
              )}
            </motion.button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}



