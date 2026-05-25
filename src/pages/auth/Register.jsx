import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import {
  User, Mail, Phone, Lock, Eye, EyeOff,
  Car, ArrowRight, AlertCircle, CheckCircle
} from 'lucide-react'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', role: 'client'  // ← hardcoded, no UI
  })
  const [showPw, setShowPw]   = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (e) =>
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(form)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-8">
      <div className="w-full max-w-md animate-slide-up">

        {/* Logo */}
        <div className="flex items-center gap-2 mb-8">
          <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
            <Car size={16} className="text-white" />
          </div>
          <span className="font-display font-bold text-white">
            PTS<span className="text-brand-400">Car Rental</span>
          </span>
        </div>

        <h2 className="font-display text-3xl font-semibold text-white">Create an account</h2>
        <p className="text-slate-400 mt-2 text-sm">Join PTS today</p>

        {/* Success */}
        {success && (
          <div className="mt-6 flex items-center gap-3 bg-emerald-500/10 border border-emerald-500/20
                          rounded-xl px-4 py-3 text-emerald-400 text-sm animate-fade-in">
            <CheckCircle size={16} />
            Account created! Redirecting to login…
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20
                          rounded-xl px-4 py-3 text-red-400 text-sm animate-fade-in">
            <AlertCircle size={16} className="shrink-0" />
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-8 space-y-4">

          <div>
            <label className="block text-sm text-slate-400 mb-2">Full name</label>
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className="input pl-11"
                placeholder="Jean Paul Habimana"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">Email address</label>
            <div className="relative">
              <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                className="input pl-11"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">Phone number</label>
            <div className="relative">
              <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className="input pl-11"
                placeholder="+250 7xx xxx xxx"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-2">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type={showPw ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                className="input pl-11 pr-12"
                placeholder="••••••••"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPw(s => !s)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* ← role select is gone; 'client' is sent silently via form state */}
          

          <button
            type="submit"
            disabled={loading || success}
            className="btn-primary w-full mt-2"
          >
            {loading ? 'Creating account…' : 'Create account'}
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  )
}