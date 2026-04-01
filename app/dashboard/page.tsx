'use client'

import { useState, useEffect } from 'react'
import Nav from '@/components/Nav'
import Dashboard from '@/components/Dashboard'

export default function DashboardPage() {
  const [isDark, setIsDark] = useState(false)

  // read saved preference on first load
  useEffect(() => {
    const saved = localStorage.getItem('theme')
    if (saved === 'dark') setIsDark(true)
  }, [])

  // apply + persist whenever isDark changes
  useEffect(() => {
    const html = document.documentElement
    if (isDark) {
      html.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      html.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [isDark])

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Nav isDark={isDark} onToggle={() => setIsDark(d => !d)} />
      <Dashboard />
    </div>
  )
}
