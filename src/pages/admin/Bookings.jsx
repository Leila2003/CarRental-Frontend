import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import {
  CalendarCheck, AlertCircle, X,
  Car, MapPin, Calendar, DollarSign, User, ChevronDown
} from 'lucide-react'

function dig(obj, ...paths) {
  for (const path of paths) {
    const keys = path.split('.')
    let val = obj
    for (const k of keys) val = val?.[k]
    if (val !== undefined && val !== null && val !== '') return val
  }
  return null
}

function resolveBooking(b) {
  return {
    id:          b.id,
    clientName:  dig(b, 'client_name', 'client.name', 'user_name') || '—',
    clientEmail: dig(b, 'client.email', 'client_email') || null,
    vehicle:     `${dig(b, 'vehicle.brand') || '—'} ${dig(b, 'vehicle.model') || ''}`.trim(),
    vehicleType: dig(b, 'vehicle.type') || null,
    destination: dig(b, 'destination', 'to') || '—',
    pickDate:    dig(b, 'pick_date', 'pickup_date') || '—',
    returnDate:  dig(b, 'return_date', 'dropoff_date') || '—',
    totalPrice:  dig(b, 'total_price', 'price') || 0,
    status:      b.status || 'unknown',
    createdAt:   b.created_at?.split('T')[0] || '—',
  }
}

// ── STATUS BADGE ─────────────────────────────────────────────
function StatusBadge({ status }) {
  const map = {
    pending:  'g-yellow-500/10  border-yellow-500/30  text-yellow-400',
    approved: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    canceled: 'bg-red-500/10     border-red-500/30     text-red-400',

    // NEW: completed (indigo = professional "done" state)
    completed:'bg-indigo-500/10  border-indigo-500/30  text-indigo-400',
  }

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold border ${map[status] || 'bg-slate-700 text-slate-300'}`}>
      {status}
    </span>
  )
}

// ── STATUS SELECTOR ─────────────────────────────────────────
function StatusSelector({ currentStatus, bookingId, onStatusChange }) {
  const [status, setStatus]   = useState(currentStatus)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const colorMap = {
    pending:  'bg-yellow-500/10  border-yellow-500/30  text-yellow-400',
    approved: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    canceled: 'bg-red-500/10     border-red-500/30     text-red-400',
    completed:'bg-slate-500/10   border-slate-400/30   text-slate-300',
  }

  const handleChange = async (e) => {
    const newStatus = e.target.value
    setLoading(true)
    setError('')

    try {
      await api.put(`/admin/bookings/${bookingId}/status`, {
        status: newStatus
      })

      setStatus(newStatus)
      onStatusChange(bookingId, newStatus)

    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update status.')
    } finally {
      setLoading(false)
    }
  }

  const isLocked = currentStatus === 'completed'

  return (
    <div className="space-y-2">
      <p className="text-xs text-slate-500 font-mono">Booking Status</p>

      <div className="relative">
        <select
          value={status}
          onChange={handleChange}
          disabled={loading || isLocked}
          className={`w-full appearance-none px-4 py-2.5 pr-9 rounded-xl text-sm font-semibold
                      border cursor-pointer transition-all focus:outline-none focus:ring-2
                      focus:ring-brand-500 disabled:opacity-60
                      ${colorMap[status] || 'bg-slate-800 border-slate-700 text-slate-300'}`}
        >
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="canceled">Canceled</option>
          <option value="completed">Completed</option>
        </select>

        <ChevronDown
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none opacity-60"
        />
      </div>

      {loading && <p className="text-xs text-slate-500">Saving…</p>}

      {error && (
        <p className="text-xs text-red-400 flex items-center gap-1">
          <AlertCircle size={11} /> {error}
        </p>
      )}

      {isLocked && (
        <p className="text-xs text-slate-500 flex items-center gap-1">
          <AlertCircle size={11} />
          This booking is completed and cannot be changed.
        </p>
      )}
    </div>
  )
}

// ── MODAL ────────────────────────────────────────────────────
function BookingDetailModal({ bookingRaw, onClose, onStatusChange }) {
  const b = resolveBooking(bookingRaw)

  const [detail, setDetail] = useState(null)
  const [loading, setLoading] = useState(true)
  const [fetchErr, setFetchErr] = useState('')

  useEffect(() => {
    api.get(`/admin/bookings/${b.id}`)
      .then(r => setDetail(r.data))
      .catch(() => setFetchErr('Could not load full booking details.'))
      .finally(() => setLoading(false))
  }, [b.id])

  const driverName =
    detail?.driver_name || 'Not assigned'

  const vehicleName =
    `${detail?.vehicle?.brand || ''} ${detail?.vehicle?.model || ''}`.trim() ||
    b.vehicle

  const rows = [
    { icon: User, label: 'Client', value: detail?.client?.name || b.clientName },
    { icon: Car, label: 'Vehicle', value: vehicleName },
    { icon: User, label: 'Driver', value: driverName },
    { icon: MapPin, label: 'Destination', value: detail?.destination || b.destination },
    { icon: Calendar, label: 'Pick Date', value: detail?.pick_date || b.pickDate },
    { icon: Calendar, label: 'Return Date', value: detail?.return_date || b.returnDate },
    { icon: DollarSign, label: 'Total Price', value: `${Number(detail?.total_price || b.totalPrice).toLocaleString()} RWF` },
  ]

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl">

        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div>
            <h3 className="text-xl font-semibold text-white">Booking #{b.id}</h3>
            <p className="text-xs text-slate-500">Created {b.createdAt}</p>
          </div>

          <div className="flex items-center gap-3">
            <StatusBadge status={detail?.status || b.status} />
            <button onClick={onClose} className="p-2">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-4">
          {loading ? (
            <Loader />
          ) : (
            <>
              {rows.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-center gap-4">
                  <Icon size={16} className="text-slate-400" />
                  <div>
                    <p className="text-xs text-slate-500">{label}</p>
                    <p className="text-sm text-slate-200">{value}</p>
                  </div>
                </div>
              ))}

              <div className="border-t border-slate-800 pt-4">
                <StatusSelector
                  currentStatus={detail?.status || b.status}
                  bookingId={b.id}
                  onStatusChange={(id, newStatus) => {
                    setDetail(prev => prev ? { ...prev, status: newStatus } : prev)
                    onStatusChange(id, newStatus)
                  }}
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

// ── MAIN PAGE ────────────────────────────────────────────────
export default function AdminBookings() {
  const [bookings, setBookings] = useState([])
  const [loading, setLoading]   = useState(true)
  const [error, setError]       = useState('')
  const [selected, setSelected] = useState(null)

  const [filters, setFilters] = useState({
    status: '',
    destination: '',
    page: 1
  })

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get('/admin/bookings', {
        params: {
          page: filters.page,
          page_size: 15,
          status: filters.status || undefined,
          destination: filters.destination || undefined,
        },
      })

      const items = res.data?.items || res.data || []
      setBookings(items)

    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to load bookings')
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  const handleStatusChange = (id, newStatus) => {
    setBookings(prev =>
      prev.map(b => b.id === id ? { ...b, status: newStatus } : b)
    )
  }

  const STATUS_OPTIONS = ['pending', 'approved', 'canceled', 'completed']

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">All Bookings</h2>
      </div>

      {error && (
        <div className="text-red-400 flex items-center gap-2">
          <AlertCircle size={14} /> {error}
        </div>
      )}

     {/* filters */}
<div className="card mb-6">
  <div className="grid grid-cols-2 gap-4">

    {/* STATUS FILTER */}
    <div className="relative">
      <select
        value={filters.status}
        onChange={e => setFilters(p => ({ ...p, status: e.target.value, page: 1 }))}
        className="
          w-full appearance-none
          bg-slate-900
          border border-slate-700
          text-slate-200
          text-sm font-mono
          px-4 py-2.5 pr-10
          rounded-xl
          focus:outline-none focus:ring-2 focus:ring-brand-500
          transition
        "
      >
        <option value="" className="bg-slate-900">All Status</option>
        <option value="pending" className="bg-slate-900">Pending</option>
        <option value="approved" className="bg-slate-900">Approved</option>
        <option value="canceled" className="bg-slate-900">Canceled</option>
        <option value="completed" className="bg-slate-900">Completed</option>
      </select>

      <ChevronDown
        size={14}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
      />
    </div>

    {/* DESTINATION FILTER */}
    <input
      placeholder="Destination"
      value={filters.destination}
      onChange={e => setFilters(p => ({ ...p, destination: e.target.value, page: 1 }))}
      className="
        w-full
        bg-slate-900
        border border-slate-700
        text-slate-200
        text-sm font-mono
        px-4 py-2.5
        rounded-xl
        placeholder:text-slate-500
        focus:outline-none focus:ring-2 focus:ring-brand-500
        transition
      "
    />

  </div>
</div>

      {loading ? (
        <Loader />
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Client</th>
              <th>Vehicle</th>
              <th>Destination</th>
              <th>Price</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {bookings.map(raw => {
              const b = resolveBooking(raw)

              return (
                <tr key={b.id} onClick={() => setSelected(raw)}>
                  <td>#{b.id}</td>
                  <td>{b.clientName}</td>
                  <td>{b.vehicle}</td>
                  <td>{b.destination}</td>
                  <td>{Number(b.totalPrice).toLocaleString()} RWF</td>
                  <td><StatusBadge status={b.status} /></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      {selected && (
        <BookingDetailModal
          bookingRaw={selected}
          onClose={() => setSelected(null)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  )
}