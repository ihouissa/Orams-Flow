import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOrders } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import Button from '../../components/Button'
import { SkeletonTableRow } from '../../components/Skeleton'
import EmptyState from '../../components/EmptyState'
import { RefreshCw, ClipboardList } from 'lucide-react'

const STATUS_FILTERS = ['ALL', 'PENDING', 'PICKING', 'READY', 'DISPATCHED', 'DELIVERED']

const STATUS_BORDER = {
  PENDING:    'border-l-amber-400',
  PICKING:    'border-l-blue-400',
  READY:      'border-l-violet-400',
  DISPATCHED: 'border-l-orange-400',
  DELIVERED:  'border-l-green-400',
  CANCELLED:  'border-l-slate-300',
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function QueuePage() {
  const [filter, setFilter] = useState('ALL')
  const navigate = useNavigate()

  // Fetch all orders for client-side filtering + counts
  const { data, isLoading, refetch, isFetching } = useOrders({})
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
        <h2 className="text-xl font-semibold tracking-tight text-slate-900">Order Queue</h2>
        <Button variant="ghost" size="sm" onClick={() => refetch()}>
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
          Refresh
        </Button>
      </div>

      {/* Filter pills */}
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
        <>
          {/* Mobile skeleton */}
          <div className="md:hidden space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-200 p-4 animate-pulse">
                <div className="h-4 bg-slate-200 rounded w-1/3 mb-2" />
                <div className="h-3 bg-slate-200 rounded w-1/2" />
              </div>
            ))}
          </div>
          {/* Desktop skeleton */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Order</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Painter</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Note</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Items</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Runner</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Time</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} columns={7} />)}
              </tbody>
            </table>
          </div>
        </>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No orders"
          description={filter === 'ALL' ? 'Orders will appear here when painters submit requests.' : `No orders with status ${filter}.`}
        />
      ) : (
        <>
          {/* Mobile: card stack */}
          <div className="md:hidden space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                onClick={() => navigate(`/store/orders/${order.id}`)}
                className={`bg-white rounded-xl border border-slate-200 border-l-[3px] ${STATUS_BORDER[order.status] || 'border-l-slate-300'} p-4 cursor-pointer active:bg-slate-50`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-slate-900">Order #{order.id}</span>
                  <StatusBadge status={order.status} />
                </div>
                <p className="text-sm text-slate-600">{order.painter.display_name}</p>
                <p className="text-xs text-slate-400 mt-1">
                  {order.line_count} item{order.line_count !== 1 ? 's' : ''} · {timeAgo(order.submitted_at)}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop: table */}
          <div className="hidden md:block bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 sticky top-0 z-10">
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Order</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Painter</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Note</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Status</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Items</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Runner</th>
                  <th className="text-left px-4 py-3 font-medium text-slate-600">Time</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order, idx) => (
                  <tr
                    key={order.id}
                    onClick={() => navigate(`/store/orders/${order.id}`)}
                    className={`border-b border-slate-100 hover:bg-orams-navy/5 cursor-pointer transition-colors ${idx % 2 === 1 ? 'bg-slate-50/50' : 'bg-white'}`}
                  >
                    <td className={`px-4 py-3 font-medium text-orams-navy border-l-[3px] ${STATUS_BORDER[order.status] || 'border-l-slate-300'}`}>
                      #{order.id}
                    </td>
                    <td className="px-4 py-3 text-slate-700">{order.painter.display_name}</td>
                    <td className="px-4 py-3 text-slate-500 max-w-48 truncate" title={order.painter_note || ''}>
                      {order.painter_note || '—'}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={order.status} /></td>
                    <td className="px-4 py-3 text-slate-600">{order.line_count}</td>
                    <td className="px-4 py-3 text-slate-500">{order.runner?.display_name || '—'}</td>
                    <td className="px-4 py-3 text-slate-400">{timeAgo(order.submitted_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
