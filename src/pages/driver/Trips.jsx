// DriverTrips.jsx

import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import {
  Route,
  ChevronRight,
  X,
  MapPin,
  Calendar,
  User,
  Car,
  CheckCircle
} from 'lucide-react'

// ── Trip Detail Modal ────────────────────────────────────────────────────────
function TripModal({ bookingId, onClose, onStatusUpdate }) {
  const [trip, setTrip] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchTripDetails()
  }, [bookingId])

  const fetchTripDetails = async () => {
    setLoading(true)

    try {
      const res = await api.get(`/driver/trips/${bookingId}`)
      setTrip(res.data)
    } catch (error) {
      console.error('Error fetching trip details:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async newStatus => {
    if (
      !confirm(`Are you sure you want to mark this trip as ${newStatus}?`)
    ) {
      return
    }

    setUpdating(true)

    try {
      await api.patch(
        `/driver/trips/${bookingId}/status?status=${newStatus}`
      )

      alert(`Trip marked as ${newStatus} successfully!`)

      await fetchTripDetails()

      if (onStatusUpdate) {
        onStatusUpdate()
      }
    } catch (error) {
      console.error('Error updating status:', error)

      alert(
        error.response?.data?.detail ||
          'Failed to update trip status'
      )
    } finally {
      setUpdating(false)
    }
  }

  const canComplete = trip?.status === 'approved'

  return (
    <div
      className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50
                 flex items-center justify-center p-4 animate-fade-in"
    >
      <div
        className="bg-slate-900 border border-slate-700 rounded-2xl
                   w-full max-w-lg shadow-2xl animate-slide-up"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h3 className="font-display text-xl font-semibold text-white">
            Trip Details
          </h3>

          <button
            onClick={onClose}
            className="btn-ghost p-2 rounded-xl"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {loading ? (
            <Loader size="sm" />
          ) : trip ? (
            <div className="space-y-4">
              {/* Vehicle */}
              <div className="flex items-center gap-4 pb-4 border-b border-slate-800">
                <div className="w-12 h-12 rounded-xl bg-brand-500/15 flex items-center justify-center">
                  <Car
                    size={20}
                    className="text-brand-400"
                  />
                </div>

                <div>
                  <p className="font-display font-semibold text-white">
                    {trip.vehicle_brand} {trip.vehicle_model}
                  </p>

                  <span className={`badge-${trip.status}`}>
                    {trip.status}
                  </span>
                </div>
              </div>

              {/* Details */}
              {[
                {
                  icon: User,
                  label: 'Client',
                  value: trip.client_name
                },
                {
                  icon: MapPin,
                  label: 'Destination',
                  value: trip.destination
                },
                {
                  icon: Calendar,
                  label: 'Pick Date',
                  value: trip.pick_date
                },
                {
                  icon: Calendar,
                  label: 'Return Date',
                  value: trip.return_date
                }
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="flex items-center gap-4"
                >
                  <div
                    className="w-8 h-8 rounded-lg bg-slate-800
                               flex items-center justify-center flex-shrink-0"
                  >
                    <Icon
                      size={14}
                      className="text-slate-400"
                    />
                  </div>

                  <div>
                    <p className="text-xs text-slate-500 font-mono">
                      {label}
                    </p>

                    <p className="text-sm text-slate-200 font-medium">
                      {value || '—'}
                    </p>
                  </div>
                </div>
              ))}

              {/* Actions */}
              {canComplete && (
                <div className="pt-4 border-t border-slate-800">
                  <button
                    onClick={() =>
                      handleUpdateStatus('completed')
                    }
                    disabled={updating}
                    className="w-full btn-primary bg-green-600 hover:bg-green-700 disabled:opacity-50"
                  >
                    <CheckCircle
                      size={16}
                      className="mr-2"
                    />

                    {updating
                      ? 'Updating...'
                      : 'Mark as Completed'}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="text-slate-400 text-sm">
              Trip not found.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Main Page ────────────────────────────────────────────────────────────────
export default function DriverTrips() {
  const [trips, setTrips] = useState([])
  const [loading, setLoading] = useState(true)

  const [filters, setFilters] = useState({
    status: '',
    page: 1
  })

  const [totalPages, setTotalPages] = useState(1)
  const [selectedId, setSelectedId] = useState(null)

  const fetchTrips = useCallback(async () => {
    setLoading(true)

    try {
      const params = {
        page: filters.page,
        page_size: 15
      }

      if (filters.status && filters.status !== '') {
        params.status = filters.status
      }

      if (filters.destination) {
        params.destination = filters.destination
      }

      const res = await api.get('/driver/trips', {
        params
      })

      const fetchedTrips =
        res.data.trips ||
        res.data.bookings ||
        res.data.items ||
        []

      // ONLY SHOW APPROVED + COMPLETED
      const filteredTrips = fetchedTrips.filter(
        trip =>
          trip.status === 'approved' ||
          trip.status === 'completed'
      )

      // SORT TRIPS
      const sortedTrips = filteredTrips.sort(
        (a, b) => {
          const order = {
            approved: 1,
            completed: 2
          }

          return (
            (order[a.status] || 99) -
            (order[b.status] || 99)
          )
        }
      )

      setTrips(sortedTrips)

      setTotalPages(res.data.total_pages || 1)
    } catch (error) {
      console.error('Error fetching trips:', error)
      setTrips([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchTrips()
  }, [fetchTrips])

  const handleFilter = (key, val) =>
    setFilters(prev => ({
      ...prev,
      [key]: val,
      page: 1
    }))

  const STATUS_OPTIONS = [
    '',
    'approved',
    'completed'
  ]

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">My Trips</h2>

          <p className="page-subtitle">
            View upcoming and completed trips
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex justify-center">
          <div className="flex flex-wrap items-center gap-4">
            {/* Status */}
            <select
              className="input py-2 w-44"
              value={filters.status || ''}
              onChange={e =>
                handleFilter(
                  'status',
                  e.target.value
                )
              }
            >
              <option value="">All Trips</option>

              {STATUS_OPTIONS.filter(Boolean).map(
                status => (
                  <option
                    key={status}
                    value={status}
                  >
                    {status.charAt(0).toUpperCase() +
                      status.slice(1)}
                  </option>
                )
              )}
            </select>

            {/* Destination */}
            <input
              className="input py-2 w-72"
              placeholder="Destination..."
              value={filters.destination || ''}
              onChange={e =>
                handleFilter(
                  'destination',
                  e.target.value
                )
              }
            />
          </div>
        </div>
      </div>

      {/* Loading */}
      {loading ? (
        <Loader />
      ) : trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500">
          <Route
            size={40}
            className="mb-4 opacity-40"
          />

          <p className="font-medium">
            No trips found
          </p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Client</th>
                <th>Vehicle</th>
                <th>Destination</th>
                <th>Pick Date</th>
                <th>Return</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {trips.map(t => (
                <tr key={t.id}>
                  <td className="font-mono text-xs text-slate-500">
                    #{t.id}
                  </td>

                  <td className="font-medium text-white">
                    {t.client_name}
                  </td>

                  <td>
                    {t.vehicle_brand}{' '}
                    {t.vehicle_model}
                  </td>

                  <td className="text-slate-400">
                    {t.destination}
                  </td>

                  <td className="font-mono text-xs">
                    {t.pick_date}
                  </td>

                  <td className="font-mono text-xs">
                    {t.return_date}
                  </td>

                  <td>
                    <span
                      className={`badge-${t.status}`}
                    >
                      {t.status}
                    </span>
                  </td>

                  <td>
                    <div className="flex gap-2">
                      {/* View */}
                      <button
                        onClick={() =>
                          setSelectedId(t.id)
                        }
                        className="btn-ghost p-1.5 rounded-lg"
                        title="View Details"
                      >
                        <ChevronRight
                          size={16}
                          className="text-brand-400"
                        />
                      </button>

                      {/* Complete */}
                      {t.status === 'approved' && (
                        <button
                          onClick={async () => {
                            if (
                              confirm(
                                'Mark this trip as completed?'
                              )
                            ) {
                              try {
                                await api.patch(
                                  `/driver/trips/${t.id}/status?status=completed`
                                )

                                await fetchTrips()

                                alert(
                                  'Trip marked as completed!'
                                )
                              } catch (error) {
                                alert(
                                  error.response?.data
                                    ?.detail ||
                                    'Failed to update'
                                )
                              }
                            }
                          }}
                          className="btn-ghost p-1.5 rounded-lg text-green-500"
                          title="Mark as Completed"
                        >
                          <CheckCircle size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-3 mt-6">
          <button
            onClick={() =>
              handleFilter(
                'page',
                Math.max(1, filters.page - 1)
              )
            }
            disabled={filters.page <= 1}
            className="btn-secondary px-4 py-2 text-sm"
          >
            Previous
          </button>

          <span
            className="text-slate-400 text-sm font-mono
                       self-center"
          >
            {filters.page} / {totalPages}
          </span>

          <button
            onClick={() =>
              handleFilter(
                'page',
                Math.min(
                  totalPages,
                  filters.page + 1
                )
              )
            }
            disabled={filters.page >= totalPages}
            className="btn-secondary px-4 py-2 text-sm"
          >
            Next
          </button>
        </div>
      )}

      {/* Modal */}
      {selectedId && (
        <TripModal
          bookingId={selectedId}
          onClose={() => setSelectedId(null)}
          onStatusUpdate={fetchTrips}
        />
      )}
    </div>
  )
}