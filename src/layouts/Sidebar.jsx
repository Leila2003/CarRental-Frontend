
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Car, CalendarCheck, Users,
  Map, Truck, Route, ChevronRight
} from 'lucide-react'

// Navigation items per role
const NAV = {
  admin: [
    { to: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/admin/vehicles',  icon: Car,             label: 'Vehicles'  },
    { to: '/admin/bookings',  icon: CalendarCheck,   label: 'Bookings'  },
    { to: '/admin/drivers', icon: Users, label: 'Drivers' },
    // { to: '/admin/users',     icon: Users,           label: 'Users'     },
  ],
  client: [
    { to: '/client/vehicles', icon: Car,           label: 'Browse Cars'  },
    { to: '/client/bookings', icon: CalendarCheck, label: 'My Bookings'  },
  ],
  driver: [
    { to: '/driver/dashboard', icon: Truck, label: 'Dashboard' },
    { to: '/driver/trips',     icon: Route, label: 'My Trips'  },
  ],
}

export default function Sidebar() {
  const { user } = useAuth()
  const links = NAV[user?.role] || []

  return (
    <aside className="w-64 min-h-screen bg-slate-900 border-r border-slate-800 flex flex-col">
      {/* Logo */}
      <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-800">
        <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
          <Car size={16} className="text-white" />
        </div>
        <div>
          <span className="font-display font-bold text-white text-base tracking-tight">
            Car<span className="text-brand-400">Rental</span>
          </span>
        </div>
      </div>

      {/* Role label */}
      <div className="px-6 pt-6 pb-2">
        <p className="section-label">{user?.role} portal</p>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 pb-6 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
               transition-all duration-150 group
               ${isActive
                 ? 'bg-brand-500/15 text-brand-400 border border-brand-500/20'
                 : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
               }`
            }
          >
            {({ isActive }) => (
              <>
                <Icon size={17} className={isActive ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300'} />
                <span className="flex-1">{label}</span>
                {isActive && <ChevronRight size={14} className="text-brand-400/60" />}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom — version tag */}
      <div className="px-6 py-4 border-t border-slate-800">
        <p className="text-xs text-slate-600 font-mono">Car Rental</p>
      </div>
    </aside>
  )
}
