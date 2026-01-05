import { getWalletBalance } from '@/app/actions/wallet'
import type { WalletBalance } from '@/lib/types'
import { formatBalance } from '@/lib/utils'

interface WalletBalanceDataProps {
  children: (data: {
    balance: WalletBalance
    formattedBalance: string
    formattedToken: string
  }) => React.ReactNode
}

export async function WalletBalanceData({ children }: WalletBalanceDataProps) {
  try {
    const balance = await getWalletBalance()

    const formattedBalance = formatBalance(balance.total)
    const formattedToken = formatBalance(balance.token)

    return (
      <>
        {children({
          balance: {
            total: BigInt(balance.total),
            token: BigInt(balance.token),
            usdc: BigInt(balance.usdc),
            tokenSymbol: balance.tokenSymbol,
            lastUpdated: balance.lastUpdated,
          },
          formattedBalance,
          formattedToken,
        })}
      </>
    )
  } catch (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-600 text-sm">
          Failed to load wallet balance
        </p>
      </div>
    )
  }
}

