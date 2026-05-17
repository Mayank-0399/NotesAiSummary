import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'

function Signup() {
  const navigate = useNavigate()
  const { isDarkMode, toggleDarkMode } = useAuth()

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    if (!form.name || !form.email || !form.password) {
      setError('All fields are required')
      setLoading(false)
      return
    }

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      setLoading(false)
      return
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(form.email)) {
      setError('Please enter a valid email address')
      setLoading(false)
      return
    }

    try {
      const res = await API.post('/auth/signup', form)

      if (res.status === 201 || res.status === 200) {
        setSuccess('Account created. Redirecting to login...')
        setTimeout(() => navigate('/login'), 650)
      }
    } catch (err) {
      console.error('Signup error:', err)

      if (!err.response) {
        setError('Network Error - Backend server is not running. Please start the backend on http://localhost:5000')
      } else {
        setError(err.response?.data?.error || err.message || 'Signup failed. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-950'}`}>
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        <section className="flex items-center justify-center px-4 py-10 sm:px-6 lg:px-10">
          <button
            onClick={toggleDarkMode}
            className={`absolute right-4 top-4 rounded-full px-4 py-2 text-sm font-bold transition ${
              isDarkMode
                ? 'border border-white/10 bg-white/5 text-slate-200 hover:bg-white/10'
                : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            {isDarkMode ? 'Light' : 'Dark'}
          </button>

          <form
            onSubmit={handleSubmit}
            className={`w-full max-w-md rounded-lg border p-6 shadow-2xl sm:p-8 ${
              isDarkMode
                ? 'border-white/10 bg-white/[0.04] shadow-black/40'
                : 'border-white bg-white shadow-slate-200/80'
            }`}
          >
            <p className={`text-sm font-bold uppercase tracking-[0.22em] ${isDarkMode ? 'text-emerald-200' : 'text-emerald-700'}`}>
              Start fresh
            </p>
            <h1 className="mt-3 text-3xl font-black tracking-tight">
              Create your Peblo account
            </h1>
            <p className={`mt-2 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Set up a focused workspace for notes, summaries, and action items.
            </p>

            {error && (
              <div className={`mt-6 rounded-lg border px-4 py-3 text-sm ${
                isDarkMode
                  ? 'border-red-300/20 bg-red-500/10 text-red-100'
                  : 'border-red-200 bg-red-50 text-red-700'
              }`}>
                {error}
              </div>
            )}

            {success && (
              <div className={`mt-6 rounded-lg border px-4 py-3 text-sm ${
                isDarkMode
                  ? 'border-emerald-300/20 bg-emerald-500/10 text-emerald-100'
                  : 'border-emerald-200 bg-emerald-50 text-emerald-700'
              }`}>
                {success}
              </div>
            )}

            <div className="mt-6 space-y-4">
              <div>
                <label className={`mb-2 block text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Full name
                </label>
                <input
                  type="text"
                  name="name"
                  placeholder="Maya Sharma"
                  className={`w-full rounded-lg border px-4 py-3 outline-none transition ${
                    isDarkMode
                      ? 'border-white/10 bg-slate-950/70 text-white placeholder:text-slate-600 focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/10'
                      : 'border-slate-200 bg-slate-50 text-slate-950 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100'
                  }`}
                  value={form.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className={`mb-2 block text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  className={`w-full rounded-lg border px-4 py-3 outline-none transition ${
                    isDarkMode
                      ? 'border-white/10 bg-slate-950/70 text-white placeholder:text-slate-600 focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/10'
                      : 'border-slate-200 bg-slate-50 text-slate-950 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100'
                  }`}
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div>
                <label className={`mb-2 block text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  placeholder="At least 6 characters"
                  className={`w-full rounded-lg border px-4 py-3 outline-none transition ${
                    isDarkMode
                      ? 'border-white/10 bg-slate-950/70 text-white placeholder:text-slate-600 focus:border-emerald-300/60 focus:ring-4 focus:ring-emerald-300/10'
                      : 'border-slate-200 bg-slate-50 text-slate-950 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100'
                  }`}
                  value={form.password}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-lg bg-emerald-400 px-5 py-3 text-sm font-black text-slate-950 shadow-lg shadow-emerald-400/20 transition hover:-translate-y-0.5 hover:bg-emerald-300 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:shadow-none"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>

            <p className={`mt-5 text-center text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Already have an account?
              <Link to="/login" className={`ml-2 font-black ${isDarkMode ? 'text-emerald-200 hover:text-emerald-100' : 'text-emerald-700 hover:text-emerald-900'}`}>
                Login
              </Link>
            </p>
          </form>
        </section>

        <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(16,185,129,0.18),transparent_36%),linear-gradient(315deg,rgba(34,211,238,0.16),transparent_34%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:42px_42px]" />

          <div className="relative">
            <div className="mb-16 flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-emerald-300 text-lg font-black text-slate-950">
                P
              </div>
              <div>
                <p className="font-black">Peblo Notes</p>
                <p className="text-sm text-slate-400">Personal knowledge, sharpened</p>
              </div>
            </div>

            <h2 className="max-w-2xl text-5xl font-black tracking-tight">
              A calmer system for sharper work.
            </h2>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              Save notes, extract decisions, and keep important ideas from dissolving into chat history.
            </p>
          </div>

          <div className="relative rounded-lg border border-white/10 bg-white/5 p-5 backdrop-blur">
            <p className="text-sm font-bold uppercase tracking-[0.22em] text-emerald-200">
              Workspace preview
            </p>
            <div className="mt-4 space-y-3">
              <div className="h-3 w-2/3 rounded-full bg-white/70" />
              <div className="h-3 w-full rounded-full bg-white/20" />
              <div className="h-3 w-5/6 rounded-full bg-white/20" />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Signup
