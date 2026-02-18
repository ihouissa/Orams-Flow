export default function EmptyState({ icon: Icon, title, description }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {Icon && <Icon size={48} className="text-slate-300 mb-4" />}
      <p className="text-slate-700 font-medium mb-1">{title}</p>
      {description && <p className="text-slate-500 text-sm">{description}</p>}
    </div>
  )
}
