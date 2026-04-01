'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useState } from 'react'

interface NavProps {
  isDark:   boolean
  onToggle: () => void
}

export default function Nav({ isDark, onToggle }: NavProps) {
  const path = usePathname()
  const [hovered, setHovered] = useState<string | null>(null)

  // useCallback prevents linkStyle from being recreated on every render
  const linkStyle = useCallback((href: string): React.CSSProperties => {
    const isActive  = path === href
    const isHovered = hovered === href

    return {
      fontSize:       13,
      fontWeight:     600,
      padding:        '6px 14px',
      borderRadius:   10,
      textDecoration: 'none',
      transition:     'background 0.15s, color 0.15s',
      background:     isActive
        ? 'var(--border)'
        : isHovered
          ? 'rgba(0,0,0,0.04)'
          : 'transparent',
      color: isActive ? 'var(--text)' : 'var(--muted)',
    }
  }, [path, hovered])

  return (
    <nav style={{
      position:       'sticky',
      top:             0,
      zIndex:          50,
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'space-between',
      padding:        '12px 20px',
      background:     'var(--card)',
      borderBottom:   '1px solid var(--border)',
    }}>

      {/* Logo + brand */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <div style={{
          width: 30, height: 30, borderRadius: 8,
          background: '#0f172a',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.5" fill="white" opacity="0.9"/>
            <rect x="9"   y="1.5" width="5.5" height="5.5" rx="1.5" fill="white" opacity="0.6"/>
            <rect x="1.5" y="9"   width="5.5" height="5.5" rx="1.5" fill="white" opacity="0.6"/>
            <rect x="9"   y="9"   width="5.5" height="5.5" rx="1.5" fill="white" opacity="0.4"/>
          </svg>
        </div>
        <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)', letterSpacing: '-0.01em' }}>
          Maintenance Hub
        </span>
      </div>

      {/* Nav links + dark toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Link
          href="/"
          style={linkStyle('/')}
          onMouseEnter={() => setHovered('/')}
          onMouseLeave={() => setHovered(null)}
        >
          Report Issue
        </Link>
        <Link
          href="/dashboard"
          style={linkStyle('/dashboard')}
          onMouseEnter={() => setHovered('/dashboard')}
          onMouseLeave={() => setHovered(null)}
        >
          Dashboard
        </Link>

        <div style={{ width: 1, height: 20, background: 'var(--border)', margin: '0 4px' }} />

        <button
          onClick={onToggle}
          aria-label="Toggle dark mode"
          style={{
            width: 34, height: 34, borderRadius: 9,
            border:     '1px solid var(--border)',
            background: 'var(--bg)',
            color:      'var(--muted)',
            cursor:     'pointer',
            display:    'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => (e.currentTarget.style.background = 'var(--border)')}
          onMouseLeave={e => (e.currentTarget.style.background = 'var(--bg)')}
        >
          {isDark ? (
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <circle cx="7.5" cy="7.5" r="2.8" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M7.5 1.5V3M7.5 12v1.5M13.5 7.5H12M3 7.5H1.5M11.7 3.3l-1.05 1.05M4.35 10.65l-1.05 1.05M11.7 11.7l-1.05-1.05M4.35 4.35l-1.05-1.05"
                stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
              <path d="M12.5 8.2A5.5 5.5 0 016.8 2.5 5 5 0 1012.5 8.2z"
                stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          )}
        </button>
      </div>
    </nav>
  )
}
