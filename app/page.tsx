import { Suspense } from 'react'
import { getWalletBalance } from '@/app/actions/wallet'
import { getProfitLoss } from '@/app/actions/analytics'
import { WalletCard } from '@/components/client/WalletCard'
import { ProfitLossCard } from '@/components/client/ProfitLossCard'

async function WalletData() {
  const balance = await getWalletBalance()
  return <WalletCard balance={balance} />
}

async function ProfitLossData() {
  const result = await getProfitLoss('6H')

  if (!result.success || !result.data) {
    return (
      <div className="bg-white rounded-2xl shadow-card p-8">
        <p className="text-red-600">Failed to load profit/loss data</p>
      </div>
    )
  }

  return <ProfitLossCard initialData={result.data} initialPeriod="6H" />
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
            <WalletData />
          </Suspense>

          <Suspense fallback={<WalletSkeleton />}>
            <ProfitLossData />
          </Suspense>
        </div>
      </div>
    </main>
  )
}
