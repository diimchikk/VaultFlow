'use client'

import { useState, useTransition } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import type { ProfitLossData, TimePeriod } from '@/lib/types'
import { AnimatedNumber } from './AnimatedNumber'
import { ProfitLossChart } from './ProfitLossChart'
import { getProfitLoss } from '@/app/actions/analytics'

interface ProfitLossCardProps {
  initialData: ProfitLossData
  initialPeriod: TimePeriod
}

const TIME_PERIODS: TimePeriod[] = ['1H', '6H', '1D', '1W', '1M', 'All']

export function ProfitLossCard({ initialData, initialPeriod }: ProfitLossCardProps) {
  const [period, setPeriod] = useState<TimePeriod>(initialPeriod)
  const [data, setData] = useState<ProfitLossData>(initialData)
  const [isPending, startTransition] = useTransition()

  const handlePeriodChange = async (newPeriod: TimePeriod) => {
    if (newPeriod === period) return
    
    setPeriod(newPeriod)
    
    startTransition(async () => {
      const result = await getProfitLoss(newPeriod)
      
      if (result.success && result.data) {
        setData(result.data)
      }
    })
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
            disabled={isPending}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-opacity ${
              period === p
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-text-secondary'
            } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
            whileHover={!isPending ? {
              scale: 1.1,
              y: -2,
            } : {}}
            whileTap={!isPending ? { scale: 0.95 } : {}}
            transition={{ type: 'spring', stiffness: 400, damping: 17 }}
          >
            {p}
          </motion.button>
        ))}
      </div>

      <div className="relative">
        {isPending && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-sm z-10 flex items-center justify-center rounded-xl">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full"
            />
          </div>
        )}
        
        <AnimatePresence mode="wait">
          <motion.div
            key={period}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <ProfitLossChart 
              data={data.chartData}
              isPositive={isPositive}
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}

