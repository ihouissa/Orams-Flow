import { Outlet } from 'react-router-dom'
import { LogOut, Anchor, Truck } from 'lucide-react'
import { useLogout, useCurrentUser } from '../../hooks/useAuth'

export default function RunnerLayout() {
  const user = useCurrentUser()
  const logout = useLogout()

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-orange-600 text-white px-4 py-3 flex items-center justify-between shadow">
        <div className="flex items-center gap-2">
          <Anchor size={20} />
          <span className="font-bold text-lg">Orams Flow</span>
          <span className="text-orange-300 text-sm ml-2">Runner</span>
        </div>
        <div className="flex items-center gap-4">
          <Truck size={16} className="text-orange-300" />
          <span className="text-orange-200 text-sm">{user?.display_name}</span>
          <button onClick={logout} className="hover:text-orange-200 transition-colors">
            <LogOut size={18} />
          </button>
        </div>
      </header>
      <main className="flex-1 p-4 max-w-3xl mx-auto w-full">
        <Outlet />
      </main>
    </div>
  )
}
