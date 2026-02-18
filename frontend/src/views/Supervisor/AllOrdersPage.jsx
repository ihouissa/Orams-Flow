import { useMemo, useState } from 'react'
import { useOrders } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import { SkeletonTableRow } from '../../components/Skeleton'
import EmptyState from '../../components/EmptyState'
import { ClipboardList } from 'lucide-react'

const STATUS_FILTERS = ['ALL', 'PENDING', 'PICKING', 'READY', 'DISPATCHED', 'DELIVERED', 'CANCELLED']

const STATUS_BORDER = {
  PENDING:    'border-l-amber-400',
  PICKING:    'border-l-blue-400',
  READY:      'border-l-violet-400',
  DISPATCHED: 'border-l-orange-400',
  DELIVERED:  'border-l-green-400',
  CANCELLED:  'border-l-slate-300',
}

export default function AllOrdersPage() {
  const [filter, setFilter] = useState('ALL')
  const { data, isLoading } = useOrders({})
  const allOrders = data?.orders || []

  const orders = useMemo(
    () => filter === 'ALL' ? allOrders : allOrders.filter((o) => o.status === filter),
    [allOrders, filter]
  )

  const counts = useMemo(() => {
    return STATUS_FILTERS.reduce((acc, s) => {
      acc[s] = s === 'ALL' ? allOrders.length : allOrders.filter((o) => o.status === s).length
      return acc
    }, {})
  }, [allOrders])

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">All Orders</h2>
        <span className="text-sm text-slate-500">{orders.length} shown</span>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 mb-4">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors flex-shrink-0 ${
              filter === s
                ? 'bg-orams-navy text-white'
                : 'bg-white border border-slate-300 text-slate-600 hover:border-orams-navy'
            }`}
          >
            {s}{counts[s] > 0 ? ` · ${counts[s]}` : ''}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 font-medium text-slate-600">Order</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Painter</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Note</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Runner</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Items</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 6 }).map((_, i) => <SkeletonTableRow key={i} columns={7} />)}
            </tbody>
          </table>
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders"
          description={filter === 'ALL' ? 'No orders have been submitted yet.' : `No orders with status ${filter}.`}
        />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
                <th className="text-left px-4 py-3 font-medium text-slate-600">Order</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Painter</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Note</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Runner</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Items</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Submitted</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                  <td className={`px-4 py-3 font-medium text-slate-900 border-l-[3px] ${STATUS_BORDER[order.status] || 'border-l-slate-300'}`}>
                    #{order.id}
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                  <td className="px-4 py-3 text-slate-700">{order.painter.display_name}</td>
                  <td className="px-4 py-3 text-slate-500 max-w-40 truncate" title={order.painter_note || ''}>
                    {order.painter_note || '—'}
                  </td>
                  <td className="px-4 py-3 text-slate-500">{order.runner?.display_name || '—'}</td>
                  <td className="px-4 py-3 text-slate-600">{order.line_count}</td>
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
