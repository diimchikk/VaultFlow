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
import { parseTokenAmount } from '@/lib/utils'
import {
  getCachedWalletBalance,
  invalidateWalletCache,
  invalidateBalanceCache,
} from '@/lib/cache'
import {
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  WALLET_CONSTANTS,
  BLOCKCHAIN_CONFIG,
} from '@/lib/constants'

function validateEnvConfig() {
  const publicKey = process.env.PUBLIC_KEY
  const coinHash = process.env.COIN_HASH
  const rpcUrl = process.env.RPC_URL
  const privateKey = process.env.PRIVATE_KEY

  if (!publicKey || !coinHash || !rpcUrl || !privateKey) {
    const missing = []
    if (!publicKey) missing.push('PUBLIC_KEY')
    if (!coinHash) missing.push('COIN_HASH')
    if (!rpcUrl) missing.push('RPC_URL')
    if (!privateKey) missing.push('PRIVATE_KEY')
    throw new Error(`Missing environment variables: ${missing.join(', ')}`)
  }

  // Validate PUBLIC_KEY format
  if (!publicKey.match(/^0x[a-fA-F0-9]{40}$/)) {
    throw new Error('PUBLIC_KEY must be a valid Ethereum address (0x + 40 hex chars)')
  }

  // Validate COIN_HASH format
  if (!coinHash.match(/^0x[a-fA-F0-9]{40}$/)) {
    throw new Error('COIN_HASH must be a valid contract address (0x + 40 hex chars)')
  }

  // Validate RPC_URL format
  if (!rpcUrl.match(/^(https?|wss?):\/\/.+/)) {
    throw new Error('RPC_URL must be a valid URL (http://, https://, ws://, or wss://)')
  }

  // Validate PRIVATE_KEY format (don't log the key itself)
  if (!privateKey.match(/^(0x)?[a-fA-F0-9]{64}$/)) {
    throw new Error('PRIVATE_KEY must be 64 hex characters (with optional 0x prefix)')
  }
}

function getEnvConfig() {
  validateEnvConfig()
  
  const publicKey = process.env.PUBLIC_KEY!
  const coinHash = process.env.COIN_HASH!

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

    const amountWei = parseTokenAmount(amount, BLOCKCHAIN_CONFIG.TOKEN_DECIMALS)

    if (amountWei === BigInt(0)) {
      return { success: false, error: 'Amount must be greater than zero' }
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
    console.log('[Withdraw] Starting withdrawal', { to, amount })

    if (!to || !isAddress(to)) {
      console.error('[Withdraw] Invalid address', { to })
      return { success: false, error: ERROR_MESSAGES.INVALID_ADDRESS }
    }

    if (!amount || amount === '0') {
      console.error('[Withdraw] Invalid amount', { amount })
      return { success: false, error: ERROR_MESSAGES.INVALID_AMOUNT }
    }

    const amountWei = parseTokenAmount(amount, BLOCKCHAIN_CONFIG.TOKEN_DECIMALS)
    console.log('[Withdraw] Amount in token units', { amountWei: amountWei.toString(), decimals: BLOCKCHAIN_CONFIG.TOKEN_DECIMALS })

    if (amountWei === BigInt(0)) {
      console.error('[Withdraw] Amount is zero', { amountWei: amountWei.toString() })
      return { success: false, error: 'Amount must be greater than zero' }
    }

    const { publicKey, coinHash } = getEnvConfig()
    console.log('[Withdraw] Config loaded', { publicKey, coinHash })

    const balance = await getTokenBalanceUtil(coinHash, publicKey)
    console.log('[Withdraw] Current balance', { balance: balance.toString() })

    if (balance < amountWei) {
      console.error('[Withdraw] Insufficient balance', { 
        balance: balance.toString(), 
        required: amountWei.toString() 
      })
      return { success: false, error: ERROR_MESSAGES.INSUFFICIENT_BALANCE }
    }

    console.log('[Withdraw] Sending transaction...')
    const tx = await sendToken(to, amountWei, coinHash)
    console.log('[Withdraw] Transaction sent', { hash: tx.hash })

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
    console.error('[Withdraw] Transaction failed', { 
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    })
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
    const amountWei = parseTokenAmount(amount, BLOCKCHAIN_CONFIG.TOKEN_DECIMALS)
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

