const STATUS_STYLES = {
  PENDING:    { badge: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200',   dot: 'bg-amber-500' },
  PICKING:    { badge: 'bg-blue-50 text-blue-700 ring-1 ring-blue-200',      dot: 'bg-blue-500' },
  READY:      { badge: 'bg-violet-50 text-violet-700 ring-1 ring-violet-200', dot: 'bg-violet-500' },
  DISPATCHED: { badge: 'bg-orange-50 text-orange-700 ring-1 ring-orange-200', dot: 'bg-orange-500' },
  DELIVERED:  { badge: 'bg-green-50 text-green-700 ring-1 ring-green-200',   dot: 'bg-green-500' },
  CANCELLED:  { badge: 'bg-slate-100 text-slate-400 ring-1 ring-slate-200',  dot: 'bg-slate-400' },
}

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || { badge: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200', dot: 'bg-slate-400' }
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${style.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 flex-shrink-0 ${style.dot}`} />
      {status}
    </span>
  )
}
