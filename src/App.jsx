// src/App.jsx
// ─────────────────────────────────────────────────────────────────────────────
// This is the ROOT of the application.
//
// It sets up:
//   1. AuthProvider  — makes the logged-in user available everywhere
//   2. BrowserRouter — enables URL-based navigation
//   3. Routes        — maps each URL to a page component
//
// How routing works:
//   - <Routes> looks at the current URL and renders the first <Route> that matches
//   - Nested routes: <Route path="/admin"> wraps children like "/admin/dashboard"
//   - <Outlet> in MainLayout renders the matched child page
//   - <ProtectedRoute> redirects unauthenticated users to /login
// ─────────────────────────────────────────────────────────────────────────────

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './routes/ProtectedRoute'
import MainLayout from './layouts/MainLayout'

// ── Auth pages ──────────────────────────────────────────────────────────────
import Login    from './pages/auth/Login'
import Register from './pages/auth/Register'

// ── Client pages ────────────────────────────────────────────────────────────
import ClientVehicles      from './pages/client/Vehicles'
import ClientBookings      from './pages/client/Bookings'
import ClientBookingDetails from './pages/client/BookingDetails'

// ── Admin pages ─────────────────────────────────────────────────────────────
import AdminDashboard from './pages/admin/Dashboard'
import AdminVehicles  from './pages/admin/Vehicles'
import AdminBookings  from './pages/admin/Bookings'
import AdminUsers     from './pages/admin/Users'

// ── Driver pages ────────────────────────────────────────────────────────────
import DriverDashboard from './pages/driver/Dashboard'
import DriverTrips     from './pages/driver/Trips'

export default function App() {
  return (
    // AuthProvider must wrap everything so all pages can call useAuth()
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* ── Public routes ── */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ── Default redirect ── */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* ── Client routes ── */}
          {/*
            How this works:
            - The outer Route renders MainLayout (sidebar + navbar)
            - The inner Routes render the actual page inside <Outlet>
          */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['client']}>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/client/vehicles"             element={<ClientVehicles />} />
            <Route path="/client/bookings"             element={<ClientBookings />} />
            <Route path="/client/bookings/:booking_id" element={<ClientBookingDetails />} />
          </Route>

          {/* ── Admin routes ── */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/vehicles"  element={<AdminVehicles />} />
            <Route path="/admin/bookings"  element={<AdminBookings />} />
            {/* <Route path="/admin/users"     element={<AdminUsers />} /> */}
            
            <Route path="/admin/drivers" element={<AdminUsers />} />
          </Route>

          {/* ── Driver routes ── */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['driver']}>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/driver/dashboard" element={<DriverDashboard />} />
            <Route path="/driver/trips"     element={<DriverTrips />} />
          </Route>

          {/* ── 404 fallback ── */}
          <Route path="*" element={<Navigate to="/login" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
