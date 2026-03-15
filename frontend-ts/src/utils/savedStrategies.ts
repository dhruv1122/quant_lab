import type { SavedStrategy } from '../types'

const KEY = 'quantlab_saved_strategies'

export function getSavedStrategies(): SavedStrategy[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || '[]')
  } catch {
    return []
  }
}

export function saveStrategy(s: SavedStrategy): void {
  const all = getSavedStrategies()
  // Replace if same id, else prepend
  const idx = all.findIndex(x => x.id === s.id)
  if (idx >= 0) all[idx] = s
  else all.unshift(s)
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function deleteStrategy(id: string): void {
  const all = getSavedStrategies().filter(s => s.id !== id)
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function getStrategyById(id: string): SavedStrategy | null {
  return getSavedStrategies().find(s => s.id === id) ?? null
}
