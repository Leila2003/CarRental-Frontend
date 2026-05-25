import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import {
  Car,
  Users,
  CalendarCheck,
  TrendingUp,
  ArrowRight,
  MapPin,
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────
// STAT CARD
// ─────────────────────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color, ring }) {
  return (
    <div
      className={`relative overflow-hidden rounded-3xl border ${ring} bg-slate-900/70 backdrop-blur-xl p-5 shadow-lg hover:shadow-2xl transition-all duration-300 hover:-translate-y-1`}
    >
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full bg-white/[0.03] -translate-y-8 translate-x-8" />

      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-xs font-mono uppercase tracking-wide">
            {label}
          </p>

          <h3 className="mt-3 text-3xl font-bold text-white font-display">
            {value}
          </h3>
        </div>

        <div
          className={`w-12 h-12 rounded-2xl flex items-center justify-center ${color}`}
        >
          <Icon size={22} />
        </div>
      </div>
    </div>
  )
}

export default function AdminDashboard() {
  const navigate = useNavigate()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((r) => setData(r.data))
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Loader />

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-400 text-sm">
        {error}
      </div>
    )
  }

  const totalUsers =
    (data?.users?.total_clients || 0) +
    (data?.users?.total_drivers || 0)

  const analytics = data?.analytics || {}

  // ─────────────────────────────────────────────────────────────
  // STATS
  // ─────────────────────────────────────────────────────────────
  const stats = [
    {
      label: 'Total Vehicles',
      value: data?.vehicles?.total || 0,
      icon: Car,
      color: 'bg-blue-500/15 text-blue-400',
      ring: 'border-blue-500/20',
    },
    {
      label: 'Total Users',
      value: totalUsers,
      icon: Users,
      color: 'bg-purple-500/15 text-purple-400',
      ring: 'border-purple-500/20',
    },
    {
      label: 'Total Bookings',
      value: data?.bookings?.total || 0,
      icon: CalendarCheck,
      color: 'bg-brand-500/15 text-brand-400',
      ring: 'border-brand-500/20',
    },
    {
      label: 'Revenue (RWF)',
      value: Number(
        data?.revenue?.total_revenue_rwf || 0
      ).toLocaleString(),
      icon: TrendingUp,
      color: 'bg-emerald-500/15 text-emerald-400',
      ring: 'border-emerald-500/20',
    },
  ]

  return (
    <div className="space-y-8 animate-fade-in pb-8">
      {/* HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-bold text-white tracking-tight">
            Admin Dashboard
          </h1>

          <p className="text-slate-500 mt-2 text-sm">
            Monitor bookings, vehicles, destinations and revenue analytics.
          </p>
        </div>
      </div>

      {/* STAT CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((stat) => (
          <StatCard key={stat.label} {...stat} />
        ))}
      </div>

      {/* INSIGHTS GRID */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* BOOKING OVERVIEW */}
        <div className="xl:col-span-4 rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white text-lg font-semibold">
                Booking Overview
              </h3>

              <p className="text-slate-500 text-sm mt-1">
                Current booking performance
              </p>
            </div>

            <div className="w-11 h-11 rounded-2xl bg-brand-500/10 text-brand-400 flex items-center justify-center">
              <CalendarCheck size={20} />
            </div>
          </div>

          <div className="space-y-5">
            {/* PENDING */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <span className="text-sm text-slate-300">Pending</span>
                </div>

                <span className="text-yellow-400 font-bold text-lg">
                  {data?.bookings?.pending || 0}
                </span>
              </div>

              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-yellow-400"
                  style={{
                    width: `${
                      Math.max(
                        ((data?.bookings?.pending || 0) /
                          (data?.bookings?.total || 1)) *
                          100,
                        5
                      )
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* APPROVED */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-emerald-400" />
                  <span className="text-sm text-slate-300">Approved</span>
                </div>

                <span className="text-emerald-400 font-bold text-lg">
                  {data?.bookings?.approved || 0}
                </span>
              </div>

              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-emerald-400"
                  style={{
                    width: `${
                      Math.max(
                        ((data?.bookings?.approved || 0) /
                          (data?.bookings?.total || 1)) *
                          100,
                        5
                      )
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* COMPLETED */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-indigo-400" />
                  <span className="text-sm text-slate-300">Completed</span>
                </div>

                <span className="text-indigo-400 font-bold text-lg">
                  {data?.bookings?.completed || 0}
                </span>
              </div>

              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-indigo-400"
                  style={{
                    width: `${
                      Math.max(
                        ((data?.bookings?.completed || 0) /
                          (data?.bookings?.total || 1)) *
                          100,
                        5
                      )
                    }%`,
                  }}
                />
              </div>
            </div>

            {/* CANCELED */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <span className="text-sm text-slate-300">Canceled</span>
                </div>

                <span className="text-red-400 font-bold text-lg">
                  {data?.bookings?.canceled || 0}
                </span>
              </div>

              <div className="h-3 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-red-400"
                  style={{
                    width: `${
                      Math.max(
                        ((data?.bookings?.canceled || 0) /
                          (data?.bookings?.total || 1)) *
                          100,
                        5
                      )
                    }%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* MOST BOOKED VEHICLES */}
        <div className="xl:col-span-4 rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white text-lg font-semibold">
                Most Booked Vehicles
              </h3>

              <p className="text-slate-500 text-sm mt-1">
                Fleet demand ranking
              </p>
            </div>

            <div className="w-11 h-11 rounded-2xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Car size={20} />
            </div>
          </div>

          <div className="space-y-4">
            {analytics.most_booked_vehicles?.length ? (
              analytics.most_booked_vehicles.map((v, index) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between rounded-2xl bg-slate-950/40 border border-slate-800 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center text-sm font-bold">
                      #{index + 1}
                    </div>

                    <div>
                      <p className="text-sm text-white">{v.name}</p>

                      <p className="text-xs text-slate-500">
                        Vehicle popularity
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-blue-400">
                      {v.booking_count}
                    </p>

                    <p className="text-[10px] text-slate-500 uppercase">
                      bookings
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                No data yet
              </div>
            )}
          </div>
        </div>

        {/* TOP DESTINATIONS */}
        <div className="xl:col-span-4 rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white text-lg font-semibold">
                Top Destinations
              </h3>

              <p className="text-slate-500 text-sm mt-1">
                Most requested routes
              </p>
            </div>

            <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <MapPin size={20} />
            </div>
          </div>

          <div className="space-y-4">
            {analytics.most_booked_destinations?.length ? (
              analytics.most_booked_destinations.map((d, index) => (
                <div
                  key={d.destination}
                  className="flex items-center justify-between rounded-2xl bg-slate-950/40 border border-slate-800 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center text-sm font-bold">
                      #{index + 1}
                    </div>

                    <div>
                      <p className="text-sm text-white">
                        {d.destination}
                      </p>

                      <p className="text-xs text-slate-500">
                        Destination trend
                      </p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-lg font-bold text-emerald-400">
                      {d.booking_count}
                    </p>

                    <p className="text-[10px] text-slate-500 uppercase">
                      trips
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-48 flex items-center justify-center text-slate-500 text-sm">
                No data yet
              </div>
            )}
          </div>
        </div>
      </div>

      {/* RECENT BOOKINGS */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 backdrop-blur-xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-800 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-white">
              Recent Bookings
            </h3>

            <p className="text-sm text-slate-500 mt-1">
              Latest customer booking activities
            </p>
          </div>

          <button
            onClick={() => navigate('/admin/bookings')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-500/10 text-brand-400 hover:bg-brand-500/20 transition-all"
          >
            View all
            <ArrowRight size={16} />
          </button>
        </div>

        {!data?.recent_bookings?.length ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            No recent bookings found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-950/40 text-slate-400">
                  <th className="text-left px-6 py-4 font-medium">
                    Client
                  </th>

                  <th className="text-left px-6 py-4 font-medium">
                    Vehicle
                  </th>

                  <th className="text-left px-6 py-4 font-medium">
                    Destination
                  </th>

                  <th className="text-left px-6 py-4 font-medium">
                    Status
                  </th>

                  <th className="text-left px-6 py-4 font-medium">
                    Price
                  </th>
                </tr>
              </thead>

              <tbody>
                {data.recent_bookings.map((b) => (
                  <tr
                    key={b.id}
                    className="border-b border-slate-900 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="px-6 py-4 text-white">
                      {b.client_name}
                    </td>

                    <td className="px-6 py-4 text-slate-300">
                      {b.vehicle_name}
                    </td>

                    <td className="px-6 py-4 text-slate-300">
                      {b.destination}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium capitalize
                        ${
                          b.status === 'approved'
                            ? 'bg-emerald-500/10 text-emerald-400'
                            : b.status === 'pending'
                            ? 'bg-yellow-500/10 text-yellow-400'
                            : b.status === 'completed'
                            ? 'bg-indigo-500/10 text-indigo-400'
                            : 'bg-red-500/10 text-red-400'
                        }`}
                      >
                        {b.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-white font-medium">
                      {Number(b.total_price).toLocaleString()} RWF
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}