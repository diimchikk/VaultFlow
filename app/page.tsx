import { Suspense } from 'react'
import { getWalletBalance } from '@/app/actions/wallet'
import { getProfitLoss } from '@/app/actions/analytics'
import { formatBalance, formatCurrency, formatPercent } from '@/lib/utils'

async function WalletInfo() {
  const balance = await getWalletBalance()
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
        <button className="flex-1 bg-primary hover:bg-primary-hover text-white font-semibold py-3 px-6 rounded-xl transition-colors">
          ↓ Deposit
        </button>
        <button className="flex-1 bg-gray-100 hover:bg-gray-200 text-text-primary font-semibold py-3 px-6 rounded-xl transition-colors">
          ↑ Withdraw
        </button>
      </div>
    </div>
  )
}

async function ProfitLossInfo() {
  const result = await getProfitLoss('6H')
  
  if (!result.success || !result.data) {
    return (
      <div className="bg-white rounded-2xl shadow-card p-8">
        <p className="text-red-600">Failed to load profit/loss data</p>
      </div>
    )
  }

  const { current, change, changePercent } = result.data
  const isPositive = change > 0

  return (
    <div className="bg-white rounded-2xl shadow-card p-8">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold text-text-primary">Profit/Loss</h2>
          <span className="text-sm text-text-secondary">📊</span>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-5xl font-bold mb-2" style={{ color: isPositive ? '#10B981' : '#EF4444' }}>
          {isPositive ? '+' : ''}{formatCurrency(change)}
        </h3>
        <p className="text-text-secondary text-sm">
          Past Day • {formatPercent(changePercent)}
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        {['1H', '6H', '1D', '1W', '1M', 'All'].map((period) => (
          <button
            key={period}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              period === '6H'
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-text-secondary hover:bg-gray-200'
            }`}
          >
            {period}
          </button>
        ))}
      </div>

      <div className="h-64 bg-gray-50 rounded-xl flex items-center justify-center">
        <p className="text-text-secondary">Chart placeholder</p>
      </div>
    </div>
  )
}

function WalletSkeleton() {
  return (
    <div className="bg-white rounded-2xl shadow-card p-8 animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-3/4 mb-4"></div>
      <div className="h-12 bg-gray-200 rounded w-full mb-4"></div>
      <div className="h-10 bg-gray-200 rounded w-1/2"></div>
    </div>
  )
}

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background p-8">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Suspense fallback={<WalletSkeleton />}>
            <WalletInfo />
          </Suspense>
          
          <Suspense fallback={<WalletSkeleton />}>
            <ProfitLossInfo />
          </Suspense>
        </div>
      </div>
    </main>
  )
}
