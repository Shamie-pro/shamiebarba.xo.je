// Guardian: past entries and exits of my own children (read only).
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api.js'
import Notice from '../../components/Notice.jsx'
import Pager from '../../components/Pager.jsx'
import { fmtDate, fmtTime, fullName, statusLabel } from '../../util.js'

export default function History() {
  const [date, setDate] = useState('')
  const [page, setPage] = useState(1)
  const [res, setRes] = useState(null)
  const [error, setError] = useState('')

  const load = useCallback(
    () => api.get(`gate_logs.php?per_page=10&page=${page}${date ? `&date=${date}` : ''}`)
      .then(setRes).catch((e) => setError(e.message)),
    [page, date])
  useEffect(() => { load() }, [load])

  return (
    <>
      <div className="page-head"><h1>History</h1><p className="muted">Entry and exit records of your children.</p></div>
      <Notice kind="error">{error}</Notice>
      <input className="search" type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(1) }} aria-label="Filter by date" />
      {!res ? <div className="loading">Loading…</div> : (
        <section className="card">
          {res.data.length === 0 && <p className="muted">No records found.</p>}
          <ul className="rows" style={{ '--cols': '1fr 1.3fr 110px' }}>
            {res.data.map((l) => (
              <li key={l.id}>
                <span><b>{fmtTime(l.log_time)}</b> <span className="muted">· {fmtDate(l.log_time)}</span></span>
                <b>{fullName(l)}</b>
                <span><span className={`pill pill-${l.log_type}`}>{statusLabel[l.log_type]}</span></span>
              </li>
            ))}
          </ul>
          <Pager data={res} onPage={setPage} />
        </section>
      )}
    </>
  )
}
