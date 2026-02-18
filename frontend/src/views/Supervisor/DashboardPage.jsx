import { useDashboardSummary, useDashboardActivity } from '../../hooks/useOrders'
import StatusBadge from '../../components/StatusBadge'
import EmptyState from '../../components/EmptyState'
import { AlertTriangle, Package, Truck, CheckCircle2, BarChart3 } from 'lucide-react'

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-center gap-4">
      <div className={`${color} rounded-xl p-3 flex-shrink-0`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-900">{value}</p>
        <p className="text-sm text-slate-500">{label}</p>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { data: summary } = useDashboardSummary()
  const { data: activity } = useDashboardActivity()

  const stats = summary?.orders_by_status || {}

  return (
    <div>
      <h2 className="text-xl font-semibold tracking-tight text-slate-900 mb-4">Dashboard</h2>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <StatCard label="Pending" value={stats.PENDING ?? '—'} icon={Package} color="bg-amber-500" />
        <StatCard label="In Progress" value={(stats.PICKING ?? 0) + (stats.READY ?? 0)} icon={Package} color="bg-blue-500" />
        <StatCard label="Dispatched" value={stats.DISPATCHED ?? '—'} icon={Truck} color="bg-orange-500" />
        <StatCard label="Delivered Today" value={summary?.deliveries_today ?? '—'} icon={CheckCircle2} color="bg-green-600" />
      </div>

      {(summary?.low_stock_items_count ?? 0) > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 mb-6">
          <AlertTriangle className="text-amber-600 flex-shrink-0" size={20} />
          <p className="text-amber-800 text-sm font-medium">
            {summary.low_stock_items_count} item{summary.low_stock_items_count !== 1 ? 's' : ''} are at or below low stock threshold
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500 mb-3">Recent Activity</h3>
        {!activity || activity.length === 0 ? (
          <EmptyState
            icon={BarChart3}
            title="No recent activity"
            description="Order updates will appear here."
          />
        ) : (
          <div className="space-y-2">
            {activity.map((item) => (
              <div key={`${item.order_id}-${item.updated_at}`} className="flex items-center gap-3 py-2 border-b border-slate-100 last:border-0">
                <StatusBadge status={item.status} />
                <span className="text-sm text-slate-700">Order #{item.order_id}</span>
                <span className="text-sm text-slate-500">by {item.painter}</span>
                <span className="text-xs text-slate-400 ml-auto">
                  {new Date(item.updated_at).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
