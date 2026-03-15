import { useState, useCallback } from 'react'
import Editor from '@monaco-editor/react'
import { api } from '../../api/client'
import type { BacktestResult, StrategyId } from '../../types'
import type { CustomCodeParams } from '../../api/client'

interface SavedStrategy {
  id: string
  name: string
  code: string
  ticker: string
  result: BacktestResult
  savedAt: string
  strategyId?: StrategyId
}

interface CodePanelProps {
  strategyId: StrategyId
  defaultCode: string
  ticker: string
  periodDays: number
  initialCapital: number
  accent: string
  onResultUpdate?: (result: BacktestResult, code: string) => void
}

export default function CodePanel({
  strategyId, defaultCode, ticker, periodDays,
  initialCapital, accent, onResultUpdate,
}: CodePanelProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [code, setCode] = useState(defaultCode)
  const [explanation, setExplanation] = useState<string | null>(null)
  const [explaining, setExplaining] = useState(false)
  const [running, setRunning] = useState(false)
  const [runResult, setRunResult] = useState<BacktestResult | null>(null)
  const [runError, setRunError] = useState<string | null>(null)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [hasChanges, setHasChanges] = useState(false)

  const handleCodeChange = useCallback((val: string | undefined) => {
    const newCode = val ?? ''
    setCode(newCode)
    setHasChanges(newCode !== defaultCode)
    setRunResult(null)
    setRunError(null)
  }, [defaultCode])

  const handleExplain = async () => {
    setExplaining(true)
    setExplanation(null)
    try {
      const res = await api.explainCode(code)
      setExplanation(res.explanation)
    } catch (e) {
      setExplanation('Could not explain — make sure backend is running and ANTHROPIC_API_KEY is set.')
    } finally {
      setExplaining(false)
    }
  }

  const handleRun = async () => {
    setRunning(true)
    setRunError(null)
    setRunResult(null)
    try {
      const params: CustomCodeParams = {
        code,
        ticker,
        periodDays,
        initialCapital,
        strategyName: `Custom ${strategyId}`,
      }
      const result = await api.backtestCustom(params)
      setRunResult(result)
      onResultUpdate?.(result, code)
      if (hasChanges) setShowSaveModal(true)
    } catch (e) {
      setRunError(e instanceof Error ? e.message : 'Run failed')
    } finally {
      setRunning(false)
    }
  }

  const handleReset = () => {
    setCode(defaultCode)
    setHasChanges(false)
    setRunResult(null)
    setRunError(null)
  }

  const handleSave = (permanent: boolean) => {
    if (!runResult) return
    const saved: SavedStrategy[] = JSON.parse(localStorage.getItem('quantlab_saved_strategies') || '[]')
    const newEntry: SavedStrategy = {
      id: Date.now().toString(),
      name: saveName || `Modified ${strategyId} Strategy`,
      code,
      ticker,
      result: runResult,
      savedAt: new Date().toLocaleDateString('en-IN'),
      strategyId,
    }
    saved.unshift(newEntry)
    localStorage.setItem('quantlab_saved_strategies', JSON.stringify(saved))
    if (permanent) {
      localStorage.setItem(`quantlab_code_${strategyId}`, code)
    }
    setSaveSuccess(true)
    setShowSaveModal(false)
    setTimeout(() => setSaveSuccess(false), 3000)
  }

  return (
    <div style={{ marginTop: 16 }}>
      {/* Toggle button */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <button
          onClick={() => setIsOpen(v => !v)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 600,
            cursor: 'pointer', fontFamily: 'var(--font)',
            border: `1px solid ${isOpen ? accent + '55' : 'var(--border2)'}`,
            background: isOpen ? `${accent}10` : 'transparent',
            color: isOpen ? accent : 'var(--text2)',
            transition: 'all 0.15s',
          }}
        >
          <span style={{ fontFamily: 'var(--mono)', fontSize: 13 }}>{isOpen ? '▼' : '▶'}</span>
          {isOpen ? 'Hide Code' : 'View / Edit Code'}
          {hasChanges && (
            <span style={{ fontSize: 10, background: accent, color: '#000', borderRadius: 4, padding: '1px 6px', fontWeight: 700 }}>
              MODIFIED
            </span>
          )}
        </button>
        {saveSuccess && (
          <span style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--mono)', animation: 'fadein 0.2s ease' }}>
            ✓ Saved to Home
          </span>
        )}
      </div>

      {/* Code panel */}
      {isOpen && (
        <div style={{ marginTop: 12, background: 'var(--bg2)', border: `1px solid ${accent}25`, borderRadius: 12, overflow: 'hidden', animation: 'fadein 0.2s ease' }}>

          {/* Panel header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderBottom: '1px solid var(--border)', background: 'var(--bg3)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '1px' }}>
                strategy_logic.py
              </span>
              {hasChanges && (
                <span style={{ fontSize: 10, color: accent, fontFamily: 'var(--mono)' }}>● unsaved changes</span>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              {hasChanges && (
                <button onClick={handleReset}
                  style={{ padding: '5px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text3)' }}>
                  ↺ Reset
                </button>
              )}
              <button onClick={handleExplain} disabled={explaining}
                style={{ padding: '5px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(139,92,246,0.3)', background: 'rgba(139,92,246,0.08)', color: 'var(--purple)', opacity: explaining ? 0.6 : 1 }}>
                {explaining ? '⟳ Explaining...' : '✦ Explain in English'}
              </button>
              <button onClick={handleRun} disabled={running}
                style={{ padding: '5px 14px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}15`, color: accent, opacity: running ? 0.6 : 1 }}>
                {running ? '⟳ Running...' : '▶ Run with Changes'}
              </button>
            </div>
          </div>

          {/* Claude explanation */}
          {explanation && (
            <div style={{ padding: '12px 16px', background: 'rgba(139,92,246,0.06)', borderBottom: '1px solid rgba(139,92,246,0.15)' }}>
              <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--purple)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '1px' }}>✦ Claude's Explanation</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>{explanation}</div>
            </div>
          )}

          {/* Monaco Editor */}
          <Editor
            height="380px"
            language="python"
            value={code}
            onChange={handleCodeChange}
            theme="vs-dark"
            options={{
              fontSize: 13,
              fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
              fontLigatures: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              lineNumbers: 'on',
              renderLineHighlight: 'line',
              padding: { top: 12, bottom: 12 },
              tabSize: 4,
              wordWrap: 'on',
              scrollbar: { verticalScrollbarSize: 4 },
            }}
          />

          {/* Run result summary */}
          {runError && (
            <div style={{ padding: '12px 16px', background: 'rgba(255,68,68,0.08)', borderTop: '1px solid rgba(255,68,68,0.2)' }}>
              <div style={{ fontSize: 12, color: 'var(--red)', fontFamily: 'var(--mono)' }}>⚠ {runError}</div>
            </div>
          )}

          {runResult && !running && (
            <div style={{ padding: '12px 16px', background: 'rgba(0,255,136,0.04)', borderTop: `1px solid ${accent}20`, display: 'flex', gap: 20, alignItems: 'center' }}>
              <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)' }}>RESULT WITH CHANGES:</span>
              {[
                { label: 'Return', value: `${runResult.total_return >= 0 ? '+' : ''}${runResult.total_return?.toFixed(2)}%`, color: runResult.total_return >= 0 ? 'var(--accent)' : 'var(--red)' },
                { label: 'Sharpe', value: runResult.sharpe_ratio?.toFixed(3), color: 'var(--text)' },
                { label: 'Drawdown', value: `${runResult.max_drawdown?.toFixed(2)}%`, color: 'var(--red)' },
                { label: 'Trades', value: runResult.n_trades, color: 'var(--text)' },
              ].map(m => (
                <div key={m.label} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                  <span style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)' }}>{m.label}:</span>
                  <span style={{ fontSize: 12, fontFamily: 'var(--mono)', fontWeight: 700, color: m.color }}>{m.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Save modal */}
      {showSaveModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: 'var(--bg2)', border: `1px solid ${accent}33`, borderRadius: 14, padding: 28, width: '100%', maxWidth: 420 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Save Modified Strategy?</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 20, lineHeight: 1.6 }}>
              Your changes improved the strategy. Do you want to make this code permanent for this strategy or save it separately?
            </div>

            <input
              type="text"
              placeholder="Strategy name (optional)..."
              value={saveName}
              onChange={e => setSaveName(e.target.value)}
              style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, outline: 'none', marginBottom: 16 }}
            />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button onClick={() => handleSave(true)}
                style={{ width: '100%', padding: '11px 0', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}15`, color: accent }}>
                ✓ Make Permanent — use this code every time I run this strategy
              </button>
              <button onClick={() => handleSave(false)}
                style={{ width: '100%', padding: '11px 0', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)' }}>
                💾 Save Separately — keep on Home page only
              </button>
              <button onClick={() => setShowSaveModal(false)}
                style={{ width: '100%', padding: '9px 0', borderRadius: 9, fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font)', border: 'none', background: 'transparent', color: 'var(--text3)' }}>
                Discard changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
