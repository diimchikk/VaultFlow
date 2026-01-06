'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import type { SerializedWalletBalance } from '@/lib/types'
import { AnimatedNumber } from './AnimatedNumber'
import { DepositModal } from './DepositModal'
import { WithdrawModal } from './WithdrawModal'
import { formatBalance } from '@/lib/utils'

interface WalletCardProps {
  balance: SerializedWalletBalance
}

export function WalletCard({ balance }: WalletCardProps) {
  const [isDepositOpen, setIsDepositOpen] = useState(false)
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false)

  const handleDeposit = () => {
    setIsDepositOpen(true)
  }

  const handleWithdraw = () => {
    setIsWithdrawOpen(true)
  }

  const tokenDecimals = 6

  return (
    <div className="bg-white rounded-2xl shadow-card p-8">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
            <span className="text-2xl">💼</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-text-primary">My Wallet</h2>
            <p className="text-sm text-text-secondary">Joined Nov 2025</p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-5xl font-bold text-text-primary mb-2">
          <AnimatedNumber
            value={parseFloat(formatBalance(balance.token, tokenDecimals)) || 0}
            format="decimal"
            decimals={2}
            className="inline-block"
          />
          {' '}{balance.tokenSymbol}
        </h3>
        <p className="text-text-secondary text-sm">
          Portfolio (Not USDC): $
          <AnimatedNumber
            value={parseFloat(formatBalance(balance.token, tokenDecimals)) || 0}
            format="decimal"
            decimals={2}
            className="inline-block"
          />
        </p>
      </div>

      <div className="flex gap-4">
        <motion.button
          onClick={handleDeposit}
          className="flex-1 bg-primary text-white font-semibold py-3 px-6 rounded-xl"
          whileHover={{
            scale: 1.05,
            boxShadow: '0 10px 30px rgba(255, 107, 53, 0.3)',
          }}
          whileTap={{ scale: 0.95 }}
          whileDrag={{ scale: 1.1, rotate: 5 }}
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.2}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          ↓ Deposit
        </motion.button>
        <motion.button
          onClick={handleWithdraw}
          className="flex-1 bg-gray-100 text-text-primary font-semibold py-3 px-6 rounded-xl"
          whileHover={{
            scale: 1.05,
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.15)',
          }}
          whileTap={{ scale: 0.95 }}
          whileDrag={{ scale: 1.1, rotate: -5 }}
          drag
          dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
          dragElastic={0.2}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        >
          ↑ Withdraw
        </motion.button>
      </div>

      <DepositModal
        isOpen={isDepositOpen}
        onClose={() => setIsDepositOpen(false)}
        availableBalance={formatBalance(balance.token, tokenDecimals)}
        tokenSymbol={balance.tokenSymbol}
      />

      <WithdrawModal
        isOpen={isWithdrawOpen}
        onClose={() => setIsWithdrawOpen(false)}
        availableBalance={formatBalance(balance.token, tokenDecimals)}
        tokenSymbol={balance.tokenSymbol}
      />
    </div>
  )
}

