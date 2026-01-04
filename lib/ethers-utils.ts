import { ethers } from 'ethers'
import type { TransactionResponse, GasEstimate } from './types'
import { BLOCKCHAIN_CONFIG, ERROR_MESSAGES } from './constants'
import ERC20_ABI from './abis/ERC20.json'

let providerInstance: ethers.JsonRpcProvider | null = null
let walletInstance: ethers.Wallet | null = null

function getEnvConfig() {
  const rpcUrl = process.env.RPC_URL
  const privateKey = process.env.PRIVATE_KEY
  const publicKey = process.env.PUBLIC_KEY
  const coinHash = process.env.COIN_HASH
  const coinSymbol = process.env.COIN_SYMBOL

  if (!rpcUrl || !privateKey || !publicKey || !coinHash || !coinSymbol) {
    throw new Error(ERROR_MESSAGES.MISSING_ENV)
  }

  return { rpcUrl, privateKey, publicKey, coinHash, coinSymbol }
}

export function getProvider(): ethers.JsonRpcProvider {
  if (!providerInstance) {
    const { rpcUrl } = getEnvConfig()
    providerInstance = new ethers.JsonRpcProvider(rpcUrl)
  }
  return providerInstance
}

export function getWallet(): ethers.Wallet {
  if (!walletInstance) {
    const { privateKey } = getEnvConfig()
    const provider = getProvider()
    walletInstance = new ethers.Wallet(privateKey, provider)
  }
  return walletInstance
}

export function getTokenContract(tokenAddress?: string): ethers.Contract {
  const wallet = getWallet()
  const { coinHash } = getEnvConfig()
  const address = tokenAddress || coinHash
  
  return new ethers.Contract(address, ERC20_ABI, wallet)
}

export async function getBalance(address?: string): Promise<bigint> {
  const provider = getProvider()
  const { publicKey } = getEnvConfig()
  const targetAddress = address || publicKey
  
  try {
    const balance = await provider.getBalance(targetAddress)
    return balance
  } catch (error) {
    throw new Error(`Failed to get balance: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function getTokenBalance(tokenAddress?: string, walletAddress?: string): Promise<bigint> {
  const { publicKey, coinHash } = getEnvConfig()
  const contract = getTokenContract(tokenAddress || coinHash)
  const targetAddress = walletAddress || publicKey
  
  try {
    const balance = await contract.balanceOf(targetAddress)
    return balance
  } catch (error) {
    throw new Error(`Failed to get token balance: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function estimateGas(
  to: string,
  value: bigint,
  isToken = false
): Promise<GasEstimate> {
  try {
    const provider = getProvider()
    const wallet = getWallet()
    
    let gasLimit: bigint
    
    if (isToken) {
      const contract = getTokenContract()
      gasLimit = await contract.transfer.estimateGas(to, value)
    } else {
      gasLimit = await provider.estimateGas({
        from: wallet.address,
        to,
        value,
      })
    }

    const feeData = await provider.getFeeData()
    const gasPrice = feeData.gasPrice || BLOCKCHAIN_CONFIG.MAX_GAS_PRICE
    
    const totalCost = gasLimit * gasPrice
    const totalCostFormatted = ethers.formatEther(totalCost)

    return {
      gasLimit,
      gasPrice,
      totalCost,
      totalCostFormatted,
    }
  } catch (error) {
    throw new Error(ERROR_MESSAGES.GAS_ESTIMATION_FAILED)
  }
}

export async function sendEther(
  to: string,
  amount: bigint
): Promise<TransactionResponse> {
  const wallet = getWallet()

  try {
    const balance = await getBalance()
    
    if (balance < amount) {
      throw new Error(ERROR_MESSAGES.INSUFFICIENT_BALANCE)
    }

    const tx = await wallet.sendTransaction({
      to,
      value: amount,
    })

    const receipt = await tx.wait(BLOCKCHAIN_CONFIG.CONFIRMATIONS_REQUIRED)

    if (!receipt) {
      throw new Error(ERROR_MESSAGES.TRANSACTION_FAILED)
    }

    return {
      hash: receipt.hash,
      status: receipt.status === 1 ? 'success' : 'failed',
      blockNumber: receipt.blockNumber,
      confirmations: await tx.confirmations(),
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error(ERROR_MESSAGES.TRANSACTION_FAILED)
  }
}

export async function sendToken(
  to: string,
  amount: bigint,
  tokenAddress?: string
): Promise<TransactionResponse> {
  const contract = getTokenContract(tokenAddress)

  try {
    const balance = await getTokenBalance(tokenAddress)
    
    if (balance < amount) {
      throw new Error(ERROR_MESSAGES.INSUFFICIENT_BALANCE)
    }

    const tx = await contract.transfer(to, amount)
    
    const receipt = await tx.wait(BLOCKCHAIN_CONFIG.CONFIRMATIONS_REQUIRED)

    if (!receipt) {
      throw new Error(ERROR_MESSAGES.TRANSACTION_FAILED)
    }

    return {
      hash: receipt.hash,
      status: receipt.status === 1 ? 'success' : 'failed',
      blockNumber: receipt.blockNumber,
      confirmations: await tx.confirmations(),
    }
  } catch (error) {
    if (error instanceof Error) {
      throw error
    }
    throw new Error(ERROR_MESSAGES.TRANSACTION_FAILED)
  }
}

export async function getTransactionReceipt(
  txHash: string
): Promise<ethers.TransactionReceipt | null> {
  const provider = getProvider()
  
  try {
    return await provider.getTransactionReceipt(txHash)
  } catch (error) {
    return null
  }
}

export async function waitForTransaction(
  txHash: string,
  confirmations = BLOCKCHAIN_CONFIG.CONFIRMATIONS_REQUIRED
): Promise<ethers.TransactionReceipt | null> {
  const provider = getProvider()
  
  try {
    return await provider.waitForTransaction(txHash, confirmations)
  } catch (error) {
    return null
  }
}

export async function getCurrentBlock(): Promise<number> {
  const provider = getProvider()
  
  try {
    return await provider.getBlockNumber()
  } catch (error) {
    throw new Error(`Failed to get current block: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

export async function getGasPrice(): Promise<bigint> {
  const provider = getProvider()
  
  try {
    const feeData = await provider.getFeeData()
    const gasPrice = feeData.gasPrice || BLOCKCHAIN_CONFIG.MAX_GAS_PRICE
    
    if (gasPrice > BLOCKCHAIN_CONFIG.MAX_GAS_PRICE) {
      return BLOCKCHAIN_CONFIG.MAX_GAS_PRICE
    }
    
    return gasPrice
  } catch (error) {
    return BLOCKCHAIN_CONFIG.MAX_GAS_PRICE
  }
}

export function formatEther(value: bigint): string {
  return ethers.formatEther(value)
}

export function parseEther(value: string): bigint {
  try {
    return ethers.parseEther(value)
  } catch (error) {
    throw new Error(ERROR_MESSAGES.INVALID_AMOUNT)
  }
}

export function isAddress(address: string): boolean {
  return ethers.isAddress(address)
}

export function getAddress(address: string): string {
  try {
    return ethers.getAddress(address)
  } catch (error) {
    throw new Error(ERROR_MESSAGES.INVALID_ADDRESS)
  }
}

