// Previous / Next buttons for the paginated lists (the API always answers with page, total_pages, total).
export default function Pager({ data, onPage }) {
  if (!data) return null
  if (data.total_pages <= 1) return <p className="muted pager-note">{data.total} record{data.total === 1 ? '' : 's'}</p>
  return (
    <div className="pager">
      <button className="btn ghost sm" disabled={data.page <= 1} onClick={() => onPage(data.page - 1)}>← Previous</button>
      <span className="muted">Page {data.page} of {data.total_pages} · {data.total} records</span>
      <button className="btn ghost sm" disabled={data.page >= data.total_pages} onClick={() => onPage(data.page + 1)}>Next →</button>
    </div>
  )
}
