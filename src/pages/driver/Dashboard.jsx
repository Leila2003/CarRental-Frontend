import { useState, useEffect } from 'react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import { Car, Route, MapPin, Calendar, Fuel } from 'lucide-react'

export default function DriverDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [vehicles, setVehicles]   = useState([])
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/driver/dashboard').catch(() => ({ data: {} })),
      api.get('/driver/vehicles').catch(() => ({ data: [] })),
    ]).then(([dashRes, vehRes]) => {
      setDashboard(dashRes.data)
      // backend returns a list; guard against non-array just in case
      setVehicles(Array.isArray(vehRes.data) ? vehRes.data : [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">Driver Dashboard</h2>
          <p className="page-subtitle">Your vehicles and upcoming trips</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 stagger">
        {[
          { label: 'Total Trips',    value: dashboard?.total_trips     ?? '—', icon: Route    },
          { label: 'Upcoming Trips', value: dashboard?.upcoming_trips  ?? '—', icon: Calendar },
          { label: 'Completed',      value: dashboard?.completed_trips ?? '—', icon: MapPin   },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="stat-card">
            <div className="stat-icon bg-brand-500/15 text-brand-400">
              <Icon size={20} />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-mono">{label}</p>
              <p className="text-2xl font-display font-bold text-white mt-1">{value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Assigned vehicles */}
      <p className="section-label mb-4">
        My Vehicles
        {vehicles.length > 0 && (
          <span className="ml-2 px-2 py-0.5 rounded-full bg-brand-500/15 text-brand-400 text-xs font-mono">
            {vehicles.length}
          </span>
        )}
      </p>

      {vehicles.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {vehicles.map(vehicle => (
            <div key={vehicle.id} className="card">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-slate-800 flex items-center justify-center shrink-0">
                  <Car size={24} className="text-brand-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display text-lg font-semibold text-white truncate">
                    {vehicle.brand}{' '}
                    <span className="text-brand-400">{vehicle.model}</span>
                  </h3>
                  <div className="flex flex-wrap gap-3 mt-2">
                    <span className="flex items-center gap-1.5 text-sm text-slate-400">
                      <Fuel size={13} className="text-slate-500" />
                      {vehicle.type}
                    </span>
                  </div>
                  <div className="mt-3">
                    <span className={`badge-${vehicle.status}`}>{vehicle.status}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card max-w-md text-center py-8 text-slate-500">
          <Car size={32} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No vehicles assigned yet</p>
        </div>
      )}
    </div>
  )
}
