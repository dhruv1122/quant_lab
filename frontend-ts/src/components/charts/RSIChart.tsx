import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

interface RSIChartProps {
  rsi: number[]
  oversold?: number
  overbought?: number
  height?: number
}

export default function RSIChart({ rsi, oversold = 30, overbought = 70, height = 160 }: RSIChartProps) {
  const data = rsi.map((r, i) => ({ i, rsi: +r.toFixed(2) }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="i" tick={{ fill: 'var(--text3)', fontSize: 10 }} tickLine={false} />
        <YAxis domain={[0, 100]} tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} tickLine={false} />
        <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 12 }} />
        <ReferenceLine y={overbought} stroke="var(--red)" strokeDasharray="3 3" label={{ value: `${overbought}`, fill: 'var(--red)', fontSize: 10 }} />
        <ReferenceLine y={oversold} stroke="var(--accent)" strokeDasharray="3 3" label={{ value: `${oversold}`, fill: 'var(--accent)', fontSize: 10 }} />
        <ReferenceLine y={50} stroke="var(--border2)" />
        <Line type="monotone" dataKey="rsi" stroke="var(--amber)" strokeWidth={1.5} dot={false} name="RSI" />
      </LineChart>
    </ResponsiveContainer>
  )
}
