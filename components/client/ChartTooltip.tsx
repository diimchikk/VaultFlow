'use client'

import { motion, AnimatePresence } from 'framer-motion'
import { AnimatedNumber } from './AnimatedNumber'

interface ChartTooltipProps {
  active?: boolean
  payload?: Array<{
    value: number
    payload: {
      date: string
      value: number
    }
  }>
}

export function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null
  }

  const data = payload[0].payload

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -10, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="bg-white px-4 py-3 rounded-xl shadow-2xl border border-gray-200"
      >
        <p className="text-xs text-gray-600 mb-1">{data.date}</p>
        <div className="text-lg font-bold text-text-primary">
          <AnimatedNumber
            value={data.value}
            format="currency"
            className="inline-block"
          />
        </div>
      </motion.div>
    </AnimatePresence>
  )
}

