import { ReactNode } from 'react'

interface PanelProps {
  title?: string
  children: ReactNode
  style?: React.CSSProperties
}

export default function Panel({ title, children, style }: PanelProps) {
  return (
    <div style={{ background: 'var(--bg2)', border: '1px solid var(--border)', borderRadius: 12, padding: 20, ...style }}>
      {title && (
        <div style={{ fontSize: 11, fontFamily: 'var(--mono)', color: 'var(--text3)', letterSpacing: '1.5px', textTransform: 'uppercase', marginBottom: 16 }}>
          {title}
        </div>
      )}
      {children}
    </div>
  )
}
