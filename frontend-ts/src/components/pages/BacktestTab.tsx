import { useState, useEffect } from 'react'
import { useBacktest } from '../../hooks/useBacktest'
import { STRATEGY_META, LEARN_CONTENT } from '../../content/learnContent'
import { STRATEGY_CODES } from '../../content/strategyCodes'
import { METRIC_CONFIGS, formatCurrency } from '../../utils/formatters'
import Banner from '../ui/Banner'
import NumberInput from '../ui/NumberInput'
import Select from '../ui/Select'
import MetricCard from '../ui/MetricCard'
import Panel from '../ui/Panel'
import CodePanel from '../ui/CodePanel'
import PnLChart from '../charts/PnLChart'
import ZScoreChart from '../charts/ZScoreChart'
import RSIChart from '../charts/RSIChart'
import type { StrategyId, BacktestResult } from '../../types'

const STOCKS = ["RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK","HINDUNILVR","ITC","KOTAKBANK","LT","SBIN","AXISBANK","BAJFINANCE","BHARTIARTL","ASIANPAINT","MARUTI","TITAN","SUNPHARMA","WIPRO","ONGC","POWERGRID","NTPC","TECHM","HCLTECH","TATAMOTORS","TATASTEEL","JSWSTEEL","DRREDDY","CIPLA","NESTLEIND","ADANIENT"]
const STOCK_OPTIONS = STOCKS.map(s => ({ value: s, label: s }))
const MULTI_TICKERS = STOCKS.slice(0, 15)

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


// ── Plain English Strategy Logic ──────────────────────────────────────────────
function StrategyLogicEnglish({ strategyId, accent }: { strategyId: StrategyId; accent: string }) {
  const content = LEARN_CONTENT[strategyId]
  if (!content) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Overview */}
      <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.8, padding: '14px 18px', background: 'var(--bg3)', borderRadius: 10, borderLeft: `3px solid ${accent}` }}>
        {content.overview}
      </div>
      {/* Intuition */}
      <div style={{ fontSize: 13, color: 'var(--text2)', lineHeight: 1.7, padding: '12px 18px', background: 'var(--bg3)', borderRadius: 10, fontStyle: 'italic' }}>
        💡 {content.intuition}
      </div>
      {/* Signal rules */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
        {content.signals.map((sig, i) => (
          <div key={i} style={{ background: 'var(--bg3)', border: `1px solid ${accent}22`, borderRadius: 10, padding: 14 }}>
            <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: accent, marginBottom: 5, textTransform: 'uppercase', letterSpacing: '1px' }}>When</div>
            <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8, color: 'var(--text)' }}>{sig.condition}</div>
            <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '1px' }}>Action</div>
            <div style={{ fontSize: 13, color: accent, fontWeight: 700, marginBottom: 6 }}>{sig.action}</div>
            <div style={{ fontSize: 11, color: 'var(--text2)', lineHeight: 1.5 }}>{sig.reason}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function BacktestTab({ strategyId }: { strategyId: StrategyId }) {
  const meta = STRATEGY_META[strategyId]
  const { result, loading, error, run } = useBacktest(strategyId)
  const [displayResult, setDisplayResult] = useState<BacktestResult | null>(null)

  const savedCode = localStorage.getItem(`quantlab_code_${strategyId}`)
  const defaultCode = savedCode || STRATEGY_CODES[strategyId]

  const [ticker, setTicker] = useState('RELIANCE')
  const [ticker2, setTicker2] = useState('ONGC')
  const [capital, setCapital] = useState(100_000)
  const [days, setDays] = useState(365)
  const [zEntry, setZEntry] = useState(2.0)
  const [zExit, setZExit] = useState(0.5)
  const [lookback, setLookback] = useState(60)
  const [shortWin, setShortWin] = useState(20)
  const [longWin, setLongWin] = useState(200)
  const [rsiPeriod, setRsiPeriod] = useState(14)
  const [oversold, setOversold] = useState(30)
  const [overbought, setOverbought] = useState(70)

  useEffect(() => { setDisplayResult(result) }, [result])

  const handleRun = () => {
    const base = { initialCapital: capital, periodDays: days }
    const params: Record<string, unknown> = {
      pairs:    { ...base, ticker1: ticker, ticker2, zEntry, zExit, lookback },
      trend:    { ...base, ticker, shortWindow: shortWin, longWindow: longWin },
      meanrev:  { ...base, ticker, rsiPeriod, oversold, overbought, useBollinger: true },
      momentum: { ...base, tickers: MULTI_TICKERS, lookback: 252, topPct: 0.2, bottomPct: 0.2, rebalanceFreq: 21, periodDays: days * 2 },
      factor:   { ...base, tickers: MULTI_TICKERS, wMomentum: 0.25, wValue: 0.25, wVolatility: 0.25, wQuality: 0.25, rebalanceFreq: 21, periodDays: days * 2 },
    }
    run(params[strategyId])
  }

  const activeResult = displayResult

  return (
    <div className="page-enter">
      {activeResult && <Banner source={activeResult.data_source ?? 'synthetic'}/>}

      <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 16, alignItems: 'start' }}>
        {/* Controls */}
        <Panel title="Parameters">
          <Select label={strategyId === 'pairs' ? 'Stock A' : 'Stock'} value={ticker} options={STOCK_OPTIONS} onChange={setTicker}/>
          {strategyId === 'pairs' && <Select label="Stock B" value={ticker2} options={STOCK_OPTIONS} onChange={setTicker2}/>}

          {strategyId !== 'momentum' && strategyId !== 'factor' && (
            <NumberInput
              label="Period"
              value={days}
              min={30} max={1460} step={1}
              suffix="days"
              suggestions={PERIOD_SUGGESTIONS}
              onChange={setDays}
              accent={meta.accent}
            />
          )}

          <NumberInput
            label="Starting Capital"
            value={capital}
            min={1000} max={10000000} step={1000}
            prefix="₹"
            suggestions={CAPITAL_SUGGESTIONS}
            onChange={setCapital}
            accent={meta.accent}
          />

          {strategyId === 'pairs' && (
            <>
              <NumberInput label="Z-Score Entry" value={zEntry} min={0.5} max={5} step={0.1} suffix="σ"
                suggestions={[{ label: '1.5σ', value: 1.5 }, { label: '2σ', value: 2 }, { label: '2.5σ', value: 2.5 }, { label: '3σ', value: 3 }]}
                onChange={setZEntry} accent={meta.accent}/>
              <NumberInput label="Z-Score Exit" value={zExit} min={0} max={2} step={0.1} suffix="σ"
                suggestions={[{ label: '0σ', value: 0 }, { label: '0.5σ', value: 0.5 }, { label: '1σ', value: 1 }]}
                onChange={setZExit} accent={meta.accent}/>
              <NumberInput label="Lookback Window" value={lookback} min={10} max={200} step={5} suffix="days"
                suggestions={[{ label: '30d', value: 30 }, { label: '60d', value: 60 }, { label: '90d', value: 90 }, { label: '120d', value: 120 }]}
                onChange={setLookback} accent={meta.accent}/>
            </>
          )}

          {strategyId === 'trend' && (
            <>
              <NumberInput label="Short MA Window" value={shortWin} min={5} max={100} step={1} suffix="days"
                suggestions={[{ label: '10d', value: 10 }, { label: '20d', value: 20 }, { label: '50d', value: 50 }]}
                onChange={setShortWin} accent={meta.accent}/>
              <NumberInput label="Long MA Window" value={longWin} min={50} max={500} step={10} suffix="days"
                suggestions={[{ label: '100d', value: 100 }, { label: '200d', value: 200 }, { label: '300d', value: 300 }]}
                onChange={setLongWin} accent={meta.accent}/>
            </>
          )}

          {strategyId === 'meanrev' && (
            <>
              <NumberInput label="RSI Period" value={rsiPeriod} min={5} max={50} step={1} suffix="days"
                suggestions={[{ label: '7d', value: 7 }, { label: '14d', value: 14 }, { label: '21d', value: 21 }]}
                onChange={setRsiPeriod} accent={meta.accent}/>
              <NumberInput label="Oversold" value={oversold} min={10} max={45} step={1}
                suggestions={[{ label: '20', value: 20 }, { label: '30', value: 30 }, { label: '40', value: 40 }]}
                onChange={setOversold} accent={meta.accent}/>
              <NumberInput label="Overbought" value={overbought} min={55} max={90} step={1}
                suggestions={[{ label: '60', value: 60 }, { label: '70', value: 70 }, { label: '80', value: 80 }]}
                onChange={setOverbought} accent={meta.accent}/>
            </>
          )}

          <button onClick={handleRun} disabled={loading}
            style={{ width: '100%', padding: '10px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'var(--font)', border: `1px solid ${meta.accent}44`, background: `${meta.accent}18`, color: meta.accent, marginTop: 6, opacity: loading ? 0.6 : 1 }}>
            {loading ? '⟳ Running...' : '▶ Run Backtest'}
          </button>
        </Panel>

        {/* Results */}
        <div>
          {error && (
            <div style={{ background: 'rgba(255,68,68,0.08)', border: '1px solid rgba(255,68,68,0.2)', borderRadius: 10, padding: 16, color: 'var(--red)', fontSize: 13, marginBottom: 16 }}>
              ⚠ {error}
            </div>
          )}

          {!activeResult && !loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: 10, opacity: 0.35 }}>
              <div style={{ fontSize: 36 }}>▶</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text2)' }}>Configure parameters and run backtest</div>
            </div>
          )}

          {loading && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '50vh', gap: 10 }}>
              <div style={{ fontSize: 36, animation: 'pulse 0.8s infinite' }}>⟳</div>
              <div style={{ fontSize: 14, color: 'var(--text2)' }}>Fetching NSE data and running backtest...</div>
            </div>
          )}

          {activeResult && !loading && (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 16 }}>
                {METRIC_CONFIGS.map(({ key, label, format, color }) => {
                  const val = activeResult[key as keyof typeof activeResult] as number
                  return <MetricCard key={key} label={label} value={format(val)} color={color(val)}/>
                })}
              </div>

              <Panel title="Cumulative P&L vs Buy & Hold">
                <PnLChart portfolioValues={activeResult.portfolio_values ?? []} benchmark={activeResult.benchmark} initialCapital={activeResult.initial_capital ?? capital} accent={meta.accent}/>
              </Panel>

              {strategyId === 'pairs' && activeResult.zscore && (
                <Panel title="Z-Score" style={{ marginTop: 12 }}>
                  <ZScoreChart zscore={activeResult.zscore} zEntry={zEntry} zExit={zExit}/>
                </Panel>
              )}
              {strategyId === 'meanrev' && activeResult.rsi && (
                <Panel title="RSI" style={{ marginTop: 12 }}>
                  <RSIChart rsi={activeResult.rsi} oversold={oversold} overbought={overbought}/>
                </Panel>
              )}

              <div style={{ marginTop: 12, padding: '12px 16px', background: 'var(--bg3)', borderRadius: 8, display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: 'var(--text2)' }}>Initial: <strong style={{ color: 'var(--text)', fontFamily: 'var(--mono)' }}>{formatCurrency(activeResult.initial_capital ?? capital)}</strong></span>
                <span style={{ color: 'var(--text2)' }}>Final: <strong style={{ color: (activeResult.final_value ?? 0) >= (activeResult.initial_capital ?? capital) ? 'var(--accent)' : 'var(--red)', fontFamily: 'var(--mono)' }}>{formatCurrency(activeResult.final_value ?? 0)}</strong></span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Strategy Logic — plain English */}
      <div style={{ marginTop: 24, borderTop: '1px solid var(--border)', paddingTop: 20 }}>
        <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 14 }}>How This Strategy Works</div>
        <StrategyLogicEnglish strategyId={strategyId} accent={meta.accent}/>
        <div style={{ marginTop: 16 }}>
          <CodePanel
            strategyId={strategyId}
            defaultCode={defaultCode}
            ticker={ticker}
            periodDays={days}
            initialCapital={capital}
            accent={meta.accent}
            onResultUpdate={(newResult) => setDisplayResult(newResult)}
          />
        </div>
      </div>
    </div>
  )
}
