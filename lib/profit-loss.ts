import type { Transaction, ProfitLossData, TimePeriod, ChartPoint } from './types'
import { TIME_PERIODS, UI_CONFIG } from './constants'
import { formatChartDate, calculatePercentChange } from './utils'

export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: TimePeriod
): Transaction[] {
  if (period === 'All') return transactions

  const now = Date.now()
  const periodMs = TIME_PERIODS[period]
  const cutoffTime = Math.floor((now - periodMs) / 1000)

  return transactions.filter(tx => tx.timestamp >= cutoffTime)
}

export function calculateNetFlow(
  transactions: Transaction[],
  walletAddress: string
): { deposits: bigint; withdrawals: bigint; netFlow: bigint } {
  let deposits = BigInt(0)
  let withdrawals = BigInt(0)

  const normalizedAddress = walletAddress.toLowerCase()

  transactions.forEach(tx => {
    if (tx.to.toLowerCase() === normalizedAddress) {
      deposits += tx.value
    } else if (tx.from.toLowerCase() === normalizedAddress) {
      withdrawals += tx.value
    }
  })

  const netFlow = deposits - withdrawals

  return { deposits, withdrawals, netFlow }
}

export function reconstructBalanceHistory(
  transactions: Transaction[],
  currentBalance: bigint,
  walletAddress: string
): Map<number, bigint> {
  const balanceHistory = new Map<number, bigint>()
  const sortedTxs = [...transactions].sort((a, b) => a.timestamp - b.timestamp)
  const normalizedAddress = walletAddress.toLowerCase()

  let runningBalance = currentBalance

  for (let i = sortedTxs.length - 1; i >= 0; i--) {
    const tx = sortedTxs[i]

    if (tx.to.toLowerCase() === normalizedAddress) {
      runningBalance -= tx.value
    } else if (tx.from.toLowerCase() === normalizedAddress) {
      runningBalance += tx.value
    }
  }

  let balance = runningBalance

  for (const tx of sortedTxs) {
    if (tx.to.toLowerCase() === normalizedAddress) {
      balance += tx.value
    } else if (tx.from.toLowerCase() === normalizedAddress) {
      balance -= tx.value
    }

    balanceHistory.set(tx.timestamp, balance)
  }

  balanceHistory.set(Math.floor(Date.now() / 1000), currentBalance)

  return balanceHistory
}

export function generateChartData(
  transactions: Transaction[],
  currentBalance: bigint,
  walletAddress: string,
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

  const balanceHistory = reconstructBalanceHistory(
    transactions,
    currentBalance,
    walletAddress
  )

  const points: ChartPoint[] = []

  balanceHistory.forEach((balance, timestamp) => {
    points.push({
      timestamp: timestamp * 1000,
      date: formatChartDate(timestamp * 1000, period),
      value: Number(balance) / 1e18,
    })
  })

  points.sort((a, b) => a.timestamp - b.timestamp)

  return sampleChartPoints(points, UI_CONFIG.CHART_POINTS)
}

export function sampleChartPoints(
  points: ChartPoint[],
  maxPoints: number
): ChartPoint[] {
  if (points.length <= maxPoints) {
    return points
  }

  const sampledPoints: ChartPoint[] = []
  const step = Math.ceil(points.length / maxPoints)

  for (let i = 0; i < points.length; i += step) {
    sampledPoints.push(points[i])
  }

  const lastPoint = points[points.length - 1]
  if (sampledPoints[sampledPoints.length - 1] !== lastPoint) {
    sampledPoints.push(lastPoint)
  }

  return sampledPoints
}

export function calculateProfitLoss(
  transactions: Transaction[],
  currentBalance: bigint,
  walletAddress: string,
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

  const { netFlow } = calculateNetFlow(filteredTxs, walletAddress)
  const initialBalance = currentBalance - netFlow

  const currentValue = Number(currentBalance) / 1e18
  const initialValue = Number(initialBalance) / 1e18
  const change = currentValue - initialValue
  const changePercent = calculatePercentChange(currentValue, initialValue)

  const chartData = generateChartData(
    filteredTxs,
    currentBalance,
    walletAddress,
    period
  )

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

export function calculateAverageBalance(chartData: ChartPoint[]): number {
  if (chartData.length === 0) return 0

  const sum = chartData.reduce((acc, point) => acc + point.value, 0)
  return sum / chartData.length
}

export function calculateVolatility(chartData: ChartPoint[]): number {
  if (chartData.length < 2) return 0

  const avg = calculateAverageBalance(chartData)
  const variance =
    chartData.reduce((acc, point) => {
      const diff = point.value - avg
      return acc + diff * diff
    }, 0) / chartData.length

  return Math.sqrt(variance)
}

export function findPeakAndTrough(chartData: ChartPoint[]): {
  peak: ChartPoint | null
  trough: ChartPoint | null
} {
  if (chartData.length === 0) {
    return { peak: null, trough: null }
  }

  let peak = chartData[0]
  let trough = chartData[0]

  for (const point of chartData) {
    if (point.value > peak.value) {
      peak = point
    }
    if (point.value < trough.value) {
      trough = point
    }
  }

  return { peak, trough }
}

export function calculateROI(
  initialBalance: bigint,
  currentBalance: bigint
): number {
  if (initialBalance === BigInt(0)) return 0

  const initial = Number(initialBalance) / 1e18
  const current = Number(currentBalance) / 1e18

  return ((current - initial) / initial) * 100
}

export function getTransactionStats(
  transactions: Transaction[],
  walletAddress: string
): {
  totalDeposits: number
  totalWithdrawals: number
  depositCount: number
  withdrawalCount: number
  averageDeposit: number
  averageWithdrawal: number
} {
  const normalizedAddress = walletAddress.toLowerCase()

  let totalDeposits = BigInt(0)
  let totalWithdrawals = BigInt(0)
  let depositCount = 0
  let withdrawalCount = 0

  transactions.forEach(tx => {
    if (tx.to.toLowerCase() === normalizedAddress) {
      totalDeposits += tx.value
      depositCount++
    } else if (tx.from.toLowerCase() === normalizedAddress) {
      totalWithdrawals += tx.value
      withdrawalCount++
    }
  })

  const averageDeposit =
    depositCount > 0 ? Number(totalDeposits) / 1e18 / depositCount : 0
  const averageWithdrawal =
    withdrawalCount > 0 ? Number(totalWithdrawals) / 1e18 / withdrawalCount : 0

  return {
    totalDeposits: Number(totalDeposits) / 1e18,
    totalWithdrawals: Number(totalWithdrawals) / 1e18,
    depositCount,
    withdrawalCount,
    averageDeposit,
    averageWithdrawal,
  }
}

