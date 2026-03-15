import { AppProvider, useApp } from './context/AppContext'
import Sidebar from './components/pages/Sidebar'
import Topbar from './components/pages/Topbar'
import HomeGrid from './components/pages/HomeGrid'
import StrategyPage from './components/pages/StrategyPage'
import CompareTab from './components/pages/CompareTab'
import AILab from './components/pages/AILab'
import SavedStrategyPage from './components/pages/SavedStrategyPage'
import type { StrategyId } from './types'

const STRATEGY_IDS: StrategyId[] = ['pairs', 'trend', 'meanrev', 'momentum', 'factor']

function AppContent() {
  const { page } = useApp()

  const renderPage = () => {
    if (page === 'home')    return <HomeGrid/>
    if (page === 'compare') return <CompareTab/>
    if (page === 'ailab')   return <AILab/>

    // Saved strategy page — e.g. 'saved:abc123'
    if (typeof page === 'string' && page.startsWith('saved:')) {
      const savedId = page.replace('saved:', '')
      return <SavedStrategyPage strategyId={savedId}/>
    }

    // Learn tab
    if (typeof page === 'string' && page.endsWith('_learn')) {
      const strategyId = page.replace('_learn', '') as StrategyId
      if (STRATEGY_IDS.includes(strategyId)) {
        return <StrategyPage strategyId={strategyId} initialTab="learn"/>
      }
    }

    // Backtest tab
    if (STRATEGY_IDS.includes(page as StrategyId)) {
      return <StrategyPage strategyId={page as StrategyId} initialTab="backtest"/>
    }

    return <HomeGrid/>
  }

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
      <Sidebar/>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <Topbar/>
        <main style={{ flex: 1, overflowY: 'auto', padding: 28 }}>
          {renderPage()}
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent/>
    </AppProvider>
  )
}
