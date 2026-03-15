import { LEARN_CONTENT, STRATEGY_META } from '../../content/learnContent'
import type { StrategyId } from '../../types'

export default function LearnTab({ strategyId }: { strategyId: StrategyId }) {
  const content = LEARN_CONTENT[strategyId]
  const meta = STRATEGY_META[strategyId]
  const accent = meta.accent

  const SectionTitle = ({ title }: { title: string }) => (
    <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>{title}</div>
  )

  return (
    <div className="page-enter" style={{ maxWidth: 800 }}>
      {/* Overview */}
      <div style={{ marginBottom: 24 }}>
        <SectionTitle title="Overview"/>
        <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.8, padding: 16, background: 'var(--bg3)', borderRadius: 10, borderLeft: `3px solid ${accent}`, marginBottom: 12 }}>{content.overview}</div>
        <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 10, fontStyle: 'italic' }}>💡 {content.intuition}</div>
      </div>

      {/* Math */}
      <div style={{ marginBottom: 24 }}>
        <SectionTitle title="The Math Behind It"/>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {content.math.map((m, i) => (
            <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: accent, marginBottom: 6 }}>{m.label}</div>
              <div style={{ fontSize: 13, color: 'var(--text)', fontFamily: 'var(--mono)', background: 'var(--bg4)', padding: '8px 12px', borderRadius: 6, marginBottom: 8 }}>{m.formula}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{m.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Signals */}
      <div style={{ marginBottom: 24 }}>
        <SectionTitle title="Trading Signals"/>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
          {content.signals.map((s, i) => (
            <div key={i} style={{ background: 'var(--bg3)', border: `1px solid ${accent}22`, borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: accent, marginBottom: 6 }}>CONDITION</div>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>{s.condition}</div>
              <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 4 }}>ACTION</div>
              <div style={{ fontSize: 13, color: accent, fontWeight: 600, marginBottom: 8 }}>{s.action}</div>
              <div style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.5 }}>{s.reason}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Risks */}
      <div style={{ marginBottom: 24 }}>
        <SectionTitle title="Key Risks & When It Fails"/>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {content.risks.map((r, i) => (
            <div key={i} style={{ background: 'var(--bg3)', border: '1px solid rgba(255,68,68,0.15)', borderRadius: 10, padding: 14, borderLeft: '3px solid var(--red)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--red)', marginBottom: 6 }}>⚠ {r.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{r.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Examples */}
      <div style={{ marginBottom: 24 }}>
        <SectionTitle title="Famous Historical Examples"/>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 10 }}>
          {content.examples.map((e, i) => (
            <div key={i} style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: 10, padding: 14 }}>
              <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>📖 {e.title}</div>
              <div style={{ fontSize: 12, color: 'var(--text2)', lineHeight: 1.6 }}>{e.desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Firms + Papers */}
      <div style={{ marginBottom: 24 }}>
        <SectionTitle title="Who Uses This"/>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {content.firms.map(f => (
            <span key={f} style={{ fontSize: 12, fontFamily: 'var(--mono)', background: `${accent}12`, border: `1px solid ${accent}30`, color: accent, padding: '4px 10px', borderRadius: 6 }}>{f}</span>
          ))}
        </div>
        <div style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', padding: '8px 12px', background: 'var(--bg3)', borderRadius: 6 }}>📄 {content.papers[0]}</div>
      </div>
    </div>
  )
}
