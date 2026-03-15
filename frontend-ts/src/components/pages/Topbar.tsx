import { useApp } from '../../context/AppContext'
import { STRATEGY_META } from '../../content/learnContent'
import type { StrategyId } from '../../types'

export default function Topbar() {
  const { page } = useApp()

  const crumb = page === 'home' ? 'Home'
    : page === 'compare' ? 'Compare'
    : page === 'ailab' ? 'AI Strategy Lab'
    : STRATEGY_META[page as StrategyId]?.name ?? page

  return (
    <header style={{
      height: 52,
      background: 'var(--bg2)',
      borderBottom: '1px solid var(--border)',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      gap: 16,
      flexShrink: 0,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
        <span style={{ color: 'var(--text3)' }}>QuantLab</span>
        <span style={{ color: 'var(--text3)' }}>›</span>
        <span style={{ color: 'var(--text)', fontWeight: 500 }}>{crumb}</span>
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          background: 'var(--bg3)', border: '1px solid var(--border2)',
          borderRadius: 20, padding: '4px 12px',
          fontSize: 11, fontFamily: 'var(--mono)',
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', animation: 'pulse 2s infinite' }}/>
          <span style={{ color: 'var(--text2)' }}>NSE</span>
          <span style={{ color: 'var(--accent)' }}>LIVE</span>
        </div>
      </div>
    </header>
  )
}
