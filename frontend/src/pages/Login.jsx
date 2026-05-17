import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import API from '../services/api'
import { useAuth } from '../context/AuthContext'

function Login() {
  const navigate = useNavigate()
  const { login, isDarkMode, toggleDarkMode } = useAuth()

  const [form, setForm] = useState({
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    if (!form.email || !form.password) {
      setError('Email and password are required')
      setLoading(false)
      return
    }

    try {
      const res = await API.post('/auth/login', form)

      if (res.data && res.data.user && res.data.token) {
        login(res.data.user, res.data.token)
        navigate('/dashboard')
      } else {
        setError('Invalid response from server')
      }
    } catch (err) {
      console.error('Login error:', err)

      if (!err.response) {
        setError('Network Error - Backend server is not running. Please start the backend on http://localhost:5000')
      } else {
        setError(err.response?.data?.error || err.message || 'Login failed')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-100 text-slate-950'}`}>
      <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
        <section className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(34,211,238,0.18),transparent_36%),linear-gradient(315deg,rgba(167,139,250,0.18),transparent_34%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] bg-[size:42px_42px]" />

          <div className="relative">
            <div className="mb-16 flex items-center gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-lg bg-cyan-300 text-lg font-black text-slate-950">
                P
              </div>
              <div>
                <p className="font-black">Peblo Notes</p>
                <p className="text-sm text-slate-400">AI note workspace</p>
              </div>
            </div>

            <h1 className="max-w-2xl text-5xl font-black tracking-tight">
              Turn scattered notes into clear next steps.
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-slate-300">
              Capture ideas, generate summaries, and keep your work moving from one focused command center.
            </p>
          </div>

          <div className="relative grid grid-cols-3 gap-3">
            {['Fast capture', 'AI summaries', 'Action items'].map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/5 p-4 backdrop-blur">
                <p className="text-sm font-bold text-slate-200">{item}</p>
              </div>
            ))}
          </div>
        </section>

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
            <p className={`text-sm font-bold uppercase tracking-[0.22em] ${isDarkMode ? 'text-cyan-200' : 'text-cyan-700'}`}>
              Welcome back
            </p>
            <h2 className="mt-3 text-3xl font-black tracking-tight">
              Login to your workspace
            </h2>
            <p className={`mt-2 text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Pick up right where your notes left off.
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

            <div className="mt-6 space-y-4">
              <div>
                <label className={`mb-2 block text-sm font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  className={`w-full rounded-lg border px-4 py-3 outline-none transition ${
                    isDarkMode
                      ? 'border-white/10 bg-slate-950/70 text-white placeholder:text-slate-600 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10'
                      : 'border-slate-200 bg-slate-50 text-slate-950 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100'
                  }`}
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
                  placeholder="Enter your password"
                  value={form.password}
                  className={`w-full rounded-lg border px-4 py-3 outline-none transition ${
                    isDarkMode
                      ? 'border-white/10 bg-slate-950/70 text-white placeholder:text-slate-600 focus:border-cyan-300/60 focus:ring-4 focus:ring-cyan-300/10'
                      : 'border-slate-200 bg-slate-50 text-slate-950 placeholder:text-slate-400 focus:border-cyan-500 focus:ring-4 focus:ring-cyan-100'
                  }`}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-lg bg-slate-950 px-5 py-3 text-sm font-black text-white shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400 dark:bg-cyan-300 dark:text-slate-950 dark:hover:bg-cyan-200"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <p className={`mt-5 text-center text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
              Do not have an account?
              <Link to="/signup" className={`ml-2 font-black ${isDarkMode ? 'text-cyan-200 hover:text-cyan-100' : 'text-cyan-700 hover:text-cyan-900'}`}>
                Create one
              </Link>
            </p>
          </form>
        </section>
      </div>
    </div>
  )
}

export default Login
