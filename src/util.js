import { useEffect, useState } from 'react'

// Where each role lands after login.
export const homeFor = (role) => ({ guard: '/guard', teacher: '/teacher', guardian: '/' }[role] || '/login')

// MySQL gives "2026-11-29 07:10:00". Read it as plain text so the time zone never shifts it.
export function fmtTime(dt) {
  if (!dt) return '—'
  const [h, m] = String(dt).slice(11, 16).split(':').map(Number)
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export function fmtDate(d) {
  if (!d) return ''
  const [y, m, day] = String(d).slice(0, 10).split('-').map(Number)
  return new Date(y, m - 1, day).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export const fullName = (p) => `${p.first_name} ${p.last_name}`

export const statusLabel = { inside: 'Inside school', left: 'Left school', not_arrived: 'Not arrived', in: 'Entry', out: 'Exit' }

// Waits until the person stops typing before the value changes (so we do not call the API on every key).
export function useDebounce(value, ms = 350) {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}
