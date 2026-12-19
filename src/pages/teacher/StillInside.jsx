// KEY FEATURE (teacher): pupils of my section still inside 30 minutes after dismissal. PHP decides the list.
import { useCallback, useEffect, useState } from 'react'
import { api } from '../../api.js'
import Notice from '../../components/Notice.jsx'
import { fmtTime, fullName } from '../../util.js'

const to12h = (hhmm) => fmtTime(`0000-00-00 ${hhmm}`)

export default function StillInside() {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const load = useCallback(() => api.get('still_inside.php').then(setData).catch((e) => setError(e.message)), [])
  useEffect(() => { load() }, [load])

  if (!data) return <><Notice kind="error">{error}</Notice><div className="loading">Loading…</div></>

  return (
    <>
      <div className="page-head row">
        <div><h1>Still inside</h1><p className="muted">Section {data.section} · dismissal {to12h(data.dismissal_time)} · list opens at {to12h(data.cutoff_time)}</p></div>
        <button className="btn ghost" onClick={load}>Refresh</button>
      </div>
      <Notice kind="error">{error}</Notice>
      {!data.cutoff_reached ? (
        <Notice kind="info">It is not yet {to12h(data.cutoff_time)} (30 minutes after dismissal), so no pupil is flagged. Check again later.</Notice>
      ) : data.count === 0 ? (
        <Notice kind="ok">Everyone in your section has left the school.</Notice>
      ) : (
        <section className="card">
          <h2>{data.count} pupil{data.count === 1 ? '' : 's'} still inside <span className="count">{data.count}</span></h2>
          <ul className="rows" style={{ '--cols': '110px 1.5fr 1fr' }}>
            {data.pupils.map((p) => (
              <li key={p.pupil_id}>
                <span className="code">{p.pupil_number}</span>
                <b>{fullName(p)}</b>
                <span className="muted">Entered at {fmtTime(p.time_in)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="muted">Checked at {fmtTime(data.checked_at)}.</p>
    </>
  )
}
