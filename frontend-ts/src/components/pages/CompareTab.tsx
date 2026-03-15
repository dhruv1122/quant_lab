import { useState } from 'react'
import { api } from '../../api/client'
import type { CustomCodeParams } from '../../api/client'
import { STRATEGY_META } from '../../content/learnContent'
import { COMPARE_COLORS } from '../../utils/colors'
import { getSavedStrategies } from '../../utils/savedStrategies'
import Banner from '../ui/Banner'
import NumberInput from '../ui/NumberInput'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { formatShortCurrency, METRIC_CONFIGS } from '../../utils/formatters'
import type { StrategyId, BacktestResult, DataSource } from '../../types'

const STOCKS = ["RELIANCE","TCS","HDFCBANK","INFY","ICICIBANK","SBIN","WIPRO","ONGC","ITC","MARUTI"]
const MULTI = STOCKS

const PERIOD_SUGGESTIONS = [{ label: '3M', value: 90 }, { label: '6M', value: 180 }, { label: '1Y', value: 365 }, { label: '2Y', value: 730 }]
const CAPITAL_SUGGESTIONS = [{ label: '₹10K', value: 10000 }, { label: '₹50K', value: 50000 }, { label: '₹1L', value: 100000 }, { label: '₹5L', value: 500000 }]

// Extra colors for saved strategies
const SAVED_COLORS = ['#06b6d4', '#84cc16', '#f97316', '#14b8a6', '#fb923c']

interface CompareItem {
  type: 'builtin' | 'saved'
  id: string
  name: string
  color: string
}

export default function CompareTab() {
  const savedStrategies = getSavedStrategies()

  const [selected, setSelected] = useState<CompareItem[]>([
    { type: 'builtin', id: 'trend', name: 'Trend Following', color: COMPARE_COLORS.trend },
    { type: 'builtin', id: 'meanrev', name: 'Mean Reversion', color: COMPARE_COLORS.meanrev },
  ])
  const [ticker, setTicker] = useState('RELIANCE')
  const [days, setDays] = useState(365)
  const [capital, setCapital] = useState(100_000)
  const [results, setResults] = useState<Record<string, BacktestResult>>({})
  const [loading, setLoading] = useState(false)
  const [source, setSource] = useState<DataSource>('loading')

  const toggleBuiltin = (id: StrategyId) => {
    const exists = selected.find(s => s.type === 'builtin' && s.id === id)
    if (exists) {
      setSelected(prev => prev.filter(s => !(s.type === 'builtin' && s.id === id)))
    } else if (selected.length < 5) {
      setSelected(prev => [...prev, { type: 'builtin', id, name: STRATEGY_META[id].name, color: COMPARE_COLORS[id] }])
    }
  }

  const toggleSaved = (savedId: string, name: string) => {
    const exists = selected.find(s => s.type === 'saved' && s.id === savedId)
    if (exists) {
      setSelected(prev => prev.filter(s => !(s.type === 'saved' && s.id === savedId)))
    } else if (selected.length < 5) {
      const colorIdx = selected.filter(s => s.type === 'saved').length % SAVED_COLORS.length
      setSelected(prev => [...prev, { type: 'saved', id: savedId, name, color: SAVED_COLORS[colorIdx] }])
    }
  }

  const runAll = async () => {
    setLoading(true)
    const newResults: Record<string, BacktestResult> = {}

    const base = { initialCapital: capital, periodDays: days }

    const builtinCalls: Record<StrategyId, () => Promise<BacktestResult>> = {
      pairs:    () => api.backtestPairs({ ...base, ticker1: ticker, ticker2: 'ONGC', zEntry: 2, zExit: 0.5, lookback: 60 }),
      trend:    () => api.backtestTrend({ ...base, ticker, shortWindow: 20, longWindow: 200 }),
      meanrev:  () => api.backtestMeanRev({ ...base, ticker, rsiPeriod: 14, oversold: 30, overbought: 70, useBollinger: true }),
      momentum: () => api.backtestMomentum({ ...base, tickers: MULTI, lookback: 252, topPct: 0.2, bottomPct: 0.2, rebalanceFreq: 21, periodDays: days * 2 }),
      factor:   () => api.backtestFactor({ ...base, tickers: MULTI, wMomentum: 0.25, wValue: 0.25, wVolatility: 0.25, wQuality: 0.25, rebalanceFreq: 21, periodDays: days * 2 }),
    }

    for (const item of selected) {
      try {
        if (item.type === 'builtin') {
          newResults[item.id] = await builtinCalls[item.id as StrategyId]()
        } else {
          // saved strategy — run with custom code
          const saved = savedStrategies.find(s => s.id === item.id)
          if (saved) {
            const params: CustomCodeParams = { code: saved.code, ticker, periodDays: days, initialCapital: capital, strategyName: saved.name }
            newResults[item.id] = await api.backtestCustom(params)
          }
        }
      } catch (e) {
        console.error(item.id, e)
      }
    }

    setResults(newResults)
    setSource((Object.values(newResults)[0]?.data_source as DataSource) ?? 'synthetic')
    setLoading(false)
  }

  const maxLen = Math.max(...Object.values(results).map(r => r?.portfolio_values?.length ?? 0))
  const chartData = Array.from({ length: maxLen }, (_, i) => {
    const row: Record<string, number> = { i }
    for (const [id, r] of Object.entries(results)) {
      if (r?.portfolio_values?.[i] !== undefined) row[id] = Math.round(r.portfolio_values[i])
    }
    return row
  })

  const colorMap = Object.fromEntries(selected.map(s => [s.id, s.color]))

  return (
    <div className="page-enter">
      <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Compare Strategies</div>
      <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 24 }}>
        Run up to 5 strategies — including your saved custom ones — on the same data.
      </div>
      {Object.keys(results).length > 0 && <Banner source={source}/>}

      {/* Strategy selector */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, marginBottom: 20, alignItems: 'start' }}>
        <div>
          {/* Built-in strategies */}
          <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '1px' }}>Pre-built Strategies</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
            {(Object.keys(STRATEGY_META) as StrategyId[]).map(id => {
              const s = STRATEGY_META[id]
              const active = selected.some(x => x.type === 'builtin' && x.id === id)
              return (
                <button key={id} onClick={() => toggleBuiltin(id)}
                  style={{ padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${active ? COMPARE_COLORS[id] + '55' : 'var(--border)'}`, background: active ? `${COMPARE_COLORS[id]}15` : 'transparent', color: active ? COMPARE_COLORS[id] : 'var(--text2)' }}>
                  {s.icon} {s.name}
                </button>
              )
            })}
          </div>

          {/* Saved strategies */}
          {savedStrategies.length > 0 && (
            <>
              <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '1px' }}>Your Saved Strategies</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {savedStrategies.map((s, idx) => {
                  const active = selected.some(x => x.type === 'saved' && x.id === s.id)
                  const color = SAVED_COLORS[idx % SAVED_COLORS.length]
                  return (
                    <button key={s.id} onClick={() => toggleSaved(s.id, s.name)}
                      style={{ padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: `1px solid ${active ? color + '55' : 'var(--border)'}`, background: active ? `${color}15` : 'transparent', color: active ? color : 'var(--text2)' }}>
                      ✦ {s.name}
                    </button>
                  )
                })}
              </div>
            </>
          )}
        </div>

        {/* Settings */}
        <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 16, minWidth: 220 }}>
          <div style={{ marginBottom: 12 }}>
            <div style={{ fontSize: 12, color: 'var(--text2)', marginBottom: 6 }}>Stock</div>
            <select value={ticker} onChange={e => setTicker(e.target.value)}
              style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, padding: '8px 10px', color: 'var(--text)', fontFamily: 'var(--mono)', fontSize: 12 }}>
              {STOCKS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <NumberInput label="Period" value={days} min={30} max={1460} step={1} suffix="days" suggestions={PERIOD_SUGGESTIONS} onChange={setDays}/>
          <NumberInput label="Capital" value={capital} min={1000} max={10000000} step={1000} prefix="₹" suggestions={CAPITAL_SUGGESTIONS} onChange={setCapital}/>
          <button onClick={runAll} disabled={loading || selected.length < 2}
            style={{ width: '100%', padding: '9px 0', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font)', border: '1px solid rgba(0,255,136,0.3)', background: 'rgba(0,255,136,0.15)', color: 'var(--accent)', opacity: selected.length < 2 ? 0.5 : 1, marginTop: 4 }}>
            {loading ? '⟳ Running...' : `▶ Compare ${selected.length} Strategies`}
          </button>
        </div>
      </div>

      {/* Selected pills */}
      {selected.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
          {selected.map(s => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '4px 10px', borderRadius: 6, fontSize: 11, fontFamily: 'var(--mono)', border: `1px solid ${s.color}44`, background: `${s.color}12`, color: s.color }}>
              <div style={{ width: 6, height: 6, borderRadius: '50%', background: s.color }}/>
              {s.name}
              <button onClick={() => setSelected(prev => prev.filter(x => x.id !== s.id))}
                style={{ background: 'transparent', border: 'none', color: s.color, cursor: 'pointer', fontSize: 13, padding: 0, lineHeight: 1, marginLeft: 2 }}>×</button>
            </div>
          ))}
        </div>
      )}

      {Object.keys(results).length > 0 && (
        <>
          {/* Chart */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 20, marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', marginBottom: 16, textTransform: 'uppercase', letterSpacing: '1px' }}>Portfolio Value Over Time</div>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
                <XAxis dataKey="i" tick={{ fill: 'var(--text3)', fontSize: 10 }} tickLine={false}/>
                <YAxis tick={{ fill: 'var(--text3)', fontSize: 10, fontFamily: 'var(--mono)' }} tickLine={false} tickFormatter={formatShortCurrency}/>
                <Tooltip contentStyle={{ background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, fontSize: 12 }} formatter={(v: number) => [formatShortCurrency(v), '']}/>
                <Legend wrapperStyle={{ fontSize: 12, fontFamily: 'var(--mono)' }}/>
                {selected.filter(s => results[s.id]).map(s => (
                  <Line key={s.id} type="monotone" dataKey={s.id} stroke={s.color} strokeWidth={2} dot={false} name={s.name}
                    strokeDasharray={s.type === 'saved' ? '6 3' : undefined}/>
                ))}
              </LineChart>
            </ResponsiveContainer>
            <div style={{ fontSize: 10, color: 'var(--text3)', fontFamily: 'var(--mono)', marginTop: 8 }}>
              — solid line = pre-built strategy &nbsp;·&nbsp; - - dashed line = custom saved strategy
            </div>
          </div>

          {/* Metrics table */}
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border)' }}>
                  <th style={{ padding: '12px 16px', textAlign: 'left', fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '1px' }}>Metric</th>
                  {selected.filter(s => results[s.id]).map(s => (
                    <th key={s.id} style={{ padding: '12px 16px', textAlign: 'right', fontSize: 12, fontWeight: 600, color: s.color }}>{s.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {METRIC_CONFIGS.map(({ key, label, format }) => (
                  <tr key={key} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '10px 16px', fontSize: 12, color: 'var(--text2)' }}>{label}</td>
                    {selected.filter(s => results[s.id]).map(s => {
                      const val = results[s.id]?.[key as keyof BacktestResult] as number ?? 0
                      const vals = selected.filter(x => results[x.id]).map(x => results[x.id]?.[key as keyof BacktestResult] as number ?? 0)
                      const best = key === 'max_drawdown' ? Math.min(...vals) : Math.max(...vals)
                      const isBest = val === best
                      return (
                        <td key={s.id} style={{ padding: '10px 16px', textAlign: 'right', fontSize: 13, fontFamily: 'var(--mono)', fontWeight: isBest ? 700 : 400, color: isBest ? s.color : 'var(--text)' }}>
                          {format(val)}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
