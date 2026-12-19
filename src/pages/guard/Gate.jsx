// The gate screen: find a pupil, tap Entry or Exit. The TIME is set by the server, not by this page.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api.js'
import Notice from '../../components/Notice.jsx'
import Pager from '../../components/Pager.jsx'
import { fmtDate, fmtTime, fullName, statusLabel, useDebounce } from '../../util.js'

export default function Gate() {
  const [search, setSearch] = useState('')
  const q = useDebounce(search)
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [msg, setMsg] = useState({ kind: '', text: '' })
  const [busyId, setBusyId] = useState(null)

  const load = useCallback(
    () => api.get(`daily_status.php?per_page=10&page=${page}&search=${encodeURIComponent(q)}`)
      .then(setRes).catch((e) => setMsg({ kind: 'error', text: e.message })),
    [page, q])
  useEffect(() => { load() }, [load])

  async function record(p, type) {
    setBusyId(p.pupil_id); setMsg({ kind: '', text: '' })
    try {
      const r = await api.post('gate_logs.php', { pupil_id: p.pupil_id, log_type: type })
      setMsg({ kind: 'ok', text: `${fullName(p)} ${type === 'in' ? 'entered' : 'left'} at ${fmtTime(r.log_time)}.` })
    } catch (e) {
      setMsg({ kind: 'error', text: e.message })      // e.g. 409: already inside
    } finally {
      setBusyId(null); load()
    }
  }

  return (
    <>
      <div className="page-head">
        <h1>Gate</h1>
        <p className="muted">Today{res ? `, ${fmtDate(res.date)}` : ''}. Tap Entry or Exit. The time is recorded by the server.</p>
      </div>
      <Notice kind={msg.kind} onClose={() => setMsg({ kind: '', text: '' })}>{msg.text}</Notice>
      <input className="search" type="search" placeholder="Search pupil name or number…" value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1) }} aria-label="Search pupils" />
      {!res ? <div className="loading">Loading…</div> : (
        <section className="card">
          {res.data.length === 0 && <p className="muted">No pupils match.</p>}
          <ul className="rows" style={{ '--cols': '110px 1.4fr 1fr 1.2fr auto' }}>
            {res.data.map((p) => (
              <li key={p.pupil_id}>
                <span className="code">{p.pupil_number}</span>
                <span><b>{fullName(p)}</b><br /><span className="muted">{p.section}</span></span>
                <span><span className={`pill pill-${p.status}`}>{statusLabel[p.status]}</span></span>
                <span className="muted">In {fmtTime(p.time_in)} · Out {fmtTime(p.time_out)}</span>
                <span className="btn-pair">
                  <button className="btn primary sm" disabled={busyId === p.pupil_id || p.status === 'inside'} onClick={() => record(p, 'in')}>Entry</button>
                  <button className="btn ghost sm" disabled={busyId === p.pupil_id || p.status !== 'inside'} onClick={() => record(p, 'out')}>Exit</button>
                </span>
              </li>
            ))}
          </ul>
          <Pager data={res} onPage={setPage} />
        </section>
      )}
    </>
  )
}
