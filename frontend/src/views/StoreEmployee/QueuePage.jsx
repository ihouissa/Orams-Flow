import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOrders } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import { RefreshCw } from 'lucide-react'

const STATUS_FILTERS = ['ALL', 'PENDING', 'PICKING', 'READY', 'DISPATCHED', 'DELIVERED']

export default function QueuePage() {
  const [filter, setFilter] = useState('ALL')
  const navigate = useNavigate()

  const { data, isLoading, refetch, isFetching } = useOrders(
    filter !== 'ALL' ? { order_status: filter } : {}
  )
  const orders = data?.orders || []

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-slate-800">Order Queue</h2>
        <button
          onClick={() => refetch()}
          className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 transition-colors"
        >
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
              filter === s
                ? 'bg-green-600 text-white'
                : 'bg-white border border-slate-300 text-slate-600 hover:border-green-400'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="text-center py-12 text-slate-500">Loading orders…</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 text-slate-400">No orders in this status</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 font-medium text-slate-600">Order</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Painter</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Note</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Items</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Runner</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => navigate(`/store/orders/${order.id}`)}
                  className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-3 font-medium text-blue-600">#{order.id}</td>
                  <td className="px-4 py-3 text-slate-700">{order.painter.display_name}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-48 truncate">{order.painter_note || '—'}</td>
                  <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                  <td className="px-4 py-3 text-slate-600">{order.line_count}</td>
                  <td className="px-4 py-3 text-slate-500">{order.runner?.display_name || '—'}</td>
                  <td className="px-4 py-3 text-slate-400">{new Date(order.submitted_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
