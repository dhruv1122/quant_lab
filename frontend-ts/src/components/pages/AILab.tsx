import { useState, useEffect, useCallback } from 'react'
import { useAIStrategy } from '../../hooks/useBacktest'
import { api } from '../../api/client'
import type { CustomCodeParams } from '../../api/client'
import Banner from '../ui/Banner'
import Panel from '../ui/Panel'
import MetricCard from '../ui/MetricCard'
import NumberInput from '../ui/NumberInput'
import PnLChart from '../charts/PnLChart'
import { formatPercent, formatCurrency } from '../../utils/formatters'
import Editor from '@monaco-editor/react'
import type { AIStrategyParams, BacktestResult } from '../../types'

const STOCKS = ["RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK","SBIN","WIPRO","ONGC","ITC","MARUTI"]
const EXAMPLES = [
  "Buy when price drops more than 3% in a single day and RSI is below 35, sell when it recovers 2%",
  "Buy when the stock closes above its 50-day high, sell when it closes below its 20-day low",
  "Buy when today's volume is 2x the 20-day average and price is up, sell after 5 days",
]

const PERIOD_SUGGESTIONS = [
  { label: '3M', value: 90 },
  { label: '6M', value: 180 },
  { label: '1Y', value: 365 },
  { label: '2Y', value: 730 },
]

const CAPITAL_SUGGESTIONS = [
  { label: '₹10K', value: 10000 },
  { label: '₹50K', value: 50000 },
  { label: '₹1L', value: 100000 },
  { label: '₹5L', value: 500000 },
]

interface SavedStrategy {
  id: string
  name: string
  code: string
  ticker: string
  result: BacktestResult
  savedAt: string
}

export default function AILab() {
  const { result: generatedResult, loading: generating, error: genError, run } = useAIStrategy()

  // Input state
  const [desc, setDesc] = useState('')
  const [ticker, setTicker] = useState('RELIANCE')
  const [days, setDays] = useState(365)
  const [capital, setCapital] = useState(100_000)

  // Result state
  const [activeResult, setActiveResult] = useState<BacktestResult | null>(null)
  const [showInput, setShowInput] = useState(true)
  const [explanation, setExplanation] = useState<string | null>(null)
  const [explaining, setExplaining] = useState(false)
  const [editedCode, setEditedCode] = useState<string>('')
  const [showCode, setShowCode] = useState(false)
  const [rerunning, setRerunning] = useState(false)
  const [rerunError, setRerunError] = useState<string | null>(null)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [saved, setSaved] = useState(false)
  const [hasCodeChanges, setHasCodeChanges] = useState(false)

  // When generation completes — hide input, show results, auto-explain
  useEffect(() => {
    if (generatedResult) {
      setActiveResult(generatedResult)
      setEditedCode(generatedResult.generated_code ?? '')
      setShowInput(false)
      setHasCodeChanges(false)
      // Auto-explain the generated code
      autoExplain(generatedResult.generated_code ?? '')
    }
  }, [generatedResult])

  const autoExplain = async (code: string) => {
    if (!code) return
    setExplaining(true)
    try {
      const res = await api.explainCode(code)
      setExplanation(res.explanation)
    } catch {
      setExplanation(null)
    } finally {
      setExplaining(false)
    }
  }

  const handleRun = () => {
    if (!desc.trim()) return
    const params: AIStrategyParams = {
      description: desc,
      ticker,
      periodDays: days,
      initialCapital: capital,
      apiKey: '',
    }
    run(params)
  }

  const handleRerun = async () => {
    setRerunning(true)
    setRerunError(null)
    try {
      const params: CustomCodeParams = {
        code: editedCode,
        ticker,
        periodDays: days,
        initialCapital: capital,
        strategyName: `AI: ${desc.slice(0, 40)}`,
      }
      const result = await api.backtestCustom(params)
      setActiveResult(result)
      setHasCodeChanges(false)
      setShowSaveModal(true)
      // Re-explain updated code
      await autoExplain(editedCode)
    } catch (e) {
      setRerunError(e instanceof Error ? e.message : 'Run failed')
    } finally {
      setRerunning(false)
    }
  }

  const handleNewStrategy = () => {
    setShowInput(true)
    setActiveResult(null)
    setExplanation(null)
    setEditedCode('')
    setShowCode(false)
    setHasCodeChanges(false)
    setRerunError(null)
    setSaved(false)
  }

  const handleSave = () => {
    if (!activeResult) return
    const all: SavedStrategy[] = JSON.parse(localStorage.getItem('quantlab_saved_strategies') || '[]')
    const entry: SavedStrategy = {
      id: Date.now().toString(),
      name: saveName || `AI: ${desc.slice(0, 40)}`,
      description: desc,
      code: editedCode,
      ticker,
      result: activeResult,
      explanation: explanation,
      savedAt: new Date().toLocaleDateString('en-IN'),
    }
    all.unshift(entry)
    localStorage.setItem('quantlab_saved_strategies', JSON.stringify(all))
    setSaved(true)
    setShowSaveModal(false)
    setSaveName('')
  }

  const handleCodeChange = useCallback((val: string | undefined) => {
    setEditedCode(val ?? '')
    setHasCodeChanges(val !== (activeResult?.generated_code ?? ''))
  }, [activeResult])

  return (
    <div className="page-enter">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>AI Strategy Lab</div>
          <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6, maxWidth: 600 }}>
            Describe any trading strategy in plain English. Claude generates the signal logic, backtests it on NSE data, and explains how it works.
          </div>
        </div>
        {!showInput && (
          <button onClick={handleNewStrategy}
            style={{ padding: '9px 18px', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(139,92,246,0.35)', background: 'rgba(139,92,246,0.1)', color: 'var(--purple)', flexShrink: 0, marginLeft: 16 }}>
            + New Strategy
          </button>
        )}
      </div>

      {activeResult && <Banner source={activeResult.data_source ?? 'synthetic'}/>}

      {/* INPUT PANEL — only shown when no result yet */}
      {showInput && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16, alignItems: 'start' }}>
          <Panel title="Describe Your Strategy">
            <textarea value={desc} onChange={e => setDesc(e.target.value)}
              placeholder="e.g. Buy when RSI drops below 30 and price is below its 200-day moving average. Sell when RSI crosses above 60."
              style={{ width: '100%', height: 110, background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '10px 12px', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, resize: 'vertical', outline: 'none', lineHeight: 1.6, marginBottom: 12 }}/>

            <div style={{ fontSize: 11, color: 'var(--text3)', marginBottom: 8, fontFamily: 'var(--mono)' }}>EXAMPLES — click to use:</div>
            {EXAMPLES.map((ex, i) => (
              <div key={i} onClick={() => setDesc(ex)}
                style={{ fontSize: 11, color: 'var(--text2)', padding: '7px 10px', background: 'var(--bg3)', borderRadius: 6, cursor: 'pointer', marginBottom: 6, lineHeight: 1.5, border: '1px solid var(--border)', transition: 'border-color 0.15s' }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = 'rgba(139,92,246,0.4)')}
                onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}>
                "{ex}"
              </div>
            ))}

            {genError && (
              <div style={{ color: 'var(--red)', fontSize: 12, margin: '12px 0', padding: '8px 12px', background: 'rgba(255,68,68,0.08)', borderRadius: 6, lineHeight: 1.5 }}>
                ⚠ {genError}
                {genError.includes('ANTHROPIC_API_KEY') && (
                  <div style={{ marginTop: 6, fontSize: 11, fontFamily: 'var(--mono)' }}>
                    Add to <code>backend/.env</code>: ANTHROPIC_API_KEY=sk-ant-...
                  </div>
                )}
              </div>
            )}

            <button onClick={handleRun} disabled={generating || !desc.trim()}
              style={{ width: '100%', padding: '11px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: generating || !desc.trim() ? 'not-allowed' : 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(139,92,246,0.35)', background: 'rgba(139,92,246,0.12)', color: 'var(--purple)', opacity: generating || !desc.trim() ? 0.5 : 1, marginTop: 8 }}>
              {generating ? '⟳ Claude is thinking...' : '✦ Generate & Backtest'}
            </button>
          </Panel>

          {/* Right side params */}
          <Panel title="Settings">
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>Stock</div>
              <select value={ticker} onChange={e => setTicker(e.target.value)}
                style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '9px 10px', color: 'var(--text)', fontFamily: 'var(--mono)', fontSize: 12 }}>
                {STOCKS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <NumberInput label="Period" value={days} min={30} max={1460} step={1} suffix="days"
              suggestions={PERIOD_SUGGESTIONS} onChange={setDays} accent="var(--purple)"/>
            <NumberInput label="Starting Capital" value={capital} min={1000} max={10000000} step={1000}
              prefix="₹" suggestions={CAPITAL_SUGGESTIONS} onChange={setCapital} accent="var(--purple)"/>
          </Panel>
        </div>
      )}

      {/* LOADING STATE */}
      {generating && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: 14 }}>
          <div style={{ fontSize: 40, animation: 'pulse 0.8s infinite', color: 'var(--purple)' }}>✦</div>
          <div style={{ fontSize: 14, color: 'var(--text2)' }}>Claude is interpreting your strategy...</div>
          <div style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>Fetching NSE data → Generating logic → Running backtest</div>
        </div>
      )}

      {/* RESULTS — shown after generation, input hidden */}
      {activeResult && !generating && !showInput && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

          {/* Left: explanation + code editor */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

            {/* Strategy description recap */}
            <div style={{ padding: '12px 16px', background: 'var(--bg3)', borderRadius: 10, borderLeft: '3px solid var(--purple)' }}>
              <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--purple)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '1px' }}>Your Strategy</div>
              <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.6 }}>{desc}</div>
            </div>

            {/* Plain English explanation */}
            <div style={{ padding: '14px 16px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 10 }}>
              <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--purple)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '1px' }}>✦ How Claude Interpreted It</div>
              {explaining ? (
                <div style={{ fontSize: 13, color: 'var(--text3)', fontStyle: 'italic' }}>⟳ Explaining...</div>
              ) : explanation ? (
                <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>{explanation}</div>
              ) : (
                <div style={{ fontSize: 13, color: 'var(--text3)', fontStyle: 'italic' }}>No explanation available</div>
              )}
            </div>

            {/* Code editor */}
            <div style={{ background: 'var(--bg2)', border: `1px solid ${hasCodeChanges ? 'rgba(139,92,246,0.4)' : 'var(--border)'}`, borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg3)', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => setShowCode(v => !v)}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)' }}>
                    <span style={{ fontFamily: 'var(--mono)' }}>{showCode ? '▼' : '▶'}</span>
                    {showCode ? 'Hide Code' : 'View / Edit Code'}
                  </button>
                  {hasCodeChanges && (
                    <span style={{ fontSize: 10, color: 'var(--purple)', fontFamily: 'var(--mono)' }}>● modified</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {hasCodeChanges && (
                    <button onClick={() => { setEditedCode(activeResult.generated_code ?? ''); setHasCodeChanges(false) }}
                      style={{ padding: '5px 10px', borderRadius: 6, fontSize: 11, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text3)' }}>
                      ↺ Reset
                    </button>
                  )}
                  <button onClick={handleRerun} disabled={rerunning}
                    style={{ padding: '5px 14px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(139,92,246,0.35)', background: 'rgba(139,92,246,0.1)', color: 'var(--purple)', opacity: rerunning ? 0.6 : 1 }}>
                    {rerunning ? '⟳ Running...' : '▶ Run with Changes'}
                  </button>
                </div>
              </div>

              {showCode && (
                <Editor
                  height="300px"
                  language="python"
                  value={editedCode}
                  onChange={handleCodeChange}
                  theme="vs-dark"
                  options={{
                    fontSize: 12,
                    fontFamily: "'JetBrains Mono', monospace",
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    lineNumbers: 'on',
                    padding: { top: 10, bottom: 10 },
                    tabSize: 4,
                    wordWrap: 'on',
                    scrollbar: { verticalScrollbarSize: 4 },
                  }}
                />
              )}

              {rerunError && (
                <div style={{ padding: '10px 14px', fontSize: 12, color: 'var(--red)', background: 'rgba(255,68,68,0.06)', borderTop: '1px solid rgba(255,68,68,0.15)', fontFamily: 'var(--mono)' }}>
                  ⚠ {rerunError}
                </div>
              )}
            </div>

            {/* Save button */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => setShowSaveModal(true)}
                style={{ flex: 1, padding: '10px 0', borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(139,92,246,0.3)', background: saved ? 'rgba(0,255,136,0.08)' : 'rgba(139,92,246,0.08)', color: saved ? 'var(--accent)' : 'var(--purple)' }}>
                {saved ? '✓ Saved to Home' : '💾 Save to Home Page'}
              </button>
            </div>
          </div>

          {/* Right: metrics + chart */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              <MetricCard label="Total Return" value={formatPercent(activeResult.total_return ?? 0)} color={(activeResult.total_return ?? 0) >= 0 ? 'var(--accent)' : 'var(--red)'}/>
              <MetricCard label="Sharpe Ratio" value={activeResult.sharpe_ratio?.toFixed(3) ?? '—'} color={(activeResult.sharpe_ratio ?? 0) >= 1 ? 'var(--accent)' : 'var(--amber)'}/>
              <MetricCard label="Max Drawdown" value={`${activeResult.max_drawdown?.toFixed(2) ?? 0}%`} color="var(--red)"/>
              <MetricCard label="No. of Trades" value={activeResult.n_trades ?? 0}/>
            </div>

            <Panel title="Portfolio P&L">
              <PnLChart portfolioValues={activeResult.portfolio_values ?? []} initialCapital={activeResult.initial_capital ?? capital} accent="#8b5cf6"/>
            </Panel>

            <div style={{ padding: '10px 14px', background: 'var(--bg3)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text2)' }}>Initial: <strong style={{ fontFamily: 'var(--mono)', color: 'var(--text)' }}>{formatCurrency(activeResult.initial_capital ?? capital)}</strong></span>
              <span style={{ color: 'var(--text2)' }}>Final: <strong style={{ fontFamily: 'var(--mono)', color: (activeResult.final_value ?? 0) >= (activeResult.initial_capital ?? capital) ? 'var(--accent)' : 'var(--red)' }}>{formatCurrency(activeResult.final_value ?? 0)}</strong></span>
            </div>
          </div>
        </div>
      )}

      {/* SAVE MODAL */}
      {showSaveModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 300, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div style={{ background: 'var(--bg2)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 14, padding: 28, width: '100%', maxWidth: 400 }}>
            <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 8 }}>Save Strategy to Home</div>
            <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 18, lineHeight: 1.6 }}>
              This strategy will appear on your Home page with its results.
            </div>
            <input type="text" placeholder="Give it a name (optional)..." value={saveName} onChange={e => setSaveName(e.target.value)}
              style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '9px 12px', color: 'var(--text)', fontFamily: 'var(--font)', fontSize: 13, outline: 'none', marginBottom: 16 }}/>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setShowSaveModal(false)}
                style={{ flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)' }}>
                Cancel
              </button>
              <button onClick={handleSave}
                style={{ flex: 1, padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(139,92,246,0.35)', background: 'rgba(139,92,246,0.12)', color: 'var(--purple)' }}>
                💾 Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
