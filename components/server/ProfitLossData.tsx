import { getProfitLoss } from '@/app/actions/analytics'
import type { ProfitLossData as ProfitLossType, TimePeriod } from '@/lib/types'

interface ProfitLossDataProps {
  period?: TimePeriod
  children: (data: {
    profitLoss: ProfitLossType
    isPositive: boolean
    isNegative: boolean
  }) => React.ReactNode
}

export async function ProfitLossData({
  period = '6H',
  children,
}: ProfitLossDataProps) {
  try {
    const result = await getProfitLoss(period)

    if (!result.success || !result.data) {
      throw new Error(result.error || 'Failed to fetch profit/loss data')
    }

    const profitLoss = result.data
    const isPositive = profitLoss.change > 0
    const isNegative = profitLoss.change < 0

    return (
      <>
        {children({
          profitLoss,
          isPositive,
          isNegative,
        })}
      </>
    )
  } catch (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 text-sm">
          Failed to load profit/loss data
        </p>
      </div>
    )
  }
}

