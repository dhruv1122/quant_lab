import { useState, useCallback } from 'react'
import { api } from '../api/client'
import { useApp } from '../context/AppContext'
import type {
  BacktestResult,
  StrategyId,
  PairsParams,
  TrendParams,
  MeanRevParams,
  MomentumParams,
  FactorParams,
  AIStrategyParams,
} from '../types'

interface UseBacktestReturn {
  result: BacktestResult | null
  loading: boolean
  error: string | null
  run: (params: unknown) => Promise<void>
  reset: () => void
}

// ── Strategy Runner Map ────────────────────────────────────────────────────────

type StrategyRunner = (params: unknown) => Promise<BacktestResult>

const RUNNERS: Record<StrategyId, StrategyRunner> = {
  pairs:    (p) => api.backtestPairs(p as PairsParams),
  trend:    (p) => api.backtestTrend(p as TrendParams),
  meanrev:  (p) => api.backtestMeanRev(p as MeanRevParams),
  momentum: (p) => api.backtestMomentum(p as MomentumParams),
  factor:   (p) => api.backtestFactor(p as FactorParams),
}

// ── Hook ───────────────────────────────────────────────────────────────────────

export function useBacktest(strategyId: StrategyId): UseBacktestReturn {
  const [result, setResult] = useState<BacktestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { setDataSource } = useApp()

  const run = useCallback(async (params: unknown) => {
    setLoading(true)
    setError(null)
    setDataSource('loading')

    try {
      const runner = RUNNERS[strategyId]
      if (!runner) throw new Error(`Unknown strategy: ${strategyId}`)

      const res = await runner(params)
      setResult(res)
      setDataSource(res.data_source ?? 'synthetic')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setError(message)
      setDataSource('synthetic')
    } finally {
      setLoading(false)
    }
  }, [strategyId, setDataSource])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { result, loading, error, run, reset }
}

// ── AI Strategy Hook ───────────────────────────────────────────────────────────

interface UseAIStrategyReturn {
  result: BacktestResult | null
  loading: boolean
  error: string | null
  run: (params: AIStrategyParams) => Promise<void>
  reset: () => void
}

export function useAIStrategy(): UseAIStrategyReturn {
  const [result, setResult] = useState<BacktestResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { setDataSource } = useApp()

  const run = useCallback(async (params: AIStrategyParams) => {
    setLoading(true)
    setError(null)
    setDataSource('loading')

    try {
      const res = await api.aiStrategy(params)
      setResult(res)
      setDataSource(res.data_source ?? 'synthetic')
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error'
      setError(message)
      setDataSource('synthetic')
    } finally {
      setLoading(false)
    }
  }, [setDataSource])

  const reset = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { result, loading, error, run, reset }
}
