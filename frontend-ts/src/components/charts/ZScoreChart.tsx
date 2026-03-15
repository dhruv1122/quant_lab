import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts'

interface ZScoreChartProps {
  zscore: number[]
  zEntry?: number
  zExit?: number
  height?: number
}

export default function ZScoreChart({ zscore, zEntry = 2, zExit = 0.5, height = 180 }: ZScoreChartProps) {
  const data = zscore.map((z, i) => ({ i, zscore: +z.toFixed(3) }))

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
        <XAxis dataKey="i" tick={{ fill: 'var(--text3)', fontSize: 10 }} tickLine={false} />
        <YAxis tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} tickLine={false} />
        <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 12 }} />
        <ReferenceLine y={zEntry} stroke="var(--red)" strokeDasharray="3 3" label={{ value: `+${zEntry}σ`, fill: 'var(--red)', fontSize: 10 }} />
        <ReferenceLine y={-zEntry} stroke="var(--accent)" strokeDasharray="3 3" label={{ value: `-${zEntry}σ`, fill: 'var(--accent)', fontSize: 10 }} />
        <ReferenceLine y={0} stroke="var(--border2)" />
        <Line type="monotone" dataKey="zscore" stroke="var(--amber)" strokeWidth={1.5} dot={false} name="Z-Score" />
      </LineChart>
    </ResponsiveContainer>
  )
}
