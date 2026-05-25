
import { LogOut, Bell, ChevronDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

export default function Navbar({ title }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  // Role badge colour
  const roleBadge = {
    admin:  'bg-brand-500/20 text-brand-400',
    client: 'bg-blue-500/20 text-blue-400',
    driver: 'bg-emerald-500/20 text-emerald-400',
  }[user?.role] || 'bg-slate-700 text-slate-400'

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md
                       flex items-center justify-between px-6 sticky top-0 z-30">
      {/* Left — page title */}
      <h1 className="text-white font-display font-semibold text-lg tracking-tight">
        {title}
      </h1>

      {/* Right — user menu */}
      <div className="flex items-center gap-3">
        {/* Notification bell (decorative for now)
        <button className="btn-ghost p-2 rounded-xl relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-brand-500 rounded-full" />
        </button> */}

        {/* User dropdown */}
        <div className="relative">
          <button
            onClick={() => setOpen(!open)}
            className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800 transition-colors"
          >
            {/* Avatar */}
            <div className="w-8 h-8 rounded-full bg-brand-500/20 border border-brand-500/30
                            flex items-center justify-center text-brand-400 font-semibold text-sm">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>

            <div className="text-left hidden sm:block">
              <p className="text-sm font-medium text-slate-200 leading-none">{user?.name}</p>
              <span className={`text-xs px-1.5 py-0.5 rounded font-mono ${roleBadge}`}>
                {user?.role}
              </span>
            </div>

            <ChevronDown
              size={14}
              className={`text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Dropdown */}
          {open && (
            <div className="absolute right-0 mt-2 w-52 bg-slate-900 border border-slate-700
                            rounded-xl shadow-2xl shadow-slate-900/80 overflow-hidden z-50
                            animate-fade-in">
              <div className="px-4 py-3 border-b border-slate-800">
                <p className="text-sm text-white font-medium truncate">{user?.name}</p>
                <p className="text-xs text-slate-500 truncate">{user?.email}</p>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400
                           hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
