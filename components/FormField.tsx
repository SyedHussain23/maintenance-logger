import { ReactNode } from 'react'

interface Props {
  label:    string
  htmlFor?: string   // links label to input — clicking label focuses input
  optional?: boolean
  error?:   string
  children: ReactNode
}

export default function FormField({ label, htmlFor, optional, error, children }: Props) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label
        htmlFor={htmlFor}
        style={{
          fontSize:   13,
          fontWeight: 600,
          color:      'var(--text)',
          cursor:     htmlFor ? 'pointer' : 'default',
        }}
      >
        {label}
        {optional && (
          <span style={{ fontSize: 12, fontWeight: 400, color: 'var(--muted)', marginLeft: 6 }}>
            optional
          </span>
        )}
      </label>

      {children}

      {error && (
        <div
          style={{ display: 'flex', alignItems: 'center', gap: 5 }}
          className="animate-slide-down"
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <circle cx="6.5" cy="6.5" r="5.5" stroke="#ef4444" strokeWidth="1.2"/>
            <path d="M6.5 4v3M6.5 9v.5" stroke="#ef4444" strokeWidth="1.2" strokeLinecap="round"/>
          </svg>
          <span style={{ fontSize: 12, color: '#ef4444' }}>{error}</span>
        </div>
      )}
    </div>
  )
}
