import { useState } from 'react'
import { STRATEGY_META, LEARN_CONTENT } from '../../content/learnContent'
import { useApp } from '../../context/AppContext'
import { getSavedStrategies, deleteStrategy } from '../../utils/savedStrategies'
import type { StrategyId, BacktestResult, SavedStrategy } from '../../types'

function MoreInfoModal({ id, onClose }: { id: StrategyId; onClose: () => void }) {
  const { setPage } = useApp()
  const s = STRATEGY_META[id]
  const content = LEARN_CONTENT[id]

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, animation: 'fadein 0.15s ease' }}>
      <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg2)', border: '1px solid var(--border2)', borderRadius: 16, width: '100%', maxWidth: 520, overflow: 'hidden' }}>
        <div style={{ height: 3, background: s.accent }}/>
        <div style={{ padding: '24px 24px 20px', position: 'relative' }}>
          <button onClick={onClose} style={{ position: 'absolute', top: 18, right: 18, background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 7, width: 28, height: 28, cursor: 'pointer', color: 'var(--text2)', fontSize: 15, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
            <div style={{ width: 46, height: 46, borderRadius: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, background: `${s.accent}20`, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 700, letterSpacing: '-0.3px' }}>{s.name}</div>
              <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', marginTop: 3 }}>Used by: {s.firms.join(' · ')}</div>
            </div>
          </div>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, padding: '14px 16px', background: 'var(--bg3)', borderRadius: 10, marginBottom: 14, borderLeft: `3px solid ${s.accent}` }}>{content.overview}</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 10, marginBottom: 20, fontStyle: 'italic' }}>💡 {content.intuition}</div>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24 }}>
            {s.firms.map(f => (<span key={f} style={{ fontSize: 10, fontFamily: 'var(--mono)', background: `${s.accent}12`, border: `1px solid ${s.accent}30`, color: s.accent, padding: '3px 10px', borderRadius: 5 }}>{f}</span>))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={onClose} style={{ flex: 1, padding: '10px 0', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)' }}>Close</button>
            <button onClick={() => { setPage((id + '_learn') as StrategyId); onClose() }} style={{ flex: 1.2, padding: '10px 0', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${s.accent}40`, background: `${s.accent}10`, color: s.accent }}>📚 Learn</button>
            <button onClick={() => { setPage(id); onClose() }} style={{ flex: 1.2, padding: '10px 0', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${s.accent}40`, background: `${s.accent}10`, color: s.accent }}>⚙ Run Backtest</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function SavedStrategiesSection() {
  const { setPage } = useApp()
  const [strategies, setStrategies] = useState<SavedStrategy[]>(() => getSavedStrategies())

  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    deleteStrategy(id)
    setStrategies(getSavedStrategies())
  }

  if (strategies.length === 0) return null

  return (
    <div style={{ marginTop: 40 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
        <div>
          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.3px', marginBottom: 3 }}>Your Saved Strategies</div>
          <div style={{ fontSize: 12, color: 'var(--text2)' }}>Click any card to open its full page — test on different stocks, edit code, compare</div>
        </div>
        <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 6, padding: '3px 10px' }}>{strategies.length} saved</span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {strategies.map(s => {
          const ret = s.result?.total_return ?? 0
          const isUp = ret >= 0
          const accent = '#8b5cf6'

          return (
            <div key={s.id}
              onClick={() => setPage(`saved:${s.id}` as any)}
              style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 18, cursor: 'pointer', transition: 'all 0.18s', position: 'relative', overflow: 'hidden' }}
              onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.borderColor = 'rgba(139,92,246,0.35)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg3)' }}
              onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'none'; (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg2)' }}
            >
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: accent, opacity: 0.6 }}/>

              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 30, height: 30, borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, background: `${accent}15`, flexShrink: 0 }}>✦</div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{s.name}</div>
                    <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', marginTop: 1 }}>
                      {s.ticker} · {s.savedAt}
                      {s.strategyId && <span style={{ marginLeft: 6, color: accent }}>· modified {s.strategyId}</span>}
                    </div>
                  </div>
                </div>
                <button onClick={e => handleDelete(e, s.id)}
                  style={{ background: 'transparent', border: 'none', color: 'var(--text3)', cursor: 'pointer', fontSize: 14, padding: 0, flexShrink: 0 }}>✕</button>
              </div>

              <div style={{ fontSize: 11, color: 'var(--text2)', marginBottom: 12, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {s.description || 'Custom strategy'}
              </div>

              {/* Mini metrics */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6, marginBottom: 12 }}>
                {[
                  { label: 'Return', value: `${isUp ? '+' : ''}${ret.toFixed(1)}%`, color: isUp ? 'var(--accent)' : 'var(--red)' },
                  { label: 'Sharpe', value: s.result?.sharpe_ratio?.toFixed(2) ?? '—', color: 'var(--text)' },
                  { label: 'Max DD', value: `${s.result?.max_drawdown?.toFixed(1)}%`, color: 'var(--red)' },
                ].map(m => (
                  <div key={m.label} style={{ background: 'var(--bg3)', borderRadius: 6, padding: '6px 8px' }}>
                    <div style={{ fontSize: 9, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 2, textTransform: 'uppercase' }}>{m.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, fontFamily: 'var(--mono)', color: m.color }}>{m.value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', gap: 6 }}>
                <div style={{ flex: 1, padding: '6px 0', borderRadius: 6, fontSize: 11, fontWeight: 600, textAlign: 'center', border: `1px solid ${accent}33`, background: `${accent}08`, color: accent }}>
                  Open Full Page →
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function HomeGrid() {
  const { setPage } = useApp()
  const [modal, setModal] = useState<StrategyId | null>(null)

  return (
    <div className="page-enter">
      <div style={{ marginBottom: 26 }}>
        <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.5px', marginBottom: 4 }}>Strategy Dashboard</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>Select a strategy to run a backtest, or click More Info for an overview.</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: 14 }}>
        {(Object.entries(STRATEGY_META) as [StrategyId, typeof STRATEGY_META[StrategyId]][]).map(([id, s]) => (
          <div key={id}
            style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 22, transition: 'all 0.18s', position: 'relative', overflow: 'hidden' }}
            onMouseEnter={e => { (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)'; (e.currentTarget as HTMLElement).style.background = 'var(--bg3)' }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.transform = 'none'; (e.currentTarget as HTMLElement).style.background = 'var(--bg2)' }}
          >
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: s.accent, opacity: 0.65 }}/>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
              <div style={{ width: 38, height: 38, borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, background: `${s.accent}18` }}>{s.icon}</div>
              <div style={{ display: 'flex', gap: 3 }}>{Array.from({ length: 5 }, (_, i) => (<div key={i} style={{ width: 9, height: 9, borderRadius: '50%', background: i < s.complexity ? s.accent : 'var(--border2)' }}/>))}</div>
            </div>
            <div style={{ fontSize: 15, fontWeight: 600, letterSpacing: '-0.2px', marginBottom: 6 }}>{s.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.55, marginBottom: 14 }}>{s.desc}</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 16 }}>
              {s.firms.map(f => (<span key={f} style={{ fontSize: 10, fontFamily: 'var(--mono)', background: 'var(--bg4)', border: '1px solid var(--border)', color: 'var(--text3)', padding: '2px 8px', borderRadius: 4 }}>{f}</span>))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setModal(id)}
                style={{ flex: 1, padding: 8, borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)' }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)' }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'var(--border2)'; (e.currentTarget as HTMLElement).style.color = 'var(--text2)' }}>
                More Info
              </button>
              <button onClick={() => setPage(id)}
                style={{ flex: 1, padding: 8, borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${s.accent}44`, background: `${s.accent}18`, color: s.accent }}
                onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = `${s.accent}28` }}
                onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = `${s.accent}18` }}>
                Run Backtest →
              </button>
            </div>
          </div>
        ))}
      </div>

      <SavedStrategiesSection/>
      {modal && <MoreInfoModal id={modal} onClose={() => setModal(null)}/>}
    </div>
  )
}
