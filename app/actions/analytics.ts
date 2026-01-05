'use server'

import type { ProfitLossData, TimePeriod, SerializedTransaction } from '@/lib/types'
import { getCachedTransactions, getCachedWalletBalance } from '@/lib/cache'
import {
  calculateProfitLoss as calculatePL,
  getTransactionStats,
} from '@/lib/profit-loss'

function getEnvConfig() {
  const publicKey = process.env.PUBLIC_KEY
  const coinHash = process.env.COIN_HASH

  if (!publicKey || !coinHash) {
    throw new Error('Required environment variables are missing')
  }

  return { publicKey, coinHash }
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

    const profitLossData = calculatePL(
      transactions as any,
      BigInt(walletBalance.token),
      publicKey,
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
): Promise<{ success: boolean; data?: ProfitLossData['chartData']; error?: string }> {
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

export async function getTransactionStatistics(): Promise<{
  success: boolean
  data?: ReturnType<typeof getTransactionStats>
  error?: string
}> {
  try {
    const { publicKey, coinHash } = getEnvConfig()
    const transactions = await getCachedTransactions(publicKey, coinHash)

    const stats = getTransactionStats(transactions as any, publicKey)

    return { success: true, data: stats }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get statistics',
    }
  }
}

export async function getTransactionHistory(): Promise<{
  success: boolean
  data?: SerializedTransaction[]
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

