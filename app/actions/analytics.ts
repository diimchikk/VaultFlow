'use server'

import type { ProfitLossData, TimePeriod, Transaction, ChartPoint } from '@/lib/types'
import { getCachedTransactions, getCachedWalletBalance } from '@/lib/cache'
import { TIME_PERIODS, UI_CONFIG } from '@/lib/constants'
import { formatChartDate, calculatePercentChange } from '@/lib/utils'

function getEnvConfig() {
  const publicKey = process.env.PUBLIC_KEY
  const coinHash = process.env.COIN_HASH

  if (!publicKey || !coinHash) {
    throw new Error('Required environment variables are missing')
  }

  return { publicKey, coinHash }
}

function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: TimePeriod
): Transaction[] {
  if (period === 'All') return transactions

  const now = Date.now()
  const periodMs = TIME_PERIODS[period]
  const cutoffTime = Math.floor((now - periodMs) / 1000)

  return transactions.filter(tx => tx.timestamp >= cutoffTime)
}

function calculateProfitLoss(
  transactions: Transaction[],
  currentBalance: bigint,
  period: TimePeriod
): ProfitLossData {
  const filteredTxs = filterTransactionsByPeriod(transactions, period)

  if (filteredTxs.length === 0) {
    const currentValue = Number(currentBalance) / 1e18

    return {
      current: currentValue,
      change: 0,
      changePercent: 0,
      chartData: [
        {
          timestamp: Date.now(),
          date: formatChartDate(Date.now(), period),
          value: currentValue,
        },
      ],
      period,
      high: currentValue,
      low: currentValue,
    }
  }

  const { publicKey } = getEnvConfig()

  let deposits = BigInt(0)
  let withdrawals = BigInt(0)

  filteredTxs.forEach(tx => {
    if (tx.to.toLowerCase() === publicKey.toLowerCase()) {
      deposits += tx.value
    } else if (tx.from.toLowerCase() === publicKey.toLowerCase()) {
      withdrawals += tx.value
    }
  })

  const netFlow = deposits - withdrawals
  const initialBalance = currentBalance - netFlow

  const currentValue = Number(currentBalance) / 1e18
  const initialValue = Number(initialBalance) / 1e18
  const change = currentValue - initialValue
  const changePercent = calculatePercentChange(currentValue, initialValue)

  const chartData = generateChartData(filteredTxs, currentBalance, period)

  const values = chartData.map(point => point.value)
  const high = Math.max(...values)
  const low = Math.min(...values)

  return {
    current: currentValue,
    change,
    changePercent,
    chartData,
    period,
    high,
    low,
  }
}

function generateChartData(
  transactions: Transaction[],
  currentBalance: bigint,
  period: TimePeriod
): ChartPoint[] {
  if (transactions.length === 0) {
    return [
      {
        timestamp: Date.now(),
        date: formatChartDate(Date.now(), period),
        value: Number(currentBalance) / 1e18,
      },
    ]
  }

  const { publicKey } = getEnvConfig()
  const sortedTxs = [...transactions].sort((a, b) => a.timestamp - b.timestamp)

  const points: ChartPoint[] = []
  let runningBalance = currentBalance

  for (let i = sortedTxs.length - 1; i >= 0; i--) {
    const tx = sortedTxs[i]

    if (tx.to.toLowerCase() === publicKey.toLowerCase()) {
      runningBalance -= tx.value
    } else if (tx.from.toLowerCase() === publicKey.toLowerCase()) {
      runningBalance += tx.value
    }
  }

  for (const tx of sortedTxs) {
    if (tx.to.toLowerCase() === publicKey.toLowerCase()) {
      runningBalance += tx.value
    } else if (tx.from.toLowerCase() === publicKey.toLowerCase()) {
      runningBalance -= tx.value
    }

    points.push({
      timestamp: tx.timestamp * 1000,
      date: formatChartDate(tx.timestamp * 1000, period),
      value: Number(runningBalance) / 1e18,
    })
  }

  points.push({
    timestamp: Date.now(),
    date: formatChartDate(Date.now(), period),
    value: Number(currentBalance) / 1e18,
  })

  const maxPoints = UI_CONFIG.CHART_POINTS
  if (points.length > maxPoints) {
    const step = Math.ceil(points.length / maxPoints)
    const sampledPoints = points.filter((_, index) => index % step === 0)
    
    if (sampledPoints[sampledPoints.length - 1] !== points[points.length - 1]) {
      sampledPoints.push(points[points.length - 1])
    }
    
    return sampledPoints
  }

  return points
}

export async function getProfitLoss(
  period: TimePeriod = '6H'
): Promise<{ success: boolean; data?: ProfitLossData; error?: string }> {
  try {
    const { publicKey, coinHash } = getEnvConfig()

    const [transactions, walletBalance] = await Promise.all([
      getCachedTransactions(publicKey, coinHash),
      getCachedWalletBalance(publicKey),
    ])

    const profitLossData = calculateProfitLoss(
      transactions,
      walletBalance.token,
      period
    )

    return { success: true, data: profitLossData }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to calculate profit/loss',
    }
  }
}

export async function getChartData(
  period: TimePeriod = '6H'
): Promise<{ success: boolean; data?: ChartPoint[]; error?: string }> {
  try {
    const result = await getProfitLoss(period)
    
    if (!result.success || !result.data) {
      return { success: false, error: result.error }
    }

    return { success: true, data: result.data.chartData }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get chart data',
    }
  }
}

export async function getTransactionHistory(): Promise<{
  success: boolean
  data?: Transaction[]
  error?: string
}> {
  try {
    const { publicKey, coinHash } = getEnvConfig()
    const transactions = await getCachedTransactions(publicKey, coinHash)

    return { success: true, data: transactions }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get transactions',
    }
  }
}

