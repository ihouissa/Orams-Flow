import { useOrders, useDeleteOrder } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import { Trash2 } from 'lucide-react'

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

  if (isLoading) return <div className="text-center py-12 text-slate-500">Loading orders…</div>

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500">No orders yet. Browse the catalog to make a request.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      <h2 className="text-lg font-semibold text-slate-800 mb-4">My Orders</h2>
      {orders.map((order) => (
        <div key={order.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium text-slate-900">Order #{order.id}</span>
                <StatusBadge status={order.status} />
              </div>
              {order.painter_note && (
                <p className="text-sm text-slate-600">{order.painter_note}</p>
              )}
              <p className="text-xs text-slate-400 mt-1">
                {new Date(order.submitted_at).toLocaleString()} · {order.line_count} item{order.line_count !== 1 ? 's' : ''}
                {order.runner && ` · Runner: ${order.runner.display_name}`}
              </p>
            </div>
            {order.status === 'PENDING' && (
              <button
                onClick={() => handleCancel(order.id)}
                className="text-red-400 hover:text-red-600 transition-colors flex-shrink-0"
                title="Cancel order"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
