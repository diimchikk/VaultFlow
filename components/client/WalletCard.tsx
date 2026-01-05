'use client'

import type { SerializedWalletBalance } from '@/lib/types'
import { formatBalance } from '@/lib/utils'

interface WalletCardProps {
  balance: SerializedWalletBalance
}

export function WalletCard({ balance }: WalletCardProps) {
  const handleDeposit = () => {
    console.log('Deposit clicked')
  }

  const handleWithdraw = () => {
    console.log('Withdraw clicked')
  }

  const formattedBalance = formatBalance(balance.token)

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
          {formattedBalance} {balance.tokenSymbol}
        </h3>
        <p className="text-text-secondary text-sm">
          Portfolio (Not USDC): ${formatBalance(balance.token)}
        </p>
      </div>

      <div className="flex gap-4">
        <button
          onClick={handleDeposit}
          className="flex-1 bg-primary hover:bg-primary-hover text-white font-semibold py-3 px-6 rounded-xl transition-colors"
        >
          ↓ Deposit
        </button>
        <button
          onClick={handleWithdraw}
          className="flex-1 bg-gray-100 hover:bg-gray-200 text-text-primary font-semibold py-3 px-6 rounded-xl transition-colors"
        >
          ↑ Withdraw
        </button>
      </div>
    </div>
  )
}

