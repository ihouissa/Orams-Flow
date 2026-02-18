import { NavLink, Outlet } from 'react-router-dom'
import { ShoppingCart, ClipboardList, LogOut, Anchor } from 'lucide-react'
import { useLogout, useCurrentUser } from '../../hooks/useAuth'

export default function PainterLayout() {
  const user = useCurrentUser()
  const logout = useLogout()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-blue-700 text-white px-4 py-3 flex items-center justify-between shadow">
        <div className="flex items-center gap-2">
          <Anchor size={20} />
          <span className="font-bold text-lg">Orams Flow</span>
          <span className="text-blue-300 text-sm ml-2">Painter</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-blue-200 text-sm">{user?.display_name}</span>
          <button onClick={logout} className="hover:text-blue-200 transition-colors" title="Sign out">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200 px-4 flex gap-1">
        {[
          { to: '/painter/catalog', icon: ShoppingCart, label: 'Request Items' },
          { to: '/painter/orders', icon: ClipboardList, label: 'My Orders' },
        ].map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <main className="flex-1 p-4 max-w-5xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  )
}
