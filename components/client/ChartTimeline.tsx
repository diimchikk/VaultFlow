'use client'

import { motion } from 'framer-motion'
import type { TimePeriod } from '@/lib/types'

interface ChartTimelineProps {
  periods: TimePeriod[]
  activePeriod: TimePeriod
  onPeriodChange: (period: TimePeriod) => void
  disabled?: boolean
}

export function ChartTimeline({ 
  periods, 
  activePeriod, 
  onPeriodChange,
  disabled = false 
}: ChartTimelineProps) {
  return (
    <div className="flex gap-2">
      {periods.map((period) => (
        <motion.button
          key={period}
          onClick={() => onPeriodChange(period)}
          disabled={disabled}
          className={`px-3 py-1 rounded-lg text-sm font-medium transition-opacity ${
            activePeriod === period
              ? 'bg-primary text-white'
              : 'bg-gray-100 text-text-secondary'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
          whileHover={!disabled ? {
            scale: 1.1,
            y: -2,
          } : {}}
          whileTap={!disabled ? { scale: 0.95 } : {}}
          transition={{ type: 'spring', stiffness: 400, damping: 17 }}
        >
          {period}
        </motion.button>
      ))}
    </div>
  )
}

