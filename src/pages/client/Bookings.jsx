import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import { CalendarCheck, ChevronRight, AlertCircle, X } from 'lucide-react'

const STATUS_OPTIONS = ['', 'pending', 'approved', 'canceled','completed']

// ─── inline toast — no extra component file needed ───────────────────────────
function ErrorToast({ message, onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 6000)   // auto-dismiss after 6 s
    return () => clearTimeout(t)
  }, [onClose])

  if (!message) return null

  return (
    <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/30
                    text-red-400 rounded-xl px-4 py-3 mb-6 animate-fade-in">
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      <span className="flex-1 text-sm">{message}</span>
      <button onClick={onClose} className="opacity-60 hover:opacity-100 transition-opacity">
        <X size={14} />
      </button>
    </div>
  )
}

export default function ClientBookings() {
  const navigate  = useNavigate()
  const location  = useLocation()                          // ← read passed state

  const [bookings, setBookings]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [status, setStatus]         = useState('')
  const [page, setPage]             = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  // pick up error forwarded from BookVehicle page on 409
  const [errorMsg, setErrorMsg] = useState(
    location.state?.bookingError || ''
  )

  // clear the state so a refresh doesn't re-show the toast
  useEffect(() => {
    if (location.state?.bookingError) {
      window.history.replaceState({}, '')
    }
  }, [])

  const fetchBookings = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, page_size: 10 }
      if (status) params.status = status
      const res = await api.get('/client/bookings', { params })
      setBookings(res.data.bookings || res.data.items || [])
      setTotalPages(res.data.total_pages || 1)
    } catch {
      setBookings([])
    } finally {
      setLoading(false)
    }
  }, [status, page])

  useEffect(() => { fetchBookings() }, [fetchBookings])

  const handleStatus = (s) => { setStatus(s); setPage(1) }

  return (
    <div className="animate-fade-in">
      <div className="page-header">
        <div>
          <h2 className="page-title">My Bookings</h2>
          <p className="page-subtitle">Track and manage your car rentals</p>
        </div>
      </div>

      {/* ── error toast ───────────────────────────────────────────────────── */}
      <ErrorToast message={errorMsg} onClose={() => setErrorMsg('')} />

      {/* Status filter tabs */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {STATUS_OPTIONS.map(s => (
          <button
            key={s || 'all'}
            onClick={() => handleStatus(s)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${status === s
                ? 'bg-brand-500 text-white shadow-lg shadow-brand-500/20'
                : 'bg-slate-800 text-slate-400 hover:text-slate-200'
              }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500">
          <CalendarCheck size={40} className="mb-4 opacity-40" />
          <p className="font-medium">No bookings yet</p>
          <p className="text-sm mt-1">Your bookings will appear here</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>#ID</th>
                <th>Vehicle</th>
                <th>Destination</th>
                <th>Pick Date</th>
                <th>Return Date</th>
                <th>Price</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {bookings.map(b => (
                <tr
                  key={b.id}
                  onClick={() => navigate(`/client/bookings/${b.id}`)}
                  className="cursor-pointer"
                >
                  <td className="font-mono text-xs text-slate-500">#{b.id}</td>
                  <td className="font-medium text-white">
                    {b.vehicle_brand} {b.vehicle_model}
                  </td>
                  <td className="text-slate-400">{b.destination}</td>
                  <td className="font-mono text-xs">{b.pick_date}</td>
                  <td className="font-mono text-xs">{b.return_date}</td>
                  <td className="font-mono font-semibold text-brand-400">
                    {Number(b.total_price || 0).toLocaleString()} RWF
                  </td>
                  <td>
                    <span className={`badge-${b.status}`}>{b.status}</span>
                  </td>
                  <td>
                    <ChevronRight size={16} className="text-slate-600" />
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
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page <= 1}
            className="btn-secondary px-4 py-2 text-sm"
          >
            Previous
          </button>
          <span className="text-slate-400 text-sm font-mono self-center">
            {page} / {totalPages}
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page >= totalPages}
            className="btn-secondary px-4 py-2 text-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}