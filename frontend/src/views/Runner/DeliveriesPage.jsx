import { useState } from 'react'
import { useOrders, useUpdateOrderStatus } from '../../hooks/useOrders'
import { useCurrentUser } from '../../hooks/useAuth'
import StatusBadge from '../../components/StatusBadge'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import EmptyState from '../../components/EmptyState'
import { SkeletonCard } from '../../components/Skeleton'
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
      <h2 className="text-xl font-semibold tracking-tight text-slate-900 mb-4">My Deliveries</h2>

      <Modal
        isOpen={!!delivering}
        onClose={() => setDelivering(null)}
        title="Confirm Delivery"
      >
        {delivering && (
          <>
            <p className="text-sm text-slate-500 mb-4">
              Order #{delivering.order.id} for {delivering.order.painter.display_name}
            </p>
            <textarea
              placeholder="Delivery note (optional, e.g. 'Left at bay 3')"
              value={delivering.note}
              onChange={(e) => setDelivering((d) => ({ ...d, note: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-orams-navy"
              rows={2}
            />
            <div className="flex gap-2">
              <Button variant="ghost" size="md" onClick={() => setDelivering(null)} className="flex-1 justify-center">
                Cancel
              </Button>
              <Button
                variant="primary"
                size="md"
                onClick={confirmDelivery}
                disabled={updateStatus.isPending}
                className="flex-1 justify-center"
              >
                <CheckCircle size={15} />
                {updateStatus.isPending ? 'Confirming…' : 'Confirm'}
              </Button>
            </div>
          </>
        )}
      </Modal>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No deliveries assigned"
          description="Orders dispatched to you will appear here."
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div key={order.id} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm border-l-[3px] border-l-orange-400">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-slate-900">Order #{order.id}</span>
                    <StatusBadge status={order.status} />
                  </div>
                  <p className="text-sm text-slate-600">For: {order.painter.display_name}</p>
                  {order.painter_note && (
                    <p className="text-sm text-slate-500 italic mt-0.5">"{order.painter_note}"</p>
                  )}
                  <p className="text-xs text-slate-400 mt-1">{order.line_count} item{order.line_count !== 1 ? 's' : ''}</p>
                </div>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setDelivering({ order, note: '' })}
                  className="flex-shrink-0"
                >
                  <CheckCircle size={14} />
                  Deliver
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
