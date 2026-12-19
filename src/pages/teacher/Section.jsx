// Teacher: today's entry/exit status for the teacher's OWN section (PHP only returns that section).
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../auth.jsx'
import { api } from '../../api.js'
import Notice from '../../components/Notice.jsx'
import Pager from '../../components/Pager.jsx'
import { fmtDate, fmtTime, fullName, statusLabel, useDebounce } from '../../util.js'

export default function Section() {
  const { user } = useAuth()
  const [search, setSearch] = useState('')
  const q = useDebounce(search)
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(
    () => api.get(`daily_status.php?per_page=20&page=${page}&search=${encodeURIComponent(q)}`)
      .then(setRes).catch((e) => setError(e.message)),
    [page, q])
  useEffect(() => { load() }, [load])

  return (
    <>
      <div className="page-head row">
        <div><h1>Section {user.section}</h1><p className="muted">Today{res ? `, ${fmtDate(res.date)}` : ''}</p></div>
        <button className="btn ghost" onClick={load}>Refresh</button>
      </div>
      <Notice kind="error">{error}</Notice>
      <input className="search" type="search" placeholder="Search pupil…" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1) }} aria-label="Search pupils" />
      {!res ? <div className="loading">Loading…</div> : (
        <section className="card">
          {res.data.length === 0 && <p className="muted">No pupils match.</p>}
          <ul className="rows" style={{ '--cols': '110px 1.5fr 1fr 1fr 1fr' }}>
            {res.data.map((p) => (
              <li key={p.pupil_id}>
                <span className="code">{p.pupil_number}</span>
                <b>{fullName(p)}</b>
                <span><span className={`pill pill-${p.status}`}>{statusLabel[p.status]}</span></span>
                <span className="muted">In {fmtTime(p.time_in)}</span>
                <span className="muted">Out {fmtTime(p.time_out)}</span>
              </li>
            ))}
          </ul>
          <Pager data={res} onPage={setPage} />
        </section>
      )}
    </>
  )
}
