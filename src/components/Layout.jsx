import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { homeFor } from '../util.js'
import Logo from './Logo.jsx'

const NAV = {
  guard: [['/guard', 'Gate'], ['/guard/logs', 'Gate logs'], ['/guard/pupils', 'Pupils'], ['/guard/guardians', 'Guardians']],
  teacher: [['/teacher', 'My section'], ['/teacher/inside', 'Still inside']],
  guardian: [['/', 'My children'], ['/history', 'History']],
}

export default function Layout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => { setOpen(false) }, [location.pathname])     // close the phone menu after navigating

  if (!user) return <Outlet />
  const links = NAV[user.role] || []

  async function onLogout() {
    await logout()
    navigate('/login')
  }

  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink to={homeFor(user.role)} className="brand"><Logo /> BantayEskwela</NavLink>
          <button className="menu-btn" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>
            <span /><span /><span />
          </button>
          <nav className={open ? 'nav open' : 'nav'}>
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} end>{label}</NavLink>
            ))}
            <div className="who">
              <span className="who-name">{user.full_name}</span>
              <span className={`role role-${user.role}`}>{user.role}</span>
              <button className="btn ghost sm" onClick={onLogout}>Log out</button>
            </div>
          </nav>
        </div>
      </header>
      <main className="page">
        <Outlet />
      </main>
      <footer className="foot">BantayEskwela · Sta. Lumina Elementary School · IT304 demo</footer>
    </div>
  )
}
