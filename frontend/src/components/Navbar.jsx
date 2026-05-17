import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const { logout, user } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const linkClass = ({ isActive }) =>
    [
      'rounded-full px-4 py-2 text-sm font-semibold transition',
      isActive
        ? 'bg-white text-slate-950 shadow-sm'
        : 'text-slate-300 hover:bg-white/10 hover:text-white',
    ].join(' ')

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-cyan-400 text-lg font-black text-slate-950 shadow-lg shadow-cyan-400/20">
            P
          </div>

          <div>
            <p className="text-base font-bold tracking-tight text-white">
              Peblo Notes
            </p>
            <p className="hidden text-xs text-slate-400 sm:block">
              AI-powered thinking space
            </p>
          </div>
        </div>

        <nav className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 p-1">
          <NavLink to="/dashboard" className={linkClass}>
            Dashboard
          </NavLink>
          <NavLink to="/notes" className={linkClass}>
            Notes
          </NavLink>
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold text-white">
              {user?.name || 'Workspace'}
            </p>
            <p className="text-xs text-slate-400">
              {user?.email || 'Signed in'}
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-red-300/40 hover:bg-red-500/15 hover:text-white"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
