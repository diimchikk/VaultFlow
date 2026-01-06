import {
  type Transaction,
  type EtherscanBalanceResponse,
  type EtherscanTransactionsResponse,
  type EtherscanTokenTransactionsResponse,
  type EtherscanTransaction,
  type EtherscanTokenTransaction,
} from './types'
import { ETHERSCAN_API, BLOCKCHAIN_CONFIG } from './constants'
import { retry } from './utils'

class RateLimiter {
  private queue: number[] = []
  private readonly limit: number
  private readonly interval: number

  constructor(limit: number, interval = 1000) {
    this.limit = limit
    this.interval = interval
  }

  async acquire(): Promise<void> {
    const now = Date.now()
    this.queue = this.queue.filter(time => now - time < this.interval)

    if (this.queue.length >= this.limit) {
      const oldestRequest = this.queue[0]
      const waitTime = this.interval - (now - oldestRequest)
      await new Promise(resolve => setTimeout(resolve, waitTime))
      return this.acquire()
    }

    this.queue.push(now)
  }
}

const rateLimiter = new RateLimiter(ETHERSCAN_API.RATE_LIMIT)

function getApiKey(): string {
  const apiKey = process.env.ETHERSCAN_API_KEY
  if (!apiKey) {
    throw new Error('ETHERSCAN_API_KEY is not defined in environment variables')
  }
  return apiKey
}

async function fetchFromEtherscan<T>(params: Record<string, string>): Promise<T> {
  await rateLimiter.acquire()

  const apiKey = getApiKey()
  const url = new URL(ETHERSCAN_API.BASE_URL)
  
  Object.entries({ ...params, chainid: ETHERSCAN_API.CHAIN_ID, apikey: apiKey }).forEach(([key, value]) => {
    url.searchParams.append(key, value)
  })

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), ETHERSCAN_API.TIMEOUT)

  try {
    const response = await fetch(url.toString(), {
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()

    if (data.status === '0' && data.message !== 'No transactions found') {
      throw new Error(data.result || data.message || 'API request failed')
    }

    return data as T
  } catch (error) {
    clearTimeout(timeoutId)
    if (error instanceof Error) {
      if (error.name === 'AbortError') {
        throw new Error('Request timeout')
      }
      throw error
    }
    throw new Error('Unknown error occurred')
  }
}

export async function getWalletBalance(address: string): Promise<bigint> {
  const response = await retry<EtherscanBalanceResponse>(
    () => fetchFromEtherscan({
      module: 'account',
      action: 'balance',
      address,
      tag: 'latest',
    }),
    3,
    1000
  )

  return BigInt(response.result)
}

export async function getTokenBalance(
  address: string,
  tokenAddress: string
): Promise<bigint> {
  const response = await retry<EtherscanBalanceResponse>(
    () => fetchFromEtherscan({
      module: 'account',
      action: 'tokenbalance',
      contractaddress: tokenAddress,
      address,
      tag: 'latest',
    }),
    3,
    1000
  )

  return BigInt(response.result)
}

export async function getTransactions(
  address: string,
  startBlock = 0
): Promise<Transaction[]> {
  const response = await retry<EtherscanTransactionsResponse>(
    () => fetchFromEtherscan({
      module: 'account',
      action: 'txlist',
      address,
      startblock: startBlock.toString(),
      endblock: '99999999',
      sort: 'desc',
    }),
    3,
    1000
  )

  if (!Array.isArray(response.result)) {
    return []
  }

  return response.result.map(transformEtherscanTransaction)
}

export async function getTokenTransactions(
  address: string,
  tokenAddress: string
): Promise<Transaction[]> {
  const response = await retry<EtherscanTokenTransactionsResponse>(
    () => fetchFromEtherscan({
      module: 'account',
      action: 'tokentx',
      contractaddress: tokenAddress,
      address,
      sort: 'desc',
    }),
    3,
    1000
  )

  if (!Array.isArray(response.result)) {
    return []
  }

  return response.result.map(transformEtherscanTokenTransaction)
}

export async function getAllTransactions(
  address: string,
  tokenAddress: string
): Promise<Transaction[]> {
  // Only return token transactions (not ETH transactions)
  // ETH transactions have 18 decimals, token transactions have varying decimals (USDT = 6)
  const tokenTransactions = await getTokenTransactions(address, tokenAddress)
  
  return tokenTransactions.sort((a, b) => b.timestamp - a.timestamp)
}

function transformEtherscanTransaction(tx: EtherscanTransaction): Transaction {
  return {
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: BigInt(tx.value),
    timestamp: parseInt(tx.timeStamp),
    blockNumber: parseInt(tx.blockNumber),
    gasUsed: BigInt(tx.gasUsed),
    gasPrice: BigInt(tx.gasPrice),
    status: tx.isError === '0' && tx.txreceipt_status === '1' 
      ? 'success' 
      : 'failed',
  }
}

function transformEtherscanTokenTransaction(
  tx: EtherscanTokenTransaction
): Transaction {
  return {
    hash: tx.hash,
    from: tx.from,
    to: tx.to,
    value: BigInt(tx.value),
    timestamp: parseInt(tx.timeStamp),
    blockNumber: parseInt(tx.blockNumber),
    gasUsed: BigInt(tx.gasUsed),
    gasPrice: BigInt(tx.gasPrice),
    status: 'success',
    tokenAddress: tx.contractAddress,
  }
}

export async function getTransactionCount(address: string): Promise<number> {
  const response = await retry<EtherscanBalanceResponse>(
    () => fetchFromEtherscan({
      module: 'proxy',
      action: 'eth_getTransactionCount',
      address,
      tag: 'latest',
    }),
    3,
    1000
  )

  return parseInt(response.result, 16)
}

export async function getCurrentGasPrice(): Promise<bigint> {
  const response = await retry<EtherscanBalanceResponse>(
    () => fetchFromEtherscan({
      module: 'proxy',
      action: 'eth_gasPrice',
    }),
    3,
    1000
  )

  const gasPrice = BigInt(response.result)
  
  if (gasPrice > BLOCKCHAIN_CONFIG.MAX_GAS_PRICE) {
    return BLOCKCHAIN_CONFIG.MAX_GAS_PRICE
  }

  return gasPrice
}

