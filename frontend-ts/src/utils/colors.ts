import type { StrategyId } from '../types'

export const STRATEGY_ACCENTS: Record<StrategyId, string> = {
  pairs:    '#00ff88',
  trend:    '#3b82f6',
  meanrev:  '#f59e0b',
  momentum: '#8b5cf6',
  factor:   '#ec4899',
}

export const COMPARE_COLORS: Record<StrategyId, string> = {
  pairs:    '#00ff88',
  trend:    '#3b82f6',
  meanrev:  '#f59e0b',
  momentum: '#8b5cf6',
  factor:   '#ec4899',
}

export const THEME = {
  bg:        '#080d1a',
  bg2:       '#0d1424',
  bg3:       '#111c30',
  bg4:       '#162035',
  accent:    '#00ff88',
  red:       '#ff4444',
  amber:     '#f59e0b',
  blue:      '#3b82f6',
  purple:    '#8b5cf6',
  text:      '#e2e8f0',
  text2:     '#94a3b8',
  text3:     '#475569',
  border:    '#1e293b',
  border2:   '#253347',
}

export const hex = (color: string, alpha: number): string => {
  const a = Math.round(alpha * 255).toString(16).padStart(2, '0')
  return `${color}${a}`
}
