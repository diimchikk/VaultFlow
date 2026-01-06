'use client'

import { useState, useEffect } from 'react'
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
  const [isMounted, setIsMounted] = useState(false)
  
  useEffect(() => {
    setIsMounted(true)
  }, [])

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

  const formattedValue = new Intl.NumberFormat('en-US', formatOptions).format(numValue)

  if (!isMounted) {
    return (
      <span className={className}>
        {prefix}
        {formattedValue}
        {suffix}
      </span>
    )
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

