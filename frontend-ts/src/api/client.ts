import type {
  Stock, StockDataResponse, BacktestResult,
  PairsParams, TrendParams, MeanRevParams,
  MomentumParams, FactorParams, AIStrategyParams,
} from '../types'

const BASE = 'http://localhost:8000'

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`)
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(err.detail || `HTTP ${res.status}`)
  }
  return res.json() as Promise<T>
}

const toSnake = {
  pairs: (p: PairsParams) => ({
    ticker1: p.ticker1, ticker2: p.ticker2, period_days: p.periodDays,
    z_entry: p.zEntry, z_exit: p.zExit, lookback: p.lookback,
    initial_capital: p.initialCapital,
  }),
  trend: (p: TrendParams) => ({
    ticker: p.ticker, period_days: p.periodDays,
    short_window: p.shortWindow, long_window: p.longWindow,
    initial_capital: p.initialCapital,
  }),
  meanrev: (p: MeanRevParams) => ({
    ticker: p.ticker, period_days: p.periodDays,
    rsi_period: p.rsiPeriod, oversold: p.oversold, overbought: p.overbought,
    use_bollinger: p.useBollinger, initial_capital: p.initialCapital,
  }),
  momentum: (p: MomentumParams) => ({
    tickers: p.tickers, period_days: p.periodDays, lookback: p.lookback,
    top_pct: p.topPct, bottom_pct: p.bottomPct,
    rebalance_freq: p.rebalanceFreq, initial_capital: p.initialCapital,
  }),
  factor: (p: FactorParams) => ({
    tickers: p.tickers, period_days: p.periodDays,
    w_momentum: p.wMomentum, w_value: p.wValue,
    w_volatility: p.wVolatility, w_quality: p.wQuality,
    rebalance_freq: p.rebalanceFreq, initial_capital: p.initialCapital,
  }),
}

export interface CustomCodeParams {
  code: string
  ticker: string
  periodDays: number
  initialCapital: number
  strategyName?: string
}

export const api = {
  getStocks: (): Promise<{ stocks: Stock[] }> => get('/api/stocks'),
  getStockData: (ticker: string, days: number): Promise<StockDataResponse> =>
    get(`/api/data/${ticker}?period_days=${days}`),

  backtestPairs:     (p: PairsParams):    Promise<BacktestResult> => post('/api/backtest/pairs',     toSnake.pairs(p)),
  backtestTrend:     (p: TrendParams):    Promise<BacktestResult> => post('/api/backtest/trend',     toSnake.trend(p)),
  backtestMeanRev:   (p: MeanRevParams):  Promise<BacktestResult> => post('/api/backtest/meanrev',   toSnake.meanrev(p)),
  backtestMomentum:  (p: MomentumParams): Promise<BacktestResult> => post('/api/backtest/momentum',  toSnake.momentum(p)),
  backtestFactor:    (p: FactorParams):   Promise<BacktestResult> => post('/api/backtest/factor',    toSnake.factor(p)),

  // Custom code execution
  backtestCustom: (p: CustomCodeParams): Promise<BacktestResult> =>
    post('/api/backtest/custom', {
      code: p.code,
      ticker: p.ticker,
      period_days: p.periodDays,
      initial_capital: p.initialCapital,
      strategy_name: p.strategyName,
    }),

  // Claude code explanation
  explainCode: (code: string): Promise<{ explanation: string }> =>
    post('/api/explain/code', { code }),

  aiStrategy: (p: AIStrategyParams): Promise<BacktestResult> =>
    post('/api/ai/strategy', {
      description: p.description,
      ticker: p.ticker,
      period_days: p.periodDays,
      initial_capital: p.initialCapital,
    }),
}
