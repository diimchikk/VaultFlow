'use server'

import { revalidatePath } from 'next/cache'
import type { TransactionResponse, SerializedWalletBalance, GasEstimate } from '@/lib/types'
import {
  sendToken,
  estimateGas as estimateGasUtil,
  getTokenBalance as getTokenBalanceUtil,
  parseEther,
  isAddress,
} from '@/lib/ethers-utils'
import {
  getCachedWalletBalance,
  invalidateWalletCache,
  invalidateBalanceCache,
} from '@/lib/cache'
import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  WALLET_CONSTANTS,
} from '@/lib/constants'

function getEnvConfig() {
  const publicKey = process.env.PUBLIC_KEY
  const coinHash = process.env.COIN_HASH

  if (!publicKey || !coinHash) {
    throw new Error(ERROR_MESSAGES.MISSING_ENV)
  }

  return { publicKey, coinHash }
}

export async function getWalletBalance(): Promise<SerializedWalletBalance> {
  try {
    const { publicKey } = getEnvConfig()
    return await getCachedWalletBalance(publicKey)
  } catch (error) {
    throw new Error(
      `Failed to get wallet balance: ${error instanceof Error ? error.message : 'Unknown error'}`
    )
  }
}

export async function deposit(
  amount: string
): Promise<{ success: boolean; data?: TransactionResponse; error?: string }> {
  try {
    if (!amount || amount === '0') {
      return { success: false, error: ERROR_MESSAGES.INVALID_AMOUNT }
    }

    const amountWei = parseEther(amount)

    if (amountWei < WALLET_CONSTANTS.MIN_TRANSACTION_AMOUNT) {
      return { success: false, error: 'Amount too small' }
    }

    const { publicKey, coinHash } = getEnvConfig()

    const balance = await getTokenBalanceUtil(coinHash, publicKey)

    if (balance < amountWei) {
      return { success: false, error: ERROR_MESSAGES.INSUFFICIENT_BALANCE }
    }

    const targetAddress = publicKey

    const tx = await sendToken(targetAddress, amountWei, coinHash)

    invalidateWalletCache(publicKey)
    revalidatePath('/')

    return {
      success: true,
      data: {
        ...tx,
        message: SUCCESS_MESSAGES.DEPOSIT_SUCCESS,
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : ERROR_MESSAGES.TRANSACTION_FAILED,
    }
  }
}

export async function withdraw(
  to: string,
  amount: string
): Promise<{ success: boolean; data?: TransactionResponse; error?: string }> {
  try {
    if (!to || !isAddress(to)) {
      return { success: false, error: ERROR_MESSAGES.INVALID_ADDRESS }
    }

    if (!amount || amount === '0') {
      return { success: false, error: ERROR_MESSAGES.INVALID_AMOUNT }
    }

    const amountWei = parseEther(amount)

    if (amountWei < WALLET_CONSTANTS.MIN_TRANSACTION_AMOUNT) {
      return { success: false, error: 'Amount too small' }
    }

    const { publicKey, coinHash } = getEnvConfig()

    const balance = await getTokenBalanceUtil(coinHash, publicKey)

    if (balance < amountWei) {
      return { success: false, error: ERROR_MESSAGES.INSUFFICIENT_BALANCE }
    }

    const tx = await sendToken(to, amountWei, coinHash)

    invalidateWalletCache(publicKey)
    revalidatePath('/')

    return {
      success: true,
      data: {
        ...tx,
        message: SUCCESS_MESSAGES.WITHDRAW_SUCCESS,
      },
    }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : ERROR_MESSAGES.TRANSACTION_FAILED,
    }
  }
}

export async function estimateTransactionGas(
  to: string,
  amount: string,
  isToken = true
): Promise<{ success: boolean; data?: GasEstimate; error?: string }> {
  try {
    if (!to || !isAddress(to)) {
      return { success: false, error: ERROR_MESSAGES.INVALID_ADDRESS }
    }

    if (!amount || amount === '0') {
      return { success: false, error: ERROR_MESSAGES.INVALID_AMOUNT }
    }

    const amountWei = parseEther(amount)
    const estimate = await estimateGasUtil(to, amountWei, isToken)

    return { success: true, data: estimate }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : ERROR_MESSAGES.GAS_ESTIMATION_FAILED,
    }
  }
}

export async function checkBalance(
  amount: string
): Promise<{ success: boolean; hasEnough: boolean; balance?: string }> {
  try {
    const { publicKey, coinHash } = getEnvConfig()
    const amountWei = parseEther(amount)
    const balance = await getTokenBalanceUtil(coinHash, publicKey)

    return {
      success: true,
      hasEnough: balance >= amountWei,
      balance: balance.toString(),
    }
  } catch (error) {
    return {
      success: false,
      hasEnough: false,
    }
  }
}

export async function refreshBalance(): Promise<{ success: boolean }> {
  try {
    const { publicKey } = getEnvConfig()
    invalidateBalanceCache(publicKey)
    revalidatePath('/')
    return { success: true }
  } catch (error) {
    return { success: false }
  }
}

export async function getPublicKey(): Promise<{ success: boolean; publicKey?: string; error?: string }> {
  try {
    const { publicKey } = getEnvConfig()
    return { success: true, publicKey }
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to get public key',
    }
  }
}

