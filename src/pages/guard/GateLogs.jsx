// All gate logs with filters + pagination. A guard can correct (type) or delete a log. The time cannot be edited.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api.js'
import Modal from '../../components/Modal.jsx'
import Notice from '../../components/Notice.jsx'
import Pager from '../../components/Pager.jsx'
import { fmtDate, fmtTime, fullName, statusLabel, useDebounce } from '../../util.js'

export default function GateLogs() {
  const [search, setSearch] = useState('')
  const q = useDebounce(search)
  const [date, setDate] = useState('')
  const [type, setType] = useState('')
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState({ kind: '', text: '' })

  const load = useCallback(() => {
    const p = new URLSearchParams({ page, per_page: 10 })
    if (q) p.set('search', q)
    if (date) p.set('date', date)
    if (type) p.set('log_type', type)
    return api.get(`gate_logs.php?${p}`).then(setRes).catch((e) => setMsg({ kind: 'error', text: e.message }))
  }, [page, q, date, type])
  useEffect(() => { load() }, [load])

  const reset = (fn) => (e) => { fn(e.target.value); setPage(1) }

  return (
    <>
      <div className="page-head"><h1>Gate logs</h1><p className="muted">Every entry and exit, newest first.</p></div>
      <Notice kind={msg.kind} onClose={() => setMsg({ kind: '', text: '' })}>{msg.text}</Notice>
      <div className="filters">
        <input type="search" placeholder="Search pupil…" value={search} onChange={reset(setSearch)} aria-label="Search" />
        <input type="date" value={date} onChange={reset(setDate)} aria-label="Date" />
        <select value={type} onChange={reset(setType)} aria-label="Type">
          <option value="">Entry and exit</option><option value="in">Entry only</option><option value="out">Exit only</option>
        </select>
      </div>
      {!res ? <div className="loading">Loading…</div> : (
        <section className="card">
          {res.data.length === 0 && <p className="muted">No logs match.</p>}
          <ul className="rows" style={{ '--cols': '150px 1.4fr 100px 1fr auto' }}>
            {res.data.map((l) => (
              <li key={l.id}>
                <span><b>{fmtTime(l.log_time)}</b><br /><span className="muted">{fmtDate(l.log_time)}</span></span>
                <span><b>{fullName(l)}</b><br /><span className="muted">{l.section}</span></span>
                <span><span className={`pill pill-${l.log_type}`}>{statusLabel[l.log_type]}</span></span>
                <span className="muted">by {l.guard_name}</span>
                <button className="btn ghost sm" onClick={() => setEditing(l)}>Edit</button>
              </li>
            ))}
          </ul>
          <Pager data={res} onPage={setPage} />
        </section>
      )}
      {editing && <LogForm value={editing} onClose={() => setEditing(null)} onSaved={(text) => { setEditing(null); setMsg({ kind: 'ok', text }); load() }} />}
    </>
  )
}

function LogForm({ value, onClose, onSaved }) {
  const [type, setType] = useState(value.log_type)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try { await api.put(`gate_logs.php?id=${value.id}`, { log_type: type }); onSaved('Log updated.') }
    catch (err) { setError(err.message) } finally { setBusy(false) }     // 409 if the in/out order would break
  }
  async function remove() {
    if (!confirm('Delete this log?')) return
    setBusy(true); setError('')
    try { await api.del(`gate_logs.php?id=${value.id}`); onSaved('Log deleted.') }
    catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <Modal title="Gate log" onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Notice kind="error">{error}</Notice>
        <p><b>{fullName(value)}</b> · {fmtDate(value.log_time)} {fmtTime(value.log_time)}<br /><span className="muted">The time was set by the server and cannot be changed.</span></p>
        <label>Type
          <select value={type} onChange={(e) => setType(e.target.value)}><option value="in">Entry</option><option value="out">Exit</option></select>
        </label>
        <div className="modal-actions">
          <button type="button" className="btn danger-ghost" onClick={remove} disabled={busy}>Delete</button>
          <span className="spacer" />
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}
