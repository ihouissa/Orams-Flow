import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useOrder, useUpdateOrderStatus, useRunners } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import { useToast } from '../../components/Toast'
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

  if (isLoading) return <div className="text-center py-12 text-slate-500">Loading order…</div>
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

  return (
    <div className="max-w-3xl mx-auto">
      <button
        onClick={() => navigate('/store/queue')}
        className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 mb-4 transition-colors"
      >
        <ArrowLeft size={14} /> Back to queue
      </button>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 mb-1">Order #{order.id}</h2>
            <div className="flex items-center gap-3">
              <StatusBadge status={order.status} />
              <span className="text-sm text-slate-500 flex items-center gap-1">
                <User size={13} /> {order.painter.display_name}
              </span>
            </div>
            {order.painter_note && (
              <p className="text-sm text-slate-600 mt-2 italic">"{order.painter_note}"</p>
            )}
          </div>
          {order.status !== 'DELIVERED' && order.status !== 'CANCELLED' && (
            <button onClick={cancel} className="text-xs text-red-500 hover:text-red-700 border border-red-300 px-3 py-1.5 rounded-lg transition-colors">
              Cancel
            </button>
          )}
        </div>

        <h3 className="font-semibold text-slate-700 mb-3 text-sm">Items</h3>
        <div className="space-y-2 mb-6">
          {order.lines.map((line) => (
            <div key={line.id} className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-900">{line.item.name}</p>
                {line.line_note && <p className="text-xs text-slate-500">{line.line_note}</p>}
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">Requested</p>
                <p className="text-sm font-medium text-slate-700">{line.requested_qty} {line.item.unit}</p>
              </div>
              {order.status === 'PICKING' && (
                <div>
                  <p className="text-xs text-slate-500 mb-0.5">Fulfilled</p>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    defaultValue={line.requested_qty}
                    onChange={(e) => setFulfilledQtys((q) => ({ ...q, [line.id]: e.target.value }))}
                    className="w-20 border border-slate-300 rounded px-2 py-1 text-sm text-center focus:outline-none focus:ring-1 focus:ring-green-500"
                  />
                </div>
              )}
              {line.fulfilled_qty !== null && line.fulfilled_qty !== undefined && order.status !== 'PICKING' && (
                <div className="text-right">
                  <p className="text-xs text-slate-500">Fulfilled</p>
                  <p className="text-sm font-medium text-green-700">{line.fulfilled_qty} {line.item.unit}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        {order.status === 'READY' && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-700 mb-1">Assign Runner</label>
            <select
              value={selectedRunner}
              onChange={(e) => setSelectedRunner(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm w-full focus:outline-none focus:ring-2 focus:ring-green-500"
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
          <button
            onClick={() => advance(nextStatus)}
            disabled={updateStatus.isPending || (nextStatus === 'DISPATCHED' && !selectedRunner)}
            className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white font-medium py-3 rounded-lg transition-colors"
          >
            {updateStatus.isPending ? 'Updating…' : `Mark as ${nextStatus}`}
          </button>
        )}

        {order.runner && (
          <p className="text-sm text-slate-500 mt-3 text-center">Runner: {order.runner.display_name}</p>
        )}
        {order.delivery_note && (
          <p className="text-sm text-slate-500 mt-1 text-center italic">"{order.delivery_note}"</p>
        )}
      </div>
    </div>
  )
}
