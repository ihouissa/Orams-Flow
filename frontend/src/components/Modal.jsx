import { X } from 'lucide-react'

export default function Modal({ isOpen, onClose, title, children, footer }) {
  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 flex items-end sm:items-center justify-center z-50 p-0 sm:p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-xl shadow-xl">
        {title && (
          <div className="flex items-center justify-between px-4 pt-4 pb-3 border-b border-slate-200">
            <h2 className="font-semibold text-slate-900">{title}</h2>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
              <X size={18} />
            </button>
          </div>
        )}
        <div className="p-4">{children}</div>
        {footer && <div className="px-4 pb-4 pt-2 border-t border-slate-200">{footer}</div>}
      </div>
    </div>
  )
}
