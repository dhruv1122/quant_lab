import { useState } from 'react'
import { STRATEGY_META } from '../../content/learnContent'
import LearnTab from './LearnTab'
import BacktestTab from './BacktestTab'
import type { StrategyId } from '../../types'

type Tab = 'learn' | 'backtest'

interface StrategyPageProps {
  strategyId: StrategyId
  initialTab?: Tab
}

export default function StrategyPage({ strategyId, initialTab = 'backtest' }: StrategyPageProps) {
  const [tab, setTab] = useState<Tab>(initialTab)
  const meta = STRATEGY_META[strategyId]

  return (
    <div className="page-enter">
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 22, background: `${meta.accent}18`,
          }}>
            {meta.icon}
          </div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.5px' }}>{meta.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 2 }}>{meta.firms.join(' · ')}</div>
          </div>
        </div>

        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: 6, background: 'var(--bg3)', padding: 4, borderRadius: 10, border: '1px solid var(--border)' }}>
          {(['backtest', 'learn'] as Tab[]).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              style={{
                padding: '7px 18px', borderRadius: 7,
                fontSize: 13, fontWeight: 600,
                cursor: 'pointer', fontFamily: 'var(--font)',
                transition: 'all 0.15s',
                border: tab === t ? `1px solid ${meta.accent}44` : '1px solid transparent',
                background: tab === t ? `${meta.accent}15` : 'transparent',
                color: tab === t ? meta.accent : 'var(--text3)',
              }}
            >
              {t === 'learn' ? '📚 Learn' : '⚙ Backtest'}
            </button>
          ))}
        </div>
      </div>

      {tab === 'backtest' && <BacktestTab strategyId={strategyId}/>}
      {tab === 'learn'    && <LearnTab strategyId={strategyId}/>}
    </div>
  )
}
