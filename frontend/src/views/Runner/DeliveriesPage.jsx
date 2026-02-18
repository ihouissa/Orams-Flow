import { useState } from 'react'
import { useOrders, useUpdateOrderStatus } from '../../hooks/useOrders'
import { useCurrentUser } from '../../hooks/useAuth'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
import { CheckCircle, Package } from 'lucide-react'

export default function DeliveriesPage() {
  const user = useCurrentUser()
  const { data, isLoading, refetch } = useOrders({ order_status: 'DISPATCHED' })
  const updateStatus = useUpdateOrderStatus()
  const toast = useToast()
  const [delivering, setDelivering] = useState(null) // { order, note }

  const orders = (data?.orders || []).filter((o) => o.runner?.id === user?.id)

  async function confirmDelivery() {
    if (!delivering) return
    try {
      await updateStatus.mutateAsync({
        id: delivering.order.id,
        status: 'DELIVERED',
        delivery_note: delivering.note || undefined,
      })
      toast('Delivery confirmed!', 'success')
      setDelivering(null)
      refetch()
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold text-slate-800 mb-4">My Deliveries</h2>

      {delivering && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-slate-900 mb-1">Confirm Delivery</h3>
            <p className="text-sm text-slate-500 mb-4">Order #{delivering.order.id} to {delivering.order.painter.display_name}</p>
            <textarea
              placeholder="Delivery note (optional, e.g. 'Left at bay 3')"
              value={delivering.note}
              onChange={(e) => setDelivering((d) => ({ ...d, note: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-orange-500"
              rows={2}
            />
            <div className="flex gap-2">
              <button onClick={() => setDelivering(null)} className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg text-sm font-medium hover:bg-slate-50">
                Cancel
              </button>
              <button
                onClick={confirmDelivery}
                disabled={updateStatus.isPending}
                className="flex-1 bg-orange-600 hover:bg-orange-700 disabled:opacity-50 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors"
              >
                <CheckCircle size={15} />
                {updateStatus.isPending ? 'Confirming…' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-slate-500">Loading deliveries…</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16">
          <Package size={48} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No deliveries assigned to you right now</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-slate-900">Order #{order.id}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-slate-600">For: {order.painter.display_name}</p>
                  {order.painter_note && (
                    <p className="text-sm text-slate-500 italic mt-0.5">"{order.painter_note}"</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">{order.line_count} item{order.line_count !== 1 ? 's' : ''}</p>
                </div>
                <button
                  onClick={() => setDelivering({ order, note: '' })}
                  className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors flex-shrink-0"
                >
                  <CheckCircle size={14} />
                  Deliver
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
