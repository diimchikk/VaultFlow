'use client'

import NumberFlow from '@number-flow/react'

interface AnimatedNumberProps {
  value: number | string
  format?: 'currency' | 'percent' | 'decimal'
  currency?: string
  prefix?: string
  suffix?: string
  className?: string
  decimals?: number
}

export function AnimatedNumber({
  value,
  format = 'decimal',
  currency = 'USD',
  prefix = '',
  suffix = '',
  className = '',
  decimals,
}: AnimatedNumberProps) {
  const numValue = typeof value === 'string' ? parseFloat(value) : value

  let formatOptions: Intl.NumberFormatOptions = {}

  if (format === 'currency') {
    formatOptions = {
      style: 'currency',
      currency,
      minimumFractionDigits: decimals ?? 2,
      maximumFractionDigits: decimals ?? 2,
    }
  } else if (format === 'percent') {
    formatOptions = {
      style: 'decimal',
      minimumFractionDigits: decimals ?? 2,
      maximumFractionDigits: decimals ?? 2,
    }
  } else {
    formatOptions = {
      minimumFractionDigits: decimals ?? 2,
      maximumFractionDigits: decimals ?? 4,
    }
  }

  return (
    <span className={className}>
      {prefix}
      <NumberFlow
        value={numValue}
        format={formatOptions as any}
        transformTiming={{ duration: 800, easing: 'ease-out' }}
      />
      {suffix}
    </span>
  )
}

