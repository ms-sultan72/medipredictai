import { createContext, useContext, useState } from 'react'
import { login as signIn } from '../services/authService'

const AuthContext = createContext(null)
// Demo session: the signed-in account (never the password) is kept in
// sessionStorage, so it survives a page refresh and ends when the tab closes.
const STORAGE_KEY = 'medipredict-session'

// Where each role lands after signing in.
export const HOME = { patient: '/patient', doctor: '/doctor', admin: '/admin' }

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession)

  async function login(role, email, password) {
    const account = await signIn(role, email, password)
    setUser(account)
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(account))
    } catch {
      /* storage can be unavailable; the session then lasts until refresh */
    }
    return account
  }

  function logout() {
    setUser(null)
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
