import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import type { Stock, PageId, DataSource } from '../types'
import { api } from '../api/client'

// ── Context Shape ──────────────────────────────────────────────────────────────

interface AppContextType {
  // Navigation
  page: PageId
  setPage: (page: PageId) => void

  // Stock data
  stocks: Stock[]
  stocksLoading: boolean

  // Global data source state
  dataSource: DataSource
  setDataSource: (source: DataSource) => void
}

// ── Context Creation ───────────────────────────────────────────────────────────

const AppContext = createContext<AppContextType | null>(null)

// ── Provider ───────────────────────────────────────────────────────────────────

export function AppProvider({ children }: { children: ReactNode }) {
  const [page, setPage] = useState<PageId>('home')
  const [stocks, setStocks] = useState<Stock[]>([])
  const [stocksLoading, setStocksLoading] = useState(true)
  const [dataSource, setDataSource] = useState<DataSource>('loading')

  useEffect(() => {
    api.getStocks()
      .then((res) => setStocks(res.stocks))
      .catch(() => setStocks([]))
      .finally(() => setStocksLoading(false))
  }, [])

  const value: AppContextType = {
    page,
    setPage,
    stocks,
    stocksLoading,
    dataSource,
    setDataSource,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

// ── Hook ───────────────────────────────────────────────────────────────────────

export function useApp(): AppContextType {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
