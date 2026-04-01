'use client'

import { useEffect, useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import {
  PROPERTIES, STATUS_OPTIONS, URGENCY_OPTIONS,
  URGENCY_STYLE, STATUS_STYLE, exportToCSV, formatDate,
} from '@/lib/utils'
import { IssueRecord, Status, Urgency } from '@/types'

export default function Dashboard() {
  const [issues, setIssues]       = useState<IssueRecord[]>([])
  const [loading, setLoading]     = useState(true)
  const [propFilter, setProp]     = useState('All')
  const [urgFilter, setUrg]       = useState<Urgency | 'All'>('All')
  const [statusFilter, setStatus] = useState<Status | 'All'>('All')
  const [search, setSearch]       = useState('')
  const [updating, setUpdating]   = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)

  const fetchIssues = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('issues')
      .select('*')
      .order('created_at', { ascending: false })

    if (!error && data) setIssues(data as IssueRecord[])
    setLoading(false)
  }, [])

  useEffect(() => { fetchIssues() }, [fetchIssues])

  const updateStatus = async (id: string, status: Status) => {
    setUpdating(id)
    const { error } = await supabase
      .from('issues')
      .update({ status })
      .eq('id', id)

    if (!error) {
      setIssues(prev => prev.map(i => i.id === id ? { ...i, status } : i))
      setStatusError(null)
    } else {
      console.error('Status update error:', error.message)
      setStatusError('Failed to update status. Please refresh and try again.')
    }
    setUpdating(null)
  }

  // filtered list
  const filtered = issues.filter(i => {
    if (propFilter !== 'All'   && i.property !== propFilter) return false
    if (urgFilter  !== 'All'   && i.urgency  !== urgFilter)  return false
    if (statusFilter !== 'All' && i.status   !== statusFilter) return false
    if (search) {
      const q = search.toLowerCase()
      return (
        i.ticket_id?.toLowerCase().includes(q)   ||
        i.property.toLowerCase().includes(q)    ||
        i.category.toLowerCase().includes(q)    ||
        i.description.toLowerCase().includes(q)
      )
    }
    return true
  })

  // stat counts
  const counts = {
    open:       issues.filter(i => i.status === 'Open').length,
    inProgress: issues.filter(i => i.status === 'In Progress').length,
    resolved:   issues.filter(i => i.status === 'Resolved').length,
    high:       issues.filter(i => i.urgency === 'High').length,
  }

  const clearFilters = () => {
    setProp('All'); setUrg('All'); setStatus('All'); setSearch('')
  }
  const hasFilters = propFilter !== 'All' || urgFilter !== 'All' || statusFilter !== 'All' || search

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '32px 16px 80px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 22, fontWeight: 700, color: 'var(--text)', margin: 0, letterSpacing: '-0.01em' }}>
            Issue Dashboard
          </h1>
          <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>
            {issues.length} total · {counts.open} open · {counts.inProgress} in progress · {counts.resolved} resolved
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={fetchIssues}
            style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '8px 16px', cursor: 'pointer' }}>
            Refresh
          </button>
          <button
            onClick={() => exportToCSV(filtered)}
            disabled={filtered.length === 0}
            style={{ fontSize: 13, fontWeight: 600, color: '#fff', background: '#0f172a', border: 'none', borderRadius: 10, padding: '8px 16px', cursor: filtered.length ? 'pointer' : 'not-allowed', opacity: filtered.length ? 1 : 0.5, display: 'flex', alignItems: 'center', gap: 6 }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2v7M7 9L4.5 6.5M7 9L9.5 6.5" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 11h10" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Open',        value: counts.open,       bg: '#f1f5f9', text: '#0f172a' },
          { label: 'In Progress', value: counts.inProgress, bg: '#eff6ff', text: '#1d4ed8' },
          { label: 'Resolved',    value: counts.resolved,   bg: '#f0fdf4', text: '#15803d' },
          { label: 'High Urgency',value: counts.high,       bg: '#fef2f2', text: '#dc2626' },
        ].map(s => (
          <div key={s.label} style={{ background: s.bg, borderRadius: 14, padding: '14px 16px' }}>
            <p style={{ fontSize: 12, fontWeight: 600, color: s.text, margin: 0, opacity: 0.8 }}>{s.label}</p>
            <p style={{ fontSize: 28, fontWeight: 700, color: s.text, margin: '2px 0 0' }}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Status update error banner */}
      {statusError && (
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: '#fef2f2', border: '1px solid #fecaca',
          borderRadius: 12, padding: '10px 16px', marginBottom: 16,
        }}>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" style={{ flexShrink: 0 }}>
            <circle cx="7.5" cy="7.5" r="6.5" stroke="#ef4444" strokeWidth="1.3"/>
            <path d="M7.5 4.5v4M7.5 10.5v.5" stroke="#ef4444" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          <span style={{ fontSize: 13, color: '#b91c1c', flex: 1 }}>{statusError}</span>
          <button onClick={() => setStatusError(null)}
            style={{ fontSize: 18, lineHeight: 1, color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px' }}>
            ×
          </button>
        </div>
      )}

      {/* Filters row */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"
            style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)', pointerEvents: 'none' }}>
            <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.3"/>
            <path d="M9.5 9.5L12 12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            placeholder="Search ticket, property, category…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', padding: '9px 14px 9px 34px',
              borderRadius: 10, border: '1px solid var(--border)',
              background: 'var(--card)', color: 'var(--text)',
              fontSize: 13, outline: 'none',
            }}
          />
        </div>

        {/* Property filter */}
        <select value={propFilter} onChange={e => setProp(e.target.value)}
          style={{ padding: '9px 32px 9px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 13, outline: 'none', cursor: 'pointer', appearance: 'none', minWidth: 150 }}>
          <option value="All">All properties</option>
          {PROPERTIES.map(p => <option key={p}>{p}</option>)}
        </select>

        {/* Urgency filter */}
        <select value={urgFilter} onChange={e => setUrg(e.target.value as Urgency | 'All')}
          style={{ padding: '9px 32px 9px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 13, outline: 'none', cursor: 'pointer', appearance: 'none', minWidth: 130 }}>
          <option value="All">All urgency</option>
          {URGENCY_OPTIONS.map(u => <option key={u}>{u}</option>)}
        </select>

        {/* Status filter */}
        <select value={statusFilter} onChange={e => setStatus(e.target.value as Status | 'All')}
          style={{ padding: '9px 32px 9px 12px', borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)', fontSize: 13, outline: 'none', cursor: 'pointer', appearance: 'none', minWidth: 130 }}>
          <option value="All">All statuses</option>
          {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
        </select>

        {hasFilters && (
          <button onClick={clearFilters}
            style={{ fontSize: 13, fontWeight: 600, color: '#ef4444', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '9px 14px', cursor: 'pointer', whiteSpace: 'nowrap' }}>
            Clear filters
          </button>
        )}
      </div>

      {/* Table */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--muted)', fontSize: 14 }}>
          Loading issues…
        </div>
      ) : filtered.length === 0 ? (
        <div style={{
          textAlign: 'center', padding: '60px 0',
          background: 'var(--card)', borderRadius: 16, border: '1px solid var(--border)',
        }}>
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" style={{ margin: '0 auto 12px', display: 'block', color: 'var(--border)' }}>
            <circle cx="20" cy="20" r="18" stroke="currentColor" strokeWidth="2"/>
            <path d="M14 26s2-4 6-4 6 4 6 4M15 16v1M25 16v1" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: 0 }}>No issues found</p>
          {hasFilters && (
            <button onClick={clearFilters}
              style={{ marginTop: 10, fontSize: 13, fontWeight: 600, color: 'var(--text)', background: 'var(--border)', border: 'none', borderRadius: 9, padding: '6px 16px', cursor: 'pointer' }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: 'var(--bg)', borderBottom: '1px solid var(--border)' }}>
                  {['Ticket #', 'Property', 'Category', 'Urgency', 'Description', 'Photo', 'Date', 'Status'].map(h => (
                    <th key={h} style={{
                      padding: '11px 16px', textAlign: 'left',
                      fontSize: 11, fontWeight: 700,
                      color: 'var(--muted)',
                      textTransform: 'uppercase', letterSpacing: '0.06em',
                      whiteSpace: 'nowrap',
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((issue, idx) => {
                  const urg = URGENCY_STYLE[issue.urgency as Urgency]
                  const st  = STATUS_STYLE[issue.status  as Status]
                  const isLast = idx === filtered.length - 1

                  return (
                    <tr
                      key={issue.id}
                      style={{
                        borderBottom: isLast ? 'none' : '1px solid var(--border)',
                        transition: 'background 0.1s',
                      }}
                      onMouseEnter={e  => (e.currentTarget.style.background = 'var(--bg)')}
                      onMouseLeave={e  => (e.currentTarget.style.background = 'transparent')}
                    >
                      {/* Ticket # */}
                      <td style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>
                        <span style={{
                          fontFamily: 'monospace', fontWeight: 700,
                          fontSize: 13, color: 'var(--text)',
                          background: 'var(--bg)',
                          border: '1px solid var(--border)',
                          borderRadius: 6, padding: '2px 8px',
                        }}>
                          {issue.ticket_id}
                        </span>
                      </td>

                      {/* Property */}
                      <td style={{ padding: '13px 16px', color: 'var(--text)', fontWeight: 500, whiteSpace: 'nowrap' }}>
                        {issue.property}
                      </td>

                      {/* Category */}
                      <td style={{ padding: '13px 16px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                        {issue.category}
                      </td>

                      {/* Urgency — color-coded badge */}
                      <td style={{ padding: '13px 16px' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5,
                          background: urg.bg, color: urg.text,
                          fontSize: 12, fontWeight: 700,
                          padding: '3px 10px', borderRadius: 20,
                          whiteSpace: 'nowrap',
                        }}>
                          <span style={{ width: 6, height: 6, borderRadius: '50%', background: urg.dot, flexShrink: 0 }} />
                          {issue.urgency}
                        </span>
                      </td>

                      {/* Description — truncated */}
                      <td style={{
                        padding: '13px 16px', color: 'var(--muted)',
                        maxWidth: 220, overflow: 'hidden',
                        textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                      }} title={issue.description}>
                        {issue.description}
                      </td>

                      {/* Photo thumbnail */}
                      <td style={{ padding: '13px 16px' }}>
                        {issue.photo_url ? (
                          <a href={issue.photo_url} target="_blank" rel="noopener noreferrer"
                            title="Click to view full photo"
                            style={{ display: 'block', width: 44, height: 44, flexShrink: 0 }}>
                            <img
                              src={issue.photo_url}
                              alt="Issue photo"
                              style={{
                                width: 44, height: 44,
                                objectFit: 'cover',
                                borderRadius: 8,
                                border: '1px solid var(--border)',
                                display: 'block',
                                transition: 'opacity 0.15s',
                              }}
                              onMouseEnter={e => (e.currentTarget.style.opacity = '0.8')}
                              onMouseLeave={e => (e.currentTarget.style.opacity = '1')}
                            />
                          </a>
                        ) : (
                          <span style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: 44, height: 44,
                            borderRadius: 8,
                            border: '1px dashed var(--border)',
                            color: 'var(--muted)',
                          }}>
                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                              <rect x="1" y="1" width="14" height="14" rx="3" stroke="currentColor" strokeWidth="1.2"/>
                              <path d="M1 11l4-4 3 3 2-2 5 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                            </svg>
                          </span>
                        )}
                      </td>

                      {/* Date */}
                      <td style={{ padding: '13px 16px', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                        {formatDate(issue.created_at)}
                      </td>

                      {/* Status dropdown */}
                      <td style={{ padding: '13px 16px' }}>
                        <div style={{ position: 'relative' }}>
                          <select
                            value={issue.status}
                            disabled={updating === issue.id}
                            onChange={e => updateStatus(issue.id, e.target.value as Status)}
                            style={{
                              background: st.bg,
                              color: st.text,
                              fontSize: 12,
                              fontWeight: 700,
                              border: 'none',
                              borderRadius: 8,
                              padding: '5px 26px 5px 10px',
                              cursor: updating === issue.id ? 'wait' : 'pointer',
                              outline: 'none',
                              appearance: 'none',
                              WebkitAppearance: 'none',
                              opacity: updating === issue.id ? 0.6 : 1,
                              transition: 'opacity 0.2s',
                            }}
                          >
                            {STATUS_OPTIONS.map(s => (
                              <option key={s} value={s} style={{ background: 'var(--card)', color: 'var(--text)' }}>
                                {s}
                              </option>
                            ))}
                          </select>
                          {updating !== issue.id && (
                            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"
                              style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: st.text }}>
                              <path d="M2 3.5l3 3 3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Table footer */}
          <div style={{
            padding: '10px 16px',
            borderTop: '1px solid var(--border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            background: 'var(--bg)',
          }}>
            <span style={{ fontSize: 12, color: 'var(--muted)' }}>
              Showing {filtered.length} of {issues.length} issues
            </span>
            {hasFilters && (
              <span style={{ fontSize: 12, color: 'var(--muted)' }}>
                Filters active
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
