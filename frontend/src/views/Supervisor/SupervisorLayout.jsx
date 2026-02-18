import { NavLink, Outlet } from 'react-router-dom'
import { BarChart3, ClipboardList, LogOut, Anchor } from 'lucide-react'
import { useLogout, useCurrentUser } from '../../hooks/useAuth'

const TABS = [
  { to: '/supervisor/dashboard', icon: BarChart3, label: 'Dashboard' },
  { to: '/supervisor/orders', icon: ClipboardList, label: 'All Orders' },
]

export default function SupervisorLayout() {
  const user = useCurrentUser()
  const logout = useLogout()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-orams-navy h-14 px-4 flex items-center justify-between shadow flex-shrink-0">
        <div className="flex items-center gap-2">
          <Anchor size={20} className="text-white" />
          <span className="font-semibold text-white ml-1">Orams Flow</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="bg-orams-red text-white text-xs px-2 py-0.5 rounded-full font-medium">Supervisor</span>
          <span className="text-white text-sm hidden sm:block">{user?.display_name}</span>
          <button onClick={logout} className="text-white hover:text-white/70 transition-colors" title="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200 flex-shrink-0">
        <div className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto scrollbar-hide">
          {TABS.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-2 text-sm font-medium py-3 px-3 border-b-2 whitespace-nowrap transition-colors ${
                  isActive
                    ? 'border-orams-navy text-orams-navy'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </div>
      </nav>

      <main className="flex-1 p-4 max-w-6xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  )
}
