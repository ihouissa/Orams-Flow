import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useOrder, useUpdateOrderStatus, useRunners } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import Button from '../../components/Button'
import { useToast } from '../../components/Toast'
import { SkeletonCard } from '../../components/Skeleton'
import { ArrowLeft, User } from 'lucide-react'

export default function OrderDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: order, isLoading } = useOrder(Number(id))
  const { data: runners } = useRunners()
  const updateStatus = useUpdateOrderStatus()
  const toast = useToast()

  const [fulfilledQtys, setFulfilledQtys] = useState({})
  const [selectedRunner, setSelectedRunner] = useState('')

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    )
  }
  if (!order) return <div className="text-center py-12 text-slate-500">Order not found</div>

  async function advance(nextStatus) {
    const payload = { id: order.id, status: nextStatus }

    if (nextStatus === 'READY') {
      payload.fulfilled_lines = order.lines.map((line) => ({
        line_id: line.id,
        fulfilled_qty: parseFloat(fulfilledQtys[line.id] ?? line.requested_qty),
      }))
    }

    if (nextStatus === 'DISPATCHED' && selectedRunner) {
      payload.runner_id = parseInt(selectedRunner)
    }

    try {
      await updateStatus.mutateAsync(payload)
      toast(`Order moved to ${nextStatus}`, 'success')
      navigate('/store/queue')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  async function cancel() {
    if (!confirm('Cancel this order?')) return
    try {
      await updateStatus.mutateAsync({ id: order.id, status: 'CANCELLED' })
      toast('Order cancelled', 'success')
      navigate('/store/queue')
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  const NEXT = { PENDING: 'PICKING', PICKING: 'READY', READY: 'DISPATCHED' }
  const nextStatus = NEXT[order.status]

  const actionPanel = (
    <div className="bg-white rounded-xl border border-slate-200 p-4">
      <div className="flex items-center justify-between mb-4">
        <span className="font-semibold text-slate-900">Order #{order.id}</span>
        <StatusBadge status={order.status} />
      </div>

      {order.painter_note && (
        <p className="text-sm text-slate-600 italic mb-4">"{order.painter_note}"</p>
      )}

      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <User size={13} />
        {order.painter.display_name}
      </div>

      {order.status === 'READY' && (
        <div className="mb-4">
          <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1">
            Assign Runner
          </label>
          <select
            value={selectedRunner}
            onChange={(e) => setSelectedRunner(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-orams-navy"
          >
            <option value="">Select runner…</option>
            {(runners || []).map((r) => (
              <option key={r.id} value={r.id}>
                {r.display_name} ({r.active_deliveries_count} active)
              </option>
            ))}
          </select>
        </div>
      )}

      {nextStatus && (
        <Button
          variant="primary"
          size="lg"
          onClick={() => advance(nextStatus)}
          disabled={updateStatus.isPending || (nextStatus === 'DISPATCHED' && !selectedRunner)}
          className="w-full justify-center mb-2"
        >
          {updateStatus.isPending ? 'Updating…' : `Mark as ${nextStatus}`}
        </Button>
      )}

      {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
        <Button
          variant="ghost"
          size="sm"
          onClick={cancel}
          className="w-full justify-center text-red-600 border-red-200 hover:bg-red-50"
        >
          Cancel Order
        </Button>
      )}

      {order.runner && (
        <p className="text-sm text-slate-500 mt-3 text-center">Runner: {order.runner.display_name}</p>
      )}
      {order.delivery_note && (
        <p className="text-sm text-slate-500 mt-1 text-center italic">"{order.delivery_note}"</p>
      )}
    </div>
  )

  return (
    <div>
      <button
        onClick={() => navigate('/store/queue')}
        className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
      >
        <ArrowLeft size={14} /> Back to queue
      </button>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Left: order info + item lines */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">Items</h3>
            <div className="space-y-2">
              {order.lines.map((line) => (
                <div key={line.id} className="bg-white rounded-lg border border-slate-200 p-3 flex justify-between items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-900">{line.item.name}</p>
                    {line.line_note && <p className="text-xs text-slate-500 italic">{line.line_note}</p>}
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="text-xs text-slate-500">Requested</p>
                      <p className="text-sm font-medium text-slate-700">{line.requested_qty} {line.item.unit}</p>
                    </div>
                    {order.status === 'PICKING' && (
                      <div className="text-right">
                        <p className="text-xs text-slate-500 mb-0.5">Fulfilled</p>
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          defaultValue={line.requested_qty}
                          onChange={(e) => setFulfilledQtys((q) => ({ ...q, [line.id]: e.target.value }))}
                          className="w-16 border border-slate-300 rounded px-1 py-0.5 text-sm text-center focus:outline-none focus:ring-1 focus:ring-orams-navy"
                        />
                      </div>
                    )}
                    {line.fulfilled_qty != null && order.status !== 'PICKING' && (
                      <div className="text-right">
                        <p className="text-xs text-slate-500">Fulfilled</p>
                        <p className="text-sm font-medium text-green-600">{line.fulfilled_qty} {line.item.unit}</p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: action panel */}
        <div className="lg:col-span-2">
          <div className="lg:sticky lg:top-4">
            {actionPanel}
          </div>
        </div>
      </div>
    </div>
  )
}
