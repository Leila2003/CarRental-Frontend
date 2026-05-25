import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../api/axios'
import Loader from '../../components/Loader'
import {
  ArrowLeft, Car, MapPin, Calendar, DollarSign,
  User, AlertTriangle, X
} from 'lucide-react'

export default function BookingDetails() {
  const { booking_id } = useParams()
  const navigate = useNavigate()

  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [canceling, setCanceling] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')

  // ── FETCH BOOKING ─────────────────────────────
  useEffect(() => {
    api.get(`/client/bookings/${booking_id}`)
      .then(r => setBooking(r.data))
      .catch(err => setError(err.response?.data?.detail || 'Failed to load booking'))
      .finally(() => setLoading(false))
  }, [booking_id])

  // ── CANCEL BOOKING ───────────────────────────
  const handleCancel = async () => {
    setCanceling(true)
    setError('')

    try {
      await api.post(`/client/bookings/${booking_id}/cancel`)
      setBooking(prev => ({ ...prev, status: 'canceled' }))
      setShowConfirm(false)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to cancel booking')
    } finally {
      setCanceling(false)
    }
  }

  if (loading) return <Loader />

  if (!booking) {
    return (
      <div className="text-center py-24 text-slate-400">
        Booking not found.
      </div>
    )
  }

  // ── SAFE VEHICLE + DRIVER HANDLING ──────────
  const vehicleName =
    booking.vehicle_name ||
    `${booking.vehicle_brand || ''} ${booking.vehicle_model || ''}`.trim() ||
    'No vehicle'

  const driverName =
    booking.driver_name ||
    'Not assigned yet'

  // ── DETAILS ──────────────────────────────────
  const detail = [
    {
      icon: Car,
      label: 'Vehicle',
      value: vehicleName
    },
    {
      icon: MapPin,
      label: 'Destination',
      value: booking.destination
    },
    {
      icon: Calendar,
      label: 'Pick Date',
      value: booking.pick_date
    },
    {
      icon: Calendar,
      label: 'Return Date',
      value: booking.return_date
    },
    {
      icon: DollarSign,
      label: 'Total Price',
      value: `${Number(booking.total_price || 0).toLocaleString()} RWF`
    },
    {
      icon: User,
      label: 'Driver',
      value: driverName
    }
  ]

  return (
    <div className="animate-fade-in max-w-2xl">

      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="btn-ghost mb-6 -ml-2"
      >
        <ArrowLeft size={16} />
        Back to bookings
      </button>

      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="page-title">
            Booking #{booking.id}
          </h2>
          <p className="page-subtitle">
            Created {booking.created_at?.split('T')[0]}
          </p>
        </div>

        <span className={`badge-${booking.status} text-sm px-3 py-1.5`}>
          {booking.status}
        </span>
      </div>

      {/* Details */}
      <div className="card space-y-5 mb-6">
        {detail.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-4">

            <div className="w-9 h-9 rounded-xl bg-slate-800 flex items-center justify-center">
              <Icon size={15} className="text-slate-400" />
            </div>

            <div>
              <p className="text-xs text-slate-500 font-mono">
                {label}
              </p>
              <p className="text-sm text-slate-200 font-medium mt-0.5">
                {value}
              </p>
            </div>

          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20
                        rounded-xl px-4 py-3 text-red-400 text-sm mb-4">
          {error}
        </div>
      )}

      {/* Cancel button */}
      {booking.status === 'pending' && !showConfirm && (
        <button
          onClick={() => setShowConfirm(true)}
          className="btn-danger"
        >
          <X size={15} />
          Cancel Booking
        </button>
      )}

      {/* Confirm cancel */}
      {showConfirm && (
        <div className="card border-red-500/20 bg-red-500/5">

          <div className="flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-400 mt-0.5" />

            <div>
              <p className="text-sm font-medium text-red-300">
                Cancel this booking?
              </p>
              <p className="text-xs text-slate-400 mt-1">
                This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex gap-3 mt-4">

            <button
              onClick={() => setShowConfirm(false)}
              className="btn-secondary"
            >
              Keep it
            </button>

            <button
              onClick={handleCancel}
              disabled={canceling}
              className="btn-danger"
            >
              {canceling ? 'Canceling…' : 'Yes, cancel'}
            </button>

          </div>

        </div>
      )}

    </div>
  )
}