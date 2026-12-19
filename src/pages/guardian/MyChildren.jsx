// KEY FEATURE (guardian): my child's time in and time out today. PHP only returns my own children.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api.js'
import Notice from '../../components/Notice.jsx'
import { fmtDate, fmtTime, fullName, statusLabel } from '../../util.js'

export default function MyChildren() {
  const [res, setRes] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => api.get('daily_status.php?per_page=50').then(setRes).catch((e) => setError(e.message)), [])
  useEffect(() => { load() }, [load])

  return (
    <>
      <div className="page-head row">
        <div><h1>My children</h1><p className="muted">Today{res ? `, ${fmtDate(res.date)}` : ''}</p></div>
        <button className="btn ghost" onClick={load}>Refresh</button>
      </div>
      <Notice kind="error">{error}</Notice>
      {!res ? <div className="loading">Loading…</div> : res.data.length === 0 ? (
        <p className="muted">No children are linked to your account yet. Please ask the school guard.</p>
      ) : (
        <div className="kids">
          {res.data.map((p) => (
            <section key={p.pupil_id} className="card kid">
              <div className="kid-head">
                <div><h2>{fullName(p)}</h2><span className="muted">{p.section}</span></div>
                <span className={`pill pill-${p.status}`}>{statusLabel[p.status]}</span>
              </div>
              <dl className="facts">
                <div><dt>Time in</dt><dd>{fmtTime(p.time_in)}</dd></div>
                <div><dt>Time out</dt><dd>{fmtTime(p.time_out)}</dd></div>
              </dl>
            </section>
          ))}
        </div>
      )}
    </>
  )
}
