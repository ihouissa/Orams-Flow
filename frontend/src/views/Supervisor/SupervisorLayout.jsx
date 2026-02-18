import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, ClipboardList, LogOut, Anchor } from 'lucide-react'
import { useLogout, useCurrentUser } from '../../hooks/useAuth'

export default function SupervisorLayout() {
  const user = useCurrentUser()
  const logout = useLogout()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-slate-800 text-white px-4 py-3 flex items-center justify-between shadow">
        <div className="flex items-center gap-2">
          <Anchor size={20} />
          <span className="font-bold text-lg">Orams Flow</span>
          <span className="text-slate-400 text-sm ml-2">Supervisor</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-slate-400 text-sm">{user?.display_name}</span>
          <button onClick={logout} className="hover:text-slate-300 transition-colors">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200 px-4 flex gap-1">
        {[
          { to: '/supervisor/dashboard', icon: BarChart3, label: 'Dashboard' },
          { to: '/supervisor/orders', icon: ClipboardList, label: 'All Orders' },
        ].map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive ? 'border-slate-800 text-slate-900' : 'border-transparent text-slate-600 hover:text-slate-900'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 p-4 max-w-6xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  )
}
