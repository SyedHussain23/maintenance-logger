import { supabase } from './supabase'
import { IssueRecord, Urgency, Status, Property } from '@/types'

// ─── Ticket ID ────────────────────────────────────────────────────────────────
// Queries the highest existing ticket, increments by 1.
// Robust against gaps — always gives the next number correctly.
export async function generateTicketId(): Promise<string> {
  const { data } = await supabase
    .from('issues')
    .select('ticket_id')
    .order('ticket_id', { ascending: false })
    .limit(1)

  if (!data || data.length === 0) return 'MNT-0001'

  const last  = data[0].ticket_id as string           // e.g. "MNT-0007"
  const num   = parseInt(last.replace('MNT-', ''), 10) // 7
  const next  = String(num + 1).padStart(4, '0')       // "0008"
  return `MNT-${next}`
}

// ─── Urgency styling ──────────────────────────────────────────────────────────
export const URGENCY_STYLE: Record<Urgency, { bg: string; text: string; dot: string }> = {
  Low:    { bg: '#f0fdf4', text: '#15803d', dot: '#22c55e' },
  Medium: { bg: '#fefce8', text: '#a16207', dot: '#eab308' },
  High:   { bg: '#fef2f2', text: '#dc2626', dot: '#ef4444' },
}

// ─── Status styling ───────────────────────────────────────────────────────────
export const STATUS_STYLE: Record<Status, { bg: string; text: string }> = {
  'Open':        { bg: '#f1f5f9', text: '#475569' },
  'In Progress': { bg: '#eff6ff', text: '#1d4ed8' },
  'Resolved':    { bg: '#f0fdf4', text: '#15803d' },
}

// ─── CSV export ───────────────────────────────────────────────────────────────
export function exportToCSV(records: IssueRecord[]) {
  const headers = ['Ticket #', 'Property', 'Category', 'Urgency', 'Description', 'Status', 'Date Submitted', 'Photo']
  const rows = records.map(r => [
    r.ticket_id ?? '',
    r.property,
    r.category,
    r.urgency,
    r.description,
    r.status,
    new Date(r.created_at).toLocaleString(),
    r.photo_url ?? '',
  ])

  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = `maintenance-issues-${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

// ─── Format date ──────────────────────────────────────────────────────────────
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-GB', {
    day:   '2-digit',
    month: 'short',
    year:  'numeric',
  })
}

// ─── Constants ────────────────────────────────────────────────────────────────
export const PROPERTIES: Property[] = [
  'Palm Villa A',
  'Marina Heights 3B',
  'Downtown Suite 7',
  'JBR Studio 12',
  'Business Bay Loft',
]

export const CATEGORIES = [
  'Plumbing',
  'Electrical',
  'AC/HVAC',
  'Furniture',
  'Cleaning',
  'Other',
]

export const URGENCY_OPTIONS: Urgency[]  = ['Low', 'Medium', 'High']
export const STATUS_OPTIONS:  Status[]   = ['Open', 'In Progress', 'Resolved']
