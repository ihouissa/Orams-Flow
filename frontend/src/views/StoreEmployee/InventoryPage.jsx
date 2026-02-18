import { useState } from 'react'
import { useItems, useAdjustStock } from '../../hooks/useItems'
import { useToast } from '../../components/Toast'
import { AlertTriangle, Search, Plus, Minus } from 'lucide-react'

export default function InventoryPage() {
  const [search, setSearch] = useState('')
  const [adjusting, setAdjusting] = useState(null) // { item, delta, note }
  const { data, isLoading } = useItems({ q: search || undefined })
  const adjustStock = useAdjustStock()
  const toast = useToast()

  const items = data?.items || []

  async function submitAdjust() {
    if (!adjusting) return
    try {
      await adjustStock.mutateAsync({
        id: adjusting.item.id,
        delta: parseFloat(adjusting.delta),
        reason: 'manual_adjustment',
        note: adjusting.note,
      })
      toast(`Stock updated for ${adjusting.item.name}`, 'success')
      setAdjusting(null)
    } catch (err) {
      toast(err.message, 'error')
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3 mb-4">
        <h2 className="text-lg font-semibold text-slate-800 flex-1">Inventory</h2>
        <div className="relative">
          <Search size={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search items…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-8 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {adjusting && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-sm">
            <h3 className="font-bold text-slate-900 mb-1">{adjusting.item.name}</h3>
            <p className="text-sm text-slate-500 mb-4">Current stock: {adjusting.item.stock_qty} {adjusting.item.unit}</p>

            <div className="flex items-center gap-3 mb-3 justify-center">
              <button onClick={() => setAdjusting((a) => ({ ...a, delta: (parseFloat(a.delta) || 0) - 1 }))} className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100">
                <Minus size={16} />
              </button>
              <input
                type="number"
                step="0.5"
                value={adjusting.delta}
                onChange={(e) => setAdjusting((a) => ({ ...a, delta: e.target.value }))}
                className="w-24 border border-slate-300 rounded-lg px-3 py-2 text-center text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button onClick={() => setAdjusting((a) => ({ ...a, delta: (parseFloat(a.delta) || 0) + 1 }))} className="w-9 h-9 rounded-lg border border-slate-300 flex items-center justify-center hover:bg-slate-100">
                <Plus size={16} />
              </button>
            </div>

            <input
              type="text"
              placeholder="Reason / note (optional)"
              value={adjusting.note}
              onChange={(e) => setAdjusting((a) => ({ ...a, note: e.target.value }))}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm mb-4 focus:outline-none focus:ring-2 focus:ring-green-500"
            />

            <div className="flex gap-2">
              <button
                onClick={() => setAdjusting(null)}
                className="flex-1 border border-slate-300 text-slate-700 py-2 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={submitAdjust}
                disabled={adjustStock.isPending || !adjusting.delta || parseFloat(adjusting.delta) === 0}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="text-center py-12 text-slate-500">Loading inventory…</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left px-4 py-3 font-medium text-slate-600">Item</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">Category</th>
                <th className="text-left px-4 py-3 font-medium text-slate-600">SKU</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600">Stock</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600">Unit</th>
                <th className="text-right px-4 py-3 font-medium text-slate-600">Adjust</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id} className="border-b border-slate-100 hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {item.is_low_stock && <AlertTriangle size={13} className="text-amber-500 flex-shrink-0" />}
                      <span className={item.is_low_stock ? 'text-amber-700 font-medium' : 'text-slate-900'}>{item.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{item.category.name}</td>
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">{item.sku || '—'}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">{item.stock_qty}</td>
                  <td className="px-4 py-3 text-right text-slate-500">{item.unit}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setAdjusting({ item, delta: 0, note: '' })}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-2 py-1 rounded transition-colors"
                    >
                      Adjust
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
