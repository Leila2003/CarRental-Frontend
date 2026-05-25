// src/routes/ProtectedRoute.jsx
// ─────────────────────────────────────────────────────────────────────────────
// This component guards pages that require login.
// If the user isn't logged in → redirect to /login.
// If the user's role doesn't match → redirect to their correct dashboard.
// ─────────────────────────────────────────────────────────────────────────────

import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Loader from '../components/Loader'

// allowedRoles: e.g. ['admin'] or ['client', 'admin']
export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth()

  // Still checking localStorage — show spinner
  if (loading) return <Loader fullscreen />

  // Not logged in at all → go to login page
  if (!user) return <Navigate to="/login" replace />

  // Logged in but wrong role
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const dashboards = {
      admin:  '/admin/dashboard',
      client: '/client/vehicles',
      driver: '/driver/dashboard',
    }
    return <Navigate to={dashboards[user.role] || '/login'} replace />
  }

  // All good — render the page
  return children
}
