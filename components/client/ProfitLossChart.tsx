'use client'

import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, Area } from 'recharts'
import { motion } from 'framer-motion'
import type { ChartPoint } from '@/lib/types'
import { ChartTooltip } from './ChartTooltip'

interface ProfitLossChartProps {
  data: ChartPoint[]
  isPositive: boolean
}

export function ProfitLossChart({ data, isPositive }: ProfitLossChartProps) {
  const color = isPositive ? '#10B981' : '#EF4444'

  console.log('[ProfitLossChart] Received data:', {
    pointsCount: data.length,
    firstPoint: data[0],
    lastPoint: data[data.length - 1],
    timestampTypes: data.map(p => typeof p.timestamp),
  })

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="h-64"
    >
      <ResponsiveContainer width="100%" height="100%">
        <LineChart 
          data={data} 
          margin={{ top: 5, right: 5, left: 5, bottom: 5 }}
        >
          <defs>
            <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.3} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>

          <XAxis 
            dataKey="timestamp"
            type="number"
            scale="time"
            domain={['dataMin', 'dataMax']}
            hide 
          />
          <YAxis 
            type="number"
            domain={['auto', 'auto']}
            hide 
          />

          <Tooltip 
            content={<ChartTooltip />}
            cursor={{ 
              stroke: color,
              strokeWidth: 2,
              strokeDasharray: '5 5'
            }}
          />

          <Area
            type="monotone"
            dataKey="value"
            stroke="none"
            fill="url(#colorGradient)"
            fillOpacity={0.3}
          />
          
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={3}
            dot={false}
            activeDot={{ 
              r: 6, 
              fill: color,
              strokeWidth: 2,
              stroke: '#fff'
            }}
          />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>
  )
}

