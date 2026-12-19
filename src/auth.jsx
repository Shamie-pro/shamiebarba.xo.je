// Who is logged in, shared with every page through React context.
// On load it asks the server (GET auth.php), so a page refresh keeps you logged in.
import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api } from './api.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('auth.php')
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])                                       // [] = run once, never in a loop

  const login = useCallback(async (username, password) => {
    const u = await api.post('auth.php', { username, password })
    setUser(u)
    return u
  }, [])

  const logout = useCallback(async () => {
    await api.del('auth.php').catch(() => {})
    setUser(null)
  }, [])

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
