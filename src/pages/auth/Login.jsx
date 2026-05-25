
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { Mail, Lock, Eye, EyeOff, Car, ArrowRight, AlertCircle } from 'lucide-react'

export default function Login() {
  const { login } = useAuth()
  const navigate  = useNavigate()

  // Form state
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw]     = useState(false)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()          // prevent page reload
    setError('')
    setLoading(true)

    try {
      const user = await login(email, password)

      // Redirect based on role
      const destinations = {
        admin:  '/admin/dashboard',
        client: '/client/vehicles',
        driver: '/driver/dashboard',
      }
      navigate(destinations[user.role] || '/client/vehicles')
    } catch (err) {
      setError(err.response?.data?.detail || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 flex">
      {/* ── Left panel — decorative ── */}
      <div className="hidden lg:flex flex-col w-1/2 bg-gradient-to-br from-slate-900 to-slate-950
                      border-r border-slate-800 relative overflow-hidden p-12">
        {/* Decorative grid */}
        <div className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: 'linear-gradient(rgba(249,115,22,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(249,115,22,0.3) 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />

        {/* Glowing orb */}
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/3 right-0 w-64 h-64 bg-brand-600/5 rounded-full blur-3xl" />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-10 h-10 bg-brand-500 rounded-xl flex items-center justify-center">
            <Car size={20} className="text-white" />
          </div>
          <span className="font-display text-xl font-bold text-white">
            Car<span className="text-brand-400">Rental </span>
          </span>
        </div>

        {/* Tag line */}
        <div className="mt-auto relative z-10">
          <p className="section-label">Streamline Your Operations.</p>
          <h2 className="font-display text-4xl font-bold text-white leading-tight mt-2">
            Experience elegance<br />
            on every <span className="text-brand-400">journey.</span>
          </h2>
          <p className="text-slate-400 mt-4 text-sm leading-relaxed max-w-sm">
            Smart rentals for Rwanda. One platform, total control.
          </p>

          
        </div>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 bg-brand-500 rounded-lg flex items-center justify-center">
              <Car size={16} className="text-white" />
            </div>
            <span className="font-display font-bold text-white">
              Car<span className="text-brand-400">Rental</span>
            </span>
          </div>

          <h2 className="font-display text-3xl font-semibold text-white">Welcome back</h2>
          <p className="text-slate-400 mt-2 text-sm">Sign in to your account</p>

          {/* Error alert */}
          {error && (
            <div className="mt-6 flex items-center gap-3 bg-red-500/10 border border-red-500/20
                            rounded-xl px-4 py-3 text-red-400 text-sm animate-fade-in">
              <AlertCircle size={16} className="flex-shrink-0" />
              {error}
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {/* Email */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="input pl-11"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-slate-400 mb-2">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="input pl-11 pr-12"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2"
            >
              {loading ? 'Signing in…' : 'Sign in'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          {/* Register link */}
          <p className="mt-6 text-center text-sm text-slate-500">
            Don't have an account?{' '}
            <Link to="/register" className="text-brand-400 hover:text-brand-300 font-medium">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
