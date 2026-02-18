import { useOrders, useDeleteOrder } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import Button from '../../components/Button'
import { SkeletonCard } from '../../components/Skeleton'
import EmptyState from '../../components/EmptyState'
import { ClipboardList } from 'lucide-react'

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

export default function MyOrdersPage() {
  const { data, isLoading } = useOrders()
  const deleteOrder = useDeleteOrder()
  const toast = useToast()

  const orders = data?.orders || []

  async function handleCancel(id) {
    if (!confirm('Cancel this order?')) return
    try {
      await deleteOrder.mutateAsync(id)
      toast('Order cancelled', 'success')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ClipboardList}
        title="No orders yet"
        description="Browse the catalog to make a material request."
      />
    )
  }

  return (
    <div className="space-y-3">
      {orders.map((order) => (
        <div
          key={order.id}
          className={`bg-white rounded-xl border border-slate-200 border-l-[3px] ${STATUS_BORDER[order.status] || 'border-l-slate-300'} p-4 shadow-sm`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="font-semibold text-slate-900">Order #{order.id}</span>
                <StatusBadge status={order.status} />
              </div>
              {order.painter_note && (
                <p className="text-sm text-slate-600 italic mb-1">"{order.painter_note}"</p>
              )}
              <p className="text-xs text-slate-400">
                {order.line_count} item{order.line_count !== 1 ? 's' : ''}
                {order.runner ? ` · Runner: ${order.runner.display_name}` : ''}
                {' · '}
                {timeAgo(order.submitted_at)}
              </p>
            </div>
            {order.status === 'PENDING' && (
              <Button
                variant="danger"
                size="sm"
                onClick={() => handleCancel(order.id)}
                className="flex-shrink-0"
              >
                Cancel
              </Button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
