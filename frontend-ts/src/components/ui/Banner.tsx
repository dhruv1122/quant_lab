import type { DataSource } from '../../types'

interface BannerProps { source: DataSource }

const CONFIG = {
  live: {
    color: 'var(--accent)',
    bg: 'rgba(0,255,136,0.05)',
    border: 'rgba(0,255,136,0.2)',
    label: '🟢 LIVE DATA',
    msg: 'Source: NSE India via yfinance · Prices may be delayed · Not financial advice',
    pulse: true,
  },
  synthetic: {
    color: 'var(--amber)',
    bg: 'rgba(245,158,11,0.05)',
    border: 'rgba(245,158,11,0.2)',
    label: '🟡 SYNTHETIC DATA',
    msg: 'yfinance unavailable · Using GBM synthetic simulation · Results are simulated, not real market data',
    pulse: false,
  },
  loading: {
    color: 'var(--blue)',
    bg: 'rgba(59,130,246,0.05)',
    border: 'rgba(59,130,246,0.2)',
    label: '⟳ LOADING',
    msg: 'Fetching NSE data...',
    pulse: true,
  },
}

export default function Banner({ source }: BannerProps) {
  const c = CONFIG[source] ?? CONFIG.synthetic
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 14px', borderRadius: 9, fontSize: 12, fontFamily: 'var(--mono)', marginBottom: 22, border: `1px solid ${c.border}`, background: c.bg, color: c.color }}>
      <div style={{ width: 7, height: 7, borderRadius: '50%', background: c.color, flexShrink: 0, animation: c.pulse ? 'pulse 2s infinite' : 'none' }}/>
      <span style={{ fontWeight: 700, letterSpacing: '0.5px' }}>{c.label}</span>
      <span style={{ opacity: 0.3, margin: '0 4px' }}>|</span>
      <span style={{ opacity: 0.75 }}>{c.msg}</span>
    </div>
  )
}
