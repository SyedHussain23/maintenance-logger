'use client'

import { useState, useRef, useCallback } from 'react'
import { supabase } from '@/lib/supabase'
import { generateTicketId, PROPERTIES, CATEGORIES, URGENCY_OPTIONS, URGENCY_STYLE } from '@/lib/utils'
import { IssueFormData, FormErrors, Urgency, Category } from '@/types'
import FormField from './FormField'

const INITIAL: IssueFormData = {
  property:    '',
  category:    '',
  urgency:     '',
  description: '',
}

function inputStyle(hasError?: string): React.CSSProperties {
  return {
    width:        '100%',
    padding:      '10px 14px',
    borderRadius: 12,
    border:       `1px solid ${hasError ? '#f87171' : 'var(--border)'}`,
    background:   hasError ? 'rgba(239,68,68,0.05)' : 'var(--bg)',
    color:        'var(--text)',
    fontSize:     14,
    outline:      'none',
    transition:   'border-color 0.15s, box-shadow 0.15s',
    WebkitAppearance: 'none' as const,
  }
}

function formatFileSize(bytes: number) {
  if (bytes < 1024)           return `${bytes} B`
  if (bytes < 1024 * 1024)    return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export default function SubmitForm() {
  const [form, setForm]           = useState<IssueFormData>(INITIAL)
  const [errors, setErrors]       = useState<FormErrors>({})
  const [photo, setPhoto]         = useState<File | null>(null)
  const [preview, setPreview]     = useState<string | null>(null)
  const [isDragging, setDragging] = useState(false)
  const [loading, setLoading]     = useState(false)
  const [ticket, setTicket]       = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const set = (field: keyof IssueFormData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      setForm(f => ({ ...f, [field]: e.target.value }))
      setErrors(prev => ({ ...prev, [field]: undefined }))
    }

  const validate = useCallback((): FormErrors => {
    const e: FormErrors = {}
    if (!form.property)            e.property    = 'Select a property'
    if (!form.category)            e.category    = 'Select a category'
    if (!form.urgency)             e.urgency     = 'Select urgency level'
    if (!form.description.trim())  e.description = 'Description is required'
    else if (form.description.trim().length < 10)
                                   e.description = 'Please provide at least 10 characters'
    return e
  }, [form])

  const processPhoto = (f: File) => {
    if (f.size > 10 * 1024 * 1024) { alert('Max file size is 10 MB'); return }
    setPhoto(f)
    if (f.type.startsWith('image/')) {
      const r = new FileReader()
      r.onload = ev => setPreview(ev.target?.result as string)
      r.readAsDataURL(f)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    const f = e.dataTransfer.files[0]
    if (f) processPhoto(f)
  }

  const removePhoto = (e: React.MouseEvent) => {
    e.stopPropagation()
    setPhoto(null)
    setPreview(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)

    const errs = validate()
    if (Object.keys(errs).length) {
      setErrors(errs)
      const firstKey = Object.keys(errs)[0]
      const firstEl = document.getElementById(firstKey)
      firstEl?.focus()
      firstEl?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }

    setLoading(true)
    try {
      // upload photo if provided
      let photo_url: string | null = null
      if (photo) {
        const ext  = photo.name.split('.').pop()
        const path = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
        const { error: upErr } = await supabase.storage
          .from('issue-photos')
          .upload(path, photo, { cacheControl: '3600', upsert: false })
        if (!upErr) {
          const { data } = supabase.storage.from('issue-photos').getPublicUrl(path)
          photo_url = data.publicUrl
        } else {
          console.error('Photo upload error:', upErr.message)
        }
      }

      // generate ticket ID — defensive: throw clearly if it fails
      const ticket_id = await generateTicketId()
      if (!ticket_id) throw new Error('Could not generate a ticket ID. Please try again.')

      // insert record
      const { error: dbErr } = await supabase.from('issues').insert([{
        ticket_id,
        property:    form.property,
        category:    form.category,
        urgency:     form.urgency,
        description: form.description,
        status:      'Open',
        photo_url,
      }])

      if (dbErr) throw new Error(dbErr.message)

      setTicket(ticket_id)
      setForm(INITIAL)
      setPhoto(null)
      setPreview(null)
      if (fileRef.current) fileRef.current.value = ''

    } catch (err: any) {
      console.error('Submit error:', err)
      setSubmitError(err?.message ?? 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '40px 16px 80px' }}>

      {/* Page heading */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: 'var(--text)', margin: 0, letterSpacing: '-0.01em' }}>
          Report a Maintenance Issue
        </h1>
        <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 6, lineHeight: 1.5 }}>
          Submit an issue and our team will assign it immediately.
        </p>
      </div>

      {/* Success card */}
      {ticket && (
        <div className="animate-fade-up" style={{
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: 16, padding: '20px 24px', marginBottom: 24,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              background: '#dcfce7',
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M4 9l4 4 6-7" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#15803d', margin: 0 }}>
                Issue submitted successfully
              </p>
              <p style={{ fontSize: 13, color: '#166534', margin: '3px 0 0' }}>
                Your ticket number is{' '}
                <span style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: 16 }}>
                  {ticket}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setTicket(null)}
            style={{
              marginTop: 14, fontSize: 13, fontWeight: 600,
              color: '#15803d', background: '#dcfce7',
              border: '1px solid #bbf7d0',
              borderRadius: 9, padding: '6px 16px', cursor: 'pointer',
            }}
          >
            Report another issue
          </button>
        </div>
      )}

      {/* Error banner */}
      {submitError && (
        <div className="animate-slide-down" style={{
          background: '#fef2f2', border: '1px solid #fecaca',
          borderRadius: 12, padding: '12px 16px', marginBottom: 20,
          display: 'flex', gap: 10, alignItems: 'flex-start',
        }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0, marginTop: 1 }}>
            <circle cx="8" cy="8" r="7" stroke="#ef4444" strokeWidth="1.3"/>
            <path d="M8 4.5v4M8 10.5v.5" stroke="#ef4444" strokeWidth="1.3" strokeLinecap="round"/>
          </svg>
          <p style={{ fontSize: 13, color: '#b91c1c', margin: 0 }}>{submitError}</p>
        </div>
      )}

      {/* Form */}
      {!ticket && (
        <form onSubmit={handleSubmit} noValidate style={{
          background: 'var(--card)',
          border: '1px solid var(--border)',
          borderRadius: 20, padding: 24,
          display: 'flex', flexDirection: 'column', gap: 20,
        }}>

          {/* Property */}
          <FormField label="Property Name" htmlFor="property" error={errors.property}>
            <div style={{ position: 'relative' }}>
              <select
                id="property"
                value={form.property}
                onChange={set('property')}
                style={{
                  ...inputStyle(errors.property),
                  appearance: 'none',
                  paddingRight: 36,
                  color: form.property ? 'var(--text)' : 'var(--muted)',
                  cursor: 'pointer',
                }}
                onFocus={e => { e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,23,42,0.1)'; e.currentTarget.style.borderColor = '#94a3b8' }}
                onBlur={e  => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = errors.property ? '#f87171' : 'var(--border)' }}
              >
                <option value="" disabled>Select a property</option>
                {PROPERTIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)' }}>
                <path d="M2.5 4.5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </FormField>

          {/* Category */}
          <FormField label="Issue Category" htmlFor="category" error={errors.category}>
            <div style={{ position: 'relative' }}>
              <select
                id="category"
                value={form.category}
                onChange={set('category')}
                style={{
                  ...inputStyle(errors.category),
                  appearance: 'none',
                  paddingRight: 36,
                  color: form.category ? 'var(--text)' : 'var(--muted)',
                  cursor: 'pointer',
                }}
                onFocus={e => { e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,23,42,0.1)'; e.currentTarget.style.borderColor = '#94a3b8' }}
                onBlur={e  => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = errors.category ? '#f87171' : 'var(--border)' }}
              >
                <option value="" disabled>Select a category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
              <svg width="13" height="13" viewBox="0 0 13 13" fill="none"
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'var(--muted)' }}>
                <path d="M2.5 4.5l4 4 4-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
          </FormField>

          {/* Urgency — radio buttons styled as pill buttons */}
          <FormField label="Urgency" htmlFor="urgency" error={errors.urgency}>
            <div id="urgency" style={{ display: 'flex', gap: 10 }}>
              {URGENCY_OPTIONS.map(u => {
                const s       = URGENCY_STYLE[u]
                const selected = form.urgency === u
                return (
                  <label
                    key={u}
                    style={{
                      flex: 1,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                      padding: '10px 0',
                      borderRadius: 12,
                      border: selected
                        ? `2px solid ${s.dot}`
                        : '1px solid var(--border)',
                      background: selected ? s.bg : 'var(--bg)',
                      cursor: 'pointer',
                      transition: 'all 0.15s',
                    }}
                  >
                    <input
                      type="radio"
                      name="urgency"
                      value={u}
                      checked={form.urgency === u}
                      onChange={set('urgency')}
                      style={{ display: 'none' }}
                    />
                    {/* coloured dot */}
                    <span style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: selected ? s.dot : 'var(--muted)',
                      flexShrink: 0,
                    }} />
                    <span style={{
                      fontSize: 13,
                      fontWeight: selected ? 700 : 500,
                      color: selected ? s.text : 'var(--muted)',
                    }}>
                      {u}
                    </span>
                  </label>
                )
              })}
            </div>
          </FormField>

          {/* Description */}
          <FormField label="Description" htmlFor="description" error={errors.description}>
            <div style={{ position: 'relative' }}>
              <textarea
                id="description"
                rows={4}
                maxLength={600}
                placeholder="Describe the issue clearly — location, severity, what you've already tried..."
                value={form.description}
                onChange={set('description')}
                style={{
                  ...inputStyle(errors.description),
                  resize: 'none',
                  lineHeight: 1.55,
                  paddingBottom: 26,
                }}
                onFocus={e => { e.currentTarget.style.boxShadow = '0 0 0 3px rgba(15,23,42,0.1)'; e.currentTarget.style.borderColor = '#94a3b8' }}
                onBlur={e  => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.borderColor = errors.description ? '#f87171' : 'var(--border)' }}
              />
              <span style={{
                position: 'absolute', bottom: 10, right: 12,
                fontSize: 11,
                color: form.description.length > 540 ? '#f59e0b' : 'var(--muted)',
              }}>
                {form.description.length}/600
              </span>
            </div>
          </FormField>

          {/* Photo Upload */}
          <FormField label="Photo" htmlFor="photo-upload" optional>
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true) }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              onClick={() => !photo && fileRef.current?.click()}
              style={{
                border: `2px dashed ${isDragging ? '#3b82f6' : 'var(--border)'}`,
                borderRadius: 14,
                background: isDragging ? 'rgba(59,130,246,0.04)' : 'var(--bg)',
                padding: photo ? 16 : '22px 16px',
                cursor: photo ? 'default' : 'pointer',
                transition: 'border-color 0.15s, background 0.15s',
                textAlign: 'center' as const,
              }}
            >
              {!photo ? (
                <div>
                  <svg width="28" height="28" viewBox="0 0 28 28" fill="none"
                    style={{ margin: '0 auto 8px', display: 'block', color: 'var(--muted)' }}>
                    <path d="M14 20V12M14 12L10 16M14 12L18 16"
                      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M5 20.5A4.5 4.5 0 017.5 12h.5A6 6 0 0121 11.5a4.5 4.5 0 012.5 8"
                      stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                  </svg>
                  <p style={{ fontSize: 13, color: 'var(--muted)', margin: 0 }}>
                    Drop a photo or{' '}
                    <span style={{ color: 'var(--text)', fontWeight: 600 }}>click to browse</span>
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--muted)', marginTop: 3 }}>
                    JPG, PNG · Max 10 MB
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'left' }}>
                  {/* thumbnail */}
                  <div style={{
                    width: 64, height: 64, flexShrink: 0,
                    borderRadius: 10, overflow: 'hidden',
                    border: '1px solid var(--border)',
                    background: 'var(--bg)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    {preview ? (
                      <img src={preview} alt="Preview"
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
                    ) : (
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <rect x="2" y="2" width="20" height="20" rx="4" fill="#f1f5f9"/>
                        <path d="M2 15l5-5 4 4 3-3 8 8" stroke="#94a3b8" strokeWidth="1.4" strokeLinecap="round"/>
                      </svg>
                    )}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {photo.name}
                    </p>
                    <p style={{ fontSize: 12, color: 'var(--muted)', margin: '3px 0 0' }}>
                      {formatFileSize(photo.size)}
                    </p>
                    <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                      <button type="button" onClick={() => fileRef.current?.click()}
                        style={{ fontSize: 12, fontWeight: 600, color: 'var(--text)', background: 'var(--border)', border: 'none', borderRadius: 7, padding: '4px 12px', cursor: 'pointer' }}>
                        Change
                      </button>
                      <button type="button" onClick={removePhoto}
                        style={{ fontSize: 12, fontWeight: 600, color: '#dc2626', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 7, padding: '4px 12px', cursor: 'pointer' }}>
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
            <input id="photo-upload" ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }}
              onChange={e => { const f = e.target.files?.[0]; if (f) processPhoto(f) }} />
          </FormField>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: 13,
              borderRadius: 14, border: 'none',
              background: loading ? '#94a3b8' : '#0f172a',
              color: '#fff', fontSize: 14, fontWeight: 700,
              cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'background 0.2s',
            }}
          >
            {loading && (
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
                style={{ animation: 'spin 0.8s linear infinite' }}>
                <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,0.3)" strokeWidth="2"/>
                <path d="M8 2a6 6 0 016 6" stroke="white" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            )}
            {loading ? 'Submitting…' : 'Submit Issue'}
          </button>

        </form>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
