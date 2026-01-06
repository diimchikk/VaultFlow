'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { getPublicKey } from '@/app/actions/wallet'

interface DepositModalProps {
  isOpen: boolean
  onClose: () => void
  tokenSymbol: string
}

export function DepositModal({ isOpen, onClose, tokenSymbol }: DepositModalProps) {
  const [walletAddress, setWalletAddress] = useState<string>('')
  const [copied, setCopied] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOpen) {
      setLoading(true)
      getPublicKey().then((result) => {
        if (result.success && result.publicKey) {
          setWalletAddress(result.publicKey)
        }
        setLoading(false)
      })
    }
  }, [isOpen])

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(walletAddress)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy address:', error)
    }
  }

  const handleClose = () => {
    setCopied(false)
    onClose()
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
            className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">💰</span>
            </div>
            <h2 className="text-2xl font-bold text-text-primary mb-2">Deposit {tokenSymbol}</h2>
            <p className="text-sm text-text-secondary">Send tokens to this address</p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full"
              />
            </div>
          ) : (
            <>
              <div className="mb-6">
                <label className="block text-sm font-medium text-text-secondary mb-2">
                  Wallet Address
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={walletAddress}
                    readOnly
                    className="w-full pl-4 pr-20 py-3 border border-gray-300 rounded-xl bg-gray-50 font-mono text-xs text-text-primary focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleCopyAddress}
                    className="absolute right-2 top-1/2 -translate-y-1/2 px-3 py-2 bg-primary text-white text-xs font-medium rounded-lg hover:bg-primary/90 active:bg-primary/80 transition-colors whitespace-nowrap"
                  >
                    {copied ? '✓ Copied' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6">
                <div className="flex items-start gap-3">
                  <span className="text-xl">⚠️</span>
                  <div>
                    <h3 className="text-sm font-semibold text-yellow-900 mb-1">Important</h3>
                    <p className="text-xs text-yellow-800">
                      Send only within the <strong>Ethereum network</strong>, otherwise it may result in the permanent loss of funds
                    </p>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {copied && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-4 rounded-xl bg-green-50 text-green-700 border border-green-200 mb-4"
                  >
                    <p className="text-sm flex items-center gap-2">
                      <span>✓</span>
                      <span>Address copied to clipboard!</span>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                onClick={handleClose}
                className="w-full bg-gray-100 text-text-primary font-semibold py-3 px-6 rounded-xl"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                Close
              </motion.button>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
