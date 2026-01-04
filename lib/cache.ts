import { unstable_cache } from 'next/cache'
import { revalidateTag } from 'next/cache'
import type { WalletBalance, Transaction } from './types'
import { CACHE_DURATION } from './constants'
import {
  getWalletBalance as fetchWalletBalance,
  getTokenBalance as fetchTokenBalance,
  getAllTransactions as fetchAllTransactions,
  getCurrentGasPrice as fetchCurrentGasPrice,
} from './etherscan'

function getPublicKey(): string {
  const publicKey = process.env.PUBLIC_KEY
  if (!publicKey) {
    throw new Error('PUBLIC_KEY is not defined in environment variables')
  }
  return publicKey
}

function getCoinHash(): string {
  const coinHash = process.env.COIN_HASH
  if (!coinHash) {
    throw new Error('COIN_HASH is not defined in environment variables')
  }
  return coinHash
}

function getCoinSymbol(): string {
  const coinSymbol = process.env.COIN_SYMBOL
  if (!coinSymbol) {
    throw new Error('COIN_SYMBOL is not defined in environment variables')
  }
  return coinSymbol
}

export function getCachedWalletBalance(address: string) {
  return unstable_cache(
    async (): Promise<WalletBalance> => {
      const coinHash = getCoinHash()
      const coinSymbol = getCoinSymbol()

      const [ethBalance, tokenBalance] = await Promise.all([
        fetchWalletBalance(address),
        fetchTokenBalance(address, coinHash),
      ])

      const total = ethBalance + tokenBalance
      const lastUpdated = Date.now()

      return {
        total,
        token: tokenBalance,
        usdc: BigInt(0),
        tokenSymbol: coinSymbol,
        lastUpdated,
      }
    },
    ['wallet-balance', address],
    {
      revalidate: CACHE_DURATION.BALANCE,
      tags: [`balance-${address}`],
    }
  )()
}

export function getCachedTokenBalance(address: string, tokenAddress: string) {
  return unstable_cache(
    async (): Promise<bigint> => {
      return await fetchTokenBalance(address, tokenAddress)
    },
    ['token-balance', address, tokenAddress],
    {
      revalidate: CACHE_DURATION.BALANCE,
      tags: [`token-balance-${address}-${tokenAddress}`],
    }
  )()
}

export function getCachedTransactions(address: string, tokenAddress: string) {
  return unstable_cache(
    async (): Promise<Transaction[]> => {
      return await fetchAllTransactions(address, tokenAddress)
    },
    ['transactions', address, tokenAddress],
    {
      revalidate: CACHE_DURATION.TRANSACTIONS,
      tags: [`transactions-${address}`],
    }
  )()
}

export function getCachedGasPrice() {
  return unstable_cache(
    async (): Promise<bigint> => {
      return await fetchCurrentGasPrice()
    },
    ['gas-price'],
    {
      revalidate: CACHE_DURATION.GAS_PRICE,
      tags: ['gas-price'],
    }
  )()
}

export async function getCachedWalletData(): Promise<{
  balance: WalletBalance
  transactions: Transaction[]
}> {
  const publicKey = getPublicKey()
  const coinHash = getCoinHash()

  const [balance, transactions] = await Promise.all([
    getCachedWalletBalance(publicKey),
    getCachedTransactions(publicKey, coinHash),
  ])

  return { balance, transactions }
}

export function invalidateWalletCache(address?: string): void {
  const targetAddress = address || getPublicKey()
  revalidateTag(`balance-${targetAddress}`)
  revalidateTag(`transactions-${targetAddress}`)
}

export function invalidateBalanceCache(address?: string): void {
  const targetAddress = address || getPublicKey()
  revalidateTag(`balance-${targetAddress}`)
}

export function invalidateTransactionsCache(address?: string): void {
  const targetAddress = address || getPublicKey()
  revalidateTag(`transactions-${targetAddress}`)
}

export function invalidateTokenBalanceCache(
  address?: string,
  tokenAddress?: string
): void {
  const targetAddress = address || getPublicKey()
  const targetToken = tokenAddress || getCoinHash()
  revalidateTag(`token-balance-${targetAddress}-${targetToken}`)
}

export function invalidateGasPriceCache(): void {
  revalidateTag('gas-price')
}

export function invalidateAllCaches(address?: string): void {
  const targetAddress = address || getPublicKey()
  revalidateTag(`balance-${targetAddress}`)
  revalidateTag(`transactions-${targetAddress}`)
  revalidateTag('gas-price')
}

export function getCacheKey(prefix: string, ...args: string[]): string {
  return `${prefix}-${args.join('-')}`
}

export function getCacheTags(address: string): string[] {
  return [
    `balance-${address}`,
    `transactions-${address}`,
    `token-balance-${address}`,
  ]
}

