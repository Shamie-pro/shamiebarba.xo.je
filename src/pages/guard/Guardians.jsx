// Guardians (linked to a pupil): full CRUD. A new guardian can also get a login (username + password).
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api.js'
import Modal from '../../components/Modal.jsx'
import Notice from '../../components/Notice.jsx'
import Pager from '../../components/Pager.jsx'
import { fullName, useDebounce } from '../../util.js'

const EMPTY = { pupil_id: '', first_name: '', last_name: '', contact_number: '', email: '', username: '', password: '' }

export default function Guardians() {
  const [search, setSearch] = useState('')
  const q = useDebounce(search)
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState({ kind: '', text: '' })

  const load = useCallback(
    () => api.get(`guardians.php?per_page=10&page=${page}&search=${encodeURIComponent(q)}`)
      .then(setRes).catch((e) => setMsg({ kind: 'error', text: e.message })),
    [page, q])
  useEffect(() => { load() }, [load])

  return (
    <>
      <div className="page-head row">
        <div><h1>Guardians</h1><p className="muted">Parents or guardians, each linked to a pupil.</p></div>
        <button className="btn primary" onClick={() => setEditing({ ...EMPTY })}>+ Add guardian</button>
      </div>
      <Notice kind={msg.kind} onClose={() => setMsg({ kind: '', text: '' })}>{msg.text}</Notice>
      <input className="search" type="search" placeholder="Search name or contact number…" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1) }} aria-label="Search guardians" />
      {!res ? <div className="loading">Loading…</div> : (
        <section className="card">
          {res.data.length === 0 && <p className="muted">No guardians match.</p>}
          <ul className="rows" style={{ '--cols': '1.3fr 1.2fr 1.3fr auto' }}>
            {res.data.map((g) => (
              <li key={g.id}>
                <span><b>{fullName(g)}</b><br /><span className="muted">{g.contact_number}</span></span>
                <span>Parent of <b>{g.pupil_name}</b></span>
                <span className="muted">{g.email || 'No email'}{g.user_id ? ' · has login' : ''}</span>
                <button className="btn ghost sm" onClick={() => setEditing({ ...g, email: g.email || '' })}>Edit</button>
              </li>
            ))}
          </ul>
          <Pager data={res} onPage={setPage} />
        </section>
      )}
      {editing && <GuardianForm value={editing} onClose={() => setEditing(null)} onSaved={(text) => { setEditing(null); setMsg({ kind: 'ok', text }); load() }} />}
    </>
  )
}

function GuardianForm({ value, onClose, onSaved }) {
  const [f, setF] = useState(value)
  const [pupils, setPupils] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isNew = !value.id
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  useEffect(() => { api.get('pupils.php?per_page=100').then((r) => setPupils(r.data)).catch((e) => setError(e.message)) }, [])

  async function save(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const body = { pupil_id: Number(f.pupil_id), first_name: f.first_name, last_name: f.last_name, contact_number: f.contact_number, email: f.email }
    try {
      if (isNew) {
        if (f.username) { body.username = f.username; body.password = f.password }
        await api.post('guardians.php', body)
      } else {
        await api.put(`guardians.php?id=${f.id}`, body)
      }
      onSaved(`${f.first_name} ${f.last_name} saved.`)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  async function remove() {
    if (!confirm(`Delete guardian ${f.first_name} ${f.last_name}?`)) return
    setBusy(true); setError('')
    try { await api.del(`guardians.php?id=${f.id}`); onSaved('Guardian deleted.') }
    catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <Modal title={isNew ? 'Add guardian' : 'Edit guardian'} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Notice kind="error">{error}</Notice>
        <label>Pupil
          <select value={f.pupil_id} onChange={set('pupil_id')} required>
            <option value="">Choose a pupil…</option>
            {pupils.map((p) => <option key={p.id} value={p.id}>{fullName(p)} · {p.section}</option>)}
          </select>
        </label>
        <div className="grid2">
          <label>First name<input value={f.first_name} onChange={set('first_name')} required maxLength={100} /></label>
          <label>Last name<input value={f.last_name} onChange={set('last_name')} required maxLength={100} /></label>
          <label>Contact number<input value={f.contact_number} onChange={set('contact_number')} required maxLength={20} /></label>
          <label>Email<input type="email" value={f.email} onChange={set('email')} maxLength={150} placeholder="optional" /></label>
        </div>
        {isNew && (
          <>
            <p className="hint">Optional: give this guardian a login so they can check their child's entry and exit times.</p>
            <div className="grid2">
              <label>Username<input value={f.username} onChange={set('username')} maxLength={50} autoComplete="off" /></label>
              <label>Password<input type="password" value={f.password} onChange={set('password')} minLength={8} autoComplete="new-password" required={!!f.username} /></label>
            </div>
          </>
        )}
        <div className="modal-actions">
          {!isNew && <button type="button" className="btn danger-ghost" onClick={remove} disabled={busy}>Delete</button>}
          <span className="spacer" />
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn primary" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Modal>
  )
}
