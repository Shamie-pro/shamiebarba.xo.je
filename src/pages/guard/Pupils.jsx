// Pupils: full CRUD with search + pagination.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api.js'
import Modal from '../../components/Modal.jsx'
import Notice from '../../components/Notice.jsx'
import Pager from '../../components/Pager.jsx'
import { fullName, useDebounce } from '../../util.js'

const EMPTY = { pupil_number: '', first_name: '', last_name: '', section: '', grade_level: 1 }

export default function Pupils() {
  const [search, setSearch] = useState('')
  const q = useDebounce(search)
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [editing, setEditing] = useState(null)
  const [msg, setMsg] = useState({ kind: '', text: '' })

  const load = useCallback(
    () => api.get(`pupils.php?per_page=10&page=${page}&search=${encodeURIComponent(q)}`)
      .then(setRes).catch((e) => setMsg({ kind: 'error', text: e.message })),
    [page, q])
  useEffect(() => { load() }, [load])

  return (
    <>
      <div className="page-head row">
        <div><h1>Pupils</h1><p className="muted">Add, edit or remove pupil records.</p></div>
        <button className="btn primary" onClick={() => setEditing({ ...EMPTY })}>+ Add pupil</button>
      </div>
      <Notice kind={msg.kind} onClose={() => setMsg({ kind: '', text: '' })}>{msg.text}</Notice>
      <input className="search" type="search" placeholder="Search name or pupil number…" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1) }} aria-label="Search pupils" />
      {!res ? <div className="loading">Loading…</div> : (
        <section className="card">
          {res.data.length === 0 && <p className="muted">No pupils match.</p>}
          <ul className="rows" style={{ '--cols': '110px 1.5fr 1fr auto' }}>
            {res.data.map((p) => (
              <li key={p.id}>
                <span className="code">{p.pupil_number}</span>
                <b>{fullName(p)}</b>
                <span className="muted">Grade {p.grade_level} · {p.section}</span>
                <button className="btn ghost sm" onClick={() => setEditing(p)}>Edit</button>
              </li>
            ))}
          </ul>
          <Pager data={res} onPage={setPage} />
        </section>
      )}
      {editing && <PupilForm value={editing} onClose={() => setEditing(null)} onSaved={(text) => { setEditing(null); setMsg({ kind: 'ok', text }); load() }} />}
    </>
  )
}

function PupilForm({ value, onClose, onSaved }) {
  const [f, setF] = useState(value)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isNew = !value.id
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  async function save(e) {
    e.preventDefault()
    setBusy(true); setError('')
    const body = { pupil_number: f.pupil_number, first_name: f.first_name, last_name: f.last_name, section: f.section, grade_level: Number(f.grade_level) }
    try {
      if (isNew) await api.post('pupils.php', body)
      else await api.put(`pupils.php?id=${f.id}`, body)
      onSaved(`${f.first_name} ${f.last_name} saved.`)
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  async function remove() {
    if (!confirm(`Delete ${f.first_name} ${f.last_name}? Their guardians and gate logs are deleted too.`)) return
    setBusy(true); setError('')
    try { await api.del(`pupils.php?id=${f.id}`); onSaved('Pupil deleted.') }
    catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <Modal title={isNew ? 'Add pupil' : 'Edit pupil'} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <Notice kind="error">{error}</Notice>
        <div className="grid2">
          <label>Pupil number<input value={f.pupil_number} onChange={set('pupil_number')} placeholder="2026-0011" required maxLength={20} /></label>
          <label>Section<input value={f.section} onChange={set('section')} placeholder="3-Sampaguita" required maxLength={50} /></label>
          <label>First name<input value={f.first_name} onChange={set('first_name')} required maxLength={100} /></label>
          <label>Last name<input value={f.last_name} onChange={set('last_name')} required maxLength={100} /></label>
          <label>Grade level
            <select value={f.grade_level} onChange={set('grade_level')}>{[1, 2, 3, 4, 5, 6].map((g) => <option key={g} value={g}>Grade {g}</option>)}</select>
          </label>
        </div>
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
