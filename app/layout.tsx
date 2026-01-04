import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'VaultFlow - Crypto Wallet Dashboard',
  description: 'Manage your crypto portfolio with ease',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-background">
        {children}
      </body>
    </html>
  )
}

