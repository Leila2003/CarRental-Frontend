import { useState, useEffect, useCallback } from 'react'
import api from '../../api/axios'
import {
  Plus, X, Eye, EyeOff,
  AlertTriangle, Pencil, Trash2, ChevronRight,
  Shield, ShieldOff, UserPlus, Search, AlertCircle,
} from 'lucide-react'

// ── status pill ────────────────────────────────────────────────────────────────
function StatusPill({ approved }) {
  return approved ? (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium
                     bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
      Active
    </span>
  ) : (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium
                     bg-amber-500/10 text-amber-400 border border-amber-500/25">
      <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
      Pending
    </span>
  )
}

// ── avatar ─────────────────────────────────────────────────────────────────────
function Avatar({ name, size = 'md' }) {
  const sz = size === 'lg' ? 'w-14 h-14 text-xl' : 'w-8 h-8 text-sm'
  return (
    <div className={`${sz} rounded-xl bg-gradient-to-br from-brand-500/20 to-orange-500/10
                     border border-brand-500/20 flex items-center justify-center
                     text-brand-400 font-bold font-mono shrink-0`}>
      {name?.[0]?.toUpperCase() ?? '?'}
    </div>
  )
}

// ── modal shell ────────────────────────────────────────────────────────────────
function Modal({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[90vh] animate-slide-up">
        {/* header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-slate-800 shrink-0">
          <div>
            <h3 className="text-white font-semibold text-lg leading-tight">{title}</h3>
            {subtitle && <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="btn-ghost p-2 rounded-xl ml-4">
            <X size={18} />
          </button>
        </div>
        {/* body */}
        <div className="px-6 py-5 overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

// ── error banner ───────────────────────────────────────────────────────────────
function Err({ msg }) {
  if (!msg) return null
  return (
    <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20
                    rounded-xl px-4 py-3 text-red-400 text-sm">
      <AlertCircle size={13} className="shrink-0" /> {msg}
    </div>
  )
}

// ── detail row ─────────────────────────────────────────────────────────────────
function Row({ label, value }) {
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-slate-800/60 last:border-0">
      <span className="text-xs text-slate-500 uppercase tracking-wide">{label}</span>
      <span className="text-sm text-slate-200">{value || '—'}</span>
    </div>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// FORM MODAL — create / edit
// ══════════════════════════════════════════════════════════════════════════════
function FormModal({ driver, onClose, onSaved }) {
  const isEdit = !!driver
  const [form, setForm]   = useState({
    name: driver?.name || '', email: driver?.email || '',
    phone: driver?.phone || '', password: '',
  })
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')

  const set = e => { setError(''); setForm(f => ({ ...f, [e.target.name]: e.target.value })) }

  const submit = async () => {
    if (!form.name || !form.email || !form.phone || (!isEdit && !form.password)) {
      setError('Please fill in all required fields.'); return
    }
    setLoading(true); setError('')
    try {
      const body = {
        name: form.name, email: form.email, phone: form.phone,
        ...(form.password ? { password: form.password } : {}),
      }
      isEdit
        ? await api.put(`/admin/drivers/${driver.id}`, body)
        : await api.post('/admin/drivers', body)
      onSaved(); onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save. Please try again.')
    } finally { setLoading(false) }
  }

  const fields = [
    { label: 'Full Name', name: 'name',     type: 'text',     placeholder: 'e.g. Jean Paul' },
    { label: 'Email',     name: 'email',    type: 'email',    placeholder: 'driver@example.com' },
    { label: 'Phone',     name: 'phone',    type: 'text',     placeholder: '+250 7XX XXX XXX' },
  ]

  return (
    <Modal
      title={isEdit ? 'Edit Driver' : 'New Driver Account'}
      subtitle={isEdit ? `Editing ${driver.name}` : 'Create a driver — active immediately'}
      onClose={onClose}
    >
      <div className="space-y-4">
        <Err msg={error} />

        {fields.map(f => (
          <div key={f.name}>
            <label className="block text-sm text-slate-400 mb-2">{f.label}</label>
            <input
              name={f.name}
              type={f.type}
              value={form[f.name]}
              onChange={set}
              placeholder={f.placeholder}
              className="input"
            />
          </div>
        ))}

        {/* password */}
        <div>
          <label className="block text-sm text-slate-400 mb-2">
            {isEdit ? 'New Password' : 'Password'}
          </label>
          <div className="relative">
            <input
              name="password"
              type={showPw ? 'text' : 'password'}
              value={form.password}
              onChange={set}
              placeholder={isEdit ? 'Leave blank to keep current' : 'Min. 8 characters'}
              className="input pr-10"
            />
            <button type="button" onClick={() => setShowPw(s => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors">
              {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          {isEdit && <p className="text-xs text-slate-600 mt-1">Only fill this if you want to change the password.</p>}
        </div>

        <div className="border-t border-slate-800 -mx-6 my-1" />

        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={submit} disabled={loading} className="btn-primary flex-1">
            {loading ? 'Saving…' : isEdit ? 'Save Changes' : 'Create Driver'}
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// DETAIL MODAL
// ══════════════════════════════════════════════════════════════════════════════
function DetailModal({ driver: init, onClose, onEdit, onDelete, onApprovalChange }) {
  const [driver, setDriver]         = useState(init)
  const [approving, setApproving]   = useState(false)
  const [deleting, setDeleting]     = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const [error, setError]           = useState('')

  const approve = async (val) => {
    setApproving(true); setError('')
    try {
      const res = await api.patch(`/admin/drivers/${driver.id}/approve`, null, { params: { approve: val } })
      setDriver(res.data)
      onApprovalChange(driver.id, res.data.is_approved)
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to update.')
    } finally { setApproving(false) }
  }

  const del = async () => {
    setDeleting(true)
    try {
      await api.delete(`/admin/drivers/${driver.id}`)
      onDelete(driver.id); onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to delete.')
      setDeleting(false)
    }
  }

  return (
    <Modal title="Driver Profile" subtitle={`ID #${driver.id}`} onClose={onClose}>
      <div className="space-y-4">

        {/* identity */}
        <div className="flex items-center gap-4 pb-2">
          <Avatar name={driver.name} size="lg" />
          <div>
            <p className="text-white font-semibold text-base">{driver.name}</p>
            <div className="mt-1"><StatusPill approved={driver.is_approved} /></div>
          </div>
        </div>

        {/* info rows */}
        <div className="bg-slate-800/30 rounded-xl px-4 py-1">
          <Row label="Email"  value={driver.email} />
          <Row label="Phone"  value={driver.phone} />
          {/* <Row label="Joined" value={driver.created_at?.split('T')[0]} /> */}
        </div>

        <Err msg={error} />

        {/* approve / suspend */}
        {!driver.is_approved ? (
          <button onClick={() => approve(true)} disabled={approving} className="btn-primary w-full">
            <Shield size={14} />
            {approving ? 'Processing…' : 'Approve Driver'}
          </button>
        ) : (
          <button onClick={() => approve(false)} disabled={approving} className="btn-secondary w-full">
            <ShieldOff size={14} />
            {approving ? 'Processing…' : 'Suspend Driver'}
          </button>
        )}

        <div className="border-t border-slate-800 -mx-6" />

        {/* edit + delete */}
        <div className="flex gap-2">
          <button onClick={() => { onClose(); onEdit(driver) }}
                  className="btn-ghost flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm">
            <Pencil size={13} /> Edit
          </button>

          {!confirmDel ? (
            <button onClick={() => setConfirmDel(true)}
                    className="btn-danger flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm">
              <Trash2 size={13} /> Delete
            </button>
          ) : (
            <button onClick={del} disabled={deleting}
                    className="btn-danger flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm
                               opacity-90 ring-2 ring-red-500/40">
              <AlertTriangle size={13} />
              {deleting ? 'Deleting…' : 'Confirm'}
            </button>
          )}
        </div>

      </div>
    </Modal>
  )
}

// ══════════════════════════════════════════════════════════════════════════════
// MAIN PAGE
// ══════════════════════════════════════════════════════════════════════════════
const FILTERS = [
  { label: 'All Drivers', value: '' },
  { label: 'Active',      value: 'true'  },
  { label: 'Pending',     value: 'false' },
]

export default function AdminDrivers() {
  const [drivers, setDrivers]       = useState([])
  const [loading, setLoading]       = useState(true)
  const [page, setPage]             = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal]           = useState(0)
  const [filter, setFilter]         = useState('')
  const [search, setSearch]         = useState('')

  const [selected, setSelected] = useState(null)
  const [editing, setEditing]   = useState(null)
  const [creating, setCreating] = useState(false)

  const fetchDrivers = useCallback(async () => {
    setLoading(true)
    try {
      const params = { page, page_size: 15 }
      if (filter !== '') params.approved = filter
      const res = await api.get('/admin/drivers', { params })
      setDrivers(res.data.items || [])
      setTotal(res.data.total || 0)
      setTotalPages(res.data.total_pages || 1)
    } catch { setDrivers([]) }
    finally { setLoading(false) }
  }, [page, filter])

  useEffect(() => { fetchDrivers() }, [fetchDrivers])

  const updateLocal = useCallback((id, patch) =>
    setDrivers(prev => prev.map(d => d.id === id ? { ...d, ...patch } : d)), [])
  const removeLocal = useCallback((id) =>
    setDrivers(prev => prev.filter(d => d.id !== id)), [])

  const visible = search.trim()
    ? drivers.filter(d =>
        d.name?.toLowerCase().includes(search.toLowerCase()) ||
        d.email?.toLowerCase().includes(search.toLowerCase()) ||
        d.phone?.includes(search)
      )
    : drivers

  return (
    <div className="animate-fade-in">

      {/* ── header ── */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Drivers</h2>
          <p className="page-subtitle">
            {total} driver{total !== 1 ? 's' : ''} registered
          </p>
        </div>
        <button onClick={() => setCreating(true)} className="btn-primary">
          <UserPlus size={15} /> Add Driver
        </button>
      </div>

      {/* ── toolbar ── */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        {/* filter pills */}
        <div className="flex gap-2 p-1 bg-slate-900 rounded-xl border border-slate-700">
          {FILTERS.map(f => (
            <button
              key={f.value}
              onClick={() => { setFilter(f.value); setPage(1) }}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all
                ${filter === f.value
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
                }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* search */}
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search name, email, phone…"
            className="input pl-9"
          />
        </div>
      </div>

      {/* ── content ── */}
      {loading ? (
        <div className="flex items-center justify-center py-24">
          <div className="w-8 h-8 rounded-full border-2 border-brand-500/30 border-t-brand-500 animate-spin" />
        </div>
      ) : visible.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-slate-500">
          <UserPlus size={40} className="mb-4 opacity-40" />
          <p className="font-medium text-slate-400">No drivers found</p>
          <p className="text-sm mt-1">Try adjusting the filter or add a new driver.</p>
          <button onClick={() => setCreating(true)} className="btn-primary mt-5">
            <Plus size={15} /> Add First Driver
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800">
                {['#', 'Driver', 'Email', 'Phone', 'Status', ''].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold
                                         text-slate-500 uppercase tracking-wider">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {visible.map((d, i) => (
                <tr
                  key={d.id}
                  onClick={() => setSelected(d)}
                  className="bg-slate-900/30 hover:bg-slate-800/40 cursor-pointer transition-colors group"
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-600">
                    {String(d.id).padStart(3, '0')}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <Avatar name={d.name} />
                      <span className="font-medium text-slate-200">{d.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-400">{d.email}</td>
                  <td className="px-4 py-3.5 text-slate-400 font-mono text-xs">{d.phone || '—'}</td>
                  <td className="px-4 py-3.5"><StatusPill approved={d.is_approved} /></td>
                  <td className="px-4 py-3.5 text-right">
                    <ChevronRight size={15}
                      className="text-slate-700 group-hover:text-brand-500 transition-colors ml-auto" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── pagination ── */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4">
          <p className="text-xs text-slate-600 font-mono">Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-30"
            >
              Prev
            </button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn-secondary px-4 py-2 text-sm disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* ── modals ── */}
      {selected && (
        <DetailModal
          driver={selected}
          onClose={() => setSelected(null)}
          onEdit={d => { setSelected(null); setEditing(d) }}
          onDelete={id => { removeLocal(id); setTotal(t => t - 1) }}
          onApprovalChange={(id, val) => updateLocal(id, { is_approved: val })}
        />
      )}

      {(creating || editing) && (
        <FormModal
          driver={editing || null}
          onClose={() => { setCreating(false); setEditing(null) }}
          onSaved={() => { fetchDrivers(); setTotal(t => creating ? t + 1 : t) }}
        />
      )}

    </div>
  )
}
