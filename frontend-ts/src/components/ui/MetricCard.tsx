interface MetricCardProps {
  label: string
  value: string | number
  color?: string
  subtitle?: string
}

export default function MetricCard({ label, value, color = 'var(--text)', subtitle }: MetricCardProps) {
  return (
    <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 8, padding: 14 }}>
      <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{label}</div>
      <div style={{ fontSize: 18, fontWeight: 700, fontFamily: 'var(--mono)', color }}>{value}</div>
      {subtitle && <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 3, fontFamily: 'var(--mono)' }}>{subtitle}</div>}
    </div>
  )
}
