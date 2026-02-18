import { Outlet } from 'react-router-dom'
import { LogOut, Anchor } from 'lucide-react'
import { useLogout, useCurrentUser } from '../../hooks/useAuth'

export default function RunnerLayout() {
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
          <span className="bg-orams-red text-white text-xs px-2 py-0.5 rounded-full font-medium">Runner</span>
          <span className="text-white text-sm hidden sm:block">{user?.display_name}</span>
          <button onClick={logout} className="text-white hover:text-white/70 transition-colors" title="Sign out">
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
