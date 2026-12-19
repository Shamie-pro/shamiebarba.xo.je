// One place for all calls to your PHP API.
// ALWAYS use relative paths (no http://localhost) so the same code works locally, on staging and in production.
// Vite forwards /api to XAMPP while "npm run dev" runs (see vite.config.js).

async function request(path, options = {}) {
  const res = await fetch(`/api/${path}`, {
    credentials: 'same-origin',               // sends the PHP session cookie (login)
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`)
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  get: (path) => request(path),
  post: (path, body = {}) => request(path, { method: 'POST', body: JSON.stringify(body) }),
  put: (path, body = {}) => request(path, { method: 'PUT', body: JSON.stringify(body) }),
  del: (path) => request(path, { method: 'DELETE' }),
}
