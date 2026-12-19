import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './auth.jsx'
import { homeFor } from './util.js'
import Layout from './components/Layout.jsx'
import Login from './pages/Login.jsx'
import Gate from './pages/guard/Gate.jsx'
import GateLogs from './pages/guard/GateLogs.jsx'
import Pupils from './pages/guard/Pupils.jsx'
import Guardians from './pages/guard/Guardians.jsx'
import Section from './pages/teacher/Section.jsx'
import StillInside from './pages/teacher/StillInside.jsx'
import MyChildren from './pages/guardian/MyChildren.jsx'
import History from './pages/guardian/History.jsx'

// Sends people away from pages that are not for their role.
// This is only for convenience: the real check is require_role() in the PHP API.
function RequireRole({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={homeFor(user.role)} replace />
  return children
}

export default function App() {
  const { user, loading } = useAuth()
  if (loading) return <div className="boot"><span className="spinner" aria-label="Loading" /></div>

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
      <Route element={<Layout />}>
        <Route path="/guard" element={<RequireRole role="guard"><Gate /></RequireRole>} />
        <Route path="/guard/logs" element={<RequireRole role="guard"><GateLogs /></RequireRole>} />
        <Route path="/guard/pupils" element={<RequireRole role="guard"><Pupils /></RequireRole>} />
        <Route path="/guard/guardians" element={<RequireRole role="guard"><Guardians /></RequireRole>} />
        <Route path="/teacher" element={<RequireRole role="teacher"><Section /></RequireRole>} />
        <Route path="/teacher/inside" element={<RequireRole role="teacher"><StillInside /></RequireRole>} />
        <Route path="/" element={<RequireRole role="guardian"><MyChildren /></RequireRole>} />
        <Route path="/history" element={<RequireRole role="guardian"><History /></RequireRole>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
