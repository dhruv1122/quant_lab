// ── Stock & Market Data ────────────────────────────────────────────────────────

export interface Stock {
  ticker: string
  name: string
  sector: string
}

export interface OHLCVData {
  date: string
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export type DataSource = 'live' | 'synthetic' | 'loading'

export interface StockDataResponse {
  ticker: string
  source: DataSource
  data: OHLCVData[]
  count: number
}

// ── Strategy Metadata ──────────────────────────────────────────────────────────

export type StrategyId = 'pairs' | 'trend' | 'meanrev' | 'momentum' | 'factor'

export interface StrategyMeta {
  id: StrategyId
  name: string
  icon: string
  accent: string
  complexity: number
  desc: string
  firms: string[]
}

// ── Saved Strategy ─────────────────────────────────────────────────────────────

export interface SavedStrategy {
  id: string
  name: string
  description: string
  code: string
  ticker: string
  result: BacktestResult
  explanation: string | null
  savedAt: string
  strategyId?: StrategyId   // which pre-built it was modified from (if any)
}

// ── Backtest Params ────────────────────────────────────────────────────────────

export interface BaseParams {
  initialCapital: number
  periodDays: number
}

export interface PairsParams extends BaseParams {
  ticker1: string
  ticker2: string
  zEntry: number
  zExit: number
  lookback: number
}

export interface TrendParams extends BaseParams {
  ticker: string
  shortWindow: number
  longWindow: number
}

export interface MeanRevParams extends BaseParams {
  ticker: string
  rsiPeriod: number
  oversold: number
  overbought: number
  useBollinger: boolean
}

export interface MomentumParams extends BaseParams {
  tickers: string[]
  lookback: number
  topPct: number
  bottomPct: number
  rebalanceFreq: number
}

export interface FactorParams extends BaseParams {
  tickers: string[]
  wMomentum: number
  wValue: number
  wVolatility: number
  wQuality: number
  rebalanceFreq: number
}

export interface AIStrategyParams {
  description: string
  ticker: string
  periodDays: number
  initialCapital: number
  apiKey: string
}

export type StrategyParams =
  | PairsParams
  | TrendParams
  | MeanRevParams
  | MomentumParams
  | FactorParams

// ── Backtest Result ────────────────────────────────────────────────────────────

export interface Trade {
  index: number
  type: 'buy' | 'sell' | 'close'
  price: number
  position: number
}

export interface BacktestResult {
  totalReturn: number
  total_return: number
  annualReturn: number
  annual_return: number
  sharpeRatio: number
  sharpe_ratio: number
  maxDrawdown: number
  max_drawdown: number
  calmarRatio: number
  calmar_ratio: number
  volatility: number
  winRate: number
  win_rate: number
  nTrades: number
  n_trades: number
  sortinoRatio: number
  sortino_ratio: number
  var95: number
  var_95: number
  finalValue: number
  final_value: number
  initialCapital: number
  initial_capital: number
  portfolioValues: number[]
  portfolio_values: number[]
  benchmark: number[]
  dates: string[]
  signals: number[]
  dataSource: DataSource
  data_source: DataSource
  ticker?: string
  ticker1?: string
  ticker2?: string
  prices?: number[]
  price1?: number[]
  price2?: number[]
  spread?: number[]
  zscore?: number[]
  rsi?: number[]
  shortMa?: number[]
  short_ma?: number[]
  longMa?: number[]
  long_ma?: number[]
  bbUpper?: number[]
  bb_upper?: number[]
  bbMid?: number[]
  bb_mid?: number[]
  bbLower?: number[]
  bb_lower?: number[]
  hedgeRatio?: number
  hedge_ratio?: number
  rSquared?: number
  r_squared?: number
  generatedCode?: string
  generated_code?: string
  strategyName?: string
  strategy_name?: string
  longStocks?: string[]
  long_stocks?: string[]
  shortStocks?: string[]
  short_stocks?: string[]
}

// ── Learn Content ──────────────────────────────────────────────────────────────

export interface MathFormula {
  label: string
  formula: string
  desc: string
}

export interface SignalRule {
  condition: string
  action: string
  reason: string
}

export interface Risk {
  title: string
  desc: string
}

export interface HistoricalExample {
  title: string
  desc: string
}

export interface LearnContent {
  overview: string
  intuition: string
  math: MathFormula[]
  signals: SignalRule[]
  risks: Risk[]
  examples: HistoricalExample[]
  firms: string[]
  papers: string[]
}

// ── App State ──────────────────────────────────────────────────────────────────

// saved:ID routes to a saved strategy page
export type PageId =
  | StrategyId
  | 'pairs_learn' | 'trend_learn' | 'meanrev_learn' | 'momentum_learn' | 'factor_learn'
  | 'home' | 'compare' | 'ailab'
  | `saved:${string}`

export interface AppState {
  page: PageId
  stocks: Stock[]
  dataSource: DataSource
}
