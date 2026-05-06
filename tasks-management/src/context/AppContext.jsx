import { createContext, useContext, useState, useCallback, useEffect } from 'react'
import { authApi } from '../api/client'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [currentUser,   setCurrentUser]   = useState(null)
  const [bootstrapping, setBootstrapping] = useState(true)   // true until JWT restore finishes
  const [activeCompany, setActiveCompany] = useState('')
  const [period,        setPeriod]        = useState('month')
  const [customRange,   setCustomRange]   = useState({ start: '', end: '' })

  // ── Session restore on mount ──────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem('itms_token')
    if (!token) { setBootstrapping(false); return }

    authApi.me()
      .then(user => setCurrentUser(user))
      .catch(() => localStorage.removeItem('itms_token'))
      .finally(() => setBootstrapping(false))
  }, [])

  // ── Auth helpers ──────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const res = await authApi.login(email, password)
    localStorage.setItem('itms_token', res.access_token)
    setCurrentUser(res.user)
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem('itms_token')
    setCurrentUser(null)
    setActiveCompany('')
  }, [])

  // ── Permission helper ─────────────────────────────────────
  const can = useCallback((action) => {
    if (!currentUser) return false
    const perms = {
      admin:   ['users','add-user','edit-user','delete-user','add-task','edit-task','delete-task',
                'view-activity','create-kpi-dept','create-kpi-manager','create-kpi-user',
                'add-lead','edit-lead','delete-lead','reset-password','delegate-task'],
      manager: ['users','add-user','edit-user','add-task','edit-task','delete-task',
                'view-activity','create-kpi-user','add-lead','edit-lead','delete-lead','delegate-task'],
      lead:    ['add-task','add-lead','edit-lead','delete-lead','delegate-task'],
      user:    [],
    }
    return (perms[currentUser.role] ?? []).includes(action)
  }, [currentUser])

  return (
    <AppContext.Provider value={{
      currentUser, setCurrentUser,
      bootstrapping,
      activeCompany, setActiveCompany,
      period, setPeriod,
      customRange, setCustomRange,
      login, logout, can,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
