import { useApp } from '../../context/AppContext'
import type { PageId } from '../../types'

interface NavItemProps {
  id: PageId
  label: string
  icon: React.ReactNode
  accent?: string
}

function NavItem({ id, label, icon, accent }: NavItemProps) {
  const { page, setPage } = useApp()
  const isActive = page === id

  const style: React.CSSProperties = accent
    ? {
        background: isActive ? `${accent}15` : 'transparent',
        borderColor: isActive ? `${accent}44` : 'transparent',
        color: isActive ? accent : 'var(--text2)',
      }
    : {
        background: isActive ? 'var(--accent-dim)' : 'transparent',
        borderColor: isActive ? 'rgba(0,255,136,0.2)' : 'transparent',
        color: isActive ? 'var(--accent)' : 'var(--text2)',
      }

  return (
    <button
      onClick={() => setPage(id)}
      style={{
        width: '100%', display: 'flex', alignItems: 'center', gap: 10,
        padding: '9px 10px', borderRadius: 8, cursor: 'pointer',
        fontSize: 13, fontWeight: 500, border: '1px solid', textAlign: 'left',
        fontFamily: 'var(--font)', transition: 'all 0.15s', ...style,
      }}
      onMouseEnter={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = 'var(--bg3)'; (e.currentTarget as HTMLElement).style.color = 'var(--text)' } }}
      onMouseLeave={e => { if (!isActive) { (e.currentTarget as HTMLElement).style.background = style.background as string; (e.currentTarget as HTMLElement).style.color = style.color as string } }}
    >
      <span style={{ opacity: isActive ? 1 : 0.6, width: 16, height: 16, display: 'flex', alignItems: 'center' }}>{icon}</span>
      {label}
    </button>
  )
}

const Label = ({ children }: { children: string }) => (
  <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: '1.5px', padding: '0 10px', margin: '12px 0 6px', textTransform: 'uppercase' }}>
    {children}
  </div>
)

export default function Sidebar() {
  return (
    <aside style={{ width: 200, background: 'var(--bg2)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
      {/* Logo */}
      <div style={{ padding: '18px 16px 14px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, background: 'var(--accent)', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg viewBox="0 0 16 16" fill="none" style={{ width: 16, height: 16 }}>
              <polyline points="1,11 5,7 8,9 11,4 15,6" stroke="#080d1a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700, color: 'var(--text)' }}>QuantLab</div>
            <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', marginTop: 2 }}>NSE INDIA · v1.0</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: '14px 8px', display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Label>Platform</Label>
        <NavItem id="home" label="Home" icon={
          <svg viewBox="0 0 16 16" fill="none" style={{ width: 16, height: 16 }}>
            <rect x="1" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            <rect x="9" y="1" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            <rect x="1" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
            <rect x="9" y="9" width="6" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.5"/>
          </svg>
        }/>
        <NavItem id="compare" label="Compare" icon={
          <svg viewBox="0 0 16 16" fill="none" style={{ width: 16, height: 16 }}>
            <polyline points="1,12 4,7 7,9 10,4 13,6 15,3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        }/>
        <div style={{ height: 1, background: 'var(--border)', margin: '10px 4px' }}/>
        <Label>AI</Label>
        <NavItem id="ailab" label="AI Strategy Lab" accent="#8b5cf6" icon={
          <svg viewBox="0 0 16 16" fill="none" style={{ width: 16, height: 16 }}>
            <circle cx="8" cy="8" r="2.5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M8 1v2M8 13v2M1 8h2M13 8h2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
        }/>
      </nav>

      <div style={{ padding: '12px 8px', borderTop: '1px solid var(--border)' }}>
        <div style={{ fontSize: 10, fontFamily: 'var(--mono)', color: 'var(--text3)', padding: '0 10px' }}>FastAPI + React · TypeScript</div>
      </div>
    </aside>
  )
}
