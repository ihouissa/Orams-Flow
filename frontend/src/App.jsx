import { Navigate, Route, Routes } from 'react-router-dom'
import { useCurrentUser } from './hooks/useAuth'

import LoginPage from './views/Login/LoginPage'

import PainterLayout from './views/Painter/PainterLayout'
import CatalogPage from './views/Painter/CatalogPage'
import MyOrdersPage from './views/Painter/MyOrdersPage'

import StoreLayout from './views/StoreEmployee/StoreLayout'
import QueuePage from './views/StoreEmployee/QueuePage'
import OrderDetailPage from './views/StoreEmployee/OrderDetailPage'
import InventoryPage from './views/StoreEmployee/InventoryPage'

import RunnerLayout from './views/Runner/RunnerLayout'
import DeliveriesPage from './views/Runner/DeliveriesPage'

import SupervisorLayout from './views/Supervisor/SupervisorLayout'
import DashboardPage from './views/Supervisor/DashboardPage'
import AllOrdersPage from './views/Supervisor/AllOrdersPage'

const ROLE_HOME = {
  painter: '/painter/catalog',
  store_employee: '/store/queue',
  runner: '/runner',
  supervisor: '/supervisor/dashboard',
}

function RequireRole({ role, children }) {
  const user = useCurrentUser()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />
  return children
}

function RootRedirect() {
  const user = useCurrentUser()
  if (!user) return <Navigate to="/login" replace />
  return <Navigate to={ROLE_HOME[user.role] || '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<RootRedirect />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/painter" element={<RequireRole role="painter"><PainterLayout /></RequireRole>}>
        <Route index element={<Navigate to="catalog" replace />} />
        <Route path="catalog" element={<CatalogPage />} />
        <Route path="orders" element={<MyOrdersPage />} />
      </Route>

      <Route path="/store" element={<RequireRole role="store_employee"><StoreLayout /></RequireRole>}>
        <Route index element={<Navigate to="queue" replace />} />
        <Route path="queue" element={<QueuePage />} />
        <Route path="orders/:id" element={<OrderDetailPage />} />
        <Route path="inventory" element={<InventoryPage />} />
      </Route>

      <Route path="/runner" element={<RequireRole role="runner"><RunnerLayout /></RequireRole>}>
        <Route index element={<DeliveriesPage />} />
      </Route>

      <Route path="/supervisor" element={<RequireRole role="supervisor"><SupervisorLayout /></RequireRole>}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="orders" element={<AllOrdersPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
