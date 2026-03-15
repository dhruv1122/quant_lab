interface Suggestion {
  label: string
  value: number
}

interface NumberInputProps {
  label: string
  value: number
  min?: number
  max?: number
  step?: number
  prefix?: string
  suffix?: string
  suggestions?: Suggestion[]
  onChange: (v: number) => void
  accent?: string
}

export default function NumberInput({
  label, value, min, max, step = 1, prefix, suffix,
  suggestions, onChange, accent = 'var(--accent)',
}: NumberInputProps) {
  const handleChange = (raw: string) => {
    const num = parseFloat(raw.replace(/,/g, ''))
    if (!isNaN(num)) {
      if (min !== undefined && num < min) return onChange(min)
      if (max !== undefined && num > max) return onChange(max)
      onChange(num)
    }
  }

  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <span style={{ fontSize: 12, color: 'var(--text2)' }}>{label}</span>
      </div>

      {/* Input box */}
      <div style={{ display: 'flex', alignItems: 'center', background: 'var(--bg3)', border: '1px solid var(--border2)', borderRadius: 8, overflow: 'hidden', marginBottom: suggestions ? 8 : 0, transition: 'border-color 0.15s' }}
        onFocus={() => {}} // handled by inner input
      >
        {prefix && (
          <span style={{ padding: '0 10px', fontSize: 13, fontFamily: 'var(--mono)', color: 'var(--text3)', background: 'var(--bg4)', borderRight: '1px solid var(--border)', alignSelf: 'stretch', display: 'flex', alignItems: 'center' }}>
            {prefix}
          </span>
        )}
        <input
          type="number"
          value={value}
          min={min}
          max={max}
          step={step}
          onChange={e => handleChange(e.target.value)}
          style={{
            flex: 1, padding: '9px 12px', background: 'transparent',
            border: 'none', outline: 'none', color: 'var(--text)',
            fontFamily: 'var(--mono)', fontSize: 13,
          }}
          onFocus={e => (e.currentTarget.parentElement!.style.borderColor = accent + '66')}
          onBlur={e => (e.currentTarget.parentElement!.style.borderColor = 'var(--border2)')}
        />
        {suffix && (
          <span style={{ padding: '0 10px', fontSize: 12, color: 'var(--text3)', fontFamily: 'var(--mono)' }}>
            {suffix}
          </span>
        )}
      </div>

      {/* Quick suggestion chips */}
      {suggestions && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {suggestions.map(s => (
            <button
              key={s.label}
              onClick={() => onChange(s.value)}
              style={{
                padding: '4px 10px', borderRadius: 6, fontSize: 11,
                fontWeight: 600, cursor: 'pointer',
                fontFamily: 'var(--mono)',
                border: value === s.value ? `1px solid ${accent}55` : '1px solid var(--border)',
                background: value === s.value ? `${accent}15` : 'transparent',
                color: value === s.value ? accent : 'var(--text3)',
                transition: 'all 0.12s',
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
