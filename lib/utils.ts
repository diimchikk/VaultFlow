export function formatAddress(address: string, chars = 4): string {
  if (!address) return ''
  if (address.length <= chars * 2 + 2) return address
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`
}

export function formatBalance(balance: bigint | string, decimals = 18): string {
  const balanceBigInt = typeof balance === 'string' ? BigInt(balance) : balance
  const divisor = BigInt(10 ** decimals)
  const wholePart = balanceBigInt / divisor
  const fractionalPart = balanceBigInt % divisor
  const fractionalString = fractionalPart.toString().padStart(decimals, '0')
  const trimmedFractional = fractionalString.slice(0, 4).replace(/0+$/, '')
  
  if (trimmedFractional) {
    return `${wholePart}.${trimmedFractional}`
  }
  return wholePart.toString()
}

export function formatCurrency(value: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value)
}

export function formatPercent(value: number): string {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp * 1000)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatChartDate(timestamp: number, period: string): string {
  const date = new Date(timestamp)
  
  switch (period) {
    case '1H':
    case '6H':
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    case '1D':
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      })
    case '1W':
    case '1M':
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })
    case 'All':
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    default:
      return date.toLocaleDateString('en-US')
  }
}

export function parseEther(value: string): bigint {
  try {
    const [whole = '0', fraction = '0'] = value.split('.')
    const paddedFraction = fraction.padEnd(18, '0').slice(0, 18)
    return BigInt(whole) * BigInt(10 ** 18) + BigInt(paddedFraction)
  } catch {
    return BigInt(0)
  }
}

export function parseTokenAmount(value: string, decimals: number): bigint {
  try {
    const [whole = '0', fraction = '0'] = value.split('.')
    const paddedFraction = fraction.padEnd(decimals, '0').slice(0, decimals)
    return BigInt(whole) * BigInt(10 ** decimals) + BigInt(paddedFraction)
  } catch {
    return BigInt(0)
  }
}

export function isValidAddress(address: string): boolean {
  return /^0x[a-fA-F0-9]{40}$/.test(address)
}

export function isValidAmount(amount: string): boolean {
  if (!amount || amount === '0') return false
  const regex = /^\d+\.?\d*$/
  return regex.test(amount) && parseFloat(amount) > 0
}

export function calculatePercentChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}

export function debounce<T extends (...args: unknown[]) => unknown>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export function throttle<T extends (...args: unknown[]) => unknown>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export function truncateHash(hash: string, startChars = 6, endChars = 4): string {
  if (!hash) return ''
  if (hash.length <= startChars + endChars) return hash
  return `${hash.slice(0, startChars)}...${hash.slice(-endChars)}`
}

export function getTimePeriodLabel(period: string): string {
  const labels: Record<string, string> = {
    '1H': 'Last Hour',
    '6H': 'Last 6 Hours',
    '1D': 'Last 24 Hours',
    '1W': 'Last Week',
    '1M': 'Last Month',
    'All': 'All Time',
  }
  return labels[period] || period
}

export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

export function retry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 1000
): Promise<T> {
  return fn().catch(async (error) => {
    if (retries === 0) throw error
    await sleep(delay)
    return retry(fn, retries - 1, delay * 2)
  })
}

export function formatTokenValue(value: bigint, decimals = 6): number {
  return Number(value) / (10 ** decimals)
}

