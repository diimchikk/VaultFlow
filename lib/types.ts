export interface WalletBalance {
  total: bigint
  token: bigint
  usdc: bigint
  tokenSymbol: string
  lastUpdated: number
}

export interface SerializedWalletBalance {
  total: string
  token: string
  usdc: string
  tokenSymbol: string
  lastUpdated: number
}

export interface Transaction {
  hash: string
  from: string
  to: string
  value: bigint
  timestamp: number
  blockNumber: number
  gasUsed?: bigint
  gasPrice?: bigint
  status: TransactionStatus
  tokenAddress?: string
}

export interface SerializedTransaction {
  hash: string
  from: string
  to: string
  value: string
  timestamp: number
  blockNumber: number
  gasUsed?: string
  gasPrice?: string
  status: TransactionStatus
  tokenAddress?: string
}

export type TransactionStatus = 'success' | 'pending' | 'failed'

export interface ProfitLossData {
  current: number
  change: number
  changePercent: number
  chartData: ChartPoint[]
  period: TimePeriod
  high: number
  low: number
}

export interface ChartPoint {
  timestamp: number
  date: string
  value: number
}

export type TimePeriod = '1H' | '6H' | '1D' | '1W' | '1M' | 'All'

export interface TransactionResponse {
  hash: string
  status: TransactionStatus
  message?: string
  blockNumber?: number
  confirmations?: number
}

export interface EtherscanTransaction {
  blockNumber: string
  timeStamp: string
  hash: string
  nonce: string
  blockHash: string
  transactionIndex: string
  from: string
  to: string
  value: string
  gas: string
  gasPrice: string
  isError: string
  txreceipt_status: string
  input: string
  contractAddress: string
  cumulativeGasUsed: string
  gasUsed: string
  confirmations: string
}

export interface EtherscanTokenTransaction {
  blockNumber: string
  timeStamp: string
  hash: string
  nonce: string
  blockHash: string
  from: string
  contractAddress: string
  to: string
  value: string
  tokenName: string
  tokenSymbol: string
  tokenDecimal: string
  transactionIndex: string
  gas: string
  gasPrice: string
  gasUsed: string
  cumulativeGasUsed: string
  input: string
  confirmations: string
}

export interface EtherscanBalanceResponse {
  status: string
  message: string
  result: string
}

export interface EtherscanTransactionsResponse {
  status: string
  message: string
  result: EtherscanTransaction[]
}

export interface EtherscanTokenTransactionsResponse {
  status: string
  message: string
  result: EtherscanTokenTransaction[]
}

export interface WalletConfig {
  privateKey: string
  publicKey: string
  coinHash: string
  coinSymbol: string
  rpcUrl: string
  etherscanApiKey: string
}

export interface FormattedBalance {
  value: string
  symbol: string
  decimals: number
}

export interface GasEstimate {
  gasLimit: bigint
  gasPrice: bigint
  totalCost: bigint
  totalCostFormatted: string
}

export interface DepositFormData {
  amount: string
  gasLimit?: bigint
}

export interface WithdrawFormData {
  to: string
  amount: string
  gasLimit?: bigint
}

