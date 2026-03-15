import { useState, useCallback } from 'react'
import { api } from '../../api/client'
import type { CustomCodeParams } from '../../api/client'
import { useApp } from '../../context/AppContext'
import { getStrategyById, saveStrategy, deleteStrategy } from '../../utils/savedStrategies'
import { METRIC_CONFIGS, formatCurrency } from '../../utils/formatters'
import MetricCard from '../ui/MetricCard'
import Panel from '../ui/Panel'
import Banner from '../ui/Banner'
import NumberInput from '../ui/NumberInput'
import PnLChart from '../charts/PnLChart'
import Editor from '@monaco-editor/react'
import type { BacktestResult, SavedStrategy } from '../../types'

const STOCKS = ["RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK","HINDUNILVR","ITC","KOTAKBANK","LT","SBIN","AXISBANK","BAJFINANCE","BHARTIARTL","ASIANPAINT","MARUTI","TITAN","SUNPHARMA","WIPRO","ONGC","POWERGRID","NTPC","TECHM","HCLTECH","TATAMOTORS","TATASTEEL","JSWSTEEL","DRREDDY","CIPLA","NESTLEIND","ADANIENT"]
const PERIOD_SUGGESTIONS = [{ label: '3M', value: 90 }, { label: '6M', value: 180 }, { label: '1Y', value: 365 }, { label: '2Y', value: 730 }]
const CAPITAL_SUGGESTIONS = [{ label: '₹10K', value: 10000 }, { label: '₹50K', value: 50000 }, { label: '₹1L', value: 100000 }, { label: '₹5L', value: 500000 }]

type Tab = 'about' | 'backtest' | 'code'

const SectionTitle = ({ children }: { children: string }) => (
  <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 12, paddingBottom: 8, borderBottom: '1px solid var(--border)' }}>
    {children}
  </div>
)

export default function SavedStrategyPage({ strategyId }: { strategyId: string }) {
  const { setPage } = useApp()
  const [strategy, setStrategy] = useState<SavedStrategy | null>(() => getStrategyById(strategyId))
  const [tab, setTab] = useState<Tab>('about')

  const [ticker, setTicker] = useState(strategy?.ticker ?? 'RELIANCE')
  const [days, setDays] = useState(365)
  const [capital, setCapital] = useState(strategy?.result?.initial_capital ?? 100_000)
  const [running, setRunning] = useState(false)
  const [runResult, setRunResult] = useState<BacktestResult | null>(null)
  const [runError, setRunError] = useState<string | null>(null)
  const [source, setSource] = useState<'live' | 'synthetic'>('synthetic')

  const [code, setCode] = useState(strategy?.code ?? '')
  const [hasChanges, setHasChanges] = useState(false)
  const [codeRunning, setCodeRunning] = useState(false)
  const [codeError, setCodeError] = useState<string | null>(null)
  const [codeResult, setCodeResult] = useState<BacktestResult | null>(null)
  const [savedOk, setSavedOk] = useState(false)

  if (!strategy) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: 10, opacity: 0.4 }}>
        <div style={{ fontSize: 32 }}>⚠</div>
        <div style={{ fontSize: 14, color: 'var(--text2)' }}>Strategy not found</div>
        <button onClick={() => setPage('home')} style={{ marginTop: 8, padding: '8px 18px', borderRadius: 8, fontSize: 13, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text2)' }}>← Back to Home</button>
      </div>
    )
  }

  const accent = '#8b5cf6'

  const handleRunBacktest = async () => {
    setRunning(true); setRunError(null)
    try {
      const params: CustomCodeParams = { code: strategy.code, ticker, periodDays: days, initialCapital: capital, strategyName: strategy.name }
      const result = await api.backtestCustom(params)
      setRunResult(result)
      setSource(result.data_source === 'live' ? 'live' : 'synthetic')
    } catch (e) { setRunError(e instanceof Error ? e.message : 'Run failed') }
    finally { setRunning(false) }
  }

  const handleRunCode = async () => {
    setCodeRunning(true); setCodeError(null)
    try {
      const params: CustomCodeParams = { code, ticker: strategy.ticker, periodDays: days, initialCapital: capital, strategyName: strategy.name }
      const result = await api.backtestCustom(params)
      setCodeResult(result)
    } catch (e) { setCodeError(e instanceof Error ? e.message : 'Run failed') }
    finally { setCodeRunning(false) }
  }

  const handleSaveCode = (permanent: boolean) => {
    const updated: SavedStrategy = { ...strategy, code, ...(permanent && codeResult ? { result: codeResult } : {}) }
    saveStrategy(updated)
    setStrategy(updated)
    setHasChanges(false)
    setSavedOk(true)
    setTimeout(() => setSavedOk(false), 3000)
  }

  const handleDelete = () => { deleteStrategy(strategyId); setPage('home') }

  const handleCodeChange = useCallback((val: string | undefined) => {
    setCode(val ?? '')
    setHasChanges((val ?? '') !== strategy.code)
    setCodeResult(null)
  }, [strategy.code])

  return (
    <div className="page-enter">
      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, background: `${accent}18`, flexShrink: 0 }}>✦</div>
          <div>
            <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.5px' }}>{strategy.name}</div>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginTop: 3, display: 'flex', gap: 8 }}>
              <span>Saved {strategy.savedAt}</span>
              <span style={{ color: 'var(--text3)' }}>·</span>
              <span>Originally on {strategy.ticker}</span>
              {strategy.strategyId && <><span style={{ color: 'var(--text3)' }}>·</span><span style={{ color: accent }}>modified {strategy.strategyId}</span></>}
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 4, background: 'var(--bg3)', padding: 4, borderRadius: 10, border: '1px solid var(--border)' }}>
            {(['about', 'backtest', 'code'] as Tab[]).map(t => (
              <button key={t} onClick={() => setTab(t)}
                style={{ padding: '7px 16px', borderRadius: 7, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', transition: 'all 0.15s', border: tab === t ? `1px solid ${accent}44` : '1px solid transparent', background: tab === t ? `${accent}15` : 'transparent', color: tab === t ? accent : 'var(--text3)' }}>
                {t === 'about' ? '📖 About' : t === 'backtest' ? '⚙ Backtest' : '💻 Code'}
              </button>
            ))}
          </div>
          <button onClick={handleDelete}
            style={{ padding: '8px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(255,68,68,0.25)', background: 'rgba(255,68,68,0.06)', color: 'var(--red)' }}>
            🗑 Delete
          </button>
        </div>
      </div>

      {/* ── ABOUT TAB ── */}
      {tab === 'about' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

          {/* Description */}
          <div>
            <SectionTitle>Strategy Description</SectionTitle>
            <div style={{ fontSize: 14, color: 'var(--text2)', lineHeight: 1.8, padding: '16px 20px', background: 'var(--bg3)', borderRadius: 12, borderLeft: `3px solid ${accent}` }}>
              {strategy.description || 'No description provided.'}
            </div>
          </div>

          {/* Plain English Explanation */}
          {strategy.explanation && (
            <div>
              <SectionTitle>How It Works — Plain English</SectionTitle>
              <div style={{ padding: '18px 20px', background: 'rgba(139,92,246,0.06)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 12 }}>
                <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: accent, marginBottom: 10, textTransform: 'uppercase', letterSpacing: '1px' }}>✦ Claude's Explanation</div>
                <div style={{ fontSize: 14, color: 'var(--text)', lineHeight: 1.85 }}>{strategy.explanation}</div>
              </div>
            </div>
          )}

          {/* Signal logic in plain English */}
          <div>
            <SectionTitle>Signal Logic</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
              {[
                { when: 'Buy Signal', icon: '↑', color: 'var(--accent)', bg: 'rgba(0,255,136,0.06)', border: 'rgba(0,255,136,0.2)', text: extractBuyLogic(strategy.description || '', strategy.explanation || '') },
                { when: 'Sell Signal', icon: '↓', color: 'var(--red)', bg: 'rgba(255,68,68,0.06)', border: 'rgba(255,68,68,0.2)', text: extractSellLogic(strategy.description || '', strategy.explanation || '') },
                { when: 'Core Idea', icon: '💡', color: accent, bg: `rgba(139,92,246,0.06)`, border: `rgba(139,92,246,0.2)`, text: extractCoreIdea(strategy.explanation || '', strategy.description || '') },
              ].map(item => (
                <div key={item.when} style={{ padding: '16px 18px', background: item.bg, border: `1px solid ${item.border}`, borderRadius: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <span style={{ fontSize: 16 }}>{item.icon}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color: item.color, fontFamily: 'var(--mono)', textTransform: 'uppercase', letterSpacing: '1px' }}>{item.when}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7 }}>{item.text}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Metrics */}
          <div>
            <SectionTitle>Original Backtest Results — {strategy.ticker}</SectionTitle>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
              {METRIC_CONFIGS.map(({ key, label, format, color }) => {
                const val = strategy.result?.[key as keyof BacktestResult] as number ?? 0
                return <MetricCard key={key} label={label} value={format(val)} color={color(val)}/>
              })}
            </div>
            <Panel title="Original P&L">
              <PnLChart portfolioValues={strategy.result?.portfolio_values ?? []} initialCapital={strategy.result?.initial_capital ?? 100000} accent={accent}/>
            </Panel>
            <div style={{ marginTop: 10, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
              <span style={{ color: 'var(--text2)' }}>Initial: <strong style={{ fontFamily: 'var(--mono)', color: 'var(--text)' }}>{formatCurrency(strategy.result?.initial_capital ?? 100000)}</strong></span>
              <span style={{ color: 'var(--text2)' }}>Final: <strong style={{ fontFamily: 'var(--mono)', color: (strategy.result?.final_value ?? 0) >= (strategy.result?.initial_capital ?? 0) ? 'var(--accent)' : 'var(--red)' }}>{formatCurrency(strategy.result?.final_value ?? 0)}</strong></span>
            </div>
          </div>

          {/* CTA to other tabs */}
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => setTab('backtest')}
              style={{ flex: 1, padding: '12px 0', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}10`, color: accent }}>
              ⚙ Test on a Different Stock →
            </button>
            <button onClick={() => setTab('code')}
              style={{ flex: 1, padding: '12px 0', borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}10`, color: accent }}>
              💻 View & Edit Code →
            </button>
          </div>
        </div>
      )}

      {/* ── BACKTEST TAB ── */}
      {tab === 'backtest' && (
        <div>
          {runResult && <Banner source={source}/>}
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16, alignItems: 'start' }}>
            <Panel title="Run On Different Stock">
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>Stock</div>
                <select value={ticker} onChange={e => setTicker(e.target.value)}
                  style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '9px 10px', color: 'var(--text)', fontFamily: 'var(--mono)', fontSize: 12 }}>
                  {STOCKS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <NumberInput label="Period" value={days} min={30} max={1460} step={1} suffix="days" suggestions={PERIOD_SUGGESTIONS} onChange={setDays} accent={accent}/>
              <NumberInput label="Starting Capital" value={capital} min={1000} max={10000000} step={1000} prefix="₹" suggestions={CAPITAL_SUGGESTIONS} onChange={setCapital} accent={accent}/>
              <button onClick={handleRunBacktest} disabled={running}
                style={{ width: '100%', padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: running ? 'not-allowed' : 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}18`, color: accent, opacity: running ? 0.6 : 1 }}>
                {running ? '⟳ Running...' : `▶ Run on ${ticker}`}
              </button>
              {runError && <div style={{ marginTop: 10, padding: '8px 12px', background: 'rgba(255,68,68,0.08)', borderRadius: 6, color: 'var(--red)', fontSize: 12 }}>⚠ {runError}</div>}

              {/* Original summary */}
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '1px' }}>Original — {strategy.ticker}</div>
                {[
                  { label: 'Return', value: `${(strategy.result?.total_return ?? 0) >= 0 ? '+' : ''}${strategy.result?.total_return?.toFixed(2)}%`, color: (strategy.result?.total_return ?? 0) >= 0 ? 'var(--accent)' : 'var(--red)' },
                  { label: 'Sharpe', value: strategy.result?.sharpe_ratio?.toFixed(3) ?? '—', color: 'var(--text)' },
                  { label: 'Drawdown', value: `${strategy.result?.max_drawdown?.toFixed(2)}%`, color: 'var(--red)' },
                ].map(m => (
                  <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 7, fontSize: 12 }}>
                    <span style={{ color: 'var(--text3)', fontFamily: 'var(--mono)' }}>{m.label}</span>
                    <span style={{ color: m.color, fontFamily: 'var(--mono)', fontWeight: 600 }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </Panel>

            <div>
              {!runResult && !running && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: 10, opacity: 0.35 }}>
                  <div style={{ fontSize: 36 }}>▶</div>
                  <div style={{ fontSize: 14, color: 'var(--text2)' }}>Select a stock and run</div>
                </div>
              )}
              {running && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: 10 }}>
                  <div style={{ fontSize: 36, animation: 'pulse 0.8s infinite' }}>⟳</div>
                  <div style={{ fontSize: 14, color: 'var(--text2)' }}>Running on {ticker}...</div>
                </div>
              )}
              {runResult && !running && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
                    {METRIC_CONFIGS.map(({ key, label, format, color }) => {
                      const val = runResult[key as keyof BacktestResult] as number ?? 0
                      return <MetricCard key={key} label={label} value={format(val)} color={color(val)}/>
                    })}
                  </div>
                  <Panel title={`P&L on ${ticker}`}>
                    <PnLChart portfolioValues={runResult.portfolio_values ?? []} initialCapital={runResult.initial_capital ?? capital} accent={accent}/>
                  </Panel>
                  <div style={{ marginTop: 10, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                    <span style={{ color: 'var(--text2)' }}>Initial: <strong style={{ fontFamily: 'var(--mono)', color: 'var(--text)' }}>{formatCurrency(runResult.initial_capital ?? capital)}</strong></span>
                    <span style={{ color: 'var(--text2)' }}>Final: <strong style={{ fontFamily: 'var(--mono)', color: (runResult.final_value ?? 0) >= (runResult.initial_capital ?? capital) ? 'var(--accent)' : 'var(--red)' }}>{formatCurrency(runResult.final_value ?? 0)}</strong></span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── CODE TAB ── */}
      {tab === 'code' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 3 }}>Signal Logic</div>
              <div style={{ fontSize: 12, color: 'var(--text2)' }}>Edit the code and re-run to test changes. Save to update the strategy.</div>
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {savedOk && <span style={{ fontSize: 11, color: 'var(--accent)', fontFamily: 'var(--mono)' }}>✓ Saved</span>}
              {hasChanges && (
                <button onClick={() => { setCode(strategy.code); setHasChanges(false); setCodeResult(null) }}
                  style={{ padding: '7px 14px', borderRadius: 7, fontSize: 12, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid var(--border2)', background: 'transparent', color: 'var(--text3)' }}>
                  ↺ Reset
                </button>
              )}
              {hasChanges && codeResult && (
                <>
                  <button onClick={() => handleSaveCode(false)}
                    style={{ padding: '7px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}10`, color: accent }}>
                    💾 Save Changes
                  </button>
                  <button onClick={() => handleSaveCode(true)}
                    style={{ padding: '7px 14px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}18`, color: accent }}>
                    ✓ Save & Make Permanent
                  </button>
                </>
              )}
              <button onClick={handleRunCode} disabled={codeRunning}
                style={{ padding: '7px 18px', borderRadius: 7, fontSize: 12, fontWeight: 600, cursor: codeRunning ? 'not-allowed' : 'pointer', fontFamily: 'var(--font)', border: `1px solid ${accent}44`, background: `${accent}18`, color: accent, opacity: codeRunning ? 0.6 : 1 }}>
                {codeRunning ? '⟳ Running...' : '▶ Run Code'}
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {/* Editor */}
            <div style={{ background: 'var(--bg2)', border: `1px solid ${hasChanges ? accent + '44' : 'var(--border)'}`, borderRadius: 12, overflow: 'hidden' }}>
              <div style={{ padding: '8px 14px', background: 'var(--bg3)', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)' }}>strategy_logic.py</span>
                {hasChanges && <span style={{ fontSize: 10, color: accent, fontFamily: 'var(--mono)' }}>● modified</span>}
              </div>
              <Editor height="500px" language="python" value={code} onChange={handleCodeChange} theme="vs-dark"
                options={{ fontSize: 13, fontFamily: "'JetBrains Mono', monospace", fontLigatures: true, minimap: { enabled: false }, scrollBeyondLastLine: false, lineNumbers: 'on', padding: { top: 12, bottom: 12 }, tabSize: 4, wordWrap: 'on', scrollbar: { verticalScrollbarSize: 4 } }}/>
              {codeError && <div style={{ padding: '10px 14px', fontSize: 12, color: 'var(--red)', background: 'rgba(255,68,68,0.06)', borderTop: '1px solid rgba(255,68,68,0.15)', fontFamily: 'var(--mono)' }}>⚠ {codeError}</div>}
            </div>

            {/* Results */}
            <div>
              {!codeResult && !codeRunning && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 10, opacity: 0.3, minHeight: 300 }}>
                  <div style={{ fontSize: 30 }}>▶</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)' }}>Run the code to see results</div>
                </div>
              )}
              {codeRunning && (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 10, minHeight: 300 }}>
                  <div style={{ fontSize: 30, animation: 'pulse 0.8s infinite' }}>⟳</div>
                  <div style={{ fontSize: 13, color: 'var(--text2)' }}>Running...</div>
                </div>
              )}
              {codeResult && !codeRunning && (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10, marginBottom: 14 }}>
                    {METRIC_CONFIGS.slice(0, 4).map(({ key, label, format, color }) => {
                      const val = codeResult[key as keyof BacktestResult] as number ?? 0
                      return <MetricCard key={key} label={label} value={format(val)} color={color(val)}/>
                    })}
                  </div>
                  <Panel title="P&L with Modified Code">
                    <PnLChart portfolioValues={codeResult.portfolio_values ?? []} initialCapital={codeResult.initial_capital ?? 100000} accent={accent}/>
                  </Panel>
                  {/* vs original comparison */}
                  <div style={{ marginTop: 12, background: 'var(--bg3)', borderRadius: 8, overflow: 'hidden', border: '1px solid var(--border)' }}>
                    <div style={{ padding: '8px 14px', fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', borderBottom: '1px solid var(--border)', textTransform: 'uppercase', letterSpacing: '1px' }}>vs Original</div>
                    {[
                      { label: 'Return', orig: strategy.result?.total_return ?? 0, curr: codeResult.total_return ?? 0, fmt: (v: number) => `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`, higherIsBetter: true },
                      { label: 'Sharpe', orig: strategy.result?.sharpe_ratio ?? 0, curr: codeResult.sharpe_ratio ?? 0, fmt: (v: number) => v.toFixed(3), higherIsBetter: true },
                      { label: 'Drawdown', orig: strategy.result?.max_drawdown ?? 0, curr: codeResult.max_drawdown ?? 0, fmt: (v: number) => `${v.toFixed(2)}%`, higherIsBetter: false },
                    ].map(m => {
                      const improved = m.higherIsBetter ? m.curr > m.orig : m.curr > m.orig
                      return (
                        <div key={m.label} style={{ display: 'flex', alignItems: 'center', padding: '9px 14px', borderBottom: '1px solid var(--border)', gap: 10 }}>
                          <span style={{ fontSize: 11, color: 'var(--text3)', fontFamily: 'var(--mono)', width: 64 }}>{m.label}</span>
                          <span style={{ fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)', flex: 1 }}>{m.fmt(m.orig)}</span>
                          <span style={{ fontSize: 11, color: 'var(--text3)' }}>→</span>
                          <span style={{ fontSize: 12, fontFamily: 'var(--mono)', fontWeight: 700, color: improved ? 'var(--accent)' : 'var(--red)', flex: 1, textAlign: 'right' }}>{m.fmt(m.curr)}</span>
                          <span style={{ fontSize: 13 }}>{improved ? '↑' : '↓'}</span>
                        </div>
                      )
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Helpers to extract plain English from description + explanation ─────────────

function extractBuyLogic(description: string, explanation: string): string {
  const src = explanation || description
  // Look for buy/long conditions in the text
  const buyMatch = src.match(/buy[^.]*?(?:when|signal|condition)[^.]*\./i)
    || src.match(/(?:BUY|long)[^.]*signals?[^.]*\./i)
    || src.match(/(?:enter|open)[^.]*(?:long|buy)[^.]*\./i)
  if (buyMatch) return buyMatch[0].replace(/\*\*/g, '')
  // Fallback: first sentence with "buy" or "long"
  const sentences = src.split(/\.\s+/)
  const buySentence = sentences.find(s => /buy|long|enter|oversold|below/i.test(s))
  return buySentence ? buySentence.replace(/\*\*/g, '').trim() + '.' : 'See full description above.'
}

function extractSellLogic(description: string, explanation: string): string {
  const src = explanation || description
  const sellMatch = src.match(/sell[^.]*?(?:when|signal|condition|after|trigger)[^.]*\./i)
    || src.match(/(?:SELL|short|exit)[^.]*signals?[^.]*\./i)
    || src.match(/(?:close|exit)[^.]*(?:short|sell)[^.]*\./i)
  if (sellMatch) return sellMatch[0].replace(/\*\*/g, '')
  const sentences = src.split(/\.\s+/)
  const sellSentence = sentences.find(s => /sell|short|exit|close|overbought|above/i.test(s))
  return sellSentence ? sellSentence.replace(/\*\*/g, '').trim() + '.' : 'See full description above.'
}

function extractCoreIdea(explanation: string, description: string): string {
  const src = explanation || description
  if (!src) return 'See description above.'
  // Last sentence often has the core intuition
  const sentences = src.split(/\.\s+/).filter(s => s.length > 20)
  const coreSentence = sentences.find(s => /logic|core|idea|momentum|reversion|trend|strategy|signal/i.test(s))
    || sentences[sentences.length - 1]
  return coreSentence ? coreSentence.replace(/\*\*/g, '').trim() + '.' : src.slice(0, 120) + '...'
}
