'use server'

import type { ProfitLossData, TimePeriod, SerializedTransaction, Transaction } from '@/lib/types'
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

function deserializeTransactions(transactions: SerializedTransaction[]): Transaction[] {
  return transactions.map(tx => ({
    ...tx,
    value: BigInt(tx.value),
    gasUsed: tx.gasUsed ? BigInt(tx.gasUsed) : undefined,
    gasPrice: tx.gasPrice ? BigInt(tx.gasPrice) : undefined,
  }))
}

export async function getProfitLoss(
  period: TimePeriod = '6H'
): Promise<{ success: boolean; data?: ProfitLossData; error?: string }> {
  try {
    console.log('[getProfitLoss] Starting', { period })
    const { publicKey, coinHash } = getEnvConfig()
    console.log('[getProfitLoss] Config loaded', { publicKey, coinHash })

    const [transactions, walletBalance] = await Promise.all([
      getCachedTransactions(publicKey, coinHash),
      getCachedWalletBalance(publicKey),
    ])

    console.log('[getProfitLoss] Data fetched', {
      transactionsCount: transactions.length,
      balance: walletBalance.token,
    })

    const profitLossData = calculatePL(
      deserializeTransactions(transactions),
      BigInt(walletBalance.token),
      publicKey,
      period
    )

    console.log('[getProfitLoss] Calculation complete', {
      current: profitLossData.current,
      change: profitLossData.change,
      chartDataPoints: profitLossData.chartData.length,
    })

    return { success: true, data: profitLossData }
  } catch (error) {
    console.error('[getProfitLoss] Error occurred', {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    })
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

    const stats = getTransactionStats(deserializeTransactions(transactions), publicKey)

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

