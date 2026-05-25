import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import VehicleCard from '../../components/VehicleCard'
import Loader from '../../components/Loader'
import {
  Plus,
  X,
  Save,
  Trash2,
  Pencil,
  AlertCircle,
  Car,
  Image as ImageIcon,
} from 'lucide-react'

// ─────────────────────────────────────────────────────────────
// VEHICLE MODAL
// ─────────────────────────────────────────────────────────────
function VehicleModal({ vehicle, onClose, onSaved }) {
  const isEdit = !!vehicle?.id

  const [form, setForm] = useState({
    brand: vehicle?.brand || '',
    model: vehicle?.model || '',
    type: vehicle?.type || '',
    driver_id: vehicle?.driver_id || '',
  })

  const [image, setImage] = useState(null)

  const [preview, setPreview] = useState(
    vehicle?.image
      ? `http://127.0.0.1:8000/uploads/${vehicle.image}`
      : null
  )

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) =>
    setForm((p) => ({
      ...p,
      [e.target.name]: e.target.value,
    }))

  const handleImageChange = (e) => {
    const file = e.target.files[0]

    if (file) {
      setImage(file)
      setPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const formData = new FormData()

      formData.append('brand', form.brand)
      formData.append('model', form.model)
      formData.append('type', form.type)

      if (form.driver_id) {
        formData.append('driver_id', Number(form.driver_id))
      }

      if (image) {
        formData.append('file', image)
      }

      if (isEdit) {
        await api.put(`/admin/vehicles/${vehicle.id}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
      } else {
        await api.post('/admin/vehicles', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        })
      }

      onSaved()
    } catch (err) {
      console.error(err)
      setError(err.response?.data?.detail || 'Failed to save vehicle')
    } finally {
      setLoading(false)
    }
  }

  const FIELDS = [
    {
      name: 'brand',
      label: 'Brand',
      placeholder: 'Toyota',
      required: true,
    },
    {
      name: 'model',
      label: 'Model',
      placeholder: 'Prado',
      required: true,
    },
    {
      name: 'type',
      label: 'Type',
      placeholder: ' BMW/LC 300 / V8',
      required: true,
    },
    {
      name: 'driver_id',
      label: 'Driver ID',
      placeholder: '4',
      type: 'number',
    },
  ]

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 overflow-y-auto flex items-start justify-center p-4 animate-fade-in">

      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl animate-slide-up overflow-hidden my-10">

        {/* HEADER */}
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h3 className="text-xl font-semibold text-white">
            {isEdit ? 'Edit Vehicle' : 'Add New Vehicle'}
          </h3>

          <button onClick={onClose} className="btn-ghost p-2 rounded-xl">
            <X size={18} />
          </button>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">

          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3 text-red-400 text-sm">
              <AlertCircle size={15} />
              {error}
            </div>
          )}

          {/* INPUTS */}
          {FIELDS.map((f) => (
            <div key={f.name}>
              <label className="block text-sm text-slate-400 mb-2">
                {f.label}
              </label>

              <input
                type={f.type || 'text'}
                name={f.name}
                value={form[f.name]}
                onChange={handleChange}
                className="input"
                placeholder={f.placeholder}
                required={f.required}
              />
            </div>
          ))}

          {/* IMAGE */}
          <div>
            <label className="block text-sm text-slate-400 mb-2">
              Vehicle Image
            </label>

            <label className="border-2 border-dashed border-slate-700 rounded-xl p-5 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-brand-500 transition">

              <ImageIcon size={28} className="text-slate-500" />

              <span className="text-sm text-slate-400">
                Click to upload image
              </span>

              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {preview && (
              <img
                src={preview}
                alt="Preview"
                className="mt-4 w-full h-52 object-cover rounded-xl border border-slate-700"
              />
            )}
          </div>

          {/* BUTTONS */}
          <div className="flex gap-3 pt-2">

            <button type="button" onClick={onClose} className="btn-secondary flex-1">
              Cancel
            </button>

            <button type="submit" disabled={loading} className="btn-primary flex-1">
              <Save size={15} />
              {loading ? 'Saving...' : isEdit ? 'Update' : 'Create'}
            </button>

          </div>
        </form>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────────────
export default function AdminVehicles() {
  const [vehicles, setVehicles] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [deleting, setDeleting] = useState(null)
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const fetchVehicles = useCallback(async () => {
    setLoading(true)

    try {
      const res = await api.get('/admin/vehicles', {
        params: {
          page,
          page_size: 12,
        },
      })

      const items = res.data.items || []

      const formatted = items.map((v) => ({
        ...v,
        image_url: v.image
          ? `http://127.0.0.1:8000/uploads/${v.image}`
          : null,
      }))

      setVehicles(formatted)

      setTotalPages(Math.ceil((res.data.total || 1) / 12))
    } catch (err) {
      console.error(err)
      setVehicles([])
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => {
    fetchVehicles()
  }, [fetchVehicles])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle?')) return

    setDeleting(id)

    try {
      await api.delete(`/admin/vehicles/${id}`)
      fetchVehicles()
    } catch (err) {
      console.error(err)
      alert(err.response?.data?.detail || 'Failed to delete vehicle')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div className="animate-fade-in">

      {/* HEADER */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Vehicles</h2>
          <p className="page-subtitle">Manage your fleet</p>
        </div>

        <button onClick={() => setModal('new')} className="btn-primary">
          <Plus size={16} />
          Add Vehicle
        </button>
      </div>

      {/* LOADING */}
      {loading ? (
        <Loader />
      ) : vehicles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500">
          <Car size={40} className="mb-4 opacity-40" />
          <p>No vehicles yet</p>

          <button onClick={() => setModal('new')} className="btn-primary mt-4">
            <Plus size={15} />
            Add first vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">

          {vehicles.map((v) => (
            <VehicleCard
              key={v.id}
              vehicle={v}
              actions={
                <>
                  <button onClick={() => setModal(v)} className="btn-ghost px-3 py-2 text-xs">
                    <Pencil size={14} />
                  </button>

                  <button
                    onClick={() => handleDelete(v.id)}
                    disabled={deleting === v.id}
                    className="btn-danger px-3 py-2 text-xs"
                  >
                    <Trash2 size={14} />
                  </button>
                </>
              }
            />
          ))}

        </div>
      )}

      {/* MODAL */}
      {modal !== null && (
        <VehicleModal
          vehicle={modal === 'new' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null)
            fetchVehicles()
          }}
        />
      )}

    </div>
  )
}