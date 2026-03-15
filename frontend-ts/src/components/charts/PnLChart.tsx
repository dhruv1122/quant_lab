import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts'
import { formatShortCurrency } from '../../utils/formatters'

interface PnLChartProps {
  portfolioValues: number[]
  benchmark?: number[]
  initialCapital: number
  accent?: string
  height?: number
}

export default function PnLChart({ portfolioValues, benchmark, initialCapital, accent = '#00ff88', height = 280 }: PnLChartProps) {
  const data = portfolioValues.map((v, i) => ({
    i,
    portfolio: Math.round(v),
    ...(benchmark?.[i] !== undefined ? { benchmark: Math.round(benchmark[i]) } : {}),
  }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="i" tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} tickLine={false} />
        <YAxis tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} tickLine={false} tickFormatter={formatShortCurrency} />
        <Tooltip
          contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 12, fontFamily: 'var(--mono)' }}
          formatter={(v: number) => [formatShortCurrency(v), '']}
        />
        <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'var(--mono)' }} />
        <ReferenceLine y={initialCapital} stroke="var(--border2)" strokeDasharray="4 4" />
        <Line type="monotone" dataKey="portfolio" stroke={accent} strokeWidth={2} dot={false} name="Strategy" />
        {benchmark && (
          <Line type="monotone" dataKey="benchmark" stroke="var(--text3)" strokeWidth={1.5} dot={false} name="Buy & Hold" strokeDasharray="4 4" />
        )}
      </LineChart>
    </ResponsiveContainer>
  )
}
