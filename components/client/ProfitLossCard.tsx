'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import type { ProfitLossData, TimePeriod } from '@/lib/types'
import { AnimatedNumber } from './AnimatedNumber'

interface ProfitLossCardProps {
  initialData: ProfitLossData
  initialPeriod: TimePeriod
}

const TIME_PERIODS: TimePeriod[] = ['1H', '6H', '1D', '1W', '1M', 'All']

export function ProfitLossCard({ initialData, initialPeriod }: ProfitLossCardProps) {
  const [period, setPeriod] = useState<TimePeriod>(initialPeriod)
  const [data, setData] = useState<ProfitLossData>(initialData)

  const handlePeriodChange = (newPeriod: TimePeriod) => {
    if (newPeriod === period) return
    
    console.log('Period changed:', newPeriod)
    setPeriod(newPeriod)
  }

  const isPositive = data.change > 0

  return (
    <div className="bg-white rounded-2xl shadow-card p-8">
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-bold text-text-primary">Profit/Loss</h2>
          <span className="text-sm text-text-secondary">📊</span>
        </div>
      </div>

      <div className="mb-6">
        <h3
          className="text-5xl font-bold mb-2"
          style={{ color: isPositive ? '#10B981' : '#EF4444' }}
        >
          <AnimatedNumber
            value={data.change}
            format="currency"
            prefix={isPositive ? '+' : ''}
            className="inline-block"
          />
        </h3>
        <p className="text-text-secondary text-sm">
          Past Day •{' '}
          <AnimatedNumber
            value={data.changePercent}
            format="percent"
            suffix="%"
            className="inline-block"
          />
        </p>
      </div>

      <div className="flex gap-2 mb-6">
        {TIME_PERIODS.map((p) => (
          <motion.button
            key={p}
            onClick={() => handlePeriodChange(p)}
            className={`px-3 py-1 rounded-lg text-sm font-medium ${
              period === p
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-text-secondary'
            }`}
            whileHover={{
              scale: 1.1,
              y: -2,
            }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          >
            {p}
          </motion.button>
        ))}
      </div>

      <div className="h-64 bg-gray-50 rounded-xl flex items-center justify-center">
        <div className="text-center">
          <p className="text-text-secondary mb-2">Chart placeholder</p>
          <p className="text-xs text-text-secondary">
            {data.chartData.length} data points ready
          </p>
        </div>
      </div>
    </div>
  )
}

