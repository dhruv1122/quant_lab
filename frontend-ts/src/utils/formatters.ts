// ── Number Formatters ──────────────────────────────────────────────────────────

export const formatCurrency = (value: number): string =>
  `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`

export const formatPercent = (value: number, showSign = true): string => {
  const sign = showSign && value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

export const formatRatio = (value: number): string =>
  value.toFixed(3)

export const formatVolume = (value: number): string => {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`
  return value.toString()
}

export const formatShortCurrency = (value: number): string => {
  if (value >= 1_000) return `₹${(value / 1_000).toFixed(0)}k`
  return `₹${value.toFixed(0)}`
}

// ── Date Formatters ────────────────────────────────────────────────────────────

export const formatDate = (dateStr: string): string => {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })
}

export const formatDateFull = (dateStr: string): string => {
  const d = new Date(dateStr)
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

// ── Metric Color Helpers ───────────────────────────────────────────────────────

export const returnColor = (value: number): string =>
  value >= 0 ? 'var(--accent)' : 'var(--red)'

export const sharpeColor = (value: number): string => {
  if (value >= 1.5) return 'var(--accent)'
  if (value >= 0.5) return 'var(--amber)'
  return 'var(--red)'
}

export const winRateColor = (value: number): string => {
  if (value >= 55) return 'var(--accent)'
  if (value >= 45) return 'var(--amber)'
  return 'var(--red)'
}

export const drawdownColor = (_value: number): string => 'var(--red)'

// ── Metric Formatter Map ───────────────────────────────────────────────────────

export interface MetricConfig {
  label: string
  format: (v: number) => string
  color: (v: number) => string
  key: string
}

export const METRIC_CONFIGS: MetricConfig[] = [
  { key: 'total_return',  label: 'Total Return',   format: (v) => formatPercent(v), color: returnColor },
  { key: 'annual_return', label: 'Annual Return',   format: (v) => formatPercent(v), color: returnColor },
  { key: 'sharpe_ratio',  label: 'Sharpe Ratio',    format: formatRatio,             color: sharpeColor },
  { key: 'max_drawdown',  label: 'Max Drawdown',    format: (v) => `${v.toFixed(2)}%`, color: drawdownColor },
  { key: 'win_rate',      label: 'Win Rate',         format: (v) => `${v.toFixed(1)}%`, color: winRateColor },
  { key: 'calmar_ratio',  label: 'Calmar Ratio',    format: formatRatio,             color: (v) => returnColor(v) },
  { key: 'volatility',    label: 'Volatility',       format: (v) => `${v.toFixed(2)}%`, color: () => 'var(--text)' },
  { key: 'n_trades',      label: 'No. of Trades',   format: (v) => v.toString(),    color: () => 'var(--text)' },
]
