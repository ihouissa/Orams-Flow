import { NavLink, Outlet } from 'react-router-dom'
import { ClipboardList, Package, LogOut, Anchor } from 'lucide-react'
import { useLogout, useCurrentUser } from '../../hooks/useAuth'

export default function StoreLayout() {
  const user = useCurrentUser()
  const logout = useLogout()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-green-700 text-white px-4 py-3 flex items-center justify-between shadow">
        <div className="flex items-center gap-2">
          <Anchor size={20} />
          <span className="font-bold text-lg">Orams Flow</span>
          <span className="text-green-300 text-sm ml-2">Store</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-green-200 text-sm">{user?.display_name}</span>
          <button onClick={logout} className="hover:text-green-200 transition-colors">
            <LogOut size={18} />
          </button>
        </div>
      </header>

      <nav className="bg-white border-b border-slate-200 px-4 flex gap-1">
        {[
          { to: '/store/queue', icon: ClipboardList, label: 'Order Queue' },
          { to: '/store/inventory', icon: Package, label: 'Inventory' },
        ].map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                isActive ? 'border-green-600 text-green-600' : 'border-transparent text-slate-600 hover:text-slate-900'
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
