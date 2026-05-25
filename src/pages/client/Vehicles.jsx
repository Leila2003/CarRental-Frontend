import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import VehicleCard from '../../components/VehicleCard'
import Loader from '../../components/Loader'
import {
  Search,
  SlidersHorizontal,
  X,
  Car,
  ArrowRight,
  CheckCircle,
  AlertCircle,
  ChevronRight,
} from 'lucide-react'

// ────────────────────────────────────────────────────────────
// TERMS PER VEHICLE TYPE
// ────────────────────────────────────────────────────────────
const VEHICLE_TERMS = {
  'BMW/LC 300': [
    'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'V8': [
    'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'TXL Prado': [
    'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'Toyota RAV4': [
   'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'Toyota Vigo': [
   'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'Highroof Van': [
   'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
    
  ],
  'Staria Van': [
   'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'Coaster Bus': [
    'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'Executive Bus': [
    'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
  'Presidential Bus': [
    'A qualified driver shall be assigned and provided by the Company for the entire duration of the booking.',
    'All fuel expenses arising during the rental period shall be fully covered by the Company.',
    'The driver shall be obligated to operate the Vehicle solely to the destination(s) specified and selected at the time of booking, and any additional destinations shall require prior approval from the Company.',
    'Any traffic fines, penalties, or legal infractions incurred during the rental period shall remain the sole responsibility of the Company.',
    'The driver shall strictly adhere to all speed limits and road regulations as prescribed by national traffic laws. Any request by the Client to exceed legal speed limits shall not be permitted under any circumstances.',
    'The Client is required to keep the Vehicle in a clean and orderly condition throughout the rental period',
    'Smoking is strictly prohibited inside the vehicle at all times.',
  ],
}

// ────────────────────────────────────────────────────────────
// BOOKING MODAL
// ────────────────────────────────────────────────────────────
function BookingModal({ vehicle, onClose, onSuccess }) {

  const [form, setForm] = useState({
    pick_date: '',
    return_date: '',
    origin: 'Kigali',
    destination: '',
  })

  const [destinations, setDestinations] = useState([])
  const [estimatedPrice, setEstimatedPrice] = useState(null)
  const [agreedToTerms, setAgreedToTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const terms = vehicle?.type ? VEHICLE_TERMS[vehicle.type] : null

  // ─────────────────────────────────────────────────────────
  // LOAD DESTINATIONS
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const res = await api.get('/client/destinations')
        console.log('DESTINATIONS:', res.data)
        setDestinations(res.data.destinations || [])
      } catch (err) {
        console.error('Failed loading destinations:', err)
        setDestinations([])
      }
    }
    fetchDestinations()
  }, [])

  // Reset agreement when vehicle changes
  useEffect(() => {
    setAgreedToTerms(false)
  }, [vehicle?.id])

  // ─────────────────────────────────────────────────────────
  // HANDLE INPUT CHANGE
  // ─────────────────────────────────────────────────────────
  const handleChange = (e) => {
    setForm(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }))
  }

  // ─────────────────────────────────────────────────────────
  // CALCULATE PRICE
  // ─────────────────────────────────────────────────────────
  useEffect(() => {
    const calculatePrice = async () => {
      if (!form.destination || !form.pick_date || !form.return_date) {
        setEstimatedPrice(null)
        return
      }
      try {
        const res = await api.post('/client/price-estimate', {
          destination: form.destination,
          vehicle_type: vehicle.type,
          pick_date: form.pick_date,
          return_date: form.return_date,
        })
        console.log('PRICE RESPONSE:', res.data)
        setEstimatedPrice(res.data.total_price || res.data.price || null)
      } catch (err) {
        console.error('Price calculation failed:', err)
        setEstimatedPrice(null)
      }
    }
    calculatePrice()
  }, [form.destination, form.pick_date, form.return_date, vehicle.type])

  // ─────────────────────────────────────────────────────────
  // SUBMIT BOOKING
  // ─────────────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await api.post('/client/bookings', {
        vehicle_id: vehicle.id,
        pick_date: form.pick_date,
        return_date: form.return_date,
        destination: form.destination,
      })
      onSuccess()
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.detail || 'Booking failed')
    } finally {
      setLoading(false)
    }
  }

  const canSubmit = !loading && (!terms || agreedToTerms)

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden animate-slide-up">

        {/* HEADER */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <div>
            <h3 className="text-xl font-semibold text-white">
              Book Vehicle
            </h3>
            <p className="text-sm text-slate-400 mt-1">
              {vehicle.brand} {vehicle.model}
              {vehicle.type && (
                <span className="ml-2 text-xs bg-slate-800 text-slate-500 px-2 py-0.5 rounded-full">
                  {vehicle.type}
                </span>
              )}
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl">
            <X size={18} />
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 max-h-[75vh] overflow-y-auto"
        >

          {/* ERROR */}
          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* DATES */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Pick-up date
              </label>
              <input
                type="date"
                name="pick_date"
                value={form.pick_date}
                onChange={handleChange}
                className="input"
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-2">
                Return date
              </label>
              <input
                type="date"
                name="return_date"
                value={form.return_date}
                onChange={handleChange}
                className="input"
                min={form.pick_date || new Date().toISOString().split('T')[0]}
                required
              />
            </div>
          </div>

          {/* DESTINATION */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Destination
            </label>
            <select
              name="destination"
              value={form.destination}
              onChange={handleChange}
              className="input"
              required
            >
              <option value="">Select destination</option>
              {destinations.map((d, index) => (
                <option key={index} value={d}>{d}</option>
              ))}
            </select>
          </div>

          {/* PRICE DISPLAY */}
          {estimatedPrice && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-4">
              <h3 className="text-2xl font-bold text-emerald-400">
                {Number(estimatedPrice).toLocaleString()} RWF
              </h3>
            </div>
          )}

          {/* ── TERMS & CONDITIONS ── */}
          {terms && (
            <div className="bg-slate-800/60 border border-blue-500/20 rounded-xl p-4 animate-fade-in">

              {/* T&C Header */}
              <div className="flex items-center gap-2 mb-3">
                <AlertCircle size={13} className="text-blue-400 shrink-0" />
                <span className="text-xs font-semibold text-blue-400 uppercase tracking-wider">
                  Terms &amp; Conditions
                </span>
                <span className="ml-auto text-xs bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded-full border border-blue-500/20">
                  {vehicle.type}
                </span>
              </div>

              {/* T&C List */}
              <ul className="space-y-2 mb-4">
                {terms.map((term, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-400 leading-relaxed">
                    <ChevronRight size={12} className="text-blue-500/60 mt-0.5 shrink-0" />
                    {term}
                  </li>
                ))}
              </ul>

              {/* Agreement checkbox */}
              <label className="flex items-start gap-2.5 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={e => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 w-4 h-4 accent-brand-500 cursor-pointer"
                />
                <span className="text-xs text-slate-400 group-hover:text-slate-300 transition-colors leading-relaxed">
                  I have read and agree to the terms &amp; conditions for this{' '}
                  <span className="text-white font-medium">{vehicle.type}</span> booking.
                </span>
              </label>
            </div>
          )}

          {/* BUTTONS */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? 'Booking...' : 'Request Booking'}
              {!loading && <ArrowRight size={15} />}
            </button>
          </div>

        </form>
      </div>
    </div>
  )
}

// ────────────────────────────────────────────────────────────
// MAIN PAGE
// ────────────────────────────────────────────────────────────
export default function ClientVehicles() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)

  const [filters, setFilters] = useState({
    brand: '',
    model: '',
    type: '',
    page: 1,
  })

  const [totalPages, setTotalPages] = useState(1)
  const [selected, setSelected] = useState(null)
  const [booked, setBooked] = useState(false)

  // ── Fetch vehicles ───────────────────────────────────────
  const fetchVehicles = useCallback(async () => {
    setLoading(true)
    try {
      const params = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '')
      )
      const res = await api.get('/client/vehicles', { params })
      setVehicles(res.data?.vehicles || res.data?.items || [])
      setTotalPages(res.data?.total_pages || 1)
    } catch (err) {
      console.error(err)
      setVehicles([])
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    fetchVehicles()
  }, [fetchVehicles])

  // ── Filters ──────────────────────────────────────────────
  const handleFilter = (key, val) => {
    setFilters((prev) => ({ ...prev, [key]: val, page: 1 }))
  }

  // ── Booking success ──────────────────────────────────────
  const handleBookingSuccess = () => {
    setSelected(null)
    setBooked(true)
    setTimeout(() => setBooked(false), 4000)
    fetchVehicles()
  }

  return (
    <div className="animate-fade-in">

      {/* SUCCESS TOAST */}
      {booked && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-5 py-3 rounded-2xl shadow-xl animate-slide-up text-sm">
          <CheckCircle size={16} />
          Booking submitted successfully!
        </div>
      )}

      {/* PAGE HEADER */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Browse Cars</h2>
          <p className="page-subtitle">Find the perfect vehicle for your journey</p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="card mb-6">
        <div className="flex items-center gap-2 mb-4">
          <SlidersHorizontal size={15} className="text-slate-500" />
          <span className="text-sm font-medium text-slate-400">Filters</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              className="input pl-9 py-2"
              placeholder="Brand (e.g. Toyota)"
              value={filters.brand}
              onChange={(e) => handleFilter('brand', e.target.value)}
            />
          </div>
          <input
            className="input py-2"
            placeholder="Model (e.g. Prado)"
            value={filters.model}
            onChange={(e) => handleFilter('model', e.target.value)}
          />
          <input
            className="input py-2"
            placeholder="Type (e.g. V8/BMW/LC 300)"
            value={filters.type}
            onChange={(e) => handleFilter('type', e.target.value)}
          />
        </div>
      </div>

      {/* VEHICLES */}
      {loading ? (
        <Loader />
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500">
          <Car size={40} className="mb-4 opacity-40" />
          <p className="font-medium">No vehicles found</p>
          <p className="text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {vehicles.map((v) => (
            <VehicleCard
              key={v.id}
              vehicle={v}
              onClick={() => setSelected(v)}
            />
          ))}
        </div>
      )}

      {/* PAGINATION */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 mt-8">
          <button
            onClick={() => handleFilter('page', Math.max(1, filters.page - 1))}
            disabled={filters.page <= 1}
            className="btn-secondary px-4 py-2 text-sm"
          >
            Previous
          </button>
          <span className="text-slate-400 text-sm font-mono">
            {filters.page} / {totalPages}
          </span>
          <button
            onClick={() => handleFilter('page', Math.min(totalPages, filters.page + 1))}
            disabled={filters.page >= totalPages}
            className="btn-secondary px-4 py-2 text-sm"
          >
            Next
          </button>
        </div>
      )}

      {/* BOOKING MODAL */}
      {selected && (
        <BookingModal
          vehicle={selected}
          onClose={() => setSelected(null)}
          onSuccess={handleBookingSuccess}
        />
      )}
    </div>
  )
}
