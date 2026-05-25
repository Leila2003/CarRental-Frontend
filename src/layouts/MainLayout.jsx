
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'

// Map URL paths → nice page titles shown in the Navbar
const TITLES = {
  '/admin/dashboard':  'Admin Dashboard',
  '/admin/vehicles':   'Vehicles',
  '/admin/bookings':   'All Bookings',
//  '/admin/users':      'Users',
  '/client/vehicles':  'Browse Cars',
  '/client/bookings':  'My Bookings',
  '/driver/dashboard': 'Driver Dashboard',
  '/driver/trips':     'My Trips',
  '/admin/drivers': 'Drivers',
}

export default function MainLayout() {
  const { pathname } = useLocation()

  // Find the closest matching title (handles /client/bookings/123 → "My Bookings")
  const title = Object.entries(TITLES).find(([path]) =>
    pathname.startsWith(path)
  )?.[1] || 'Dashboard'

  return (
    <div className="flex min-h-screen">
      {/* Fixed sidebar */}
      <Sidebar />

      {/* Main area: navbar + scrollable content */}
      <div className="flex-1 flex flex-col min-w-0">
        <Navbar title={title} />

        <main className="flex-1 p-6 overflow-auto">
          {/* Outlet renders the matched child page */}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
