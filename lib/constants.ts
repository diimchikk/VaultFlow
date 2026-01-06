export const TIME_PERIODS = {
  '1H': 60 * 60 * 1000,
  '6H': 6 * 60 * 60 * 1000,
  '1D': 24 * 60 * 60 * 1000,
  '1W': 7 * 24 * 60 * 60 * 1000,
  '1M': 30 * 24 * 60 * 60 * 1000,
  'All': Number.MAX_SAFE_INTEGER,
} as const

export const CACHE_DURATION = {
  BALANCE: 60,
  TRANSACTIONS: 60,
  PROFIT_LOSS: 60,
  GAS_PRICE: 30,
} as const

export const ETHERSCAN_API = {
  BASE_URL: 'https://api.etherscan.io/v2/api',
  RATE_LIMIT: 5,
  TIMEOUT: 10000,
  CHAIN_ID: '1',
} as const

export const BLOCKCHAIN_CONFIG = {
  DECIMALS: 18,
  TOKEN_DECIMALS: 6,
  TOKEN_DIVISOR: 1000000,
  ETH_DIVISOR: 1000000000000000000,
  CONFIRMATIONS_REQUIRED: 2,
  MAX_GAS_PRICE: BigInt('100000000000'),
  DEFAULT_GAS_LIMIT: BigInt('21000'),
  TOKEN_TRANSFER_GAS_LIMIT: BigInt('100000'),
} as const

export const UI_CONFIG = {
  CHART_POINTS: 50,
  ANIMATION_DURATION: 800,
  TOAST_DURATION: 5000,
  NUMBER_FLOW_DURATION: 800,
} as const

export const TRANSACTION_STATUS = {
  SUCCESS: 'success',
  PENDING: 'pending',
  FAILED: 'failed',
} as const

export const ERROR_MESSAGES = {
  INSUFFICIENT_BALANCE: 'Insufficient balance for transaction',
  INVALID_ADDRESS: 'Invalid Ethereum address',
  INVALID_AMOUNT: 'Invalid amount specified',
  NETWORK_ERROR: 'Network error, please try again',
  TRANSACTION_FAILED: 'Transaction failed. Please check your balance and try again.',
  API_ERROR: 'API error occurred',
  MISSING_ENV: 'Required environment variables are missing',
  GAS_ESTIMATION_FAILED: 'Failed to estimate gas',
  RPC_CONNECTION_FAILED: 'Failed to connect to Ethereum network',
  CONTRACT_CALL_FAILED: 'Smart contract call failed',
  INSUFFICIENT_GAS: 'Insufficient ETH for gas fees',
  TRANSACTION_TIMEOUT: 'Transaction timed out',
  NETWORK_BUSY: 'Network is busy. Please wait a moment and try again.',
  TRANSACTION_PENDING: 'Transaction pending. Please wait for the previous transaction to complete.',
} as const

export const SUCCESS_MESSAGES = {
  TRANSACTION_SENT: 'Transaction sent successfully',
  TRANSACTION_CONFIRMED: 'Transaction confirmed',
  DEPOSIT_SUCCESS: 'Deposit completed successfully',
  WITHDRAW_SUCCESS: 'Withdrawal completed successfully',
} as const

export const WALLET_CONSTANTS = {
  MIN_BALANCE_WARNING: BigInt('10000000000000000'),
  MIN_TRANSACTION_AMOUNT: BigInt('1000000000000000'),
} as const

export const DATE_FORMATS = {
  CHART_TOOLTIP: 'MMM dd, yyyy HH:mm',
  TRANSACTION_LIST: 'MMM dd, yyyy',
  TIMESTAMP: 'yyyy-MM-dd HH:mm:ss',
} as const

