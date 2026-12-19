import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { homeFor } from '../util.js'
import Logo from '../components/Logo.jsx'
import Notice from '../components/Notice.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setBusy(true); setError('')
    try {
      const u = await login(username.trim(), password)
      navigate(homeFor(u.role))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-wrap">
      <div className="login-art" aria-hidden="true">
        <Logo size={96} />
      </div>
      <form className="card login-card" onSubmit={onSubmit}>
        <div className="login-brand"><Logo size={34} /><div><h1>BantayEskwela</h1><p>Pupil entry and exit log</p></div></div>
        <Notice kind="error">{error}</Notice>
        <label>Username
          <input value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" required autoFocus />
        </label>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <button className="btn primary block" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="hint">
          Demo accounts:<br />
          Guard <code>guard1</code> / <code>guard@123</code><br />
          Teacher <code>teacher1</code> / <code>teacher@123</code><br />
          Guardian <code>guardian1</code> / <code>guardian@123</code>
        </p>
      </form>
    </div>
  )
}
