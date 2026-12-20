import { Navigate } from 'react-router-dom'
import { HOME, useAuth } from '../context/AuthContext'

// Only lets a signed-in user with the right role see the page.
export default function RequireRole({ role, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={HOME[user.role]} replace />
  return children
}
